// Floating "Assistant" chatbot - answers questions about emergency resources, first aid and the app
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import api, { errMsg } from '../api';

const ICON = { hospital: '🏥', shelter: '🏠', fire_station: '🚒', police: '👮' };
const WELCOME = {
  from: 'bot',
  text: 'Hi! I am the Smart Response assistant. Ask me about hospitals, shelters, first aid or emergency numbers.',
  suggestions: ['Nearest hospital', 'Shelters', 'Emergency numbers', 'First aid: CPR', 'How do I report?'],
};

export default function ChatWidget() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState([WELCOME]);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [coords, setCoords] = useState(null);
  const [locMsg, setLocMsg] = useState('');
  const endRef = useRef(null);

  useEffect(() => { endRef.current?.scrollIntoView({ block: 'end' }); }, [msgs, open, busy]);
  useEffect(() => { document.body.style.overflow = open && window.innerWidth < 768 ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [open]);

  const getLocation = () => new Promise((resolve) => {
    if (coords) return resolve(coords);
    if (!navigator.geolocation) { setLocMsg('Location is not available in this browser.'); return resolve(null); }
    navigator.geolocation.getCurrentPosition(
      (p) => { const c = { lat: p.coords.latitude, lng: p.coords.longitude }; setCoords(c); setLocMsg('Using your location'); resolve(c); },
      () => { setLocMsg('Location blocked. Allow it in your browser, or ask without it.'); resolve(null); },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  });

  const send = async (raw) => {
    const message = (raw ?? text).trim();
    if (!message || busy) return;
    setText(''); setBusy(true);
    setMsgs((m) => [...m, { from: 'me', text: message }]);
    try {
      const c = /near|closest|around me/i.test(message) ? await getLocation() : coords;
      const r = await api.post('/chatbot', { message, ...(c ? c : {}) });
      setMsgs((m) => [...m, { from: 'bot', ...r.data }]);
    } catch (e) {
      setMsgs((m) => [...m, { from: 'bot', text: `Sorry, I could not answer: ${errMsg(e)}` }]);
    } finally { setBusy(false); }
  };

  const hideOnMobile = pathname.startsWith('/messages');

  return (
    <>
      {!open && (
        <button onClick={() => setOpen(true)} aria-label="Open assistant"
          className={`fixed bottom-24 right-4 z-40 h-14 w-14 items-center justify-center rounded-full bg-slate-900 text-2xl text-white shadow-xl md:bottom-6 md:right-6 md:flex ${hideOnMobile ? 'hidden' : 'flex'}`}>
          🤖
        </button>
      )}
      {open && (
        <div role="dialog" aria-label="Assistant"
          className="fixed inset-0 z-[60] flex h-[100dvh] flex-col bg-white md:inset-auto md:bottom-6 md:right-6 md:h-[34rem] md:max-h-[85vh] md:w-96 md:rounded-2xl md:border md:border-slate-200 md:shadow-2xl">
          <div className="flex items-center justify-between rounded-t-2xl bg-slate-900 px-4 py-3 pt-[max(0.75rem,env(safe-area-inset-top))] text-white">
            <div className="flex items-center gap-2"><span className="text-xl">🤖</span><div><p className="text-sm font-semibold leading-tight">Smart Response Assistant</p><p className="text-[11px] text-slate-300">Resources, first aid &amp; help</p></div></div>
            <button onClick={() => setOpen(false)} aria-label="Close assistant" className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-white/10">✕</button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3">
            {msgs.map((m, i) => (
              <div key={i} className={m.from === 'me' ? 'flex justify-end' : ''}>
                <div className={`max-w-[88%] min-w-0 ${m.from === 'me' ? 'rounded-2xl rounded-br-sm bg-red-600 px-3.5 py-2 text-sm text-white' : ''}`}>
                  {m.from === 'me' ? m.text : (
                    <>
                      <div className="whitespace-pre-line break-words rounded-2xl rounded-bl-sm border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800">{m.text || m.reply}</div>
                      {m.resources?.map((r) => (
                        <div key={r.id} className="mt-2 rounded-xl border border-slate-200 bg-white p-3 text-sm">
                          <p className="font-semibold">{ICON[r.type] || '📍'} {r.name}{r.distanceKm !== undefined && <span className="ml-1 text-xs font-normal text-slate-500">· {r.distanceKm} km</span>}</p>
                          {r.address && <p className="text-xs text-slate-500">{r.address}</p>}
                          <div className="mt-2 flex flex-wrap gap-2">
                            {r.phone && <a href={`tel:${r.phone}`} className="rounded-lg bg-green-600 px-3 py-1.5 text-xs font-semibold text-white">📞 Call</a>}
                            {r.lat != null && <a href={`https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lng}`} target="_blank" rel="noreferrer" className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700">🧭 Directions</a>}
                          </div>
                        </div>
                      ))}
                      {i === msgs.length - 1 && m.suggestions?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {m.suggestions.map((s) => <button key={s} onClick={() => send(s)} className="rounded-full border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">{s}</button>)}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}
            {busy && <div className="text-sm text-slate-400">Typing...</div>}
            <div ref={endRef} />
          </div>

          <div className="border-t border-slate-200 bg-white p-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
            <div className="mb-2 flex items-center gap-2 px-1">
              <button type="button" onClick={getLocation} className={`rounded-full border px-3 py-1 text-xs font-medium ${coords ? 'border-green-300 bg-green-50 text-green-700' : 'border-slate-300 text-slate-600'}`}>📍 {coords ? 'Location on' : 'Use my location'}</button>
              {locMsg && <span className="truncate text-xs text-slate-500">{locMsg}</span>}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2">
              <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Ask about hospitals, first aid..." aria-label="Message"
                className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 text-base focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 md:text-sm" />
              <button disabled={busy || !text.trim()} className="min-h-11 rounded-xl bg-red-600 px-4 text-sm font-semibold text-white disabled:opacity-50">Send</button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
