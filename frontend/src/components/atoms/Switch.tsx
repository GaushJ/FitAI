import { cn } from "@/lib/cn";

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
  className?: string;
}

/** Square on/off switch with a label, matching the app's hard-edged style. */
export function Switch({ checked, onChange, label, description, className }: SwitchProps) {
  return (
    <label className={cn("flex cursor-pointer items-start justify-between gap-4", className)}>
      <span>
        <span className="block font-mono text-[11px] font-medium uppercase tracking-wider text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-ink-muted">{description}</span>}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn(
          "relative h-6 w-11 shrink-0 cursor-pointer border transition",
          checked ? "border-ink bg-ink" : "border-line bg-surface-high",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-4 w-4 transition-all",
            checked ? "left-[22px] bg-white" : "left-0.5 bg-ink-muted",
          )}
        />
      </button>
    </label>
  );
}
