"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Dumbbell, Plus } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { Card } from "@/components/atoms/Card";
import { Spinner } from "@/components/atoms/Spinner";
import { ConfirmDialog } from "@/components/organisms/ConfirmDialog";
import { pluralize } from "@/lib/nutrition";
import { ExerciseDetailModal } from "@/features/workouts/components/detail/ExerciseDetailModal";
import { ExerciseCard } from "@/features/workouts/components/logger/ExerciseCard";
import { RestTimerBar } from "@/features/workouts/components/logger/RestTimerBar";
import { LoggerHeader } from "@/features/workouts/components/logger/LoggerHeader";
import { ExercisePickerModal } from "@/features/workouts/components/picker/ExercisePickerModal";
import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import { latestSetsByExercise } from "@/features/workouts/domain/history";
import { bestsByExercise } from "@/features/workouts/domain/records";
import type { Exercise } from "@/features/workouts/domain/types";
import { useExerciseCatalog } from "@/features/workouts/hooks/useExerciseCatalog";
import { useFinishWorkout } from "@/features/workouts/hooks/useFinishWorkout";
import { useRestTimer } from "@/features/workouts/hooks/useRestTimer";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";
import { useWorkoutLogger } from "@/features/workouts/hooks/useWorkoutLogger";
import { WORKOUT_ROUTES } from "@/features/workouts/routes";

/** Which exercise picker is open: adding new cards, or replacing one card's exercise. */
type PickerState = { mode: "add" } | { mode: "replace"; entryId: string };

/** W2: the logger, where users spend almost all of their workout. */
export function ActiveWorkoutScreen() {
  const router = useRouter();
  const { activeWorkout } = useWorkoutsData();
  const { workouts: history, loading: historyLoading } = useWorkoutHistory();
  const { catalog, loading: catalogLoading, addCustomExercise } = useExerciseCatalog();
  const rest = useRestTimer();
  const logger = useWorkoutLogger({ history, catalog, onSetCompleted: rest.start });
  const { workout } = logger;
  const finish = useFinishWorkout(workout, history);

  const [picker, setPicker] = useState<PickerState | null>(null);
  const [detail, setDetail] = useState<Exercise | null>(null);

  const latestSets = useMemo(() => latestSetsByExercise(history), [history]);
  const bests = useMemo(() => bestsByExercise(history), [history]);

  // Only on arrival: once finished, the workout is cleared while we navigate to the summary.
  useEffect(() => {
    if (!activeWorkout.get()) router.replace(WORKOUT_ROUTES.home);
  }, [activeWorkout, router]);

  if (!workout) return null;
  if (historyLoading || catalogLoading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-8 text-primary" />
      </div>
    );
  }

  const confirmPicker = (exerciseIds: string[]) => {
    if (picker?.mode === "replace") logger.replaceExercise(picker.entryId, exerciseIds[0]);
    else logger.addExercises(exerciseIds);
    setPicker(null);
  };

  return (
    <div className={rest.running ? "pb-20" : undefined}>
      <LoggerHeader
        name={workout.name}
        note={workout.note}
        startedAt={workout.startedAt}
        finishing={finish.saving}
        message={finish.message}
        onRename={logger.rename}
        onNoteChange={logger.setNote}
        onFinish={finish.requestFinish}
        onDismissMessage={finish.dismissMessage}
      />

      <div className="mx-auto max-w-3xl space-y-6">
        {workout.exercises.length === 0 ? (
          <Card className="flex flex-col items-center py-14 text-center">
            <span className="mb-4 flex size-12 items-center justify-center border border-line bg-surface-low text-ink-subtle">
              <Dumbbell className="size-6" />
            </span>
            <h2 className="font-display text-2xl font-semibold uppercase tracking-tight text-ink">Add your first exercise</h2>
            <p className="mt-1 max-w-sm text-sm text-ink-muted">Pick by muscle or search, every exercise has a photo.</p>
            <Button className="mt-6" icon={<Plus />} onClick={() => setPicker({ mode: "add" })}>
              Add exercise
            </Button>
          </Card>
        ) : (
          <>
            {workout.exercises.map((entry, index) => {
              const exercise = catalog.get(entry.exerciseId);
              if (!exercise) return null;
              return (
                <ExerciseCard
                  key={entry.id}
                  entry={entry}
                  exercise={exercise}
                  previousSets={latestSets.get(entry.exerciseId) ?? []}
                  bests={bests.get(entry.exerciseId) ?? null}
                  isFirst={index === 0}
                  isLast={index === workout.exercises.length - 1}
                  logger={logger}
                  onShowDetail={() => setDetail(exercise)}
                  onReplace={() => setPicker({ mode: "replace", entryId: entry.id })}
                />
              );
            })}
            <button
              type="button"
              onClick={() => setPicker({ mode: "add" })}
              className="flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-line-strong bg-card py-4 font-display text-base font-semibold uppercase tracking-wide text-ink-muted transition hover:border-ink hover:text-ink"
            >
              <Plus className="size-4" /> Add exercise
            </button>
          </>
        )}
      </div>

      {rest.running && (
        <RestTimerBar
          remainingSeconds={rest.remainingSeconds}
          progress={rest.progress}
          stepSeconds={rest.adjustStepSeconds}
          onAdjust={rest.adjust}
          onSkip={rest.skip}
        />
      )}

      {picker && (
        <ExercisePickerModal
          mode={picker.mode}
          catalog={catalog}
          history={history}
          onConfirm={confirmPicker}
          onCreateCustom={addCustomExercise}
          onClose={() => setPicker(null)}
        />
      )}

      {detail && <ExerciseDetailModal exercise={detail} history={history} onClose={() => setDetail(null)} />}

      {finish.confirming && (
        <ConfirmDialog
          title="Finish workout?"
          confirmLabel="Finish"
          cancelLabel="Keep logging"
          loading={finish.saving}
          onConfirm={() => void finish.finish()}
          onCancel={finish.cancelConfirm}
        >
          {pluralize(finish.untickedCount, "set")} {finish.untickedCount === 1 ? "isn't" : "aren't"} ticked. Finish anyway?
          Unticked sets won&apos;t be saved.
        </ConfirmDialog>
      )}
    </div>
  );
}
