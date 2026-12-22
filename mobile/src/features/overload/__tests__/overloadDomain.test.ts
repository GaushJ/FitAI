import { describe, expect, it } from "@jest/globals";
import { createCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import type { CompletedWorkout, LoggedSet } from "@/features/workouts/domain/types";
import { pastWorkout, pushDay } from "@/features/workouts/testing/fakeSources";
import { progressSets, routineTarget } from "@/features/overload/domain/overloadTarget";
import { reminderContent } from "@/features/overload/domain/reminderContent";
import { reminderPlans } from "@/features/overload/domain/reminderPlan";
import { DEFAULT_OVERLOAD_SETTINGS, shiftMinutes, toTriggerWeekday, toggleWeekday } from "@/features/overload/domain/settings";
import { workoutFromTarget } from "@/features/overload/domain/workoutFromTarget";

const sets: LoggedSet[] = [
  { tag: "warmup", values: { weightKg: 20, reps: 10 } },
  { tag: "normal", values: { weightKg: 25, reps: 10 } },
  { tag: "normal", values: { weightKg: 22.5, reps: 8 } },
];

describe("progressSets", () => {
  it("adds the step to working sets only in weight mode", () => {
    expect(progressSets(sets, "weight_reps", "weight", 2.5).map((s) => [s.values.weightKg, s.change])).toEqual([
      [20, "none"],
      [27.5, "weight"],
      [25, "weight"],
    ]);
  });

  it("leaves bodyweight and timed sets alone in weight mode", () => {
    expect(progressSets([{ tag: "normal", values: { reps: 12 } }], "reps", "weight", 2.5)[0].change).toBe("none");
    expect(progressSets([{ tag: "normal", values: { durationS: 60 } }], "time", "weight", 2.5)[0].change).toBe("none");
  });

  it("repeats the last working set in sets mode", () => {
    const progressed = progressSets([...sets, { tag: "warmup", values: { weightKg: 10, reps: 5 } }], "weight_reps", "sets", 2.5);
    expect(progressed).toHaveLength(5);
    expect(progressed[4]).toEqual({ tag: "normal", values: { weightKg: 22.5, reps: 8 }, change: "added" });
  });
});

describe("routineTarget", () => {
  it("beats the routine's last session: 60×10 + 60×8 = 1,080 kg → 1,125 kg with +2.5 kg", () => {
    const target = routineTarget(pushDay, [pastWorkout], "weight", 2.5);
    expect(target.lastDoneAt).toBe(pastWorkout.finishedAt);
    expect(target.exercises.map((e) => e.exerciseId)).toEqual(["machine-chest-press"]);
    expect(target.lastVolumeKg).toBe(1080);
    expect(target.targetVolumeKg).toBe(1125);
  });

  it("has nothing to beat for a routine never logged", () => {
    const target = routineTarget(pushDay, [], "weight", 2.5);
    expect(target.lastDoneAt).toBeNull();
    expect(reminderContent(target, "weight", 2.5).title).toBe("Push Day today: first time");
  });

  it("uses an exercise's latest session anywhere when the routine session didn't include it", () => {
    const other: CompletedWorkout = {
      ...pastWorkout,
      id: "w-0",
      routineId: null,
      exercises: [{ exerciseId: "dumbbell-lateral-raise", logType: "weight_reps", sets: [{ tag: "normal", values: { weightKg: 8, reps: 12 } }] }],
    };
    const target = routineTarget(pushDay, [pastWorkout, other], "sets", 2.5);
    expect(target.exercises.map((e) => [e.exerciseId, e.sets.length])).toEqual([
      ["machine-chest-press", 3],
      ["dumbbell-lateral-raise", 2],
    ]);
  });
});

describe("reminderContent", () => {
  it("quotes last time's volume and the target", () => {
    const target = routineTarget(pushDay, [pastWorkout], "weight", 2.5);
    expect(reminderContent(target, "weight", 2.5)).toEqual({
      title: "Push Day today: beat 1,080 kg",
      body: "Aim for 1,125 kg (+4%): +2.5 kg on every working set, same reps. Tap to see each exercise.",
    });
  });
});

describe("reminderPlans", () => {
  it("schedules each routine on its days, Monday as trigger weekday 2", () => {
    const settings = { ...DEFAULT_OVERLOAD_SETTINGS, enabled: true, minutes: 6 * 60 + 45 };
    const plans = reminderPlans({ ...settings, schedule: { "r-push": [0, 3] } }, [pushDay], [pastWorkout]);
    expect(plans.map((p) => [p.identifier, p.triggerWeekday, p.hour, p.minute])).toEqual([
      ["overload:r-push:0", 2, 6, 45],
      ["overload:r-push:3", 5, 6, 45],
    ]);
  });

  it("schedules nothing while reminders are off", () => {
    expect(reminderPlans({ ...DEFAULT_OVERLOAD_SETTINGS, schedule: { "r-push": [0] } }, [pushDay], [])).toEqual([]);
  });
});

describe("settings helpers", () => {
  it("maps Sunday to trigger weekday 1 and wraps the time round midnight", () => {
    expect(toTriggerWeekday(6)).toBe(1);
    expect(shiftMinutes(0, -1)).toBe(23 * 60 + 45);
    expect(toggleWeekday(toggleWeekday(DEFAULT_OVERLOAD_SETTINGS, "r", 3), "r", 1).schedule.r).toEqual([1, 3]);
  });
});

describe("workoutFromTarget", () => {
  it("fills today's targets into the routine's sets, unticked", () => {
    let n = 0;
    const target = routineTarget(pushDay, [pastWorkout], "weight", 2.5);
    const workout = workoutFromTarget(target, createCatalog([]), [pastWorkout], new Date("2026-12-22T07:00:00Z"), () => `id-${n++}`);
    expect(workout.routineId).toBe("r-push");
    expect(workout.exercises[0].sets.map((s) => [s.prefill.weightKg, s.prefill.reps, s.completed])).toEqual([
      [62.5, 10, false],
      [62.5, 8, false],
    ]);
    // No history for the lateral raise: it starts with the routine's target sets.
    expect(workout.exercises[1].sets).toHaveLength(2);
  });
});
