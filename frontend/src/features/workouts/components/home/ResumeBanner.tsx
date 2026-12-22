"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { Badge } from "@/components/atoms/Badge";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { ConfirmDialog } from "@/components/organisms/ConfirmDialog";
import { pluralize } from "@/lib/nutrition";
import { ElapsedClock } from "@/features/workouts/components/shared/ElapsedClock";
import type { ActiveWorkout } from "@/features/workouts/domain/types";

interface ResumeBannerProps {
  workout: ActiveWorkout;
  onResume: () => void;
  onDiscard: () => void;
}

/** Shown on Workouts home while a workout is in progress. */
export function ResumeBanner({ workout, onResume, onDiscard }: ResumeBannerProps) {
  const [confirming, setConfirming] = useState(false);

  return (
    <Card tone="raised" padding="md" className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
      <div className="flex items-center gap-4">
        <Badge tone="primary" className="px-2.5 py-1 text-xs">
          Live
        </Badge>
        <p className="font-medium text-ink">
          Workout in progress <span className="mx-1.5 text-ink-muted">·</span>
          <ElapsedClock startedAt={workout.startedAt} className="font-mono text-sm tabular-nums" />
          <span className="mx-1.5 text-ink-muted">·</span>
          {pluralize(workout.exercises.length, "exercise")}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={() => setConfirming(true)}>
          Discard
        </Button>
        <Button icon={<Play />} onClick={onResume}>
          Resume
        </Button>
      </div>

      {confirming && (
        <ConfirmDialog
          title="Discard workout?"
          tone="danger"
          confirmLabel="Discard"
          cancelLabel="Keep"
          onConfirm={() => {
            setConfirming(false);
            onDiscard();
          }}
          onCancel={() => setConfirming(false)}
        >
          Discard this workout? All sets will be lost.
        </ConfirmDialog>
      )}
    </Card>
  );
}
