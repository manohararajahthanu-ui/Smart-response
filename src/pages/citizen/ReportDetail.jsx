// MODULE 2 - Single report with status timeline (Submitted -> Assigned -> In Progress -> Resolved)
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../../api';
import MapView from '../../components/MapView';
import Timeline from '../../components/Timeline';
import PhotoView from '../../components/PhotoView';
import { Alert, Card, PageTitle, btnDanger, fmtDate } from '../../components/ui';
import { PriorityBadge, StatusBadge, TYPE_ICON } from '../../components/StatusBadge';

export default function ReportDetail() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get(`/reports/${id}`).then((r) => setReport(r.data.report)).catch((e) => setError(errMsg(e)));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [id]);

  const cancel = async () => {
    if (!confirm('Cancel this report?')) return;
    try { const r = await api.patch(`/reports/${id}/cancel`); setReport({ ...report, ...r.data.report }); }
    catch (e) { setError(errMsg(e)); }
  };

  if (!report) return <Alert>{error || 'Loading...'}</Alert>;
  return (
    <>
      <PageTitle title={`${TYPE_ICON[report.type]} ${report.type[0].toUpperCase() + report.type.slice(1)} report`} subtitle={`Submitted ${fmtDate(report.createdAt)}`}
        action={<Link to="/reports" className="text-sm text-red-600">← Back to reports</Link>} />
      <Alert>{error}</Alert>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-4">
          <Card>
            <div className="mb-3 flex gap-2"><StatusBadge status={report.status} /><PriorityBadge level={report.priority} /></div>
            <p className="mb-3 text-slate-700">{report.description}</p>
            {report.location.address && <p className="text-sm text-slate-500">📍 {report.location.address}</p>}
            {report.assignedResponder && <p className="mt-2 text-sm">🚑 Responder: <b>{report.assignedResponder.name}</b> · <a className="text-red-600" href={`tel:${report.assignedResponder.phone}`}>{report.assignedResponder.phone}</a></p>}
            <PhotoView src={report.photo} alt="Report photo" />
            {report.status === 'submitted' && report.reporter && <button className={`${btnDanger} mt-4`} onClick={cancel}>Cancel report</button>}
          </Card>
          <Card><h2 className="mb-4 font-semibold">Progress</h2><Timeline items={report.timeline} /></Card>
        </div>
        <MapView center={[report.location.lat, report.location.lng]} zoom={15} height="min(60vh, 420px)"
          markers={[{ id: 'r', lat: report.location.lat, lng: report.location.lng, color: report.priority, title: report.type, body: report.location.address || '' }]} />
      </div>
    </>
  );
}
