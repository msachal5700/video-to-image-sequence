import React from 'react';
import { isIndexablePath } from '../utils/indexingPolicy';
import { Link } from 'react-router-dom';
import VideoToImages from './VideoToImages';
import GoogleAdUnit from '../components/GoogleAdUnit';
import SEOHead from '../components/SEOHead';
import { localizedUrl } from '../utils/localizedRoutes';
import { useTranslation } from 'react-i18next';
import { usePageLang } from '../hooks/usePageLang';
import FramesCountCalculator from '../components/FramesCountCalculator';

const Home: React.FC = () => {
  const { t } = useTranslation();
  const pageLang = usePageLang();

  const faqItems = (t('home.faq.items', { returnObjects: true }) || []) as Array<{ q: string; a: string }>;
  const steps = (t('home.steps', { returnObjects: true }) || []) as string[];
  const whoUsesList = (t('home.whoUsesList', { returnObjects: true }) || []) as string[];
  const howSteps = (t('home.howSteps', { returnObjects: true }) || []) as Array<{ title: string; desc: string }>;
  const compareHeaders = (t('home.compareHeaders', { returnObjects: true }) || []) as string[];
  const compareRows = (t('home.compareRows', { returnObjects: true }) || []) as string[][];
  const moreToolsData = (t('home.moreTools', { returnObjects: true }) || []) as Array<{ title: string; desc: string }>;
  const relatedData = (t('home.relatedItems', { returnObjects: true }) || []) as Array<{ title: string; desc: string }>;
  const whyChooseItems = (t('home.whyChooseItems', { returnObjects: true }) || []) as Array<{ icon: string; title: string; desc: string }>;
  const techSpecsRows = (t('home.techSpecsRows', { returnObjects: true }) || []) as string[][];
  const gettingStartedSteps = (t('home.gettingStartedSteps', { returnObjects: true }) || []) as Array<{ title: string; content: string }>;
  const workflowsItems = (t('home.workflowsItems', { returnObjects: true }) || []) as Array<{ title: string; settings: string; desc: string }>;



  const webAppSchema = {
    "@type": "WebApplication",
    "@id": "https://www.videotoimagesequence.online/#webapp",
    "name": "Video to Image Sequence Online",
    "alternateName": [
      "Video Frame Extractor",
      "MP4 to Image Sequence Converter",
      "Video to PNG Sequence Online"
    ],
    "url": "https://www.videotoimagesequence.online",
    "description": "Free browser-based tool to extract frames from MP4, MOV, WEBM, and MKV videos as JPG/PNG image sequences. Processed locally in device memory, 100% private, batch processing, ZIP download, custom FPS.",
    "applicationCategory": "MultimediaApplication",
    "applicationSubCategory": "Video Converter",
    "operatingSystem": "All — Browser-based (Chrome, Firefox, Safari, Edge)",
    "browserRequirements": "Requires modern browser with JavaScript enabled",
    "offers": { "@type": "Offer", "price": "0", "priceCurrency": "USD" },
    "featureList": [
      "No server upload — 100% private processing",
      "Processed locally in browser memory",
      "JPG and PNG output format selection",
      "Custom FPS frame rate control (all, 1, 5, 10, 24, 30 FPS)",
      "ZIP download of all frames",
      "Batch processing of multiple videos",
      "MP4, MOV, WEBM, MKV input support"
    ],
    "speakable": {
      "@type": "SpeakableSpecification",
      "xPath": [
        "/html/head/meta[@name='description']/@content"
      ]
    },
    "mainEntity": {
      "@id": "https://www.videotoimagesequence.online/#faq"
    }
  };

  const faqSchema = {
    "@type": "FAQPage",
    "@id": "https://www.videotoimagesequence.online/#faq",
    "mainEntity": faqItems.map(faq => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a
      }
    }))
  };

  const navigationSchema = {
    "@type": "ItemList",
    "name": "Site Navigation Tools",
    "itemListElement": [
      {
        "@type": "SiteNavigationElement",
        "position": 1,
        "name": "Video to Image Sequence Converter",
        "url": "https://www.videotoimagesequence.online"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 2,
        "name": "MP4 to JPG Converter",
        "url": "https://www.videotoimagesequence.online/mp4-to-jpg"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 3,
        "name": "Video to PNG Converter",
        "url": "https://www.videotoimagesequence.online/video-to-png"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 4,
        "name": "Screenshot from Video",
        "url": "https://www.videotoimagesequence.online/screenshot-from-video"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 5,
        "name": "Video to Frames",
        "url": "https://www.videotoimagesequence.online/video-to-frames"
      },
      {
        "@type": "SiteNavigationElement",
        "position": 6,
        "name": "Images to Video Converter",
        "url": "https://www.videotoimagesequence.online/images-to-video"
      }
    ]
  };

  const howToSchema = {
    "@type": "HowTo",
    "name": "How to Convert Video to Image Sequence Online",
    "description": "Learn how to extract frame sequences from video files locally inside your web browser.",
    "totalTime": "PT1M",
    "step": [
      {
        "@type": "HowToStep",
        "name": "Load Your Video File",
        "text": "Drag and drop your video file (MP4, MOV, WEBM, or MKV) into the browser-based upload zone.",
        "url": "https://www.videotoimagesequence.online/#dropzone"
      },
      {
        "@type": "HowToStep",
        "name": "Select Output Settings",
        "text": "Choose your desired image format (JPG or PNG) and custom frame rate (FPS).",
        "url": "https://www.videotoimagesequence.online/#settings"
      },
      {
        "@type": "HowToStep",
        "name": "Extract and Download Frames",
        "text": "Click Extract Frames and preview the sequence. Download all frames as a ZIP file.",
        "url": "https://www.videotoimagesequence.online/#preview"
      }
    ]
  };

  const orgSchema = {
    "@type": "Organization",
    "name": "Video to Image Sequence Online",
    "url": "https://www.videotoimagesequence.online",
    "logo": {
      "@type": "ImageObject",
      "url": "https://www.videotoimagesequence.online/favicon.svg",
      "width": 32,
      "height": 32
    },
    "description": "Free online video frame extraction tool. Convert MP4, MOV, WEBM, and MKV videos to image sequences in your browser.",
    "sameAs": [
      "https://x.com/videotoimage"
    ]
  };



  const pageSchemas = {
    "@context": "https://schema.org",
    "@graph": [webAppSchema, faqSchema, navigationSchema, howToSchema, orgSchema]
  };


  const moreToolsLinks = ['/extract-frame-at-timestamp', '/screenshot-from-video', '/ai-social-media-frame-picker'];
  // Index-aligned with home.relatedItems titles/descs in i18n/locales/*.json
  // (non-English locales carry only the first 6). 2026-11-25: removed a
  // second /video-to-frames card and a "Video Frame Grabber" card that
  // duplicated /screenshot-from-video in "More tools" above; the card titled
  // "YouTube Thumbnail Downloader" that linked to
  // /video-frame-for-youtube-thumbnail is retitled in en.json to match where
  // it goes. Cards for pages withheld by config/indexing-policy.json are
  // filtered out at render time.
  const relatedLinks = [
    '/mp4-to-jpg', // 0: MP4 to JPG Converter
    '/video-to-png', // 1: Video to PNG Converter
    '/video-to-webp', // 2: Video to WebP Converter
    '/blog/mp4-to-image-sequence-guide', // 3: MP4 to Image Sequence Guide
    '/video-to-frames', // 4: Extract Every Frame (Full FPS)
    '/images-to-video', // 5: Images to Video Converter
    '/image-crop', // 6: Freeform Image Crop
    '/video-to-jpg', // 7: Video to JPG Frames
    '/video-to-photo', // 8: Video to Photo
    '/video-frame-for-youtube-thumbnail', // 9: Frame for a YouTube Thumbnail
    '/webp-to-png', // 10: WebP to PNG Converter
    '/image-to-pdf', // 11: Image to PDF Converter
    '/webm-to-mp4', // 12: WebM to MP4 Converter
    '/split-pdf', // 13: Split PDF — Separate Pages
  ];
  const relatedEmojis = ['🎯', '🖼️', '🎨', '📚', '🎬', '🔄', '✂️', '📷', '📸', '🎞️', '🔀', '📄', '🎥', '🗂️'];

  return (
    <div className="w-full mx-auto pb-16 font-sans">
      <script type="application/ld+json">
        {JSON.stringify(pageSchemas)}
      </script>
      <SEOHead
        title={t('home.title')}
        description={t('home.description')}
        canonical={localizedUrl('/', pageLang)}
        ogTitle={t('home.title')}
        ogDescription={t('home.ogDescription', { defaultValue: t('home.description') })}
        ogImage="https://www.videotoimagesequence.online/og-image.png"
        ogType="website"
        keywords={t('home.keywords')}
      />

      {/* ── HERO SECTION ── */}
      <section className="text-center max-w-4xl mx-auto pt-16 pb-10 px-4">
        {/* Announcement Pill */}
        <Link
          to="/ai-social-media-frame-picker"
          className="inline-flex items-center gap-2 bg-gradient-to-r from-cyan-950/80 to-gray-900 border border-cyan-800/80 text-cyan-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 hover:border-cyan-400 transition-all shadow-lg shadow-cyan-950/50 group"
        >
          <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
          <span>✨ NEW: AI Social Media Frame Picker — Auto-Score & Pick Best Thumbnail</span>
          <span className="text-cyan-400 group-hover:translate-x-0.5 transition-transform">→</span>
        </Link>

        {/* H1 — SEO + AI optimized */}
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight font-display">
          {t('home.h1')}<br />
          <span className="text-cyan-400">{t('home.h1Sub')}</span>
        </h1>

        {/* Answer-first description */}
        <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed">
          {t('home.hero')}
        </p>

        {/* Trust badges */}
        <div className="flex flex-wrap justify-center gap-3 text-xs text-gray-400 mb-10">
          {[
            t('home.badges.exactTimestamp'),
            t('home.badges.webp'),
            t('home.badges.fps'),
            t('home.badges.zip'),
            t('home.badges.batch'),
            t('home.badges.ai'),
            t('home.badges.private')
          ].map(badge => (
            <span key={badge} className="bg-gray-900 border border-gray-800 px-3 py-1.5 rounded-full">
              {badge}
            </span>
          ))}
        </div>
      </section>

      {/* Tool Switcher Tabs */}
      <div className="flex justify-center mb-10 px-4">
        <div className="bg-gray-900 p-1.5 rounded-xl border border-gray-800 flex flex-col sm:flex-row gap-2 sm:gap-0">
          {/* Active tab is the current page: render as a non-link so clicks
              don't dead-end (Clarity showed dead taps on this tab) */}
          <span
            aria-current="page"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold bg-cyan-500 text-gray-950 shadow-lg shadow-cyan-500/20 cursor-default"
          >
            {t('home.tabs.toImages')}
          </span>
          <Link
            to="/images-to-video"
            className="flex items-center justify-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold transition-all duration-300 text-gray-400 hover:text-white hover:bg-gray-800/80"
          >
            {t('home.tabs.toVideo')}
          </Link>
        </div>
      </div>

      {/* Main Tool Content */}
      <div className="animate-fade-in min-h-[400px] px-4">
        <VideoToImages />
      </div>

      {/* ── QUICK TOOLS STRIP (above the fold) ── */}
      <div className="max-w-5xl mx-auto px-4 -mt-2 mb-4">
        <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
          <Link to="/video-to-frames" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>🎬</span> Video to Frames
          </Link>
          <Link to="/video-to-jpg" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>📷</span> Video to JPG
          </Link>
          <Link to="/video-to-gif" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>🎞️</span> Video to GIF
          </Link>
          <Link to="/video-thumbnail-maker" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>🖌️</span> Thumbnail Maker
          </Link>
          <Link to="/gif-to-mp4" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>🔄</span> GIF to MP4
          </Link>
          <Link to="/video-looper" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>🔁</span> Video Looper
          </Link>
          <Link to="/extract-frame-every-5-seconds" className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 border border-gray-800 rounded-full text-xs sm:text-sm text-gray-300 hover:text-cyan-400 hover:border-cyan-800 transition-all">
            <span>⏱️</span> Frame Every 5 Seconds
          </Link>
        </div>
      </div>

      {/* Google AdSense ad Block */}
      <div className="max-w-5xl mx-auto">
        <GoogleAdUnit />
      </div>

      {/* ── HOW THIS TOOL WORKS ── */}
      <section className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          {t('home.howWorksTitle')}
        </h2>
        <p className="text-gray-400 mb-6 leading-relaxed">
          {t('home.howWorksDesc')}
        </p>
        <p className="text-gray-400 mb-6 font-semibold text-white">{t('home.simpleProcess')}</p>
        <ol className="text-gray-400 space-y-2 mb-6 list-decimal list-inside">
          {steps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ol>
        <p className="text-gray-400 leading-relaxed">
          {t('home.useCases')}
        </p>
      </section>

      {/* ── SUPPORTED VIDEO FORMATS ── */}
      <section className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          {t('home.formatsTitle')}
        </h2>
        <p className="text-gray-400 mb-6 leading-relaxed">
          {t('home.formatsDesc1')}
        </p>
        <p className="text-gray-400 leading-relaxed">
          {t('home.formatsDesc2')}
        </p>
      </section>

      {/* ── SUPPORTED IMAGE OUTPUT FORMATS ── */}
      <section className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          {t('home.outputsTitle')}
        </h2>
        <p className="text-gray-400 mb-6 leading-relaxed">
          {t('home.outputsDesc')}
        </p>
        <div className="space-y-4 mb-6">
          <div>
            <p className="text-white font-semibold mb-1">{t('home.jpgTitle')}</p>
            <p className="text-gray-400">{t('home.jpgDesc')}</p>
          </div>
          <div>
            <p className="text-white font-semibold mb-1">{t('home.pngTitle')}</p>
            <p className="text-gray-400">{t('home.pngDesc')}</p>
          </div>
          <div>
            <p className="text-white font-semibold mb-1">{t('home.webpTitle')}</p>
            <p className="text-gray-400">{t('home.webpDesc')}</p>
          </div>
        </div>
        <p className="text-gray-400 leading-relaxed">
          {t('home.outputChoose')}
        </p>
        <p className="text-gray-400 leading-relaxed mt-6">
          Need lossless frames specifically? Our dedicated{' '}
          <Link to="/video-to-png" className="text-cyan-400 underline hover:text-cyan-300">
            video to png converter
          </Link>{' '}
          extracts pixel-perfect PNG sequences with transparency support, right in your browser.
        </p>
      </section>

      {/* ── WHO CAN USE THIS TOOL ── */}
      <section className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          {t('home.whoUsesTitle')}
        </h2>
        <p className="text-gray-400 mb-6 leading-relaxed">
          {t('home.whoUsesDesc')}
        </p>
        <ul className="text-gray-400 space-y-2 list-disc list-inside">
          {whoUsesList.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>

      {/* ── PRIVACY AND FILE SAFETY ── */}
      <section className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          {t('home.privacyTitle')}
        </h2>
        <p className="text-gray-400 mb-6 leading-relaxed">
          {t('home.privacyDesc1')}
        </p>
        <p className="text-gray-400 mb-6 leading-relaxed">
          {t('home.privacyDesc2')}
        </p>
        <p className="text-gray-400 leading-relaxed">
          <strong className="text-white">{t('home.privacyWarn')}</strong>
        </p>
      </section>

      {/* ── WHY CHOOSE THIS VIDEO FRAME EXTRACTOR ── */}
      <section id="why-choose" className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.whyChooseTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-12">
          {t('home.whyChooseSub')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {whyChooseItems.map((item, idx) => (
            <div key={idx} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-cyan-800 hover:bg-gray-900/80 transition-all group">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform inline-block">{item.icon}</div>
              <h3 className="text-white font-semibold text-lg mb-2">{item.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── TECHNICAL SPECIFICATIONS ── */}
      <section id="technical-specs" className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.techSpecsTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-10">
          {t('home.techSpecsSub')}
        </p>
        <div className="overflow-x-auto rounded-2xl border border-gray-800">
          <table className="w-full text-sm" style={{minWidth: '600px'}}>
            <thead>
              <tr className="bg-gray-900 border-b border-gray-800">
                {(t('home.techSpecsHeaders', { returnObjects: true }) as string[]).map((header, idx) => (
                  <th key={idx} className="px-5 py-4 text-left text-gray-400 font-medium whitespace-nowrap">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {techSpecsRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-gray-900/50">
                  <td className="px-5 py-3 text-gray-300 font-medium whitespace-nowrap">{row[0]}</td>
                  <td className="px-5 py-3 text-gray-400">{row[1]}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── GETTING STARTED GUIDE ── */}
      <section id="getting-started" className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.gettingStartedTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-10">
          {t('home.gettingStartedSub')}
        </p>
        <ol className="space-y-6 max-w-3xl mx-auto">
          {gettingStartedSteps.map((step, idx) => (
            <li key={idx} className="flex gap-4">
              <span className="flex-shrink-0 w-8 h-8 bg-cyan-950 text-cyan-400 rounded-full flex items-center justify-center font-bold font-mono text-lg">{idx + 1}</span>
              <div>
                <h3 className="text-white font-semibold mb-1">{step.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{step.content}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* ── COMMON WORKFLOWS ── */}
      <section id="workflows" className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.workflowsTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-10">
          {t('home.workflowsSub')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {workflowsItems.map((wf, idx) => (
            <div key={idx} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-cyan-800 hover:bg-gray-900/80 transition-all">
              <h3 className="text-white font-semibold text-lg mb-2">{wf.title}</h3>
              <p className="text-cyan-400 text-sm font-mono mb-2">{wf.settings}</p>
              <p className="text-gray-400 text-sm leading-relaxed">{wf.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section id="how-it-works" className="max-w-4xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.howItWorksTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-12">
          {t('home.howItWorksSub')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {howSteps.map(({ title, desc }, idx) => (
            <div key={idx} className="relative bg-gray-900 border border-gray-800 rounded-2xl p-6 text-center">
              <div className="text-5xl font-black text-cyan-950 mb-4">{String(idx + 1).padStart(2, '0')}</div>
              <h3 className="text-white font-semibold text-lg mb-2">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* "Workflows Powered by Frame Extraction" (home.whoUsesItems) removed
          2026-11-25: it repeated the six use cases already covered by "Who Uses"
          and "Common Workflows & Recommended Settings". Breadcrumbs that pointed
          at /#use-cases now point at /#workflows. */}

      {/* ── COMPETITOR COMPARISON ── */}
      <section id="compare" className="max-w-5xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.compareTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-8">
          {t('home.compareSub')}
        </p>
        <div className="overflow-x-auto rounded-2xl border border-gray-800">
          <table className="w-full text-sm" style={{minWidth: '700px'}}>
            <thead>
              <tr className="bg-gray-900 border-b border-gray-800">
                {compareHeaders.map((header, idx) => (
                  <th key={idx} className="px-5 py-4 text-left text-gray-400 font-medium whitespace-nowrap">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {compareRows.map(([feature, ours, cloud, others]) => (
                <tr key={feature} className="hover:bg-gray-900/50 transition-colors">
                  <td className="px-5 py-3 text-gray-300 font-medium whitespace-nowrap">{feature}</td>
                  <td className="px-5 py-3 text-left bg-cyan-950/10 text-cyan-400 font-medium whitespace-nowrap">{ours}</td>
                  <td className="px-5 py-3 text-left text-gray-400 whitespace-nowrap">{cloud}</td>
                  <td className="px-5 py-3 text-left text-gray-500 whitespace-nowrap">{others}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* ── RELATED TOOLS ── */}
      <section className="max-w-5xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-8 font-display">
          {t('home.moreToolsTitle')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {moreToolsData.map(({ title, desc }, idx) => (
            <Link key={idx} to={moreToolsLinks[idx] || '/'} className="bg-gray-900 border border-gray-800 rounded-2xl p-6 hover:border-cyan-800 hover:bg-gray-900/80 transition-all group block text-left">
              <div className="text-4xl mb-4 group-hover:scale-110 transition-transform inline-block">
                {idx === 0 ? '🎞️' : idx === 1 ? '📸' : '🎨'}
              </div>
              <h3 className="text-white font-semibold text-lg mb-2 group-hover:text-cyan-400 transition-colors">{title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── RELATED VIDEO FRAME TOOLS AND GUIDES ── */}
      <section className="max-w-5xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.relatedTitle')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-10">
          {t('home.relatedSub')}
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {relatedData.map(({ title, desc }, idx) => ({ title, desc, idx, href: relatedLinks[idx] }))
            .filter(({ href }) => href && isIndexablePath(href) && !moreToolsLinks.includes(href))
            .map(({ title, desc, idx, href }) => (
            <Link key={idx} to={href} className="bg-gray-900 border border-gray-800 rounded-xl p-5 hover:border-cyan-800 hover:bg-gray-900/80 transition-all group block text-left">
              <div className="text-3xl mb-3 group-hover:scale-110 transition-transform inline-block">
                {relatedEmojis[idx] || '🔗'}
              </div>
              <h3 className="text-white font-semibold mb-2 group-hover:text-cyan-400 transition-colors text-sm md:text-base">{title}</h3>
              <p className="text-gray-500 text-xs md:text-sm leading-relaxed">{desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* ── CHOOSING AN EXTRACTION MODE + VERIFYING PRIVACY (English only;
          localized homepages are noindexed and keep their translated copy) ── */}
      {pageLang === 'en' && (
        <section id="choosing-a-mode" className="max-w-4xl mx-auto py-16 px-4">
          <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
            Which Frame Extraction Mode Should You Use?
          </h2>
          <p className="text-gray-400 mb-6 leading-relaxed">
            Converting a video to an image sequence is not one job — the right
            settings depend on what the frames are for. Extracting every frame
            of a 30 fps clip gives you 1,800 images per minute of footage,
            which is exactly right for some work and unusable for other work.
            Use this guide to pick before you extract, so you do not end up
            sorting thousands of near-identical stills by hand.
          </p>
          <div className="space-y-5 mb-8">
            <div>
              <p className="text-white font-semibold mb-1">Every frame, at full frame rate</p>
              <p className="text-gray-400 leading-relaxed">
                Choose this when frame-to-frame continuity matters: rotoscoping,
                motion analysis, flipbook-style animation, or rebuilding the
                clip elsewhere. Our{' '}
                <Link to="/video-to-frames" className="text-cyan-400 underline hover:text-cyan-300">
                  video to frames extractor
                </Link>{' '}
                exports the complete sequence in order, ready to import as an
                image sequence into Blender, After Effects, or Premiere Pro.
              </p>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">One frame every few seconds</p>
              <p className="text-gray-400 leading-relaxed">
                Choose this for storyboards, lecture notes, product demos, and
                reviewing long recordings. Sampling at a fixed interval keeps
                the set small and evenly spaced. The{' '}
                <Link to="/extract-frame-every-5-seconds" className="text-cyan-400 underline hover:text-cyan-300">
                  extract a frame every 5 seconds tool
                </Link>{' '}
                offers 1, 5, 10, and 30 second presets plus a custom interval,
                so a ten-minute video becomes 121 frames instead of 18,000.
              </p>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">One exact moment</p>
              <p className="text-gray-400 leading-relaxed">
                Choose this for thumbnails, posters, and documentation. If you
                know the timestamp,{' '}
                <Link to="/extract-frame-at-timestamp" className="text-cyan-400 underline hover:text-cyan-300">
                  extract the frame at that exact second
                </Link>
                ; if you would rather scrub visually,{' '}
                <Link to="/screenshot-from-video" className="text-cyan-400 underline hover:text-cyan-300">
                  take a screenshot from the video
                </Link>{' '}
                and save the frame you are looking at. For a single still you
                plan to edit, export PNG for lossless quality with our{' '}
                <Link to="/video-to-png" className="text-cyan-400 underline hover:text-cyan-300">
                  video to PNG converter
                </Link>
                ; for sharing, JPG keeps files small via the{' '}
                <Link to="/video-to-jpg" className="text-cyan-400 underline hover:text-cyan-300">
                  video to JPG converter
                </Link>
                .
              </p>
            </div>
            <div>
              <p className="text-white font-semibold mb-1">Frames for AI training or 3D work</p>
              <p className="text-gray-400 leading-relaxed">
                Dataset builders usually want evenly spaced, deduplicated
                frames at a consistent size — see our guide to{' '}
                <Link to="/video-frames-for-ai-datasets" className="text-cyan-400 underline hover:text-cyan-300">
                  extracting video frames for AI datasets
                </Link>
                . Animators bringing footage into a 3D scene should start with{' '}
                <Link to="/video-to-image-sequence-for-blender" className="text-cyan-400 underline hover:text-cyan-300">
                  video to image sequence for Blender
                </Link>
                , which covers numbering and import settings.
              </p>
            </div>
          </div>
          <h3 className="text-xl font-bold mb-3 font-display">
            How to Verify Your Video Never Leaves Your Device
          </h3>
          <p className="text-gray-400 mb-4 leading-relaxed">
            Many online converters upload your file to a server, process it
            there, and send images back. This tool does the opposite: decoding
            and encoding happen in your browser's memory, which you can check
            yourself in under a minute. Open your browser's developer tools,
            switch to the Network tab, then drop a video onto this page and
            extract frames. You will see the page's own assets load, but no
            request carrying your video file — because there is no upload
            endpoint for it to go to. You can even disconnect from the
            internet after the page loads and extraction still works. That is
            the practical difference for unreleased footage, client work, and
            personal recordings: nothing to leak, expire, or be retained.
          </p>
          <p className="text-gray-400 leading-relaxed">
            The same local-processing approach powers our{' '}
            <Link to="/split-pdf" className="text-cyan-400 underline hover:text-cyan-300">
              split PDF tool
            </Link>
            , which separates and extracts PDF pages without uploading the
            document — useful when the file is a contract, invoice, or ID scan
            you would rather not send to a stranger's server.
          </p>
        </section>
      )}

      {/* ── FRAMES COUNT CALCULATOR (English only, like the mode guide) ── */}
      {pageLang === 'en' && <FramesCountCalculator />}

      {/* ── FAQ Section ── */}
      <section id="faq" className="max-w-3xl mx-auto py-16 px-4">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-3 font-display">
          {t('home.faq.title')}
        </h2>
        <p className="text-gray-500 text-center text-sm mb-10">
          {t('home.faq.sub')}
        </p>
        <div className="space-y-3">
          {faqItems.map((faq, i) => (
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

      {/* Google AdSense ad — Post FAQ */}
      <div className="max-w-5xl mx-auto">
        <GoogleAdUnit />
      </div>
    </div>
  );
};

export default Home;