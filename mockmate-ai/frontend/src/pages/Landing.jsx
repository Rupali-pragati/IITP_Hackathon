import { Link } from 'react-router-dom';
import Layout from '../components/Layout';

const features = [
  {
    title: 'Resume-Driven Questions',
    description: 'Upload your resume — AI scans skills, projects & experience to generate personalized interview questions for your target role.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
      </svg>
    ),
  },
  {
    title: 'AI Verbal Interview',
    description: 'Practice with AI avatar Alex — live camera, screen sharing, voice Q&A, and real-time speech transcription.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
      </svg>
    ),
  },
  {
    title: 'Performance Analytics',
    description: 'Detailed scoring on technical skills, communication & confidence with actionable improvement recommendations.',
    icon: (
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
];

const steps = [
  { num: '01', title: 'Select Role', desc: 'Choose your target job position' },
  { num: '02', title: 'Upload Resume', desc: 'AI scans your skills & experience' },
  { num: '03', title: 'Practice', desc: 'Verbal or text mock interview' },
  { num: '04', title: 'Get Feedback', desc: 'Scores, insights & improvement tips' },
];

export default function Landing() {
  return (
    <Layout>
      <section className="pro-bg relative overflow-hidden">
        <div className="absolute -top-32 right-1/4 h-[500px] w-[500px] rounded-full bg-primary-500/10 blur-3xl" />
        <div className="absolute bottom-0 left-0 h-96 w-96 rounded-full bg-accent-500/8 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 py-28 sm:px-6 lg:px-8 lg:py-36">
          <div className="mx-auto max-w-4xl text-center animate-fade-in">
            <span className="pro-badge">Enterprise-Grade Interview Prep</span>

            <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-5xl lg:text-6xl">
              Land Your Dream Job with{' '}
              <span className="gradient-text">AI-Powered</span> Mock Interviews
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-600 dark:text-slate-400">
              Upload your resume, pick a role, and let our AI generate personalized questions
              from your actual skills and experience — then practice verbally with a live AI interviewer.
            </p>

            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <Link to="/register" className="btn-primary px-8 py-3.5 text-base">
                Start Free — Upload Resume
              </Link>
              <Link to="/login" className="btn-secondary px-8 py-3.5 text-base">
                Sign In
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-8 text-sm text-slate-500">
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Resume-based questions
              </span>
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Live AI avatar
              </span>
              <span className="flex items-center gap-2">
                <svg className="h-4 w-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>
                Instant feedback
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200/60 bg-white/50 py-16 dark:border-slate-800/60 dark:bg-slate-900/30">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s) => (
              <div key={s.num} className="text-center">
                <span className="text-3xl font-extrabold text-primary-500/30">{s.num}</span>
                <h3 className="mt-2 font-bold">{s.title}</h3>
                <p className="mt-1 text-sm text-slate-500">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Everything You Need to Prepare</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">From resume analysis to verbal practice — one platform</p>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((feature, i) => (
            <div
              key={feature.title}
              className="pro-card group transition hover:border-primary-500/30 hover:shadow-2xl hover:shadow-primary-500/5"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500/10 to-accent-500/10 text-primary-600 transition group-hover:from-primary-500/20 group-hover:to-accent-500/20 dark:text-primary-400">
                {feature.icon}
              </div>
              <h3 className="text-lg font-bold">{feature.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="pro-bg py-20">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-extrabold tracking-tight">Ready to ace your interview?</h2>
          <p className="mt-4 text-slate-600 dark:text-slate-400">
            Upload your resume and get personalized questions in under 2 minutes.
          </p>
          <Link to="/register" className="btn-primary mt-8 inline-block px-10 py-3.5 text-base">
            Create Free Account
          </Link>
        </div>
      </section>
    </Layout>
  );
}
