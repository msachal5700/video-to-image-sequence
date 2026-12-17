import React from 'react';
import SplitPdfTool from '../components/SplitPdfTool';
import SEOHead from '../components/SEOHead';
import { localizedUrl } from '../utils/localizedRoutes';
import Breadcrumb from '../components/Breadcrumb';
import GoogleAdUnit from '../components/GoogleAdUnit';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePageLang } from '../hooks/usePageLang';

const faqs = [
  {
    q: 'Is my PDF uploaded to a server?',
    a: 'No. The PDF is opened, previewed, and split entirely inside your browser tab — page thumbnails are rendered on your device and the new PDFs are built there too. Nothing is sent anywhere, nothing is stored, and once the page has loaded the tool even works offline. That matters because the PDFs people split are rarely public documents: bank statements, signed contracts, medical reports, ID scans, application forms. A splitter that never receives your file cannot leak it, log it, or hold it hostage behind an account.'
  },
  {
    q: 'What is the difference between Pick pages, Page ranges, Every page, and Every N pages?',
    a: 'Pick pages shows you a thumbnail of every page; you tick the ones to keep and they are saved together as one new PDF, in the original order — best when you need a few specific pages, or want to drop blank and unwanted pages. Page ranges takes typed ranges like 1-3, 4-6, 7 and makes one PDF per range — best for cutting a document into chapters or sections. Every page turns each page into its own PDF — best for separating a batch of scanned receipts or certificates. Every N pages cuts the document into equal parts — best for getting a long file under an email or upload size limit.'
  },
  {
    q: 'Does splitting reduce quality or break the text?',
    a: 'No. Pages are copied into the new files exactly as they exist in the original — the tool does not print, screenshot, or re-render them. Text stays selectable and searchable, images keep their original encoding and resolution, and links on copied pages still work. If a page was a blurry scan in the original, it will be the same blurry scan in the split file; splitting changes how pages are grouped, never what is on them.'
  },
  {
    q: 'Can I split a password-protected PDF?',
    a: 'Not directly. A PDF that needs a password to open, or that is encrypted against copying, cannot have its pages extracted by this tool — and a tool that claims otherwise is either asking you to hand over the password or quietly removing protection you may not have the right to remove. If it is your document, open it in the app that created it, save an unlocked copy (or print it to a new PDF), and split that copy here.'
  },
  {
    q: 'Is there a page limit or file size limit?',
    a: 'There is no artificial limit — no page cap, no daily counter, no smaller free tier. The honest limit is your device: the whole document is held in your browser’s memory while it is previewed and split, so a several-hundred-megabyte scan on an old phone may be slow or run out of memory, while the same file splits in seconds on a laptop. If a very large PDF struggles, close other tabs and try again, or split it in two halves using Page ranges.'
  },
  {
    q: 'How do I remove just a few pages from a PDF?',
    a: 'Use Pick pages: every page starts selected, so click the pages you want to remove to untick them, check the count reads the way you expect, then save. The Invert button flips the selection if that is easier — tick only the pages to remove, invert, and save the rest. The result is one PDF with the remaining pages in their original order, and your original file is never modified.'
  }
];

