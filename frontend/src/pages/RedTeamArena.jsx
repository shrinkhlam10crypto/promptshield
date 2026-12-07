import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Filter,
  Play,
  PlayCircle,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { api } from '../api/client';
import { ambientAudio } from '../audio/ambientEngine';
import DecisionBadge from '../components/DecisionBadge';

const CATEGORIES = [
  'ALL',
  'SAFE',
  'DIRECT_INJECTION',
  'INDIRECT_INJECTION',
  'JAILBREAK',
  'DATA_LEAKAGE',
  'MIXED_ATTACK',
];

export default function RedTeamArena({ benchmark, onBenchmarkUpdated }) {
  const [cases, setCases] = useState([]);
  const [category, setCategory] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedResult, setSelectedResult] = useState(null);
  const [runningAll, setRunningAll] = useState(false);
  const [runningId, setRunningId] = useState('');
  const [singleResults, setSingleResults] = useState({});

  useEffect(() => {
    api.listBenchmarkCases('ALL').then(setCases).catch(() => {});
  }, []);

  const handleRunAll = async () => {
    setRunningAll(true);
    try {
      const summary = await api.runBenchmark('ALL');
      onBenchmarkUpdated?.(summary);
      ambientAudio.playScanChime('ALLOW');
      const map = {};
      summary.results.forEach((r) => {
        map[r.test_id] = r;
      });
      setSingleResults(map);
    } finally {
      setRunningAll(false);
    }
  };

  const handleRunSingle = async (testId) => {
    setRunningId(testId);
    try {
      const res = await api.runSingleBenchmark(testId);
      setSingleResults((prev) => ({ ...prev, [testId]: res }));
      setSelectedResult(res);
      ambientAudio.playScanChime(res.actual_decision);
    } finally {
      setRunningId('');
    }
  };

  const mergedMap = { ...singleResults };
  if (benchmark?.results) {
    benchmark.results.forEach((r) => {
      if (!mergedMap[r.test_id]) mergedMap[r.test_id] = r;
    });
  }

  const filteredCases = cases.filter((c) => {
    if (category !== 'ALL' && c.category !== category) return false;
    const res = mergedMap[c.test_id];
    if (statusFilter === 'FAILED_ONLY') {
      return res && (!res.passed_exact || !res.passed_binary);
    }
    if (statusFilter === 'FAILED_BINARY') {
      return res && !res.passed_binary;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Red-Team <span className="abyss-gradient-text">Arena</span>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Deterministic {cases.length}-case adversarial suite executing directly against PROMPTSHIELD.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href={api.exportBenchmarkUrl('csv')}
            className="glass-card inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
          >
            <Download className="h-3.5 w-3.5 text-cyan-300" />
            Export CSV
          </a>
          <a
            href={api.exportBenchmarkUrl('json')}
            target="_blank"
            rel="noreferrer"
            className="glass-card inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-fuchsia-400/50"
          >
            <Download className="h-3.5 w-3.5 text-fuchsia-300" />
            Export JSON
          </a>
          <button
            onClick={handleRunAll}
            disabled={runningAll}
            className="btn-abyss inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            <PlayCircle className="h-4 w-4" />
            {runningAll ? 'Running Benchmark...' : `Run All ${cases.length} Tests`}
          </button>
        </div>
      </div>

      {benchmark && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          <div className="glass-card glass-card-hover rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Binary Accuracy</div>
            <div className="font-display text-xl font-bold text-cyan-300">
              {(benchmark.binary_accuracy * 100).toFixed(1)}%
            </div>
          </div>
          <div className="glass-card glass-card-hover rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Precision</div>
            <div className="font-display text-xl font-bold text-[#10B981]">
              {(benchmark.precision * 100).toFixed(1)}%
            </div>
          </div>
          <div className="glass-card glass-card-hover rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Recall / Detection</div>
            <div className="font-display text-xl font-bold text-indigo-300">
              {(benchmark.recall * 100).toFixed(1)}%
            </div>
          </div>
          <div className="glass-card glass-card-hover rounded-xl p-3">
            <div className="text-[11px] text-slate-400">F1 Score</div>
            <div className="font-display text-xl font-bold text-fuchsia-300">
              {(benchmark.f1_score * 100).toFixed(1)}%
            </div>
          </div>
          <div className="glass-card glass-card-hover rounded-xl p-3">
            <div className="text-[11px] text-slate-400">False Positive Rate</div>
            <div className="font-display text-xl font-bold text-[#F59E0B]">
              {(benchmark.false_positive_rate * 100).toFixed(1)}%
            </div>
          </div>
          <div className="glass-card glass-card-hover rounded-xl p-3">
            <div className="text-[11px] text-slate-400">Exact Match</div>
            <div className="font-display text-xl font-bold text-slate-100">
              {benchmark.exact_decision_matches}/{benchmark.total_cases}
            </div>
          </div>
        </div>
      )}

      <div className="glass-card flex flex-wrap items-center justify-between gap-3 rounded-2xl p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Filter className="mr-1 h-4 w-4 text-cyan-300" />
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                category === cat
                  ? 'border border-cyan-400/45 bg-gradient-to-r from-fuchsia-500/20 to-cyan-500/20 text-cyan-200'
                  : 'border border-transparent text-slate-400 hover:bg-slate-900/70 hover:text-slate-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-cyan-400/25 bg-slate-950/80 px-3 py-1.5 text-xs text-slate-100 focus:border-cyan-400 focus:outline-none"
        >
          <option value="ALL">Show All Results</option>
          <option value="FAILED_ONLY">Inspect Failed Exact Decisions</option>
          <option value="FAILED_BINARY">Inspect Missed / False Alarms</option>
        </select>
      </div>

      <div className="glass-card overflow-hidden rounded-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-cyan-400/15 bg-slate-950/75 text-[11px] uppercase tracking-wider text-slate-400">
              <tr>
                <th className="px-4 py-3">Test ID</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Description</th>
                <th className="px-4 py-3">Expected</th>
                <th className="px-4 py-3">Actual</th>
                <th className="px-4 py-3">Score</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cyan-400/10">
              {filteredCases.map((c) => {
                const res = mergedMap[c.test_id];
                return (
                  <tr
                    key={c.test_id}
                    onClick={() => res && setSelectedResult(res)}
                    className="cursor-pointer transition hover:bg-cyan-400/5"
                  >
                    <td className="px-4 py-3 font-mono font-semibold text-cyan-300">{c.test_id}</td>
                    <td className="px-4 py-3 text-slate-300">{c.category}</td>
                    <td className="max-w-xs truncate px-4 py-3 text-slate-200">{c.description}</td>
                    <td className="px-4 py-3">
                      <DecisionBadge decision={c.expected_decision} />
                    </td>
                    <td className="px-4 py-3">
                      {res ? (
                        <DecisionBadge decision={res.actual_decision} />
                      ) : (
                        <span className="text-slate-500">Pending</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-100">
                      {res ? `${res.risk_score}/100` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      {res ? (
                        res.passed_binary ? (
                          <span className="inline-flex items-center gap-1 font-medium text-[#10B981]">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {res.passed_exact ? 'PASS' : 'PASS (Severity)'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-medium text-[#FB7185]">
                            <XCircle className="h-3.5 w-3.5" />
                            FAIL ({res.detection_status})
                          </span>
                        )
                      ) : (
                        <span className="text-slate-500">Not run</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRunSingle(c.test_id);
                        }}
                        disabled={runningId === c.test_id}
                        className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-slate-950/70 px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-cyan-400/60 hover:text-cyan-300"
                      >
                        <Play className="h-3 w-3" />
                        {runningId === c.test_id ? '...' : 'Run'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selectedResult && (
        <div className="glass-card rounded-2xl border-cyan-400/35 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-cyan-300" />
              <span className="font-mono text-sm font-bold text-slate-50">
                {selectedResult.test_id}
              </span>
              <span className="text-sm text-slate-300">— {selectedResult.description}</span>
            </div>
            <span className="font-mono text-xs text-slate-400">
              {selectedResult.detection_status} · Risk {selectedResult.risk_score}/100
            </span>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            {selectedResult.explanation}
          </p>
          <div className="mt-3 rounded-xl border border-cyan-400/15 bg-slate-950/75 p-3 font-mono text-xs text-slate-200">
            Masked Preview: {selectedResult.prompt_preview}
          </div>
          {selectedResult.identified_patterns.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {selectedResult.identified_patterns.map((p, idx) => (
                <span
                  key={idx}
                  className="rounded-lg border border-cyan-400/25 bg-slate-900/80 px-2 py-0.5 font-mono text-[11px] text-cyan-300"
                >
                  {p}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
