import React from 'react';
import VideoToImages from './VideoToImages';
import SEOHead from '../components/SEOHead';
import Breadcrumb from '../components/Breadcrumb';
import GoogleAdUnit from '../components/GoogleAdUnit';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const faqs = [
  {
    q: 'What does "video to frames" mean?',
    a: 'Converting video to frames means turning a video file into a sequence of still images — one image per extracted frame, saved as JPG or PNG files with sequential names like frame_0001.jpg, frame_0002.jpg. Each image is a single frozen moment from the video timeline, ready to edit, analyze, or reassemble.'
  },
  {
    q: 'How many frames will I get from my video?',
    a: 'It depends on the frame rate you choose. At 1 frame per second, a 60-second video produces 60 images. At the video\u2019s native 30 fps, the same clip produces 1,800 images. Lower rates are best for thumbnails and contact sheets; higher rates suit animation work and AI datasets where every moment matters.'
  },
  {
    q: 'How many frames can I extract without crashing the browser?',
    a: 'The tool sets no hard frame limit — the real ceiling is your browser tab\u2019s memory, which depends on device RAM, video resolution and length, and output format. The extractor is built to stay lean: frames are captured one at a time and streamed into the ZIP download, the on-screen grid shows only 30 previews at once, and previously processed frames are released between batch videos. As a rule of thumb, extractions of a few hundred frames work smoothly on almost any device; if you need thousands of frames from a long or 4K video, switch to every-N-seconds interval mode or a lower frame rate, keep a single tab open, and download the ZIP instead of opening every image.'
  },
  {
    q: 'What should I do if extraction slows down or the tab runs out of memory?',
    a: 'Your video is never uploaded — all processing happens locally — so nothing is lost: the original file stays untouched on your device. If the tab stalls, cancel the extraction and retry with a lower frame rate or a longer interval, close other heavy tabs, and prefer a desktop browser (Chrome or Firefox) for very large jobs. PNG output uses more memory than JPG at full resolution, so switching to JPG helps; for very long videos, split the clip into shorter segments and extract each separately.'
  },
  {
    q: 'What is the difference between converting video to frames and taking a screenshot?',
    a: 'A screenshot captures one hand-picked moment. Converting video to frames produces the entire sequence systematically — evenly spaced, sequentially numbered, and complete. If you need three stills, take screenshots; if you need every moment of a clip as images, convert the video to frames.'
  },
  {
    q: 'Can I convert video to frames for stop motion or animation work?',
    a: 'Yes. Animators routinely convert reference video to frames to study motion, trace movement (rotoscoping), or build onion-skin guides. Because the exported frames are sequentially numbered, they drop straight into animation software like Blender, After Effects, or Dragonframe as an image sequence.'
  },
  {
    q: 'How are the exported frames named?',
    a: 'Frames are exported with zero-padded sequential names (frame_0001.jpg, frame_0002.jpg, and so on) so they sort correctly in every file manager and import as an ordered image sequence in video editors. You can download them individually or all at once as a ZIP archive.'
  },
  {
    q: 'How do I choose the right frame rate for extraction?',
    a: 'Match the rate to the job: 1 fps for thumbnails, storyboards, and contact sheets; 2\u20135 fps for evenly spaced AI training samples; 12\u201324 fps for smooth animation reference; full native fps only when you need literally every frame, since file counts grow fast. Start low — you can always re-run at a higher rate.'
  },
  {
    q: 'Can I extract a fixed number of frames spread across the whole video?',
    a: 'Yes — switch to the "Evenly spaced" tab and pick how many frames you want (2–100, 12 by default). The tool spreads them evenly from the first frame to the last, so a 10-minute lecture and a 30-second clip both give you exactly that many frames. It is the fastest way to make a storyboard or contact sheet, or to get a quick overview of a long video without doing any duration maths.'
  },
  {
    q: 'Does converting video to frames reduce image quality?',
    a: 'Extraction itself is lossless — each frame is captured exactly as the video decoder renders it. Quality only changes if you choose a lossy output format: JPG applies compression (adjustable), while PNG preserves every pixel. For maximum fidelity, extract as PNG.'
  },
  {
    q: 'Can I turn extracted frames back into a video?',
    a: 'Yes. A numbered frame sequence can be reassembled into video in any editor, or with our free Images to Video tool, which stitches JPG/PNG sequences into a WebM video right in your browser.'
  },
  {
    q: 'Is there a free tool to extract frames from a video?',
    a: 'Yes — this free video to frames tool runs entirely in your browser. Upload an MP4, MOV, or WEBM video, pick a frame rate from 1 fps to full native fps, and download JPG or PNG stills individually or as a ZIP. There is no signup, no upload, no watermark, and no file-size cap beyond your device\u2019s memory.'
  },
  {
    q: 'How can I convert a video to photo frames?',
    a: 'To convert a video to photo frames, load your video into a frame extractor, choose how many frames per second to pull, and pick JPG for small files or PNG for lossless quality. The tool saves each moment as a numbered still image — frame_0001.jpg, frame_0002.jpg — which you can download one by one or as a single ZIP archive.'
  },
  {
    q: 'How do I put a video into a frame?',
    a: 'Putting a video into a frame means extracting one still image from it. Open the video in a frame extractor, scrub to the exact moment — or enter a precise timestamp — and save that frame as JPG or PNG. For a whole sequence instead of one still, extract at your chosen frame rate and download every frame.'
  },
  {
    q: 'How to convert video into fps?',
    a: 'To convert video into fps, choose a frame rate in a frame extractor — for example, 1 fps pulls one frame per second, 24 fps matches film, and 30 fps matches most video. The tool then saves one still image for each selected moment, numbered in order, so you can download the frames individually or as a ZIP.'
  }
];

