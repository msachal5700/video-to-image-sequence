export enum AppState {
  IDLE = 'IDLE',
  PROCESSING = 'PROCESSING',
  ZIPPING = 'ZIPPING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface VideoMetadata {
  name: string;
  duration: number;
  width: number;
  height: number;
  originalSize: number;
  type: string;
}

export interface ProcessingStats {
  totalFrames: number;
  processedFrames: number;
  progress: number; // 0 to 100
  startTime: number;
  estimatedTimeRemaining: number | null;
}

export type FrameRate = 1 | 5 | 10 | 12 | 15 | 24 | 25 | 30 | 60;

export const SUPPORTED_FPS: FrameRate[] = [1, 5, 10, 12, 15, 24, 25, 30, 60];

export type OutputFormat = 'jpg' | 'png' | 'webp' | 'avif';

/** Frame-extraction cadence: fixed FPS, one frame every N seconds, a fully manual custom interval, smart scene-change detection, or N frames spread evenly across the whole video. */
export type CadenceMode = 'fps' | 'interval' | 'manual' | 'scene' | 'evenly';
/** Unit for the manual/custom cadence input. */
export type ManualUnit = 'fps' | 'seconds' | 'minutes';

export const MIN_MANUAL_FPS = 0.1;
export const MAX_MANUAL_FPS = 60;
export const MIN_MANUAL_SECONDS = 0.1;
export const MAX_MANUAL_SECONDS = 3600;
export const MIN_MANUAL_MINUTES = 0.1;
export const MAX_MANUAL_MINUTES = 600;

/** Clamp a manual FPS value into the sane 0.1–60 range (decimals allowed). */
export const clampManualFps = (value: number): number => {
  if (!Number.isFinite(value)) return 2;
  return Math.min(MAX_MANUAL_FPS, Math.max(MIN_MANUAL_FPS, value));
};

/** Clamp a manual every-N-seconds value into the 0.1–3600 range (decimals allowed). */
export const clampManualSeconds = (value: number): number => {
  if (!Number.isFinite(value)) return 5;
  return Math.min(MAX_MANUAL_SECONDS, Math.max(MIN_MANUAL_SECONDS, value));
};

/** Clamp a manual every-N-minutes value into the 0.1–600 range (decimals allowed). */
export const clampManualMinutes = (value: number): number => {
  if (!Number.isFinite(value)) return 1;
  return Math.min(MAX_MANUAL_MINUTES, Math.max(MIN_MANUAL_MINUTES, value));
};

/** Effective FPS for the extraction pipeline when running in manual mode. */
export const manualToFps = (unit: ManualUnit, value: number): number => {
  if (unit === 'fps') return clampManualFps(value);
  if (unit === 'seconds') return 1 / clampManualSeconds(value);
  return 1 / (clampManualMinutes(value) * 60);
};

/* ── Evenly-spaced cadence (zap.tools-style "N evenly-spaced thumbnails") ── */

/** "Evenly spaced" frame-count bounds: 2–100 frames per video. */
export const MIN_EVEN_COUNT = 2;
export const MAX_EVEN_COUNT = 100;
export const DEFAULT_EVEN_COUNT = 12;

/** Quick-pick counts offered in the extractor UI for evenly-spaced mode. */
export const EVEN_COUNT_PRESETS = [6, 12, 24, 48] as const;

/** Clamp an evenly-spaced frame count into the sane 2–100 range (whole frames). */
export const clampEvenCount = (value: number): number => {
  if (!Number.isFinite(value)) return DEFAULT_EVEN_COUNT;
  return Math.min(MAX_EVEN_COUNT, Math.max(MIN_EVEN_COUNT, Math.round(value)));
};

/**
 * Effective FPS for the extraction pipeline when running in evenly-spaced
 * mode. Capture slots run t=0..duration inclusive (floor(duration*fps)+1
 * slots), so fps = (N-1)/duration yields exactly N slots: the first frame
 * and the last frame included — the same convention as the /video-to-pdf
 * "even" mode. The caller also passes maxFrames=N, which caps the output
 * even if float rounding lands a slot over the boundary.
 */
export const evenCountToFps = (count: number, duration: number): number => {
  const n = clampEvenCount(count);
  return (n - 1) / Math.max(duration, 0.001);
};

/* ── Smart scene-detection cadence ────────────────────────────────────────── */

