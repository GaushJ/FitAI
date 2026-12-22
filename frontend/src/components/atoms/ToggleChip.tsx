import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "solid" | "outline";

/** How a pressed chip looks: "solid" fills with ink (single-select), "outline" tints (multi-select toggles). */
const PRESSED: Record<Variant, string> = {
  solid: "border-ink bg-ink text-white",
  outline: "border-ink bg-surface-high text-ink",
};

interface ToggleChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "type"> {
  pressed: boolean;
  variant?: Variant;
}

/** Small mono filter tag that can be on or off. */
export function ToggleChip({ pressed, variant = "solid", className, ...rest }: ToggleChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "cursor-pointer border px-2.5 py-1 font-mono text-[11px] font-medium uppercase tracking-wider transition",
        pressed ? PRESSED[variant] : "border-line bg-card text-ink-muted hover:border-ink hover:text-ink",
        className,
      )}
      {...rest}
    />
  );
}
