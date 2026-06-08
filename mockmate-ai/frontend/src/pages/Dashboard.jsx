import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout';
import { dashboardAPI } from '../api';

function StatCard({ title, value, subtitle, icon, accent }) {
  return (
    <div className="pro-stat-card">
      <div className={`absolute -right-4 -top-4 h-24 w-24 rounded-full ${accent} opacity-20 blur-2xl`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
          <p className="mt-2 text-3xl font-extrabold tracking-tight">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-500/10 text-primary-600 dark:text-primary-400">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    dashboardAPI.get()
      .then((res) => setData(res.data))
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="pro-bg mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="pro-badge">Overview</span>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight">Dashboard</h1>
            <p className="mt-1 text-slate-600 dark:text-slate-400">Track your interview preparation progress</p>
          </div>
          <Link to="/interview/create" className="btn-primary px-6 py-3">
            + New Interview
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-900/20 dark:text-red-400">{error}</div>
        )}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard accent="bg-primary-500"
            title="Total Interviews"
            value={data?.total_interviews ?? 0}
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
          />
          <StatCard accent="bg-accent-500"
            title="Total Questions"
            value={data?.total_questions ?? 0}
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>}
          />
          <StatCard accent="bg-emerald-500"
            title="Average Score"
            value={data?.average_score ? `${data.average_score}%` : '—'}
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>}
          />
          <StatCard accent="bg-amber-500"
            title="Best Score"
            value={data?.best_score ? `${data.best_score}%` : '—'}
            icon={<svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>}
          />
        </div>

        <div className="pro-card mt-8">
          <h2 className="mb-1 text-lg font-bold">Recent Activity</h2>
          <p className="mb-6 text-sm text-slate-500">Your latest interview sessions</p>
          {data?.recent_interviews?.length > 0 ? (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {data.recent_interviews.map((interview) => (
                <div key={interview.id} className="flex flex-wrap items-center justify-between gap-4 py-4 first:pt-0 last:pb-0">
                  <div>
                    <p className="font-medium">{interview.role}</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {interview.type} · {interview.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    {interview.overall_score != null && (
                      <span className="rounded-full bg-primary-500/10 px-3 py-1 text-sm font-semibold text-primary-600 dark:text-primary-400">
                        {interview.overall_score}%
                      </span>
                    )}
                    {interview.status === 'completed' ? (
                      <Link to={`/feedback/${interview.id}`} className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400">
                        View Report
                      </Link>
                    ) : (
                      <Link
                        to={interview.mode === 'verbal' ? `/interview/${interview.id}/verbal` : `/interview/${interview.id}`}
                        className="text-sm font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400"
                      >
                        Continue
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center text-slate-500 dark:text-slate-400">
              <p>No interviews yet. Start your first mock interview!</p>
              <Link to="/interview/create" className="btn-primary mt-4 inline-block">
                Create Interview
              </Link>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
