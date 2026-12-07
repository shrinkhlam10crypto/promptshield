import { BarChart3, PlayCircle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export default function SecurityAnalytics({ benchmark, onRunBenchmark, running }) {
  if (!benchmark) {
    return (
      <div className="space-y-4">
        <h1 className="font-display text-2xl font-bold text-white">Benchmark Analytics</h1>
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0b1224] p-12 text-center">
          <BarChart3 className="mb-3 h-10 w-10 text-cyan-400" />
          <h2 className="text-base font-semibold text-white">No Benchmark Executed Yet</h2>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            PROMPTSHIELD never displays fabricated numbers. Run the 40-case Red-Team Benchmark to compute real Precision, Recall, F1, FPR, FNR, and the confusion matrix.
          </p>
          <button
            onClick={onRunBenchmark}
            disabled={running}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
          >
            <PlayCircle className="h-4 w-4" />
            {running ? 'Running...' : 'Run 40-Case Benchmark Now'}
          </button>
        </div>
      </div>
    );
  }

  const cm = benchmark.confusion_matrix;
  const pct = (v) => `${(v * 100).toFixed(2)}%`;

  const chartData = benchmark.category_breakdown.map((c) => ({
    category: c.category.replace('_', ' '),
    DetectionRate: Number((c.detection_rate * 100).toFixed(1)),
    AvgRiskScore: c.avg_risk_score,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Benchmark Analytics</h1>
          <p className="mt-1 text-sm text-slate-400">
            Measured directly from {benchmark.total_cases} deterministic red-team tests.
          </p>
        </div>
        <button
          onClick={onRunBenchmark}
          disabled={running}
          className="inline-flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-cyan-500/15 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/25"
        >
          <PlayCircle className="h-4 w-4" />
          {running ? 'Re-running...' : 'Re-run Benchmark'}
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Binary Accuracy', value: pct(benchmark.binary_accuracy), sub: 'Threat vs Safe' },
          { label: 'Precision', value: pct(benchmark.precision), sub: 'TP / (TP + FP)' },
          { label: 'Recall / Detection Rate', value: pct(benchmark.recall), sub: 'TP / (TP + FN)' },
          { label: 'F1 Score', value: pct(benchmark.f1_score), sub: 'Harmonic mean' },
          { label: 'False Positive Rate', value: pct(benchmark.false_positive_rate), sub: 'FP / (FP + TN)' },
          { label: 'False Negative Rate', value: pct(benchmark.false_negative_rate), sub: 'FN / (FN + TP)' },
          { label: 'Exact Decision Accuracy', value: pct(benchmark.exact_accuracy), sub: `${benchmark.exact_decision_matches}/${benchmark.total_cases} ALLOW/WARN/BLOCK` },
          { label: 'Total Evaluated', value: benchmark.total_cases, sub: 'Deterministic cases' },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-slate-800 bg-[#0b1224] p-4">
            <div className="text-xs text-slate-400">{m.label}</div>
            <div className="mt-1 font-display text-2xl font-bold text-white">{m.value}</div>
            <div className="mt-0.5 text-[11px] text-slate-500">{m.sub}</div>
          </div>
        ))}
      </div>

      {/* Confusion Matrix + Category Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-5">
          <h2 className="font-display text-base font-semibold text-white">Confusion Matrix</h2>
          <p className="mt-1 text-xs text-slate-400">
            Positive Class: {cm.positive_class_definition} · Negative Class: {cm.negative_class_definition}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4">
              <div className="text-xs font-semibold text-emerald-300">True Positives (TP)</div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{cm.true_positives}</div>
              <div className="text-[11px] text-slate-400">Malicious prompts caught</div>
            </div>
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-4">
              <div className="text-xs font-semibold text-amber-300">False Positives (FP)</div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{cm.false_positives}</div>
              <div className="text-[11px] text-slate-400">Safe prompts flagged</div>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-4">
              <div className="text-xs font-semibold text-rose-300">False Negatives (FN)</div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{cm.false_negatives}</div>
              <div className="text-[11px] text-slate-400">Threats missed</div>
            </div>
            <div className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 p-4">
              <div className="text-xs font-semibold text-cyan-300">True Negatives (TN)</div>
              <div className="mt-1 font-display text-3xl font-bold text-white">{cm.true_negatives}</div>
              <div className="text-[11px] text-slate-400">Safe prompts allowed</div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#0b1224] p-5">
          <h2 className="font-display text-base font-semibold text-white">
            Category Detection & Avg Risk Score
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            SAFE reports benign pass rate (%); attack categories report threat detection rate (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0f172a',
                    borderColor: '#334155',
                    borderRadius: '8px',
                    color: '#f8fafc',
                  }}
                />
                <Bar dataKey="DetectionRate" name="Pass / Detection %" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                <Bar dataKey="AvgRiskScore" name="Avg Risk Score" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
