// MODULE 5 - Live map of active incidents and emergency resources
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import MapView from '../../components/MapView';
import { Card, PageTitle } from '../../components/ui';
import { TYPE_ICON } from '../../components/StatusBadge';

export default function LiveMap() {
  const [incidents, setIncidents] = useState([]);
  const [resources, setResources] = useState([]);
  const [showRes, setShowRes] = useState(true);

  useEffect(() => {
    const load = () => api.get('/map/incidents').then((r) => setIncidents(r.data.incidents));
    load();
    const t = setInterval(load, 15000);
    api.get('/resources').then((r) => setResources(r.data.resources.filter((x) => x.location?.lat)));
    return () => clearInterval(t);
  }, []);

  const markers = [
    ...incidents.map((i) => ({ id: i._id, lat: i.location.lat, lng: i.location.lng, color: i.priority, title: `${TYPE_ICON[i.type]} ${i.type} (${i.priority})`, body: `${i.status.replace('_', ' ')} — ${i.description.slice(0, 60)}` })),
    ...(showRes ? resources.map((r) => ({ id: r._id, lat: r.location.lat, lng: r.location.lng, color: r.type, title: r.name, body: `${r.type.replace('_', ' ')}${r.phone ? ' · ' + r.phone : ''}` })) : []),
  ];

  return (
    <>
      <PageTitle title="Live Incident Map" subtitle={`${incidents.length} active incident(s) · refreshes every 15 seconds`}
        action={<label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={showRes} onChange={(e) => setShowRes(e.target.checked)} /> Show resources</label>} />
      <MapView markers={markers} height="min(60vh, 520px)" zoom={13} />
      <Card className="mt-4 flex flex-wrap gap-4 text-xs text-slate-600">
        {[['critical', '#dc2626'], ['high', '#ea580c'], ['medium', '#ca8a04'], ['low', '#64748b'], ['hospital', '#16a34a'], ['shelter', '#2563eb'], ['fire station', '#b91c1c'], ['police', '#1e3a8a']].map(([n, c]) => (
          <span key={n} className="flex items-center gap-1 capitalize"><span className="inline-block h-3 w-3 rounded-full" style={{ background: c }} />{n}</span>
        ))}
        <Link to="/resources" className="ml-auto text-red-600">Manage resources →</Link>
      </Card>
    </>
  );
}
