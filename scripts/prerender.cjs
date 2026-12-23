const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require('puppeteer-core');
const chromium = require('@sparticuz/chromium-min');

const PORT = 3456;
const DIST_DIR = path.join(__dirname, '../dist');
const INDEXING_POLICY = require('../config/indexing-policy.json');

/**
 * Third-party hosts that must never run inside the prerender browser.
 *
 * Until 2026-11-25 AdSense Auto Ads, reCAPTCHA and Sodar ran during the
 * snapshot, so every static page shipped with live ad iframes frozen into
 * its HTML — including an ad request for url=http://localhost:3456/<route>.
 * Googlebot and the AdSense crawler saw ad markup on pages before any ad was
 * approved, pointing at a local build server. Blocking the requests keeps
 * the snapshot to the site's own content; the <script> tags in index.html
 * stay in the HTML and run normally for real visitors.
 */
const BLOCKED_REQUEST_PATTERNS = [
  'googlesyndication.com',
  'doubleclick.net',
  'googleadservices.com',
  'adtrafficquality.google',
  'fundingchoicesmessages.google.com',
  'googletagmanager.com',
  'google-analytics.com',
  'google.com/recaptcha',
  'gstatic.com/recaptcha',
  'clarity.ms',
  'preferencenail.com',
];
const ORIGINAL_INDEX = path.join(DIST_DIR, 'index.html');
const TEMP_INDEX = path.join(DIST_DIR, 'index.temp.html');

if (!fs.existsSync(ORIGINAL_INDEX)) {
  console.error(`Error: original build index.html not found at ${ORIGINAL_INDEX}`);
  process.exit(1);
}
fs.copyFileSync(ORIGINAL_INDEX, TEMP_INDEX);
console.log('Created temporary index.temp.html for pre-rendering...');

const server = http.createServer((req, res) => {
  console.error('REQ', req.url);
  let filePath = path.join(DIST_DIR, decodeURIComponent(req.url));
  if (!path.extname(filePath)) {
    filePath = TEMP_INDEX;
  }
  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      filePath = TEMP_INDEX;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mimeTypes = {
      '.html': 'text/html',
      '.css': 'text/css',
      '.js': 'application/javascript',
      '.json': 'application/json',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.svg': 'image/svg+xml',
      '.ico': 'image/x-icon',
      '.woff': 'font/woff',
      '.woff2': 'font/woff2',
    };
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': contentType });
    const stream = fs.createReadStream(filePath);
    stream.on('error', () => { if (!res.headersSent) res.writeHead(500); res.end('Server Error'); });
    stream.pipe(res);
  });
});

