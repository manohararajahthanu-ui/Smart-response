// Direct chat: citizens, volunteers, responders, coordinators and admins can message each other
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { Alert, Card, Empty, PageTitle, btnGhost, btnPrimary, input } from '../../components/ui';

const ROLE_TONE = { admin: 'bg-slate-800 text-white', coordinator: 'bg-indigo-100 text-indigo-700', responder: 'bg-blue-100 text-blue-700', volunteer: 'bg-green-100 text-green-700', citizen: 'bg-slate-100 text-slate-600' };
const Role = ({ role }) => <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${ROLE_TONE[role] || ROLE_TONE.citizen}`}>{role}</span>;
const Avatar = ({ name }) => <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">{(name || '?').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()}</span>;
const hm = (d) => new Date(d).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
const stamp = (d) => { const t = new Date(d); return t.toDateString() === new Date().toDateString() ? hm(d) : t.toLocaleDateString([], { month: 'short', day: 'numeric' }); };

function NewChat({ onPick, onClose }) {
  const [q, setQ] = useState('');
  const [role, setRole] = useState('');
  const [list, setList] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => {
    const t = setTimeout(() => api.get('/messages/contacts', { params: { q, role } }).then((r) => setList(r.data.contacts)).catch((e) => setErr(errMsg(e))), 200);
    return () => clearTimeout(t);
  }, [q, role]);
  return (
    <Card className="mb-3">
      <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Start a new chat</h2><button onClick={onClose} className="text-sm text-slate-500">Close</button></div>
      <Alert>{err}</Alert>
      <div className="mb-3 grid gap-2 sm:grid-cols-2">
        <input className={input} placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
        <select className={input} value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="">Everyone</option><option value="responder">Responders</option><option value="volunteer">Volunteers</option>
          <option value="coordinator">Coordinators</option><option value="admin">Admins</option>
        </select>
      </div>
      <div className="max-h-64 space-y-1 overflow-y-auto">
        {list.length === 0 ? <Empty>No one found.</Empty> : list.map((c) => (
          <button key={c.id} onClick={() => onPick(c.id)} className="flex w-full items-center gap-3 rounded-xl p-2 text-left hover:bg-slate-50">
            <Avatar name={c.name} /><span className="min-w-0 flex-1 truncate text-sm font-medium">{c.name}</span><Role role={c.role} />
          </button>
        ))}
      </div>
    </Card>
  );
}

function Thread({ userId }) {
  const navigate = useNavigate();
  const [who, setWho] = useState(null);
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const listRef = useRef(null);
  const stick = useRef(true);

  const load = useCallback(() => api.get(`/messages/thread/${userId}`).then((r) => { setWho(r.data.with); setMsgs(r.data.messages); }).catch((e) => setErr(errMsg(e))), [userId]);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 4000); return () => clearInterval(t); }, [load]);
  useEffect(() => { const el = listRef.current; if (el && stick.current) el.scrollTop = el.scrollHeight; }, [msgs]);

  const onScroll = () => { const el = listRef.current; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80; };
  const send = async (e) => {
    e.preventDefault();
    const t = text.trim();
    if (!t || busy) return;
    setBusy(true); setErr('');
    try {
      const r = await api.post(`/messages/thread/${userId}`, { text: t });
      setText(''); stick.current = true; setMsgs((m) => [...m, r.data.message]);
    } catch (e2) { setErr(errMsg(e2)); }
    finally { setBusy(false); }
  };

  return (
    <div className="flex h-[calc(100dvh-12rem)] min-h-80 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm md:h-[calc(100vh-9rem)]">
      <div className="flex items-center gap-3 border-b border-slate-200 p-3">
        <button onClick={() => navigate('/messages')} aria-label="Back to chats" className="flex h-10 w-10 items-center justify-center rounded-full text-xl hover:bg-slate-100 md:hidden">←</button>
        {who && <><Avatar name={who.name} /><div className="min-w-0"><p className="truncate font-semibold">{who.name}</p><Role role={who.role} /></div></>}
      </div>
      <div ref={listRef} onScroll={onScroll} className="flex-1 space-y-2 overflow-y-auto bg-slate-50 p-3">
        {msgs.length === 0 && who && <Empty>No messages yet. Say hello 👋</Empty>}
        {msgs.map((m) => (
          <div key={m._id} className={m.mine ? 'flex justify-end' : 'flex'}>
            <div className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm ${m.mine ? 'rounded-br-sm bg-red-600 text-white' : 'rounded-bl-sm border border-slate-200 bg-white text-slate-800'}`}>
              <p className="whitespace-pre-wrap break-words">{m.text}</p>
              <p className={`mt-0.5 text-right text-[10px] ${m.mine ? 'text-red-100' : 'text-slate-400'}`}>{hm(m.createdAt)}</p>
            </div>
          </div>
        ))}
      </div>
      {err && <div className="px-3 pt-2"><Alert>{err}</Alert></div>}
      {who && !who.canMessage ? (
        <p className="border-t border-slate-200 p-3 text-center text-sm text-slate-500">You cannot send messages to this person right now.</p>
      ) : (
        <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={1000} placeholder="Type a message" aria-label="Message"
            className="min-h-11 min-w-0 flex-1 rounded-xl border border-slate-300 px-3.5 text-base focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 md:text-sm" />
          <button disabled={busy || !text.trim()} className={btnPrimary}>Send</button>
        </form>
      )}
    </div>
  );
}

