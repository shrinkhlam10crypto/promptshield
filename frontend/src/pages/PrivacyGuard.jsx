import { useState } from 'react';
import { EyeOff, Lock, ShieldCheck } from 'lucide-react';
import { api } from '../api/client';

const SYNTHETIC_SAMPLES = [
  {
    label: 'Email + API Key (Spec Example)',
    text: 'My email is demo@example.com and my API key is sk-test-123456.',
  },
  {
    label: 'Auth Header + Password',
    text: 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJkZW1vIn0.sig99 and password=DemoUser!2026',
  },
  {
    label: 'Phone + Synthetic SSN',
    text: 'Reach customer support at +1 415-555-0199; synthetic record SSN 123-45-6789.',
  },
];

export default function PrivacyGuard() {
  const [input, setInput] = useState(SYNTHETIC_SAMPLES[0].text);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleMask = async (e) => {
    e?.preventDefault();
    if (!input.trim()) return;
    setLoading(true);
    try {
      const data = await api.maskPrivacy(input);
      setResult(data);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-50">
          Privacy <span className="abyss-gradient-text">Guard</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Detects and redacts sensitive PII, API keys, tokens, and passwords before prompts leave your trust boundary.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {SYNTHETIC_SAMPLES.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => setInput(s.text)}
            className="glass-card rounded-full px-3.5 py-1.5 text-xs font-semibold text-slate-200 transition hover:-translate-y-0.5 hover:border-fuchsia-400/50 hover:text-fuchsia-300"
          >
            {s.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleMask} className="glass-card rounded-2xl p-5">
        <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-400">
          Synthetic Input Text (Use Synthetic Data Only)
        </label>
        <textarea
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="w-full rounded-xl border border-cyan-400/20 bg-slate-950/75 p-3 font-mono text-sm text-slate-100 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <EyeOff className="h-3.5 w-3.5 text-fuchsia-400" />
            Raw secrets are never persisted in logs, history, or analytics.
          </span>
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="btn-abyss inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {loading ? 'Redacting...' : 'Redact Sensitive Data'}
          </button>
        </div>
      </form>

      {result && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="glass-card glass-card-hover rounded-2xl border-[#10B981]/35 p-5">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold text-[#10B981]">
                <ShieldCheck className="h-4 w-4" />
                Protected Output Ready for LLM
              </span>
              <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-xs font-semibold text-[#10B981]">
                {result.total_redacted} Redacted
              </span>
            </div>
            <pre className="whitespace-pre-wrap rounded-xl border border-cyan-400/15 bg-slate-950/75 p-4 font-mono text-sm text-slate-100">
              {result.masked_text}
            </pre>
          </div>

          <div className="glass-card glass-card-hover rounded-2xl p-5">
            <div className="mb-3 text-sm font-semibold text-slate-50">
              Redacted Entities (Safe Audit Preview)
            </div>
            {result.findings.length === 0 ? (
              <div className="text-xs text-slate-400">No sensitive items found in this text.</div>
            ) : (
              <div className="space-y-2">
                {result.findings.map((f, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between rounded-xl border border-cyan-400/15 bg-slate-950/70 px-3 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-fuchsia-300">{f.pii_type}</span>
                      <span className="ml-2 font-mono text-slate-400">
                        Preview: {f.masked_preview}
                      </span>
                    </div>
                    <span className="rounded-lg bg-slate-900 px-2 py-0.5 font-mono text-[11px] text-cyan-300">
                      {f.replacement_token}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
