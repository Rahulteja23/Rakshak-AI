import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { scanCurrency } from '../api/client';

const STATUS_STYLES = {
  PASS: { color: '#00FF88', icon: '✅', bg: 'rgba(0,255,136,0.08)' },
  FAIL: { color: '#FF3B5C', icon: '❌', bg: 'rgba(255,59,92,0.08)' },
  WARN: { color: '#FFD600', icon: '⚠️', bg: 'rgba(255,214,0,0.08)' },
};

export default function CurrencyScanner() {
  const [imageFile, setImageFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const onDrop = useCallback(files => {
    if (files[0]) {
      setImageFile(files[0]);
      setPreview(URL.createObjectURL(files[0]));
      setResult(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.bmp', '.webp'] }, maxFiles: 1
  });

  const handleScan = async () => {
    if (!imageFile) return;
    setLoading(true); setResult(null);
    try {
      const data = await scanCurrency(imageFile);
      setResult(data);
    } catch (e) {
      alert('Scan failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const passCount = result?.suspicious_features?.filter(f => f.status === 'PASS').length || 0;
  const failCount = result?.suspicious_features?.filter(f => f.status === 'FAIL').length || 0;
  const warnCount = result?.suspicious_features?.filter(f => f.status === 'WARN').length || 0;

  return (
    <div className="animate-fade">
      <h1 className="page-title">💵 Currency Scanner</h1>
      <p className="page-subtitle">Upload a currency note image to detect counterfeiting using Computer Vision</p>

      {/* How it works */}
      <div className="card mb-24" style={{ background: 'rgba(0,198,255,0.04)', border: '1px solid rgba(0,198,255,0.15)' }}>
        <div style={{ fontWeight: 700, color: '#00C6FF', marginBottom: 10 }}>🔬 How AI Currency Analysis Works</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          {[
            { icon: '👁️', title: 'Edge Detection', desc: 'OpenCV Canny filter checks border definition sharpness' },
            { icon: '🔒', title: 'Security Thread', desc: 'Scans for vertical security thread at expected position' },
            { icon: '💧', title: 'Watermark Check', desc: 'Analyzes intensity variance in the watermark region' },
            { icon: '🎨', title: 'Color Histogram', desc: 'Validates HSV color distribution against denomination' },
            { icon: '🖨️', title: 'Print Sharpness', desc: 'Laplacian variance detects blurry photocopied notes' },
            { icon: '🔢', title: 'Serial Number', desc: 'Checks character density in serial number region' },
          ].map((item, i) => (
            <div key={i} style={{ padding: '10px 12px', background: 'rgba(255,255,255,0.025)', borderRadius: 10 }}>
              <div style={{ fontSize: '1.2rem', marginBottom: 4 }}>{item.icon}</div>
              <div style={{ fontWeight: 700, fontSize: '0.8rem', color: 'rgba(240,244,255,0.8)', marginBottom: 3 }}>{item.title}</div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(240,244,255,0.4)', lineHeight: 1.5 }}>{item.desc}</div>
            </div>
          ))}
        </div>
      </div>

      <div className="two-col">
        {/* Upload Side */}
        <div>
          <div className="card mb-16">
            <label style={{ marginBottom: 10 }}>Upload Currency Image</label>
            <div {...getRootProps()} className={`upload-zone ${isDragActive ? 'drag-active' : ''}`}>
              <input {...getInputProps()} />
              {preview ? (
                <div>
                  <img src={preview} alt="Currency preview" style={{
                    maxWidth: '100%', maxHeight: 180, borderRadius: 10,
                    objectFit: 'contain', marginBottom: 12,
                    border: '1px solid rgba(255,255,255,0.1)'
                  }} />
                  <div style={{ fontSize: '0.82rem', color: 'rgba(240,244,255,0.5)' }}>
                    {imageFile.name} · {(imageFile.size / 1024).toFixed(0)} KB
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'rgba(240,244,255,0.3)', marginTop: 4 }}>
                    Click or drag to replace
                  </div>
                </div>
              ) : (
                <div>
                  <div className="upload-icon">💵</div>
                  <div className="upload-text" style={{ marginBottom: 6 }}>
                    {isDragActive ? 'Drop currency image here...' : 'Drag & drop or click to upload'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'rgba(240,244,255,0.3)' }}>
                    JPG, PNG, BMP, WebP · Max 10MB
                  </div>
                </div>
              )}
            </div>
            <button
              className="btn btn-primary btn-lg w-full mt-16"
              onClick={handleScan}
              disabled={loading || !imageFile}
            >
              {loading ? <><div className="spinner"></div> Scanning...</> : '🔬 Scan for Counterfeiting'}
            </button>
          </div>

          {/* Tips */}
          <div className="card" style={{ background: 'rgba(255,153,51,0.04)', border: '1px solid rgba(255,153,51,0.15)' }}>
            <div style={{ fontWeight: 700, color: '#FF9933', fontSize: '0.9rem', marginBottom: 10 }}>📸 Best Results Tips</div>
            {[
              'Use a flat, well-lit surface — avoid glare',
              'Capture the entire note, front side preferred',
              'Minimum 800×400 pixel resolution',
              'Avoid folded or crumpled notes for first scan',
            ].map((tip, i) => (
              <div key={i} style={{ fontSize: '0.82rem', color: 'rgba(240,244,255,0.55)', marginBottom: 6, display: 'flex', gap: 8 }}>
                <span style={{ color: '#FF9933', flexShrink: 0 }}>▸</span> {tip}
              </div>
            ))}
          </div>
        </div>

        {/* Result Side */}
        <div>
          {loading && (
            <div className="card loading-center" style={{ minHeight: 300 }}>
              <div className="spinner spinner-lg"></div>
              <span style={{ color: 'rgba(240,244,255,0.5)' }}>Running CV analysis...</span>
              <span style={{ fontSize: '0.78rem', color: 'rgba(240,244,255,0.3)' }}>Edge detection · Color analysis · Security checks</span>
            </div>
          )}

          {result && !loading && (
            <div className="animate-up">
              {/* Verdict */}
              <div className="card mb-16" style={{
                textAlign: 'center',
                border: `2px solid ${result.is_genuine ? '#00FF88' : '#FF3B5C'}44`,
                background: result.is_genuine ? 'rgba(0,255,136,0.04)' : 'rgba(255,59,92,0.05)',
              }}>
                <div style={{ fontSize: '3.5rem', marginBottom: 10 }}>
                  {result.is_genuine ? '✅' : '🚨'}
                </div>
                <div style={{
                  fontFamily: 'Rajdhani, sans-serif', fontWeight: 900, fontSize: '1.8rem',
                  color: result.is_genuine ? '#00FF88' : '#FF3B5C', marginBottom: 8,
                }}>
                  {result.is_genuine ? 'LIKELY GENUINE' : 'COUNTERFEIT DETECTED'}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'rgba(240,244,255,0.5)', marginBottom: 12 }}>
                  Confidence: <strong style={{ color: result.is_genuine ? '#00FF88' : '#FF3B5C' }}>
                    {Math.round(result.confidence * 100)}%
                  </strong>
                  {result.denomination && <> · Denomination: <strong style={{ color: '#FF9933' }}>{result.denomination}</strong></>}
                </div>
                {/* Mini bar */}
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', fontSize: '0.82rem' }}>
                  <span style={{ color: '#00FF88' }}>✅ {passCount} Pass</span>
                  <span style={{ color: '#FF3B5C' }}>❌ {failCount} Fail</span>
                  <span style={{ color: '#FFD600' }}>⚠️ {warnCount} Warn</span>
                </div>
              </div>

              {/* Feature Checks */}
              <div className="card mb-16">
                <div className="section-title mb-12" style={{ fontSize: '0.95rem' }}>🔬 Security Feature Analysis</div>
                {result.suspicious_features?.map((f, i) => {
                  const style = STATUS_STYLES[f.status] || STATUS_STYLES.WARN;
                  return (
                    <div key={i} className={`feature-check ${f.status}`} style={{ background: style.bg }}>
                      <span style={{ fontSize: '1.2rem', flexShrink: 0 }}>{style.icon}</span>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.85rem', color: style.color, marginBottom: 2 }}>
                          {f.feature}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'rgba(240,244,255,0.5)' }}>{f.description}</div>
                      </div>
                      <span className={`badge badge-${f.status === 'PASS' ? 'low' : f.status === 'FAIL' ? 'critical' : 'medium'}`}>
                        {f.status}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Verdict text */}
              <div className={`recommendation ${result.is_genuine ? 'LOW' : 'CRITICAL'}`} style={{ borderRadius: 12 }}>
                {result.verdict}
                {!result.is_genuine && (
                  <div style={{ marginTop: 10, fontWeight: 700 }}>
                    🏦 Report fake currency to your nearest bank or police station. Helpline: 1930
                  </div>
                )}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="card empty-state">
              <div className="empty-state-icon">💵</div>
              <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.2rem', fontWeight: 700, color: 'rgba(240,244,255,0.6)', marginBottom: 8 }}>
                Upload a Currency Note
              </div>
              <div className="empty-state-text">AI will perform 6 computer vision checks on the image</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
