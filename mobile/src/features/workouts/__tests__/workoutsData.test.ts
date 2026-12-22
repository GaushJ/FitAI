import { saveWorkout } from "@/features/workouts/api";
import type { DeviceStorage } from "@/features/workouts/data/deviceStorage";
import { createWorkoutsData } from "@/features/workouts/data/workoutsData";
import { createActiveWorkout } from "@/features/workouts/domain/workoutFactory";
import type { Exercise } from "@/features/workouts/domain/types";
import { pastWorkout } from "@/features/workouts/testing/fakeSources";

jest.mock("@/features/workouts/api", () => ({
  fetchWorkouts: jest.fn(async () => []),
  saveWorkout: jest.fn(async (w: unknown) => w),
  deleteWorkout: jest.fn(async () => undefined),
  fetchRoutines: jest.fn(async () => []),
  saveRoutine: jest.fn(async (r: unknown) => r),
  deleteRoutine: jest.fn(async () => undefined),
}));

function memoryStorage(): DeviceStorage & { files: Map<string, string> } {
  const files = new Map<string, string>();
  return {
    files,
    read: (key, fallback) => (files.has(key) ? JSON.parse(files.get(key) as string) : fallback),
    write: (key, value) => files.set(key, JSON.stringify(value)),
    remove: (key) => files.delete(key),
  };
}

describe("mobile workouts data", () => {
  it("keeps the workout in progress on the phone, per user, across app restarts", () => {
    const storage = memoryStorage();
    const workout = createActiveWorkout({ now: new Date(), newId: () => "a-1" });
    const listener = jest.fn();

    const first = createWorkoutsData(storage, 7);
    first.activeWorkout.subscribe(listener);
    first.activeWorkout.save(workout);
    expect(listener).toHaveBeenCalled();

    expect(createWorkoutsData(storage, 7).activeWorkout.get()).toEqual(workout);
    expect(createWorkoutsData(storage, 8).activeWorkout.get()).toBeNull();

    first.activeWorkout.clear();
    expect(createWorkoutsData(storage, 7).activeWorkout.get()).toBeNull();
  });

  it("uploads finished workouts marked as logged on mobile, keeping a watch workout's source", async () => {
    const data = createWorkoutsData(memoryStorage(), 7);
    const { source: _ignored, ...fromThisPhone } = pastWorkout;
    await data.history.add(fromThisPhone);
    await data.history.add({ ...pastWorkout, source: "watch" });
    expect(jest.mocked(saveWorkout).mock.calls.map(([w]) => w.source)).toEqual(["mobile", "watch"]);
  });

  it("stores custom exercises on the phone, newest first", async () => {
    const data = createWorkoutsData(memoryStorage(), 7);
    const base = { muscleGroup: "chest", primaryMuscle: "Chest", secondaryMuscles: [], equipment: "Machine", equipmentFilter: "machine", logType: "weight_reps", imageId: null, aliases: [], instructions: [], isCustom: true } satisfies Omit<Exercise, "id" | "name">;
    await data.customExercises.add({ ...base, id: "custom-1", name: "Hammer Row" });
    await data.customExercises.add({ ...base, id: "custom-2", name: "Pec Fly" });
    expect((await data.customExercises.list()).map((e) => e.id)).toEqual(["custom-2", "custom-1"]);
  });
});
