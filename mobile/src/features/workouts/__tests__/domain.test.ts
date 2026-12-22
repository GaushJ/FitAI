import { appendKey, stepValue } from "@/features/workouts/domain/setEntry";
import {
  addDraftExercises,
  draftFromRoutine,
  draftProblem,
  moveDraftExercise,
  removeDraftExercise,
  routineFromDraft,
  setDraftTargetSets,
} from "@/features/workouts/domain/routineDraft";
import { createCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { completeWorkout, editWorkout, repeatWorkout } from "@/features/workouts/domain/workoutFactory";
import { pastWorkout, pushDay } from "@/features/workouts/testing/fakeSources";

let counter = 0;
const newId = () => `id-${++counter}`;

describe("number pad typing", () => {
  it("allows one decimal point for kg and none for reps", () => {
    expect(appendKey("", ".", "decimal")).toBe("0.");
    expect(appendKey("62.", ".", "decimal")).toBe("62.");
    expect(appendKey("12", ".", "integer")).toBe("12");
  });

  it("allows one colon for times, never first", () => {
    expect(appendKey("", ":", "duration")).toBe("");
    expect(appendKey("1", ":", "duration")).toBe("1:");
    expect(appendKey("1:3", ":", "duration")).toBe("1:3");
  });

  it("steps by the field's size and never goes below zero", () => {
    expect(stepValue(60, 1, 2.5)).toBe(62.5);
    expect(stepValue(1, -1, 2.5)).toBe(0);
    expect(stepValue(undefined, 1, 1)).toBe(1);
  });
});

describe("routine draft", () => {
  it("adds new exercises with 3 sets and skips ones already in the routine", () => {
    const draft = addDraftExercises(draftFromRoutine(pushDay), ["machine-chest-press", "triceps-dip", "triceps-dip"]);
    expect(draft.exercises.map((e) => [e.exerciseId, e.targetSets])).toEqual([
      ["machine-chest-press", 3],
      ["dumbbell-lateral-raise", 2],
      ["triceps-dip", 3],
    ]);
  });

  it("keeps target sets between 1 and 20", () => {
    const draft = draftFromRoutine(pushDay);
    expect(setDraftTargetSets(draft, "machine-chest-press", 0).exercises[0].targetSets).toBe(1);
    expect(setDraftTargetSets(draft, "machine-chest-press", 99).exercises[0].targetSets).toBe(20);
  });

  it("reorders and removes", () => {
    const draft = draftFromRoutine(pushDay);
    expect(moveDraftExercise(draft, 0, 1).exercises.map((e) => e.exerciseId)).toEqual(["dumbbell-lateral-raise", "machine-chest-press"]);
    expect(moveDraftExercise(draft, 1, 9).exercises).toBe(draft.exercises);
    expect(removeDraftExercise(draft, "machine-chest-press").exercises).toHaveLength(1);
  });

  it("needs a name and an exercise before saving", () => {
    expect(draftProblem({ name: " ", exercises: pushDay.exercises })).toBe("Give the routine a name.");
    expect(draftProblem({ name: "Legs", exercises: [] })).toBe("Add at least one exercise.");
    expect(draftProblem(draftFromRoutine(pushDay))).toBeNull();
  });

  it("keeps an edited routine's id and creation date", () => {
    const now = new Date("2027-01-01T00:00:00Z");
    const edited = routineFromDraft({ name: " Push B ", exercises: [] }, pushDay, "new", now);
    expect(edited).toMatchObject({ id: "r-push", name: "Push B", createdAt: pushDay.createdAt });
    expect(routineFromDraft({ name: "Pull", exercises: [] }, null, "new", now)).toMatchObject({ id: "new", createdAt: now.toISOString() });
  });
});

describe("repeat and edit a past workout", () => {
  const catalog = createCatalog([]);

  it("repeat starts a new workout prefilled with that session's numbers", () => {
    const repeat = repeatWorkout(pastWorkout, catalog, new Date("2026-12-22T18:00:00Z"), newId);
    expect(repeat.id).not.toBe(pastWorkout.id);
    expect(repeat.name).toBe("Push Day");
    expect(repeat.routineId).toBe("r-push");
    expect(repeat.exercises[0].sets.map((s) => [s.prefill, s.completed])).toEqual([
      [{ weightKg: 60, reps: 10 }, false],
      [{ weightKg: 60, reps: 8 }, false],
    ]);
  });

  it("edit reopens it ticked and saving keeps its id and times", () => {
    const edit = editWorkout(pastWorkout, newId);
    expect(edit.exercises[0].sets.every((s) => s.completed)).toBe(true);
    const saved = completeWorkout(edit, [], new Date("2026-12-22T09:00:00Z"));
    expect(saved).toMatchObject({ id: "w-1", startedAt: pastWorkout.startedAt, finishedAt: pastWorkout.finishedAt });
    expect(saved.exercises).toEqual(pastWorkout.exercises);
  });
});
