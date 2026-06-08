import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import { resumeAPI } from '../api';

export default function ResumeUpload() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [resume, setResume] = useState(null);
  const [resumes, setResumes] = useState([]);

  useEffect(() => {
    resumeAPI.list().then((res) => setResumes(res.data)).catch(() => {});
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setUploading(true);
    setError('');
    try {
      const res = await resumeAPI.upload(file);
      setResume(res.data);
      setResumes((prev) => [{ id: res.data.id, filename: res.data.filename, skills: res.data.skills, uploaded_at: res.data.uploaded_at }, ...prev]);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.detail || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSelectResume = async (id) => {
    try {
      const res = await resumeAPI.get(id);
      setResume(res.data);
    } catch {
      setError('Failed to load resume');
    }
  };

  const handleDelete = async (id) => {
    try {
      await resumeAPI.delete(id);
      setResumes((prev) => prev.filter((r) => r.id !== id));
      if (resume?.id === id) setResume(null);
    } catch {
      setError('Failed to delete resume');
    }
  };

  return (
    <Layout>
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold sm:text-3xl">Resume Upload</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-400">
            Upload your PDF resume to extract skills and experience
          </p>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-900/20 dark:text-red-400">{error}</div>
        )}

        <div className="card mb-8">
          <form onSubmit={handleUpload}>
            <div className="flex flex-col items-center rounded-xl border-2 border-dashed border-slate-300 p-8 dark:border-slate-700">
              <svg className="mb-4 h-12 w-12 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="mb-2 text-sm font-medium">Upload PDF Resume</p>
              <p className="mb-4 text-xs text-slate-500 dark:text-slate-400">Maximum file size: 10MB</p>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className="mb-4 text-sm"
              />
              {file && <p className="mb-4 text-sm text-primary-600 dark:text-primary-400">{file.name}</p>}
              <button type="submit" disabled={!file || uploading} className="btn-primary">
                {uploading ? 'Uploading...' : 'Upload & Analyze'}
              </button>
            </div>
          </form>
        </div>

        {resumes.length > 0 && (
          <div className="card mb-8">
            <h2 className="mb-4 text-lg font-semibold">Your Resumes</h2>
            <div className="space-y-2">
              {resumes.map((r) => (
                <div key={r.id} className="flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700">
                  <button onClick={() => handleSelectResume(r.id)} className="text-left hover:text-primary-600 dark:hover:text-primary-400">
                    <p className="font-medium">{r.filename}</p>
                    <p className="text-xs text-slate-500">{new Date(r.uploaded_at).toLocaleDateString()}</p>
                  </button>
                  <button onClick={() => handleDelete(r.id)} className="text-sm text-red-500 hover:text-red-600">Delete</button>
                </div>
              ))}
            </div>
          </div>
        )}

        {resume && (
          <div className="space-y-6 animate-slide-up">
            <div className="card">
              <h2 className="mb-4 text-lg font-semibold">Extracted Skills</h2>
              <div className="flex flex-wrap gap-2">
                {resume.skills.split(',').map((skill) => (
                  <span key={skill.trim()} className="rounded-full bg-primary-500/10 px-3 py-1 text-sm font-medium text-primary-600 dark:text-primary-400">
                    {skill.trim()}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
              <div className="card">
                <h3 className="mb-3 font-semibold text-emerald-600 dark:text-emerald-400">Education</h3>
                <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{resume.education}</p>
              </div>
              <div className="card">
                <h3 className="mb-3 font-semibold text-amber-600 dark:text-amber-400">Experience</h3>
                <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{resume.experience}</p>
              </div>
            </div>

            <div className="card">
              <h3 className="mb-3 font-semibold text-accent-600 dark:text-accent-400">Projects</h3>
              <p className="whitespace-pre-line text-sm text-slate-600 dark:text-slate-400">{resume.projects}</p>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
