import { Minus, Plus } from "lucide-react";
import { IconButton } from "@/components/atoms/IconButton";
import { formatClock } from "@/features/workouts/domain/format";

const STEP_SECONDS = 15;

interface RestSettingProps {
  seconds: number;
  onChange: (seconds: number) => void;
}

/** Per-exercise rest time, adjusted in 15 s steps (0 turns the timer off). */
export function RestSetting({ seconds, onChange }: RestSettingProps) {
  return (
    <div className="flex items-center gap-3 border border-line bg-surface-low px-3 py-2">
      <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Rest after each set</span>
      <div className="ml-auto flex items-center gap-2">
        <IconButton label="15 seconds less" variant="outline" size="sm" onClick={() => onChange(seconds - STEP_SECONDS)}>
          <Minus />
        </IconButton>
        <span className="w-12 text-center font-mono text-sm font-bold tabular-nums text-ink">
          {seconds > 0 ? formatClock(seconds) : "Off"}
        </span>
        <IconButton label="15 seconds more" variant="outline" size="sm" onClick={() => onChange(seconds + STEP_SECONDS)}>
          <Plus />
        </IconButton>
      </div>
    </div>
  );
}
