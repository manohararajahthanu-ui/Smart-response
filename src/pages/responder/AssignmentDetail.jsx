// MODULE 4 - View an assignment and update its progress
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import Timeline from '../../components/Timeline';
import PhotoView from '../../components/PhotoView';
import { Alert, Card, PageTitle, btnPrimary, input, label } from '../../components/ui';
import { PriorityBadge, StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function AssignmentDetail() {
  const { id } = useParams();
  const [a, setA] = useState(null);
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState({ type: 'error', text: '' });

  useEffect(() => { api.get(`/responder/assignments/${id}`).then((r) => setA(r.data.assignment)).catch((e) => setMsg({ type: 'error', text: errMsg(e) })); }, [id]);

  const update = async (status) => {
    try {
      const r = await api.patch(`/responder/assignments/${id}/status`, { status, note });
      setA({ ...a, ...r.data.assignment });
      setNote(''); setMsg({ type: 'ok', text: 'Status updated and everyone notified' });
    } catch (e) { setMsg({ type: 'error', text: errMsg(e) }); }
  };

  if (!a) return <Alert>{msg.text || 'Loading...'}</Alert>;
  const next = { assigned: ['in_progress', '▶ Start response'], in_progress: ['resolved', '✔ Mark resolved'] }[a.status];

  return (
    <>
      <PageTitle title={`${TYPE_ICON[a.type]} ${a.type[0].toUpperCase() + a.type.slice(1)} assignment`} subtitle={a.location.address || 'Pinned location'}
        action={<Link to="/responder" className="text-sm text-red-600">← Back</Link>} />
      <Alert type={msg.type}>{msg.text}</Alert>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex gap-2"><StatusBadge status={a.status} /><PriorityBadge level={a.priority} /></div>
            <p className="mb-3 text-slate-700">{a.description}</p>
            <p className="text-sm">👤 Reporter: <b>{a.reporter?.name}</b> · <a className="text-red-600" href={`tel:${a.reporter?.phone}`}>{a.reporter?.phone}</a></p>
            <PhotoView src={a.photo} alt="Scene photo" />
            <a className="mt-3 inline-block text-sm text-red-600" target="_blank" rel="noreferrer"
              href={`https://www.openstreetmap.org/directions?to=${a.location.lat},${a.location.lng}`}>🧭 Get directions</a>
          </Card>
          {next && (
            <Card>
              <label className={label}>Progress note</label>
              <textarea className={`${input} mb-3`} rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Arrived on scene, 2 people injured" />
              <button className={btnPrimary} onClick={() => update(next[0])}>{next[1]}</button>
            </Card>
          )}
          <Card><h2 className="mb-4 font-semibold">Timeline</h2><Timeline items={a.timeline} /></Card>
        </div>
        <MapView center={[a.location.lat, a.location.lng]} zoom={15} height="min(60vh, 460px)"
          markers={[{ id: 'a', lat: a.location.lat, lng: a.location.lng, color: a.priority, title: a.type, body: a.location.address || '' }]} />
      </div>
    </>
  );
}
