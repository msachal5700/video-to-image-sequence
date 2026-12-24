import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Loader2, CheckCircle2, Download, AlertTriangle, Eye, X, Film, Copy } from 'lucide-react';
import Dropzone from '../components/Dropzone';
import Controls from '../components/Controls';
import InterstitialAd from '../components/InterstitialAd';
import { AppState, FrameRate, VideoMetadata, ProcessingStats, OutputFormat, CadenceMode, ManualUnit, clampIntervalSeconds, manualToFps, DEFAULT_SCENE_SENSITIVITY, clampSceneSensitivity, DEFAULT_EVEN_COUNT, clampEvenCount, evenCountToFps } from '../types';
import { extractFramesAndZip, formatTime } from '../utils/videoProcessor';
import { isMkvFile, isSupportedVideoFile, probeMkvMetadata } from '../utils/mkvSupport';
import { extractSceneFramesAndZip } from '../services/sceneExtractor';
import { useToast } from '../components/Toast';
import { openFeedbackWidget } from '../components/FeedbackWidget';
import { useTranslation } from 'react-i18next';

interface ExtractedFrame {
  url: string;
  blob: Blob;
  index: number;
}

interface VideoToImagesProps {
  /** When set, the extractor starts in "every N seconds" mode with this cadence preselected. */
  initialIntervalSeconds?: number;
  /**
   * Output format preselected when the page loads. Format landing pages
   * (/video-to-png, /mp4-to-png, /video-to-webp, /video-to-avif, …) pass the
   * format they promise; before 2026-11-25 every page started on JPG, so the
   * "MP4 to PNG" page actually exported JPG unless the visitor changed it.
   */
  initialFormat?: OutputFormat;
}

