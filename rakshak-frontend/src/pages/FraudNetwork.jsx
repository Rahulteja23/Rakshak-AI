import { useState, useEffect } from 'react';
import { analyzeNetwork, fetchKnownNumbers, fetchFullGraph } from '../api/client';

const NODE_COLORS = { PHONE: '#FF9933', BANK: '#00C6FF', EMAIL: '#BF5FFF', PERSON: '#00FF88', UNKNOWN: '#888' };
const NODE_ICONS = { PHONE: '📵', BANK: '🏦', EMAIL: '📧', PERSON: '👤', UNKNOWN: '❓' };

const getRiskColor = (score) => {
  if (score >= 80) return '#FF3B5C';
  if (score >= 60) return '#FF9933';
  if (score >= 40) return '#FFD600';
  return '#00FF88';
};

// Simple force-based node visualization
const NetworkViz = ({ nodes, edges }) => {
  if (!nodes || nodes.length === 0) return null;

  const W = 620, H = 380;
  const cx = W / 2, cy = H / 2;
  const radius = 140;

  // Position nodes in a circle
  const positioned = nodes.map((node, i) => {
    const angle = (i / nodes.length) * 2 * Math.PI - Math.PI / 2;
    const r = node.risk_score > 80 ? radius * 0.4 : radius;
    return {
      ...node,
      x: cx + Math.cos(angle) * r,
      y: cy + Math.sin(angle) * r,
    };
  });

  const nodeMap = {};
  positioned.forEach(n => { nodeMap[n.id] = n; });

  return (
    <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ background: 'transparent' }}>
      <defs>
        <radialGradient id="bg-grad" cx="50%" cy="50%">
          <stop offset="0%" stopColor="rgba(0,198,255,0.04)" />
          <stop offset="100%" stopColor="rgba(0,0,0,0)" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#bg-grad)" />

      {/* Grid lines */}
      {[1, 2, 3].map(r => (
        <circle key={r} cx={cx} cy={cy} r={radius * r / 3}
          fill="none" stroke="rgba(255,255,255,0.04)" strokeWidth={1} />
      ))}

      {/* Edges */}
      {edges?.map((edge, i) => {
        const s = nodeMap[edge.source];
        const t = nodeMap[edge.target];
        if (!s || !t) return null;
        const weight = edge.weight || 0.5;
        return (
          <g key={i}>
            <line x1={s.x} y1={s.y} x2={t.x} y2={t.y}
              stroke={`rgba(255,153,51,${weight * 0.5})`}
              strokeWidth={weight * 2}
              strokeDasharray={edge.connection_type === 'TRANSFERS_TO' ? 'none' : '4,4'} />
          </g>
        );
      })}

      {/* Nodes */}
      {positioned.map(node => {
        const color = NODE_COLORS[node.type] || '#888';
        const riskColor = getRiskColor(node.risk_score);
        const size = node.risk_score > 80 ? 24 : node.risk_score > 60 ? 19 : 15;
        return (
          <g key={node.id}>
            {/* Glow */}
            <circle cx={node.x} cy={node.y} r={size + 8}
              fill={`${riskColor}22`} />
            {/* Node */}
            <circle cx={node.x} cy={node.y} r={size}
              fill={`${color}22`}
              stroke={riskColor}
              strokeWidth={node.risk_score > 75 ? 2.5 : 1.5} />
            {/* Icon */}
            <text x={node.x} y={node.y + 5} textAnchor="middle" fontSize={size * 0.9}>
              {NODE_ICONS[node.type] || '●'}
            </text>
            {/* Label */}
            <text x={node.x} y={node.y + size + 14} textAnchor="middle"
              fontSize="9" fill="rgba(240,244,255,0.6)" fontFamily="JetBrains Mono, monospace">
              {node.identifier.length > 18 ? node.identifier.slice(0, 15) + '…' : node.identifier}
            </text>
            {/* Risk badge */}
            <text x={node.x} y={node.y + size + 24} textAnchor="middle"
              fontSize="8" fill={riskColor} fontWeight="700">
              Risk: {node.risk_score}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export default function FraudNetwork() {
  const [identifier, setIdentifier] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [knownNumbers, setKnownNumbers] = useState([]);

  useEffect(() => {
    fetchKnownNumbers().then(setKnownNumbers).catch(() => {});
  }, []);

  const handleAnalyze = async () => {
    if (!identifier.trim()) return;
    setLoading(true); setResult(null);
    try {
      const data = await analyzeNetwork(identifier);
      setResult(data);
    } catch (e) {
      alert('Analysis failed. Is the backend running?');
    } finally {
      setLoading(false);
    }
  };

  const riskColor = result ? getRiskColor(result.risk_score) : '#888';

  return (
    <div className="animate-fade">
      <h1 className="page-title">🕸️ Fraud Network Intelligence</h1>
      <p className="page-subtitle">Analyze phone numbers, bank accounts & emails against the known fraud network graph</p>

      {/* Search */}
      <div className="card mb-24">
        <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: 12, alignItems: 'end' }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Phone Number / Bank Account / Email</label>
            <input className="input"
              value={identifier}
              onChange={e => setIdentifier(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAnalyze()}
              placeholder="+91-9876543210 or HDFC-4521-XXXX or user@example.com"
            />
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleAnalyze} disabled={loading || !identifier.trim()}>
            {loading ? <><div className="spinner"></div> Searching...</> : '🕸️ Analyze Network'}
          </button>
        </div>

        {/* Known fraud numbers */}
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: '0.72rem', color: 'rgba(240,244,255,0.35)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            🚨 Known Fraud Identifiers (click to test)
          </div>
          <div className="chip-group">
            {knownNumbers.map(n => (
              <button key={n.identifier} className="chip" onClick={() => setIdentifier(n.identifier)}>
                {NODE_ICONS[n.type]} {n.identifier}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && (
        <div className="card loading-center">
          <div className="spinner spinner-lg"></div>
          <span style={{ color: 'rgba(240,244,255,0.5)' }}>Traversing fraud graph...</span>
        </div>
      )}

      {result && !loading && (
        <div className="animate-up">
          <div className="two-col mb-24">
            {/* Left: Score & Info */}
            <div>
              <div className="card mb-16" style={{ textAlign: 'center', border: `1px solid ${riskColor}44` }}>
                <div style={{ fontSize: '0.72rem', color: 'rgba(240,244,255,0.4)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
                  NETWORK RISK SCORE
                </div>
                <div className={`risk-score-big score-${result.risk_score >= 75 ? 'critical' : result.risk_score >= 50 ? 'high' : result.risk_score >= 25 ? 'medium' : 'low'}`} style={{ marginBottom: 14 }}>
                  {result.risk_score}
                  <span style={{ fontSize: '1.5rem', fontWeight: 400, color: 'rgba(240,244,255,0.4)' }}>/100</span>
                </div>
                <div className="progress-bar-wrap" style={{ maxWidth: 260, margin: '0 auto 14px' }}>
                  <div className={`progress-bar-fill progress-${result.risk_score >= 75 ? 'critical' : result.risk_score >= 50 ? 'high' : result.risk_score >= 25 ? 'medium' : 'low'}`}
                    style={{ width: `${result.risk_score}%` }}></div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
                  {[
                    { label: 'Connections', value: result.total_connections },
                    { label: 'Fraud Nodes', value: result.connected_scam_count },
                    { label: 'Type', value: result.entity_type },
                  ].map((item, i) => (
                    <div key={i} style={{ textAlign: 'center', padding: '8px', background: 'rgba(255,255,255,0.04)', borderRadius: 8 }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: riskColor, fontFamily: 'Rajdhani, sans-serif' }}>
                        {item.value}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'rgba(240,244,255,0.4)', textTransform: 'uppercase' }}>{item.label}</div>
                    </div>
                  ))}
                </div>

                {result.cluster_id && (
                  <div style={{ marginTop: 12, padding: '6px 14px', background: 'rgba(255,59,92,0.1)', borderRadius: 8, display: 'inline-block' }}>
                    <span style={{ fontSize: '0.8rem', color: '#FF3B5C', fontWeight: 700 }}>⚠️ Part of {result.cluster_id}</span>
                  </div>
                )}
              </div>

              {/* Recommendations */}
              <div className="card">
                <div className="section-title mb-12" style={{ fontSize: '0.95rem' }}>💡 Recommendations</div>
                {result.recommendations.map((rec, i) => (
                  <div key={i} style={{
                    padding: '10px 14px', marginBottom: 8,
                    background: 'rgba(255,255,255,0.025)', borderRadius: 10,
                    fontSize: '0.85rem', lineHeight: 1.55, color: 'rgba(240,244,255,0.75)',
                    border: '1px solid rgba(255,255,255,0.06)',
                  }}>{rec}</div>
                ))}
              </div>
            </div>

            {/* Right: Network Graph */}
            <div className="card graph-container" style={{ padding: 0 }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
                <div className="section-title" style={{ fontSize: '0.95rem' }}>
                  🕸️ Network Graph
                  <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'rgba(240,244,255,0.4)', marginLeft: 8 }}>
                    {result.network_nodes?.length} nodes · {result.network_edges?.length} connections
                  </span>
                </div>
              </div>
              <NetworkViz nodes={result.network_nodes} edges={result.network_edges} />
              {/* Legend */}
              <div style={{ padding: '12px 20px', borderTop: '1px solid rgba(255,255,255,0.07)', display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                {Object.entries(NODE_COLORS).filter(([k]) => k !== 'UNKNOWN').map(([type, color]) => (
                  <span key={type} style={{ fontSize: '0.72rem', color, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{ width: 8, height: 8, background: color, borderRadius: '50%', display: 'inline-block' }}></span>
                    {NODE_ICONS[type]} {type}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div className="card empty-state">
          <div className="empty-state-icon">🕸️</div>
          <div style={{ fontFamily: 'Rajdhani, sans-serif', fontSize: '1.2rem', fontWeight: 700, color: 'rgba(240,244,255,0.6)', marginBottom: 8 }}>
            Enter an Identifier to Search
          </div>
          <div className="empty-state-text">Phone numbers, bank accounts, and emails are checked against our fraud graph database</div>
        </div>
      )}
    </div>
  );
}
