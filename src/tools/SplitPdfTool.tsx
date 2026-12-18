import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Scissors, Trash2, Upload } from 'lucide-react';
import { formatBytes } from '../lib/imageProcessing';

function parsePageRanges(input: string, maxPages: number): { pages: number[]; error?: string } {
  const cleaned = input.trim();
  if (!cleaned) {
    return { pages: [], error: 'Enter at least one page number or range (for example, 1-3, 5).' };
  }
  const seen = new Set<number>();
  const parts = cleaned.split(',');
  for (const rawPart of parts) {
    const part = rawPart.trim();
    if (!part) continue;
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages || start > end) {
        return {
          pages: [],
          error: `Range "${part}" is outside valid bounds (1 to ${maxPages}).`,
        };
      }
      for (let p = start; p <= end; p++) seen.add(p - 1);
    } else if (/^\d+$/.test(part)) {
      const num = Number(part);
      if (num < 1 || num > maxPages) {
        return {
          pages: [],
          error: `Page ${num} is outside valid bounds (1 to ${maxPages}).`,
        };
      }
      seen.add(num - 1);
    } else {
      return { pages: [], error: `Could not parse "${part}". Use numbers and hyphens like 1-3, 5.` };
    }
  }
  if (seen.size === 0) {
    return { pages: [], error: 'No valid pages selected.' };
  }
  return { pages: Array.from(seen).sort((a, b) => a - b) };
}

export const SplitPdfTool: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [rangeText, setRangeText] = useState<string>('1');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState<string>('extracted-pages.pdf');
  const [outputSize, setOutputSize] = useState<number>(0);
  const [extractedCount, setExtractedCount] = useState<number>(0);

  const clearOutput = () => {
    if (outputUrl) URL.revokeObjectURL(outputUrl);
    setOutputUrl(null);
    setOutputSize(0);
    setExtractedCount(0);
  };

  const handleFileChange = async (selected: File | null) => {
    clearOutput();
    setError(null);
    if (!selected) {
      setFile(null);
      setPageCount(0);
      return;
    }
    if (selected.type !== 'application/pdf' && !selected.name.toLowerCase().endsWith('.pdf')) {
      setError('Please select a valid PDF (.pdf) document.');
      return;
    }
    if (selected.size > 50 * 1024 * 1024) {
      setError('Maximum file size is 50 MB for browser-side splitting.');
      return;
    }

    try {
      const buffer = await selected.arrayBuffer();
      const doc = await PDFDocument.load(buffer, { ignoreEncryption: false });
      const count = doc.getPageCount();
      setFile(selected);
      setPageCount(count);
      setRangeText(count > 1 ? `1-${Math.min(2, count)}` : '1');
      const base = selected.name.replace(/\.pdf$/i, '');
      setOutputName(`${base}-split.pdf`);
    } catch {
      setError(
        'Could not read this PDF. It may be password-protected, encrypted, or corrupted.'
      );
      setFile(null);
      setPageCount(0);
    }
  };

  const handleExtract = async () => {
    if (!file || pageCount < 1) return;
    setError(null);
    clearOutput();

    const parsed = parsePageRanges(rangeText, pageCount);
    if (parsed.error) {
      setError(parsed.error);
      return;
    }

    setIsProcessing(true);
    try {
      const srcBytes = await file.arrayBuffer();
      const srcDoc = await PDFDocument.load(srcBytes);
      const outDoc = await PDFDocument.create();
      const copied = await outDoc.copyPages(srcDoc, parsed.pages);
      for (const page of copied) {
        outDoc.addPage(page);
      }
      const outBytes = await outDoc.save();
      const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      setOutputUrl(url);
      setOutputSize(blob.size);
      setExtractedCount(parsed.pages.length);
    } catch {
      setError('Failed to extract pages. Please try another PDF file.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    clearOutput();
    setFile(null);
    setPageCount(0);
    setRangeText('1');
    setError(null);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 p-6 sm:p-8 text-center">
        <input
          id="split-pdf-input"
          type="file"
          accept=".pdf,application/pdf"
          className="sr-only"
          onChange={(e) => handleFileChange(e.target.files?.[0] || null)}
        />
        <label
          htmlFor="split-pdf-input"
          className="cursor-pointer flex flex-col items-center gap-3"
        >
          <span className="w-12 h-12 rounded-2xl bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <Upload className="w-6 h-6" aria-hidden="true" />
          </span>
          <div>
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {file ? file.name : 'Choose a PDF file to split or extract pages'}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {file
                ? `${formatBytes(file.size)} · ${pageCount} total page${pageCount === 1 ? '' : 's'}`
                : 'Max 50 MB · Processed locally in your browser'}
            </div>
          </div>
        </label>
      </div>

      {file && (
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end gap-4">
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="page-range-input"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Pages to Extract (1 – {pageCount})
              </label>
              <input
                id="page-range-input"
                type="text"
                value={rangeText}
                onChange={(e) => setRangeText(e.target.value)}
                placeholder="e.g. 1-3, 5, 7-9"
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-600 font-mono"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setRangeText('1')}
                className="px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                First Page
              </button>
              <button
                type="button"
                onClick={() => setRangeText(String(pageCount))}
                className="px-3 py-2.5 rounded-xl text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Last Page
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={isProcessing}
            onClick={handleExtract}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Scissors className="w-4 h-4" aria-hidden="true" />
            <span>{isProcessing ? 'Splitting PDF…' : 'Extract Selected Pages'}</span>
          </button>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 p-4 text-xs text-rose-700 dark:text-rose-300"
        >
          {error}
        </div>
      )}

      {outputUrl && (
        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-sm font-bold text-emerald-900 dark:text-emerald-200">
              Split PDF Ready ({extractedCount} page{extractedCount === 1 ? '' : 's'})
            </div>
            <div className="text-xs text-emerald-800/80 dark:text-emerald-300/80 font-mono">
              {outputName} · {formatBytes(outputSize)}
            </div>
          </div>
          <a
            href={outputUrl}
            download={outputName}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 transition-colors shrink-0"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Download PDF</span>
          </a>
        </div>
      )}
    </div>
  );
};

export default SplitPdfTool;
