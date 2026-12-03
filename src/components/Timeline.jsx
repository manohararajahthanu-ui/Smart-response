import { fmtDate } from './ui';
import { STATUS_LABEL } from './StatusBadge';

export default function Timeline({ items = [] }) {
  return (
    <ol className="relative ml-3 border-l border-slate-200">
      {items.map((t, i) => (
        <li key={t._id || i} className="mb-5 ml-5">
          <span className="absolute -left-1.5 mt-1.5 h-3 w-3 rounded-full bg-red-500" />
          <p className="text-sm font-semibold text-slate-800">{STATUS_LABEL[t.status] || t.status}</p>
          {t.note && <p className="text-sm text-slate-600">{t.note}</p>}
          <p className="text-xs text-slate-400">{t.byName ? `${t.byName} · ` : ''}{fmtDate(t.at)}</p>
        </li>
      ))}
    </ol>
  );
}