const routes = [
  '/',
  '/images-to-video',
  '/mp4-to-jpg',
  '/mp4-to-png',
  '/video-to-webp',
  '/video-to-avif',
  '/mov-to-jpg',
  '/mov-to-png',
  '/webm-to-jpg',
  '/webm-to-png',
  '/webp-to-png',
  '/image-to-pdf',
  '/webm-to-mp4',
  '/screenshot-from-video',
  '/extract-frame-at-timestamp',
  '/extract-frame-every-5-seconds',
  '/video-to-png',
  '/video-to-gif',
  '/image-crop',
  '/video-frames-for-ai-datasets',
  '/video-to-image-sequence-for-blender',
  '/video-frame-for-youtube-thumbnail',
  '/blog',
  '/blog/extract-frames-from-video-online',
  '/blog/mp4-to-image-sequence-guide',
  '/blog/video-to-png-frames-guide',
  '/ai-social-media-frame-picker',
  '/blog/ai-best-frame-from-video',
  '/blog/how-to-convert-images-to-video-guide',
  '/blog/ezgif-alternative-video-to-image-sequence',
  '/blog/frame-extraction-fps-vs-interval-guide',
  '/blog/gif-to-mp4-why-and-how',
  '/blog/how-to-compress-a-gif',
  '/blog/heic-to-jpg-guide',
  '/blog/avif-to-jpg-guide',
  '/blog/webm-to-png-guide',
  '/blog/convert-video-to-jpg-guide',
  '/blog/ezgif-video-to-jpg-guide',
  '/blog/slice-irregular-sprite-sheets',
  '/blog/extract-frames-ml-datasets',
  '/blog/extract-last-frame-from-video',
  '/blog/extract-single-frame-exact-timestamp',
  '/blog/extract-frames-iphone-guide',
  '/blog/extract-frames-android-guide',
  '/blog/import-video-frames-into-blender',
  '/blog/import-video-frames-into-after-effects',
  '/blog/import-video-frames-into-premiere-pro',
  '/blog/import-video-frames-into-davinci-resolve',
  '/blog/import-video-frames-into-final-cut-pro',
  '/blog/free-video-tools-online',
  '/blog/stop-motion-for-beginners',
  '/blog/video-contact-sheets-guide',
  '/blog/video-thumbnails-that-get-clicks',
  '/blog/sprite-sheets-explained-game-devs',
  '/blog/color-palettes-from-film-stills',
  '/blog/lecture-notes-from-videos',
  '/blog/smart-scene-detection-guide',
  '/blog/video-frame-extractor-use-cases',
  '/blog/best-fps-settings-for-video-frame-extraction',
  '/blog/how-many-frames-per-second',
  '/blog/video-codecs-explained',
  '/blog/extract-video-frames-for-ai',
  '/blog/how-to-extract-frames-from-video',
  '/blog/video-to-image-sequence-explained',
  '/blog/jpg-vs-png-vs-webp-video-frames',
  '/blog/what-is-video-frame-rate',
  '/blog/free-image-crop-tool-guide',
  '/blog/video-to-stop-motion-frames',
  '/blog/product-video-to-product-photos-ecommerce',
  '/blog/cloudinary-video-to-image-sequence-alternative',
  '/about',
  '/contact',
  '/media-partner',
  '/changelog',
  '/video-to-frames',
  '/video-contact-sheet',
  '/video-to-jpg',
  '/video-to-photo',
  '/youtube-thumbnail-downloader',
  '/gif-to-frames',
  '/gif-to-mp4',
  '/video-looper',
  '/frames-to-gif',
  '/compress-gif',
  '/heic-to-jpg',
  '/avif-to-jpg',
  '/discord-sticker-maker',
  '/last-frame-extractor',
  '/video-to-pdf',
  '/split-pdf',
  '/blog/how-to-split-pdf-pages',
  '/blog/convert-video-to-pdf-guide',
  '/blog/smaller-video-frames-guide',
  '/blog/extract-frames-from-youtube-video',
  '/video-notes-extractor',
  '/video-to-sprite-sheet',
  '/sprite-sheet-slicer',
  '/stop-motion-capture',
  '/video-color-palette',
  '/video-thumbnail-maker',
  '/video-metadata-inspector',

  '/privacy',
  '/terms',
  '/editorial-policy',
  '/disclaimer',
  '/404',
];

/**
 * Programmatic i18n: localized URL prefixes for every fully-translated page.
 * 7 pages × 7 non-English languages = 49 extra prerendered URLs
 * (e.g. /es/mp4-to-jpg), each validated against its translated H1 so a
 * half-rendered or English-fallback snapshot fails the build loudly.
 */
const NON_EN_LANGS = ['es', 'fr', 'de', 'pt', 'zh', 'ar', 'hi'];
const LOCALIZED_PAGES = [
  { path: '/', key: 'home' },
  { path: '/mp4-to-jpg', key: 'mp4ToJpg' },
  { path: '/video-to-png', key: 'videoToPng' },
  { path: '/screenshot-from-video', key: 'screenshotVideo' },
  { path: '/video-to-webp', key: 'videoToWebp' },
  { path: '/images-to-video', key: 'imagesToVideo' },
  { path: '/video-to-frames', key: 'videoToFrames' },
  { path: '/video-to-jpg', key: 'videoToJpg' },
];

