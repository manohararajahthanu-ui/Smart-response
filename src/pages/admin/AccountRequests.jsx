// MODULE 1 (extra) - Staff review of account reactivation requests
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { Alert, Card, Empty, PageTitle, btnDanger, btnPrimary, fmtDate, input } from '../../components/ui';

const tone = { pending: 'bg-amber-100 text-amber-800', approved: 'bg-green-100 text-green-800', rejected: 'bg-slate-200 text-slate-700' };

export default function AccountRequests() {
  const [status, setStatus] = useState('pending');
  const [list, setList] = useState([]);
  const [notes, setNotes] = useState({});
  const [msg, setMsg] = useState({ type: 'error', text: '' });
  const [loading, setLoading] = useState(true);

  const load = () => api.get('/reactivations', { params: { status } })
    .then((r) => setList(r.data.requests))
    .catch((e) => setMsg({ type: 'error', text: errMsg(e) }))
    .finally(() => setLoading(false));
  useEffect(() => { setLoading(true); load(); }, [status]);

  const act = async (id, decision) => {
    try {
      await api.patch(`/reactivations/${id}/${decision}`, { note: notes[id] || '' });
      setMsg({ type: 'ok', text: decision === 'approve' ? 'Account reactivated' : 'Request rejected' });
      load();
    } catch (e) { setMsg({ type: 'error', text: errMsg(e) }); }
  };

  return (
    <>
      <PageTitle title="Account Requests" subtitle="Users who deactivated their account and asked to come back" />
      <Alert type={msg.type}>{msg.text}</Alert>
      <select className={`${input} mb-4 max-w-xs`} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="pending">Pending</option><option value="approved">Approved</option>
        <option value="rejected">Rejected</option><option value="all">All</option>
      </select>
      {loading ? <Card><Empty>Loading...</Empty></Card> : list.length === 0 ? <Card><Empty>No {status === 'all' ? '' : status} requests.</Empty></Card> : (
        <div className="grid gap-3">
          {list.map((r) => (
            <Card key={r._id}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold">{r.user.name} <span className="text-xs font-normal capitalize text-slate-400">· {r.user.role}</span></p>
                  <p className="break-all text-sm text-slate-600">{r.user.email}{r.user.phone ? ` · ${r.user.phone}` : ''}</p>
                  <p className="text-xs text-slate-400">Requested {fmtDate(r.createdAt)}{r.user.deactivatedAt ? ` · deactivated ${fmtDate(r.user.deactivatedAt)}` : ''}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tone[r.status]}`}>{r.status}</span>
              </div>
              {r.message && <p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">“{r.message}”</p>}
              {r.status === 'pending' ? (
                <div className="mt-3 space-y-3">
                  <input className={input} placeholder="Note to the user (required when rejecting)" value={notes[r._id] || ''} onChange={(e) => setNotes({ ...notes, [r._id]: e.target.value })} />
                  <div className="flex gap-2">
                    <button className={btnPrimary} onClick={() => act(r._id, 'approve')}>Approve &amp; reactivate</button>
                    <button className={btnDanger} onClick={() => act(r._id, 'reject')}>Reject</button>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-xs text-slate-400">Reviewed by {r.reviewedByName || 'staff'}{r.reviewedAt ? ` · ${fmtDate(r.reviewedAt)}` : ''}{r.reviewNote ? ` · "${r.reviewNote}"` : ''}</p>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
