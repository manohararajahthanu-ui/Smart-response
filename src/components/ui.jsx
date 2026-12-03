// Small shared UI pieces so every page looks consistent
export const btn = 'inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-sm font-semibold transition active:scale-[.98] disabled:opacity-50 md:min-h-10 ';
export const btnPrimary = btn + 'bg-red-600 text-white shadow-sm hover:bg-red-700';
export const btnGhost = btn + 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100';
export const btnDanger = btn + 'bg-slate-800 text-white hover:bg-slate-900';
export const input = 'w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-100 md:min-h-10';
export const label = 'mb-1 block text-sm font-medium text-slate-700';

export const Card = ({ children, className = '' }) => (
  <div className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:p-5 ${className}`}>{children}</div>
);

export const PageTitle = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div>
      <h1 className="text-xl font-bold text-slate-900 md:text-2xl">{title}</h1>
      {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

export const Alert = ({ type = 'error', children }) =>
  children ? (
    <div className={`mb-4 rounded-lg px-4 py-2 text-sm ${type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>{children}</div>
  ) : null;

export const Empty = ({ children }) => <p className="py-10 text-center text-sm text-slate-400">{children}</p>;

const toneCls = { slate: 'text-slate-700', red: 'text-red-600', green: 'text-green-600', blue: 'text-blue-600', amber: 'text-amber-600', indigo: 'text-indigo-600' };
export const Stat = ({ label: l, value, tone = 'slate' }) => (
  <Card>
    <p className="text-xs uppercase tracking-wide text-slate-500">{l}</p>
    <p className={`mt-1 text-3xl font-bold ${toneCls[tone]}`}>{value}</p>
  </Card>
);

export const fmtDate = (d) => new Date(d).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
