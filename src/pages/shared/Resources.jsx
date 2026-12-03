// MODULE 5 - Emergency resources: hospitals, shelters, first-aid guides (coordinators can manage)
import { useEffect, useState } from 'react';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import { useAuth } from '../../context/AuthContext';
import { Alert, Card, Empty, PageTitle, btnGhost, btnPrimary, input, label } from '../../components/ui';

const TYPES = { hospital: '🏥 Hospital', shelter: '🏠 Shelter', fire_station: '🚒 Fire station', police: '🚓 Police', first_aid: '🩹 First aid guide' };
const blank = { name: '', type: 'hospital', address: '', phone: '', description: '', lat: '', lng: '' };

export default function Resources() {
  const { user } = useAuth();
  const canManage = ['coordinator', 'admin'].includes(user.role);
  const [list, setList] = useState([]);
  const [type, setType] = useState('');
  const [q, setQ] = useState('');
  const [form, setForm] = useState(null); // null = hidden
  const [editId, setEditId] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get('/resources', { params: { type, q } }).then((r) => setList(r.data.resources));
  useEffect(() => { load(); }, [type, q]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setError('');
    const body = { name: form.name, type: form.type, address: form.address, phone: form.phone, description: form.description };
    if (form.lat !== '' && form.lng !== '') body.location = { lat: Number(form.lat), lng: Number(form.lng) };
    try {
      if (editId) await api.put(`/resources/${editId}`, body); else await api.post('/resources', body);
      setForm(null); setEditId(null); load();
    } catch (err) { setError(errMsg(err)); }
  };

  const remove = async (id) => { if (confirm('Delete this resource?')) { await api.delete(`/resources/${id}`); load(); } };
  const edit = (r) => { setEditId(r._id); setForm({ name: r.name, type: r.type, address: r.address || '', phone: r.phone || '', description: r.description || '', lat: r.location?.lat ?? '', lng: r.location?.lng ?? '' }); };

  const pins = list.filter((r) => r.location?.lat).map((r) => ({ id: r._id, lat: r.location.lat, lng: r.location.lng, color: r.type, title: r.name, body: r.phone || r.address || '' }));

  return (
    <>
      <PageTitle title="Emergency Resources" subtitle="Nearby hospitals, shelters, services and first-aid guidance"
        action={canManage && <button className={btnPrimary} onClick={() => { setEditId(null); setForm(blank); }}>+ Add resource</button>} />
      {form && (
        <Card className="mb-4">
          <Alert>{error}</Alert>
          <form onSubmit={save} className="grid gap-3 md:grid-cols-3">
            <div><label className={label}>Name</label><input className={input} value={form.name} onChange={set('name')} required /></div>
            <div><label className={label}>Type</label>
              <select className={input} value={form.type} onChange={set('type')}>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></div>
            <div><label className={label}>Phone</label><input className={input} value={form.phone} onChange={set('phone')} /></div>
            <div><label className={label}>Address</label><input className={input} value={form.address} onChange={set('address')} /></div>
            <div><label className={label}>Latitude</label><input className={input} type="number" step="any" value={form.lat} onChange={set('lat')} /></div>
            <div><label className={label}>Longitude</label><input className={input} type="number" step="any" value={form.lng} onChange={set('lng')} /></div>
            <div className="md:col-span-3"><label className={label}>Description / first-aid steps</label><textarea className={input} rows={3} value={form.description} onChange={set('description')} /></div>
            <div className="flex gap-2"><button className={btnPrimary}>{editId ? 'Update' : 'Save'}</button><button type="button" className={btnGhost} onClick={() => { setForm(null); setEditId(null); }}>Cancel</button></div>
          </form>
        </Card>
      )}
      <div className="mb-4 flex flex-wrap gap-3">
        <select className={`${input} max-w-xs`} value={type} onChange={(e) => setType(e.target.value)}>
          <option value="">All types</option>{Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <input className={`${input} max-w-xs`} placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-3">
          {list.length === 0 && <Card><Empty>No resources found.</Empty></Card>}
          {list.map((r) => (
            <Card key={r._id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{TYPES[r.type]} · {r.name}</p>
                  {r.address && <p className="text-sm text-slate-500">{r.address}</p>}
                  {r.phone && <a className="text-sm text-red-600" href={`tel:${r.phone}`}>📞 {r.phone}</a>}
                  {r.description && <p className="mt-2 text-sm text-slate-600">{r.description}</p>}
                </div>
                {canManage && <div className="flex gap-2"><button className={btnGhost} onClick={() => edit(r)}>Edit</button><button className={btnGhost} onClick={() => remove(r._id)}>Delete</button></div>}
              </div>
            </Card>
          ))}
        </div>
        <div className="md:sticky md:top-4 md:self-start"><MapView markers={pins} height="min(60vh, 460px)" /></div>
      </div>
    </>
  );
}
