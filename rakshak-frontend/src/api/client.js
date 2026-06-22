import axios from 'axios';

const BASE_URL = 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Dashboard
export const fetchStats = () => api.get('/api/dashboard/stats').then(r => r.data);
export const fetchHeatmap = () => api.get('/api/dashboard/heatmap').then(r => r.data);
export const fetchAlerts = (limit = 15) => api.get(`/api/dashboard/alerts?limit=${limit}`).then(r => r.data);
export const fetchTrends = () => api.get('/api/dashboard/trends').then(r => r.data);

// Scam
export const analyzeScam = (text, channel = 'TEXT', location = '') =>
  api.post('/api/scam/analyze', { text, channel, location }).then(r => r.data);
export const fetchSampleTexts = () => api.get('/api/scam/sample-texts').then(r => r.data);

// Voice
export const analyzeVoiceText = (transcript) => {
  const fd = new FormData();
  fd.append('transcript', transcript);
  return api.post('/api/voice/analyze-text', fd).then(r => r.data);
};
export const analyzeVoiceAudio = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post('/api/voice/analyze-audio', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};
export const fetchDemoTranscript = () => api.get('/api/voice/demo-transcript').then(r => r.data);

// Currency
export const scanCurrency = (file) => {
  const fd = new FormData();
  fd.append('file', file);
  return api.post('/api/currency/scan', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }).then(r => r.data);
};

// Network
export const analyzeNetwork = (identifier) =>
  api.get(`/api/network/analyze?identifier=${encodeURIComponent(identifier)}`).then(r => r.data);
export const fetchKnownNumbers = () => api.get('/api/network/known-numbers').then(r => r.data);
export const fetchFullGraph = () => api.get('/api/network/full-graph').then(r => r.data);

// Reports
export const submitReport = (data) => api.post('/api/reports/submit', data).then(r => r.data);
export const fetchReports = (limit = 20) => api.get(`/api/reports/list?limit=${limit}`).then(r => r.data);
export const downloadComplaint = (reportId) =>
  api.get(`/api/reports/complaint/${reportId}`, { responseType: 'blob' }).then(r => r.data);
