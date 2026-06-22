import { useEffect, useState } from 'react';
import { fetchStats, fetchAlerts, fetchTrends, fetchHeatmap } from '../api/client';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend
} from 'recharts';

const HEATMAP_COLORS = {
  CRITICAL: '#FF3B5C',
  HIGH: '#FF9933',
  MEDIUM: '#FFD600',
  LOW: '#00FF88',
};

const IndiaHeatmap = ({ data }) => {
  const [tooltip, setTooltip] = useState(null);
  if (!data || data.length === 0) return null;

  const maxCount = Math.max(...data.map(d => d.count));

  return (
    <div style={{ position: 'relative' }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(5, 1fr)',
        gap: 6,
        padding: 8,
      }}>
        {data.map(state => {
          const intensity = state.count / maxCount;
          const color = HEATMAP_COLORS[state.risk_level];
          return (
            <div
              key={state.state_code}
              onMouseEnter={() => setTooltip(state)}
              onMouseLeave={() => setTooltip(null)}
              style={{
                padding: '8px 4px',
                borderRadius: 8,
                background: `${color}${Math.round(intensity * 60 + 15).toString(16).padStart(2,'0')}`,
                border: `1px solid ${color}44`,
                textAlign: 'center',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                position: 'relative',
              }}
            >
              <div style={{ fontSize: '0.7rem', fontWeight: 700, color, letterSpacing: '0.04em' }}>
                {state.state_code}
              </div>
              <div style={{ fontSize: '0.65rem', color: 'rgba(240,244,255,0.5)', marginTop: 2 }}>
                {state.count}
              </div>
            </div>
          );
        })}
      </div>
      {tooltip && (
        <div style={{
          position: 'absolute', bottom: 8, left: '50%', transform: 'translateX(-50%)',
          background: 'rgba(0,0,0,0.9)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 8, padding: '8px 14px',
          fontSize: '0.82rem', color: '#F0F4FF', zIndex: 10, whiteSpace: 'nowrap',
        }}>
          <strong>{tooltip.state}</strong> — {tooltip.count} reports
          <span style={{ marginLeft: 8, color: HEATMAP_COLORS[tooltip.risk_level], fontWeight: 700 }}>
            [{tooltip.risk_level}]
          </span>
        </div>
      )}
    </div>
  );
};

const StatCard = ({ icon, label, value, accent, suffix = '' }) => (
  <div className="stat-card" style={{ '--accent': accent }}>
    <div className="stat-icon" style={{ background: `${accent}1A` }}>
      <span style={{ fontSize: '1.5rem' }}>{icon}</span>
    </div>
    <div className="stat-value">{typeof value === 'number' ? value.toLocaleString() : value}{suffix}</div>
    <div className="stat-label">{label}</div>
  </div>
);

