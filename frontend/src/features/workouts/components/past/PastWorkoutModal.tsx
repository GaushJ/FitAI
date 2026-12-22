"use client";

import { useState } from "react";
import { Pencil, RotateCcw, Trash2 } from "lucide-react";
import { Alert } from "@/components/atoms/Alert";
import { Button } from "@/components/atoms/Button";
import { Modal } from "@/components/organisms/Modal";
import { getErrorMessage } from "@/lib/errors";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { WorkoutSummaryDetails } from "@/features/workouts/components/summary/WorkoutSummaryCard";
import { formatShortDay, minutesBetween } from "@/features/workouts/domain/format";
import type { CompletedWorkout } from "@/features/workouts/domain/types";

interface PastWorkoutModalProps {
  workout: CompletedWorkout;
  catalog: ExerciseCatalog;
  /** Repeat and Edit would replace a workout that's still in progress, so they wait for it. */
  workoutInProgress: boolean;
  onRepeat: () => void;
  onEdit: () => void;
  onDelete: () => Promise<void>;
  onClose: () => void;
}

/** W6: a finished workout, read-only, with Repeat this workout / Edit / Delete (no confirm, like the rest of the app). */
export function PastWorkoutModal({ workout, catalog, workoutInProgress, onRepeat, onEdit, onDelete, onClose }: PastWorkoutModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const eyebrow = `${formatShortDay(workout.finishedAt)} · ${minutesBetween(workout.startedAt, workout.finishedAt)} min`;
  const blockedTitle = workoutInProgress ? "Finish or discard the workout in progress first" : undefined;

  const remove = async () => {
    setDeleting(true);
    setError(null);
    try {
      await onDelete();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't delete the workout."));
      setDeleting(false);
    }
  };

  return (
    <Modal
      contained
      size="xl"
      title={workout.name}
      subtitle={<span className="font-mono text-xs uppercase tracking-widest text-primary">{"// "}{eyebrow}</span>}
      onClose={onClose}
      bodyClassName="space-y-6"
      footer={
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button icon={<RotateCcw />} disabled={workoutInProgress} title={blockedTitle} onClick={onRepeat}>
              Repeat this workout
            </Button>
            <Button variant="outline" icon={<Pencil />} disabled={workoutInProgress} title={blockedTitle} onClick={onEdit}>
              Edit
            </Button>
          </div>
          <Button variant="ghost" icon={<Trash2 />} loading={deleting} onClick={remove} className="text-primary">
            Delete
          </Button>
        </div>
      }
    >
      {workout.note && <p className="text-sm text-ink-muted">{workout.note}</p>}
      <WorkoutSummaryDetails workout={workout} catalog={catalog} />
      {error && <Alert tone="error">{error}</Alert>}
    </Modal>
  );
}
