'use client';
// Shared pieces for the saved-item pages: delete confirmation, CSV upload popup, country list and province lookup.
import { useEffect, useRef, useState } from 'react';
import { Download, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { ALL_COUNTRIES } from '@/app/booking/_lib/constants';
import { fetchProvinces } from '@/app/booking/_lib/geo';
import { Alert, Button, Checkbox, Modal } from '../_ui/kit';

export const fileInput =
  'block w-full text-sm text-slate-700 rounded-lg border border-slate-300 bg-white cursor-pointer focus:outline-none focus:border-[#00529B] focus:ring-[3px] focus:ring-[#00529B]/15 ' +
  'file:mr-3 file:h-10 file:px-4 file:border-0 file:border-r file:border-slate-300 file:bg-slate-50 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-100';

/** Canada and United States first, then everything else alphabetically (same list the booking page uses). */
export const COUNTRY_OPTIONS: { code: string; name: string }[] = (() => {
  const byCode = new Map(ALL_COUNTRIES.map(c => [c.code, c]));
  const first = ['CA', 'US'].map(c => byCode.get(c)).filter(Boolean) as { code: string; name: string }[];
  const rest = ALL_COUNTRIES.filter(c => c.code !== 'CA' && c.code !== 'US').sort((a, b) => a.name.localeCompare(b.name));
  return [...first, ...rest];
})();

/** The same list, in the shape the searchable dropdown takes. */
export const COUNTRY_CHOICES = COUNTRY_OPTIONS.map(c => ({ value: c.code, label: c.name }));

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

export function ConfirmDeleteModal({ title, message, busy, onConfirm, onCancel }: {
  title: string; message: string; busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal title={title} size="sm" busy={busy} onClose={onCancel} footer={<>
      <Button onClick={onCancel} disabled={busy}>Cancel</Button>
      <Button variant="danger" onClick={onConfirm} busy={busy}>{title}</Button>
    </>}>
      <p className="text-sm text-slate-700">{message}</p>
    </Modal>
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
    <Modal title={title} busy={busy} onClose={onClose} onSubmit={submit} footer={<>
      <Button onClick={onClose} disabled={busy}>Cancel</Button>
      <Button type="submit" variant="primary" icon={Upload} busy={busy}>Upload file</Button>
    </>}>
      <ol className="space-y-6">
        <li>
          <p className="text-sm font-semibold text-slate-900">1. Download the template</p>
          <p className="mt-1 text-sm text-slate-600">Open it in a spreadsheet, keep the header row, and add one line per entry.</p>
          <Button className="mt-3" icon={Download} onClick={() => downloadCsvTemplate(templateName, headers, example)}>{templateName}</Button>
        </li>
        <li>
          <p className="text-sm font-semibold text-slate-900">2. Upload your {noun}</p>
          <p className="mt-1 text-sm text-slate-600">Save the file as .csv, up to 500 rows. If any row is invalid, nothing is imported.</p>
          <input ref={input} type="file" accept=".csv,text/csv" aria-label="CSV file" onChange={e => { setFile(e.target.files?.[0] || null); setErrors([]); }} className={`${fileInput} mt-3`} />
          <div className="mt-4"><Checkbox label={eraseLabel} checked={erase} onChange={e => setErase(e.target.checked)} /></div>
          {erase && <p className="mt-1 text-sm text-red-700">All your current {noun === 'address book' ? 'contacts' : 'products'} will be deleted and replaced by this file.</p>}
        </li>
      </ol>
      {errors.length > 0 && (
        <Alert className="mt-5 max-h-40 overflow-y-auto space-y-1">{errors.map((e, i) => <p key={i}>{e}</p>)}</Alert>
      )}
    </Modal>
  );
}
