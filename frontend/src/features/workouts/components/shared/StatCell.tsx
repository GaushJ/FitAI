import { cn } from "@/lib/cn";

interface StatCellProps {
  label: string;
  value: string;
  unit?: string;
  /** "lg" for page-level strips, "md" inside cards. */
  size?: "md" | "lg";
  className?: string;
}

/** Mono label over a big Oswald number, e.g. VOLUME 14,820 KG. */
export function StatCell({ label, value, unit, size = "lg", className }: StatCellProps) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span
          className={cn(
            "font-display font-bold leading-none tabular-nums text-ink",
            size === "lg" ? "text-4xl sm:text-5xl" : "text-3xl sm:text-4xl",
          )}
        >
          {value}
        </span>
        {unit && <span className="font-mono text-sm font-bold uppercase text-ink-muted">{unit}</span>}
      </p>
    </div>
  );
}
