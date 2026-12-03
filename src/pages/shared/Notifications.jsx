// MODULE 5 - Notification centre
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api';
import { useAuth } from '../../context/AuthContext';
import { Card, Empty, PageTitle, btnGhost, fmtDate } from '../../components/ui';

export default function Notifications() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const load = () => api.get('/notifications').then((r) => setItems(r.data.notifications));
  useEffect(() => { load(); }, []);

  const link = (n) => {
    if (!n.report) return null;
    if (['citizen', 'volunteer'].includes(user.role)) return `/reports/${n.report}`;
    if (user.role === 'responder') return `/responder/${n.report}`;
    return `/incidents/${n.report}`;
  };
  const markAll = async () => { await api.patch('/notifications/read-all'); load(); };
  const markOne = async (n) => { if (!n.read) { await api.patch(`/notifications/${n._id}/read`); load(); } };

  return (
    <>
      <PageTitle title="Notifications" subtitle="Updates on reports and assignments" action={<button className={btnGhost} onClick={markAll}>Mark all as read</button>} />
      {items.length === 0 ? <Card><Empty>You are all caught up.</Empty></Card> : (
        <div className="space-y-2">
          {items.map((n) => (
            <Card key={n._id} className={n.read ? '' : 'border-red-300 bg-red-50/40'}>
              <div className="flex items-start justify-between gap-3">
                <div onClick={() => markOne(n)} className="cursor-pointer">
                  <p className="font-semibold">{!n.read && <span className="mr-2 inline-block h-2 w-2 rounded-full bg-red-600" />}{n.title}</p>
                  <p className="text-sm text-slate-600">{n.message}</p>
                  <p className="text-xs text-slate-400">{fmtDate(n.createdAt)}</p>
                </div>
                {link(n) && <Link to={link(n)} onClick={() => markOne(n)} className="whitespace-nowrap text-sm text-red-600">Open →</Link>}
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
