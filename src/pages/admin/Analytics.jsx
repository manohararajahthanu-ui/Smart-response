// MODULE 6 - Analytics dashboard (data visualisation)
import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import api, { errMsg } from '../../api';
import { Alert, Card, PageTitle, Stat } from '../../components/ui';

const COLORS = ['#dc2626', '#ea580c', '#ca8a04', '#2563eb', '#16a34a', '#64748b'];
const toArr = (o = {}) => Object.entries(o).map(([name, value]) => ({ name: name.replace('_', ' '), value }));

export default function Analytics() {
  const [d, setD] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/analytics/summary').then((r) => setD(r.data)).catch((e) => setError(errMsg(e))); }, []);
  if (!d) return <Alert>{error || 'Loading...'}</Alert>;

  return (
    <>
      <PageTitle title="Analytics" subtitle="Overview of emergency activity" />
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-5">
        <Stat label="Total reports" value={d.total} />
        <Stat label="Active now" value={d.active} tone="red" />
        <Stat label="Avg resolution (h)" value={d.avgResolutionHours} tone="blue" />
        <Stat label="Responders" value={d.responders} tone="indigo" />
        <Stat label="Volunteers free" value={d.volunteersAvailable} tone="green" />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="mb-3 font-semibold">Reports - last 7 days</h2>
          <div className="h-64"><ResponsiveContainer>
            <LineChart data={d.last7Days}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" tickFormatter={(v) => v.slice(5)} /><YAxis allowDecimals={false} /><Tooltip />
              <Line type="monotone" dataKey="count" stroke="#dc2626" strokeWidth={2} name="Reports" /></LineChart>
          </ResponsiveContainer></div>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">By emergency type</h2>
          <div className="h-64"><ResponsiveContainer>
            <PieChart><Pie data={toArr(d.byType)} dataKey="value" nameKey="name" outerRadius={90} label>
              {toArr(d.byType).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /><Legend /></PieChart>
          </ResponsiveContainer></div>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">By status</h2>
          <div className="h-64"><ResponsiveContainer>
            <BarChart data={toArr(d.byStatus)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="value" fill="#2563eb" name="Reports" /></BarChart>
          </ResponsiveContainer></div>
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">By severity</h2>
          <div className="h-64"><ResponsiveContainer>
            <BarChart data={toArr(d.bySeverity)}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip />
              <Bar dataKey="value" name="Reports">{toArr(d.bySeverity).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar></BarChart>
          </ResponsiveContainer></div>
        </Card>
      </div>
    </>
  );
}
