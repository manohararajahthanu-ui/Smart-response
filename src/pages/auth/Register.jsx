import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, homeFor } from '../../context/AuthContext';
import { errMsg } from '../../api';
import { Alert, btnPrimary, input, label } from '../../components/ui';
import PasswordInput from '../../components/PasswordInput';
import AuthShell from './AuthShell';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'citizen' });
  const [error, setError] = useState('');
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try { const u = await register(form); navigate(homeFor(u.role)); }
    catch (err) { setError(errMsg(err)); }
  };

  return (
    <AuthShell title="Create your account" subtitle="It only takes a minute">
      <form onSubmit={submit}>
        <Alert>{error}</Alert>
        <label className={label}>I am a</label>
        <div className="mb-4 grid grid-cols-2 gap-2">
          {[['citizen', '👤 Citizen'], ['volunteer', '🤝 Volunteer']].map(([v, t]) => (
            <button type="button" key={v} onClick={() => setForm({ ...form, role: v })}
              className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-medium ${form.role === v ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-300 text-slate-600'}`}>{t}</button>
          ))}
        </div>
        <label className={label}>Full name</label>
        <input className={`${input} mb-4`} autoComplete="name" required value={form.name} onChange={set('name')} />
        <label className={label}>Email</label>
        <input className={`${input} mb-4`} type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        <label className={label}>Phone</label>
        <input className={`${input} mb-4`} type="tel" autoComplete="tel" value={form.phone} onChange={set('phone')} />
        <label className={label}>Password (min 6 characters)</label>
        <PasswordInput wrapperClassName="mb-6" autoComplete="new-password" minLength={6} required value={form.password} onChange={set('password')} />
        <button className={`${btnPrimary} w-full py-3`}>Create account</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-500">Already registered? <Link to="/login" className="font-semibold text-red-600">Sign in</Link></p>
    </AuthShell>
  );
}
