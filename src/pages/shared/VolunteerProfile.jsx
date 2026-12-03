// MODULE 6 - Volunteer registers skills & availability
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { Alert, Card, PageTitle, btnPrimary, input, label } from '../../components/ui';

export default function VolunteerProfile() {
  const [form, setForm] = useState({ skills: '', availability: 'available', district: '', notes: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api.get('/volunteers/me').then((r) => {
      const v = r.data.volunteer;
      if (v) setForm({ skills: v.skills.join(', '), availability: v.availability, district: v.district || '', notes: v.notes || '' });
    });
  }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    try { await api.put('/volunteers/me', form); setMsg({ type: 'ok', text: 'Volunteer details saved' }); }
    catch (err) { setMsg({ type: 'error', text: errMsg(err) }); }
  };

  return (
    <>
      <PageTitle title="Volunteer Profile" subtitle="Tell coordinators how you can help" />
      <Card className="max-w-xl">
        <Alert type={msg.type}>{msg.text}</Alert>
        <form onSubmit={save} className="space-y-3">
          <div><label className={label}>Availability</label>
            <div className="flex gap-2">
              {['available', 'busy', 'offline'].map((a) => (
                <button type="button" key={a} onClick={() => setForm({ ...form, availability: a })}
                  className={`rounded-lg border px-4 py-2 text-sm capitalize ${form.availability === a ? 'border-red-600 bg-red-50 text-red-700' : 'border-slate-300'}`}>{a}</button>
              ))}
            </div>
          </div>
          <div><label className={label}>Skills (comma separated)</label><input className={input} value={form.skills} onChange={set('skills')} placeholder="First aid, Driving, Swimming" /></div>
          <div><label className={label}>District / area you can cover</label><input className={input} value={form.district} onChange={set('district')} /></div>
          <div><label className={label}>Notes</label><textarea className={input} rows={3} maxLength={500} value={form.notes} onChange={set('notes')} /></div>
          <button className={btnPrimary}>Save</button>
        </form>
      </Card>
    </>
  );
}
