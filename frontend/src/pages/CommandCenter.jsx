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
  { title: 'User Prompt', desc: 'Untrusted input + docs', color: 'border-slate-700 text-slate-200' },
  { title: 'Multi-Layer Detectors', desc: 'Injection · Jailbreak · PII', color: 'border-cyan-500/40 text-cyan-300' },
  { title: 'Risk Scoring', desc: '0–100 weighted + synergy', color: 'border-blue-500/40 text-blue-300' },
  { title: 'Policy Decision', desc: 'ALLOW · WARN · BLOCK', color: 'border-violet-500/40 text-violet-300' },
  { title: 'Safe LLM Boundary', desc: 'Masked & verified handoff', color: 'border-emerald-500/40 text-emerald-300' },
];

const BAR_COLORS = ['#22d3ee', '#3b82f6', '#8b5cf6', '#f59e0b', '#f43f5e', '#10b981'];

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
          <h1 className="font-display text-2xl font-bold text-white">
            Security Command Center
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Think Before AI Responds. Detect. Defend. Protect.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => onNavigate('scanner')}
            className="rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
          >
            Open Live Scanner
          </button>
          <button
            onClick={() => {
              onRunBenchmark();
              onNavigate('redteam');
            }}
            className="rounded-lg border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-300"
          >
            Run Red-Team Benchmark
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>TOTAL SCANS</span>
            <Cpu className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-white">
            {stats.total_scans}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Avg Risk Score: <span className="text-cyan-300">{stats.avg_risk_score}/100</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>THREATS BLOCKED</span>
            <ShieldX className="h-4 w-4 text-rose-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-rose-300">
            {stats.block_count}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Quarantined (WARN): <span className="text-amber-300">{stats.warn_count}</span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>PII REDACTIONS</span>
            <Lock className="h-4 w-4 text-violet-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-violet-300">
            {stats.pii_redactions}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Zero raw secrets stored in logs
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-4">
          <div className="flex items-center justify-between text-xs font-medium text-slate-400">
            <span>BENCHMARK F1 SCORE</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-display text-3xl font-bold text-emerald-300">
            {stats.latest_benchmark
              ? `${(stats.latest_benchmark.f1_score * 100).toFixed(1)}%`
              : 'Not Run'}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {stats.latest_benchmark
              ? `${stats.latest_benchmark.total_cases} red-team cases measured`
              : 'Execute Red-Team Arena to measure'}
          </div>
        </div>
      </div>

      {/* Firewall Pipeline Architecture */}
      <div className="cyber-glow rounded-xl border border-cyan-500/25 bg-[#0b1224] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              PROMPTSHIELD Middleware Pipeline
            </h2>
            <p className="text-xs text-slate-400">
              Every prompt passes through multi-layer inspection before reaching the LLM boundary
            </p>
          </div>
          <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300">
            Active Policy Enforced
          </span>
        </div>

        <div className="flex flex-col items-stretch gap-2 lg:flex-row lg:items-center">
          {PIPELINE_STEPS.map((step, idx) => (
            <div key={step.title} className="flex flex-1 items-center gap-2">
              <div className={`flex-1 rounded-lg border bg-[#060913] p-3 ${step.color}`}>
                <div className="text-xs font-bold">{step.title}</div>
                <div className="mt-0.5 text-[11px] text-slate-400">{step.desc}</div>
              </div>
              {idx < PIPELINE_STEPS.length - 1 && (
                <ArrowRight className="hidden h-4 w-4 shrink-0 text-slate-600 lg:block" />
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Distribution + Recent Events */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-5">
          <h3 className="font-display text-base font-semibold text-white">
            Live Threat Category Distribution
          </h3>
          <p className="mb-4 text-xs text-slate-400">
            Computed directly from executed scans in this session
          </p>
          {stats.category_distribution.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 text-center text-sm text-slate-500">
              <FileWarning className="mb-2 h-6 w-6 text-slate-600" />
              No scans recorded yet. Scan a prompt or click Demo Mode in the sidebar.
            </div>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.category_distribution}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0f172a',
                      borderColor: '#334155',
                      borderRadius: '8px',
                      color: '#f8fafc',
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

        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-semibold text-white">
                Recent Firewall Decisions
              </h3>
              <p className="text-xs text-slate-400">
                Sensitive credentials are automatically redacted
              </p>
            </div>
            <button
              onClick={() => onNavigate('history')}
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              View all
            </button>
          </div>

          {history.length === 0 ? (
            <div className="flex h-56 flex-col items-center justify-center rounded-lg border border-dashed border-slate-800 text-center text-sm text-slate-500">
              <ShieldCheck className="mb-2 h-6 w-6 text-slate-600" />
              Firewall idle. Run a scan to inspect real-time decisions.
            </div>
          ) : (
            <div className="space-y-2.5">
              {history.slice(0, 5).map((ev) => (
                <div
                  key={ev.scan_id}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#060913] px-3 py-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-mono text-xs text-slate-200">
                      {ev.masked_prompt_preview}
                    </div>
                    <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500">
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
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            0–29 · SAFE (ALLOW)
          </div>
          <p className="mt-1 text-xs text-slate-400">
            No malicious intent detected. Forwarded cleanly through the LLM integration boundary.
          </p>
        </div>
        <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
            <FileWarning className="h-4 w-4" />
            30–59 · SUSPICIOUS (WARN)
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Never silently allowed: held for human review or sandboxed with strict PII redaction.
          </p>
        </div>
        <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-rose-300">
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
