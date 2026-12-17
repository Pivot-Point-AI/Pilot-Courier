'use client';
// Shared pieces for the Address Book, Products and Packages pages: modal shell, styled delete confirmation,
// CSV upload popup (netParcel's "Upload ..." popup), country list and province lookup.
import { useEffect, useRef, useState } from 'react';
import { Loader2, X, Download } from 'lucide-react';
import toast from 'react-hot-toast';
import { ALL_COUNTRIES } from '@/app/booking/_lib/constants';
import { fetchProvinces } from '@/app/booking/_lib/geo';

export const inp = 'w-full border border-gray-300 rounded px-2.5 py-1.5 text-sm text-gray-800 focus:outline-none focus:border-[#00529B] bg-white disabled:bg-gray-50 disabled:text-gray-500';
export const lbl = 'block text-xs text-gray-500 mb-0.5';

/** Canada and United States first, then everything else alphabetically (same list the booking page uses). */
export const COUNTRY_OPTIONS: { code: string; name: string }[] = (() => {
  const byCode = new Map(ALL_COUNTRIES.map(c => [c.code, c]));
  const first = ['CA', 'US'].map(c => byCode.get(c)).filter(Boolean) as { code: string; name: string }[];
  const rest = ALL_COUNTRIES.filter(c => c.code !== 'CA' && c.code !== 'US').sort((a, b) => a.name.localeCompare(b.name));
  return [...first, ...rest];
})();

/** Turns a stored country (2-letter code, or an old free-text name) into a code the dropdown understands. */
export function countryCode(value: unknown, fallback = 'CA'): string {
  const raw = String(value || '').trim();
  if (!raw) return fallback;
  const upper = raw.toUpperCase();
  if (COUNTRY_OPTIONS.some(c => c.code === upper)) return upper;
  const hit = COUNTRY_OPTIONS.find(c => c.name.toLowerCase() === raw.toLowerCase());
  return hit ? hit.code : fallback;
}

export const countryName = (value: unknown): string => {
  const code = countryCode(value, '');
  return COUNTRY_OPTIONS.find(c => c.code === code)?.name || String(value || '');
};

/** State / province options for a country (full names). Empty list means "use free text". */
export function useProvinces(country: string): { label: string; value: string }[] {
  const [list, setList] = useState<{ label: string; value: string }[]>([]);
  useEffect(() => {
    let live = true;
    setList([]);
    if (!country) return;
    fetchProvinces(country).then(p => { if (live) setList(p); });
    return () => { live = false; };
  }, [country]);
  return list;
}

