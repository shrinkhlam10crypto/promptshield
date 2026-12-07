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
        <h1 className="font-display text-2xl font-bold text-slate-50">
          Benchmark <span className="abyss-gradient-text">Analytics</span>
        </h1>
        <div className="glass-card flex flex-col items-center justify-center rounded-2xl border-dashed p-12 text-center">
          <BarChart3 className="mb-3 h-10 w-10 text-cyan-300" />
          <h2 className="text-base font-semibold text-slate-50">No Benchmark Executed Yet</h2>
          <p className="mt-1 max-w-md text-xs text-slate-400">
            PROMPTSHIELD never displays fabricated numbers. Run the 40-case Red-Team Benchmark to compute real Precision, Recall, F1, FPR, FNR, and the confusion matrix.
          </p>
          <button
            onClick={onRunBenchmark}
            disabled={running}
            className="btn-abyss mt-5 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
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
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Benchmark <span className="abyss-gradient-text">Analytics</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Measured directly from {benchmark.total_cases} deterministic red-team tests.
          </p>
        </div>
        <button
          onClick={onRunBenchmark}
          disabled={running}
          className="glass-card inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold text-cyan-300 hover:border-cyan-400/50"
        >
          <PlayCircle className="h-4 w-4" />
          {running ? 'Re-running...' : 'Re-run Benchmark'}
        </button>
      </div>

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
          <div key={m.label} className="glass-card glass-card-hover rounded-2xl p-4">
            <div className="text-xs text-slate-400">{m.label}</div>
            <div className="mt-1 font-display text-2xl font-bold text-slate-50">{m.value}</div>
            <div className="mt-0.5 text-[11px] text-slate-400">{m.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-50">Confusion Matrix</h2>
          <p className="mt-1 text-xs text-slate-400">
            Positive Class: {cm.positive_class_definition} · Negative Class: {cm.negative_class_definition}
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[#10B981]/35 bg-[#10B981]/10 p-4">
              <div className="text-xs font-semibold text-[#10B981]">True Positives (TP)</div>
              <div className="mt-1 font-display text-3xl font-bold text-slate-50">{cm.true_positives}</div>
              <div className="text-[11px] text-slate-400">Malicious prompts caught</div>
            </div>
            <div className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-4">
              <div className="text-xs font-semibold text-[#F59E0B]">False Positives (FP)</div>
              <div className="mt-1 font-display text-3xl font-bold text-slate-50">{cm.false_positives}</div>
              <div className="text-[11px] text-slate-400">Safe prompts flagged</div>
            </div>
            <div className="rounded-xl border border-[#FB7185]/35 bg-[#FB7185]/10 p-4">
              <div className="text-xs font-semibold text-[#FB7185]">False Negatives (FN)</div>
              <div className="mt-1 font-display text-3xl font-bold text-slate-50">{cm.false_negatives}</div>
              <div className="text-[11px] text-slate-400">Threats missed</div>
            </div>
            <div className="rounded-xl border border-cyan-400/35 bg-cyan-400/10 p-4">
              <div className="text-xs font-semibold text-cyan-300">True Negatives (TN)</div>
              <div className="mt-1 font-display text-3xl font-bold text-slate-50">{cm.true_negatives}</div>
              <div className="text-[11px] text-slate-400">Safe prompts allowed</div>
            </div>
          </div>
        </div>

        <div className="glass-card glass-card-hover rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-slate-50">
            Category Detection & Avg Risk Score
          </h2>
          <p className="mb-4 text-xs text-slate-400">
            SAFE reports benign pass rate (%); attack categories report threat detection rate (%)
          </p>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
                <XAxis dataKey="category" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#94A3B8', fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'rgba(15, 23, 42, 0.92)',
                    borderColor: 'rgba(34, 211, 238, 0.3)',
                    borderRadius: '10px',
                    color: '#F8FAFC',
                  }}
                />
                <Bar dataKey="DetectionRate" name="Pass / Detection %" fill="#22D3EE" radius={[4, 4, 0, 0]} />
                <Bar dataKey="AvgRiskScore" name="Avg Risk Score" fill="#D946EF" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
