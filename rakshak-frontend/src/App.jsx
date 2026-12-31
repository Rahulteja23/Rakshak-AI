import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const ScamDetector = lazy(() => import('./pages/ScamDetector'));
const VoiceAnalyzer = lazy(() => import('./pages/VoiceAnalyzer'));
const CurrencyScanner = lazy(() => import('./pages/CurrencyScanner'));
const FraudNetwork = lazy(() => import('./pages/FraudNetwork'));
const ReportCenter = lazy(() => import('./pages/ReportCenter'));

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Suspense fallback={<p role="status">Loading…</p>}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/scam-detector" element={<ScamDetector />} />
              <Route path="/voice-analyzer" element={<VoiceAnalyzer />} />
              <Route path="/currency-scanner" element={<CurrencyScanner />} />
              <Route path="/fraud-network" element={<FraudNetwork />} />
              <Route path="/report-center" element={<ReportCenter />} />
            </Routes>
          </Suspense>
        </main>
      </div>
    </BrowserRouter>
  );
}
