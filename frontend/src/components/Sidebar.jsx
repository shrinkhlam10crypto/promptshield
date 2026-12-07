import {
  Activity,
  BarChart3,
  BookOpen,
  History,
  Lock,
  ScanSearch,
  Settings,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import PromptShieldLogo from './Logo';

const NAV_ITEMS = [
  { id: 'command', label: 'Command Center', icon: Activity },
  { id: 'scanner', label: 'Live Scanner', icon: ScanSearch },
  { id: 'redteam', label: 'Red-Team Arena', icon: ShieldAlert },
  { id: 'privacy', label: 'Privacy Guard', icon: Lock },
  { id: 'analytics', label: 'Benchmark Analytics', icon: BarChart3 },
  { id: 'history', label: 'Event History', icon: History },
  { id: 'settings', label: 'Security Settings', icon: Settings },
  { id: 'docs', label: 'Documentation', icon: BookOpen },
];

export default function Sidebar({
  activeTab,
  onSelectTab,
  apiOnline,
  demoMode,
  onPopulateDemo,
  populatingDemo,
}) {
  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-800/80 bg-[#080d1a] px-3 py-5">
      <div className="mb-6 flex items-center gap-3 px-2">
        <PromptShieldLogo size={38} />
        <div>
          <div className="font-display text-base font-bold tracking-wider text-white">
            PROMPTSHIELD
          </div>
          <div className="text-[11px] font-medium text-cyan-400/90">
            LLM Security Firewall
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-all ${
                active
                  ? 'bg-gradient-to-r from-cyan-500/15 to-blue-600/15 text-cyan-300 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-100 border border-transparent'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-cyan-400' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-4 space-y-3 border-t border-slate-800/80 pt-4">
        {demoMode && (
          <button
            onClick={onPopulateDemo}
            disabled={populatingDemo}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-violet-500/40 bg-violet-500/15 px-3 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-500/25 disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-violet-300" />
            {populatingDemo ? 'Running Demo Scans...' : 'Demo Mode: Run Sample Suite'}
          </button>
        )}

        <div className="rounded-lg border border-slate-800 bg-[#0b1224] px-3 py-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Firewall Engine</span>
            <span
              className={`inline-flex items-center gap-1.5 font-medium ${
                apiOnline ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  apiOnline ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'
                }`}
              />
              {apiOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Local zero-API-key processing
          </div>
        </div>
      </div>
    </aside>
  );
}
