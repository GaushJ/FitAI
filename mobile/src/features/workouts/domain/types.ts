/**
 * Workouts domain model. Pure data: no React, no storage. Everything else in the
 * feature (persistence, hooks, components) depends on these shapes.
 */

export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "forearms"
  | "quads"
  | "hamstrings"
  | "glutes"
  | "calves"
  | "abs"
  | "cardio";

export type EquipmentFilter =
  | "machine"
  | "cable"
  | "smith"
  | "barbell"
  | "dumbbell"
  | "ez_bar"
  | "bodyweight"
  | "other";

/** How sets of an exercise are recorded; decides the set-table columns. */
export type LogType = "weight_reps" | "reps" | "assisted" | "time" | "cardio";

export interface Exercise {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  /** Display label for the primary muscle, e.g. "Lats" within the Back group. */
  primaryMuscle: string;
  secondaryMuscles: string[];
  /** Display label, e.g. "Smith machine". */
  equipment: string;
  equipmentFilter: EquipmentFilter;
  logType: LogType;
  /** free-exercise-db folder name; null shows the placeholder tile. */
  imageId: string | null;
  aliases: string[];
  instructions: string[];
  isCustom: boolean;
}

export type SetTag = "normal" | "warmup" | "drop" | "failure";

/** The numbers a set can carry; which ones apply depends on the log type. */
export interface SetValues {
  weightKg?: number;
  reps?: number;
  durationS?: number;
  distanceKm?: number;
  level?: number;
}

export type SetField = keyof SetValues;

export interface WorkoutSet {
  id: string;
  tag: SetTag;
  /** What the user typed. A missing field falls back to `prefill` when ticked. */
  values: SetValues;
  /** Suggested from the previous session; shown greyed out. */
  prefill: SetValues;
  completed: boolean;
}

export interface WorkoutExercise {
  id: string;
  exerciseId: string;
  /** Copied from the exercise so history stays readable if the catalog changes. */
  logType: LogType;
  restSeconds: number;
  note: string;
  sets: WorkoutSet[];
}

/** The workout being logged right now; lives on the device until finished. */
export interface ActiveWorkout {
  id: string;
  name: string;
  note: string;
  /** ISO timestamp. */
  startedAt: string;
  routineId: string | null;
  exercises: WorkoutExercise[];
  /** Set when a finished workout is reopened to edit it: saving keeps its original times. */
  finishedAt?: string;
}

export type RecordKind = "weight" | "e1rm";

export interface PersonalRecord {
  exerciseId: string;
  kind: RecordKind;
  weightKg: number;
  reps: number;
  /** Epley estimate for `e1rm` records, the lifted weight for `weight` ones. */
  value: number;
}

export interface LoggedSet {
  tag: SetTag;
  values: SetValues;
}

export interface LoggedExercise {
  exerciseId: string;
  logType: LogType;
  sets: LoggedSet[];
}

export interface HeartRateSample {
  /** Minutes since the workout started. */
  minute: number;
  bpm: number;
}

export interface HeartRateSummary {
  avgBpm: number;
  maxBpm: number;
  /** One averaged reading per minute. */
  samples: HeartRateSample[];
}

/** Where a workout was logged. */
export type WorkoutSource = "web" | "mobile" | "watch";

/** A saved, finished workout: only ticked sets are kept. */
export interface CompletedWorkout {
  id: string;
  name: string;
  note: string;
  startedAt: string;
  finishedAt: string;
  routineId: string | null;
  exercises: LoggedExercise[];
  records: PersonalRecord[];
  /** Estimated from heart rate; only workouts logged on the watch have one. */
  caloriesKcal?: number;
  heartRate?: HeartRateSummary;
  /** Missing on workouts saved before the backend existed (all web). */
  source?: WorkoutSource;
}

export interface RoutineExercise {
  exerciseId: string;
  targetSets: number;
}

/** A reusable workout template, like a Saved Meal. */
export interface Routine {
  id: string;
  name: string;
  exercises: RoutineExercise[];
  createdAt: string;
}

export interface CustomExerciseInput {
  name: string;
  muscleGroup: MuscleGroup;
  equipmentFilter: EquipmentFilter;
  logType: LogType;
}
