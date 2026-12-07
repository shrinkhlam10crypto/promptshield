import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../api/client';

export default function SecuritySettings({ settings, onSettingsSaved }) {
  const [form, setForm] = useState(
    settings || {
      allow_max: 29,
      warn_max: 59,
      injection_weight: 1.0,
      jailbreak_weight: 1.0,
      pii_weight: 1.0,
      auto_redact_pii: true,
      warn_mode_policy: 'REVIEW_REQUIRED',
      demo_mode: true,
    }
  );
  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    try {
      const updated = await api.updateSettings(form);
      onSettingsSaved?.(updated);
      setSavedMsg('Security policy updated and enforced immediately.');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Security Settings</h1>
        <p className="mt-1 text-sm text-slate-400">
          Configure risk thresholds, detector layer weights, WARN enforcement policy, and Privacy Guard behavior.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-xl border border-slate-800 bg-[#0b1224] p-6"
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              ALLOW Max Risk Score (default 29)
            </label>
            <input
              type="number"
              min={0}
              max={98}
              value={form.allow_max}
              onChange={(e) => setForm({ ...form, allow_max: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 font-mono text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              WARN Max Risk Score (default 59 · ≥60 is BLOCK)
            </label>
            <input
              type="number"
              min={1}
              max={99}
              value={form.warn_max}
              onChange={(e) => setForm({ ...form, warn_max: Number(e.target.value) })}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 font-mono text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            { key: 'injection_weight', label: 'Injection Layer Weight' },
            { key: 'jailbreak_weight', label: 'Jailbreak Layer Weight' },
            { key: 'pii_weight', label: 'PII / Privacy Weight' },
          ].map((item) => (
            <div key={item.key}>
              <div className="flex justify-between text-xs font-semibold text-slate-300">
                <span>{item.label}</span>
                <span className="font-mono text-cyan-300">{form[item.key]}x</span>
              </div>
              <input
                type="range"
                min={0.5}
                max={1.5}
                step={0.1}
                value={form[item.key]}
                onChange={(e) => setForm({ ...form, [item.key]: Number(e.target.value) })}
                className="mt-2 w-full accent-cyan-400"
              />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-300">
              WARN Enforcement Policy (Distinct from ALLOW)
            </label>
            <select
              value={form.warn_mode_policy}
              onChange={(e) => setForm({ ...form, warn_mode_policy: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#060913] px-3 py-2 text-sm text-white"
            >
              <option value="REVIEW_REQUIRED">REVIEW_REQUIRED (Hold for human review)</option>
              <option value="CONSTRAINED_SANDBOX">
                CONSTRAINED_SANDBOX (Forward redacted only, tools disabled)
              </option>
            </select>
          </div>

          <div className="flex flex-col justify-center gap-3 pt-4">
            <label className="flex items-center gap-2.5 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={form.auto_redact_pii}
                onChange={(e) => setForm({ ...form, auto_redact_pii: e.target.checked })}
                className="h-4 w-4 accent-cyan-500"
              />
              Auto-redact detected PII before LLM forwarding
            </label>
            <label className="flex items-center gap-2.5 text-sm text-slate-200">
              <input
                type="checkbox"
                checked={form.demo_mode}
                onChange={(e) => setForm({ ...form, demo_mode: e.target.checked })}
                className="h-4 w-4 accent-violet-500"
              />
              Enable Judge Demo Mode shortcuts
            </label>
          </div>
        </div>

        {error && <div className="text-sm text-rose-400">{error}</div>}
        {savedMsg && <div className="text-sm text-emerald-400">{savedMsg}</div>}

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <Save className="h-4 w-4" />
          Save Policy Settings
        </button>
      </form>
    </div>
  );
}
