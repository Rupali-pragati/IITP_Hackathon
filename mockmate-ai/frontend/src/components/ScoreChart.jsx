import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';

export function ScoreBarChart({ scores }) {
  const data = [
    { name: 'Technical', score: scores.technical },
    { name: 'Communication', score: scores.communication },
    { name: 'Confidence', score: scores.confidence },
    { name: 'Overall', score: scores.overall },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
        <XAxis dataKey="name" tick={{ fontSize: 12 }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            border: 'none',
            borderRadius: '8px',
            color: '#fff',
          }}
        />
        <Bar dataKey="score" fill="#6366f1" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScoreRadarChart({ scores }) {
  const data = [
    { subject: 'Technical', score: scores.technical, fullMark: 100 },
    { subject: 'Communication', score: scores.communication, fullMark: 100 },
    { subject: 'Confidence', score: scores.confidence, fullMark: 100 },
    { subject: 'Overall', score: scores.overall, fullMark: 100 },
  ];

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data}>
        <PolarGrid />
        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
        <Radar name="Score" dataKey="score" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} />
        <Tooltip />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function ScoreRing({ score, label, color = 'primary' }) {
  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (score / 100) * circumference;
  const colors = {
    primary: 'stroke-primary-500',
    accent: 'stroke-accent-500',
    green: 'stroke-emerald-500',
    amber: 'stroke-amber-500',
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative h-28 w-28">
        <svg className="h-28 w-28 -rotate-90" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-slate-200 dark:text-slate-700" />
          <circle
            cx="50" cy="50" r="45" fill="none" strokeWidth="8"
            strokeLinecap="round"
            className={colors[color]}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-2xl font-bold">{Math.round(score)}</span>
        </div>
      </div>
      <span className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-400">{label}</span>
    </div>
  );
}
