// MODULE 6 - Coordinators browse volunteers by availability, district and skill
import { useEffect, useState } from 'react';
import api from '../../api';
import { Card, Empty, PageTitle, fmtDate, input } from '../../components/ui';

const tone = { available: 'bg-green-100 text-green-800', busy: 'bg-amber-100 text-amber-800', offline: 'bg-slate-200 text-slate-600' };

export default function VolunteerList() {
  const [list, setList] = useState([]);
  const [f, setF] = useState({ availability: '', district: '', skill: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  useEffect(() => { api.get('/volunteers', { params: f }).then((r) => setList(r.data.volunteers)); }, [f]);

  return (
    <>
      <PageTitle title="Volunteers" subtitle="Find available people with the right skills" />
      <Card className="mb-4 grid gap-3 md:grid-cols-3">
        <select className={input} value={f.availability} onChange={set('availability')}>
          <option value="">Any availability</option>{['available', 'busy', 'offline'].map((a) => <option key={a}>{a}</option>)}
        </select>
        <input className={input} placeholder="District" value={f.district} onChange={set('district')} />
        <input className={input} placeholder="Skill (e.g. first aid)" value={f.skill} onChange={set('skill')} />
      </Card>
      {list.length === 0 ? <Card><Empty>No volunteers found.</Empty></Card> : (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((v) => (
            <Card key={v._id}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{v.user?.name}</p>
                  <a className="text-sm text-red-600" href={`tel:${v.user?.phone}`}>{v.user?.phone}</a>
                  <p className="text-xs text-slate-400">{v.district || 'No district'} · updated {fmtDate(v.updatedAt)}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${tone[v.availability]}`}>{v.availability}</span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1">{v.skills.map((s) => <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-xs">{s}</span>)}</div>
              {v.notes && <p className="mt-2 text-sm text-slate-600">{v.notes}</p>}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