const PIE_COLORS = ['#FF3B5C', '#FF9933', '#FFD600', '#00FF88', '#00C6FF', '#BF5FFF'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(10,22,40,0.95)', border: '1px solid rgba(255,255,255,0.12)',
        borderRadius: 10, padding: '10px 16px', fontSize: '0.82rem',
      }}>
        <div style={{ color: 'rgba(240,244,255,0.6)', marginBottom: 6, fontWeight: 600 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: p.color, display: 'inline-block' }}></span>
            {p.name}: <strong>{p.value}</strong>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [trends, setTrends] = useState([]);
  const [heatmap, setHeatmap] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [s, a, t, h] = await Promise.all([
          fetchStats(), fetchAlerts(12), fetchTrends(), fetchHeatmap()
        ]);
        setStats(s); setAlerts(a); setTrends(t); setHeatmap(h);
      } catch (e) {
        console.error('Dashboard load error:', e);
      } finally {
        setLoading(false);
      }
    };
    load();
    const interval = setInterval(load, 30000); // auto-refresh every 30s
    return () => clearInterval(interval);
  }, []);

  const pieData = stats ? [
    { name: 'Digital Arrest', value: stats.digital_arrests_detected },
    { name: 'Fake Currency', value: stats.fake_currency_detected },
    { name: 'Fraud Networks', value: stats.fraud_networks_detected * 5 },
    { name: 'Scams Prevented', value: stats.scams_prevented },
  ] : [];

  if (loading) return (
    <div className="loading-center">
      <div className="spinner spinner-lg"></div>
      <span>Loading Rakshak AI Dashboard...</span>
    </div>
  );

  return (
    <div className="animate-fade">
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 className="page-title">🛡️ Rakshak AI Dashboard</h1>
            <p className="page-subtitle">Real-time fraud intelligence & scam prevention overview</p>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: 'rgba(255,59,92,0.1)', border: '1px solid rgba(255,59,92,0.3)',
            borderRadius: 10, padding: '8px 16px',
          }}>
            <div className="pulse-dot"></div>
            <span style={{ fontSize: '0.82rem', color: '#FF3B5C', fontWeight: 600 }}>
              {stats?.active_alerts} Active Alerts
            </span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      {stats && (
        <div className="stats-grid">
          <StatCard icon="📊" label="Total Reports" value={stats.total_reports} accent="#00C6FF" />
          <StatCard icon="🚨" label="Scams Prevented" value={stats.scams_prevented} accent="#00FF88" />
          <StatCard icon="🎙️" label="Digital Arrests Detected" value={stats.digital_arrests_detected} accent="#FF3B5C" />
          <StatCard icon="💵" label="Fake Currency Detected" value={stats.fake_currency_detected} accent="#FF9933" />
          <StatCard icon="🕸️" label="Fraud Networks Found" value={stats.fraud_networks_detected} accent="#BF5FFF" />
          <StatCard icon="⚠️" label="Avg Risk Score" value={stats.avg_risk_score} suffix="/100" accent="#FFD600" />
        </div>
      )}

      {/* Charts Row */}
      <div className="two-col" style={{ marginBottom: 24 }}>
        {/* Trend Chart */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">📈 30-Day Fraud Trend</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={trends.slice(-14)} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="gScam" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF3B5C" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FF3B5C" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gVoice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#FF9933" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#FF9933" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gCurr" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00FF88" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#00FF88" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: 'rgba(240,244,255,0.4)', fontSize: 11 }} tickLine={false} />
              <YAxis tick={{ fill: 'rgba(240,244,255,0.4)', fontSize: 11 }} tickLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="scam_messages" name="Scam Messages" stroke="#FF3B5C" fill="url(#gScam)" strokeWidth={2} />
              <Area type="monotone" dataKey="voice_scams" name="Voice Scams" stroke="#FF9933" fill="url(#gVoice)" strokeWidth={2} />
              <Area type="monotone" dataKey="fake_currency" name="Fake Currency" stroke="#00FF88" fill="url(#gCurr)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Pie */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">🍕 Threat Distribution</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={90}
                   paddingAngle={4} dataKey="value" label={({ name, percent }) =>
                   `${name} ${(percent*100).toFixed(0)}%`}
                   labelLine={false}>
                {pieData.map((_, i) => (
                  <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Heatmap + Alerts Row */}
      <div className="two-col">
        {/* India Heatmap */}
        <div className="card">
          <div className="section-header">
            <span className="section-title">🗺️ India Fraud Heatmap</span>
            <div style={{ display: 'flex', gap: 8 }}>
              {Object.entries(HEATMAP_COLORS).map(([level, color]) => (
                <span key={level} style={{ fontSize: '0.72rem', color, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span style={{ width: 8, height: 8, background: color, borderRadius: 2, display: 'inline-block' }}></span>
                  {level}
                </span>
              ))}
            </div>
          </div>
          <IndiaHeatmap data={heatmap} />
        </div>

        {/* Alert Feed */}
        <div className="card" style={{ maxHeight: 420, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
          <div className="section-header">
            <span className="section-title">🔔 Live Alert Feed</span>
            <div className="pulse-dot"></div>
          </div>
          <div style={{ flex: 1, overflowY: 'auto', paddingRight: 4 }}>
            {alerts.map(alert => (
              <div key={alert.id} className={`alert-item alert-${alert.risk_level}`}>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, marginBottom: 3 }}>{alert.message}</div>
                  <div style={{ display: 'flex', gap: 12, fontSize: '0.72rem', color: 'rgba(240,244,255,0.4)' }}>
                    {alert.location && <span>📍 {alert.location}</span>}
                    <span>{new Date(alert.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
                <span className={`badge badge-${alert.risk_level.toLowerCase()}`}>{alert.risk_level}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Safety Tips */}
      <div className="card mt-24" style={{ background: 'linear-gradient(135deg, rgba(0,198,255,0.05), rgba(0,255,136,0.04))' }}>
        <div className="section-title mb-16">🤖 AI Safety Recommendations Today</div>
        <div className="three-col">
          {[
            { icon: '📵', tip: 'No government agency (CBI, NCB, RBI, TRAI) ever conducts arrests over phone or video calls. Hang up immediately if threatened.' },
            { icon: '🔒', tip: 'Never share OTP, PIN, CVV, or Aadhaar number with anyone. Your bank will never ask for these.' },
            { icon: '🕸️', tip: 'Verify suspicious phone numbers at Sanchar Saathi (sancharsaathi.gov.in) before responding.' },
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', gap: 12, padding: '14px 16px',
              background: 'rgba(255,255,255,0.03)', borderRadius: 12,
              border: '1px solid rgba(255,255,255,0.07)',
            }}>
              <span style={{ fontSize: '1.6rem', flexShrink: 0 }}>{item.icon}</span>
              <p style={{ fontSize: '0.85rem', color: 'rgba(240,244,255,0.7)', lineHeight: 1.6 }}>{item.tip}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