/** Scene-detection sensitivity slider bounds (higher = catches subtler changes). */
export const MIN_SCENE_SENSITIVITY = 1;
export const MAX_SCENE_SENSITIVITY = 100;
export const DEFAULT_SCENE_SENSITIVITY = 55;

/**
 * Map the 1–100 sensitivity slider to a mean-absolute luma-difference threshold
 * (0–1). 1 → ~0.32 (only hard cuts), 100 → ~0.05 (catches subtle changes).
 */
export const sceneSensitivityToThreshold = (sensitivity: number): number => {
  const s = Math.min(MAX_SCENE_SENSITIVITY, Math.max(MIN_SCENE_SENSITIVITY, Math.round(sensitivity)));
  return 0.32 - (s / 100) * 0.27;
};

/** Detection sampling rate: ~2 probes per second on a downscaled canvas. */
export const SCENE_SAMPLE_FPS = 2;

/** Analysis width for scene differencing. Small = fast; cuts still obvious. */
export const SCENE_ANALYSIS_WIDTH = 160;

/**
 * Settle capture ("pause to capture", ToolKoala-style): after a cut is
 * detected, keep probing until the picture stops changing, so screen
 * recordings yield sharp settled pages instead of mid-scroll frames.
 * A probe counts as stable when its mean-absolute luma difference from the
 * previous probe is under this threshold (~1 grey level on average).
 */
export const SCENE_SETTLE_THRESHOLD = 0.004;
/** Consecutive stable probes that count as "the screen has settled". */
export const SCENE_SETTLE_STABLE_PROBES = 2;
/** Give up waiting for a settle after this long; keep the latest probe. */
export const SCENE_SETTLE_MAX_WAIT_S = 2;

/** Upper bound on detected scenes per video (memory/time guard). */
export const MAX_SCENE_FRAMES = 500;

/* ── Max frame width (FramePeel-style downscale) ───────────────────────── */

/** Max-width presets offered in the extractor UI; 0 = original (full resolution). */
export const MAX_WIDTH_PRESETS = [0, 1920, 1280, 720] as const;

/** Hard memory guard: no exported frame exceeds this on its longest side. */
export const MAX_EXPORT_DIM = 1920;

/**
 * Resolve export dimensions for a frame. Never upscales: a maxWidth only
 * shrinks videos wider than it (aspect ratio preserved), and the 1920
 * memory cap still applies to the longest side when no maxWidth is set.
 * `maxWidth = 0` means original — today's behaviour, unchanged.
 */
export const resolveExportDimensions = (
  videoWidth: number,
  videoHeight: number,
  maxWidth = 0
): { width: number; height: number } => {
  let ratio = 1;
  if (maxWidth > 0 && videoWidth > maxWidth) {
    ratio = Math.min(ratio, maxWidth / videoWidth);
  }
  if (videoWidth > MAX_EXPORT_DIM || videoHeight > MAX_EXPORT_DIM) {
    ratio = Math.min(ratio, MAX_EXPORT_DIM / videoWidth, MAX_EXPORT_DIM / videoHeight);
  }
  return {
    width: Math.max(1, Math.round(videoWidth * ratio)),
    height: Math.max(1, Math.round(videoHeight * ratio)),
  };
};

/** Clamp a scene-sensitivity slider value into the sane 1–100 range. */
export const clampSceneSensitivity = (value: number): number => {
  if (!Number.isFinite(value)) return DEFAULT_SCENE_SENSITIVITY;
  return Math.min(MAX_SCENE_SENSITIVITY, Math.max(MIN_SCENE_SENSITIVITY, Math.round(value)));
};


/** Preset "every N seconds" intervals offered in the extractor UI. */
export const INTERVAL_PRESETS = [1, 5, 10, 30] as const;

export const MIN_INTERVAL_SECONDS = 1;
export const MAX_INTERVAL_SECONDS = 3600;

/** Clamp a custom every-N-seconds value into the sane 1–3600 range. */
export const clampIntervalSeconds = (value: number): number => {
  if (!Number.isFinite(value)) return 5;
  return Math.min(MAX_INTERVAL_SECONDS, Math.max(MIN_INTERVAL_SECONDS, Math.round(value)));
};

/** Effective FPS for the extraction pipeline when running in interval mode. */
export const intervalToFps = (intervalSeconds: number): number =>
  1 / clampIntervalSeconds(intervalSeconds);

