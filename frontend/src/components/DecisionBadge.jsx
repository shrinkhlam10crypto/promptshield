export default function DecisionBadge({ decision, size = 'md' }) {
  const styles = {
    ALLOW: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    WARN: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    BLOCK: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  };

  const sizeCls =
    size === 'lg'
      ? 'px-3.5 py-1.5 text-sm font-semibold tracking-wide'
      : 'px-2.5 py-0.5 text-xs font-semibold tracking-wide';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${styles[decision] || 'bg-slate-800 text-slate-300 border-slate-700'} ${sizeCls}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          decision === 'ALLOW'
            ? 'bg-emerald-400'
            : decision === 'WARN'
            ? 'bg-amber-400'
            : 'bg-rose-400'
        }`}
      />
      {decision}
    </span>
  );
}
