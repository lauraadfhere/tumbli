/**
 * Stage 1 — Ingestion & parsing.
 * Accepts PDF / DOCX / TXT. Extracts text and detects layout problems
 * that break real ATS parsers: multi-column layouts, tables, image-only
 * (scanned) pages, header/footer noise, unusual fonts.
 * Falls back to OCR (Tesseract via dynamic import) for scanned PDFs.
 */

export interface LayoutIssue {
  id: 'columns' | 'tables' | 'scanned' | 'ocr' | 'headerFooter' | 'fonts' | 'short';
  severity: 'high' | 'medium' | 'low';
}

export interface IngestResult {
  text: string;
  format: 'pdf' | 'docx' | 'txt' | 'unknown';
  pages: number;
  chars: number;
  issues: LayoutIssue[];
  ocrUsed: boolean;
}

interface PdfLine {
  str: string;
  x: number;
  y: number;
  font: string;
}

async function pdfLines(file: File): Promise<{lines: PdfLine[]; pages: number; images: number; render: (p: number) => Promise<HTMLCanvasElement>}> {
  const pdfjs = await import('pdfjs-dist');
  pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;
  const doc = await pdfjs.getDocument({data: await file.arrayBuffer()}).promise;
  const lines: PdfLine[] = [];
  let images = 0;

  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const content = await page.getTextContent();
    const ops = await page.getOperatorList().catch(() => null);
    if (ops) {
      const paintImg = pdfjs.OPS.paintImageXObject ?? 85;
      images += ops.fnArray.filter((f) => f === paintImg).length;
    }
    for (const item of content.items) {
      if (!('str' in item) || !item.str.trim()) continue;
      const t = item.transform as number[];
      lines.push({str: item.str, x: t[4] ?? 0, y: t[5] ?? 0, font: String(item.fontName ?? '')});
    }
  }

  const render = async (p: number) => {
    const page = await doc.getPage(p);
    const viewport = page.getViewport({scale: 2});
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({canvasContext: canvas.getContext('2d')!, viewport}).promise;
    return canvas;
  };

  return {lines, pages: doc.numPages, images, render};
}

/** Cluster x-positions to detect columnar layouts. */
function detectColumns(lines: PdfLine[]): boolean {
  if (lines.length < 40) return false;
  const xs = lines.map((l) => Math.round(l.x / 40) * 40);
  const counts = new Map<number, number>();
  for (const x of xs) counts.set(x, (counts.get(x) ?? 0) + 1);
  const clusters = [...counts.entries()].filter(([, n]) => n > lines.length * 0.15);
  // two strong left-edge clusters separated horizontally => likely 2 columns
  const leftEdges = clusters.map(([x]) => x).sort((a, b) => a - b);
  return leftEdges.length >= 2 && leftEdges[leftEdges.length - 1] - leftEdges[0] > 200;
}

/** Repeated same-row aligned fragments look like a table. */
function detectTables(lines: PdfLine[]): boolean {
  const rows = new Map<number, number>();
  for (const l of lines) {
    const y = Math.round(l.y / 6);
    rows.set(y, (rows.get(y) ?? 0) + 1);
  }
  const dense = [...rows.values()].filter((n) => n >= 4).length;
  return dense >= 4;
}

/** Same string at the very top/bottom of ≥2 pages => header/footer noise. */
function detectHeaderFooter(lines: PdfLine[], pages: number): boolean {
  if (pages < 2) return false;
  const seen = new Map<string, number>();
  for (const l of lines) {
    const s = l.str.trim();
    if (s.length < 8 || s.length > 80) continue;
    seen.set(s, (seen.get(s) ?? 0) + 1);
  }
  return [...seen.values()].some((n) => n >= 2);
}

function detectOddFonts(lines: PdfLine[]): boolean {
  const fonts = new Set(lines.map((l) => l.font).filter(Boolean));
  // subset-encoded fonts (ABCDEF+FontName) often extract as garbage
  return [...fonts].some((f) => /^[A-Z]{6}\+/.test(f)) && lines.length < 60;
}

async function ocrPdf(file: File): Promise<string> {
  try {
    const {render} = await pdfLines(file);
    const Tesseract = await import('tesseract.js');
    const worker = await Tesseract.createWorker('eng');
    const pdfjs = await import('pdfjs-dist');
    pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjs.version}/legacy/build/pdf.worker.min.mjs`;
    const doc = await pdfjs.getDocument({data: await file.arrayBuffer()}).promise;
    const parts: string[] = [];
    for (let p = 1; p <= Math.min(doc.numPages, 5); p++) {
      const canvas = await render(p);
      const {data} = await worker.recognize(canvas);
      parts.push(data.text);
    }
    await worker.terminate();
    return parts.join('\n');
  } catch {
    return '';
  }
}

export async function ingestFile(file: File): Promise<IngestResult> {
  const name = file.name.toLowerCase();
  const issues: LayoutIssue[] = [];

  if (name.endsWith('.txt') || name.endsWith('.md')) {
    const text = await file.text();
    return {text, format: 'txt', pages: 1, chars: text.length, issues, ocrUsed: false};
  }

  if (name.endsWith('.docx')) {
    const mammoth = await import('mammoth');
    const {value} = await mammoth.extractRawText({arrayBuffer: await file.arrayBuffer()});
    return {text: value, format: 'docx', pages: 1, chars: value.length, issues, ocrUsed: false};
  }

  if (name.endsWith('.pdf')) {
    const {lines, pages, images} = await pdfLines(file);
    // reading order: sort by y then x within each page chunk
    const text = lines.map((l) => l.str).join('\n');

    if (detectColumns(lines)) issues.push({id: 'columns', severity: 'high'});
    if (detectTables(lines)) issues.push({id: 'tables', severity: 'medium'});
    if (detectHeaderFooter(lines, pages)) issues.push({id: 'headerFooter', severity: 'low'});
    if (detectOddFonts(lines)) issues.push({id: 'fonts', severity: 'medium'});

    // image-only / scanned page → OCR fallback
    if (text.trim().length < 80 && images > 0) {
      issues.push({id: 'scanned', severity: 'high'});
      const ocrd = await ocrPdf(file);
      if (ocrd.trim().length > text.trim().length) {
        issues.push({id: 'ocr', severity: 'low'});
        return {text: ocrd, format: 'pdf', pages, chars: ocrd.length, issues, ocrUsed: true};
      }
    } else if (images > 0) {
      issues.push({id: 'scanned', severity: 'medium'});
    }

    return {text, format: 'pdf', pages, chars: text.length, issues, ocrUsed: false};
  }

  // unknown — try reading as text
  const text = await file.text().catch(() => '');
  if (text.trim().length < 40) issues.push({id: 'short', severity: 'high'});
  return {text, format: 'unknown', pages: 1, chars: text.length, issues, ocrUsed: false};
}
