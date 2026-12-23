interface ProgressBarProps {
  value: number;
  max?: number;
  tone?: "cyan" | "green" | "amber" | "red" | "violet";
  label?: string;
  compact?: boolean;
}

export function ProgressBar({ value, max = 100, tone = "cyan", label, compact = false }: ProgressBarProps) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className={`pbar ${compact ? "is-compact" : ""}`} aria-label={label}>
      <div className={`pbar-fill tone-${tone}`} style={{ width: `${pct}%` }} />
    </div>
  );
}
