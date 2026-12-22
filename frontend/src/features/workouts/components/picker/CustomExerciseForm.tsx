"use client";

import { useState, type FormEvent } from "react";
import { Alert } from "@/components/atoms/Alert";
import { Input } from "@/components/atoms/Input";
import { Select } from "@/components/atoms/Select";
import { FormField } from "@/components/molecules/FormField";
import { EQUIPMENT_FILTERS, MUSCLE_GROUPS } from "@/features/workouts/catalog/options";
import { LOG_TYPE_LABELS } from "@/features/workouts/domain/logTypes";
import type { CustomExerciseInput, EquipmentFilter, LogType, MuscleGroup } from "@/features/workouts/domain/types";

export const CUSTOM_EXERCISE_FORM_ID = "custom-exercise-form";

interface CustomExerciseFormProps {
  initialName: string;
  error: string | null;
  onSubmit: (input: CustomExerciseInput) => void;
}

/**
 * Name, muscle group, equipment and log type; no photo (the placeholder tile is used).
 * The submit button lives in the host's footer and targets this form by id.
 */
export function CustomExerciseForm({ initialName, error, onSubmit }: CustomExerciseFormProps) {
  const [input, setInput] = useState<CustomExerciseInput>({
    name: initialName,
    muscleGroup: "chest",
    equipmentFilter: "machine",
    logType: "weight_reps",
  });
  const [nameMissing, setNameMissing] = useState(false);

  const patch = (change: Partial<CustomExerciseInput>) => setInput((prev) => ({ ...prev, ...change }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!input.name.trim()) return setNameMissing(true);
    onSubmit(input);
  };

  return (
    <form id={CUSTOM_EXERCISE_FORM_ID} onSubmit={submit} className="space-y-4">
      <FormField label="Name" hint={nameMissing ? "Give the exercise a name." : undefined}>
        <Input
          autoFocus
          value={input.name}
          invalid={nameMissing}
          placeholder="e.g. Hammer Strength Row"
          onChange={(e) => {
            setNameMissing(false);
            patch({ name: e.target.value });
          }}
        />
      </FormField>
      <FormField label="Muscle group">
        <Select value={input.muscleGroup} onChange={(e) => patch({ muscleGroup: e.target.value as MuscleGroup })}>
          {MUSCLE_GROUPS.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Equipment">
        <Select value={input.equipmentFilter} onChange={(e) => patch({ equipmentFilter: e.target.value as EquipmentFilter })}>
          {EQUIPMENT_FILTERS.map(({ id, label }) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Logs as">
        <Select value={input.logType} onChange={(e) => patch({ logType: e.target.value as LogType })}>
          {Object.entries(LOG_TYPE_LABELS).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </Select>
      </FormField>
      {error && <Alert tone="error">{error}</Alert>}
    </form>
  );
}