const routeTextMap = {
  '/': 'Video to Image Sequence',
  '/images-to-video': 'Image Sequence to MP4',
  '/mp4-to-jpg': 'MP4 to JPG',
  '/mp4-to-png': 'MP4 to PNG',
  '/video-to-webp': 'Video to WebP',
  '/video-to-avif': 'Video to AVIF',
  '/mov-to-jpg': 'MOV to JPG',
  '/mov-to-png': 'MOV to PNG',
  '/webm-to-jpg': 'WebM to JPG',
  '/webm-to-png': 'WebM to PNG',
  '/webp-to-png': 'WebP to PNG Converter',
  '/image-to-pdf': 'Image to PDF Converter',
  '/webm-to-mp4': 'WebM to MP4 Converter',
  '/screenshot-from-video': 'Screenshot from Video',
  '/extract-frame-at-timestamp': 'Extract Frame at Exact Timestamp',
  '/extract-frame-every-5-seconds': 'Extract a Frame Every 5 Seconds',
  '/video-to-png': 'Video to PNG',
  '/video-to-gif': 'Video to GIF',
  '/image-crop': 'Freeform Image Crop',
  '/video-frames-for-ai-datasets': 'Video Frames for AI Datasets',
  '/video-to-image-sequence-for-blender': 'Video to Image Sequence for Blender',
  '/video-frame-for-youtube-thumbnail': 'Extract Frame for YouTube Thumbnail',
  '/blog': 'Blog',
  '/blog/extract-frames-from-video-online': 'Extract Frames from Video',
  '/blog/mp4-to-image-sequence-guide': 'MP4 to Image Sequence',
  '/blog/video-to-png-frames-guide': 'Video to PNG',
  '/ai-social-media-frame-picker': 'AI Social Media Frame Picker',
  '/blog/ai-best-frame-from-video': 'Best Frame',
  '/blog/how-to-convert-images-to-video-guide': 'Convert Images',
  '/blog/ezgif-alternative-video-to-image-sequence': 'Ezgif Video to JPG Alternative',
  '/blog/frame-extraction-fps-vs-interval-guide': 'Frame Extraction: FPS vs Every-N-Seconds',
  '/blog/gif-to-mp4-why-and-how': 'GIF to MP4',
  '/blog/how-to-compress-a-gif': 'How to Compress a GIF',
  '/blog/heic-to-jpg-guide': 'How to Convert HEIC to JPG',
  '/blog/avif-to-jpg-guide': 'How to Convert AVIF to JPG',
  '/blog/webm-to-png-guide': "How to Convert WebM to PNG",
  '/blog/convert-video-to-jpg-guide': "How to Convert Video to JPG",
  '/blog/ezgif-video-to-jpg-guide': "Ezgif Video to JPG: How to Use It Step by Step",
  '/blog/slice-irregular-sprite-sheets': "How to Slice a Sprite Sheet That Isn't a Grid",
  '/blog/extract-frames-ml-datasets': "How to Extract Frames from Video for Machine",
  '/blog/extract-last-frame-from-video': "How to Extract the Last Frame from a Video",
  '/blog/extract-single-frame-exact-timestamp': "How to Extract a Single Frame from a Video at an",
  '/blog/extract-frames-iphone-guide': "How to Extract Frames from a Video on iPhone",
  '/blog/extract-frames-android-guide': "How to Extract Frames from a Video on Android",
  '/blog/import-video-frames-into-blender': "How to Import Extracted Video Frames into Blender",
  '/blog/import-video-frames-into-after-effects': "How to Import Extracted Video Frames into After",
  '/blog/import-video-frames-into-premiere-pro': "How to Import Extracted Video Frames into Premiere",
  '/blog/import-video-frames-into-davinci-resolve': "How to Import Extracted Video Frames into DaVinci",
  '/blog/import-video-frames-into-final-cut-pro': "How to Import Extracted Video Frames into Final Cut",
  '/blog/free-video-tools-online': '9 Free Video Tools',
  '/blog/stop-motion-for-beginners': 'Stop Motion for Beginners',
  '/blog/video-contact-sheets-guide': 'Video Contact Sheets',
  '/blog/video-thumbnails-that-get-clicks': 'Thumbnails That Get Clicks',
  '/blog/sprite-sheets-explained-game-devs': 'Sprite Sheets Explained',
  '/blog/color-palettes-from-film-stills': 'Color Palettes from Film Stills',
  '/blog/lecture-notes-from-videos': 'How to Take Notes from Lecture Videos',
  '/blog/smart-scene-detection-guide': 'Smart Scene Detection in Video',
  '/blog/video-frame-extractor-use-cases': 'Use Cases',
  '/blog/best-fps-settings-for-video-frame-extraction': 'FPS Settings',
  '/blog/how-many-frames-per-second': 'How Many FPS',
  '/blog/video-codecs-explained': 'Video Codecs',
  '/blog/extract-video-frames-for-ai': 'Frames for AI',
  '/blog/how-to-extract-frames-from-video': 'How to Extract Frames',
  '/blog/video-to-image-sequence-explained': 'Image Sequence Explained',
  '/blog/jpg-vs-png-vs-webp-video-frames': 'JPG vs PNG vs WebP',
  '/blog/what-is-video-frame-rate': 'Video Frame Rate',
  '/blog/free-image-crop-tool-guide': 'Freeform Image Crop',
  '/blog/video-to-stop-motion-frames': 'Stop-Motion Reference Frames',
  '/blog/product-video-to-product-photos-ecommerce': 'Product Photos from Video',
  '/blog/cloudinary-video-to-image-sequence-alternative': 'Cloudinary vs VideoToImageSequence',
  '/about': 'About',
  '/contact': 'Contact',
  '/media-partner': 'Media Partners',
  '/changelog': 'Changelog',
  '/video-to-frames': 'Video to Frames',
  '/video-contact-sheet': 'Video Contact Sheet Maker',
  '/video-to-jpg': 'Video to JPG Converter',
  '/video-to-photo': 'Video to Photo',
  '/youtube-thumbnail-downloader': 'YouTube Thumbnail Downloader',
  '/gif-to-frames': 'GIF Splitter',
  '/gif-to-mp4': 'GIF to MP4',
  '/video-looper': 'Video Looper',
  '/frames-to-gif': 'Frames to GIF',
  '/compress-gif': 'Compress GIF',
  '/heic-to-jpg': 'HEIC to JPG Converter',
  '/avif-to-jpg': 'AVIF to JPG Converter',
  '/discord-sticker-maker': 'Discord Sticker Maker',
  '/last-frame-extractor': 'Last Frame Extractor',
  '/video-to-pdf': 'Video to PDF',
  '/split-pdf': 'Split PDF',
  '/blog/how-to-split-pdf-pages': 'How to Split PDF Pages',
  '/blog/convert-video-to-pdf-guide': 'How to Convert Video to PDF',
  '/blog/smaller-video-frames-guide': 'How to Make Extracted Video Frames Smaller',
  '/blog/extract-frames-from-youtube-video': 'How to Extract Frames from a YouTube Video',
  '/video-notes-extractor': 'Video Notes Extractor',
  '/video-to-sprite-sheet': 'Video to Sprite Sheet',
  '/sprite-sheet-slicer': 'Sprite Sheet Slicer',
  '/stop-motion-capture': 'Stop Motion Maker with Onion Skin',
  '/video-color-palette': 'Video Color Palette Extractor',
  '/video-thumbnail-maker': 'Video Thumbnail Maker',
  '/video-metadata-inspector': 'Video Metadata Inspector',

  '/privacy': 'Privacy',
  '/terms': 'Terms',
  '/editorial-policy': 'Editorial Policy',
  '/disclaimer': 'Disclaimer',
  '/404': '404',
};

