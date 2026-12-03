export const STATUS_LABEL = {
  submitted: 'Submitted', assigned: 'Assigned', in_progress: 'In Progress',
  resolved: 'Resolved', rejected: 'Rejected', cancelled: 'Cancelled',
};
const statusColor = {
  submitted: 'bg-amber-100 text-amber-800', assigned: 'bg-blue-100 text-blue-800', in_progress: 'bg-indigo-100 text-indigo-800',
  resolved: 'bg-green-100 text-green-800', rejected: 'bg-slate-200 text-slate-700', cancelled: 'bg-slate-200 text-slate-700',
};
const prioColor = {
  low: 'bg-slate-100 text-slate-700', medium: 'bg-yellow-100 text-yellow-800',
  high: 'bg-orange-100 text-orange-800', critical: 'bg-red-100 text-red-800',
};

export const StatusBadge = ({ status }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusColor[status] || ''}`}>{STATUS_LABEL[status] || status}</span>
);

export const PriorityBadge = ({ level }) => (
  <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${prioColor[level] || ''}`}>{level}</span>
);

export const TYPE_ICON = { accident: '🚗', fire: '🔥', flood: '🌊', medical: '🩺', other: '⚠️' };
