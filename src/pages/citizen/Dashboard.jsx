// MODULE 1 - Citizen Dashboard
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Alert, Card, PageTitle, Stat, Empty, btnPrimary, fmtDate } from '../../components/ui';
import { StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => { api.get('/profile/dashboard').then((r) => setData(r.data)).catch((e) => setError(errMsg(e))); }, []);
  if (!data) return <Alert>{error || 'Loading...'}</Alert>;

  const active = data.counts.submitted + data.counts.assigned + data.counts.in_progress;
  return (
    <>
      <PageTitle title={`Hello, ${user.name.split(' ')[0]} 👋`} subtitle="Your emergency reporting overview" />
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        <Link to="/report/new" className="col-span-2 flex items-center gap-3 rounded-2xl bg-red-600 p-4 text-white shadow-md active:scale-[.99] md:col-span-2">
          <span className="text-3xl">🚨</span><span><b className="block text-lg">Report an emergency</b><span className="text-sm text-red-100">Takes less than a minute</span></span>
        </Link>
        <a href="tel:119" className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm active:bg-slate-50"><span className="text-2xl">🚓</span><b className="block">119</b><span className="text-xs text-slate-500">Police</span></a>
        <a href="tel:110" className="rounded-2xl border border-slate-200 bg-white p-4 text-center shadow-sm active:bg-slate-50"><span className="text-2xl">🚒</span><b className="block">110</b><span className="text-xs text-slate-500">Fire & Ambulance</span></a>
      </div>
      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
        <Stat label="Total reports" value={data.total} />
        <Stat label="Active" value={active} tone="amber" />
        <Stat label="Resolved" value={data.counts.resolved} tone="green" />
        <Stat label="Unread alerts" value={data.unreadNotifications} tone="red" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent reports</h2>
            <Link to="/reports" className="text-sm text-red-600">View all</Link>
          </div>
          {data.recent.length === 0 ? <Empty>You have not submitted any reports yet.</Empty> : (
            <ul className="divide-y">
              {data.recent.map((r) => (
                <li key={r._id}>
                  <Link to={`/reports/${r._id}`} className="flex items-center justify-between py-3 hover:bg-slate-50">
                    <span><span className="mr-2">{TYPE_ICON[r.type]}</span><span className="capitalize">{r.type}</span>
                      <span className="block text-xs text-slate-400">{fmtDate(r.createdAt)}</span></span>
                    <StatusBadge status={r.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-2 font-semibold">💡 Safety tip</h2>
            <p className="text-sm text-slate-600">{data.tip}</p>
          </Card>
          <Card>
            <h2 className="mb-2 font-semibold">Emergency contacts</h2>
            <p className="text-sm text-slate-600">{data.contactsCount === 0 ? 'No contacts saved yet.' : `${data.contactsCount} saved.`}</p>
            <Link to="/contacts" className="text-sm text-red-600">Manage contacts</Link>
          </Card>
        </div>
      </div>
    </>
  );
}
