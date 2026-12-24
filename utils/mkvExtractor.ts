/**
 * MKV frame extraction via Mediabunny + WebCodecs (Phase 1, 2026-12-24).
 *
 * This module is ONLY reached through dynamic import() when the user
 * selects an .mkv file, so Mediabunny stays out of the initial bundle.
 * The MP4/MOV/WEBM pipeline (worker + legacy seeker) is untouched.
 *
 * Codec reality: H.264/VP9/AV1 MKVs decode in modern browsers; HEVC MKVs
 * decode only where the browser/hardware supports HEVC; exotic codecs
 * (VC-1, MPEG-2, …) cannot decode here. Undecodable files get an honest
 * CODEC_UNSUPPORTED error naming the codec — never a silent failure.
 */
import { Input, BlobSource, MATROSKA, CanvasSink } from 'mediabunny';
import JSZip from 'jszip';
import { ProcessingStats, OutputFormat, resolveExportDimensions } from '../types';
import type { MkvMetadata } from './mkvSupport';

const CODEC_LABELS: Record<string, string> = {
  avc: 'H.264',
  hevc: 'HEVC (H.265)',
  vp8: 'VP8',
  vp9: 'VP9',
  av1: 'AV1',
  prores: 'ProRes',
};

const openMkv = async (file: File) => {
  const input = new Input({ source: new BlobSource(file), formats: [MATROSKA] });
  if (!(await input.canRead())) {
    input.dispose();
    throw new Error('CODEC_UNSUPPORTED: This file could not be read as an MKV video. It may be corrupted, or it may not actually be an MKV file.');
  }
  const track = await input.getPrimaryVideoTrack();
  if (!track) {
    input.dispose();
    throw new Error('CODEC_UNSUPPORTED: No video track was found in this MKV file.');
  }
  const codec = track.codec ?? 'unknown';
  if (!(await track.canDecode())) {
    input.dispose();
    const label = CODEC_LABELS[codec] ?? codec.toUpperCase();
    throw new Error(
      `CODEC_UNSUPPORTED: This MKV uses the ${label} codec, which your browser cannot decode. ` +
      'Try Chrome or Safari (best HEVC support), or convert the file to MP4 (H.264) with HandBrake (free) and drop it here again.'
    );
  }
  return { input, track, codec };
};

export const readMkvMetadata = async (file: File): Promise<MkvMetadata> => {
  const { input, track, codec } = await openMkv(file);
  try {
    const [duration, width, height] = await Promise.all([
      input.computeDuration([track]),
      track.getDisplayWidth(),
      track.getDisplayHeight(),
    ]);
    return { duration, width, height, codec };
  } finally {
    input.dispose();
  }
};

interface MkvProcessOptions {
  file: File;
  fps: number;
  format: OutputFormat;
  quality?: number;
  maxFrames?: number;
  maxWidth?: number;
  onProgress: (stats: ProcessingStats) => void;
  onFrame?: (frameBlob: Blob, index: number) => void;
}

const canvasToBlob = (canvas: HTMLCanvasElement | OffscreenCanvas, mimeType: string, quality: number): Promise<Blob | null> => {
  if ('convertToBlob' in canvas) {
    return canvas.convertToBlob({ type: mimeType, quality });
  }
  return new Promise((resolve) => canvas.toBlob(resolve, mimeType, quality));
};

export const extractMkvFramesAndZip = async ({
  file,
  fps,
  format,
  quality = 0.92, // keep in sync with DEFAULT_FRAME_QUALITY in utils/videoProcessor.ts
  maxFrames,
  maxWidth = 0,
  onProgress,
  onFrame,
}: MkvProcessOptions): Promise<Blob> => {
  const { input, track } = await openMkv(file);
  const startTime = Date.now();
  try {
    const [duration, displayWidth, displayHeight, firstTimestamp] = await Promise.all([
      input.computeDuration([track]),
      track.getDisplayWidth(),
      track.getDisplayHeight(),
      track.getFirstTimestamp(),
    ]);

    // Same capture slots as the MP4 pipelines: t=0..duration inclusive at
    // each 1/fps step, so floor(duration*fps)+1 frames (see legacy seeker).
    let totalFrames = Math.max(1, Math.floor(duration * fps) + 1);
    if (maxFrames && totalFrames > maxFrames) totalFrames = maxFrames;

    const { width, height } = resolveExportDimensions(displayWidth, displayHeight, maxWidth);
    const sink = new CanvasSink(track, { width, height, fit: 'fill' });

    // MKV tracks can start at a non-zero timestamp; clamp slots into the
    // track's actual range so the first/last slots still return a frame.
    const timestamps = Array.from({ length: totalFrames }, (_, i) =>
      Math.min(Math.max(i / fps, firstTimestamp), Math.max(firstTimestamp, duration - 0.001))
    );

    const mimeType = format === 'png' ? 'image/png' : format === 'webp' ? 'image/webp' : format === 'avif' ? 'image/avif' : 'image/jpeg';
    const extension = format === 'png' ? 'png' : format === 'webp' ? 'webp' : format === 'avif' ? 'avif' : 'jpg';
    const exportQuality = format === 'png' ? 1 : quality;

    const zip = new JSZip();
    let processedFrames = 0;

    for await (const wrapped of sink.canvasesAtTimestamps(timestamps)) {
      if (!wrapped) continue; // no frame at this slot; next slot still runs
      const blob = await canvasToBlob(wrapped.canvas, mimeType, exportQuality);
      if (!blob) continue;
      const fileName = `frame_${processedFrames.toString().padStart(6, '0')}.${extension}`;
      if (format === 'png') {
        zip.file(fileName, blob, { compression: 'DEFLATE', compressionOptions: { level: 3 } });
      } else {
        zip.file(fileName, blob, { compression: 'STORE' });
      }
      if (onFrame) onFrame(blob, processedFrames);
      processedFrames++;

      const elapsed = (Date.now() - startTime) / 1000;
      const rate = processedFrames / Math.max(elapsed, 0.001);
      onProgress({
        totalFrames,
        processedFrames,
        progress: Math.round((processedFrames / totalFrames) * 100),
        startTime,
        estimatedTimeRemaining: (totalFrames - processedFrames) / rate,
      });
    }

    if (processedFrames === 0) {
      throw new Error('CODEC_UNSUPPORTED: No frames could be decoded from this MKV file. Try Chrome or Safari, or convert it to MP4 (H.264) with HandBrake (free).');
    }

    onProgress({ totalFrames, processedFrames, progress: 100, startTime, estimatedTimeRemaining: 0 });
    return await zip.generateAsync({
      type: 'blob',
      compression: format === 'png' ? 'DEFLATE' : 'STORE',
      compressionOptions: format === 'png' ? { level: 3 } : undefined,
    });
  } finally {
    input.dispose();
  }
};
