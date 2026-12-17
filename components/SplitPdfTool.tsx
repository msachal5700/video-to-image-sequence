import React, { useState, useCallback, useRef, useEffect } from 'react';
import { UploadCloud, Download, Scissors, FileText, Check, X, Loader2 } from 'lucide-react';
import { AppState } from '../types';
import { useToast } from './Toast';
import {
  parseRanges,
  everyPageGroups,
  chunkGroups,
  selectionLabel,
  baseName,
  buildSplitPdfs,
  buildPickedPdf,
  type SplitOutput,
} from '../utils/splitPdf';

/**
 * Split PDF — separate pages visually, then save.
 *
 * Everything runs in the browser: pdf.js renders page thumbnails so the
 * visitor can see and pick pages before anything is created, and
 * pdf-lib copies the chosen pages into new PDFs. Both libraries are
 * dynamically imported only after a file is dropped, so the page itself
 * stays light and prerendering never touches them. The PDF is never
 * uploaded — there is no server side to this tool at all.
 */

type Mode = 'pick' | 'ranges' | 'every' | 'chunk';

const MODES: { id: Mode; label: string; hint: string }[] = [
  { id: 'pick', label: 'Pick pages', hint: 'See every page, tick the ones to keep, save them as one PDF.' },
  { id: 'ranges', label: 'Page ranges', hint: 'Type ranges like 1-3, 4-6, 7 — one PDF per range, as a ZIP.' },
  { id: 'every', label: 'Every page', hint: 'One PDF per page, delivered as a ZIP.' },
  { id: 'chunk', label: 'Every N pages', hint: 'Cut the document into equal parts of N pages, as a ZIP.' },
];

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

async function downloadOutputs(outputs: SplitOutput[], base: string) {
  if (outputs.length === 1) {
    downloadBlob(new Blob([outputs[0].bytes as BlobPart], { type: 'application/pdf' }), outputs[0].fileName);
    return;
  }
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  outputs.forEach((o) => zip.file(o.fileName, o.bytes));
  const blob = await zip.generateAsync({ type: 'blob' });
  downloadBlob(blob, `${base}-split.zip`);
}

