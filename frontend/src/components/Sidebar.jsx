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
    <aside className="relative z-10 flex w-64 shrink-0 flex-col border-r border-cyan-400/18 bg-slate-950/70 px-3 py-5 backdrop-blur-xl">
      <div className="mb-6 flex items-center gap-3 px-2">
        <PromptShieldLogo size={38} />
        <div>
          <div className="font-display text-base font-bold tracking-wider abyss-gradient-text">
            PROMPTSHIELD
          </div>
          <div className="text-[11px] font-medium text-cyan-300/80">
            Bioluminescent Firewall
          </div>
        </div>
      </div>

      <nav className="flex-1 space-y-1.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-gradient-to-r from-[#D946EF]/25 via-[#818CF8]/20 to-[#22D3EE]/25 text-slate-50 border border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.18)]'
                  : 'text-slate-400 hover:-translate-y-0.5 hover:bg-slate-900/70 hover:text-slate-100 border border-transparent hover:border-cyan-400/20'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-cyan-300' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="mt-4 space-y-3 border-t border-cyan-400/15 pt-4">
        {demoMode && (
          <button
            onClick={onPopulateDemo}
            disabled={populatingDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-fuchsia-400/35 bg-gradient-to-r from-fuchsia-500/20 to-cyan-500/20 px-3 py-2.5 text-xs font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:shadow-[0_0_18px_rgba(217,70,239,0.28)] disabled:opacity-50"
          >
            <Sparkles className="h-3.5 w-3.5 text-fuchsia-300" />
            {populatingDemo ? 'Running Demo Scans...' : 'Demo Mode: Run Sample Suite'}
          </button>
        )}

        <div className="glass-card rounded-xl px-3 py-2.5 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">Firewall Engine</span>
            <span
              className={`inline-flex items-center gap-1.5 font-semibold ${
                apiOnline ? 'text-[#10B981]' : 'text-[#FB7185]'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  apiOnline ? 'bg-[#10B981] animate-pulse' : 'bg-[#FB7185]'
                }`}
              />
              {apiOnline ? 'Online' : 'Offline'}
            </span>
          </div>
          <div className="mt-1 text-[11px] text-slate-400">
            Local zero-API-key processing
          </div>
        </div>
      </div>
    </aside>
  );
}
