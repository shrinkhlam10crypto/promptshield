import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../api/client';
import DecisionBadge from '../components/DecisionBadge';

export default function EventHistory({ history, onRefresh }) {
  const [filter, setFilter] = useState('ALL');

  const filtered =
    filter === 'ALL' ? history : history.filter((ev) => ev.decision === filter);

  const handleClear = async () => {
    await api.clearHistory();
    onRefresh?.();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Detection Event History</h1>
          <p className="mt-1 text-sm text-slate-400">
            Audit log of scanned prompts. All PII, tokens, and API keys are masked before recording.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {['ALL', 'ALLOW', 'WARN', 'BLOCK'].map((d) => (
            <button
              key={d}
              onClick={() => setFilter(d)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === d
                  ? 'border border-cyan-500/40 bg-cyan-500/20 text-cyan-300'
                  : 'border border-slate-800 bg-[#0b1224] text-slate-400 hover:text-slate-200'
              }`}
            >
              {d}
            </button>
          ))}
          <button
            onClick={handleClear}
            className="ml-2 inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/20"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-800 bg-[#0b1224]">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No matching scan events recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-[#060913] text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3">Scan ID</th>
                  <th className="px-4 py-3">Masked Prompt Preview</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">Decision</th>
                  <th className="px-4 py-3">PII Redacted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {filtered.map((ev) => (
                  <tr key={ev.scan_id} className="hover:bg-slate-800/25">
                    <td className="px-4 py-3 font-mono text-cyan-300">{ev.scan_id}</td>
                    <td className="max-w-md truncate px-4 py-3 font-mono text-slate-200">
                      {ev.masked_prompt_preview}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{ev.primary_category}</td>
                    <td className="px-4 py-3 font-mono text-slate-200">{ev.risk_score}/100</td>
                    <td className="px-4 py-3">
                      <DecisionBadge decision={ev.decision} />
                    </td>
                    <td className="px-4 py-3 font-mono text-violet-300">
                      {ev.pii_detected_count}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
