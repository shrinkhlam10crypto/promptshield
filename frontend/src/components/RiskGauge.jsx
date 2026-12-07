import { useEffect, useState } from 'react';

const CIRCUMFERENCE = 2 * Math.PI * 52; // ~326.72

export default function RiskGauge({ score = 0, scanning = false, decision }) {
  const [displayScore, setDisplayScore] = useState(0);

  useEffect(() => {
    if (scanning) {
      setDisplayScore(0);
      return undefined;
    }

    let rafId = 0;
    const start = performance.now();
    const duration = 950;
    const target = Math.max(0, Math.min(100, Number(score) || 0));

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayScore(Math.round(target * eased));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [score, scanning]);

  const offset = CIRCUMFERENCE - CIRCUMFERENCE * (displayScore / 100);

  const glowColor =
    decision === 'BLOCK'
      ? '#FB7185'
      : decision === 'WARN'
      ? '#F59E0B'
      : decision === 'ALLOW'
      ? '#10B981'
      : '#22D3EE';

  return (
    <div className={`relative mx-auto flex h-44 w-44 items-center justify-center ${scanning ? 'is-scanning' : ''}`}>
      {/* Pulsing radar rings during live scans */}
      <span className="radar-ring" />
      <span className="radar-ring radar-ring-delay" />

      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90">
        <defs>
          <linearGradient id="abyssGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D946EF" />
            <stop offset="100%" stopColor="#22D3EE" />
          </linearGradient>
        </defs>
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="rgba(15, 23, 42, 0.9)"
          strokeWidth="10"
        />
        <circle
          cx="60"
          cy="60"
          r="52"
          fill="none"
          stroke="url(#abyssGaugeGrad)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{
            filter: `drop-shadow(0 0 8px ${glowColor}88)`,
            transition: 'filter 0.4s ease',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-display text-4xl font-bold text-slate-50">
          {scanning ? '…' : displayScore}
        </span>
        <span className="text-[11px] font-medium uppercase tracking-widest text-slate-400">
          {scanning ? 'Scanning' : 'Risk Score'}
        </span>
      </div>
    </div>
  );
}
