import React, { useState } from 'react';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { Download, Plus, Trash2 } from 'lucide-react';
import { useCountry } from '../context/CountryContext';
import { UNIQUE_CURRENCIES } from '../data/globalCountries';
import { formatMoney } from '../lib/currencyEngine';

interface LineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

function sanitizePdfText(text: string): string {
  // Standard Helvetica WinAnsi supports ASCII & basic Latin-1; replace unsupported chars safely
  return text.replace(/[^\x20-\x7E\xA0-\xFF]/g, ' ').trim();
}

export const InvoiceGeneratorTool: React.FC = () => {
  const { globalCountry } = useCountry();
  const [businessName, setBusinessName] = useState('Acme Studio LLC');
  const [businessEmail, setBusinessEmail] = useState('billing@example.com');
  const [clientName, setClientName] = useState('Client Company Ltd.');
  const [clientEmail, setClientEmail] = useState('accounts@client.example');
  const [invoiceNumber, setInvoiceNumber] = useState('INV-2026-001');
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 14);
    return d.toISOString().slice(0, 10);
  });
  const [currency, setCurrency] = useState(globalCountry.currencyCode || 'USD');
  const [taxPercent, setTaxPercent] = useState(0);
  const [notes, setNotes] = useState('Thank you for your business. Please remit payment by the due date.');
  const [items, setItems] = useState<LineItem[]>([
    { id: '1', description: 'Web Design & Development Service', quantity: 1, unitPrice: 450 },
  ]);
  const [isGenerating, setIsGenerating] = useState(false);

  const subtotal = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0),
    0
  );
  const taxAmount = (subtotal * (Number(taxPercent) || 0)) / 100;
  const total = subtotal + taxAmount;

  const addItem = () => {
    setItems((prev) => [
      ...prev,
      { id: `${Date.now()}`, description: 'New Service Item', quantity: 1, unitPrice: 100 },
    ]);
  };

  const removeItem = (id: string) => {
    setItems((prev) => (prev.length > 1 ? prev.filter((i) => i.id !== id) : prev));
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const generatePdf = async () => {
    setIsGenerating(true);
    try {
      const pdfDoc = await PDFDocument.create();
      const page = pdfDoc.addPage([595.28, 841.89]); // A4
      const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
      const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

      const dark = rgb(0.08, 0.11, 0.18);
      const muted = rgb(0.38, 0.43, 0.5);
      const accent = rgb(0.24, 0.34, 0.85);
      const border = rgb(0.86, 0.88, 0.92);

      let y = 785;
      page.drawText('INVOICE', { x: 48, y, size: 26, font: bold, color: accent });
      page.drawText(sanitizePdfText(`#${invoiceNumber}`), {
        x: 420,
        y: y + 4,
        size: 12,
        font: bold,
        color: dark,
      });

      y -= 28;
      page.drawText(sanitizePdfText(businessName || 'Your Business'), {
        x: 48,
        y,
        size: 11,
        font: bold,
        color: dark,
      });
      page.drawText(`Issue Date: ${issueDate}`, { x: 420, y, size: 9.5, font, color: muted });

      y -= 15;
      page.drawText(sanitizePdfText(businessEmail), { x: 48, y, size: 9.5, font, color: muted });
      page.drawText(`Due Date: ${dueDate}`, { x: 420, y, size: 9.5, font, color: muted });

      y -= 32;
      page.drawLine({ start: { x: 48, y }, end: { x: 547, y }, thickness: 1, color: border });

      y -= 24;
      page.drawText('BILL TO', { x: 48, y, size: 9, font: bold, color: muted });
      y -= 15;
      page.drawText(sanitizePdfText(clientName || 'Client'), {
        x: 48,
        y,
        size: 11,
        font: bold,
        color: dark,
      });
      y -= 14;
      page.drawText(sanitizePdfText(clientEmail), { x: 48, y, size: 9.5, font, color: muted });

      y -= 34;
      page.drawRectangle({
        x: 48,
        y: y - 6,
        width: 499,
        height: 24,
        color: rgb(0.95, 0.96, 0.98),
      });
      page.drawText('Description', { x: 58, y: y + 2, size: 9.5, font: bold, color: dark });
      page.drawText('Qty', { x: 350, y: y + 2, size: 9.5, font: bold, color: dark });
      page.drawText('Rate', { x: 405, y: y + 2, size: 9.5, font: bold, color: dark });
      page.drawText('Amount', { x: 478, y: y + 2, size: 9.5, font: bold, color: dark });

      y -= 26;
      for (const item of items) {
        if (y < 140) break;
        const lineTotal = (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);
        page.drawText(sanitizePdfText(item.description).slice(0, 52), {
          x: 58,
          y,
          size: 9.5,
          font,
          color: dark,
        });
        page.drawText(String(item.quantity), { x: 350, y, size: 9.5, font, color: dark });
        page.drawText(`${currency} ${Number(item.unitPrice).toFixed(2)}`, {
          x: 405,
          y,
          size: 9.5,
          font,
          color: dark,
        });
        page.drawText(`${currency} ${lineTotal.toFixed(2)}`, {
          x: 478,
          y,
          size: 9.5,
          font: bold,
          color: dark,
        });
        y -= 22;
        page.drawLine({
          start: { x: 48, y: y + 8 },
          end: { x: 547, y: y + 8 },
          thickness: 0.5,
          color: border,
        });
      }

      y -= 18;
      page.drawText('Subtotal:', { x: 385, y, size: 10, font, color: muted });
      page.drawText(`${currency} ${subtotal.toFixed(2)}`, { x: 468, y, size: 10, font, color: dark });

      if (taxPercent > 0) {
        y -= 18;
        page.drawText(`Tax / VAT (${taxPercent}%):`, { x: 385, y, size: 10, font, color: muted });
        page.drawText(`${currency} ${taxAmount.toFixed(2)}`, {
          x: 468,
          y,
          size: 10,
          font,
          color: dark,
        });
      }

      y -= 24;
      page.drawLine({ start: { x: 380, y: y + 12 }, end: { x: 547, y: y + 12 }, thickness: 1, color: dark });
      page.drawText('TOTAL DUE:', { x: 385, y: y - 4, size: 11, font: bold, color: accent });
      page.drawText(`${currency} ${total.toFixed(2)}`, {
        x: 468,
        y: y - 4,
        size: 11,
        font: bold,
        color: accent,
      });

      if (notes.trim()) {
        page.drawText('Notes:', { x: 48, y: 110, size: 9, font: bold, color: muted });
        page.drawText(sanitizePdfText(notes).slice(0, 110), {
          x: 48,
          y: 94,
          size: 9,
          font,
          color: muted,
        });
      }

      page.drawText('Generated locally in your browser with PlayBeat Digital — zero data uploaded.', {
        x: 48,
        y: 42,
        size: 8,
        font,
        color: rgb(0.55, 0.59, 0.65),
      });

      const pdfBytes = await pdfDoc.save();
      const blob = new Blob([new Uint8Array(pdfBytes)], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invoiceNumber.replace(/[^a-zA-Z0-9_-]/g, '_') || 'invoice'}.pdf`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">From (Your Details)</div>
          <input
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            placeholder="Business or freelancer name"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
          <input
            type="email"
            value={businessEmail}
            onChange={(e) => setBusinessEmail(e.target.value)}
            placeholder="Billing email"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 p-4 space-y-3">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Bill To (Client)</div>
          <input
            type="text"
            value={clientName}
            onChange={(e) => setClientName(e.target.value)}
            placeholder="Client company or name"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
          <input
            type="email"
            value={clientEmail}
            onChange={(e) => setClientEmail(e.target.value)}
            placeholder="Client email"
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Invoice #</span>
          <input
            type="text"
            value={invoiceNumber}
            onChange={(e) => setInvoiceNumber(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-mono"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Currency</span>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          >
            {UNIQUE_CURRENCIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.code} ({c.symbol})
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Issue Date</span>
          <input
            type="date"
            value={issueDate}
            onChange={(e) => setIssueDate(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-slate-600 dark:text-slate-300">
          <span>Due Date</span>
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
          />
        </label>
      </div>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold text-slate-900 dark:text-slate-100">Line Items</div>
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Item</span>
          </button>
        </div>

        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="grid grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={item.description}
                onChange={(e) => updateItem(item.id, 'description', e.target.value)}
                aria-label="Item description"
                className="col-span-12 sm:col-span-6 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
              <input
                type="number"
                min="0"
                step="1"
                value={item.quantity}
                onChange={(e) => updateItem(item.id, 'quantity', Number(e.target.value))}
                aria-label="Quantity"
                className="col-span-4 sm:col-span-2 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums"
              />
              <input
                type="number"
                min="0"
                step="0.01"
                value={item.unitPrice}
                onChange={(e) => updateItem(item.id, 'unitPrice', Number(e.target.value))}
                aria-label="Unit price"
                className="col-span-6 sm:col-span-3 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums"
              />
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                disabled={items.length === 1}
                aria-label="Remove item"
                className="col-span-2 sm:col-span-1 flex items-center justify-center p-2 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-30 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end pt-2 border-t border-slate-200 dark:border-slate-800">
        <div className="md:col-span-7 space-y-2">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Payment Notes / Terms
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="mt-1 w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
            />
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Tax / VAT (%)</span>
            <input
              type="number"
              min="0"
              max="100"
              step="0.5"
              value={taxPercent}
              onChange={(e) => setTaxPercent(Number(e.target.value))}
              className="w-20 px-2.5 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 tabular-nums"
            />
          </label>
        </div>

        <div className="md:col-span-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-4 space-y-2 text-sm">
          <div className="flex justify-between text-slate-600 dark:text-slate-300">
            <span>Subtotal</span>
            <span className="tabular-nums font-medium">{formatMoney(subtotal, currency)}</span>
          </div>
          {taxPercent > 0 && (
            <div className="flex justify-between text-slate-600 dark:text-slate-300">
              <span>Tax ({taxPercent}%)</span>
              <span className="tabular-nums font-medium">{formatMoney(taxAmount, currency)}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-2 border-t border-slate-200 dark:border-slate-700">
            <span>Total Due</span>
            <span className="tabular-nums text-indigo-600 dark:text-indigo-400">
              {formatMoney(total, currency)}
            </span>
          </div>
          <button
            type="button"
            disabled={isGenerating}
            onClick={generatePdf}
            className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>{isGenerating ? 'Building PDF…' : 'Download Invoice PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceGeneratorTool;
