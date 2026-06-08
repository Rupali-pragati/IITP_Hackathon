import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/Layout';
import StepIndicator from '../components/StepIndicator';
import { interviewAPI, resumeAPI } from '../api';

const ROLES = [
  'Python Developer', 'Full Stack Developer', 'Frontend Developer', 'Backend Developer',
  'Data Scientist', 'DevOps Engineer', 'Software Engineer', 'Java Developer',
  'React Developer', 'Machine Learning Engineer',
];

const LEVELS = ['Fresher', 'Junior', 'Mid-Level', 'Senior'];

const TYPES = [
  { value: 'HR', label: 'HR Interview', desc: 'Behavioral & culture-fit questions tailored to your resume' },
  { value: 'Technical', label: 'Technical Interview', desc: 'Skill-based questions from your resume & role' },
  { value: 'Mixed', label: 'Mixed Interview', desc: 'Balanced HR + technical, personalized to your profile' },
];

const MODES = [
  { value: 'verbal', label: 'Verbal AI Interview', desc: 'AI avatar Alex conducts a live verbal session with camera & mic', badge: 'Recommended' },
  { value: 'text', label: 'Text Interview', desc: 'Read questions and type your answers at your own pace', badge: null },
];

export default function CreateInterview() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState('Python Developer');
  const [experienceLevel, setExperienceLevel] = useState('Fresher');
  const [interviewType, setInterviewType] = useState('Mixed');
  const [interviewMode, setInterviewMode] = useState('verbal');
  const [resume, setResume] = useState(null);
  const [existingResumes, setExistingResumes] = useState([]);
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    resumeAPI.list().then((res) => setExistingResumes(res.data)).catch(() => {});
  }, []);

  const handleUploadResume = async () => {
    if (!file) return;
    setUploading(true);
    setScanning(true);
    setError('');
    try {
      const res = await resumeAPI.upload(file);
      setResume(res.data);
      setFile(null);
      setExistingResumes((prev) => [
        { id: res.data.id, filename: res.data.filename, skills: res.data.skills, uploaded_at: res.data.uploaded_at },
        ...prev,
      ]);
    } catch (err) {
      setError(err.response?.data?.detail || 'Resume upload failed');
    } finally {
      setUploading(false);
      setScanning(false);
    }
  };

  const handleSelectResume = async (id) => {
    setScanning(true);
    setError('');
    try {
      const res = await resumeAPI.get(id);
      setResume(res.data);
    } catch {
      setError('Failed to load resume');
    } finally {
      setScanning(false);
    }
  };

  const handleLaunch = async () => {
    if (!resume) {
      setError('Please upload or select a resume first');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const createRes = await interviewAPI.create({
        role,
        experience_level: experienceLevel,
        interview_type: interviewType,
        interview_mode: interviewMode,
        resume_id: resume.id,
      });
      const interviewId = createRes.data.id;
      await interviewAPI.generateQuestions({
        interview_id: interviewId,
        role,
        experience_level: experienceLevel,
        interview_type: interviewType,
        resume_id: resume.id,
      });
      navigate(interviewMode === 'verbal' ? `/interview/${interviewId}/verbal` : `/interview/${interviewId}`);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create interview');
    } finally {
      setLoading(false);
    }
  };

  const canProceedStep2 = !!resume && !scanning;
  const skills = resume?.skills?.split(',').map((s) => s.trim()).filter(Boolean) || [];

  return (
    <Layout>
      <div className="pro-bg min-h-screen">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="mb-2 text-center">
            <span className="pro-badge">AI Interview Wizard</span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Prepare Your <span className="gradient-text">Mock Interview</span>
            </h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Upload your resume — AI scans it and generates personalized questions for your role
            </p>
          </div>

          <StepIndicator currentStep={step} />

          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600 dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Step 1: Role */}
          {step === 1 && (
            <div className="pro-card animate-slide-up">
              <h2 className="pro-section-title">Select Target Job Role</h2>
              <p className="pro-section-desc">Choose the position you&apos;re interviewing for</p>
              <div className="mt-6 grid gap-2 sm:grid-cols-2">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRole(r)}
                    className={`pro-select-btn ${role === r ? 'pro-select-btn-active' : ''}`}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="mt-8 flex justify-end">
                <button type="button" onClick={() => setStep(2)} className="btn-primary px-8">
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Resume */}
          {step === 2 && (
            <div className="pro-card animate-slide-up">
              <h2 className="pro-section-title">Upload & Scan Resume</h2>
              <p className="pro-section-desc">
                AI will analyze your resume to generate questions about your skills, projects & experience
              </p>

              <div className="mt-6 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50/50 p-8 text-center dark:border-slate-700 dark:bg-slate-800/30">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-500/10">
                  <svg className="h-7 w-7 text-primary-600 dark:text-primary-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <p className="font-semibold">Upload PDF Resume</p>
                <p className="mt-1 text-sm text-slate-500">Max 10MB · PDF only</p>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={(e) => setFile(e.target.files[0])}
                  className="mx-auto mt-4 block text-sm"
                />
                {file && (
                  <p className="mt-2 text-sm text-primary-600 dark:text-primary-400">{file.name}</p>
                )}
                <button
                  type="button"
                  onClick={handleUploadResume}
                  disabled={!file || uploading}
                  className="btn-primary mt-4"
                >
                  {uploading ? 'Scanning Resume...' : 'Upload & AI Scan'}
                </button>
              </div>

              {existingResumes.length > 0 && (
                <div className="mt-6">
                  <p className="mb-3 text-sm font-semibold text-slate-600 dark:text-slate-400">Or select a previous resume</p>
                  <div className="space-y-2">
                    {existingResumes.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => handleSelectResume(r.id)}
                        className={`pro-select-btn w-full text-left ${resume?.id === r.id ? 'pro-select-btn-active' : ''}`}
                      >
                        <span className="font-medium">{r.filename}</span>
                        <span className="ml-2 text-xs text-slate-500">
                          {new Date(r.uploaded_at).toLocaleDateString()}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {scanning && (
                <div className="mt-6 flex items-center gap-3 rounded-xl bg-primary-500/10 p-4">
                  <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary-500 border-t-transparent" />
                  <span className="text-sm font-medium text-primary-700 dark:text-primary-300">AI scanning resume...</span>
                </div>
              )}

              {resume && !scanning && (
                <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-800 dark:bg-emerald-900/20">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="font-semibold">Resume scanned successfully</span>
                  </div>
                  <p className="mt-3 text-sm font-medium">{resume.filename}</p>
                  {skills.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {skills.slice(0, 8).map((s) => (
                        <span key={s} className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 shadow-sm dark:bg-slate-800 dark:text-slate-300">
                          {s}
                        </span>
                      ))}
                      {skills.length > 8 && (
                        <span className="text-xs text-slate-500">+{skills.length - 8} more</span>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(1)} className="btn-secondary">← Back</button>
                <button type="button" onClick={() => setStep(3)} disabled={!canProceedStep2} className="btn-primary px-8 disabled:opacity-50">
                  Continue →
                </button>
              </div>
            </div>
          )}

          {/* Step 3: Configure */}
          {step === 3 && (
            <div className="pro-card animate-slide-up space-y-8">
              <div>
                <h2 className="pro-section-title">Interview Configuration</h2>
                <p className="pro-section-desc">Customize your session for {role}</p>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold">Experience Level</label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {LEVELS.map((l) => (
                    <button key={l} type="button" onClick={() => setExperienceLevel(l)}
                      className={`pro-select-btn ${experienceLevel === l ? 'pro-select-btn-active' : ''}`}>{l}</button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold">Interview Type</label>
                <div className="space-y-2">
                  {TYPES.map((t) => (
                    <button key={t.value} type="button" onClick={() => setInterviewType(t.value)}
                      className={`pro-select-btn w-full text-left ${interviewType === t.value ? 'pro-select-btn-active' : ''}`}>
                      <p className="font-semibold">{t.label}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{t.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold">Interview Mode</label>
                <div className="grid gap-2 sm:grid-cols-2">
                  {MODES.map((m) => (
                    <button key={m.value} type="button" onClick={() => setInterviewMode(m.value)}
                      className={`pro-select-btn text-left ${interviewMode === m.value ? 'pro-select-btn-active' : ''}`}>
                      <div className="flex items-center gap-2">
                        <p className="font-semibold">{m.label}</p>
                        {m.badge && <span className="pro-badge text-[10px]">{m.badge}</span>}
                      </div>
                      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{m.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <button type="button" onClick={() => setStep(2)} className="btn-secondary">← Back</button>
                <button type="button" onClick={() => setStep(4)} className="btn-primary px-8">Review →</button>
              </div>
            </div>
          )}

          {/* Step 4: Review & Launch */}
          {step === 4 && (
            <div className="pro-card animate-slide-up">
              <h2 className="pro-section-title">Review & Launch</h2>
              <p className="pro-section-desc">AI will generate 10 personalized questions from your resume</p>

              <div className="mt-6 space-y-4">
                <div className="pro-summary-row">
                  <span className="text-slate-500">Job Role</span>
                  <span className="font-semibold">{role}</span>
                </div>
                <div className="pro-summary-row">
                  <span className="text-slate-500">Resume</span>
                  <span className="font-semibold">{resume?.filename}</span>
                </div>
                <div className="pro-summary-row">
                  <span className="text-slate-500">Skills Detected</span>
                  <span className="font-semibold">{skills.length} skills</span>
                </div>
                <div className="pro-summary-row">
                  <span className="text-slate-500">Experience</span>
                  <span className="font-semibold">{experienceLevel}</span>
                </div>
                <div className="pro-summary-row">
                  <span className="text-slate-500">Type</span>
                  <span className="font-semibold">{interviewType}</span>
                </div>
                <div className="pro-summary-row">
                  <span className="text-slate-500">Mode</span>
                  <span className="font-semibold">{interviewMode === 'verbal' ? 'Verbal AI Interview' : 'Text Interview'}</span>
                </div>
              </div>

              {skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {skills.map((s) => (
                    <span key={s} className="rounded-full bg-primary-500/10 px-3 py-1 text-xs font-medium text-primary-700 dark:text-primary-300">
                      {s}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800/50 dark:text-slate-400">
                Questions will reference your resume skills, projects, and experience combined with the {role} job requirements.
              </div>

              <div className="mt-8 flex justify-between">
                <button type="button" onClick={() => setStep(3)} className="btn-secondary">← Back</button>
                <button type="button" onClick={handleLaunch} disabled={loading} className="btn-primary px-8 py-3 text-base">
                  {loading ? 'Generating Questions...' : 'Launch Interview →'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
