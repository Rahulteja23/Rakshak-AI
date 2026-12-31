import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { analyzeVoiceText, analyzeVoiceAudio, fetchDemoTranscript } from '../api/client';

const getRiskColor = (level) => ({ CRITICAL: '#FF3B5C', HIGH: '#FF9933', MEDIUM: '#FFD600', LOW: '#00FF88' })[level] || '#888';

export default function VoiceAnalyzer() {
  const [mode, setMode] = useState('text'); // 'text' | 'audio'
  const [transcript, setTranscript] = useState('');
  const [audioFile, setAudioFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback(files => {
    if (files[0]) { setAudioFile(files[0]); setResult(null); setError(''); }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'audio/*': ['.wav', '.mp3', '.ogg', '.m4a', '.flac', '.webm'] }, maxFiles: 1
  });

  const handleAnalyze = async () => {
    setError(''); setLoading(true); setResult(null);
    try {
      let data;
      if (mode === 'text') {
        data = await analyzeVoiceText(transcript);
      } else {
        if (!audioFile) { alert('Please upload an audio file.'); setLoading(false); return; }
        data = await analyzeVoiceAudio(audioFile);
      }
      setResult(data);
    } catch (e) {
      setError(typeof e.response?.data?.detail === 'string' ? e.response.data.detail : 'Analysis failed. Check the local backend.');
    } finally {
      setLoading(false);
    }
  };

  const loadDemo = async () => {
    try {
      const d = await fetchDemoTranscript();
      setError(''); setResult(null); setTranscript(d.transcript);
      setMode('text');
    } catch {}
  };

  const riskColor = result ? getRiskColor(result.alert_level) : '#888';

  return (
    <div className="animate-fade">
      <h1 className="page-title">🎙️ Voice Scam Analyzer</h1>
      <p className="page-subtitle">Detect Digital Arrest patterns in call transcripts or audio recordings</p>

      {/* Mode Toggle */}
      <div className="chip-group mb-16">
        <button className={`chip ${mode === 'text' ? 'active' : ''}`} onClick={() => { setMode('text'); setError(''); setResult(null); }}>📝 Text Transcript</button>
        <button className={`chip ${mode === 'audio' ? 'active' : ''}`} onClick={() => { setMode('audio'); setError(''); setResult(null); }}>🎵 Audio Upload (MP3/WAV)</button>
      </div>

      {error && <p className="card mb-16" role="alert">{error}</p>}
      <div className="two-col">
        <div>
          {/* Digital Arrest Info */}
          <div className="card mb-16" style={{ background: 'linear-gradient(135deg, rgba(255,59,92,0.08), rgba(255,153,51,0.05))', border: '1px solid rgba(255,59,92,0.2)' }}>
            <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#FF3B5C', marginBottom: 8 }}>
              🚨 What is Digital Arrest?
            </div>
            <p style={{ fontSize: '0.83rem', color: 'rgba(240,244,255,0.65)', lineHeight: 1.65 }}>
              Scammers impersonate CBI/NCB/RBI/Police officers and claim you're under "digital arrest."
              They demand you stay on video call and transfer money to avoid fake warrants.
              <strong style={{ color: '#FF9933' }}> No government agency ever does this.</strong>
            </p>
          </div>

          <div className="card mb-16">
            {mode === 'text' ? (
              <div className="form-group">
                <label>Call Transcript</label>
                <textarea value={transcript} onChange={e => setTranscript(e.target.value)}
                  placeholder="Paste the call transcript here..."
                  style={{ minHeight: 200 }} />
              </div>
            ) : (
              <div>
                <label>Upload Audio File</label>
                <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'drag-active' : ''}`} style={{ marginTop: 8 }}>
                  <input {...getInputProps()} />
                  <div className="upload-icon">🎵</div>
                  {audioFile ? (
                    <div>
                      <div style={{ color: '#00FF88', fontWeight: 700, marginBottom: 4 }}>✅ {audioFile.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'rgba(240,244,255,0.4)' }}>
                        {(audioFile.size / 1024).toFixed(0)} KB — Click or drag to replace
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="upload-text" style={{ marginBottom: 4 }}>
                        {isDragActive ? 'Drop audio here...' : 'Drag & drop audio or click to browse'}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'rgba(240,244,255,0.3)' }}>MP3, WAV, OGG, M4A, FLAC supported</div>
                      <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'rgba(255,153,51,0.7)' }}>
                        ⚠️ Audio requires Whisper. You can also paste a transcript.
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
              <button className="btn btn-primary btn-lg" style={{ flex: 1 }}
                onClick={handleAnalyze} disabled={loading || (mode === 'text' && !transcript.trim())}>
                {loading ? <><div className="spinner"></div> Analyzing...</> : '🎙️ Detect Scam Patterns'}
              </button>
              {mode === 'text' && (
                <button className="btn btn-secondary" onClick={loadDemo}>Load Demo</button>
              )}
            </div>
          </div>
        </div>

        {/* Result */}
        <div>
          {loading && (
            <div className="card loading-center" style={{ minHeight: 280 }}>
              <div className="spinner spinner-lg"></div>
              <span style={{ color: 'rgba(240,244,255,0.5)' }}>
                {mode === 'audio' ? 'Transcribing & analyzing...' : 'Analyzing transcript...'}
              </span>
            </div>
          )}

          {result && !loading && (
            <div className="animate-up">
              {/* Confidence Score */}
              <div className="card mb-16" style={{ textAlign: 'center', border: `1px solid ${riskColor}44` }}>
                <div style={{ fontSize: '0.72rem', color: 'rgba(240,244,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                  TRANSCRIPT RULE SCORE
                </div>
                <div className={`risk-score-big score-${result.alert_level.toLowerCase()}`} style={{ marginBottom: 12 }}>
                  {Math.round(result.confidence * 100)}
                  <span style={{ fontSize: '1.5rem', fontWeight: 400, color: 'rgba(240,244,255,0.4)' }}>%</span>
                </div>
                <div className="progress-bar-wrap" style={{ maxWidth: 280, margin: '0 auto 14px' }}>
                  <div className={`progress-bar-fill progress-${result.alert_level.toLowerCase()}`}
                    style={{ width: `${result.confidence * 100}%` }}></div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <span className={`badge badge-${result.alert_level.toLowerCase()}`}>● {result.alert_level}</span>
                  <span className="badge" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(240,244,255,0.65)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {result.scam_type}
                  </span>
                </div>
              </div>

              {/* Transcript */}
              <div className="card mb-16">
                <div className="section-title mb-8" style={{ fontSize: '0.95rem' }}>📝 Transcript</div>
                <div className="transcript-box">{result.transcript}</div>
              </div>

              {/* Red Flags */}
              {result.red_flags?.length > 0 && (
                <div className="card mb-16">
                  <div className="section-title mb-12" style={{ fontSize: '0.95rem' }}>🚩 Red Flags ({result.red_flags.length})</div>
                  {result.red_flags.map((f, i) => <div key={i} className="red-flag">{f}</div>)}
                </div>
              )}

              {/* Arrest Patterns */}
              {result.arrest_patterns_found?.length > 0 && (
                <div className="card mb-16">
                  <div className="section-title mb-12" style={{ fontSize: '0.95rem' }}>🔴 Arrest Phrases Detected</div>
                  {result.arrest_patterns_found.map((p, i) => (
                    <div key={i} style={{
                      fontFamily: 'JetBrains Mono, monospace', fontSize: '0.8rem',
                      padding: '8px 12px', marginBottom: 6,
                      background: 'rgba(255,59,92,0.08)', borderRadius: 8,
                      border: '1px solid rgba(255,59,92,0.2)', color: '#FF3B5C'
                    }}>
                      "{p}"
                    </div>
                  ))}
                </div>
              )}

              {/* Recommendation */}
              <div className={`recommendation ${result.alert_level}`} style={{ borderRadius: 12 }}>
                {result.recommendation}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="card empty-state">
              <div className="empty-state-icon">🎙️</div>
              <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.2rem', fontWeight: 700, color: 'rgba(240,244,255,0.6)', marginBottom: 8 }}>
                Analyze a Call
              </div>
              <div className="empty-state-text">Paste a transcript or upload audio to detect digital arrest scam patterns</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
