import api from './axios';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const resumeAPI = {
  upload: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/resumes/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  list: () => api.get('/resumes'),
  get: (id) => api.get(`/resumes/${id}`),
  delete: (id) => api.delete(`/resumes/${id}`),
};

export const interviewAPI = {
  create: (data) => api.post('/interviews', data),
  list: () => api.get('/interviews'),
  get: (id) => api.get(`/interviews/${id}`),
  delete: (id) => api.delete(`/interviews/${id}`),
  generateQuestions: (data) => api.post('/generate-questions', data),
  getQuestions: (id) => api.get(`/interviews/${id}/questions`),
};

export const answerAPI = {
  submit: (data) => api.post('/answers', data),
};

export const evaluateAPI = {
  evaluate: (interviewId) => api.post('/evaluate', { interview_id: interviewId }),
};

export const reportAPI = {
  get: (interviewId) => api.get(`/report/${interviewId}`),
};

export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};
