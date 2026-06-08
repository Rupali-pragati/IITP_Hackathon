import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Layout from '../components/Layout';
import { ScoreBarChart, ScoreRadarChart, ScoreRing } from '../components/ScoreChart';
import { reportAPI } from '../api';

export default function Feedback() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    reportAPI.get(id)
      .then((res) => setReport(res.data))
      .catch(() => setError('Failed to load report'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <Layout>
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary-500 border-t-transparent" />
        </div>
      </Layout>
    );
  }

  if (error || !report) {
    return (
      <Layout>
        <div className="mx-auto max-w-2xl px-4 py-16 text-center">
          <p className="text-red-500">{error || 'Report not found'}</p>
          <Link to="/dashboard" className="btn-primary mt-4 inline-block">Back to Dashboard</Link>
        </div>
      </Layout>
    );
  }

  const scores = {
    technical: report.technical_score || 0,
    communication: report.communication_score || 0,
    confidence: report.confidence_score || 0,
    overall: report.overall_score || 0,
  };

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold sm:text-3xl">Interview Feedback</h1>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              {report.role} · {report.type} · {report.level}
            </p>
          </div>
          <Link to="/dashboard" className="btn-secondary">Back to Dashboard</Link>
        </div>

        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="card flex justify-center">
            <ScoreRing score={scores.technical} label="Technical" color="primary" />
          </div>
          <div className="card flex justify-center">
            <ScoreRing score={scores.communication} label="Communication" color="accent" />
          </div>
          <div className="card flex justify-center">
            <ScoreRing score={scores.confidence} label="Confidence" color="amber" />
          </div>
          <div className="card flex justify-center">
            <ScoreRing score={scores.overall} label="Overall" color="green" />
          </div>
        </div>

        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <div className="card">
            <h2 className="mb-4 text-lg font-semibold">Score Breakdown</h2>
            <ScoreBarChart scores={scores} />
          </div>
          <div className="card">
            <h2 className="mb-4 text-lg font-semibold">Performance Radar</h2>
            <ScoreRadarChart scores={scores} />
          </div>
        </div>

        <div className="card mb-8">
          <h2 className="mb-4 text-lg font-semibold">AI Feedback</h2>
          <p className="leading-relaxed text-slate-600 dark:text-slate-400">{report.feedback}</p>
        </div>

        {report.improvement_suggestions?.length > 0 && (
          <div className="card mb-8">
            <h2 className="mb-4 text-lg font-semibold">Improvement Suggestions</h2>
            <ul className="space-y-3">
              {report.improvement_suggestions.map((suggestion, i) => (
                <li key={i} className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary-500/10 text-xs font-bold text-primary-600 dark:text-primary-400">
                    {i + 1}
                  </span>
                  {suggestion}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="card">
          <h2 className="mb-4 text-lg font-semibold">Q&A Review</h2>
          <div className="space-y-6">
            {report.questions.map((q, i) => (
              <div key={q.id} className="border-b border-slate-200 pb-6 last:border-0 last:pb-0 dark:border-slate-800">
                <div className="mb-2 flex items-center gap-2">
                  <span className="text-xs font-bold text-primary-600 dark:text-primary-400">Q{i + 1}</span>
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">{q.category}</span>
                </div>
                <p className="font-medium">{q.question_text}</p>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  {q.answer_text || <span className="italic text-slate-400">No answer provided</span>}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
