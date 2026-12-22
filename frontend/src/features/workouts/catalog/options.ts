import type { EquipmentFilter, MuscleGroup } from "@/features/workouts/domain/types";

interface Option<T extends string> {
  id: T;
  label: string;
}

/** Picker chips, in display order; this order also sorts the grouped results. */
export const MUSCLE_GROUPS: readonly Option<MuscleGroup>[] = [
  { id: "chest", label: "Chest" },
  { id: "back", label: "Back" },
  { id: "shoulders", label: "Shoulders" },
  { id: "biceps", label: "Biceps" },
  { id: "triceps", label: "Triceps" },
  { id: "forearms", label: "Forearms" },
  { id: "quads", label: "Quads" },
  { id: "hamstrings", label: "Hamstrings" },
  { id: "glutes", label: "Glutes" },
  { id: "calves", label: "Calves" },
  { id: "abs", label: "Abs" },
  { id: "cardio", label: "Cardio" },
];

export const EQUIPMENT_FILTERS: readonly Option<EquipmentFilter>[] = [
  { id: "machine", label: "Machine" },
  { id: "cable", label: "Cable" },
  { id: "smith", label: "Smith machine" },
  { id: "barbell", label: "Barbell" },
  { id: "dumbbell", label: "Dumbbell" },
  { id: "ez_bar", label: "EZ bar" },
  { id: "bodyweight", label: "Bodyweight" },
  { id: "other", label: "Other" },
];

const labelOf = <T extends string>(options: readonly Option<T>[], id: T) => options.find((o) => o.id === id)?.label ?? id;

export const muscleGroupLabel = (id: MuscleGroup) => labelOf(MUSCLE_GROUPS, id);
export const equipmentLabel = (id: EquipmentFilter) => labelOf(EQUIPMENT_FILTERS, id);
