// MODULE 6 - Audit log viewer (admin)
import { useEffect, useState } from 'react';
import api from '../../api';
import { Card, Empty, PageTitle, btnGhost, fmtDate, input } from '../../components/ui';

export default function AuditLog() {
  const [data, setData] = useState({ logs: [], total: 0, pages: 1, actions: [] });
  const [f, setF] = useState({ action: '', q: '', page: 1 });

  useEffect(() => { api.get('/audit', { params: f }).then((r) => setData(r.data)); }, [f]);

  return (
    <>
      <PageTitle title="Audit Log" subtitle={`${data.total} recorded system activities`} />
      <Card className="mb-4 grid gap-3 md:grid-cols-2">
        <select className={input} value={f.action} onChange={(e) => setF({ ...f, action: e.target.value, page: 1 })}>
          <option value="">All actions</option>{data.actions.map((a) => <option key={a}>{a}</option>)}
        </select>
        <input className={input} placeholder="Search by user name" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value, page: 1 })} />
      </Card>
      {data.logs.length === 0 ? <Card><Empty>No activity recorded.</Empty></Card> : (
        <>
          <div className="grid gap-3 md:hidden">
            {data.logs.map((l) => (
              <Card key={l._id}>
                <div className="flex items-center justify-between"><span className="font-mono text-xs font-semibold text-red-600">{l.action}</span><span className="text-xs text-slate-400">{fmtDate(l.createdAt)}</span></div>
                <p className="mt-1 text-sm">{l.userName} <span className="text-xs capitalize text-slate-400">({l.role})</span></p>
                {l.details && <p className="text-sm text-slate-500">{l.details}</p>}
              </Card>
            ))}
          </div>
          <Card className="hidden overflow-x-auto p-0 md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">When</th><th>User</th><th>Role</th><th>Action</th><th>Details</th></tr></thead>
              <tbody className="divide-y">
                {data.logs.map((l) => (
                  <tr key={l._id}>
                    <td className="p-3 text-slate-500">{fmtDate(l.createdAt)}</td><td>{l.userName}</td><td className="capitalize">{l.role}</td>
                    <td className="font-mono text-xs">{l.action}</td><td className="text-slate-600">{l.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </>
      )}
      <div className="mt-4 flex items-center justify-center gap-3 text-sm">
        <button className={btnGhost} disabled={f.page <= 1} onClick={() => setF({ ...f, page: f.page - 1 })}>← Prev</button>
        <span>Page {data.page} of {data.pages || 1}</span>
        <button className={btnGhost} disabled={f.page >= data.pages} onClick={() => setF({ ...f, page: f.page + 1 })}>Next →</button>
      </div>
    </>
  );
}
