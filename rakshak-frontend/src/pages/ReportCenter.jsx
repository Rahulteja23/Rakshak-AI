import { useState, useEffect } from 'react';
import { submitReport, fetchReports, downloadComplaint } from '../api/client';

const INCIDENT_TYPES = [
  'DIGITAL_ARREST', 'BANK_FRAUD', 'PHISHING', 'KYC_FRAUD',
  'INVESTMENT_FRAUD', 'LOTTERY_SCAM', 'FAKE_CURRENCY', 'IDENTITY_THEFT', 'OTHER'
];

export default function ReportCenter() {
  const [form, setForm] = useState({
    reporter_name: '', reporter_phone: '', reporter_email: '',
    incident_type: 'DIGITAL_ARREST', incident_description: '',
    suspected_number: '', suspected_account: '',
    amount_lost: '', incident_date: '', location: '', evidence_text: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(null);
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [tab, setTab] = useState('submit'); // 'submit' | 'history'
  const [downloading, setDownloading] = useState(null);

  const loadReports = async () => {
    setLoadingReports(true);
    try { const r = await fetchReports(20); setReports(r); }
    catch { }
    finally { setLoadingReports(false); }
  };

  useEffect(() => { if (tab === 'history') loadReports(); }, [tab]);

  const handleChange = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.reporter_name || !form.incident_description) return;
    setSubmitting(true);
    try {
      const data = {
        ...form,
        amount_lost: form.amount_lost ? parseFloat(form.amount_lost) : null,
      };
      const res = await submitReport(data);
      setSubmitted(res);
    } catch (e) {
      alert('Submission failed. Is the backend running?');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownload = async (reportId) => {
    setDownloading(reportId);
    try {
      const blob = await downloadComplaint(reportId);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = `complaint_${reportId.slice(0, 8)}.pdf`;
      a.click(); URL.revokeObjectURL(url);
    } catch { alert('PDF generation failed.'); }
    finally { setDownloading(null); }
  };

  return (
    <div className="animate-fade">
      <h1 className="page-title">📋 Report Center</h1>
      <p className="page-subtitle">Submit fraud reports and download auto-generated cybercrime complaints</p>

      {/* Tab Toggle */}
      <div className="chip-group mb-24">
        <button className={`chip ${tab === 'submit' ? 'active' : ''}`} onClick={() => setTab('submit')}>📝 Submit Report</button>
        <button className={`chip ${tab === 'history' ? 'active' : ''}`} onClick={() => setTab('history')}>📂 Report History</button>
      </div>

      {/* ── Submit Form ── */}
      {tab === 'submit' && (
        <div>
          {submitted ? (
            <div className="card animate-up" style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto', border: '1px solid rgba(0,255,136,0.25)' }}>
              <div style={{ fontSize: '3.5rem', marginBottom: 14 }}>✅</div>
              <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.8rem', fontWeight: 700, color: '#00FF88', marginBottom: 8 }}>
                Report Submitted!
              </div>
              <div style={{ color: 'rgba(240,244,255,0.6)', marginBottom: 18, fontSize: '0.9rem' }}>
                {submitted.message}
              </div>
              <div style={{ padding: '14px 20px', background: 'rgba(0,255,136,0.06)', borderRadius: 12, marginBottom: 24 }}>
                <div style={{ fontSize: '0.72rem', color: 'rgba(240,244,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
                  Complaint Number
                </div>
                <div style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '1.2rem', color: '#00C6FF', fontWeight: 700 }}>
                  {submitted.complaint_number}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
                <button className="btn btn-green" onClick={() => handleDownload(submitted.report_id)}
                  disabled={downloading === submitted.report_id}>
                  {downloading === submitted.report_id ? <><div className="spinner"></div> Generating...</> : '📄 Download Complaint PDF'}
                </button>
                <button className="btn btn-secondary" onClick={() => { setSubmitted(null); setForm({ reporter_name: '', reporter_phone: '', reporter_email: '', incident_type: 'DIGITAL_ARREST', incident_description: '', suspected_number: '', suspected_account: '', amount_lost: '', incident_date: '', location: '', evidence_text: '' }); }}>
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="two-col">
                {/* Personal Info */}
                <div>
                  <div className="card mb-16">
                    <div className="section-title mb-16" style={{ fontSize: '1rem' }}>👤 Your Information</div>
                    <div className="form-group">
                      <label>Full Name *</label>
                      <input className="input" required value={form.reporter_name} onChange={e => handleChange('reporter_name', e.target.value)} placeholder="Your full name" />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input className="input" value={form.reporter_phone} onChange={e => handleChange('reporter_phone', e.target.value)} placeholder="+91-XXXXXXXXXX" />
                    </div>
                    <div className="form-group">
                      <label>Email Address</label>
                      <input className="input" type="email" value={form.reporter_email} onChange={e => handleChange('reporter_email', e.target.value)} placeholder="your@email.com" />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Location (City/State)</label>
                      <input className="input" value={form.location} onChange={e => handleChange('location', e.target.value)} placeholder="Delhi, Mumbai..." />
                    </div>
                  </div>

                  <div className="card">
                    <div className="section-title mb-16" style={{ fontSize: '1rem' }}>🕵️ Suspect Information</div>
                    <div className="form-group">
                      <label>Suspect Phone Number</label>
                      <input className="input" value={form.suspected_number} onChange={e => handleChange('suspected_number', e.target.value)} placeholder="+91-XXXXXXXXXX" />
                    </div>
                    <div className="form-group">
                      <label>Suspect Bank Account</label>
                      <input className="input" value={form.suspected_account} onChange={e => handleChange('suspected_account', e.target.value)} placeholder="Account number, IFSC..." />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Amount Lost (₹)</label>
                      <input className="input" type="number" value={form.amount_lost} onChange={e => handleChange('amount_lost', e.target.value)} placeholder="0" min="0" />
                    </div>
                  </div>
                </div>

                {/* Incident Details */}
                <div>
                  <div className="card mb-16">
                    <div className="section-title mb-16" style={{ fontSize: '1rem' }}>🚨 Incident Details</div>
                    <div className="form-group">
                      <label>Incident Type *</label>
                      <select value={form.incident_type} onChange={e => handleChange('incident_type', e.target.value)}>
                        {INCIDENT_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>)}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>Date of Incident</label>
                      <input className="input" type="date" value={form.incident_date} onChange={e => handleChange('incident_date', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Description *</label>
                      <textarea required value={form.incident_description}
                        onChange={e => handleChange('incident_description', e.target.value)}
                        placeholder="Describe what happened in detail. Include what the caller said, what they demanded, and how you responded..."
                        style={{ minHeight: 160 }} />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label>Evidence / Screenshots / Links</label>
                      <textarea value={form.evidence_text}
                        onChange={e => handleChange('evidence_text', e.target.value)}
                        placeholder="Paste any links, call logs, transaction IDs, or screenshot descriptions here..."
                        style={{ minHeight: 80 }} />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-lg w-full" disabled={submitting}>
                    {submitting ? <><div className="spinner"></div> Submitting...</> : '📋 Submit Fraud Report'}
                  </button>

                  <div style={{ marginTop: 12, padding: '12px 16px', background: 'rgba(0,198,255,0.05)', borderRadius: 10, border: '1px solid rgba(0,198,255,0.15)' }}>
                    <div style={{ fontSize: '0.8rem', color: 'rgba(240,244,255,0.5)', lineHeight: 1.55 }}>
                      🔒 <strong style={{ color: 'rgba(240,244,255,0.8)' }}>Privacy protected.</strong> Your report is encrypted and only shared with law enforcement upon legal request.
                      You'll receive an auto-generated cybercrime complaint PDF to file at cybercrime.gov.in
                    </div>
                  </div>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ── History Tab ── */}
      {tab === 'history' && (
        <div className="card animate-up">
          <div className="section-header">
            <span className="section-title">📂 Recent Reports</span>
            <button className="btn btn-secondary btn-sm" onClick={loadReports} disabled={loadingReports}>
              {loadingReports ? <div className="spinner"></div> : '↻ Refresh'}
            </button>
          </div>

          {loadingReports ? (
            <div className="loading-center"><div className="spinner"></div></div>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Report ID</th>
                  <th>Type</th>
                  <th>Location</th>
                  <th>Risk</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {reports.map(r => (
                  <tr key={r.report_id}>
                    <td style={{ fontFamily: 'JetBrains Mono, monospace', fontSize: '0.78rem', color: '#00C6FF' }}>
                      {r.report_id.slice(0, 8)}…
                    </td>
                    <td style={{ fontSize: '0.8rem' }}>{r.type?.replace(/_/g, ' ')}</td>
                    <td style={{ fontSize: '0.8rem' }}>📍 {r.location || '—'}</td>
                    <td>
                      <span className={`badge badge-${r.risk_level?.toLowerCase()}`}>{r.risk_level}</span>
                    </td>
                    <td>
                      <span style={{ fontSize: '0.75rem', color: r.status === 'RESOLVED' ? '#00FF88' : r.status === 'VERIFIED' ? '#FF9933' : 'rgba(240,244,255,0.5)' }}>
                        {r.status}
                      </span>
                    </td>
                    <td style={{ fontSize: '0.78rem', color: 'rgba(240,244,255,0.4)' }}>
                      {new Date(r.timestamp).toLocaleDateString()}
                    </td>
                    <td>
                      <button className="btn btn-secondary btn-sm"
                        onClick={() => handleDownload(r.report_id)}
                        disabled={downloading === r.report_id}>
                        {downloading === r.report_id ? '...' : '📄 PDF'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
