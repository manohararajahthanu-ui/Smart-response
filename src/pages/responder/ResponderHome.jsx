// MODULE 4 - Responder dashboard: stats + my assignments
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Card, Empty, PageTitle, Stat, fmtDate, input } from '../../components/ui';
import { PriorityBadge, STATUS_LABEL, StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function ResponderHome() {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    api.get('/responder/stats').then((r) => setStats(r.data));
  }, []);
  useEffect(() => {
    const load = () => api.get('/responder/assignments', { params: { status } }).then((r) => setItems(r.data.assignments));
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [status]);

  return (
    <>
      <PageTitle title="My Assignments" subtitle="Incidents assigned to you by the coordinators" />
      {stats && (
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Assigned" value={stats.counts.assigned} tone="blue" />
          <Stat label="In progress" value={stats.counts.in_progress} tone="indigo" />
          <Stat label="Resolved" value={stats.counts.resolved} tone="green" />
          <Stat label="Avg resolution (h)" value={stats.avgResolutionHours} />
        </div>
      )}
      <select className={`${input} mb-4 max-w-xs`} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All</option>
        {['assigned', 'in_progress', 'resolved'].map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
      </select>
      {items.length === 0 ? <Card><Empty>No assignments yet.</Empty></Card> : (
        <div className="grid gap-3">
          {items.map((a) => (
            <Link key={a._id} to={`/responder/${a._id}`}>
              <Card className="flex items-center justify-between hover:border-red-300">
                <div>
                  <p className="font-semibold capitalize">{TYPE_ICON[a.type]} {a.type} <span className="text-xs font-normal text-slate-400">· {a.location.address || 'pinned location'}</span></p>
                  <p className="line-clamp-1 text-sm text-slate-600">{a.description}</p>
                  <p className="text-xs text-slate-400">{fmtDate(a.createdAt)} · Reporter: {a.reporter?.name}</p>
                </div>
                <div className="flex flex-col items-end gap-1"><StatusBadge status={a.status} /><PriorityBadge level={a.priority} /></div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
