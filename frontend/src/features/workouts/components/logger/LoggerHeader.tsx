"use client";

import { useState } from "react";
import { Flag } from "lucide-react";
import { Alert } from "@/components/atoms/Alert";
import { Button } from "@/components/atoms/Button";
import { ElapsedClock } from "@/features/workouts/components/shared/ElapsedClock";

interface LoggerHeaderProps {
  name: string;
  note: string;
  startedAt: string;
  finishing: boolean;
  /** Inline message under the Finish button, e.g. "Tick at least one set…". */
  message: string | null;
  onRename: (name: string) => void;
  onNoteChange: (note: string) => void;
  onFinish: () => void;
  onDismissMessage: () => void;
}

/** Sticky bar: editable workout name and note, elapsed time, Finish. */
export function LoggerHeader({
  name,
  note,
  startedAt,
  finishing,
  message,
  onRename,
  onNoteChange,
  onFinish,
  onDismissMessage,
}: LoggerHeaderProps) {
  const [noteOpen, setNoteOpen] = useState(note !== "");

  return (
    <header className="z-20 -mx-4 mb-8 border-b border-line bg-surface px-4 py-4 sm:-mx-6 sm:px-6 lg:sticky lg:top-0 lg:-mx-10 lg:px-10">
      <div className="mx-auto max-w-3xl space-y-3">
        <div className="flex items-center justify-between gap-6">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs font-medium uppercase tracking-widest text-primary">{"// "}Workout log</p>
            <input
              aria-label="Workout name"
              value={name}
              onChange={(e) => onRename(e.target.value)}
              className="mt-1 w-full border-b border-transparent bg-transparent font-display text-3xl font-semibold uppercase tracking-tight text-ink hover:border-line focus:border-ink focus:outline-none"
            />
            {!noteOpen && (
              <button
                type="button"
                onClick={() => setNoteOpen(true)}
                className="mt-0.5 cursor-pointer text-sm text-ink-muted transition hover:text-ink"
              >
                Add note
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-5">
            <div className="text-right">
              <p className="font-mono text-[11px] uppercase tracking-widest text-ink-muted">Elapsed</p>
              <ElapsedClock startedAt={startedAt} className="font-mono text-xl font-bold tabular-nums text-ink" />
            </div>
            <Button size="lg" icon={<Flag />} loading={finishing} onClick={onFinish}>
              Finish
            </Button>
          </div>
        </div>

        {noteOpen && (
          <textarea
            autoFocus={note === ""}
            aria-label="Workout note"
            value={note}
            rows={2}
            placeholder="How did it feel?"
            onChange={(e) => onNoteChange(e.target.value)}
            className="w-full resize-y border border-line-strong bg-surface-low px-3 py-2 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:bg-card focus:outline-none"
          />
        )}

        {message && (
          <Alert tone="warning" onDismiss={onDismissMessage}>
            {message}
          </Alert>
        )}
      </div>
    </header>
  );
}