// Expand routes + expected-text map with the localized URLs. Expected text
// comes straight from the locale files (translated H1), so the prerender
// waits for the real translated render — not an English fallback.
const _localeCache = {};
function _localeH1(lang, key) {
  if (!_localeCache[lang]) {
    _localeCache[lang] = JSON.parse(
      fs.readFileSync(path.join(__dirname, '../i18n/locales', lang + '.json'), 'utf8')
    );
  }
  const page = _localeCache[lang][key] || {};
  return page.h1 || page.title || '';
}
for (const lang of NON_EN_LANGS) {
  for (const { path: p, key } of LOCALIZED_PAGES) {
    const route = p === '/' ? `/${lang}` : `/${lang}${p}`;
    routes.push(route);
    routeTextMap[route] = _localeH1(lang, key);
  }
}

/**
 * Strip third-party ad DOM injected at runtime from the Puppeteer snapshot.
 * We want clean semantic HTML for Google without removing legitimate content.
 */
function cleanHtml(html) {
  // Remove preferencenail.com tracker script injected by Adsterra Social Bar
  html = html.replace(/<script[^>]*preferencenail\.com[^>]*><\/script>/gi, '');
  // Remove Adsterra Social Bar iframe injected at bottom of body
  html = html.replace(/<iframe[^>]*container-bd398f279d1f8fec04c333ece472ce02[^>]*>[\s\S]*?<\/iframe>/gi, '');
  // Empty the Adsterra native banner container divs (keep the outer div for layout)
  html = html.replace(
    /(<div id="container-999c8cf3f03558a8b1b5b28a2f0a1248">)[\s\S]*?(<\/div>)/g,
    '$1$2'
  );
  // Remove injected Adsterra <style> blocks for ad containers
  html = html.replace(/<style>#container-999c8cf3f03558a8b1b5b28a2f0a1248[\s\S]*?<\/style>/g, '');
  // Remove the scroll lock baked in by the consent gate: the prerender runs
  // with no stored consent, so the gate is visible and its lock effect leaves
  // style="overflow: hidden;" on <html> and <body> before the snapshot is
  // taken. Left in place, every visitor (fresh or returning) would load an
  // unscrollable page, and the gate's own unlock could not clear it.
  html = html.replace(/<(html|body)([^>]*?)\sstyle="overflow:\s*hidden;?"/gi, '<$1$2');

  // Belt and braces for the request blocking above: drop anything Google's
  // ad stack injects at runtime, in case a request slips through. The
  // original loader <script src=".../pagead/js/adsbygoogle.js?client=...">
  // from index.html is NOT matched and stays in place.
  // Auto-placed / filled ad slots (status attribute is only set at runtime).
  html = html.replace(/<ins\b[^>]*data-adsbygoogle-status[^>]*>[\s\S]*?<\/ins>/gi, '');
  // Empty wrappers Auto Ads leaves behind.
  html = html.replace(/<div\b[^>]*class="[^"]*google-auto-placed[^"]*"[^>]*>\s*<\/div>/gi, '');
  // Ad, Sodar, reCAPTCHA and consent iframes.
  html = html.replace(
    /<iframe\b[^>]*(?:googlesyndication|doubleclick|adtrafficquality|google\.com\/recaptcha|fundingchoices|google_esf|aswift_|google_ads_iframe)[^>]*>[\s\S]*?<\/iframe>/gi,
    ''
  );
  // Scripts the ad loader injects after it runs (impl bundles, Sodar, consent).
  html = html.replace(
    /<script\b[^>]*src="[^"]*(?:\/pagead\/managed\/|show_ads_impl|adtrafficquality|fundingchoicesmessages|google\.com\/recaptcha)[^"]*"[^>]*>\s*<\/script>/gi,
    ''
  );
  return html;
}

/** Root-relative path → indexable per config/indexing-policy.json. */
function isIndexableRoute(route) {
  const clean = route.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  const first = clean.split('/')[1] || '';
  const withheld = new Set(INDEXING_POLICY.noindexPaths.map((p) => p.path));
  if (NON_EN_LANGS.includes(first)) {
    if (INDEXING_POLICY.publishLocalizedPages !== true) return false;
    return !withheld.has(clean.slice(first.length + 1) || '/');
  }
  return !withheld.has(clean);
}

/**
 * Fail the build if sitemap.xml offers Google a page the indexing policy
 * withholds — contradictory signals were part of what got the site flagged.
 */
function checkSitemapAgainstPolicy() {
  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return;
  const xml = fs.readFileSync(sitemapPath, 'utf8');
  const origin = 'https://www.videotoimagesequence.online';
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  // hreflang alternates inside the sitemap count too.
  const alternates = [...xml.matchAll(/<xhtml:link\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  const offenders = [...locs, ...alternates].filter(
    (url) => url.startsWith(origin) && !isIndexableRoute(url.slice(origin.length) || '/')
  );
  if (offenders.length) {
    throw new Error(
      `sitemap.xml lists ${offenders.length} URL(s) that config/indexing-policy.json withholds:\n  ` +
        offenders.join('\n  ')
    );
  }
  console.log(`Sitemap check passed: ${locs.length} URLs, none withheld by the indexing policy.`);
}

async function runPrerender() {
  server.listen(PORT, async () => {
    console.log(`Temporary server running on http://localhost:${PORT}`);
    let browser;
    let exitCode = 0;
    try {
      let launchOptions = {};
      
      if (process.platform === 'win32' || process.platform === 'darwin') {
        // Local Windows/macOS - use standard Google Chrome
        const winChromePaths = [
          'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
          'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
          path.join(process.env.LOCALAPPDATA || '', 'Google\\Chrome\\Application\\chrome.exe')
        ];
        let localPath = null;
        for (const p of winChromePaths) {
          if (fs.existsSync(p)) {
            localPath = p;
            break;
          }
        }
        if (!localPath && process.platform === 'darwin') {
          localPath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
        }
        
        launchOptions = {
          executablePath: localPath || undefined,
          headless: true,
          defaultViewport: { width: 1280, height: 800 },
        };
      } else {
        // Serverless Vercel environment (Linux) - use @sparticuz/chromium-min.
        // Local override: set PRERENDER_CHROME_PATH to skip the /tmp download
        // (useful when /tmp is a small tmpfs). PRERENDER_CHROME_LIB_PATH
        // optionally prepends to LD_LIBRARY_PATH for bundled libs.
        let executablePath;
        let headless = chromium.headless;
        let args = chromium.args;
        if (process.env.PRERENDER_CHROME_PATH) {
          executablePath = process.env.PRERENDER_CHROME_PATH;
          if (process.env.PRERENDER_CHROME_LIB_PATH) {
            process.env.LD_LIBRARY_PATH = process.env.PRERENDER_CHROME_LIB_PATH +
              (process.env.LD_LIBRARY_PATH ? ':' + process.env.LD_LIBRARY_PATH : '');
          }
          // The sparticuz arg list embeds a quoted --headless='shell' that a
          // stock Chromium build chokes on; drop it and let puppeteer drive
          // headless mode itself.
          args = args.filter((a) => !a.startsWith('--headless'));
          headless = true;
        } else {
          executablePath = await chromium.executablePath(
            'https://github.com/Sparticuz/chromium/releases/download/v148.0.0/chromium-v148.0.0-pack.x64.tar'
          );
        }
        launchOptions = {
          args,
          defaultViewport: chromium.defaultViewport || { width: 1280, height: 800 },
          executablePath,
          headless,
        };
      }

      checkSitemapAgainstPolicy();

      browser = await puppeteer.launch(launchOptions);

      const page = await browser.newPage();
      await page.setUserAgent('Mozilla/5.0 (compatible; Prerenderer/1.0)');

      // Keep ads, analytics and bot-detection out of the snapshot (see
      // BLOCKED_REQUEST_PATTERNS). Everything else loads normally.
      await page.setRequestInterception(true);
      page.on('request', (request) => {
        const url = request.url();
        if (BLOCKED_REQUEST_PATTERNS.some((pattern) => url.includes(pattern))) {
          request.abort('blockedbyclient').catch(() => {});
        } else {
          request.continue().catch(() => {});
        }
      });

      for (const route of routes) {
        console.log(`Prerendering: ${route}`);
        const url = `http://localhost:${PORT}${route}`;

        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
        
        const expectedText = routeTextMap[route];
        
        // Wait for React content before capturing
        const isBlogRoute = route.startsWith('/blog/');
        const skipBodyCheck = route === '/blog/how-to-extract-frames-from-video';
        await page.waitForFunction(
          (text, skipBody) => {
            const h1 = document.querySelector('h1');
            const desc = document.querySelector('meta[name="description"]');
            const canonical = document.querySelector('link[rel="canonical"]');
            const title = document.title;
            if (!h1 || !desc || !canonical || !title) return false;
            if (skipBody) return true;
            const bodyText = document.body ? document.body.innerText : '';
            return bodyText.includes(text);
          },
          { timeout: isBlogRoute ? 60000 : 15000 },
          expectedText,
          skipBodyCheck
        );

        let html = await page.content();

        // Strip third-party ad DOM from snapshot (keeps semantic content clean for Google)
        html = cleanHtml(html);

        // Route validation:
        if (!html.includes('<title>')) {
          throw new Error(`Validation failed for route ${route}: HTML is missing <title> tag.`);
        }
        if (!html.includes('name="description"')) {
          throw new Error(`Validation failed for route ${route}: HTML is missing meta description tag.`);
        }
        if (!html.includes('rel="canonical"')) {
          throw new Error(`Validation failed for route ${route}: HTML is missing canonical link.`);
        }
        if (!html.includes('<h1')) {
          throw new Error(`Validation failed for route ${route}: HTML is missing <h1> element.`);
        }
        if (!html.includes(expectedText)) {
          throw new Error(`Validation failed for route ${route}: HTML is missing expected text "${expectedText}".`);
        }
        // The build server's address must never reach production HTML.
        if (html.includes(`localhost:${PORT}`) || html.includes(`localhost%3A${PORT}`)) {
          throw new Error(`Validation failed for route ${route}: HTML still references the prerender server (localhost:${PORT}).`);
        }
        // Robots tag must match config/indexing-policy.json. /404 is exempt.
        if (route !== '/404') {
          const robots = (html.match(/<meta[^>]*name="robots"[^>]*content="([^"]*)"/i) ||
            html.match(/<meta[^>]*content="([^"]*)"[^>]*name="robots"/i) || [])[1] || '';
          const hasNoindex = /noindex/i.test(robots);
          if (!isIndexableRoute(route) && !hasNoindex) {
            throw new Error(`Validation failed for route ${route}: withheld by config/indexing-policy.json but robots is "${robots}".`);
          }
        }

        let targetFilePath;
        if (route === '/') {
          targetFilePath = ORIGINAL_INDEX;
        } else if (route === '/404') {
          targetFilePath = path.join(DIST_DIR, '404.html');
        } else {
          const targetDir = path.join(DIST_DIR, route);
          if (!fs.existsSync(targetDir)) {
            fs.mkdirSync(targetDir, { recursive: true });
          }
          targetFilePath = path.join(targetDir, 'index.html');
        }

        fs.writeFileSync(targetFilePath, html);
        console.log(`Saved: ${targetFilePath}`);
      }

      console.log('Prerendering complete.');
    } catch (err) {
      console.error('Prerendering failed:', err);
      exitCode = 1;
    } finally {
      // Shutdown watchdog (2026-11-16): the 2026-11-15 preview build died
      // with BUILD_EXCEEDED_MAXIMUM_TIME after "Prerendering complete." —
      // the process never exited because server.close() waits for lingering
      // keep-alive connections that never end. Arm a forced exit up front
      // so a stalled browser.close() or server.close() can never eat the
      // whole Vercel build timeout again. Cleared on the normal path; the
      // exit code is preserved either way.
      const shutdownTimer = setTimeout(() => {
        console.error('Prerender shutdown timed out after 15s — forcing exit.');
        process.exit(exitCode);
      }, 15000);
      if (browser) {
        try {
          await browser.close();
        } catch (e) {
          console.error('Error closing browser:', e);
        }
      }
      // Drop any lingering keep-alive connections first so server.close()
      // is not held open by them (Node >= 18.2; guarded for older runtimes).
      if (typeof server.closeAllConnections === 'function') {
        server.closeAllConnections();
      }
      server.close(() => {
        clearTimeout(shutdownTimer);
        if (fs.existsSync(TEMP_INDEX)) {
          fs.unlinkSync(TEMP_INDEX);
          console.log('Cleaned up temp files.');
        }
        console.log(`Server stopped. Exiting with code ${exitCode}`);
        process.exit(exitCode);
      });
    }
  });
}

runPrerender();
