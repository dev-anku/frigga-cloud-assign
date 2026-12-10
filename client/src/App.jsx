import { useEffect, useState } from 'react';
import { getHealth } from './api/health.js';

const STATUS_STYLES = {
  loading: 'border-slate-200 bg-white text-slate-600',
  ok: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  error: 'border-rose-200 bg-rose-50 text-rose-700',
};

const DOT_STYLES = {
  loading: 'bg-slate-400 animate-pulse',
  ok: 'bg-emerald-500',
  error: 'bg-rose-500',
};

export default function App() {
  const [status, setStatus] = useState({
    state: 'loading',
    message: 'Checking API connection...',
  });

  useEffect(() => {
    let cancelled = false;

    getHealth()
      .then((payload) => {
        if (cancelled) return;
        setStatus({
          state: 'ok',
          message: `${payload.message} (db: ${payload.data.database})`,
        });
      })
      .catch((error) => {
        if (cancelled) return;
        setStatus({ state: 'error', message: error.message });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6 py-16">
        <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
          MERN scaffold
        </span>

        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">JobTrail</h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">
          Track every job application, move it through your hiring pipeline, and never miss a
          follow-up again.
        </p>

        <div
          className={`mt-10 flex items-center gap-3 rounded-xl border px-5 py-4 text-sm font-medium ${STATUS_STYLES[status.state]}`}
          role="status"
        >
          <span className={`h-2.5 w-2.5 rounded-full ${DOT_STYLES[status.state]}`} />
          <span>{status.message}</span>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {[
            { title: 'Auth', body: 'JWT accounts with private per-user data.' },
            { title: 'Pipeline', body: 'Wishlist to offer with status history.' },
            { title: 'Insights', body: 'Dashboard stats and follow-up reminders.' },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold">{item.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{item.body}</p>
            </div>
          ))}
        </div>

        <p className="mt-10 text-xs text-slate-400">
          Phase 1 complete: frontend, API, and database wiring are in place.
        </p>
      </div>
    </main>
  );
}
