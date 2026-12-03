import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../../context/AuthContext';
import api, { errMsg } from '../../api';
import { Alert, btnPrimary, input, label } from '../../components/ui';
import PasswordInput from '../../components/PasswordInput';
import AuthShell from './AuthShell';

// Quick-fill accounts for demos (created by `npm run seed`). Remove before real deployment.
const DEMO = [['Citizen', 'citizen'], ['Coordinator', 'coordinator'], ['Responder', 'responder1'], ['Volunteer', 'volunteer'], ['Admin', 'admin']];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const notice = useLocation().state?.notice;
  const [deact, setDeact] = useState(null); // set when the account is deactivated
  const [reqMsg, setReqMsg] = useState('');
  const [reqInfo, setReqInfo] = useState('');
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setDeact(null); setReqInfo('');
    try { const u = await login(form.email, form.password); navigate(homeFor(u.role)); }
    catch (err) {
      if (err.response?.data?.code === 'ACCOUNT_DEACTIVATED') setDeact(err.response.data);
      else setError(errMsg(err));
    }
    finally { setBusy(false); }
  };

  const sendRequest = async () => {
    setError(''); setBusy(true);
    try {
      const r = await api.post('/auth/reactivation-request', { email: form.email, password: form.password, message: reqMsg });
      setDeact({ ...deact, request: { status: 'pending' } });
      setReqInfo(r.data.message);
    } catch (err) { setError(errMsg(err)); }
    finally { setBusy(false); }
  };

  const edit = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); setDeact(null); setReqInfo(''); };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue">
      <form onSubmit={submit}>
        <Alert type="ok">{notice}</Alert>
        <Alert>{error}</Alert>
        <label className={label}>Email</label>
        <input className={`${input} mb-4`} type="email" autoComplete="email" required value={form.email} onChange={edit('email')} />
        <label className={label}>Password</label>
        <PasswordInput wrapperClassName="mb-6" autoComplete="current-password" required value={form.password} onChange={edit('password')} />
        <button className={`${btnPrimary} w-full py-3`} disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      {deact && (
        <div className="mt-5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">🔒 Your account is deactivated</p>
          {deact.request?.status === 'pending' ? (
            <p className="mt-1">{reqInfo || 'Your reactivation request is waiting for an admin or coordinator to review it.'} Try signing in again later.</p>
          ) : (
            <>
              {deact.request?.status === 'rejected' && (
                <p className="mt-1 rounded-lg bg-white/70 p-2">Your last request was declined{deact.request.reviewNote ? `: "${deact.request.reviewNote}"` : '.'}</p>
              )}
              <p className="mt-1">Send a request and an admin or coordinator will review it.</p>
              <textarea className={`${input} mt-3`} rows={3} maxLength={500} placeholder="Optional message (why you would like to come back)" value={reqMsg} onChange={(e) => setReqMsg(e.target.value)} />
              <button type="button" onClick={sendRequest} disabled={busy} className={`${btnPrimary} mt-3 w-full`}>{busy ? 'Sending...' : 'Request reactivation'}</button>
            </>
          )}
        </div>
      )}
      <p className="mt-5 text-center text-sm text-slate-500">New here? <Link to="/register" className="font-semibold text-red-600">Create an account</Link></p>
      <div className="mt-6 border-t border-dashed pt-4">
        <p className="mb-2 text-center text-xs font-medium uppercase tracking-wide text-slate-400">Demo accounts</p>
        <div className="flex flex-wrap justify-center gap-2">
          {DEMO.map(([n, e]) => (
            <button key={e} type="button" onClick={() => setForm({ email: `${e}@smartresponse.lk`, password: 'Password@123' })}
              className="rounded-full border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">{n}</button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}
