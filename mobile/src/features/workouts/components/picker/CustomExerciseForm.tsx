import { useState } from "react";
import { View } from "react-native";
import { BottomSheetTextInput } from "@gorhom/bottom-sheet";
import { Alert, FormField, Input, Select } from "@/components/ui";
import { EQUIPMENT_FILTERS, MUSCLE_GROUPS } from "@/features/workouts/catalog/options";
import { LOG_TYPE_LABELS } from "@/features/workouts/domain/logTypes";
import type { CustomExerciseInput, LogType } from "@/features/workouts/domain/types";

const LOG_TYPE_OPTIONS = (Object.entries(LOG_TYPE_LABELS) as [LogType, string][]).map(([value, label]) => ({ value, label }));

/** Form state for web's CustomExerciseForm; the picker's footer submits it. */
export function useCustomExerciseForm(initialName: string) {
  const [input, setInput] = useState<CustomExerciseInput>({
    name: initialName,
    muscleGroup: "chest",
    equipmentFilter: "machine",
    logType: "weight_reps",
  });
  const [nameMissing, setNameMissing] = useState(false);

  return {
    input,
    nameMissing,
    patch: (change: Partial<CustomExerciseInput>) => {
      if (change.name !== undefined) setNameMissing(false);
      setInput((prev) => ({ ...prev, ...change }));
    },
    /** The input to save, or null (and the name flagged) when it has no name. */
    validated: (): CustomExerciseInput | null => {
      if (input.name.trim()) return input;
      setNameMissing(true);
      return null;
    },
  };
}

type CustomExerciseFormState = ReturnType<typeof useCustomExerciseForm>;

/** Name, muscle group, equipment and log type; no photo (the placeholder tile is used). */
export function CustomExerciseForm({ form, error }: { form: CustomExerciseFormState; error: string | null }) {
  const { input, patch, nameMissing } = form;
  return (
    <View className="gap-4">
      <FormField label="Name" hint={nameMissing ? "Give the exercise a name." : undefined}>
        <Input
          autoFocus
          InputComponent={BottomSheetTextInput}
          accessibilityLabel="Name"
          value={input.name}
          invalid={nameMissing}
          placeholder="e.g. Hammer Strength Row"
          onChangeText={(name) => patch({ name })}
        />
      </FormField>
      <FormField label="Muscle group">
        <Select
          accessibilityLabel="Muscle group"
          value={input.muscleGroup}
          options={MUSCLE_GROUPS.map(({ id, label }) => ({ value: id, label }))}
          onChange={(muscleGroup) => patch({ muscleGroup })}
        />
      </FormField>
      <FormField label="Equipment">
        <Select
          accessibilityLabel="Equipment"
          value={input.equipmentFilter}
          options={EQUIPMENT_FILTERS.map(({ id, label }) => ({ value: id, label }))}
          onChange={(equipmentFilter) => patch({ equipmentFilter })}
        />
      </FormField>
      <FormField label="Logs as">
        <Select accessibilityLabel="Logs as" value={input.logType} options={LOG_TYPE_OPTIONS} onChange={(logType) => patch({ logType })} />
      </FormField>
      {error ? <Alert tone="error">{error}</Alert> : null}
    </View>
  );
}