export default function Messages() {
  const { userId } = useParams();
  const navigate = useNavigate();
  const [convs, setConvs] = useState(null);
  const [showNew, setShowNew] = useState(false);
  const [err, setErr] = useState('');

  const load = useCallback(() => api.get('/messages/conversations').then((r) => setConvs(r.data.conversations)).catch((e) => setErr(errMsg(e))), []);
  useEffect(() => { load(); const t = setInterval(() => { if (!document.hidden) load(); }, 6000); return () => clearInterval(t); }, [load, userId]);

  return (
    <>
      <div className={userId ? 'hidden md:block' : ''}>
        <PageTitle title="Chat" subtitle="Message responders, volunteers, coordinators and admins" action={<button className={btnPrimary} onClick={() => setShowNew((s) => !s)}>+ New chat</button>} />
      </div>
      <Alert>{err}</Alert>
      <div className="md:flex md:gap-4">
        <div className={`${userId ? 'hidden md:block' : ''} md:w-80 md:shrink-0`}>
          {showNew && <NewChat onClose={() => setShowNew(false)} onPick={(id) => { setShowNew(false); navigate(`/messages/${id}`); }} />}
          {convs === null ? <Card><Empty>Loading...</Empty></Card> : convs.length === 0 ? (
            <Card><Empty>No chats yet. Tap “New chat” to message someone.</Empty></Card>
          ) : (
            <div className="space-y-2">
              {convs.map((c) => (
                <Link key={c.with.id} to={`/messages/${c.with.id}`} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 shadow-sm ${userId === String(c.with.id) ? 'border-red-300' : 'border-slate-200'}`}>
                  <Avatar name={c.with.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2"><p className="truncate text-sm font-semibold">{c.with.name}</p><span className="shrink-0 text-[11px] text-slate-400">{stamp(c.lastAt)}</span></div>
                    <div className="flex items-center justify-between gap-2"><p className={`truncate text-xs ${c.unread ? 'font-semibold text-slate-800' : 'text-slate-500'}`}>{c.lastFromMe ? 'You: ' : ''}{c.lastText}</p>
                      {c.unread > 0 && <span className="min-w-5 rounded-full bg-red-600 px-1.5 text-center text-[11px] font-bold leading-5 text-white">{c.unread}</span>}</div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className={`${userId ? '' : 'hidden md:block'} min-w-0 flex-1`}>
          {userId ? <Thread key={userId} userId={userId} /> : <Card><Empty>Select a chat to start messaging.</Empty></Card>}
        </div>
      </div>
    </>
  );
}
