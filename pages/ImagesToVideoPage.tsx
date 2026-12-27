import React from 'react';
import ImagesToVideo from './ImagesToVideo';
import SEOHead from '../components/SEOHead';
import { localizedUrl } from '../utils/localizedRoutes';
import Breadcrumb from '../components/Breadcrumb';
import GoogleAdUnit from '../components/GoogleAdUnit';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePageLang } from '../hooks/usePageLang';

const faqs = [
  {
    q: 'Is there a file size limit for images?',
    a: 'No server upload required. Processing happens in your browser, so large files depend on your device memory, browser performance, video length, and codec support.'
  },
  {
    q: 'What video format does the Images to Video tool output?',
    a: 'You can export MP4 (.mp4) or WebM (.webm). MP4 export works in browsers that support MP4 recording (Chrome 126+, Edge, and Safari 17+); in other browsers, such as Firefox, the tool exports WebM instead. Both formats play in modern browsers, YouTube, and major editing software.'
  },
  {
    q: 'How do I control the video speed?',
    a: 'Use the FPS selector to configure your speed. A higher FPS (like 24 or 30 FPS) makes the frames cycle faster; a lower FPS (like 1 or 5 FPS) makes it play like a slideshow.'
  },
  {
    q: 'Can I use PNG images with transparency?',
    a: 'Yes. You can upload PNG files with alpha transparency. They will be composited onto a black background in the output video file.'
  },
  {
    q: 'What resolution will the output video be if my images are different sizes?',
    a: 'The output typically locks to the dimensions of the first image, with the others adapted to fit — which is exactly why mixed sizes cause letterboxing or distortion. Standardize your images to one resolution beforehand (e.g. 1920×1080) for a clean result.'
  },
  {
    q: 'Can each image have a different duration, or must they all be the same?',
    a: 'The images-to-video tool applies one uniform duration to every image in the batch — variable per-image timing is not supported. If you need an image to linger longer, duplicate that file in the sequence (e.g. include it three times at 1s each for a 3-second hold).'
  },
  {
    q: 'Can I add background music or narration to the video?',
    a: 'No — the tool produces a silent video from images only. Add audio afterward with a free editor like CapCut, DaVinci Resolve, or even your phone\u2019s built-in editor; export the silent video first, then layer music or voiceover on top.'
  }
];

