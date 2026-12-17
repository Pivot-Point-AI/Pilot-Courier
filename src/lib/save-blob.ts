/** Hand a downloaded blob to the browser as a file save (never opened inline). */
export function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const EXT: Record<string, string> = { 'application/pdf': 'pdf', 'image/png': 'png', 'image/jpeg': 'jpg' };

/** File name for a ticket document: the display name plus the extension of its real type. */
export function attachmentFilename(a: { displayName?: string; mimeType?: string }) {
  return `${(a.displayName || 'document').replace(/[\\/:*?"<>|]/g, '_')}.${EXT[a.mimeType || ''] || 'bin'}`;
}

export const formatBytes = (n: number) => (n >= 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