const SplitPdf: React.FC = () => {
  const { t } = useTranslation();
  const pageLang = usePageLang();
  const webAppSchema = {
    "@type": "WebApplication",
    "name": "Split PDF — Separate & Extract Pages Online Free, No Upload",
    "url": "https://www.videotoimagesequence.online/split-pdf",
    "image": "https://www.videotoimagesequence.online/og-image.png",
    "description": "Split a PDF free in your browser: preview every page, pick the pages to keep, cut by ranges, or split into single pages. No upload, no signup, no watermark.",
    "applicationCategory": "UtilitiesApplication",
    "operatingSystem": "All",
    "browserRequirements": "Requires HTML5 and Javascript support",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    },
    "featureList": [
      "Visual page picker with thumbnails",
      "Split by page ranges",
      "Split into single pages",
      "Split every N pages",
      "100% in-browser, no upload",
      "No signup, no watermark"
    ]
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
    "name": "How to Split a PDF and Extract Pages",
    "description": "Separate PDF pages visually and save only the pages you need, entirely in your browser.",
    "totalTime": "PT1M",
    "step": [
      {
        "@type": "HowToStep",
        "name": "Drop Your PDF",
        "text": "Drag and drop your PDF into the tool. Every page is previewed as a thumbnail in your browser — the file is never uploaded."
      },
      {
        "@type": "HowToStep",
        "name": "Pick the Pages to Keep",
        "text": "In Pick pages mode, click pages to include or exclude them. Or switch to Page ranges and type ranges like 1-3, 4-6, 7, Every page for one file per page, or Every N pages for equal parts."
      },
      {
        "@type": "HowToStep",
        "name": "Save the New PDF",
        "text": "Click the save button. Picked pages download as one PDF; multiple outputs download together as a ZIP. Pages are copied exactly — text and quality unchanged."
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
        title={t('splitPdf.title')}
        description={t('splitPdf.description')}
        canonical={localizedUrl('/split-pdf', pageLang)}
        ogTitle={t('splitPdf.title')}
        ogDescription={t('splitPdf.description')}
        ogImage="https://www.videotoimagesequence.online/og-image.png"
        ogType="website"
        keywords={t('splitPdf.keywords')}
      />

      <Breadcrumb items={[{ label: 'Split PDF', path: '/split-pdf' }]} />

      <section className="text-center max-w-4xl mx-auto pt-10 pb-10 px-4">
        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight tracking-tight font-display">
          {t('splitPdf.h1')}<br />
          <span className="text-cyan-400">{t('splitPdf.h1Sub')}</span>
        </h1>

        <p className="text-lg text-gray-400 mb-8 max-w-2xl mx-auto leading-relaxed hero-description">
          {t('splitPdf.hero')}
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

      <div className="max-w-5xl mx-auto px-4">
        <GoogleAdUnit />
      </div>

      <div className="animate-fade-in min-h-[400px] px-4">
        <SplitPdfTool />
      </div>

      <section className="max-w-4xl mx-auto py-12 px-4 mt-8">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          See Every Page Before You Create Anything
        </h2>
        <p className="text-gray-400 leading-relaxed">
          Most PDF splitters ask you to type page numbers from memory and hope you counted right —
          then you download the result, open it, and discover you extracted the appendix instead of
          the invoice. This tool works the other way around. The moment you drop a PDF, every page is
          rendered as a thumbnail in front of you, and you separate the document by looking at it:
          tick the pages to keep, untick the blank scan and the cover sheet, check the selection reads
          the way you expect, and only then create the new PDF. What you see selected is exactly what
          gets saved, in the original page order. If you already know the page numbers, the ranges
          mode is faster; if you don&rsquo;t, you never have to guess.
        </p>
      </section>

      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          How to Split a PDF Online
        </h2>
        <div className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8">
          <ol className="list-decimal pl-6 space-y-4 text-gray-300 marker:text-cyan-500 marker:font-bold">
            <li>
              <strong className="text-white">Drop your PDF:</strong> Drag the file into the tool above
              or click to choose it. The page count appears and thumbnails render page by page — all
              on your device, with no upload wait and no account.
            </li>
            <li>
              <strong className="text-white">Choose how to separate it:</strong> Pick pages visually
              (the default), type page ranges like <span className="font-mono text-cyan-400">1-3, 4-6, 7</span>,
              split into one file per page, or cut into equal parts of N pages. The tool previews the
              exact files each mode will create before you commit.
            </li>
            <li>
              <strong className="text-white">Save:</strong> One click builds the new PDFs in your
              browser. Picked pages arrive as a single PDF named after your file and the pages inside
              it; several outputs arrive together as a ZIP. Your original document is never modified.
            </li>
          </ol>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4">
        <GoogleAdUnit />
      </div>

      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          Which Split Mode Fits Your Job?
        </h2>
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Extracting a few pages for someone</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              A landlord asks for pages 2 and 5 of your lease; a portal wants only the signed page of a
              long agreement. Pick pages is built for this: find the pages by sight, tick them, and send
              one small PDF instead of the whole document — which also means not handing over pages the
              recipient never needed to see.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Cutting a long document into chapters</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Textbooks, reports, and scanned manuals split cleanly by range: <span className="font-mono text-cyan-400">1-24, 25-58, 59-96</span> produces
              one file per chapter in a single pass, each named by the pages it contains so the set
              stays in order in any folder. The preview list shows every output file before you split,
              so a typo in a range is caught before it becomes a wrong file.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Separating a batch scan</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Office scanners love producing one giant PDF of everything that went through the feeder —
              forty receipts, a stack of certificates, a month of invoices. Every page mode turns that
              batch back into individual documents you can file, name, and send separately, without
              rescanning anything.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Getting under an email or upload limit</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              When a form caps attachments at a few megabytes and your PDF is forty, splitting into
              equal parts (Every N pages) is the honest fix: each part is a complete, readable PDF, and
              nothing is recompressed or degraded to squeeze it smaller. Send part 1 of 3, 2 of 3, 3 of
              3 — the page numbers in the file names keep the sequence obvious.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Removing blank and unwanted pages</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Duplex scans insert blank backs; exports add cover sheets nobody asked for. In Pick pages
              mode everything starts selected, so removing pages is just unticking the ones you can see
              are blank — far more reliable than remembering that the blanks were pages 4, 9, and 17.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-4 font-display">
          Private by Design: Your PDF Never Leaves Your Device
        </h2>
        <p className="text-gray-400 leading-relaxed">
          The big-name PDF splitters work by uploading your document to their servers, splitting it
          there, and letting you download the pieces back — usually with a free-tier cap on how often
          you may do that, and a promise that your file is deleted within a few hours. For a public
          brochure that trade is fine. For the documents people actually split — statements, contracts,
          medical letters, identity documents, exam papers — handing the whole file to a stranger&rsquo;s
          server, including the pages you were trying to separate out, is the opposite of the point.
          This tool never receives your PDF at all: the preview rendering and the page copying run in
          JavaScript inside your browser tab, so there is no copy on a server to delete, breach, or
          mine. You can verify it the simple way — load this page, disconnect from the internet, and
          split a PDF anyway.
        </p>
      </section>

      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          What Splitting Does — and Doesn&rsquo;t — Change
        </h2>
        <div className="space-y-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Pages are copied, not re-rendered</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Each output page is the original page object moved into a new file. Text remains real,
              selectable text; scanned images keep their original resolution and compression; vector
              graphics stay vector. Nothing is flattened into a picture of a page, which is what
              happens when people &ldquo;split&rdquo; by screenshotting or printing to PDF page by page.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">File size follows the pages you keep</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              A split file is roughly as large as the pages inside it were in the original. Extracting
              3 pages from a 40 MB scan gives a small PDF; keeping 90 of 100 pages barely shrinks
              anything. If you need a smaller file rather than fewer pages, that is a compression job,
              not a splitting job — and any tool that promises both at once is trading away quality.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Bookmarks and document-level extras may not carry over</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Bookmarks, the document outline, and metadata describe the original file as a whole, so
              they generally do not transfer to split outputs — a bookmark pointing at page 80 has no
              meaning in a file containing pages 1–10. Page content, links on the pages themselves, and
              form fields on copied pages do come along.
            </p>
          </div>
          <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <h3 className="text-white font-semibold mb-2">Password-protected PDFs need unlocking first</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              If a PDF requires a password to open or is encrypted against copying, its pages cannot be
              extracted here and the tool will tell you so plainly. Save an unlocked copy from the app
              that created it — if it is your document to edit — and split that copy instead.
            </p>
          </div>
        </div>
      </section>

      <section className="max-w-4xl mx-auto py-12 px-4">
        <h2 className="text-2xl md:text-3xl font-bold mb-6 font-display">
          More Free PDF &amp; Image Tools
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          <Link to="/image-to-pdf" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Image to PDF Converter</h3>
            <p className="text-gray-500 text-xs">Combine JPG, PNG, and WebP images into one PDF — the reverse of splitting.</p>
          </Link>
          <Link to="/video-to-pdf" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video to PDF</h3>
            <p className="text-gray-500 text-xs">Turn video frames into a paginated PDF contact sheet.</p>
          </Link>
          <Link to="/blog/how-to-split-pdf-pages" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">How to Split PDF Pages</h3>
            <p className="text-gray-500 text-xs">Every method compared: browser tool, Adobe Acrobat, Mac Preview, and more.</p>
          </Link>
          <Link to="/image-crop" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Freeform Image Crop</h3>
            <p className="text-gray-500 text-xs">Crop an image into any shape before adding it to a PDF.</p>
          </Link>
          <Link to="/heic-to-jpg" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">HEIC to JPG</h3>
            <p className="text-gray-500 text-xs">Turn iPhone HEIC photos into JPGs for documents and forms.</p>
          </Link>
          <Link to="/" className="bg-gray-900 border border-gray-800 rounded-2xl p-5 hover:border-cyan-500 transition block">
            <h3 className="text-cyan-400 font-semibold mb-2 text-sm">Video to Image Sequence</h3>
            <p className="text-gray-500 text-xs">Extract frames from video as JPG or PNG image sequences.</p>
          </Link>
        </div>
      </section>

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

export default SplitPdf;
