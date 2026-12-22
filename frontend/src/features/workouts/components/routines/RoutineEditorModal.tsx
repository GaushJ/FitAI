"use client";

import { useState } from "react";
import { ListChecks, Plus } from "lucide-react";
import { Alert } from "@/components/atoms/Alert";
import { Button } from "@/components/atoms/Button";
import { Input } from "@/components/atoms/Input";
import { FormField } from "@/components/molecules/FormField";
import { Modal } from "@/components/organisms/Modal";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExercisePickerModal } from "@/features/workouts/components/picker/ExercisePickerModal";
import { RoutineExerciseList } from "@/features/workouts/components/routines/RoutineExerciseList";
import type { CompletedWorkout, CustomExerciseInput, Exercise, Routine } from "@/features/workouts/domain/types";
import { useRoutineEditor } from "@/features/workouts/hooks/useRoutineEditor";

interface RoutineEditorModalProps {
  /** null creates a new routine. */
  routine: Routine | null;
  catalog: ExerciseCatalog;
  history: CompletedWorkout[];
  onSave: (routine: Routine) => Promise<unknown>;
  onCreateCustom: (input: CustomExerciseInput) => Promise<Exercise>;
  onClose: () => void;
}

/** W7: name, exercises with target sets (drag to reorder), + Add exercise. */
export function RoutineEditorModal({ routine, catalog, history, onSave, onCreateCustom, onClose }: RoutineEditorModalProps) {
  const editor = useRoutineEditor(routine, onSave);
  const [picking, setPicking] = useState(false);
  const count = editor.draft.exercises.length;

  const save = async () => {
    if (await editor.save()) onClose();
  };

  // The picker replaces the editor while open, so only one dialog is on screen.
  if (picking) {
    return (
      <ExercisePickerModal
        mode="add"
        target="routine"
        catalog={catalog}
        history={history}
        onConfirm={(ids) => {
          editor.addExercises(ids);
          setPicking(false);
        }}
        onCreateCustom={onCreateCustom}
        onClose={() => setPicking(false)}
      />
    );
  }

  return (
    <Modal
      contained
      icon={<ListChecks />}
      title={routine ? "Edit routine" : "New routine"}
      onClose={onClose}
      bodyClassName="space-y-6"
      footer={
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={editor.saving} onClick={save}>
            Save routine
          </Button>
        </div>
      }
    >
      <form
        onSubmit={(event) => {
          event.preventDefault();
          void save();
        }}
      >
        <FormField label="Routine name">
          <Input value={editor.draft.name} placeholder="e.g. Push Day" autoFocus onChange={(e) => editor.rename(e.target.value)} />
        </FormField>
      </form>

      <section>
        <div className="mb-3 flex items-center justify-between font-mono text-xs uppercase tracking-widest">
          <span className="text-ink-muted">{"// "}Exercises</span>
          <span className="text-ink">{String(count).padStart(2, "0")} items</span>
        </div>
        <RoutineExerciseList
          exercises={editor.draft.exercises}
          catalog={catalog}
          onMove={editor.moveExercise}
          onSetsChange={editor.setTargetSets}
          onRemove={editor.removeExercise}
        />
        <button
          type="button"
          onClick={() => setPicking(true)}
          className="mt-4 flex w-full cursor-pointer items-center justify-center gap-2 border border-dashed border-ink py-3 font-mono text-xs font-medium uppercase tracking-widest text-ink hover:bg-surface-low"
        >
          <Plus className="size-3.5" /> Add exercise
        </button>
      </section>

      {editor.error && <Alert tone="error">{editor.error}</Alert>}
    </Modal>
  );
}
