// MODULE 1 - Emergency contacts (full CRUD)
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import { Alert, Card, Empty, PageTitle, btnGhost, btnPrimary, input, label } from '../../components/ui';

const blank = { name: '', relationship: '', phone: '' };

export default function Contacts() {
  const [contacts, setContacts] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/profile/contacts').then((r) => setContacts(r.data.contacts));
  useEffect(() => { load(); }, []);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    try {
      const r = editId ? await api.put(`/profile/contacts/${editId}`, form) : await api.post('/profile/contacts', form);
      setContacts(r.data.contacts); setForm(blank); setEditId(null);
    } catch (err) { setError(errMsg(err)); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this contact?')) return;
    const r = await api.delete(`/profile/contacts/${id}`);
    setContacts(r.data.contacts);
  };

  return (
    <>
      <PageTitle title="Emergency Contacts" subtitle="People to notify in an emergency (max 5)" />
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          {contacts.length === 0 ? <Empty>No contacts saved yet.</Empty> : (
            <ul className="divide-y">
              {contacts.map((c) => (
                <li key={c._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{c.name} <span className="text-xs text-slate-400">{c.relationship}</span></p>
                    <a href={`tel:${c.phone}`} className="text-sm text-red-600">📞 {c.phone}</a>
                  </div>
                  <div className="flex gap-2">
                    <button className={btnGhost} onClick={() => { setEditId(c._id); setForm({ name: c.name, relationship: c.relationship || '', phone: c.phone }); }}>Edit</button>
                    <button className={btnGhost} onClick={() => remove(c._id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">{editId ? 'Edit contact' : 'Add contact'}</h2>
          <Alert>{error}</Alert>
          <form onSubmit={submit} className="space-y-3">
            <div><label className={label}>Name</label><input className={input} value={form.name} onChange={set('name')} required /></div>
            <div><label className={label}>Relationship</label><input className={input} value={form.relationship} onChange={set('relationship')} /></div>
            <div><label className={label}>Phone</label><input className={input} value={form.phone} onChange={set('phone')} required /></div>
            <div className="flex gap-2">
              <button className={btnPrimary}>{editId ? 'Update' : 'Add'}</button>
              {editId && <button type="button" className={btnGhost} onClick={() => { setEditId(null); setForm(blank); }}>Cancel</button>}
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
