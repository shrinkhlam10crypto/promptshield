import { useCallback, useEffect, useState } from 'react';
import { api } from './api/client';
import AbyssBackdrop from './components/AbyssBackdrop';
import Sidebar from './components/Sidebar';
import TopNavbar from './components/TopNavbar';
import CommandCenter from './pages/CommandCenter';
import Documentation from './pages/Documentation';
import EventHistory from './pages/EventHistory';
import LiveScanner from './pages/LiveScanner';
import PrivacyGuard from './pages/PrivacyGuard';
import RedTeamArena from './pages/RedTeamArena';
import SecurityAnalytics from './pages/SecurityAnalytics';
import SecuritySettings from './pages/SecuritySettings';

export default function App() {
  const [activeTab, setActiveTab] = useState('command');
  const [apiOnline, setApiOnline] = useState(false);
  const [analytics, setAnalytics] = useState(null);
  const [history, setHistory] = useState([]);
  const [settings, setSettings] = useState(null);
  const [benchmark, setBenchmark] = useState(null);
  const [latestVerdict, setLatestVerdict] = useState(null);
  const [runningBenchmark, setRunningBenchmark] = useState(false);
  const [populatingDemo, setPopulatingDemo] = useState(false);

  const refreshState = useCallback(async () => {
    try {
      await api.health();
      setApiOnline(true);
      const [stats, hist, cfg, latestBench] = await Promise.all([
        api.getAnalytics(),
        api.getHistory('ALL'),
        api.getSettings(),
        api.getLatestBenchmark(),
      ]);
      setAnalytics(stats);
      setHistory(hist);
      setSettings(cfg);
      if (hist.length > 0) {
        setLatestVerdict((prev) => prev || hist[0].decision);
      }
      if (latestBench) setBenchmark(latestBench);
    } catch {
      setApiOnline(false);
    }
  }, []);

  useEffect(() => {
    refreshState();
  }, [refreshState]);

  const handleRunBenchmark = async () => {
    setRunningBenchmark(true);
    try {
      const summary = await api.runBenchmark('ALL');
      setBenchmark(summary);
      await refreshState();
    } finally {
      setRunningBenchmark(false);
    }
  };

  const handlePopulateDemo = async () => {
    setPopulatingDemo(true);
    try {
      await api.populateDemo();
      await refreshState();
    } finally {
      setPopulatingDemo(false);
    }
  };

  return (
    <div className="relative flex min-h-screen bg-[#070913] text-[#F8FAFC]">
      <AbyssBackdrop />

      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        apiOnline={apiOnline}
        demoMode={settings?.demo_mode ?? true}
        onPopulateDemo={handlePopulateDemo}
        populatingDemo={populatingDemo}
      />

      <main className="relative z-10 flex-1 overflow-y-auto px-6 py-5 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <TopNavbar latestVerdict={latestVerdict} apiOnline={apiOnline} />

          {!apiOnline && (
            <div className="mb-5 rounded-xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-4 py-3 text-xs text-amber-200">
              Backend API is currently unreachable at <code className="font-mono">/api</code>. Start the FastAPI server with{' '}
              <code className="font-mono">uvicorn app.main:app --reload</code> inside <code className="font-mono">backend/</code>.
            </div>
          )}

          <div key={activeTab} className="tab-stagger">
            {activeTab === 'command' && (
              <CommandCenter
                analytics={analytics}
                history={history}
                onNavigate={setActiveTab}
                onRunBenchmark={handleRunBenchmark}
              />
            )}
            {activeTab === 'scanner' && (
              <LiveScanner
                onScanComplete={refreshState}
                onVerdictChange={setLatestVerdict}
              />
            )}
            {activeTab === 'redteam' && (
              <RedTeamArena
                benchmark={benchmark}
                onBenchmarkUpdated={(summary) => {
                  setBenchmark(summary);
                  refreshState();
                }}
              />
            )}
            {activeTab === 'privacy' && <PrivacyGuard />}
            {activeTab === 'analytics' && (
              <SecurityAnalytics
                benchmark={benchmark}
                onRunBenchmark={handleRunBenchmark}
                running={runningBenchmark}
              />
            )}
            {activeTab === 'history' && (
              <EventHistory history={history} onRefresh={refreshState} />
            )}
            {activeTab === 'settings' && (
              <SecuritySettings
                settings={settings}
                onSettingsSaved={(cfg) => setSettings(cfg)}
              />
            )}
            {activeTab === 'docs' && <Documentation />}
          </div>
        </div>
      </main>
    </div>
  );
}
