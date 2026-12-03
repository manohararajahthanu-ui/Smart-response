// MODULE 3 - Review an incident: set priority, assign responder, reject / resolve
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import Timeline from '../../components/Timeline';
import PhotoView from '../../components/PhotoView';
import { Alert, Card, PageTitle, btnDanger, btnGhost, btnPrimary, fmtDate, input, label } from '../../components/ui';
import { PriorityBadge, StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function IncidentDetail() {
  const { id } = useParams();
  const [incident, setIncident] = useState(null);
  const [responders, setResponders] = useState([]);
  const [responderId, setResponderId] = useState('');
  const [note, setNote] = useState('');
  const [msg, setMsg] = useState({ type: 'error', text: '' });

  const load = () => api.get(`/incidents/${id}`).then((r) => setIncident(r.data.incident));
  useEffect(() => { load(); api.get('/incidents/responders').then((r) => setResponders(r.data.responders)); }, [id]);

  const run = async (fn, okText) => {
    try { const r = await fn(); setIncident(r.data.incident); setMsg({ type: 'ok', text: okText }); setNote(''); }
    catch (e) { setMsg({ type: 'error', text: errMsg(e) }); }
  };

  if (!incident) return <Alert>{msg.text || 'Loading...'}</Alert>;
  const closed = ['resolved', 'rejected', 'cancelled'].includes(incident.status);

  return (
    <>
      <PageTitle title={`${TYPE_ICON[incident.type]} ${incident.type[0].toUpperCase() + incident.type.slice(1)} incident`} subtitle={`Reported ${fmtDate(incident.createdAt)} by ${incident.reporter?.name} (${incident.reporter?.phone || 'no phone'})`}
        action={<Link to="/incidents" className="text-sm text-red-600">← Back to queue</Link>} />
      <Alert type={msg.type}>{msg.text}</Alert>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex gap-2"><StatusBadge status={incident.status} /><PriorityBadge level={incident.priority} /><span className="text-xs text-slate-400">reported severity: {incident.severity}</span></div>
            <p className="text-slate-700">{incident.description}</p>
            {incident.location.address && <p className="mt-2 text-sm text-slate-500">📍 {incident.location.address}</p>}
            <PhotoView src={incident.photo} alt="Evidence photo" />
            {incident.assignedResponder && <p className="mt-3 text-sm">🚑 Assigned to <b>{incident.assignedResponder.name}</b></p>}
          </Card>

          {!closed && (
            <Card>
              <h2 className="mb-3 font-semibold">Actions</h2>
              <label className={label}>Priority</label>
              <div className="mb-4 flex flex-wrap gap-2">
                {['low', 'medium', 'high', 'critical'].map((p) => (
                  <button key={p} className={incident.priority === p ? btnPrimary : btnGhost}
                    onClick={() => run(() => api.patch(`/incidents/${id}/priority`, { priority: p }), `Priority set to ${p}`)}>{p}</button>
                ))}
              </div>
              <label className={label}>Assign responder</label>
              <div className="mb-4 flex gap-2">
                <select className={input} value={responderId} onChange={(e) => setResponderId(e.target.value)}>
                  <option value="">Select responder...</option>
                  {responders.map((r) => <option key={r._id} value={r._id}>{r.name} — {r.activeIncidents} active</option>)}
                </select>
                <button className={btnPrimary} disabled={!responderId} onClick={() => run(() => api.patch(`/incidents/${id}/assign`, { responderId }), 'Responder assigned')}>Assign</button>
              </div>
              <label className={label}>Note / reason</label>
              <input className={`${input} mb-3`} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Required when rejecting" />
              <div className="flex gap-2">
                <button className={btnGhost} onClick={() => run(() => api.patch(`/incidents/${id}/status`, { status: 'resolved', note }), 'Marked resolved')}>Mark resolved</button>
                <button className={btnDanger} onClick={() => run(() => api.patch(`/incidents/${id}/status`, { status: 'rejected', note }), 'Report rejected')}>Reject</button>
              </div>
            </Card>
          )}
          <Card><h2 className="mb-4 font-semibold">Timeline</h2><Timeline items={incident.timeline} /></Card>
        </div>
        <MapView center={[incident.location.lat, incident.location.lng]} zoom={15} height="min(60vh, 460px)"
          markers={[{ id: 'i', lat: incident.location.lat, lng: incident.location.lng, color: incident.priority, title: incident.type, body: incident.location.address || '' }]} />
      </div>
    </>
  );
}