export function ModalShell({ title, onClose, children, wide, size }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean; size?: 'xl' }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className={`bg-white rounded-lg shadow-2xl w-full ${size === 'xl' ? 'max-w-3xl' : wide ? 'max-w-lg' : 'max-w-md'} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h3 className="font-semibold text-gray-800">{title}</h3>
          <button onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** One label + control row, label on the left (netParcel's contact form layout); stacks on narrow screens. */
export function FormRow({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="grid grid-cols-1 sm:grid-cols-[120px_1fr] sm:items-center gap-x-3 gap-y-0.5">
      <span className="text-xs font-medium text-gray-800">{label}{required && <span className="text-red-600">*</span>}</span>
      {children}
    </label>
  );
}

export function ConfirmDeleteModal({ title, message, busy, onConfirm, onCancel }: {
  title: string; message: string; busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <ModalShell title={title} onClose={onCancel}>
      <div className="px-5 py-5 text-sm text-gray-600">{message}</div>
      <div className="flex flex-wrap gap-3 px-5 py-4 border-t border-gray-100 justify-end">
        <button onClick={onCancel} disabled={busy} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 hover:border-gray-400">Cancel</button>
        <button onClick={onConfirm} disabled={busy} className="px-5 py-2 text-sm font-semibold rounded text-white bg-[#c0392b] hover:bg-[#c0392b]/90 flex items-center gap-2 disabled:opacity-60">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} {title}
        </button>
      </div>
    </ModalShell>
  );
}

const csvCell = (v: string) => (/[",\r\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);

/** Builds a CSV template in the browser and downloads it. Nothing is requested from the server. */
export function downloadCsvTemplate(filename: string, headers: string[], example: string[]) {
  const csv = [headers, example].map(r => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const MAX_FILE_BYTES = 400_000;

export function ImportCsvModal({ title, noun, eraseLabel, templateName, headers, example, onUpload, onClose }: {
  title: string; noun: string; eraseLabel: string; templateName: string; headers: string[]; example: string[];
  onUpload: (csv: string, erase: boolean) => Promise<{ message: string }>; onClose: () => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [erase, setErase] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const input = useRef<HTMLInputElement>(null);

  const submit = async () => {
    setErrors([]);
    if (!file) { setErrors(['Please choose a .csv file to upload.']); return; }
    if (!/\.csv$/i.test(file.name)) { setErrors(['The file must have a .csv extension.']); return; }
    if (file.size > MAX_FILE_BYTES) { setErrors(['The file is too large. Keep it under 400 KB.']); return; }
    setBusy(true);
    try {
      const text = await file.text();
      const res = await onUpload(text, erase);
      toast.success(res.message);
      onClose();
    } catch (err: any) {
      const data = err?.response?.data;
      setErrors(Array.isArray(data?.errors) && data.errors.length ? data.errors : [data?.message || 'Upload failed. Nothing was imported.']);
    } finally { setBusy(false); }
  };

  return (
    <ModalShell title={title} onClose={onClose} wide>
      <div className="p-5 space-y-4">
        <button type="button" onClick={() => downloadCsvTemplate(templateName, headers, example)}
          className="w-full flex items-center gap-3 text-left bg-yellow-50 border border-yellow-100 rounded px-4 py-3 text-xs text-gray-700 hover:bg-yellow-100/60">
          <Download className="w-6 h-6 text-gray-800 flex-shrink-0" />
          <span>Please see this file as a template to create your {noun}. <span className="underline text-[#00529B]">Download {templateName}</span></span>
        </button>
        <div className="text-xs text-gray-700">
          <p className="font-semibold mb-1">Please follow the instructions to upload the file to create your {noun}</p>
          <ol className="list-decimal pl-5 space-y-1 text-gray-500">
            <li>Download the {templateName} file by clicking on the Download icon.</li>
            <li>Open it in a spreadsheet and make your changes (keep the header row).</li>
            <li>Save the file with .csv extension.</li>
            <li>Browse the newly created file and upload it by clicking on the Upload button.</li>
          </ol>
          <p className="mt-2 text-gray-400">Up to 500 rows per file. If any row is invalid, nothing is imported.</p>
        </div>
        <div className="border-t border-gray-100 pt-4 space-y-3">
          <div>
            <label className={lbl}>Upload file <span className="text-red-500">*</span></label>
            <input ref={input} type="file" accept=".csv,text/csv" onChange={e => { setFile(e.target.files?.[0] || null); setErrors([]); }}
              className="block w-full text-xs text-gray-600 file:mr-3 file:px-3 file:py-1.5 file:border file:border-gray-300 file:rounded file:bg-white file:text-xs" />
          </div>
          <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
            <input type="checkbox" checked={erase} onChange={e => setErase(e.target.checked)} className="accent-[#00529B]" /> {eraseLabel}
          </label>
          {erase && <p className="text-xs text-red-600">All your current {noun === 'address book' ? 'contacts' : 'products'} will be deleted and replaced by this file.</p>}
        </div>
        {errors.length > 0 && (
          <div role="alert" className="bg-red-50 border border-red-200 rounded px-3 py-2 text-xs text-red-700 space-y-0.5 max-h-40 overflow-y-auto">
            {errors.map((e, i) => <p key={i}>{e}</p>)}
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-3 px-5 py-4 border-t border-gray-100 justify-end">
        <button onClick={onClose} disabled={busy} className="px-4 py-2 text-sm border border-gray-300 rounded text-gray-500 hover:border-gray-400">Cancel</button>
        <button onClick={submit} disabled={busy} className="px-6 py-2 text-sm font-semibold rounded text-white bg-[#00529B] hover:bg-[#00529B]/90 flex items-center gap-2 disabled:opacity-60">
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null} Upload
        </button>
      </div>
    </ModalShell>
  );
}