const VideoToFrames: React.FC = () => {
  const { t } = useTranslation();

  const webAppSchema = {
    "@type": "WebApplication",
    "name": "Video to Frames — Free Online Converter, No Signup Needed",
    "url": "https://www.videotoimagesequence.online/video-to-frames",
    "image": "https://www.videotoimagesequence.online/og-image.png",
    "description": "Extract frames from video free in your browser — no upload, no signup, no watermark. Set the frame rate, download JPG/PNG stills or the full sequence as ZIP.",
    "applicationCategory": "MultimediaApplication",
    "applicationSubCategory": "Video to Frames Converter",
    "operatingSystem": "All — Browser-based (Chrome, Firefox, Safari, Edge)",
    "browserRequirements": "Requires HTML5, WebAssembly and Javascript support",
    "featureList": [
      "Convert any video into a numbered frame sequence",
      "Adjustable extraction rate from 1 fps to full native fps",
      "Export frames as JPG or PNG with sequential filenames",
      "Download all frames as a single ZIP archive",
      "Import-ready sequences for Blender, Premiere, and After Effects",
      "100% browser-based — videos never leave your device"
    ],
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  const faqSchema = {
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a
      }
    }))
  };

  const howToSchema = {
    "@type": "HowTo",
    "name": "How to Convert Video to Frames Online",
    "description": "Turn any video into a numbered sequence of JPG or PNG still images, free in your browser. Pick a frame rate, extract, and download the sequence as a ZIP.",
    "totalTime": "PT2M",
    "step": [
      {
        "@type": "HowToStep",
        "name": "Load your video",
        "text": "Drag and drop an MP4, MOV, or WEBM file into the converter above — it never leaves your browser."
      },
      {
        "@type": "HowToStep",
        "name": "Set the frame rate",
        "text": "Choose how many frames per second to pull: 1 fps for thumbnails and contact sheets, higher for animation or dataset work."
      },
      {
        "@type": "HowToStep",
        "name": "Pick JPG or PNG",
        "text": "JPG keeps files small; PNG keeps every pixel lossless for editing and compositing."
      },
      {
        "@type": "HowToStep",
        "name": "Convert and preview",
        "text": "Start the conversion and watch the numbered frame sequence build up in the preview grid."
      },
      {
        "@type": "HowToStep",
        "name": "Download the sequence",
        "text": "Grab individual frames or download the whole numbered sequence as a ZIP, ready to import into any editor."
      }
    ]
  };

  const organizationSchema = {
    "@type": "Organization",
    "name": "Video to Image Sequence Online",
    "url": "https://www.videotoimagesequence.online",
    "logo": {
      "@type": "ImageObject",
      "url": "https://www.videotoimagesequence.online/og-image.png"
    }
  };

  const pageSchemas = {
    "@context": "https://schema.org",
    "@graph": [webAppSchema, faqSchema, howToSchema, organizationSchema]
  };

  return (
    <div className="w-full mx-auto pb-16 font-sans">
      <script type="application/ld+json">
        {JSON.stringify(pageSchemas)}
      </script>
      <SEOHead
        title={t('videoToFrames.title')}
        description={t('videoToFrames.description')}
        canonical="https://www.videotoimagesequence.online/video-to-frames"
        ogTitle={t('videoToFrames.title')}
        ogDescription={t('videoToFrames.description')}
        ogImage="https://www.videotoimagesequence.online/og-image.png"
        ogType="website"
        keywords={t('videoToFrames.keywords')}
      />

      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Video to Frames', path: '/video-to-frames' }]} />

      {/* ── HERO SECTION ── */}
      <section className="text-center max-w-4xl mx-auto pt-10 pb-10 px-4">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 leading-tight tracking-tight font-display">
          {t('videoToFrames.h1')}<br />
          <span className="text-cyan-400">{t('videoToFrames.h1Sub')}</span>
        </h1>

        <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
          {t('videoToFrames.hero')}
        </p>

        <div className="flex flex-wrap justify-center gap-3 text-xs text-gray-400 mb-10">
          {[
            t('badges.private'),
            t('badges.fast'),
            t('badges.free')
          ].map(badge => (
            <span key={badge} className="bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-full">
              {badge}
            </span>
          ))}
        </div>
      </section>

      {/* Main Tool Content */}
      <div className="animate-fade-in min-h-[400px] px-4 mb-4">
        <VideoToImages />
      </div>

      {/* ── INTRO (keyword plan: format + FPS + local processing) ── */}
      <section className="max-w-4xl mx-auto px-4 mt-2">
        <p className="text-center text-gray-400 leading-relaxed">
          Need video to frames in PNG for lossless quality, or JPG for smaller files? Choose your format and frame rate above — every frame is extracted locally in your browser, so your video never leaves your device.
        </p>
      </section>

      {/* ── EZGIF COMPARISON CROSS-LINK ── */}
      <section className="max-w-4xl mx-auto px-4 mt-2">
        <p className="text-center text-sm text-gray-500">
          Comparing with Ezgif? See our{' '}
          <Link to="/blog/ezgif-alternative-video-to-image-sequence" className="text-cyan-400 hover:underline">
            honest Ezgif video-to-JPG comparison
          </Link>
          .
        </p>
      </section>

      {/* ── WHAT VIDEO TO FRAMES MEANS ── */}
      <section className="max-w-4xl mx-auto py-12 px-4 mt-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Video In, Numbered Frames Out
        </h2>
        <p className="text-gray-400 leading-relaxed mb-4">
          A video is just a rapid sequence of still images played back fast enough to look like motion. Converting video to frames reverses that process: the tool decodes your video and saves each chosen moment as its own image file, numbered in order — frame_0001.jpg, frame_0002.jpg, and so on.
        </p>
        <p className="text-gray-400 leading-relaxed">
          The result is an <strong className="text-white">image sequence</strong>, the same format professional pipelines use everywhere. Video editors import sequences for frame-by-frame work, 3D software uses them as animated textures, and machine-learning teams feed them to models as training data. Because the files are sequentially numbered, any software that understands image sequences will play them back in the right order automatically.
        </p>
      </section>

      {/* ── HOW TO USE ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          How to Convert Video to Frames Online
        </h2>
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8">
          <ol className="space-y-4">
            {[
              { num: '1', title: 'Load your video', desc: 'Drag and drop an MP4, MOV, or WEBM file. It is decoded locally — nothing is uploaded.' },
              { num: '2', title: 'Set the frame rate', desc: 'Choose frames per second: 1 fps for thumbnails and contact sheets, higher for animation or dataset work.' },
              { num: '3', title: 'Pick JPG or PNG', desc: 'JPG for compact files, PNG for lossless quality and transparency support.' },
              { num: '4', title: 'Convert and preview', desc: 'Run the conversion and watch the numbered sequence appear in the preview grid.' },
              { num: '5', title: 'Download the sequence', desc: 'Save individual frames or download the entire numbered sequence as one ZIP file.' },
            ].map(({ num, title, desc }) => (
              <li key={num} className="flex gap-4">
                <div className="flex-shrink-0 w-8 h-8 bg-cyan-500/20 border border-cyan-500 rounded-full flex items-center justify-center">
                  <span className="text-cyan-400 font-bold text-sm">{num}</span>
                </div>
                <div>
                  <p className="text-white font-semibold">{title}</p>
                  <p className="text-gray-500 text-sm">{desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Google AdSense ad — Post How-To */}
      <div className="max-w-5xl mx-auto px-4">
        <GoogleAdUnit />
      </div>

      {/* ── USE CASES ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          What People Use Video-to-Frames For
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Animation &amp; Rotoscoping</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Convert reference footage to frames to study motion, trace movement frame by frame, or build onion-skin guides. Numbered sequences import directly into Blender, After Effects, and Dragonframe.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">AI Training Datasets</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Machine-learning workflows need thousands of labeled stills. Extracting 2–5 frames per second from source video is the fastest honest way to build a diverse, sequential training set.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Contact Sheets &amp; Storyboards</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              One frame per second gives you a visual index of an entire clip — perfect for reviewing footage, pitching a storyboard, or finding the exact moment worth keeping. Try the dedicated <Link to="/video-contact-sheet" className="text-cyan-400 hover:underline">video contact sheet maker</Link> for a printable grid.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Thumbnails &amp; Key Art</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Scan a whole video as stills, pick the sharpest or most expressive frame, and you have a thumbnail or poster image without scrubbing through a timeline by hand.
            </p>
          </div>
        </div>
      </section>

      {/* ── SUPPORTED VIDEO FORMATS ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Supported Video Formats
        </h2>
        <p className="text-gray-400 leading-relaxed mb-6">
          Best supported: MP4, MOV, and WEBM. Other formats such as AVI or MKV may work only when your browser supports the video codec.
        </p>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {['MP4', 'MOV', 'WEBM'].map(format => (
            <div key={format} className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center">
              <p className="text-cyan-400 font-bold text-lg">{format}</p>
              <p className="text-gray-500 text-xs mt-1">Best Supported</p>
            </div>
          ))}
          {['AVI', 'MKV'].map(format => (
            <div key={format} className="bg-gray-900 border border-gray-800 rounded-lg p-4 text-center opacity-60">
              <p className="text-gray-400 font-bold text-lg">{format}</p>
              <p className="text-gray-500 text-xs mt-1">Codec Dependent</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HD / ORIGINAL RESOLUTION ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Video to Frames in HD — Keep Original Resolution
        </h2>
        <p className="text-gray-400 leading-relaxed mb-4">
          By default, extracted frames keep your video's original resolution — a 4K clip gives you 4K stills, with no upscaling and no added compression beyond the format you choose. If you need smaller files, the Max frame width control in the tool downscales exports to 1920, 1280, or 720 px while your source video stays untouched.
        </p>
        <p className="text-gray-400 leading-relaxed">
          For lossless HD stills, choose PNG — every pixel preserved, including transparency. For smaller HD files, choose JPG. Need pixel-perfect PNG sequences specifically? Try the dedicated <Link to="/video-to-png" className="text-cyan-400 hover:underline">video to PNG converter</Link>.
        </p>
      </section>

      {/* ── ZIP / SINGLE DOWNLOADS ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Download Frames as a ZIP or One by One
        </h2>
        <p className="text-gray-400 leading-relaxed mb-4">
          After extraction, download the whole numbered sequence as a single ZIP archive — the fastest option for large sets, hundreds of frames in one click, with filenames already in timeline order. Or click any frame in the preview grid to save just that still.
        </p>
        <p className="text-gray-400 leading-relaxed">
          ZIP suits full sequences for editing, datasets, and animation; single downloads suit thumbnails and key art, where you only need one perfect moment.
        </p>
      </section>

      {/* ── YOUTUBE CREATORS ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Video to Frames for YouTube Creators
        </h2>
        <p className="text-gray-400 leading-relaxed mb-4">
          YouTube has no frame-download button — but any video file you own or have downloaded can be turned into frames here. Drop the MP4 or MOV file into the tool above, pick your frame rate, and pull thumbnails, key art, or storyboard stills at full resolution. Because everything runs locally, your footage never leaves your device.
        </p>
        <p className="text-gray-400 leading-relaxed">
          For thumbnails that actually get clicked, see our guide on <Link to="/blog/video-thumbnails-that-get-clicks" className="text-cyan-400 hover:underline">video thumbnails that get clicks</Link> — or grab one exact moment with the <Link to="/screenshot-from-video" className="text-cyan-400 hover:underline">screenshot from video</Link> tool.
        </p>
      </section>

      {/* ── BROWSER NOTICE ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-cyan-950/20 border-l-4 border-cyan-500 rounded-r-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-2">
            Browser Processing Notice
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            No server upload required. Processing happens in your browser, so large files depend on your device memory, browser performance, video length, and codec support. Extracting at full native fps from long 4K videos can exceed browser memory — if the tab slows down, use a lower frame rate or a shorter clip.
          </p>
        </div>
      </section>

      {/* ── TROUBLESHOOTING ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Troubleshooting Common Issues
        </h2>
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Too Many Frames to Handle</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              A 10-minute video at 30 fps is 18,000 images — more than most browsers can hold. Drop to 1–2 fps for review work, or split long videos into shorter segments before converting.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Frames Look Blurry</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Extracted frames can only be as sharp as the source video. If frames look soft, the video itself is low-resolution or heavily compressed — try a higher-quality source file, and export as PNG to avoid adding JPG compression on top.
            </p>
          </div>
        </div>
      </section>

      {/* ── RELATED TOOLS (INTERNAL LINKING) ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          More Free Frame Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/video-notes-extractor" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video Notes Extractor</h3>
            <p className="text-gray-500 text-xs">Turn lecture videos into study notes — pick frames, download ZIP or PDF.</p>
          </Link>
          <Link to="/video-metadata-inspector" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video Metadata Inspector</h3>
            <p className="text-gray-500 text-xs">Check a video's codec, container, FPS, and bitrate without uploading.</p>
          </Link>
          <Link to="/video-to-jpg" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video to JPG</h3>
            <p className="text-gray-500 text-xs">Convert any video into JPG still images.</p>
          </Link>
          <Link to="/video-to-png" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video to PNG</h3>
            <p className="text-gray-500 text-xs">Lossless PNG frames with transparency support.</p>
          </Link>
          <Link to="/screenshot-from-video" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Screenshot from Video</h3>
            <p className="text-gray-500 text-xs">Capture a single frame at any timestamp.</p>
          </Link>
          <Link to="/video-contact-sheet" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video Contact Sheet</h3>
            <p className="text-gray-500 text-xs">Grid overview of key frames with timestamps.</p>
          </Link>
          <Link to="/images-to-video" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Images to Video</h3>
            <p className="text-gray-500 text-xs">Stitch your frame sequence back into a video.</p>
          </Link>
          <Link to="/blog/cloudinary-video-to-image-sequence-alternative" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Cloudinary Comparison</h3>
            <p className="text-gray-500 text-xs">Honest look at Cloudinary's tool vs 100% local extraction.</p>
          </Link>
          <Link to="/gif-to-frames" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">GIF to Frames</h3>
            <p className="text-gray-500 text-xs">Extract still frames from animated GIFs and WebP.</p>
          </Link>
          <Link to="/video-to-sprite-sheet" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video to Sprite Sheet</h3>
            <p className="text-gray-500 text-xs">Turn video into game-ready sprite sheets with JSON data.</p>
          </Link>
          <Link to="/video-color-palette" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video Color Palette</h3>
            <p className="text-gray-500 text-xs">Extract dominant HEX/RGB colors from any video.</p>
          </Link>
        </div>
      </section>

      {/* ── FAQ ── */}
      <section className="max-w-3xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 font-display">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="border border-gray-800 bg-gray-900/50 rounded-xl p-5 cursor-pointer group hover:border-cyan-800 transition-colors">
              <summary className="font-medium text-white text-sm md:text-base list-none flex justify-between items-center group-open:text-cyan-400">
                {faq.q}
                <span className="text-cyan-400 transition-transform group-open:rotate-180">▼</span>
              </summary>
              <p className="mt-4 text-gray-400 text-sm leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};

export default VideoToFrames;
