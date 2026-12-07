export default function DecisionBadge({ decision, size = 'md' }) {
  const styles = {
    ALLOW:
      'bg-[#10B981]/15 text-[#10B981] border-[#10B981]/45 shadow-[0_0_14px_rgba(16,185,129,0.28)]',
    WARN:
      'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/45 shadow-[0_0_14px_rgba(245,158,11,0.28)]',
    BLOCK:
      'bg-[#FB7185]/15 text-[#FB7185] border-[#FB7185]/45 shadow-[0_0_14px_rgba(251,113,133,0.32)]',
  };

  const dotColors = {
    ALLOW: 'bg-[#10B981]',
    WARN: 'bg-[#F59E0B]',
    BLOCK: 'bg-[#FB7185]',
  };

  const sizeCls =
    size === 'lg'
      ? 'px-3.5 py-1.5 text-sm font-bold tracking-wider'
      : 'px-2.5 py-0.5 text-xs font-semibold tracking-wider';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border ${
        styles[decision] || 'border-slate-700 bg-slate-800/80 text-slate-300'
      } ${sizeCls}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dotColors[decision] || 'bg-slate-400'}`} />
      {decision}
    </span>
  );
}
