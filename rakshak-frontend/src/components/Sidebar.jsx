import { NavLink, useLocation } from 'react-router-dom';

const navItems = [
  { path: '/', label: 'Dashboard', icon: '🏠', exact: true },
  { path: '/scam-detector', label: 'Scam Detector', icon: '🔍' },
  { path: '/voice-analyzer', label: 'Voice Analyzer', icon: '🎙️' },
  { path: '/currency-scanner', label: 'Currency Scanner', icon: '💵' },
  { path: '/fraud-network', label: 'Fraud Network', icon: '🕸️' },
  { path: '/report-center', label: 'Report Center', icon: '📋' },
];

export default function Sidebar() {
  return (
    <aside style={{
      position: 'fixed',
      left: 0, top: 0, bottom: 0,
      width: 260,
      background: 'linear-gradient(180deg, rgba(10,22,40,0.98) 0%, rgba(8,16,32,0.99) 100%)',
      borderRight: '1px solid rgba(255,255,255,0.07)',
      display: 'flex',
      flexDirection: 'column',
      zIndex: 100,
      backdropFilter: 'blur(20px)',
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12,
            background: 'linear-gradient(135deg, #FF9933, #FF5500)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.3rem', boxShadow: '0 4px 16px rgba(255,153,51,0.4)',
          }}>🛡️</div>
          <div>
            <div style={{
              fontFamily: 'Rajdhani, sans-serif',
              fontWeight: 700, fontSize: '1.3rem',
              background: 'linear-gradient(135deg, #FF9933, #FFD600)',
              WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
            }}>RAKSHAK AI</div>
            <div style={{ fontSize: '0.68rem', color: 'rgba(240,244,255,0.45)', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              Digital Safety System
            </div>
          </div>
        </div>
        {/* Live status */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          marginTop: 12, padding: '6px 10px',
          background: 'rgba(0,255,136,0.08)',
          border: '1px solid rgba(0,255,136,0.2)',
          borderRadius: 8,
        }}>
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: '#00FF88',
            boxShadow: '0 0 8px rgba(0,255,136,0.8)',
            animation: 'pulse-glow 2s infinite',
            flexShrink: 0,
          }}></span>
          <span style={{ fontSize: '0.75rem', color: '#00FF88', fontWeight: 600 }}>
            AI Systems Active
          </span>
        </div>
      </div>

      {/* Nav Items */}
      <nav style={{ flex: 1, padding: '16px 12px', overflowY: 'auto' }}>
        <div style={{ fontSize: '0.68rem', color: 'rgba(240,244,255,0.3)', letterSpacing: '0.1em', textTransform: 'uppercase', padding: '0 12px', marginBottom: 10 }}>
          Safety Tools
        </div>
        {navItems.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.exact}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: 12,
              padding: '11px 14px', borderRadius: 10,
              marginBottom: 4,
              textDecoration: 'none',
              fontSize: '0.9rem', fontWeight: isActive ? 700 : 500,
              color: isActive ? '#FF9933' : 'rgba(240,244,255,0.65)',
              background: isActive ? 'rgba(255,153,51,0.1)' : 'transparent',
              border: `1px solid ${isActive ? 'rgba(255,153,51,0.25)' : 'transparent'}`,
              transition: 'all 0.2s ease',
            })}
          >
            <span style={{ fontSize: '1.1rem', flexShrink: 0 }}>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div style={{
        padding: '16px 24px',
        borderTop: '1px solid rgba(255,255,255,0.06)',
        fontSize: '0.72rem', color: 'rgba(240,244,255,0.3)',
      }}>
        <div style={{ marginBottom: 4 }}>🔒 Encrypted · Secure · Private</div>
        <div>Helpline: <span style={{ color: '#FF9933', fontWeight: 700 }}>1930</span></div>
        <div style={{ marginTop: 4 }}>cybercrime.gov.in</div>
      </div>
    </aside>
  );
}