const VideoToImages: React.FC<VideoToImagesProps> = ({ initialIntervalSeconds, initialFormat }) => {
  const { t } = useTranslation();
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [rawError, setRawError] = useState<string | null>(null);

  // Batch queue state
  const [queue, setQueue] = useState<File[]>([]);
  const [currentQueueIndex, setCurrentQueueIndex] = useState(0);
  const [completedZips, setCompletedZips] = useState<{ url: string; name: string }[]>([]);
  const cancelRef = useRef(false);
  const activeWorkerRef = useRef<Worker | null>(null);

  const [videoMetadata, setVideoMetadata] = useState<VideoMetadata | null>(null);
  const [selectedFps, setSelectedFps] = useState<FrameRate>(30);
  const [cadenceMode, setCadenceMode] = useState<CadenceMode>(initialIntervalSeconds != null ? 'interval' : 'fps');
  const [intervalSeconds, setIntervalSeconds] = useState<number>(() => clampIntervalSeconds(initialIntervalSeconds ?? 5));
  const [manualUnit, setManualUnit] = useState<ManualUnit>('fps');
  const [manualValue, setManualValue] = useState<number>(2);
  const [sceneSensitivity, setSceneSensitivity] = useState<number>(DEFAULT_SCENE_SENSITIVITY);
  // "Evenly spaced" cadence: extract exactly N frames spread across the
  // whole video (storyboards, contact sheets, quick overviews) — the user
  // picks a count, not a rate, so no duration maths is needed.
  const [evenCount, setEvenCount] = useState<number>(DEFAULT_EVEN_COUNT);
  // Opt-in settle capture for Smart scenes: keep the settled frame after a
  // change instead of the frame at the cut (screen recordings / tutorials).
  const [settleCapture, setSettleCapture] = useState<boolean>(false);
  // Live count of scenes detected during the scene-mode detection phase.
  const [detectedScenes, setDetectedScenes] = useState<number | null>(null);
  const [outputFormat, setOutputFormat] = useState<OutputFormat>(initialFormat ?? 'jpg');
  // Max frame width in px; 0 = original (full resolution). Applies to every
  // cadence mode — FPS, interval, manual, and Smart scenes.
  const [maxWidth, setMaxWidth] = useState<number>(0);
  const [processingStats, setProcessingStats] = useState<ProcessingStats | null>(null);
  const [showInterstitial, setShowInterstitial] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [extractedFrames, setExtractedFrames] = useState<ExtractedFrame[]>([]);
  const [visibleFrames, setVisibleFrames] = useState(30);
  // Tracks whether the user already clicked the download button for this
  // completed job — shows confirmation feedback so they don't keep re-clicking
  // (Clarity showed repeated download clicks = friction).
  const [downloadStarted, setDownloadStarted] = useState(false);
  
  const frameUrlsRef = useRef<string[]>([]);
  const { showToast } = useToast();

  const cleanupFrameUrls = useCallback(() => {
    frameUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    frameUrlsRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      // Cleanup all object URLs when component unmounts
      setCompletedZips(prev => {
        prev.forEach(zip => URL.revokeObjectURL(zip.url));
        return [];
      });
      cleanupFrameUrls();
      if (activeWorkerRef.current) {
        activeWorkerRef.current.terminate();
        activeWorkerRef.current = null;
      }
    };
  }, [cleanupFrameUrls]);

  const handleFileSelect = useCallback((selectedFile: File) => {
    if (!isSupportedVideoFile(selectedFile, true)) {
      showToast('Invalid file type. Please select an MP4, MOV, WEBM, or MKV video file.', 'error');
      return; 
    }

    setQueue(prev => {
      const isFirst = prev.length === 0;
      if (isFirst && isMkvFile(selectedFile)) {
        // Browsers can't load MKV metadata via <video>; probe via the lazy
        // Mediabunny chunk. Undecodable codecs surface an honest error here,
        // before the user configures an extraction that cannot run.
        probeMkvMetadata(selectedFile)
          .then((meta) => setVideoMetadata({
            name: selectedFile.name,
            duration: meta.duration,
            width: meta.width,
            height: meta.height,
            originalSize: selectedFile.size,
            type: selectedFile.type || 'video/x-matroska',
          }))
          .catch((err) => {
            console.error('Error parsing MKV metadata', err);
            // Drop the undecodable file from the queue so the dropzone
            // returns instead of a stuck queue with no controls.
            setQueue(prev => prev.filter(f => f !== selectedFile));
            const msg = err instanceof Error ? err.message : '';
            showToast(msg.includes(':') ? msg.split(':').slice(1).join(':').trim() : 'Could not read this MKV file. It may be corrupted or use an unsupported codec.', 'error');
          });
      } else if (isFirst) {
        try {
          const video = document.createElement('video');
          video.preload = 'metadata';
          const objectUrl = URL.createObjectURL(selectedFile);
          video.src = objectUrl;
          
          video.onloadedmetadata = () => {
            setVideoMetadata({
              name: selectedFile.name,
              duration: video.duration,
              width: video.videoWidth,
              height: video.videoHeight,
              originalSize: selectedFile.size,
              type: selectedFile.type,
            });
            URL.revokeObjectURL(objectUrl);
          };

          video.onerror = () => {
            console.error('Error parsing video metadata');
            URL.revokeObjectURL(objectUrl);
            showToast('Could not read video metadata. The file may be corrupted or unsupported.', 'error');
          };
        } catch (err) {
          console.error("Error handling file selection:", err);
          showToast('An unexpected error occurred while selecting the file.', 'error');
        }
      }
      return [...prev, selectedFile];
    });
  }, [showToast]);

  const initiateProcess = useCallback(() => {
    if (queue.length === 0) return;
    setShowInterstitial(true);
  }, [queue]);

  const handleFrame = useCallback((blob: Blob, index: number) => {
    const url = URL.createObjectURL(blob);
    frameUrlsRef.current.push(url);
    if (index < 200) {
      setExtractedFrames(prev => [...prev, { url, blob, index }]);
    }
  }, []);

  const executeConversion = useCallback(async () => {
    if (queue.length === 0) return;

    setShowInterstitial(false);
    cancelRef.current = false;
    let currentZips = [...completedZips];

    setAppState(AppState.PROCESSING);

    // "Every N seconds" reuses the same extraction pipeline — only the frame
    // cadence changes, expressed to the engine as a fractional FPS of 1/N.
    // Manual mode likewise converts the custom unit (fps/seconds/minutes)
    // into an effective FPS. "Smart scenes" uses a dedicated two-phase pipeline:
    // detect scene cuts first, then export exactly one frame per scene.
    // "Evenly spaced" converts a frame count N into (N-1)/duration, so the
    // floor+1 capture slots land exactly N frames from the first frame to
    // the last (see evenCountToFps), and maxFrames=N below caps the output
    // even if float rounding adds a slot.
    // The lower bound guarantees at least one frame even for very short clips.
    const isSceneMode = cadenceMode === 'scene';
    if (isSceneMode && queue.some(isMkvFile)) {
      // Smart scenes seeks with a <video> element, which cannot play MKV.
      setErrorMessage('Smart scenes mode does not support MKV files yet. Choose FPS, interval, manual, or evenly spaced mode for MKV — those extract MKV frames normally.');
      setAppState(AppState.ERROR);
      return;
    }
    const isEvenlyMode = cadenceMode === 'evenly';
    const effectiveFps = isSceneMode
      ? 0
      : isEvenlyMode
        ? Math.max(evenCountToFps(evenCount, videoMetadata?.duration ?? 0), videoMetadata ? 1 / Math.max(videoMetadata.duration, 0.001) : 0)
        : cadenceMode === 'interval'
        ? Math.max(1 / intervalSeconds, videoMetadata ? 1 / Math.max(videoMetadata.duration, 0.001) : 0)
        : cadenceMode === 'manual'
          ? Math.max(manualToFps(manualUnit, manualValue), videoMetadata ? 1 / Math.max(videoMetadata.duration, 0.001) : 0)
          : selectedFps;
    const zipSuffix = isSceneMode
      ? 'smart_scenes'
      : isEvenlyMode
        ? `evenly_${evenCount}`
        : cadenceMode === 'interval'
        ? `every_${intervalSeconds}s`
        : cadenceMode === 'manual'
          ? `manual_${manualValue}${manualUnit}`
        : `${selectedFps}fps`;

    for (let i = currentQueueIndex; i < queue.length; i++) {
        if (cancelRef.current) break;

        setCurrentQueueIndex(i);
        setAppState(AppState.PROCESSING);
        
        // Clean up previous frames to save memory if part of a batch
        cleanupFrameUrls();
        setExtractedFrames([]);
        setVisibleFrames(30);
        setPreviewImage(null);
        setErrorMessage(null);
        setRawError(null);
        setDetectedScenes(null);
        setProcessingStats({
          totalFrames: 0,
          processedFrames: 0,
          progress: 0,
          startTime: Date.now(),
          estimatedTimeRemaining: null,
        });

        try {
          const zipBlob = isSceneMode
            ? await extractSceneFramesAndZip({
                file: queue[i],
                sensitivity: sceneSensitivity,
                settleCapture,
                format: outputFormat,
                maxWidth,
                onProgress: (stats) => {
                  setProcessingStats(stats);
                  if (stats.progress === 100) {
                    setAppState(AppState.ZIPPING);
                  }
                },
                onFrame: handleFrame,
                onSceneCount: setDetectedScenes,
                shouldCancel: () => cancelRef.current,
              })
            : await extractFramesAndZip({
                file: queue[i],
                fps: effectiveFps,
                format: outputFormat,
                maxFrames: isEvenlyMode ? evenCount : 5000,
                maxWidth,
                onProgress: (stats) => {
                  setProcessingStats(stats);
                  if (stats.progress === 100) {
                    setAppState(AppState.ZIPPING);
                  }
                },
                onFrame: handleFrame,
                workerRef: activeWorkerRef
              });

          const url = URL.createObjectURL(zipBlob);
          currentZips.push({ url, name: `frames_${queue[i].name}_${zipSuffix}_${outputFormat}.zip` });
          setCompletedZips([...currentZips]);
        } catch (error) {
          console.error('Processing failed for', queue[i].name, error);
          
          if (queue.length === 1) {
             const errorMessageValue = error instanceof Error ? error.message : 'Unknown error';
             setRawError(errorMessageValue);
             const friendlyMessage = errorMessageValue.includes(':') 
               ? errorMessageValue.split(':').slice(1).join(':').trim() 
               : 'We could not process this video. The format may be unsupported by your browser.';
             
             setErrorMessage(friendlyMessage);
             setAppState(AppState.ERROR);
             return; // Stop entirely if it's the only file
          }
          // Continue to next file in batch mode
        }
    }

    if (!cancelRef.current) {
        setAppState(AppState.COMPLETED);
        if (queue.length > 1) {
          showToast(`All ${queue.length} videos processed successfully!`, 'success');
        } else {
          showToast('Frames extracted successfully! Your ZIP is ready to download.', 'success');
        }
    }
  }, [queue, currentQueueIndex, selectedFps, cadenceMode, intervalSeconds, manualUnit, manualValue, sceneSensitivity, settleCapture, evenCount, videoMetadata, outputFormat, maxWidth, completedZips, handleFrame, cleanupFrameUrls, showToast]);

  const handleCancelQueue = () => {
    cancelRef.current = true;
    if (activeWorkerRef.current) {
      activeWorkerRef.current.terminate();
      activeWorkerRef.current = null;
    }
    setAppState(AppState.COMPLETED); // Treat as done with what we have
  };

  const handleReset = useCallback(() => {
    setAppState(AppState.IDLE);
    setQueue([]);
    setCurrentQueueIndex(0);
    setVideoMetadata(null);
    setProcessingStats(null);
    setShowInterstitial(false);
    setPreviewImage(null);
    setErrorMessage(null);
    setRawError(null);
    setDownloadStarted(false);
    setManualUnit('fps');
    setManualValue(2);
    setDetectedScenes(null);
    
    cleanupFrameUrls();
    setExtractedFrames([]);
    setVisibleFrames(30);
    
    if (activeWorkerRef.current) {
      activeWorkerRef.current.terminate();
      activeWorkerRef.current = null;
    }
    
    setCompletedZips(prev => {
      prev.forEach(zip => URL.revokeObjectURL(zip.url));
      return [];
    });
  }, [cleanupFrameUrls]);

  const handleLoadMore = () => {
    setVisibleFrames(prev => prev + 30);
  };

  const handleDownloadAllZips = async () => {
      for (let i = 0; i < completedZips.length; i++) {
         const zip = completedZips[i];
         const a = document.createElement('a');
         a.href = zip.url;
         a.download = zip.name;
         a.click();
         if (i < completedZips.length - 1) {
            await new Promise(r => setTimeout(r, 500));
         }
      }
      // Confirm visibly so users don't keep re-clicking the button.
      setDownloadStarted(true);
      showToast('Download started — check your downloads folder', 'success');
  };

  const isBatch = queue.length > 1;

  return (
    <div className="w-full max-w-4xl mx-auto font-sans">
      {showInterstitial && <InterstitialAd onSkip={executeConversion} />}

      <div className="text-center space-y-4 max-w-2xl mx-auto mb-8">
        <h2 className="text-3xl sm:text-4xl font-bold text-white font-display">
          {t('common.convertTitle')}
        </h2>
        <p className="text-gray-400 text-lg">
          {t('common.convertSub')}
        </p>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-3xl shadow-2xl shadow-black/50 p-1">
        {queue.length === 0 ? (
          <div className="p-8 bg-gray-900/50 rounded-2xl">
            <Dropzone onFileSelect={handleFileSelect} acceptMkv />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-12 mb-4">
               <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-900 rounded-full flex items-center justify-center mx-auto text-cyan-400 font-bold text-xl">🔒</div>
                  <h3 className="font-semibold text-white">{t('common.noServerUploads')}</h3>
                  <p className="text-sm text-gray-500">{t('common.noServerUploadsDesc')}</p>
               </div>
               <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-900 rounded-full flex items-center justify-center mx-auto text-cyan-400 font-bold text-xl">ZIP</div>
                  <h3 className="font-semibold text-white">{t('common.downloadZipTitle')}</h3>
                  <p className="text-sm text-gray-500">{t('common.downloadZipDesc')}</p>
               </div>
               <div className="text-center space-y-2">
                  <div className="w-12 h-12 bg-cyan-950/50 border border-cyan-900 rounded-full flex items-center justify-center mx-auto text-cyan-400 font-bold text-xl">🔒</div>
                  <h3 className="font-semibold text-white">{t('common.secureTitle')}</h3>
                  <p className="text-sm text-gray-500">{t('common.secureDesc')}</p>
               </div>
            </div>
          </div>
        ) : (
          <div className="p-4 sm:p-8 bg-gray-900/50 rounded-2xl">
            
            {/* Controls only show before processing starts */}
            {videoMetadata && appState === AppState.IDLE && (
              <>
                {isBatch && (
                  <div className="mb-4 flex items-center justify-between bg-cyan-950/40 border border-cyan-900/50 p-4 rounded-xl">
                    <span className="text-cyan-400 font-semibold flex items-center gap-2">
                      <Film className="w-5 h-5" /> {t('common.queue', { count: queue.length })}
                    </span>
                    <button onClick={handleReset} className="text-gray-400 hover:text-white text-sm">{t('common.clear')}</button>
                  </div>
                )}
                <Controls
                  videoMetadata={videoMetadata}
                  selectedFps={selectedFps}
                  onFpsChange={setSelectedFps}
                  cadenceMode={cadenceMode}
                  onCadenceModeChange={setCadenceMode}
                  intervalSeconds={intervalSeconds}
                  onIntervalSecondsChange={(s) => setIntervalSeconds(clampIntervalSeconds(s))}
                  manualUnit={manualUnit}
                  onManualUnitChange={setManualUnit}
                  manualValue={manualValue}
                  onManualValueChange={setManualValue}
                  sceneSensitivity={sceneSensitivity}
                  onSceneSensitivityChange={(s) => setSceneSensitivity(clampSceneSensitivity(s))}
                  settleCapture={settleCapture}
                  onSettleCaptureChange={setSettleCapture}
                  detectedScenes={detectedScenes}
                  evenCount={evenCount}
                  onEvenCountChange={(n) => setEvenCount(clampEvenCount(n))}
                  outputFormat={outputFormat}
                  onFormatChange={setOutputFormat}
                  maxWidth={maxWidth}
                  onMaxWidthChange={setMaxWidth}
                  onProcess={initiateProcess}
                  onReset={handleReset}
                  appState={appState}
                />
              </>
            )}

            {/* Inline Processing & Results */}
            {(appState === AppState.PROCESSING || appState === AppState.ZIPPING || appState === AppState.COMPLETED || appState === AppState.ERROR) && (
              <div className="mt-8 p-6 sm:p-8 bg-gray-950/80 rounded-3xl border border-gray-800 animate-fade-in shadow-inner">
                
                {appState === AppState.ERROR ? (
                   <div className="text-center space-y-4 py-8">
                     <div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
                       <AlertTriangle className="w-8 h-8 text-red-500" />
                     </div>
                     <h3 className="text-xl font-bold text-white font-display">{t('common.failed')}</h3>
                     <p className="text-gray-400 text-sm max-w-lg mx-auto">{errorMessage || "We couldn't process this video. The format may be unsupported."}</p>
                     {rawError && (
                       <button
                         onClick={() => {
                           navigator.clipboard.writeText(rawError);
                           showToast('Error copied to clipboard', 'info');
                         }}
                         className="flex items-center gap-1.5 mx-auto px-3 py-1.5 bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white rounded-lg text-xs transition-colors"
                       >
                         <Copy className="w-3.5 h-3.5" /> {t('common.copyRawError')}
                       </button>
                     )}
                     <button onClick={handleReset} className="mt-4 px-6 py-2 bg-gray-800 hover:bg-gray-700 text-white rounded-xl transition-colors">
                       {t('common.startOver')}
                     </button>
                   </div>
                ) : appState !== AppState.COMPLETED ? (
                  <div className="space-y-6 mb-10">
                    
                    {isBatch && (
                      <div className="flex justify-between items-center bg-gray-900 px-4 py-3 rounded-xl border border-gray-800 mb-2">
                        <span className="text-gray-300 font-medium">{t('common.videoQueueProgress', { index: currentQueueIndex + 1, count: queue.length })}</span>
                        <div className="flex items-center gap-3">
                           <span className="text-gray-500 text-sm truncate max-w-[200px]">{queue[currentQueueIndex].name}</span>
                           <button onClick={handleCancelQueue} className="text-xs bg-red-500/20 text-red-400 hover:bg-red-500/30 px-3 py-1.5 rounded-lg transition-colors font-semibold">
                              {t('common.cancelQueue')}
                           </button>
                        </div>
                      </div>
                    )}

                    <h3 className="text-xl sm:text-2xl font-bold text-white font-display flex items-center justify-center gap-3">
                       <Loader2 className="w-6 h-6 text-cyan-400 animate-spin" />
                       {appState === AppState.ZIPPING ? t('common.zipping') : t('common.processing')}
                    </h3>
                    <div className="w-full bg-gray-800 rounded-full h-3 overflow-hidden border border-gray-700">
                       <div className="bg-cyan-400 h-full rounded-full transition-all duration-300 shadow-[0_0_10px_2px_rgba(34,211,238,0.4)]" style={{ width: `${processingStats?.progress || 0}%` }}></div>
                    </div>
                    <div className="flex justify-between items-center text-sm font-mono tracking-wide">
                       <p className="text-gray-400">
                         {t('common.processedFramesText', { processed: processingStats?.processedFrames || 0, total: processingStats?.totalFrames || 0 })}
                       </p>
                       {appState === AppState.PROCESSING && processingStats?.estimatedTimeRemaining !== undefined && (
                         <p className="text-cyan-400 font-semibold bg-cyan-950/40 px-3 py-1 rounded-md border border-cyan-900/50">
                            EST: {formatTime(processingStats.estimatedTimeRemaining || 0)}
                         </p>
                       )}
                    </div>
                  </div>
                ) : (
                  <div className="space-y-8 animate-fade-in mb-10 text-center">
                    <h3 className="text-3xl font-bold text-white flex items-center justify-center gap-4 font-display">
                      <div className="bg-cyan-950/80 p-2.5 rounded-full border border-cyan-800 shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                        <CheckCircle2 className="w-8 h-8 text-cyan-400" />
                      </div>
                      {t('common.complete')}
                    </h3>
                    {/* Completion count comes from the frames actually extracted,
                        not the pre-extraction estimate: the estimate can miss
                        the end-frame slot (floor(duration*fps) undercounts by
                        one), so the header must never disagree with the grid
                        and ZIP below it. */}
                    {!isBatch ? (
                      <p className="text-gray-400 text-lg">{t('common.framesExtracted', { count: extractedFrames.length || processingStats?.totalFrames || 0 })}</p>
                    ) : (
                      <p className="text-gray-400 text-lg">{t('common.batchZipsReady', { count: completedZips.length })}</p>
                    )}

                    <div className="flex flex-col sm:flex-row justify-center items-center gap-4 flex-wrap">
                       
                       {completedZips.length > 0 && (
                         <button 
                           onClick={handleDownloadAllZips} 
                           className={`inline-flex items-center justify-center gap-2 px-8 py-4 rounded-xl font-bold transition-all transform hover:scale-[1.02] shadow-lg text-lg ${
                             downloadStarted
                               ? 'bg-green-500 text-gray-950 shadow-green-500/20'
                               : 'bg-cyan-500 hover:bg-cyan-400 text-gray-950 shadow-cyan-500/20'
                           }`}
                         >
                           {downloadStarted ? (
                             <><CheckCircle2 className="w-5 h-5" /> Download started — check your downloads</>
                           ) : (
                             <><Download className="w-5 h-5" /> {isBatch ? t('common.downloadAllZips') : t('common.downloadAll')}</>
                           )}
                         </button>
                       )}

                       <button onClick={handleReset} className="px-8 py-4 bg-gray-800 hover:bg-gray-700 hover:text-white text-gray-300 rounded-xl font-medium transition-all border border-gray-700 shadow-md">
                         {t('common.convertAnother')}
                       </button>
                    </div>

                    {/* Feedback nudge at the moment of success */}
                    <button
                      onClick={openFeedbackWidget}
                      className="mt-5 text-sm text-gray-500 hover:text-cyan-400 underline underline-offset-4 transition-colors"
                    >
                      {t('feedback.reportLink')}
                    </button>
                  </div>
                )}

                {/* Reserved results space while processing: mirrors the frame
                    grid's wrapper so the layout doesn't jump from zero height
                    when the grid mounts at completion (layout shift). */}
                {(appState === AppState.PROCESSING || appState === AppState.ZIPPING) && extractedFrames.length === 0 && (
                  <div className="mt-8 border-t border-gray-800 pt-8" aria-hidden="true">
                    <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                      <div className="h-7 w-48 bg-gray-800/70 rounded-lg animate-pulse" />
                      <div className="h-7 w-40 bg-gray-800/70 rounded-full animate-pulse" />
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                      {Array.from({ length: 12 }).map((_, i) => (
                        <div key={i} className="aspect-square bg-gray-900 rounded-xl border border-gray-800 animate-pulse" />
                      ))}
                    </div>
                  </div>
                )}

                {/* Frame Grid - Shows frames for the most recently processed video */}
                {extractedFrames.length > 0 && (
                  <div className="mt-8 border-t border-gray-800 pt-8 animate-fade-in">
                    <div className="flex justify-between items-center mb-6 flex-wrap gap-2">
                       <h4 className="text-xl font-bold text-white font-display">
                         {isBatch ? `Preview: ${queue[currentQueueIndex]?.name}` : t('common.processed')}
                       </h4>
                       <span className="text-sm font-mono text-cyan-400 bg-cyan-950/30 px-3 py-1 rounded-full border border-cyan-900/50">
                         {t('common.showingFrames', { showing: Math.min(visibleFrames, extractedFrames.length), total: extractedFrames.length })}
                       </span>
                     </div>
                     <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                        {extractedFrames.slice(0, visibleFrames).map((frame, idx) => (
                          <div key={idx} className="relative group aspect-square bg-gray-900 rounded-xl overflow-hidden border border-gray-800">
                             <img src={frame.url} alt={`frame ${frame.index}`} className="w-full h-full object-cover" width={160} height={90} loading="lazy" decoding="async" />
                             
                             {/* Make it mobile friendly: Use a visible linear gradient at bottom with buttons on touch devices */}
                            <div className="absolute inset-0 bg-gradient-to-t from-gray-950/80 via-transparent to-transparent sm:bg-gray-950/60 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 flex items-center justify-center transition-all sm:backdrop-blur-[2px]">
                               <div className="hidden sm:flex gap-2">
                                 <button onClick={() => setPreviewImage(frame.url)} className="bg-gray-800 hover:bg-gray-700 text-white p-2.5 rounded-full transform hover:scale-110 transition-transform shadow-lg" title="Preview Frame">
                                   <Eye className="w-4 h-4" />
                                 </button>
                                 <a href={frame.url} download={`frame_${frame.index.toString().padStart(6, '0')}.${outputFormat}`} className="bg-cyan-500 hover:bg-cyan-400 text-gray-950 p-2.5 rounded-full transform hover:scale-110 transition-transform shadow-lg" title="Download Frame">
                                   <Download className="w-4 h-4" />
                                 </a>
                               </div>
                               <div className="absolute bottom-2 right-2 flex sm:hidden gap-1.5 pointer-events-auto">
                                 <button onClick={() => setPreviewImage(frame.url)} className="bg-gray-800/90 text-white p-2 rounded-full shadow-lg backdrop-blur-sm pointer-events-auto" title="Preview Frame">
                                   <Eye className="w-3.5 h-3.5" />
                                 </button>
                                 <a href={frame.url} download={`frame_${frame.index.toString().padStart(6, '0')}.${outputFormat}`} className="bg-cyan-500/90 text-gray-950 p-2 rounded-full shadow-lg backdrop-blur-sm pointer-events-auto" title="Download Frame">
                                   <Download className="w-3.5 h-3.5" />
                                 </a>
                               </div>
                            </div>
                            <span className="absolute top-0 left-0 sm:top-auto sm:bottom-0 bg-gray-950/90 text-cyan-400 text-[10px] px-2 py-1 rounded-br-lg sm:rounded-br-none sm:rounded-tr-lg font-mono border-b sm:border-b-0 sm:border-t border-r border-gray-800 point-events-none">
                              #{frame.index.toString().padStart(4, '0')}
                            </span>
                         </div>
                      ))}
                    </div>
                    
                    {extractedFrames.length > 200 && (
                      <p className="text-gray-400 text-sm mt-8 text-center bg-gray-900 border border-gray-800 py-3 rounded-xl shadow-inner max-w-lg mx-auto">
                        {t('common.showOnly200', { count: extractedFrames.length })}
                      </p>
                    )}
                    
                    {visibleFrames < extractedFrames.length && (
                       <div className="mt-10 flex justify-center">
                         <button onClick={handleLoadMore} className="group px-8 py-3.5 bg-gray-900 hover:bg-gray-800 text-cyan-400 rounded-xl text-sm font-bold border border-gray-700 hover:border-cyan-800 transition-all shadow-md flex items-center gap-2">
                           {t('common.loadMore')}
                           <span className="group-hover:translate-y-0.5 transition-transform">↓</span>
                         </button>
                       </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Full Screen Image Preview Modal */}
      {previewImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-950/95 backdrop-blur-sm animate-fade-in" 
          onClick={() => setPreviewImage(null)}
        >
          <button 
            className="absolute top-6 right-6 p-2 bg-gray-800/80 hover:bg-red-500/80 text-white rounded-full transition-colors"
            onClick={() => setPreviewImage(null)}
            title="Close Preview"
          >
            <X className="w-6 h-6" />
          </button>
          <img 
            src={previewImage} 
            alt="Frame preview maximized" 
            className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" 
            onClick={(e) => e.stopPropagation()} 
          />
        </div>
      )}
    </div>
  );
};

export default VideoToImages;