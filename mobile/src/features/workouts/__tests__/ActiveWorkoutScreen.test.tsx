import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as Router from "expo-router";
import { ActiveWorkoutScreen } from "@/features/workouts/components/logger/ActiveWorkoutScreen";
import { createActiveWorkout } from "@/features/workouts/domain/workoutFactory";
import type { ActiveWorkout } from "@/features/workouts/domain/types";
import { createFakeSources } from "@/features/workouts/testing/fakeSources";
import { renderWithWorkouts } from "@/features/workouts/testing/renderWithWorkouts";

const router = (Router as unknown as { __mockRouter: { replace: jest.Mock } }).__mockRouter;

let n = 0;
const newId = () => `id-${++n}`;

/** A workout with one empty Machine Chest Press set. */
function oneSetWorkout(): ActiveWorkout {
  return createActiveWorkout({
    now: new Date("2026-12-22T18:00:00Z"),
    newId,
    name: "Evening Workout",
    exercises: [
      {
        id: "entry-1",
        exerciseId: "machine-chest-press",
        logType: "weight_reps",
        restSeconds: 90,
        note: "",
        sets: [{ id: "set-1", tag: "normal", values: {}, prefill: {}, completed: false }],
      },
    ],
  });
}

const press = async (label: string) =>
  act(async () => {
    await fireEvent.press(screen.getByLabelText(label));
  });

beforeEach(() => jest.clearAllMocks());

describe("Logger (M2)", () => {
  it("enters a set with the number pad: KG → NEXT → REPS → NEXT ticks it", async () => {
    const { sources, current } = createFakeSources({ active: oneSetWorkout() });
    await renderWithWorkouts(<ActiveWorkoutScreen />, sources);

    await act(async () => {
      await fireEvent.press(await screen.findByLabelText("Kg, set 01"));
    });
    await press("6");
    await press("0");
    await press("Plus 2.5");
    await press("Next");
    await press("1");
    await press("0");
    await press("Next");

    const set = current().active?.exercises[0].sets[0];
    expect(set).toMatchObject({ values: { weightKg: 62.5, reps: 10 }, completed: true });
    // Ticking starts the rest timer; the pad closes after the last set.
    expect(screen.getByText("REST 1:30")).toBeTruthy();
    expect(screen.queryByLabelText("Next")).toBeNull();
  });

  it("asks to tick a set before finishing", async () => {
    const { sources } = createFakeSources({ active: oneSetWorkout() });
    await renderWithWorkouts(<ActiveWorkoutScreen />, sources);
    await act(async () => {
      await fireEvent.press(await screen.findByText("Finish"));
    });
    expect(screen.getByText("Tick at least one set to save this workout.")).toBeTruthy();
  });

  it("saves the finished workout to history and opens the summary", async () => {
    const workout = oneSetWorkout();
    workout.exercises[0].sets[0] = { ...workout.exercises[0].sets[0], values: { weightKg: 50, reps: 12 }, completed: true };
    const { sources, current } = createFakeSources({ active: workout });
    await renderWithWorkouts(<ActiveWorkoutScreen />, sources);

    await act(async () => {
      await fireEvent.press(await screen.findByText("Finish"));
    });
    await waitFor(() => expect(current().history).toHaveLength(1));
    expect(current().history[0].exercises[0].sets).toEqual([{ tag: "normal", values: { weightKg: 50, reps: 12 } }]);
    expect(router.replace).toHaveBeenCalledWith({ pathname: "/workout/summary/[id]", params: { id: workout.id } });
    expect(current().active).toBeNull();
  });
});
