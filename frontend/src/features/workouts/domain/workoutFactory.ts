import { lastPerformance } from "@/features/workouts/domain/history";
import { detectRecords } from "@/features/workouts/domain/records";
import { pickLoggedValues } from "@/features/workouts/domain/sets";
import type {
  ActiveWorkout,
  CompletedWorkout,
  Exercise,
  LoggedExercise,
  LoggedSet,
  Routine,
  SetValues,
  WorkoutExercise,
  WorkoutSet,
} from "@/features/workouts/domain/types";

/** Builders for workouts, exercises, sets and routines. Ids are passed in so these stay pure. */

export const DEFAULT_REST_SECONDS = 90;
/** Sets added for an exercise the user has never done. */
export const DEFAULT_SET_COUNT = 3;

export type IdFactory = () => string;

/** "Morning Workout" … "Night Workout", from the local hour. */
export function defaultWorkoutName(now: Date): string {
  const hour = now.getHours();
  if (hour >= 5 && hour < 12) return "Morning Workout";
  if (hour >= 12 && hour < 17) return "Afternoon Workout";
  if (hour >= 17 && hour < 22) return "Evening Workout";
  return "Night Workout";
}

export function createSet(newId: IdFactory, prefill: SetValues = {}): WorkoutSet {
  return { id: newId(), tag: "normal", values: {}, prefill, completed: false };
}

interface ExerciseEntryOptions {
  exercise: Exercise;
  /** Sets from the last session, used to prefill set by set. */
  previousSets: LoggedSet[];
  /** Overrides the number of sets (e.g. a routine's target). */
  setCount?: number;
  newId: IdFactory;
}

/** A logger card for one exercise, with one prefilled row per previous set. */
export function createWorkoutExercise({ exercise, previousSets, setCount, newId }: ExerciseEntryOptions): WorkoutExercise {
  const count = setCount ?? (previousSets.length || DEFAULT_SET_COUNT);
  return {
    id: newId(),
    exerciseId: exercise.id,
    logType: exercise.logType,
    restSeconds: DEFAULT_REST_SECONDS,
    note: "",
    sets: Array.from({ length: count }, (_, i) => createSet(newId, previousSets[i]?.values)),
  };
}

/** A card for `exercise`, prefilled from the last time it was done. */
export const createWorkoutExerciseFromHistory = (
  exercise: Exercise,
  history: CompletedWorkout[],
  newId: IdFactory,
  setCount?: number,
) =>
  createWorkoutExercise({
    exercise,
    previousSets: lastPerformance(history, exercise.id)?.sets ?? [],
    setCount,
    newId,
  });

/**
 * The prefill for a set appended to a card: the previous session's set at the same
 * position, or else a copy of the card's last row so a straight set is one tap.
 */
export function nextSetPrefill(entry: WorkoutExercise, previousSets: LoggedSet[]): SetValues {
  const samePosition = previousSets[entry.sets.length];
  if (samePosition) return samePosition.values;
  const last = entry.sets.at(-1);
  return last ? { ...last.prefill, ...last.values } : {};
}

interface NewWorkoutOptions {
  now: Date;
  newId: IdFactory;
  name?: string;
  routineId?: string | null;
  exercises?: WorkoutExercise[];
}

export function createActiveWorkout({ now, newId, name, routineId = null, exercises = [] }: NewWorkoutOptions): ActiveWorkout {
  return {
    id: newId(),
    name: name ?? defaultWorkoutName(now),
    note: "",
    startedAt: now.toISOString(),
    routineId,
    exercises,
  };
}

export const countSets = (workout: ActiveWorkout, completed: boolean) =>
  workout.exercises.reduce((sum, e) => sum + e.sets.filter((s) => s.completed === completed).length, 0);

/** Only ticked sets are saved; exercises left with none are dropped. */
function toLoggedExercises(workout: ActiveWorkout): LoggedExercise[] {
  return workout.exercises
    .map((entry) => ({
      exerciseId: entry.exerciseId,
      logType: entry.logType,
      sets: entry.sets
        .filter((s) => s.completed)
        .map((s) => ({ tag: s.tag, values: pickLoggedValues(s.values, entry.logType) })),
    }))
    .filter((entry) => entry.sets.length > 0);
}

/** Turns the live workout into a history record, with any PRs against earlier history. */
export function completeWorkout(workout: ActiveWorkout, history: CompletedWorkout[], finishedAt: Date): CompletedWorkout {
  const exercises = toLoggedExercises(workout);
  return {
    id: workout.id,
    name: workout.name.trim() || defaultWorkoutName(new Date(workout.startedAt)),
    note: workout.note.trim(),
    startedAt: workout.startedAt,
    finishedAt: workout.finishedAt ?? finishedAt.toISOString(),
    routineId: workout.routineId,
    exercises,
    records: detectRecords(exercises, history),
  };
}

/**
 * "Repeat this workout": a new workout with the same exercises, each prefilled with
 * the numbers from that session.
 */
export function repeatWorkout(workout: CompletedWorkout, catalog: ExerciseLookup, now: Date, newId: IdFactory): ActiveWorkout {
  const exercises = workout.exercises.flatMap((logged) => {
    const exercise = catalog.get(logged.exerciseId);
    return exercise ? [createWorkoutExercise({ exercise, previousSets: logged.sets, newId })] : [];
  });
  return createActiveWorkout({ now, newId, name: workout.name, routineId: workout.routineId, exercises });
}

/** "Edit": reopens a finished workout in the logger with every saved set ticked. Saving overwrites it. */
export function editWorkout(workout: CompletedWorkout, newId: IdFactory): ActiveWorkout {
  return {
    id: workout.id,
    name: workout.name,
    note: workout.note,
    startedAt: workout.startedAt,
    finishedAt: workout.finishedAt,
    routineId: workout.routineId,
    exercises: workout.exercises.map((logged) => ({
      id: newId(),
      exerciseId: logged.exerciseId,
      logType: logged.logType,
      restSeconds: DEFAULT_REST_SECONDS,
      note: "",
      sets: logged.sets.map((s) => ({ id: newId(), tag: s.tag, values: { ...s.values }, prefill: {}, completed: true })),
    })),
  };
}

/** Anything that can look an exercise up by id, e.g. the catalog. */
export interface ExerciseLookup {
  get: (id: string) => Exercise | undefined;
}

const routineExercisesOf = (workout: CompletedWorkout) =>
  workout.exercises.map((e) => ({ exerciseId: e.exerciseId, targetSets: e.sets.length }));

export function routineFromWorkout(workout: CompletedWorkout, id: string, now: Date): Routine {
  return { id, name: workout.name, exercises: routineExercisesOf(workout), createdAt: now.toISOString() };
}

export const updateRoutineFromWorkout = (routine: Routine, workout: CompletedWorkout): Routine => ({
  ...routine,
  exercises: routineExercisesOf(workout),
});

/** True when the workout's exercises or set counts no longer match its routine. */
export function differsFromRoutine(routine: Routine, workout: CompletedWorkout): boolean {
  const done = routineExercisesOf(workout);
  return (
    done.length !== routine.exercises.length ||
    done.some((e, i) => e.exerciseId !== routine.exercises[i].exerciseId || e.targetSets !== routine.exercises[i].targetSets)
  );
}

export const duplicateRoutine = (routine: Routine, id: string, now: Date): Routine => ({
  ...routine,
  id,
  name: `${routine.name} (copy)`,
  createdAt: now.toISOString(),
});
