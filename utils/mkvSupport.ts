/**
 * MKV detection helpers. Kept free of any Mediabunny import so this module
 * can sit in the main bundle; the heavy decoder chunk (utils/mkvExtractor.ts)
 * is dynamic-imported only when the user actually selects an .mkv file.
 *
 * MKV files frequently arrive with an empty MIME type (Windows) or
 * video/x-matroska, so detection is extension-first.
 */
export const isMkvFile = (file: File): boolean =>
  /\.mkv$/i.test(file.name) || file.type === 'video/x-matroska';

/** True for formats the frame extractor accepts; MKV only where supported. */
export const isSupportedVideoFile = (file: File, acceptMkv: boolean): boolean =>
  file.type.startsWith('video/') || (acceptMkv && isMkvFile(file));

export interface MkvMetadata {
  duration: number;
  width: number;
  height: number;
  codec: string;
}

/**
 * Read duration/dimensions/codec of an MKV via the lazy Mediabunny chunk.
 * Throws an honest, user-facing error (CODEC_UNSUPPORTED: ...) when the
 * browser cannot decode the track's codec — never fails silently.
 */
export const probeMkvMetadata = async (file: File): Promise<MkvMetadata> => {
  const { readMkvMetadata } = await import('./mkvExtractor');
  return readMkvMetadata(file);
};
