import { Link } from 'react-router-dom';

// Shared frame for Login / Register: brand panel on desktop, clean card on phones
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-screen md:grid md:grid-cols-2">
      <div className="hidden bg-linear-to-br from-red-600 via-red-700 to-slate-900 p-12 text-white md:flex md:flex-col md:justify-between">
        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold"><img src="/icon.svg" alt="" className="h-9 w-9" />Smart Response</Link>
        <div>
          <h2 className="text-4xl font-extrabold leading-tight">Faster reporting.<br />Better coordination.</h2>
          <p className="mt-4 max-w-sm text-red-100">Connecting citizens, coordinators, responders and volunteers on one platform.</p>
        </div>
        <p className="text-xs text-red-200">Academic prototype · does not replace 119 / 110</p>
      </div>
      <div className="flex min-h-screen flex-col justify-center bg-white px-5 py-10 md:min-h-0 md:bg-slate-50">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mb-6 flex items-center gap-2 text-xl font-extrabold text-red-600 md:hidden"><img src="/icon.svg" alt="" className="h-9 w-9" />Smart Response</Link>
          <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
          <p className="mb-6 text-sm text-slate-500">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
