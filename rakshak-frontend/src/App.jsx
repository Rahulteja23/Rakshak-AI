import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ScamDetector from './pages/ScamDetector';
import VoiceAnalyzer from './pages/VoiceAnalyzer';
import CurrencyScanner from './pages/CurrencyScanner';
import FraudNetwork from './pages/FraudNetwork';
import ReportCenter from './pages/ReportCenter';

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/scam-detector" element={<ScamDetector />} />
            <Route path="/voice-analyzer" element={<VoiceAnalyzer />} />
            <Route path="/currency-scanner" element={<CurrencyScanner />} />
            <Route path="/fraud-network" element={<FraudNetwork />} />
            <Route path="/report-center" element={<ReportCenter />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
