import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import { Alert } from "react-native";
import * as Router from "expo-router";
import { formatShortDay } from "@/features/workouts/domain/format";
import { WorkoutsHomeScreen } from "@/features/workouts/components/home/WorkoutsHomeScreen";
import { createFakeSources, pastWorkout, pushDay } from "@/features/workouts/testing/fakeSources";
import { renderWithWorkouts } from "@/features/workouts/testing/renderWithWorkouts";

const router = (Router as unknown as { __mockRouter: { push: jest.Mock } }).__mockRouter;

jest.mock("@/features/profile/ProfileProvider", () => ({ useProfile: () => ({ profile: null, refresh: jest.fn() }) }));

beforeEach(() => jest.clearAllMocks());

describe("Workouts home (M1)", () => {
  it("shows the first-workout card when there's no history yet", async () => {
    const { sources } = createFakeSources();
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources);
    expect(await screen.findByText("Your first workout starts here.")).toBeTruthy();
    expect(screen.getByText("Build one with New routine (e.g. Push, Pull, Legs), or save a finished workout as a routine.")).toBeTruthy();
  });

  it("lists routines and recent workouts, and starts a routine with its target sets", async () => {
    const { sources, current } = createFakeSources({ history: [pastWorkout], routines: [pushDay] });
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources);

    expect(await screen.findByText("2 exercises · 5 sets")).toBeTruthy();
    expect(screen.getByText("Recent workouts")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(screen.getByText("Start"));
    });
    const active = current().active;
    expect(active?.routineId).toBe("r-push");
    expect(active?.exercises.map((e) => e.sets.length)).toEqual([3, 2]);
    // Last session's numbers are prefilled set by set.
    expect(active?.exercises[0].sets[0].prefill).toEqual({ weightKg: 60, reps: 10 });
    expect(router.push).toHaveBeenCalledWith("/workout/active");
  });

  it("starts an empty workout", async () => {
    const { sources, current } = createFakeSources({ history: [pastWorkout] });
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources);
    await act(async () => {
      await fireEvent.press(await screen.findByText("Start empty workout"));
    });
    expect(current().active?.exercises).toEqual([]);
  });

  it("deletes a routine from its menu", async () => {
    const alert = jest.spyOn(Alert, "alert");
    const { sources, current } = createFakeSources({ routines: [pushDay] });
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources);

    await act(async () => {
      await fireEvent.press(await screen.findByLabelText("Push Day options"));
    });
    const buttons = alert.mock.calls[0][2] ?? [];
    await act(async () => {
      buttons.find((b) => b.text === "Delete")?.onPress?.();
    });
    await waitFor(() => expect(current().routines).toEqual([]));
  });

  it("opens a past workout and repeats it", async () => {
    const { sources, current } = createFakeSources({ history: [pastWorkout] });
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources);

    await act(async () => {
      await fireEvent.press(await screen.findByLabelText("Open Push Day"));
    });
    expect(screen.getByText(`// ${formatShortDay(pastWorkout.finishedAt)} · 54 min`)).toBeTruthy();
    await act(async () => {
      await fireEvent.press(screen.getByText("Repeat this workout"));
    });
    expect(current().active?.name).toBe("Push Day");
    expect(current().active?.id).not.toBe(pastWorkout.id);
  });

  it("deletes a past workout", async () => {
    const { sources, current } = createFakeSources({ history: [pastWorkout] });
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources);
    await act(async () => {
      await fireEvent.press(await screen.findByLabelText("Open Push Day"));
    });
    await act(async () => {
      await fireEvent.press(screen.getByText("Delete"));
    });
    await waitFor(() => expect(current().history).toEqual([]));
  });
});
