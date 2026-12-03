import { useState } from 'react';
import { assetUrl } from '../api';

// Shows an uploaded photo (tap to open full size). Explains the problem if it cannot load.
export default function PhotoView({ src, alt = 'Photo' }) {
  const [failed, setFailed] = useState(false);
  if (!src) return null;
  const url = assetUrl(src);
  if (failed) {
    return <p className="mt-3 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">A photo was attached but could not be loaded. Make sure the backend is running and the file exists in backend/uploads.</p>;
  }
  return (
    <a href={url} target="_blank" rel="noreferrer" className="mt-3 block">
      <img src={url} alt={alt} loading="lazy" onError={() => setFailed(true)} className="max-h-72 w-full rounded-xl border border-slate-200 object-cover" />
      <span className="mt-1 block text-xs text-slate-400">Tap photo to open full size</span>
    </a>
  );
}
