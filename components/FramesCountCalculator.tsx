import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const FPS_PRESETS = [24, 25, 30, 60];

/**
 * Frames Count Calculator — estimates how many frames a video contains and
 * how many images interval extraction will produce, before you extract.
 *
 * Math mirrors the site's extraction code (components/Controls.tsx):
 *   total frames    = duration in seconds × fps
 *   interval frames = floor(duration / interval) + 1
 * The +1 is because extraction includes the frame at 0 seconds and, when the
 * duration divides evenly, the final frame too — a 60-second video sampled
 * every 5 seconds gives 13 frames, not 12.
 */
const FramesCountCalculator: React.FC = () => {
  const [minutes, setMinutes] = useState('1');
  const [seconds, setSeconds] = useState('0');
  const [fps, setFps] = useState('30');
  const [interval, setIntervalSeconds] = useState('5');

  const durationSeconds =
    Math.max(0, parseFloat(minutes) || 0) * 60 +
    Math.max(0, parseFloat(seconds) || 0);
  const fpsValue = Math.max(0, parseFloat(fps) || 0);
  const intervalValue = Math.max(0, parseFloat(interval) || 0);

  const totalFrames = Math.round(durationSeconds * fpsValue);
  const intervalFrames =
    durationSeconds > 0 && intervalValue > 0
      ? Math.floor(durationSeconds / intervalValue) + 1
      : 0;

  const inputClass =
    'w-full bg-gray-950 border border-gray-800 rounded-xl px-4 py-3 text-white text-base focus:outline-none focus:border-cyan-500 transition-colors';
  const labelClass =
    'block text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider';

  return (
    <section id="frames-count-calculator" className="max-w-4xl mx-auto py-16 px-4">
      <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
        Frames Count Calculator
      </h2>
      <p className="text-gray-400 mb-6 leading-relaxed">
        How many images will you actually get? A video&apos;s total frame count
        is its duration multiplied by its frame rate — a 60-second clip at
        30 fps holds 1,800 frames. If you sample one frame every few seconds
        instead, the count drops fast: the same clip at a 5-second interval
        gives 13 frames, because extraction includes the first frame at
        0 seconds and the last one at the end. Enter your video&apos;s length
        below to see both numbers before you extract with our{' '}
        <Link to="/video-to-frames" className="text-cyan-400 underline hover:text-cyan-300">
          video to frames extractor
        </Link>{' '}
        or the{' '}
        <Link to="/extract-frame-every-5-seconds" className="text-cyan-400 underline hover:text-cyan-300">
          extract a frame every 5 seconds tool
        </Link>
        .
      </p>

      <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label htmlFor="fcc-minutes" className={labelClass}>
              Duration (minutes)
            </label>
            <input
              id="fcc-minutes"
              type="number"
              inputMode="decimal"
              min="0"
              step="1"
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="fcc-seconds" className={labelClass}>
              Duration (seconds)
            </label>
            <input
              id="fcc-seconds"
              type="number"
              inputMode="decimal"
              min="0"
              step="1"
              value={seconds}
              onChange={(e) => setSeconds(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="fcc-fps" className={labelClass}>
              Frame rate (fps)
            </label>
            <input
              id="fcc-fps"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={fps}
              onChange={(e) => setFps(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="fcc-interval" className={labelClass}>
              Extract every (seconds)
            </label>
            <input
              id="fcc-interval"
              type="number"
              inputMode="decimal"
              min="0"
              step="any"
              value={interval}
              onChange={(e) => setIntervalSeconds(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-8" role="group" aria-label="Common frame rates">
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider mr-1">
            Common fps:
          </span>
          {FPS_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              aria-pressed={fpsValue === preset}
              onClick={() => setFps(String(preset))}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition ${
                fpsValue === preset
                  ? 'bg-cyan-500 text-gray-950 border-cyan-500'
                  : 'bg-gray-950 text-gray-300 border-gray-800 hover:border-cyan-700'
              }`}
            >
              {preset} fps
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" aria-live="polite">
          <div className="bg-gray-950 border border-gray-800 rounded-2xl p-5 text-center">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Total frames in video
            </p>
            <p className="text-3xl md:text-4xl font-bold text-white font-display">
              {totalFrames.toLocaleString()}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              {durationSeconds.toLocaleString()} seconds × {fpsValue} fps
            </p>
          </div>
          <div className="bg-gray-950 border border-gray-800 rounded-2xl p-5 text-center">
            <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
              Frames extracted at this interval
            </p>
            <p className="text-3xl md:text-4xl font-bold text-cyan-400 font-display">
              {intervalFrames.toLocaleString()}
            </p>
            <p className="text-gray-500 text-sm mt-2">
              one frame every {intervalValue} seconds, first and last included
            </p>
          </div>
        </div>
      </div>

      <p className="text-gray-500 text-sm mt-4 leading-relaxed">
        Real videos can vary slightly — variable frame rate recordings and
        rounding at the final frame may shift the true count by a frame or
        two. The interval count matches how this site extracts: frames at
        0 seconds, then every interval, up to the end of the video.
      </p>
    </section>
  );
};

export default FramesCountCalculator;
