import { MUSCLE_GROUPS } from "@/features/workouts/catalog/options";
import type { EquipmentFilter, Exercise, MuscleGroup } from "@/features/workouts/domain/types";

export interface ExerciseFilters {
  query: string;
  /** null = all muscle groups. */
  muscleGroup: MuscleGroup | null;
  /** Empty = any equipment. */
  equipment: ReadonlySet<EquipmentFilter>;
}

export interface ExerciseGroup {
  key: string;
  label: string;
  exercises: Exercise[];
}

const normalise = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Every word of the query must appear in the name, an alias, the muscle or the equipment. */
function matchesQuery(exercise: Exercise, words: string[]): boolean {
  if (words.length === 0) return true;
  const haystack = normalise(
    [exercise.name, ...exercise.aliases, exercise.equipment, exercise.primaryMuscle].join(" "),
  );
  return words.every((word) => haystack.includes(word));
}

export function filterExercises(exercises: readonly Exercise[], filters: ExerciseFilters): Exercise[] {
  const words = normalise(filters.query).split(" ").filter(Boolean);
  return exercises.filter(
    (e) =>
      (filters.muscleGroup === null || e.muscleGroup === filters.muscleGroup) &&
      (filters.equipment.size === 0 || filters.equipment.has(e.equipmentFilter)) &&
      matchesQuery(e, words),
  );
}

/** 2: the name contains the whole query; 1: every word is in the name; 0: matched elsewhere. */
function relevance(exercise: Exercise, query: string): number {
  const name = normalise(exercise.name);
  const phrase = normalise(query);
  if (name.includes(phrase)) return 2;
  return phrase.split(" ").every((word) => name.includes(word)) ? 1 : 0;
}

/** Best name matches first when searching, otherwise alphabetical. */
export function rankExercises(matches: Exercise[], query: string): Exercise[] {
  const byName = (a: Exercise, b: Exercise) => a.name.localeCompare(b.name);
  if (!normalise(query)) return [...matches].sort(byName);
  return matches
    .map((exercise) => ({ exercise, score: relevance(exercise, query) }))
    .sort((a, b) => b.score - a.score || byName(a.exercise, b.exercise))
    .map(({ exercise }) => exercise);
}

/** "Recent" first (in recency order), then one group per muscle, keeping the given order within each. */
export function groupExercises(ranked: Exercise[], recentIds: string[]): ExerciseGroup[] {
  const byId = new Map(ranked.map((e) => [e.id, e]));
  const recent = recentIds.map((id) => byId.get(id)).filter((e): e is Exercise => e !== undefined);

  const groups: ExerciseGroup[] = recent.length > 0 ? [{ key: "recent", label: "Recent", exercises: recent }] : [];
  for (const { id, label } of MUSCLE_GROUPS) {
    const inGroup = ranked.filter((e) => e.muscleGroup === id);
    if (inGroup.length > 0) groups.push({ key: id, label, exercises: inGroup });
  }
  return groups;
}
