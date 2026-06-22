import { useState } from 'react';
import { analyzeScam, fetchSampleTexts } from '../api/client';

const CHANNELS = ['TEXT', 'SMS', 'WHATSAPP', 'EMAIL', 'CALL'];

const getRiskColor = (level) => ({
  CRITICAL: '#FF3B5C', HIGH: '#FF9933', MEDIUM: '#FFD600', LOW: '#00FF88'
})[level] || '#888';

export default function ScamDetector() {
  const [text, setText] = useState('');
  const [channel, setChannel] = useState('TEXT');
  const [location, setLocation] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [samples, setSamples] = useState([]);
  const [samplesLoaded, setSamplesLoaded] = useState(false);

  const handleAnalyze = async () => {
    if (!text.trim() || text.trim().length < 10) return;
    setLoading(true);
    setResult(null);
    try {
      const data = await analyzeScam(text, channel, location);
      setResult(data);
    } catch (e) {
      alert('Analysis failed. Is the backend running? (python main.py)');
    } finally {
      setLoading(false);
    }
  };

  const loadSamples = async () => {
    if (samplesLoaded) return;
    try {
      const s = await fetchSampleTexts();
      setSamples(s);
      setSamplesLoaded(true);
    } catch {}
  };

  const riskColor = result ? getRiskColor(result.risk_level) : '#888';

  return (
    <div className="animate-fade">
      <h1 className="page-title">🔍 Scam Message Detector</h1>
      <p className="page-subtitle">Paste any suspicious message, SMS, email or call transcript for AI analysis</p>

      <div className="two-col">
        {/* Input Panel */}
        <div>
          <div className="card mb-16">
            <div className="form-group">
              <label>Message / Transcript to Analyze</label>
              <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Paste the suspicious message here...&#10;&#10;Example: 'I am Inspector Sharma from CBI. A warrant has been issued against your name...'"
                style={{ minHeight: 180 }}
              />
              <div style={{ fontSize: '0.75rem', color: 'rgba(240,244,255,0.3)', marginTop: 6 }}>
                {text.length} characters
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Channel</label>
                <select value={channel} onChange={e => setChannel(e.target.value)}>
                  {CHANNELS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label>Location (Optional)</label>
                <input className="input" value={location} onChange={e => setLocation(e.target.value)} placeholder="Delhi, Mumbai..." />
              </div>
            </div>

            <button
              className="btn btn-primary btn-lg w-full"
              onClick={handleAnalyze}
              disabled={loading || text.trim().length < 10}
            >
              {loading ? <><div className="spinner"></div> Analyzing...</> : '🔍 Analyze for Scams'}
            </button>
          </div>

          {/* Sample Texts */}
          <div className="card">
            <div className="section-header">
              <span className="section-title">📎 Try Sample Scam Texts</span>
              <button className="btn btn-secondary btn-sm" onClick={loadSamples}>Load Samples</button>
            </div>
            {samples.map((s, i) => (
              <div key={i} style={{
                padding: '10px 14px', borderRadius: 10, marginBottom: 8,
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
                cursor: 'pointer', transition: 'all 0.2s',
              }}
                onClick={() => setText(s.text)}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(255,153,51,0.4)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'}
              >
                <div style={{ fontWeight: 600, fontSize: '0.85rem', color: '#FF9933', marginBottom: 4 }}>
                  {s.label}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'rgba(240,244,255,0.5)', overflow: 'hidden',
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                  {s.text}
                </div>
              </div>
            ))}
            {!samplesLoaded && (
              <div style={{ color: 'rgba(240,244,255,0.3)', fontSize: '0.82rem', textAlign: 'center', padding: 8 }}>
                Click "Load Samples" to see example scam texts
              </div>
            )}
          </div>
        </div>

        {/* Result Panel */}
        <div>
          {loading && (
            <div className="card loading-center" style={{ minHeight: 300 }}>
              <div className="spinner spinner-lg"></div>
              <span style={{ color: 'rgba(240,244,255,0.5)' }}>Running AI analysis...</span>
            </div>
          )}

          {result && !loading && (
            <div className="animate-up">
              {/* Risk Score */}
              <div className="card mb-16" style={{ textAlign: 'center', border: `1px solid ${riskColor}33` }}>
                <div style={{ fontSize: '0.75rem', color: 'rgba(240,244,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 12 }}>
                  FRAUD RISK SCORE
                </div>
                <div className={`risk-score-big score-${result.risk_level.toLowerCase()}`} style={{ marginBottom: 16 }}>
                  {result.risk_score}
                  <span style={{ fontSize: '1.5rem', fontWeight: 400, color: 'rgba(240,244,255,0.4)' }}>/100</span>
                </div>
                <div className="progress-bar-wrap" style={{ maxWidth: 300, margin: '0 auto 16px' }}>
                  <div className={`progress-bar-fill progress-${result.risk_level.toLowerCase()}`}
                    style={{ width: `${result.risk_score}%` }}></div>
                </div>
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${result.risk_level.toLowerCase()}`}>
                    ● {result.risk_level}
                  </span>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,244,255,0.7)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {result.scam_type?.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>

              {/* AI Summary */}
              <div className="card mb-16">
                <div className="section-title mb-16" style={{ fontSize: '1rem' }}>🤖 AI Analysis Summary</div>
                <div className="ai-summary" dangerouslySetInnerHTML={{ __html: result.ai_summary?.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} />
                <div className={`recommendation ${result.risk_level}`}>
                  {result.recommendation}
                </div>
              </div>

              {/* Indicators */}
              {result.indicators?.length > 0 && (
                <div className="card">
                  <div className="section-title mb-16" style={{ fontSize: '1rem' }}>🚩 Detected Indicators ({result.indicators.length})</div>
                  {result.indicators.map((ind, i) => (
                    <div key={i} className="indicator-item">
                      <div className={`indicator-dot ${ind.severity}`}></div>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', fontFamily: 'JetBrains Mono, monospace', color: riskColor, marginBottom: 3 }}>
                          "{ind.keyword}"
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(240,244,255,0.55)' }}>{ind.explanation}</div>
                        <span className={`badge badge-${ind.severity.toLowerCase()}`} style={{ marginTop: 4 }}>{ind.severity}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {!result && !loading && (
            <div className="card empty-state">
              <div className="empty-state-icon">🔍</div>
              <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.2rem', fontWeight: 700, color: 'rgba(240,244,255,0.6)', marginBottom: 8 }}>
                Ready to Analyze
              </div>
              <div className="empty-state-text">Paste a suspicious message and click Analyze</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
