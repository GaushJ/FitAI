import { formatClock } from "@/features/workouts/domain/format";

interface RestTimerBarProps {
  remainingSeconds: number;
  /** 1 → 0 as the rest runs out. */
  progress: number;
  stepSeconds: number;
  onAdjust: (direction: -1 | 1) => void;
  onSkip: () => void;
}

const controlClass = "cursor-pointer border px-3 py-1.5 font-mono text-xs uppercase transition";

/** Slim countdown pinned to the bottom of the content area while resting. */
export function RestTimerBar({ remainingSeconds, progress, stepSeconds, onAdjust, onSkip }: RestTimerBarProps) {
  return (
    <div role="timer" aria-live="off" className="fixed right-0 bottom-0 left-0 z-20 border-t border-line bg-card lg:left-72">
      <div className="h-0.5 bg-line">
        <div className="h-full bg-primary transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
      </div>
      <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3 sm:px-6">
        <p className="flex items-baseline gap-3">
          <span className="font-mono text-xs uppercase tracking-widest text-ink-muted">Rest</span>
          <span className="font-mono text-xl font-bold tabular-nums text-ink">{formatClock(remainingSeconds)}</span>
        </p>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => onAdjust(-1)} className={`${controlClass} border-line text-ink hover:border-ink`}>
            −{stepSeconds}s
          </button>
          <button type="button" onClick={() => onAdjust(1)} className={`${controlClass} border-line text-ink hover:border-ink`}>
            +{stepSeconds}s
          </button>
          <button type="button" onClick={onSkip} className={`${controlClass} border-ink bg-ink text-white hover:bg-primary`}>
            Skip
          </button>
        </div>
      </div>
    </div>
  );
}