const ImagesToVideoPage: React.FC = () => {
  const { t } = useTranslation();
  const pageLang = usePageLang();
  const webAppSchema = {
    "@type": "WebApplication",
    "name": "Image Sequence to MP4 Converter",
    "url": "https://www.videotoimagesequence.online/images-to-video",
    "image": "https://www.videotoimagesequence.online/og-image.png",
    "description": "Convert a sequence of JPG or PNG images into a video online for free. No upload required. Browser-based, private, and fast.",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires HTML5 and Javascript support",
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
    "name": "How to Convert Images to Video Online",
    "description": "Learn how to stitch a sequence of images into an MP4 or WebM video locally in your browser.",
    "totalTime": "PT1M",
    "step": [
      {
        "@type": "HowToStep",
        "name": "Select Image Files",
        "text": "Drop your image sequence files in alphabetical order into the compilation tool."
      },
      {
        "@type": "HowToStep",
        "name": "Set Frame Rate",
        "text": "Choose the target playback speed (FPS) for the output video."
      },
      {
        "@type": "HowToStep",
        "name": "Encode the Video",
        "text": "Compile the frames using MediaRecorder directly in your browser memory."
      },
      {
        "@type": "HowToStep",
        "name": "Save Video File",
        "text": "Download the generated MP4 or WebM video file to your local drive."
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
        title={t('imagesToVideo.title')}
        description={t('imagesToVideo.description')}
        canonical={localizedUrl('/images-to-video', pageLang)}
        ogTitle={t('imagesToVideo.title')}
        ogDescription={t('imagesToVideo.description')}
        ogImage="https://www.videotoimagesequence.online/og-image.png"
        ogType="website"
        keywords={t('imagesToVideo.keywords')}
      />
      

      {/* Breadcrumb */}
      <Breadcrumb items={[{ label: 'Images to Video', path: '/images-to-video' }]} />

      {/* ── HERO SECTION ── */}
      <section className="text-center max-w-4xl mx-auto pt-10 pb-10 px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight font-display">
          {t('imagesToVideo.h1')}<br />
          <span className="text-cyan-400">{t('imagesToVideo.h1Sub')}</span>
        </h1>

        <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed hero-description">
          {t('imagesToVideo.hero')}
        </p>

        {/* Trust badges */}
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

      {/* Google AdSense ad — Pre-Tool */}
      <div className="max-w-5xl mx-auto px-4">
        <GoogleAdUnit />
      </div>

      {/* Main Tool Content */}
      <div className="animate-fade-in min-h-[400px] px-4">
        <ImagesToVideo />
      </div>

      {/* ── BROWSER SECURITY & PRIVACY ── */}
      <section className="max-w-4xl mx-auto py-12 px-4 mt-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Private, In-Browser Video Rendering
        </h2>
        <p className="text-gray-400 leading-relaxed">
          Keep your image datasets, animation frames, and private sequences completely confidential. Our tool decodes and compiles your source JPG/PNG sequence directly inside your local web browser. Your images are never uploaded to any remote server, keeping your data entirely in your own hands.
        </p>
      </section>

      {/* ── HOW TO USE ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          How to Convert an Image Sequence to Video Online
        </h2>
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8">
          <ol className="list-decimal pl-6 space-y-4 text-gray-300 marker:text-cyan-500 marker:font-bold">
            <li>
              <strong className="text-white">Load Images:</strong> Drag and drop your JPG or PNG image files into the upload zone above. Files are automatically sorted numerically by name.
            </li>
            <li>
              <strong className="text-white">Configure Frame Rate (FPS):</strong> Choose your desired speed. Standard web video is typically 30 FPS.
            </li>
            <li>
              <strong className="text-white">Stitch:</strong> Click "Generate Video" to render your images into a single video file.
            </li>
            <li>
              <strong className="text-white">Download:</strong> Preview the output in the player and click the download button to save it as an MP4 or WebM file.
            </li>
          </ol>
        </div>
      </section>

      {/* Google AdSense ad — Post How-To */}
      <div className="max-w-5xl mx-auto px-4">
        <GoogleAdUnit />
      </div>

      {/* ── SUPPORTED FORMATS ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Supported Format Specifications
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-cyan-400 font-semibold mb-2">Input Formats</h3>
            <ul className="text-gray-400 text-xs space-y-1 list-disc pl-4">
              <li>PNG (.png) - preserves lossless transparency</li>
              <li>JPEG / JPG (.jpg, .jpeg) - standard web-friendly compressed images</li>
              <li>WebP (.webp) - modern efficient browser formats</li>
            </ul>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-cyan-400 font-semibold mb-2">Output Formats</h3>
            <ul className="text-gray-400 text-xs space-y-1 list-disc pl-4">
              <li>MP4 Video (.mp4) - recommended where your browser supports MP4 recording (Chrome 126+, Edge, Safari 17+)</li>
              <li>WebM Video (.webm) - fully compatible HTML5 format supported by all modern video platforms; used automatically where MP4 recording is unavailable (e.g. Firefox)</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ── LIMITATIONS & MEMORY WARNING ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <div className="bg-cyan-950/20 border-l-4 border-cyan-500 rounded-r-2xl p-6">
          <h2 className="text-lg font-bold text-white mb-2">
            ⚠️ Browser Processing Notice
          </h2>
          <p className="text-gray-400 text-sm leading-relaxed">
            No server upload required. Processing happens in your browser, so large files depend on your device memory, browser performance, video length, and codec support. Stitching hundreds of ultra-high-resolution images (such as 4K PNGs) can stress browser RAM. For large sequences, close extra tabs or stitch frames in smaller segments.
          </p>
        </div>
      </section>

      {/* ── TIMING GUIDE ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Choosing Seconds Per Image
        </h2>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 space-y-4 text-gray-400 leading-relaxed">
          <p>
            The single biggest decision is duration per image, because it sets both pacing and total runtime: total seconds = image count × seconds per image. For a snappy recap, use 0.5s per image — 60 photos becomes a tight 30-second montage that works for product teasers or event highlights. A readable slideshow needs 3–4s per image so viewers can actually absorb each frame; 20 photos at 4s yields an 80-second video, a comfortable length for a listing or presentation insert.
          </p>
          <p>
            Educational sequences and tutorials sit in between at 1–2s. If your images carry heavy on-image text, lean toward 4–5s; viewers need roughly 2–3 seconds to read a line of text plus time to register the visual.
          </p>
        </div>
      </section>

      {/* ── BEST USE CASES ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          Best Use Cases
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-lg mb-2">Property Slideshows</h3>
            <p className="text-gray-400 text-sm leading-relaxed">A real-estate agent converts 18 property photos into a 60-second video at 3.3s per image for a listing page that accepts video but not galleries — it autoplays where a ZIP of photos cannot.</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-lg mb-2">Timelapse Assembly</h3>
            <p className="text-gray-400 text-sm leading-relaxed">Pull one frame every 30 seconds from a 2-hour workshop recording (240 frames), stitch at 0.5s per image, and the whole session compresses into a 2-minute timelapse.</p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
            <h3 className="text-white font-semibold text-lg mb-2">Stop-Motion Previews</h3>
            <p className="text-gray-400 text-sm leading-relaxed">Animators assemble drawn frames at 0.08–0.12s per image (roughly 8–12 FPS) to preview motion timing before committing to a full render.</p>
          </div>
        </div>
      </section>

      {/* ── TROUBLESHOOTING ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Troubleshooting Common Issues
        </h2>
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Images Out of Order</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Our tool sorts files alphabetically. To ensure correct sequencing, name your images with leading zeroes (e.g., `frame_0001.jpg`, `frame_0002.jpg`, etc.) rather than simple numbers (`frame_1.jpg`, `frame_10.jpg`), as standard computer sorts place `frame_10` before `frame_2`.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Video Fails to Play</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              If you exported WebM and your media player does not support it natively, open it in Google Chrome or Mozilla Firefox, import it into modern video editing software, or re-export as MP4 in Chrome, Edge, or Safari.
            </p>
          </div>
        </div>
      </section>

      {/* ── PRACTICAL TIPS ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          Practical Tips for Clean Results
        </h2>
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Keep dimensions consistent</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              If you mix a 4000×3000 photo with a 1080×1080 square, the tool must resolve the mismatch — typically by letterboxing, cropping, or stretching one of them, which degrades the result either way. Resize your set to one shared resolution before uploading; a free batch resizer beats fixing a jittery video.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Order files correctly</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Browsers sort uploads by filename, not by capture time. Name files with zero-padded sequence numbers (frame-001, frame-002, … frame-010) — without padding, "frame-10" sorts before "frame-2" and your timelapse scrambles. Verify the order in the tool's preview before generating.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Choose your source format deliberately</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              PNG preserves clean edges for text overlays and UI captures but creates larger files that slow browser processing; JPG is smaller and fine for photographs. Avoid converting JPG to PNG before uploading — it inflates size without adding quality.
            </p>
          </div>
        </div>
      </section>

      {/* ── RELATED TOOLS (INTERNAL LINKING) ── */}
      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          More Free Online Frame Extractors
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <Link to="/mp4-to-jpg" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">MP4 to JPG</h3>
            <p className="text-gray-500 text-xs">Convert MP4 videos into high-quality JPGs.</p>
          </Link>
          <Link to="/video-to-png" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video to PNG</h3>
            <p className="text-gray-500 text-xs">Extract lossless transparent PNG frames.</p>
          </Link>
          <Link to="/screenshot-from-video" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Capture Screenshot</h3>
            <p className="text-gray-500 text-xs">Grab exact full-resolution frames.</p>
          </Link>
          <Link to="/video-to-frames" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Frame Extractor</h3>
            <p className="text-gray-500 text-xs">Supports MP4, MOV, WEBM and more.</p>
          </Link>
          <Link to="/stop-motion-capture" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Stop Motion Capture</h3>
            <p className="text-gray-500 text-xs">Capture animation frames with your webcam, export GIF/WebM.</p>
          </Link>
        </div>
      </section>

      {/* ── FAQ Section ── */}
      <section id="faq" className="max-w-3xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-10 font-display">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <details key={i} className="border border-gray-800 bg-gray-900/50 rounded-2xl p-5 cursor-pointer group hover:border-cyan-800 transition-colors">
              <summary className="font-medium text-white text-sm md:text-base list-none flex justify-between items-center group-open:text-cyan-400">
                {faq.q}
                <span className="text-cyan-400 transition-transform group-open:rotate-180">
                   ▼
                </span>
              </summary>
              <p className="mt-4 text-gray-400 text-sm leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ImagesToVideoPage;
