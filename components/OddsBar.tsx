// Signature detail: implied odds as a strip of 20 ticks, like a forecast probability scale.
export default function OddsBar({ p, label = true }: { p: number; label?: boolean }) {
  const filled = Math.round(p * 20);
  return (
    <div className="flex items-center gap-2" role="img" aria-label={`${Math.round(p * 100)}% implied chance`}>
      <div className="flex gap-[2px]">
        {Array.from({ length: 20 }, (_, i) => (
          <span key={i} style={i < filled ? { animationDelay: `${i * 18}ms` } : undefined} className={`h-3 w-[3px] rounded-[1px] ${i < filled ? "tick bg-accent" : "bg-raised"}`} />
        ))}
      </div>
      {label && <span className="font-mono text-xs text-fg2">{Math.round(p * 100)}%</span>}
    </div>
  );
}
