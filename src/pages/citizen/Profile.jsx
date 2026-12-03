// MODULE 1 - Profile management + change password (all roles use this page)
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api, { errMsg } from '../../api';
import PasswordInput from '../../components/PasswordInput';
import { Alert, Card, PageTitle, btnDanger, btnGhost, btnPrimary, input, label } from '../../components/ui';

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState(null); // null | 'deactivate' | 'delete'
  const [acct, setAcct] = useState({ password: '', confirm: '' });
  const [acctErr, setAcctErr] = useState('');
  const [acctBusy, setAcctBusy] = useState(false);

  const openMode = (m) => { setMode(m); setAcct({ password: '', confirm: '' }); setAcctErr(''); };
  const submitAccount = async (e) => {
    e.preventDefault();
    setAcctErr(''); setAcctBusy(true);
    try {
      const r = mode === 'deactivate'
        ? await api.post('/profile/deactivate', { password: acct.password })
        : await api.delete('/profile', { data: { password: acct.password, confirm: acct.confirm } });
      logout();
      navigate('/login', { state: { notice: r.data.message } });
    } catch (err) { setAcctErr(errMsg(err)); setAcctBusy(false); }
  };

  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '', district: '' });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });

  useEffect(() => { api.get('/profile').then((r) => setForm((f) => ({ ...f, ...r.data.profile }))); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profile', { name: form.name, phone: form.phone, address: form.address, district: form.district });
      setMsg({ type: 'ok', text: 'Profile updated' });
    } catch (err) { setMsg({ type: 'error', text: errMsg(err) }); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    try {
      await api.put('/profile/password', pw);
      setPw({ currentPassword: '', newPassword: '' });
      setPwMsg({ type: 'ok', text: 'Password changed' });
    } catch (err) { setPwMsg({ type: 'error', text: errMsg(err) }); }
  };

  return (
    <>
      <PageTitle title="My Profile" subtitle="Keep your details up to date so responders can reach you" />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Personal details</h2>
          <Alert type={msg.type}>{msg.text}</Alert>
          <form onSubmit={save} className="space-y-3">
            <div><label className={label}>Full name</label><input className={input} value={form.name} onChange={set('name')} required /></div>
            <div><label className={label}>Email</label><input className={`${input} bg-slate-100`} value={form.email} disabled /></div>
            <div><label className={label}>Phone</label><input className={input} value={form.phone || ''} onChange={set('phone')} /></div>
            <div><label className={label}>Address</label><input className={input} value={form.address || ''} onChange={set('address')} /></div>
            <div><label className={label}>District</label><input className={input} value={form.district || ''} onChange={set('district')} /></div>
            <button className={btnPrimary}>Save changes</button>
          </form>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Change password</h2>
          <Alert type={pwMsg.type}>{pwMsg.text}</Alert>
          <form onSubmit={changePw} className="space-y-3">
            <div><label className={label}>Current password</label><PasswordInput autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
            <div><label className={label}>New password</label><PasswordInput autoComplete="new-password" minLength={6} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></div>
            <button className={btnPrimary}>Update password</button>
          </form>
        </Card>
        {user.role !== 'admin' && (
          <Card className="md:col-span-2">
            <h2 className="mb-1 font-semibold">Account settings</h2>
            <p className="mb-4 text-sm text-slate-500">Take a break or remove your account. Your password is needed to confirm.</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="font-semibold">🔒 Deactivate account</p>
                <p className="mt-1 text-sm text-slate-600">Temporary. You will be signed out and cannot sign in until an admin or coordinator approves your reactivation request. Your data is kept.</p>
                <button type="button" className={`${btnGhost} mt-3`} onClick={() => openMode(mode === 'deactivate' ? null : 'deactivate')}>Deactivate my account</button>
              </div>
              <div className="rounded-xl border border-red-200 bg-red-50/50 p-4">
                <p className="font-semibold text-red-700">🗑 Delete account</p>
                <p className="mt-1 text-sm text-slate-600">Permanent and cannot be undone. Your name, contact details and emergency contacts are erased. Past reports stay in the emergency record without your identity.</p>
                <button type="button" className={`${btnDanger} mt-3`} onClick={() => openMode(mode === 'delete' ? null : 'delete')}>Delete my account</button>
              </div>
            </div>
            {mode && (
              <form onSubmit={submitAccount} className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm font-semibold">{mode === 'deactivate' ? 'Confirm deactivation' : 'Confirm permanent deletion'}</p>
                <Alert>{acctErr}</Alert>
                <div><label className={label}>Your password</label><PasswordInput autoComplete="current-password" required value={acct.password} onChange={(e) => setAcct({ ...acct, password: e.target.value })} /></div>
                {mode === 'delete' && (
                  <div><label className={label}>Type DELETE to confirm</label><input className={input} required value={acct.confirm} onChange={(e) => setAcct({ ...acct, confirm: e.target.value })} autoComplete="off" /></div>
                )}
                <div className="flex gap-2">
                  <button className={mode === 'delete' ? btnDanger : btnPrimary} disabled={acctBusy || (mode === 'delete' && acct.confirm !== 'DELETE')}>
                    {acctBusy ? 'Please wait...' : mode === 'delete' ? 'Delete permanently' : 'Deactivate'}
                  </button>
                  <button type="button" className={btnGhost} onClick={() => setMode(null)}>Cancel</button>
                </div>
              </form>
            )}
          </Card>
        )}
      </div>
    </>
  );
}
