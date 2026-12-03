import { useEffect, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import ChatWidget from './ChatWidget';

// [path, label, icon]
const ITEMS = {
  '/dashboard': ['Home', '🏠'], '/report/new': ['Report', '🚨'], '/reports': ['My Reports', '📋'], '/resources': ['Resources', '🏥'],
  '/contacts': ['Contacts', '📞'], '/profile': ['Profile', '👤'], '/volunteer': ['Volunteer', '🤝'], '/responder': ['Assignments', '🚑'],
  '/map': ['Live Map', '🗺️'], '/incidents': ['Incidents', '📋'], '/volunteers': ['Volunteers', '🤝'], '/analytics': ['Analytics', '📊'],
  '/audit': ['Audit Log', '🛡️'], '/requests': ['Requests', '📨'], '/users': ['Users', '👥'], '/messages': ['Chat', '💬'], '/notifications': ['Alerts', '🔔'],
};

const MENU = {
  citizen: { all: ['/dashboard', '/report/new', '/reports', '/resources', '/contacts', '/messages', '/profile'], primary: ['/dashboard', '/reports', '/resources'], fab: '/report/new' },
  volunteer: { all: ['/dashboard', '/volunteer', '/report/new', '/reports', '/resources', '/contacts', '/messages', '/profile'], primary: ['/dashboard', '/volunteer', '/resources'], fab: '/report/new' },
  responder: { all: ['/responder', '/map', '/resources', '/messages', '/profile'], primary: ['/responder', '/map', '/resources'] },
  coordinator: { all: ['/incidents', '/map', '/resources', '/volunteers', '/analytics', '/users', '/requests', '/messages', '/profile'], primary: ['/incidents', '/map', '/volunteers', '/analytics'] },
  admin: { all: ['/analytics', '/incidents', '/map', '/resources', '/volunteers', '/users', '/requests', '/messages', '/audit', '/profile'], primary: ['/analytics', '/incidents', '/map', '/audit'] },
};

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unread, setUnread] = useState(0);
  const [chatUnread, setChatUnread] = useState(0);
  const [sheet, setSheet] = useState(false);
  const menu = MENU[user.role] || MENU.citizen;

  useEffect(() => {
    const load = () => api.get('/notifications/unread-count').then((r) => setUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, [location.pathname]);

  useEffect(() => {
    const load = () => api.get('/messages/unread-count').then((r) => setChatUnread(r.data.count)).catch(() => {});
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [location.pathname]);

  useEffect(() => { setSheet(false); window.scrollTo(0, 0); }, [location.pathname]);

  const doLogout = () => { logout(); navigate('/'); };
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const sidebarCls = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-red-50 text-red-700' : 'text-slate-600 hover:bg-slate-100'}`;

  const Bell = ({ className = '' }) => (
    <Link to="/notifications" aria-label="Notifications" className={`relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-lg hover:bg-slate-100 ${className}`}>
      🔔{unread > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-[11px] font-bold leading-5 text-white">{unread > 9 ? '9+' : unread}</span>}
    </Link>
  );

  // ----- bottom bar slots (mobile) -----
  const slots = menu.primary.map((p) => ({ type: 'link', path: p }));
  if (menu.fab) slots.splice(2, 0, { type: 'fab', path: menu.fab });
  const inSheet = menu.all.filter((p) => !menu.primary.includes(p) && p !== menu.fab);

  return (
    <div className="min-h-screen md:flex">
      {/* ===== Desktop sidebar ===== */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-4 md:flex">
        <Link to="/" className="mb-6 flex items-center gap-2 whitespace-nowrap px-2 text-lg font-extrabold text-red-600"><img src="/icon.svg" alt="" className="h-8 w-8" />Smart Response</Link>
        <nav className="flex-1 space-y-1">
          {menu.all.map((p) => (
            <NavLink key={p} to={p} className={sidebarCls}><span className="w-6 text-center text-lg">{ITEMS[p][1]}</span>{p === '/report/new' ? 'Report Emergency' : ITEMS[p][0]}{p === '/messages' && chatUnread > 0 && <span className="ml-auto rounded-full bg-red-600 px-2 text-xs font-bold text-white">{chatUnread}</span>}</NavLink>
          ))}
          <NavLink to="/notifications" className={sidebarCls}><span className="w-6 text-center text-lg">🔔</span>Notifications{unread > 0 && <span className="ml-auto rounded-full bg-red-600 px-2 text-xs font-bold text-white">{unread}</span>}</NavLink>
        </nav>
        <div className="mt-4 rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white">{initials}</span>
            <div className="min-w-0"><p className="truncate text-sm font-semibold">{user.name}</p><p className="text-xs capitalize text-slate-500">{user.role}</p></div>
          </div>
          <button onClick={doLogout} className="mt-3 w-full rounded-lg border border-slate-300 bg-white py-2 text-sm font-medium hover:bg-slate-100">Log out</button>
        </div>
      </aside>

      <div className="min-w-0 flex-1">
        {/* ===== Top bar ===== */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200 bg-white/90 px-4 py-2.5 backdrop-blur pt-[max(0.625rem,env(safe-area-inset-top))] md:px-8">
          <Link to="/" className="flex items-center gap-2 text-lg font-extrabold text-red-600 md:hidden"><img src="/icon.svg" alt="" className="h-8 w-8" />Smart Response</Link>
          <p className="hidden text-sm text-slate-500 md:block">Welcome back, <b className="text-slate-800">{user.name}</b></p>
          <div className="flex items-center gap-2">
            <Link to="/messages" aria-label="Chat" className="relative flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-lg hover:bg-slate-100">
              💬{chatUnread > 0 && <span className="absolute -right-1 -top-1 min-w-5 rounded-full bg-red-600 px-1 text-center text-[11px] font-bold leading-5 text-white">{chatUnread > 9 ? '9+' : chatUnread}</span>}
            </Link>
            <Bell />
            <button onClick={() => setSheet(true)} aria-label="Account" className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 text-sm font-bold text-white md:hidden">{initials}</button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl p-4 pb-28 md:p-8 md:pb-10">{children}</main>
      </div>

      {/* ===== Mobile bottom navigation ===== */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden">
        <ul className="mx-auto flex max-w-lg items-end justify-around px-1">
          {slots.map((s) =>
            s.type === 'fab' && location.pathname !== '/report/new' ? (
              <li key="fab" className="-mt-6">
                <Link to={s.path} aria-label="Report emergency" className="pulse-ring flex h-16 w-16 flex-col items-center justify-center rounded-full border-4 border-white bg-red-600 text-2xl text-white shadow-lg">🚨<span className="-mt-0.5 text-[10px] font-bold">SOS</span></Link>
              </li>
            ) : (
              <li key={s.path} className="flex-1">
                <NavLink to={s.path} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${isActive ? 'text-red-600' : 'text-slate-500'}`}>
                  <span className="text-xl leading-6">{ITEMS[s.path][1]}</span>{ITEMS[s.path][0]}
                </NavLink>
              </li>
            )
          )}
          <li className="flex-1">
            <button onClick={() => setSheet(true)} className="flex w-full flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-slate-500">
              <span className="text-xl leading-6">☰</span>More
            </button>
          </li>
        </ul>
      </nav>

      <ChatWidget />

      {/* ===== Mobile "More" sheet ===== */}
      {sheet && (
        <div className="fixed inset-0 z-50 md:hidden" onClick={() => setSheet(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="sheet-up absolute inset-x-0 bottom-0 rounded-t-3xl bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-300" />
            <div className="mb-4 flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-600 font-bold text-white">{initials}</span>
              <div><p className="font-semibold">{user.name}</p><p className="text-sm capitalize text-slate-500">{user.role}</p></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[...inSheet, '/notifications'].map((p) => (
                <Link key={p} to={p} className="flex flex-col items-center gap-1 rounded-2xl bg-slate-50 py-4 text-xs font-medium text-slate-700 active:bg-slate-100">
                  <span className="text-2xl">{ITEMS[p][1]}</span>{ITEMS[p][0]}{p === '/notifications' && unread > 0 ? ` (${unread})` : ''}
                </Link>
              ))}
            </div>
            <button onClick={doLogout} className="mt-5 w-full rounded-xl bg-slate-900 py-3 text-sm font-semibold text-white">Log out</button>
          </div>
        </div>
      )}
    </div>
  );
}