const SplitPdfTool: React.FC = () => {
  const [mode, setMode] = useState<Mode>('pick');
  const [fileName, setFileName] = useState('');
  const [pageCount, setPageCount] = useState(0);
  const [thumbs, setThumbs] = useState<(string | null)[]>([]);
  const [thumbsDone, setThumbsDone] = useState(0);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [rangeText, setRangeText] = useState('');
  const [chunkSize, setChunkSize] = useState(5);
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const bytesRef = useRef<Uint8Array | null>(null);
  const loadTokenRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();

  const loaded = pageCount > 0;
  const base = baseName(fileName || 'document');
  const selectedSorted = Array.from(selected).sort((a, b) => a - b);

  // Live preview of what the ranges mode would produce (or why it can't).
  const rangePreview = loaded && rangeText.trim() ? parseRanges(rangeText, pageCount) : null;
  const chunkPreview = loaded ? chunkGroups(pageCount, Math.max(1, chunkSize || 1)) : [];

  const loadFile = useCallback(
    async (file: File) => {
      const token = ++loadTokenRef.current;
      setError('');
      setLoading(true);
      setAppState(AppState.IDLE);
      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);

        const pdfjs = await import('pdfjs-dist');
        const workerUrl = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
        pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

        // pdf.js takes ownership of the buffer it is given, so hand it a
        // copy and keep the original bytes for pdf-lib page copying.
        const doc = await pdfjs.getDocument({ data: bytes.slice() }).promise;
        if (token !== loadTokenRef.current) return;

        const count = doc.numPages;
        bytesRef.current = bytes;
        setFileName(file.name);
        setPageCount(count);
        setThumbs(new Array(count).fill(null));
        setThumbsDone(0);
        setSelected(new Set(Array.from({ length: count }, (_, i) => i)));
        setRangeText(count > 1 ? `1-${Math.ceil(count / 2)}, ${Math.ceil(count / 2) + 1}-${count}` : '1');
        setLoading(false);
        showToast(`Loaded "${file.name}" — ${count} page${count === 1 ? '' : 's'}. Nothing was uploaded.`, 'success');

        // Render thumbnails progressively so the grid fills in page by
        // page instead of blocking on a long document.
        for (let i = 0; i < count; i++) {
          if (token !== loadTokenRef.current) return;
          try {
            const page = await doc.getPage(i + 1);
            const viewport = page.getViewport({ scale: 1 });
            const scale = 220 / viewport.width;
            const scaled = page.getViewport({ scale });
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(scaled.width);
            canvas.height = Math.ceil(scaled.height);
            await page.render({ canvas, viewport: scaled }).promise;
            const url = canvas.toDataURL('image/jpeg', 0.72);
            if (token !== loadTokenRef.current) return;
            setThumbs((prev) => {
              const next = [...prev];
              next[i] = url;
              return next;
            });
          } catch {
            // A single unrenderable page keeps its placeholder tile; the
            // page itself can still be copied into an output PDF.
          }
          setThumbsDone(i + 1);
        }
      } catch (err) {
        if (token !== loadTokenRef.current) return;
        setLoading(false);
        const name = err instanceof Error ? err.name : '';
        const message = err instanceof Error ? err.message : String(err);
        if (name === 'PasswordException' || /password/i.test(message)) {
          setError(
            'This PDF is password-protected, so its pages cannot be copied. If it is your document, remove the password in the app that created it (or print it to a new PDF), then drop the unlocked copy here.',
          );
        } else if (name === 'InvalidPDFException' || /invalid|corrupt|missing/i.test(message)) {
          setError(
            'That file could not be read as a PDF — it may be corrupt, incomplete, or not really a PDF despite the name. Try re-downloading or re-exporting it, then drop it here again.',
          );
        } else {
          setError(`Could not open that PDF (${message}). Your file is untouched — try another copy of it.`);
        }
        setPageCount(0);
        setFileName('');
        bytesRef.current = null;
      }
    },
    [showToast],
  );

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const file = Array.from(files)[0];
      if (!file) return;
      if (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf') {
        showToast('That is not a PDF file. Drop a .pdf document to split it.', 'error');
        return;
      }
      void loadFile(file);
    },
    [loadFile, showToast],
  );

  useEffect(() => {
    return () => {
      loadTokenRef.current++;
    };
  }, []);

  const togglePage = (i: number) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  };

  const run = useCallback(async () => {
    const bytes = bytesRef.current;
    if (!bytes || !loaded) return;
    setAppState(AppState.PROCESSING);
    setError('');
    try {
      let outputs: SplitOutput[];
      if (mode === 'pick') {
        if (selectedSorted.length === 0) {
          showToast('Tick at least one page to save.', 'error');
          setAppState(AppState.IDLE);
          return;
        }
        outputs = [await buildPickedPdf(bytes, selectedSorted, base)];
      } else if (mode === 'ranges') {
        const parsed = parseRanges(rangeText, pageCount);
        if (!parsed.ok) {
          setError(parsed.error);
          setAppState(AppState.IDLE);
          return;
        }
        outputs = await buildSplitPdfs(bytes, parsed.groups, base);
      } else if (mode === 'every') {
        outputs = await buildSplitPdfs(bytes, everyPageGroups(pageCount), base);
      } else {
        outputs = await buildSplitPdfs(bytes, chunkGroups(pageCount, Math.max(1, chunkSize || 1)), base);
      }
      await downloadOutputs(outputs, base);
      setAppState(AppState.COMPLETED);
      const totalPages = outputs.reduce((sum, o) => sum + o.pageCount, 0);
      showToast(
        outputs.length === 1
          ? `Saved ${outputs[0].fileName} (${totalPages} page${totalPages === 1 ? '' : 's'}) — check your downloads.`
          : `Saved ${outputs.length} PDFs (${totalPages} pages total) as ${base}-split.zip — check your downloads.`,
        'success',
      );
    } catch (err) {
      setAppState(AppState.ERROR);
      const message = err instanceof Error ? err.message : String(err);
      setError(
        /encrypt/i.test(message)
          ? 'This PDF is encrypted, so its pages cannot be copied. Remove the protection from a copy you are allowed to edit, then split that copy here.'
          : `Could not split that PDF (${message}). Your original file is untouched.`,
      );
    }
  }, [loaded, mode, selectedSorted, rangeText, pageCount, chunkSize, base, showToast]);

  const reset = () => {
    loadTokenRef.current++;
    bytesRef.current = null;
    setFileName('');
    setPageCount(0);
    setThumbs([]);
    setThumbsDone(0);
    setSelected(new Set());
    setRangeText('');
    setError('');
    setAppState(AppState.IDLE);
  };

  const busy = appState === AppState.PROCESSING;
  const actionLabel =
    mode === 'pick'
      ? `Save selected pages as PDF (${selected.size} of ${pageCount})`
      : mode === 'ranges'
        ? rangePreview?.ok
          ? `Split into ${rangePreview.groups.length} PDF${rangePreview.groups.length === 1 ? '' : 's'}`
          : 'Split by ranges'
        : mode === 'every'
          ? `Split into ${pageCount} single-page PDFs`
          : `Split into ${chunkPreview.length} PDF${chunkPreview.length === 1 ? '' : 's'} of up to ${Math.max(1, chunkSize || 1)} pages`;

  return (
    <div className="max-w-5xl mx-auto">
      <div
        role="button"
        tabIndex={0}
        aria-label="Choose a PDF to split"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-colors ${
          isDragging ? 'border-cyan-400 bg-cyan-950/30' : 'border-gray-700 bg-gray-900/50 hover:border-cyan-800'
        }`}
      >
        {loading ? (
          <Loader2 className="w-12 h-12 mx-auto text-cyan-400 mb-4 animate-spin" />
        ) : (
          <UploadCloud className="w-12 h-12 mx-auto text-cyan-400 mb-4" />
        )}
        <p className="text-white font-display font-bold text-lg">
          {loading ? 'Reading your PDF…' : loaded ? 'Drop a different PDF to start over' : 'Drop your PDF here'}
        </p>
        <p className="text-gray-400 text-sm mt-2">
          One PDF, any length your device can hold. It is opened and split entirely in your browser —
          nothing is uploaded, stored, or watermarked.
        </p>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,application/pdf"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) handleFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>

      {error && (
        <div className="mt-6 bg-red-950/40 border border-red-800 rounded-2xl p-5 text-red-200 text-sm leading-relaxed" role="alert">
          {error}
        </div>
      )}

      {loaded && (
        <div className="mt-8">
          <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-gray-400 mb-6">
            <FileText className="w-4 h-4 text-cyan-400" />
            <span className="text-white font-medium break-all">{fileName}</span>
            <span>· {pageCount} page{pageCount === 1 ? '' : 's'}</span>
            {thumbsDone < pageCount && <span>· rendering previews {thumbsDone}/{pageCount}…</span>}
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-3" role="tablist" aria-label="Split mode">
            {MODES.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => setMode(m.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                  mode === m.id
                    ? 'bg-cyan-400 text-gray-950 border-cyan-400 font-bold'
                    : 'bg-gray-900 text-gray-300 border-gray-700 hover:border-cyan-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="text-gray-500 text-sm text-center mb-8">{MODES.find((m) => m.id === mode)?.hint}</p>

          {mode === 'pick' && (
            <>
              <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
                <button
                  onClick={() => setSelected(new Set(Array.from({ length: pageCount }, (_, i) => i)))}
                  className="px-3.5 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 text-sm hover:border-cyan-800 transition-colors"
                >
                  Select all
                </button>
                <button
                  onClick={() => setSelected(new Set())}
                  className="px-3.5 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 text-sm hover:border-cyan-800 transition-colors"
                >
                  Select none
                </button>
                <button
                  onClick={() =>
                    setSelected((prev) => new Set(Array.from({ length: pageCount }, (_, i) => i).filter((i) => !prev.has(i))))
                  }
                  className="px-3.5 py-1.5 rounded-lg bg-gray-900 border border-gray-700 text-gray-300 text-sm hover:border-cyan-800 transition-colors"
                >
                  Invert
                </button>
                <span className="text-gray-400 text-sm ml-1">
                  {selected.size} of {pageCount} pages selected
                  {selected.size > 0 && selected.size < pageCount ? ` (${selectionLabel(selectedSorted)})` : ''}
                </span>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
                {thumbs.map((thumb, i) => {
                  const isSel = selected.has(i);
                  return (
                    <button
                      key={i}
                      onClick={() => togglePage(i)}
                      aria-pressed={isSel}
                      aria-label={`Page ${i + 1}${isSel ? ', selected' : ', not selected'}`}
                      className={`relative rounded-xl border-2 overflow-hidden bg-white transition-all text-left ${
                        isSel ? 'border-cyan-400 ring-2 ring-cyan-400/40' : 'border-gray-800 opacity-45 hover:opacity-75'
                      }`}
                    >
                      {thumb ? (
                        <img src={thumb} alt={`Page ${i + 1} preview`} className="w-full aspect-[3/4] object-cover object-top" loading="lazy" />
                      ) : (
                        <div className="w-full aspect-[3/4] bg-gray-900 flex items-center justify-center">
                          <Loader2 className="w-5 h-5 text-gray-600 animate-spin" />
                        </div>
                      )}
                      <span
                        className={`absolute top-1.5 right-1.5 w-5 h-5 rounded-full flex items-center justify-center ${
                          isSel ? 'bg-cyan-400 text-gray-950' : 'bg-gray-900/80 text-gray-500 border border-gray-700'
                        }`}
                      >
                        {isSel ? <Check className="w-3.5 h-3.5" /> : <X className="w-3 h-3" />}
                      </span>
                      <span className="absolute bottom-0 inset-x-0 bg-gray-950/85 text-gray-200 text-xs text-center py-1 font-mono">
                        {i + 1}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="text-gray-500 text-xs text-center mt-4">
                Click a page to include or exclude it. The saved PDF keeps the original page order, text,
                and quality — pages are copied, never re-rendered.
              </p>
            </>
          )}

          {mode === 'ranges' && (
            <div className="max-w-xl mx-auto">
              <label htmlFor="split-ranges" className="block text-gray-300 text-sm font-medium mb-2">
                Page ranges (this PDF has {pageCount} pages)
              </label>
              <input
                id="split-ranges"
                type="text"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="1-3, 4-6, 7"
                className="w-full bg-gray-900 border border-gray-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white font-mono text-sm outline-none transition-colors"
              />
              <p className="text-gray-500 text-xs mt-2">
                Separate ranges with commas. Each range becomes its own PDF. <span className="font-mono">11-</span> means
                page 11 to the end.
              </p>
              {rangePreview &&
                (rangePreview.ok ? (
                  <ul className="mt-4 space-y-1.5 text-sm text-gray-400">
                    {rangePreview.groups.map((g) => (
                      <li key={g.label} className="flex justify-between bg-gray-900 border border-gray-800 rounded-lg px-3.5 py-2">
                        <span className="font-mono text-gray-200">{base}-pages-{g.label}.pdf</span>
                        <span>{g.pages.length} page{g.pages.length === 1 ? '' : 's'}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-4 text-red-300 text-sm bg-red-950/40 border border-red-800 rounded-lg px-3.5 py-2.5" role="alert">
                    {rangePreview.error}
                  </p>
                ))}
            </div>
          )}

          {mode === 'every' && (
            <p className="text-gray-400 text-sm text-center max-w-xl mx-auto">
              This will create {pageCount} PDF{pageCount === 1 ? '' : 's'} — {base}-pages-1.pdf through{' '}
              {base}-pages-{pageCount}.pdf — delivered together as {base}-split.zip.
            </p>
          )}

          {mode === 'chunk' && (
            <div className="max-w-xl mx-auto text-center">
              <label htmlFor="split-chunk" className="block text-gray-300 text-sm font-medium mb-2">
                Pages per file
              </label>
              <input
                id="split-chunk"
                type="number"
                min={1}
                max={pageCount}
                value={chunkSize}
                onChange={(e) => setChunkSize(Math.max(1, Math.min(pageCount, parseInt(e.target.value, 10) || 1)))}
                className="w-28 bg-gray-900 border border-gray-700 focus:border-cyan-500 rounded-xl px-4 py-3 text-white font-mono text-sm text-center outline-none transition-colors"
              />
              <p className="text-gray-500 text-sm mt-3">
                {chunkPreview.length} file{chunkPreview.length === 1 ? '' : 's'}:{' '}
                {chunkPreview.slice(0, 6).map((g) => `pages ${g.label}`).join(' · ')}
                {chunkPreview.length > 6 ? ` · … and ${chunkPreview.length - 6} more` : ''}
              </p>
            </div>
          )}

          <div className="flex flex-wrap gap-3 pt-8 justify-center">
            <button
              onClick={run}
              disabled={busy || (mode === 'pick' && selected.size === 0) || (mode === 'ranges' && !!rangePreview && !rangePreview.ok)}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 disabled:opacity-50 text-gray-950 font-bold font-display text-sm transition-colors shadow-lg shadow-cyan-500/20"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : mode === 'pick' ? <Download className="w-4 h-4" /> : <Scissors className="w-4 h-4" />}
              {busy ? 'Splitting…' : actionLabel}
            </button>
            <button
              onClick={reset}
              className="px-8 py-3.5 rounded-xl bg-gray-900 hover:bg-gray-800 text-gray-300 font-medium text-sm border border-gray-800 transition-colors"
            >
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default SplitPdfTool;
