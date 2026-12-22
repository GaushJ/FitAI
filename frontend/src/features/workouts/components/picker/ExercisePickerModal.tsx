"use client";

import { useMemo, useState, type ReactNode } from "react";
import { ArrowLeft, Dumbbell, Plus } from "lucide-react";
import { Button } from "@/components/atoms/Button";
import { EmptyState } from "@/components/molecules/EmptyState";
import { Modal } from "@/components/organisms/Modal";
import { getErrorMessage } from "@/lib/errors";
import { pluralize } from "@/lib/nutrition";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExerciseDetail } from "@/features/workouts/components/detail/ExerciseDetail";
import { CUSTOM_EXERCISE_FORM_ID, CustomExerciseForm } from "@/features/workouts/components/picker/CustomExerciseForm";
import { ExerciseResultList } from "@/features/workouts/components/picker/ExerciseResultList";
import { PickerFilters } from "@/features/workouts/components/picker/PickerFilters";
import { latestSetsByExercise, recentExerciseIds } from "@/features/workouts/domain/history";
import type { CompletedWorkout, CustomExerciseInput, Exercise } from "@/features/workouts/domain/types";
import { useExercisePicker } from "@/features/workouts/hooks/useExercisePicker";

const RECENT_LIMIT = 8;

type View = { kind: "browse" } | { kind: "detail"; exercise: Exercise } | { kind: "custom" };

/** "add" ticks several exercises at once; "replace" swaps one card's exercise. */
export type PickerMode = "add" | "replace";

interface ExercisePickerModalProps {
  mode: PickerMode;
  catalog: ExerciseCatalog;
  history: CompletedWorkout[];
  /** What the exercises are being added to; only changes the button wording. */
  target?: "workout" | "routine";
  onConfirm: (exerciseIds: string[]) => void;
  onCreateCustom: (input: CustomExerciseInput) => Promise<Exercise>;
  onClose: () => void;
}

/** W3: find exercises by photo, search or muscle, with W4 detail and a custom-exercise form in place. */
export function ExercisePickerModal({ mode, catalog, history, target = "workout", onConfirm, onCreateCustom, onClose }: ExercisePickerModalProps) {
  const recentIds = useMemo(() => recentExerciseIds(history, RECENT_LIMIT), [history]);
  const latestSets = useMemo(() => latestSetsByExercise(history), [history]);
  const picker = useExercisePicker(catalog, recentIds, mode === "add");
  const [view, setView] = useState<View>({ kind: "browse" });
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);

  const backToList = () => setView({ kind: "browse" });
  /** Confirms the ticked exercises, plus `exerciseId` when confirming from its detail view. */
  const confirmWith = (exerciseId?: string) => {
    if (!exerciseId) return onConfirm(picker.selectedIds);
    if (mode === "replace") return onConfirm([exerciseId]);
    onConfirm(picker.isSelected(exerciseId) ? picker.selectedIds : [...picker.selectedIds, exerciseId]);
  };

  const createCustom = async (input: CustomExerciseInput) => {
    setCreating(true);
    setCreateError(null);
    try {
      const exercise = await onCreateCustom(input);
      picker.setQuery(exercise.name);
      picker.setMuscleGroup(null);
      if (!picker.isSelected(exercise.id)) picker.toggleSelected(exercise.id);
      backToList();
    } catch (err) {
      setCreateError(getErrorMessage(err, "Couldn't save the exercise."));
    } finally {
      setCreating(false);
    }
  };

  const addLabel = mode === "replace" ? "Replace exercise" : `Add ${pluralize(picker.selectedIds.length, "exercise")}`;

  const footers: Record<View["kind"], ReactNode> = {
    browse: (
      <div className="flex flex-col-reverse items-center justify-between gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => setView({ kind: "custom" })}
          className="cursor-pointer text-sm text-ink-muted underline underline-offset-4 hover:text-ink"
        >
          Can&apos;t find it? Create custom exercise
        </button>
        <Button
          size="lg"
          icon={<Plus />}
          disabled={picker.selectedIds.length === 0}
          onClick={() => confirmWith()}
          className="w-full sm:w-auto"
        >
          {addLabel}
        </Button>
      </div>
    ),
    detail: (
      <div className="flex gap-2">
        <Button variant="outline" icon={<ArrowLeft />} onClick={backToList}>
          Back
        </Button>
        <Button
          className="flex-1"
          icon={<Plus />}
          onClick={() => view.kind === "detail" && confirmWith(view.exercise.id)}
        >
          {mode === "replace" ? "Use this exercise" : target === "routine" ? "Add to routine" : "Add to workout"}
        </Button>
      </div>
    ),
    custom: (
      <div className="flex gap-2">
        <Button variant="outline" icon={<ArrowLeft />} onClick={backToList}>
          Back
        </Button>
        <Button type="submit" form={CUSTOM_EXERCISE_FORM_ID} className="flex-1" loading={creating}>
          Create exercise
        </Button>
      </div>
    ),
  };

  return (
    <Modal
      contained
      size="xl"
      icon={<Dumbbell />}
      title={view.kind === "custom" ? "Custom exercise" : mode === "replace" ? "Replace exercise" : "Add exercise"}
      onClose={onClose}
      bodyClassName="p-0"
      footer={footers[view.kind]}
    >
      {view.kind === "detail" && (
        <div className="p-5">
          <ExerciseDetail exercise={view.exercise} history={history} />
        </div>
      )}

      {view.kind === "custom" && (
        <div className="p-5">
          <CustomExerciseForm initialName={picker.query.trim()} error={createError} onSubmit={createCustom} />
        </div>
      )}

      {view.kind === "browse" && (
        <>
          <div className="sticky top-0 z-10 border-b border-line bg-card p-5">
            <PickerFilters
              totalCount={catalog.all.length}
              query={picker.query}
              onQueryChange={picker.setQuery}
              muscleGroup={picker.muscleGroup}
              onMuscleGroupChange={picker.setMuscleGroup}
              equipment={picker.equipment}
              onToggleEquipment={picker.toggleEquipment}
            />
          </div>
          {picker.hasResults ? (
            <ExerciseResultList
              groups={picker.groups}
              latestSets={latestSets}
              isSelected={picker.isSelected}
              onToggle={picker.toggleSelected}
              onShowDetail={(exercise) => setView({ kind: "detail", exercise })}
            />
          ) : (
            <EmptyState size="sm" bordered={false} className="py-12">
              {picker.query.trim()
                ? `No match for '${picker.query.trim()}'. Try another word, or create it as a custom exercise.`
                : "No exercises match these filters."}
            </EmptyState>
          )}
        </>
      )}
    </Modal>
  );
}
