// Staff account management: search users, activate / deactivate, delete (admin)
import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import api, { errMsg } from '../../api';
import PasswordInput from '../../components/PasswordInput';
import { Alert, Card, Empty, PageTitle, btnDanger, btnGhost, btnPrimary, fmtDate, input, label } from '../../components/ui';

const ROLE_TONE = { admin: 'bg-slate-800 text-white', coordinator: 'bg-indigo-100 text-indigo-700', responder: 'bg-blue-100 text-blue-700', volunteer: 'bg-green-100 text-green-700', citizen: 'bg-slate-100 text-slate-600' };

export default function Users() {
  const { user: me } = useAuth();
  const [filters, setFilters] = useState({ q: '', role: 'all', status: 'all' });
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ type: 'error', text: '' });
  const [pending, setPending] = useState(null); // { id, action }
  const [confirmText, setConfirmText] = useState('');
  const [busy, setBusy] = useState(false);
  const [adding, setAdding] = useState(false);
  const [staff, setStaff] = useState({ name: '', email: '', phone: '', role: 'responder', password: '' });
  const [staffBusy, setStaffBusy] = useState(false);

  const addStaff = async (e) => {
    e.preventDefault();
    setStaffBusy(true); setMsg({ type: 'error', text: '' });
    try {
      await api.post('/auth/staff', staff);
      setMsg({ type: 'ok', text: `${staff.role === 'coordinator' ? 'Coordinator' : 'Responder'} account created for ${staff.name}. Share the email and password with them.` });
      setStaff({ name: '', email: '', phone: '', role: 'responder', password: '' });
      setAdding(false); load();
    } catch (err) { setMsg({ type: 'error', text: errMsg(err) }); }
    finally { setStaffBusy(false); }
  };
  const setS = (k) => (e) => setStaff({ ...staff, [k]: e.target.value });

  const load = () => api.get('/users', { params: filters })
    .then((r) => setList(r.data.users))
    .catch((e) => setMsg({ type: 'error', text: errMsg(e) }))
    .finally(() => setLoading(false));
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [filters]);

  const ask = (id, action) => { setPending({ id, action }); setConfirmText(''); setMsg({ type: 'error', text: '' }); };
  const run = async () => {
    setBusy(true);
    try {
      const { id, action } = pending;
      const r = action === 'delete'
        ? await api.delete(`/users/${id}`, { data: { confirm: confirmText } })
        : await api.patch(`/users/${id}/${action}`);
      setMsg({ type: 'ok', text: r.data.message });
      setPending(null); load();
    } catch (e) { setMsg({ type: 'error', text: errMsg(e) }); }
    finally { setBusy(false); }
  };
  const set = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <>
      <PageTitle title="User Accounts" subtitle={me.role === 'admin' ? 'Add staff, activate, deactivate or delete accounts' : 'Activate or deactivate accounts'}
        action={me.role === 'admin' && <button className={btnPrimary} onClick={() => setAdding((a) => !a)}>{adding ? 'Close' : '+ Add coordinator / responder'}</button>} />
      <Alert type={msg.type}>{msg.text}</Alert>
      {me.role === 'admin' && adding && (
        <Card className="mb-4">
          <h2 className="mb-3 font-semibold">New staff account</h2>
          <form onSubmit={addStaff} className="grid gap-3 sm:grid-cols-2">
            <div><label className={label}>Role</label>
              <select className={input} value={staff.role} onChange={setS('role')}><option value="responder">Responder</option><option value="coordinator">Coordinator</option></select></div>
            <div><label className={label}>Full name</label><input className={input} required value={staff.name} onChange={setS('name')} /></div>
            <div><label className={label}>Email</label><input className={input} type="email" required value={staff.email} onChange={setS('email')} autoComplete="off" /></div>
            <div><label className={label}>Phone (optional)</label><input className={input} value={staff.phone} onChange={setS('phone')} /></div>
            <div className="sm:col-span-2"><label className={label}>Temporary password (min 6 characters)</label>
              <PasswordInput required minLength={6} autoComplete="new-password" value={staff.password} onChange={setS('password')} /></div>
            <div className="flex gap-2 sm:col-span-2">
              <button className={btnPrimary} disabled={staffBusy}>{staffBusy ? 'Creating...' : 'Create account'}</button>
              <button type="button" className={btnGhost} onClick={() => setAdding(false)}>Cancel</button>
            </div>
          </form>
        </Card>
      )}
      <div className="mb-4 grid gap-2 sm:grid-cols-3">
        <input className={input} placeholder="Search name or email" value={filters.q} onChange={set('q')} />
        <select className={input} value={filters.role} onChange={set('role')}>
          <option value="all">All roles</option>
          {['citizen', 'volunteer', 'responder', 'coordinator', 'admin'].map((r) => <option key={r} value={r} className="capitalize">{r}</option>)}
        </select>
        <select className={input} value={filters.status} onChange={set('status')}>
          <option value="all">Active &amp; deactivated</option><option value="active">Active only</option><option value="deactivated">Deactivated only</option>
        </select>
      </div>
      {loading ? <Card><Empty>Loading...</Empty></Card> : list.length === 0 ? <Card><Empty>No users match.</Empty></Card> : (
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((u) => (
            <Card key={u._id}>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{u.name}{u.isMe && <span className="ml-1 text-xs font-normal text-slate-400">(you)</span>}</p>
                  <p className="break-all text-sm text-slate-600">{u.email}{u.phone ? ` · ${u.phone}` : ''}</p>
                  <p className="text-xs text-slate-400">Joined {fmtDate(u.createdAt)}{!u.isActive && u.deactivatedAt ? ` · deactivated ${fmtDate(u.deactivatedAt)}` : ''}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${ROLE_TONE[u.role]}`}>{u.role}</span>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${u.isActive ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800'}`}>{u.isActive ? 'Active' : 'Deactivated'}</span>
                </div>
              </div>
              {u.canManage && (pending?.id === u._id ? (
                <div className="mt-3 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-sm font-semibold">
                    {pending.action === 'deactivate' && `Deactivate ${u.name}? They will be signed out and cannot sign in until reactivated.`}
                    {pending.action === 'activate' && `Activate ${u.name}? They can sign in again.`}
                    {pending.action === 'delete' && `Permanently delete ${u.name}? Their personal data is erased and this cannot be undone.`}
                  </p>
                  {pending.action === 'delete' && <input className={input} placeholder="Type DELETE to confirm" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />}
                  <div className="flex gap-2">
                    <button className={pending.action === 'activate' ? btnPrimary : btnDanger} disabled={busy || (pending.action === 'delete' && confirmText !== 'DELETE')} onClick={run}>{busy ? 'Please wait...' : 'Confirm'}</button>
                    <button className={btnGhost} onClick={() => setPending(null)}>Cancel</button>
                  </div>
                </div>
              ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                  {u.isActive
                    ? <button className={btnGhost} onClick={() => ask(u._id, 'deactivate')}>🔒 Deactivate</button>
                    : <button className={btnPrimary} onClick={() => ask(u._id, 'activate')}>✅ Activate</button>}
                  {u.canDelete && <button className={btnDanger} onClick={() => ask(u._id, 'delete')}>🗑 Delete</button>}
                </div>
              ))}
              {!u.canManage && !u.isMe && <p className="mt-3 text-xs text-slate-400">{u.role === 'admin' ? 'Admin accounts are protected.' : 'Only an admin can manage this account.'}</p>}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}