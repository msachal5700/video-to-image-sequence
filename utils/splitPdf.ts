/**
 * Split PDF core logic — pure functions, no DOM, so the exact code that
 * ships in the browser can be exercised from Node tests.
 *
 * Page copying uses pdf-lib (dynamically imported by the caller so it
 * only loads after a visitor drops a file). Pages are copied, never
 * re-rendered: text stays selectable, images keep their original
 * encoding, and links/form fields on copied pages come along.
 */

export interface RangeGroup {
  /** 0-based page indices, in document order. */
  pages: number[];
  /** Human label such as "1-3" or "7" (1-based), used in file names. */
  label: string;
}

export interface ParseRangesResult {
  ok: boolean;
  /** Populated when ok is true. */
  groups: RangeGroup[];
  /** Human-readable problem when ok is false, otherwise empty. */
  error: string;
}

/**
 * Parse a range expression like "1-3, 4-6, 7" or "2, 5-8, 11-" into
 * groups of 0-based page indices. "11-" means page 11 to the end.
 * Whitespace is ignored. Every group becomes one output PDF.
 */
export function parseRanges(input: string, pageCount: number): ParseRangesResult {
  const trimmed = input.trim();
  if (!trimmed) {
    return { ok: false, groups: [], error: 'Type at least one page or range, for example 1-3, 5, 8-10.' };
  }
  const parts = trimmed.split(/[,\n;]+/).map((p) => p.trim()).filter(Boolean);
  if (parts.length === 0) {
    return { ok: false, groups: [], error: 'Type at least one page or range, for example 1-3, 5, 8-10.' };
  }

  const groups: RangeGroup[] = [];
  for (const part of parts) {
    const m = part.match(/^(\d+)\s*(?:-\s*(\d*))?$/);
    if (!m) {
      return {
        ok: false,
        groups: [],
        error: `"${part}" is not a page or range I understand. Use numbers and dashes, like 1-3, 5, 8-10.`,
      };
    }
    const start = parseInt(m[1], 10);
    const hasDash = part.includes('-');
    const end = hasDash ? (m[2] ? parseInt(m[2], 10) : pageCount) : start;

    if (start < 1 || start > pageCount) {
      return { ok: false, groups: [], error: `Page ${start} does not exist — this PDF has ${pageCount} page${pageCount === 1 ? '' : 's'}.` };
    }
    if (end < start) {
      return { ok: false, groups: [], error: `Range "${part}" ends before it starts. Write the smaller page first, like ${end}-${start}.` };
    }
    if (end > pageCount) {
      return { ok: false, groups: [], error: `Page ${end} does not exist — this PDF has ${pageCount} page${pageCount === 1 ? '' : 's'}.` };
    }

    const pages: number[] = [];
    for (let p = start; p <= end; p++) pages.push(p - 1);
    groups.push({ pages, label: start === end ? `${start}` : `${start}-${end}` });
  }
  return { ok: true, groups, error: '' };
}

/** Groups for "every page its own PDF". */
export function everyPageGroups(pageCount: number): RangeGroup[] {
  return Array.from({ length: pageCount }, (_, i) => ({ pages: [i], label: `${i + 1}` }));
}

/** Groups for "a new PDF every N pages". */
export function chunkGroups(pageCount: number, size: number): RangeGroup[] {
  const groups: RangeGroup[] = [];
  for (let start = 0; start < pageCount; start += size) {
    const end = Math.min(start + size, pageCount);
    const pages: number[] = [];
    for (let p = start; p < end; p++) pages.push(p);
    groups.push({ pages, label: start + 1 === end ? `${end}` : `${start + 1}-${end}` });
  }
  return groups;
}

/** Compact label for a picked set of 0-based pages, e.g. "1-3,5,8-10". */
export function selectionLabel(selectedSorted: number[]): string {
  if (selectedSorted.length === 0) return '';
  const parts: string[] = [];
  let runStart = selectedSorted[0];
  let prev = selectedSorted[0];
  for (let i = 1; i <= selectedSorted.length; i++) {
    const cur = selectedSorted[i];
    if (cur === prev + 1) {
      prev = cur;
      continue;
    }
    parts.push(runStart === prev ? `${runStart + 1}` : `${runStart + 1}-${prev + 1}`);
    runStart = cur;
    prev = cur;
  }
  return parts.join(',');
}

/** Strip a trailing .pdf and characters that make awkward file names. */
export function baseName(fileName: string): string {
  const noExt = fileName.replace(/\.pdf$/i, '');
  const cleaned = noExt.replace(/[\\/:*?"<>|]+/g, '-').trim();
  return cleaned || 'document';
}

export interface SplitOutput {
  fileName: string;
  bytes: Uint8Array;
  pageCount: number;
}

/**
 * Build one output PDF per group from the source bytes.
 * Throws on encrypted/corrupt input — callers turn that into a message.
 */
export async function buildSplitPdfs(
  sourceBytes: Uint8Array,
  groups: RangeGroup[],
  base: string,
): Promise<SplitOutput[]> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await PDFDocument.load(sourceBytes);
  const outputs: SplitOutput[] = [];
  for (const group of groups) {
    const out = await PDFDocument.create();
    const copied = await out.copyPages(src, group.pages);
    copied.forEach((page) => out.addPage(page));
    const bytes = await out.save();
    outputs.push({
      fileName: `${base}-pages-${group.label}.pdf`,
      bytes,
      pageCount: group.pages.length,
    });
  }
  return outputs;
}

/** Build a single PDF containing exactly the picked pages, in order. */
export async function buildPickedPdf(
  sourceBytes: Uint8Array,
  selectedSorted: number[],
  base: string,
): Promise<SplitOutput> {
  const { PDFDocument } = await import('pdf-lib');
  const src = await PDFDocument.load(sourceBytes);
  const out = await PDFDocument.create();
  const copied = await out.copyPages(src, selectedSorted);
  copied.forEach((page) => out.addPage(page));
  const bytes = await out.save();
  return {
    fileName: `${base}-pages-${selectionLabel(selectedSorted)}.pdf`,
    bytes,
    pageCount: selectedSorted.length,
  };
}
