import React, { useCallback, useEffect, useRef, useState, useId } from 'react';
import { UploadCloud, FileVideo, AlertCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { isSupportedVideoFile } from '../utils/mkvSupport';

interface DropzoneProps {
  onFileSelect: (file: File) => void;
  /** Opt-in: also accept .mkv (only tools wired to the MKV extractor). */
  acceptMkv?: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFileSelect, acceptMkv = false }) => {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedCount, setSelectedCount] = useState(0);
  // True between the user tapping the zone and the file picker closing
  // (file chosen, or dialog cancelled and window focus returns). While true
  // the zone shows visible feedback, so the tap produces a page response:
  // Clarity counted label taps as "dead clicks" (53% of mobile dead taps,
  // Dec 1 report) because opening the OS file picker changes nothing in
  // the DOM. The feedback also tells the user their tap registered.
  const [pickerOpen, setPickerOpen] = useState(false);
  const pickerTimeout = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const onFocus = () => setPickerOpen(false);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, []);

  // The input's cancel event (fires when the user closes the file picker
  // without choosing) is not in React's input prop types, so attach it
  // directly. Covers Chrome/Edge/Firefox picker-cancel.
  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    const onCancel = () => setPickerOpen(false);
    el.addEventListener('cancel', onCancel);
    return () => el.removeEventListener('cancel', onCancel);
  }, []);

  // Safety net: the picker-open state must never stick. Browsers differ in
  // what fires when the file dialog closes (Chrome/Edge/Firefox fire the
  // input's cancel event; some fire window focus on return), and an
  // automated browser may open no dialog at all — preview verification
  // 2026-12-01 showed the state stuck until reload when no event fired.
  // Reverting the label behind a still-open modal dialog is invisible to
  // the user, so a 120s cap is harmless.
  useEffect(() => {
    if (!pickerOpen) return;
    pickerTimeout.current = window.setTimeout(() => setPickerOpen(false), 120000);
    return () => {
      if (pickerTimeout.current) window.clearTimeout(pickerTimeout.current);
    };
  }, [pickerOpen]);
  // Unique id so the <label> activates the input natively — no programmatic
  // .click() on a display:none input, which browsers may silently ignore
  // (Clarity showed first-click dead clicks on this zone).
  const inputId = useId();

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setError(null);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndPassFiles(e.dataTransfer.files);
    }
  }, []);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPickerOpen(false);
    if (e.target.files && e.target.files.length > 0) {
      validateAndPassFiles(e.target.files);
    }
    // Reset so the same file can be chosen again (e.g. after "Convert Another"
    // the input still holds the previous selection and onChange would not fire).
    e.target.value = '';
  }, []);

  const validateAndPassFiles = (files: FileList) => {
    const validFiles = Array.from(files).filter(f => isSupportedVideoFile(f, acceptMkv));
    
    if (validFiles.length === 0) {
      setError(t('dropzone.invalid', { defaultValue: 'Please upload a valid video file.' }));
      return;
    }
    
    setSelectedCount(validFiles.length);
    validFiles.forEach(file => onFileSelect(file));
  };

  return (
    <div
      className={`border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all duration-300 font-sans my-4 relative
        ${
          isDragging || pickerOpen
            ? 'border-cyan-400 bg-cyan-950/30'
            : 'border-gray-700 bg-gray-900 hover:border-gray-600 hover:bg-gray-900/80'
        }`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        id={inputId}
        type="file"
        multiple
        accept={acceptMkv ? "video/mp4,video/quicktime,video/webm,.mkv,video/x-matroska" : "video/mp4,video/quicktime,video/webm"}
        className="sr-only"
        ref={inputRef}
        onChange={handleFileInput}
      />
      {/* Label covers the ENTIRE dropzone (including padding area) so every
          click anywhere in the zone opens the file picker — no dead clicks.
          Previously p-12 on the parent div left padding outside the label. */}
      <label
        htmlFor={inputId}
        className="block cursor-pointer p-12"
        onClick={() => setPickerOpen(true)}
      >

      {selectedCount > 1 && (
        <div className="absolute top-4 right-4 bg-cyan-900/80 text-cyan-400 text-xs font-bold px-3 py-1.5 rounded-full border border-cyan-800 pointer-events-none">
          {t('dropzone.selected', { count: selectedCount, defaultValue: `${selectedCount} videos selected` })}
        </div>
      )}

      <div className="flex flex-col items-center justify-center pt-5 pb-6 pointer-events-none">
        {error ? (
          <AlertCircle className="w-12 h-12 mb-4 text-red-500" />
        ) : (
          <div className="text-5xl mb-4 group-hover:text-cyan-400">📁</div>
        )}

        <div className="space-y-2">
          {error ? (
            <p className="text-red-400 font-medium">{error}</p>
          ) : (
            <>
              <p className="text-white font-semibold text-lg mb-2">
                {t('dropzone.drop')}
              </p>
              <p className="text-gray-500 text-sm mb-1">
                {acceptMkv
                  ? t('dropzone.supportMkv', { defaultValue: 'MP4, MOV, WEBM, MKV supported · Large files depend on your device and browser · Drop multiple files for batch' })
                  : t('dropzone.support')}
              </p>
              <p className="text-cyan-400 text-xs underline underline-offset-2">
                {pickerOpen
                  ? t('dropzone.opening', { defaultValue: 'Opening file picker…' })
                  : t('dropzone.browse')}
              </p>
            </>
          )}
        </div>
      </div>
      </label>
    </div>
  );
};

export default Dropzone;