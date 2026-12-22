import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { ListChecks, Plus } from "lucide-react-native";
import { Alert, Button, FormField, Input, Modal } from "@/components/ui";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { ExercisePickerSheet } from "@/features/workouts/components/picker/ExercisePickerSheet";
import { ReorderableExerciseList } from "@/features/workouts/components/routines/ReorderableExerciseList";
import type { CompletedWorkout, CustomExerciseInput, Exercise, Routine } from "@/features/workouts/domain/types";
import { useRoutineEditor } from "@/features/workouts/hooks/useRoutineEditor";
import { colors } from "@/theme/colors";

interface RoutineEditorSheetProps {
  /** null creates a new routine. */
  routine: Routine | null;
  catalog: ExerciseCatalog;
  history: CompletedWorkout[];
  onSave: (routine: Routine) => Promise<unknown>;
  onCreateCustom: (input: CustomExerciseInput) => Promise<Exercise>;
  onClose: () => void;
}

/** M7: name, exercises with target sets (hold the grip to reorder), + Add exercise. */
export function RoutineEditorSheet({ routine, catalog, history, onSave, onCreateCustom, onClose }: RoutineEditorSheetProps) {
  const editor = useRoutineEditor(routine, onSave);
  const [picking, setPicking] = useState(false);
  const count = editor.draft.exercises.length;

  const save = async () => {
    if (await editor.save()) onClose();
  };

  return (
    <>
      <Modal
        icon={ListChecks}
        title={routine ? "Edit routine" : "New routine"}
        onClose={onClose}
        contentPanning={false}
        footer={
          <View className="flex-row gap-2">
            <Button variant="outline" size="lg" onPress={onClose}>
              Cancel
            </Button>
            <View className="flex-1">
              <Button size="lg" fullWidth loading={editor.saving} onPress={save}>
                Save routine
              </Button>
            </View>
          </View>
        }
      >
        <FormField label="Routine name">
          <Input
            InputComponent={BottomSheetTextInput}
            accessibilityLabel="Routine name"
            value={editor.draft.name}
            placeholder="e.g. Push Day"
            onChangeText={editor.rename}
          />
        </FormField>

        <View>
          <View className="mb-2 flex-row items-center justify-between">
            <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted">{"// "}Exercises</Text>
            <Text className="font-mono text-xs uppercase tracking-widest text-ink">{String(count).padStart(2, "0")} items</Text>
          </View>
          <ReorderableExerciseList
            exercises={editor.draft.exercises}
            catalog={catalog}
            onMove={editor.moveExercise}
            onSetsChange={editor.setTargetSets}
            onRemove={editor.removeExercise}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => setPicking(true)}
            className="mt-4 flex-row items-center justify-center gap-2 border border-dashed border-ink py-3 active:bg-surface-low"
          >
            <Plus size={14} color={colors.ink} />
            <Text className="font-mono-medium text-xs uppercase tracking-widest text-ink">Add exercise</Text>
          </Pressable>
        </View>

        {editor.error ? <Alert tone="error">{editor.error}</Alert> : null}
      </Modal>

      {picking ? (
        <ExercisePickerSheet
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
      ) : null}
    </>
  );
}
