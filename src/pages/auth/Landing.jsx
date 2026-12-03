// Public home page (shown to visitors who are not signed in)
import { Link } from 'react-router-dom';

const FEATURES = [
  ['🚨', 'Report in seconds', 'Pick the emergency type, pin the exact spot on the map and add a photo - in just a few taps.'],
  ['🗺️', 'Live incident map', 'Coordinators and responders see every active incident on one map, colour-coded by priority.'],
  ['🚑', 'Fast coordination', 'Incidents are prioritised and assigned to the nearest free responder with one click.'],
  ['🔔', 'Real-time updates', 'Get a notification every time your report moves from Submitted to In Progress to Resolved.'],
  ['🤝', 'Volunteer network', 'Trained volunteers register their skills and availability so help can be organised quickly.'],
  ['🏥', 'Resources & first aid', 'Find nearby hospitals, shelters and simple first-aid steps while you wait for help.'],
];

const STEPS = [
  ['1', 'Report', 'A citizen submits an emergency with location and details.'],
  ['2', 'Prioritise', 'A coordinator reviews it and sets the priority.'],
  ['3', 'Assign', 'The right responder is assigned and notified instantly.'],
  ['4', 'Resolve', 'Progress is updated live until the case is closed.'],
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* nav */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/90 pt-[env(safe-area-inset-top)] backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 whitespace-nowrap text-base font-extrabold text-red-600 sm:text-lg"><img src="/icon.svg" alt="" className="h-8 w-8" />Smart Response</Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link to="/login" className="whitespace-nowrap rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 sm:px-4">Sign in</Link>
            <Link to="/register" className="whitespace-nowrap rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 sm:px-4">Get started</Link>
          </nav>
        </div>
      </header>

      {/* hero */}
      <section className="bg-linear-to-br from-red-600 via-red-700 to-slate-900 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-14 md:grid-cols-2 md:py-24">
          <div>
            <span className="mb-4 inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-semibold tracking-wide">EMERGENCY REPORTING PLATFORM</span>
            <h1 className="text-4xl font-extrabold leading-tight md:text-5xl">Report an emergency.<br />Get coordinated help.</h1>
            <p className="mt-4 max-w-md text-base text-red-100 md:text-lg">One platform that connects citizens, coordinators, responders and volunteers - so help reaches people faster.</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="rounded-xl bg-white px-6 py-3.5 text-center text-base font-bold text-red-700 shadow-lg hover:bg-red-50">🚨 Report an emergency</Link>
              <Link to="/login" className="rounded-xl border border-white/40 px-6 py-3.5 text-center text-base font-semibold text-white hover:bg-white/10">Sign in</Link>
            </div>
          </div>
          <div className="rounded-3xl bg-white/10 p-5 backdrop-blur md:p-7">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-red-100">In a life-threatening emergency, call first</p>
            <div className="grid gap-3 sm:grid-cols-2">
              <a href="tel:119" className="rounded-2xl bg-white p-4 text-slate-900 shadow hover:bg-red-50"><p className="text-3xl font-extrabold text-red-600">119</p><p className="text-sm font-medium">Police emergency</p></a>
              <a href="tel:110" className="rounded-2xl bg-white p-4 text-slate-900 shadow hover:bg-red-50"><p className="text-3xl font-extrabold text-red-600">110</p><p className="text-sm font-medium">Fire & ambulance</p></a>
            </div>
            <p className="mt-3 text-xs text-red-100">Smart Response is an academic prototype and does not replace official emergency numbers.</p>
          </div>
        </div>
      </section>

      {/* features */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Everything needed to respond faster</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-slate-500">Built for phones first, so it works wherever an emergency happens.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(([icon, title, text]) => (
            <div key={title} className="rounded-2xl border border-slate-200 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-2xl">{icon}</span>
              <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
              <p className="mt-1 text-sm text-slate-600">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* how it works */}
      <section className="bg-slate-50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">How it works</h2>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map(([n, title, text]) => (
              <div key={n} className="rounded-2xl bg-white p-5 shadow-sm">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-red-600 font-bold text-white">{n}</span>
                <h3 className="mt-3 font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-slate-600">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* roles */}
      <section className="mx-auto max-w-6xl px-4 py-14">
        <h2 className="text-center text-2xl font-bold text-slate-900 md:text-3xl">Built for everyone involved</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[['👤', 'Citizens', 'Report emergencies, track progress and keep emergency contacts ready.'],
            ['🧭', 'Coordinators', 'Review, prioritise and assign incidents from one dashboard.'],
            ['🚑', 'Responders', 'See assigned incidents and update progress from the field.'],
            ['🤝', 'Volunteers', 'Share skills and availability to support the response.']].map(([i, t, d]) => (
            <div key={t} className="rounded-2xl border border-slate-200 p-5 text-center">
              <span className="text-4xl">{i}</span><h3 className="mt-2 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-slate-900 py-12 text-center text-white">
        <h2 className="text-2xl font-bold md:text-3xl">Ready to get started?</h2>
        <p className="mt-2 text-slate-300">Create a free account in under a minute.</p>
        <Link to="/register" className="mt-6 inline-block rounded-xl bg-red-600 px-8 py-3.5 font-bold hover:bg-red-700">Create account</Link>
      </section>

      <footer className="bg-slate-950 px-4 py-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-xs text-slate-400">
        © 2026 Smart Response · Group 2 · Code Vortex · SLIIT Northern Uni
      </footer>
    </div>
  );
}
