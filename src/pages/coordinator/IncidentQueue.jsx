// MODULE 3 - Coordinator incident queue (priority sorted, filterable)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { Card, Empty, PageTitle, fmtDate, input } from '../../components/ui';
import { PriorityBadge, STATUS_LABEL, StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function IncidentQueue() {
  const [incidents, setIncidents] = useState([]);
  const [f, setF] = useState({ status: '', priority: '', type: '', q: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    const load = () => api.get('/incidents', { params: f }).then((r) => setIncidents(r.data.incidents));
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [f]);

  return (
    <>
      <PageTitle title="Incident Queue" subtitle="Highest priority and oldest incidents appear first" />
      <Card className="mb-4 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
        <input className={input} placeholder="Search description / address" value={f.q} onChange={set('q')} />
        <select className={input} value={f.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        <select className={input} value={f.priority} onChange={set('priority')}>
          <option value="">All priorities</option>
          {['critical', 'high', 'medium', 'low'].map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        <select className={input} value={f.type} onChange={set('type')}>
          <option value="">All types</option>
          {Object.keys(TYPE_ICON).map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
      </Card>
      {incidents.length === 0 ? <Card><Empty>No incidents match your filters.</Empty></Card> : (
        <>
          {/* phones: cards */}
          <div className="grid gap-3 md:hidden">
            {incidents.map((i) => (
              <Link key={i._id} to={`/incidents/${i._id}`}>
                <Card className="active:bg-slate-50">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold capitalize">{TYPE_ICON[i.type]} {i.type}</p>
                    <div className="flex gap-1"><PriorityBadge level={i.priority} /><StatusBadge status={i.status} /></div>
                  </div>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{i.description}</p>
                  <p className="mt-2 text-xs text-slate-400">{i.reporter?.name} · {fmtDate(i.createdAt)}{i.assignedResponder ? ` · 🚑 ${i.assignedResponder.name}` : ''}</p>
                </Card>
              </Link>
            ))}
          </div>
          {/* desktop: table */}
          <Card className="hidden overflow-x-auto p-0 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr><th className="p-3">Type</th><th>Priority</th><th>Status</th><th>Reporter</th><th>Responder</th><th>Reported</th><th /></tr>
              </thead>
              <tbody className="divide-y">
                {incidents.map((i) => (
                  <tr key={i._id} className="hover:bg-slate-50">
                    <td className="p-3 capitalize">{TYPE_ICON[i.type]} {i.type}</td>
                    <td><PriorityBadge level={i.priority} /></td>
                    <td><StatusBadge status={i.status} /></td>
                    <td>{i.reporter?.name}</td>
                    <td>{i.assignedResponder?.name || <span className="text-slate-400">—</span>}</td>
                    <td className="text-slate-500">{fmtDate(i.createdAt)}</td>
                    <td><Link to={`/incidents/${i._id}`} className="font-medium text-red-600">Manage →</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
    </>
  );
}
