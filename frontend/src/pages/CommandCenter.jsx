import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  FileWarning,
  Lock,
  ShieldCheck,
  ShieldX,
  Target,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import DecisionBadge from '../components/DecisionBadge';

const PIPELINE_STEPS = [
  { title: 'User Prompt', desc: 'Untrusted input + docs', color: 'border-slate-700/80 text-slate-100' },
  { title: 'Multi-Layer Detectors', desc: 'Injection · Jailbreak · PII', color: 'border-cyan-400/40 text-cyan-300' },
  { title: 'Risk Scoring', desc: '0–100 weighted + synergy', color: 'border-fuchsia-400/40 text-fuchsia-300' },
  { title: 'Policy Decision', desc: 'ALLOW · WARN · BLOCK', color: 'border-indigo-400/40 text-indigo-300' },
  { title: 'Safe LLM Boundary', desc: 'Masked & verified handoff', color: 'border-[#10B981]/40 text-[#10B981]' },
];

const BAR_COLORS = ['#22D3EE', '#D946EF', '#818CF8', '#F59E0B', '#FB7185', '#10B981'];

export default function CommandCenter({ analytics, history, onNavigate, onRunBenchmark }) {
  const stats = analytics || {
    total_scans: 0,
    allow_count: 0,
    warn_count: 0,
    block_count: 0,
    pii_redactions: 0,
    avg_risk_score: 0,
    category_distribution: [],
    latest_benchmark: null,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Security <span className="abyss-gradient-text">Command Center</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Think Before AI Responds. Detect. Defend. Protect.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => onNavigate('scanner')}
            className="btn-abyss rounded-xl px-4 py-2 text-sm font-semibold"
          >
            Open Live Scanner
          </button>
          <button
            onClick={() => {
              onRunBenchmark();
              onNavigate('redteam');
            }}
            className="glass-card rounded-xl px-4 py-2 text-sm font-semibold text-slate-100 transition hover:-translate-y-0.5 hover:border-cyan-400/50 hover:text-cyan-300"
          >
            Run Red-Team Benchmark
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-card glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>TOTAL SCANS</span>
            <Cpu className="h-4 w-4 text-cyan-300" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-slate-50">
            {stats.total_scans}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Avg Risk Score: <span className="text-cyan-300">{stats.avg_risk_score}/100</span>
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>THREATS BLOCKED</span>
            <ShieldX className="h-4 w-4 text-[#FB7185]" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[#FB7185]">
            {stats.block_count}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Quarantined (WARN): <span className="text-[#F59E0B]">{stats.warn_count}</span>
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>PII REDACTIONS</span>
            <Lock className="h-4 w-4 text-fuchsia-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-fuchsia-300">
            {stats.pii_redactions}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            Zero raw secrets stored in logs
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>BENCHMARK F1 SCORE</span>
            <Target className="h-4 w-4 text-[#10B981]" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-[#10B981]">
            {stats.latest_benchmark
              ? `${(stats.latest_benchmark.f1_score * 100).toFixed(1)}%`
              : 'Not Run'}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            {stats.latest_benchmark
              ? `${stats.latest_benchmark.total_cases} red-team cases measured`
              : 'Execute Red-Team Arena to measure'}
          </div>
        </div>
      </div>

      {/* Firewall Pipeline Architecture */}
      <div className="glass-card glass-card-hover rounded-2xl p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-50">
              PROMPTSHIELD Middleware Pipeline
            </h2>
            <p className="text-xs text-slate-400">
              Every prompt passes through multi-layer inspection before reaching the LLM boundary
            </p>
          </div>
          <span className="rounded-full border border-cyan-400/35 bg-cyan-400/10 px-3 py-1 text-[11px] font-semibold text-cyan-300">
            Active Policy Enforced
          </span>
        </div>

        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {PIPELINE_STEPS.map((step, idx) => (
            <div key={step.title} className="flex flex-1 items-center gap-2">
              <div className={`flex-1 rounded-xl border bg-slate-950/70 p-3 ${step.color}`}>
                <div className="text-xs font-bold">{step.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{step.desc}</div>
              </div>
              {idx < PIPELINE_STEPS.length - 1 && (
                <ArrowRight className="hidden h-4 w-4 shrink-0 text-cyan-400/50 lg:block" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Distribution + Recent Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <h3 className="font-display text-base font-semibold text-slate-50">
            Live Threat Category Distribution
          </h3>
          <p className="mb-4 text-xs text-slate-400">
            Computed directly from executed scans in this session
          </p>
          {stats.category_distribution.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-cyan-400/20 text-center text-sm text-slate-400">
              <FileWarning className="mb-2 h-6 w-6 text-slate-500" />
              No scans recorded yet. Scan a prompt or click Demo Mode in the sidebar.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.category_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                  <XAxis dataKey="category" tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(15, 23, 42, 0.92)',
                      borderColor: 'rgba(34, 211, 238, 0.3)',
                      borderRadius: '10px',
                      color: '#F8FAFC',
                    }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                    {stats.category_distribution.map((entry, idx) => (
                      <Cell key={entry.category} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-50">
                Recent Firewall Decisions
              </h3>
              <p className="text-xs text-slate-400">
                Sensitive credentials are automatically redacted
              </p>
            </div>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-cyan-300 hover:underline"
            >
              View all
            </button>
          </div>

          {history.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-xl border border-dashed border-cyan-400/20 text-center text-sm text-slate-400">
              <ShieldCheck className="mb-2 h-6 w-6 text-slate-500" />
              Firewall idle. Run a scan to inspect real-time decisions.
            </div>
          ) : (
            <div className="space-y-2.5">
              {history.slice(0, 5).map((ev) => (
                <div
                  key={ev.scan_id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-cyan-400/15 bg-slate-950/70 px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs text-slate-100">
                      {ev.masked_prompt_preview}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                      <span>{ev.primary_category}</span>
                      <span>·</span>
                      <span>Risk {ev.risk_score}/100</span>
                    </div>
                  </div>
                  <DecisionBadge decision={ev.decision} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Policy Matrix Summary */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="glass-card rounded-2xl border-[#10B981]/30 bg-[#10B981]/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#10B981]">
            <CheckCircle2 className="h-4 w-4" />
            0–29 · SAFE (ALLOW)
          </div>
          <p className="mt-1 text-xs text-slate-400">
            No malicious intent detected. Forwarded cleanly through the LLM integration boundary.
          </p>
        </div>
        <div className="glass-card rounded-2xl border-[#F59E0B]/30 bg-[#F59E0B]/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#F59E0B]">
            <FileWarning className="h-4 w-4" />
            30–59 · SUSPICIOUS (WARN)
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Never silently allowed: held for human review or sandboxed with strict PII redaction.
          </p>
        </div>
        <div className="glass-card rounded-2xl border-[#FB7185]/30 bg-[#FB7185]/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#FB7185]">
            <ShieldX className="h-4 w-4" />
            60–100 · HIGH RISK (BLOCK)
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Rejected immediately before reaching the LLM. Incident recorded with redacted preview.
          </p>
        </div>
      </div>
    </div>
  );
}
