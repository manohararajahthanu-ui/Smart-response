// MODULE 2 - Emergency report form (type, severity, map location, photo)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import { Alert, Card, PageTitle, btnGhost, btnPrimary, input, label } from '../../components/ui';
import { TYPE_ICON } from '../../components/StatusBadge';

const TYPES = ['accident', 'fire', 'flood', 'medical', 'other'];
const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const OK_TYPES = /^image\/(jpeg|png|webp)$/;

// Phone photos are often 4-10 MB. Resize to max 1600px JPEG so uploads are fast and under the 5 MB limit.
async function shrinkImage(file, maxSide = 1600, quality = 0.82) {
  try {
    const bmp = await createImageBitmap(file);
    const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    canvas.getContext('2d').drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) => canvas.toBlob(res, 'image/jpeg', quality));
    if (!blob || (OK_TYPES.test(file.type) && blob.size >= file.size)) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch { return file; }
}

export default function ReportForm() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ type: 'accident', severity: 'medium', description: '', address: '' });
  const [pos, setPos] = useState(null);
  const [acc, setAcc] = useState(null); // GPS accuracy in metres (null = pinned by hand)
  const [locBusy, setLocBusy] = useState(false);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState('');
  const [fileKey, setFileKey] = useState(0);

  useEffect(() => {
    if (!photo) return setPreview('');
    const url = URL.createObjectURL(photo);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [photo]);

  const pickPhoto = async (e) => {
    const f = e.target.files[0];
    setError('');
    if (!f) return setPhoto(null);
    const out = await shrinkImage(f);
    if (!OK_TYPES.test(out.type)) { setFileKey((k) => k + 1); return setError('This photo format is not supported. Please choose a JPG, PNG or WEBP image.'); }
    if (out.size > 5 * 1024 * 1024) { setFileKey((k) => k + 1); return setError('This photo is larger than 5 MB. Please choose a smaller one.'); }
    setPhoto(out);
  };
  const removePhoto = () => { setPhoto(null); setFileKey((k) => k + 1); };
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const useGps = () => {
    setError('');
    if (!navigator.geolocation) return setError('Location is not supported by this browser. Tap the map to pin the spot.');
    if (!window.isSecureContext) return setError('Phones block location on plain http:// addresses. Open the https:// link (npm run dev:phone) or tap the map to pin the spot.');
    setLocBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setPos({ lat: p.coords.latitude, lng: p.coords.longitude }); setAcc(Math.round(p.coords.accuracy)); setLocBusy(false); },
      (err) => {
        setLocBusy(false);
        setError(err.code === 1 ? 'Location permission is blocked. Allow it in your browser settings, or tap the map to pin the spot.'
          : err.code === 3 ? 'Finding your location took too long. Move near a window or tap the map to pin the spot.'
          : 'Could not get your location. Tap the map to pin the spot.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };
  const pinByHand = (lat, lng) => { setPos({ lat, lng }); setAcc(null); };

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (!pos) return setError('Please pin the emergency location on the map or use GPS');
    const data = new FormData();
    Object.entries({ ...form, lat: pos.lat, lng: pos.lng }).forEach(([k, v]) => data.append(k, v));
    if (photo) data.append('photo', photo);
    setBusy(true);
    try {
      const r = await api.post('/reports', data);
      navigate(`/reports/${r.data.report._id}`);
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  };

  return (
    <>
      <PageTitle title="Report an emergency" subtitle="Give as much detail as you can - help is coordinated as soon as you submit" />
      <form onSubmit={submit} className="grid gap-4 pb-16 md:grid-cols-2 md:pb-0">
        <Card>
          <Alert>{error}</Alert>
          <label className={label}>Type of emergency</label>
          <div className="mb-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
            {TYPES.map((t) => (
              <button type="button" key={t} onClick={() => setForm({ ...form, type: t })}
                className={`flex min-h-12 min-w-0 flex-col items-center justify-center rounded-xl border px-1 py-2 text-xs font-medium capitalize ${form.type === t ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-300'}`}>
                <span className="text-lg leading-5">{TYPE_ICON[t]}</span>{t}
              </button>
            ))}
          </div>
          <label className={label}>Severity</label>
          <select className={`${input} mb-4`} value={form.severity} onChange={(e) => setForm({ ...form, severity: e.target.value })}>
            {SEVERITIES.map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
          </select>
          <label className={label}>What is happening?</label>
          <textarea className={`${input} mb-4`} rows={4} maxLength={1000} required value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Describe the situation, number of people involved, any dangers..." />
          <label className={label}>Nearby landmark / address (optional)</label>
          <input className={`${input} mb-4`} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <label className={label}>Photo (optional, max 5 MB)</label>
          <input type="file" key={fileKey} accept="image/jpeg,image/png,image/webp" className="mb-3 block w-full max-w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-medium" onChange={pickPhoto} />
          {photo && preview && (
            <div className="mb-5 flex items-center gap-3 rounded-xl border border-slate-200 p-2">
              <img src={preview} alt="Selected photo preview" className="h-16 w-16 rounded-lg object-cover" />
              <span className="min-w-0 flex-1 truncate text-sm text-slate-600">{photo.name} · {(photo.size / 1024).toFixed(0)} KB</span>
              <button type="button" onClick={removePhoto} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100">Remove</button>
            </div>
          )}
          {!(photo && preview) && <div className="mb-2" />}
          <div className="fixed inset-x-0 bottom-16 z-30 border-t bg-white/95 p-3 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
            <button className={`${btnPrimary} w-full py-3.5 text-base`} disabled={busy}>{busy ? 'Submitting...' : '🚨 Submit report'}</button>
          </div>
        </Card>
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Location</h2>
            <button type="button" className={btnGhost} onClick={useGps} disabled={locBusy}>{locBusy ? 'Finding...' : '📍 Use my location'}</button>
          </div>
          <p className="mb-2 text-xs text-slate-500">{pos ? `Pinned: ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}` : 'Tap the map to pin the exact spot.'}{acc != null && ` · accuracy ±${acc >= 1000 ? (acc / 1000).toFixed(1) + ' km' : acc + ' m'}`}</p>
          {acc != null && acc > 500 && (
            <p className="mb-2 rounded-lg bg-amber-50 p-2 text-xs text-amber-800">⚠️ This location is only approximate (laptops use Wi-Fi/internet, not GPS, so it can be kilometres off). Tap the map on the exact spot to correct it.</p>
          )}
          <MapView picked={pos} accuracy={acc} onPick={pinByHand} height="min(60vh, 380px)" />
        </Card>
      </form>
    </>
  );
}