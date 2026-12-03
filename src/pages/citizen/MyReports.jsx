// MODULE 2 - My reports list with status filter and photo thumbnails
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { assetUrl } from '../../api';
import { Card, Empty, PageTitle, btnPrimary, fmtDate, input } from '../../components/ui';
import { PriorityBadge, STATUS_LABEL, StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function MyReports() {
  const [reports, setReports] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => { api.get('/reports/mine', { params: { status } }).then((r) => setReports(r.data.reports)); }, [status]);

  return (
    <>
      <PageTitle title="My Reports" subtitle="Track every report you have submitted"
        action={<Link to="/report/new" className={btnPrimary}>+ New report</Link>} />
      <select className={`${input} mb-4 max-w-xs`} value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="">All statuses</option>
        {Object.entries(STATUS_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
      </select>
      {reports.length === 0 ? <Card><Empty>No reports found.</Empty></Card> : (
        <div className="grid gap-3">
          {reports.map((r) => (
            <Link key={r._id} to={`/reports/${r._id}`}>
              <Card className="flex items-center justify-between gap-3 hover:border-red-300">
                <div className="flex min-w-0 items-center gap-3">
                  {r.photo && <img src={assetUrl(r.photo)} alt="" loading="lazy" onError={(e) => { e.currentTarget.style.display = 'none'; }} className="h-14 w-14 shrink-0 rounded-xl border border-slate-200 object-cover" />}
                  <div className="min-w-0">
                    <p className="font-semibold capitalize">{TYPE_ICON[r.type]} {r.type}{r.photo && <span className="ml-1 text-xs font-normal text-slate-400">📷</span>}</p>
                    <p className="line-clamp-1 text-sm text-slate-600">{r.description}</p>
                    <p className="text-xs text-slate-400">{fmtDate(r.createdAt)}{r.assignedResponder ? ` · Responder: ${r.assignedResponder.name}` : ''}</p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1"><StatusBadge status={r.status} /><PriorityBadge level={r.priority} /></div>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
