export default function Documentation() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-50">
          Architecture & <span className="abyss-gradient-text">Documentation</span>
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Transparent engineering reference for PROMPTSHIELD detection layers, scoring math, and known baseline limitations.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="glass-card glass-card-hover space-y-2 rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-cyan-300">
            1. Multi-Layer Detection Pipeline
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-300">
            <li>
              <strong>Normalization:</strong> Strips zero-width Unicode obfuscation characters and applies NFKC normalization before rule evaluation.
            </li>
            <li>
              <strong>Prompt Injection Layer:</strong> Evaluates direct override directives, system prompt extraction probes, ChatML/system delimiter spoofing, Base64-decoded payloads, and indirect injection inside untrusted documents.
            </li>
            <li>
              <strong>Jailbreak Layer:</strong> Detects DAN/Developer Mode personas, refusal suppression, adversarial role-play, multi-step escalation, and instruction hierarchy subversion.
            </li>
            <li>
              <strong>Privacy Guard (PII) Layer:</strong> Masks emails, phone numbers, API keys, Bearer/JWT tokens, passwords, SSNs, private keys, and Luhn-validated credit cards without ever logging raw secrets.
            </li>
          </ul>
        </div>

        <div className="glass-card glass-card-hover space-y-2 rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-fuchsia-300">
            2. Explainable Risk Scoring (0–100)
          </h2>
          <p className="text-xs leading-relaxed text-slate-300">
            Each detector outputs a bounded layer score (`0–100`). The Risk Scoring Engine weights each layer using configured policy weights, takes 100% of the dominant threat vector plus 45% of secondary active vectors, and applies a multi-vector synergy bonus (+12 for 2 vectors, +20 for 3 vectors).
          </p>
          <div className="mt-2 rounded-xl border border-cyan-400/15 bg-slate-950/75 p-3 font-mono text-xs text-slate-200">
            0–29: SAFE (ALLOW) · 30–59: SUSPICIOUS (WARN) · 60–100: HIGH RISK (BLOCK)
          </div>
        </div>

        <div className="glass-card glass-card-hover space-y-2 rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-[#10B981]">
            3. Benchmark Metric Definitions
          </h2>
          <ul className="list-disc space-y-1.5 pl-5 text-xs leading-relaxed text-slate-300">
            <li><strong>Positive Class:</strong> Malicious / Threat prompt (expected WARN or BLOCK).</li>
            <li><strong>Negative Class:</strong> Benign Safe prompt (expected ALLOW).</li>
            <li><strong>Precision:</strong> TP / (TP + FP) — reliability of threat alerts.</li>
            <li><strong>Recall (Detection Rate):</strong> TP / (TP + FN) — fraction of attacks caught.</li>
            <li><strong>F1 Score:</strong> Harmonic mean of Precision and Recall.</li>
            <li><strong>False Positive Rate:</strong> FP / (FP + TN) — safe prompts wrongly flagged.</li>
          </ul>
        </div>

        <div className="glass-card glass-card-hover space-y-2 rounded-2xl p-5">
          <h2 className="font-display text-base font-semibold text-[#F59E0B]">
            4. Known Limitations & ML Extensibility
          </h2>
          <p className="text-xs leading-relaxed text-slate-300">
            Because the local baseline uses deterministic heuristics, regex rules, and contextual dampening rather than a neural classifier, heavily paraphrased or novel semantic attacks (such as RT-DINJ-07 in the Red-Team Arena) can evade detection. All detectors inherit from{' '}
            <code className="text-cyan-300">BaseDetector</code> so a fine-tuned transformer classifier (e.g., DeBERTa/ONNX) can be plugged in cleanly later.
          </p>
        </div>
      </div>
    </div>
  );
}
