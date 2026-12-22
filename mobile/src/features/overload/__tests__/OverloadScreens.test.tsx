import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { act, fireEvent, screen, waitFor } from "@testing-library/react-native";
import * as Notifications from "expo-notifications";
import { WorkoutsHomeScreen } from "@/features/workouts/components/home/WorkoutsHomeScreen";
import { createFakeSources, pastWorkout, pushDay } from "@/features/workouts/testing/fakeSources";
import { createMemoryStorage, renderWithWorkouts } from "@/features/workouts/testing/renderWithWorkouts";
import { OverloadRemindersCard } from "@/features/overload/components/OverloadRemindersCard";
import { DEFAULT_OVERLOAD_SETTINGS } from "@/features/overload/domain/settings";

// eslint-disable-next-line @typescript-eslint/no-require-imports
const { __mockSearchParams: searchParams } = require("expo-router") as { __mockSearchParams: { current: Record<string, string | undefined> } };

// Signed in as user 7, so reminders are scheduled and settings live under "7_overload_settings".
jest.mock("@/lib/api/authStorage", () => ({
  getToken: async () => "token",
  getUser: async () => ({ id: 7, username: "lifter", name: "Lifter" }),
  storeAuth: async () => {},
  clearAuth: async () => {},
}));
jest.mock("@/features/profile/ProfileProvider", () => ({ useProfile: () => ({ profile: null, refresh: () => {} }) }));

const schedule = Notifications.scheduleNotificationAsync as jest.Mock;
const getPermissions = Notifications.getPermissionsAsync as jest.Mock;

afterEach(() => {
  searchParams.current = {};
  jest.clearAllMocks();
});

describe("Settings › Progressive overload", () => {
  it("turns reminders on, then schedules Push Day weekly on the days picked", async () => {
    const { sources } = createFakeSources({ history: [pastWorkout], routines: [pushDay] });
    await renderWithWorkouts(<OverloadRemindersCard />, sources);

    await act(async () => {
      await fireEvent.press(screen.getByRole("switch", { name: "Workout-day reminders" }));
    });
    await act(async () => {
      await fireEvent.press(await screen.findByLabelText("Push Day on Mon"));
    });
    await act(async () => {
      await fireEvent.press(screen.getByLabelText("Push Day on Thu"));
    });

    await waitFor(() =>
      expect(schedule).toHaveBeenCalledWith(
        expect.objectContaining({
          identifier: "overload:r-push:3",
          content: expect.objectContaining({ title: "Push Day today: beat 1,080 kg" }),
          trigger: expect.objectContaining({ type: "weekly", weekday: 5, hour: 7, minute: 0 }),
        }),
      ),
    );
    expect(screen.getByText("Mon · Thu")).toBeTruthy();
  });

  it("stays off and explains when notifications are blocked", async () => {
    getPermissions.mockResolvedValueOnce({ granted: false, canAskAgain: false, status: "denied" });
    const { sources } = createFakeSources({ routines: [pushDay] });
    await renderWithWorkouts(<OverloadRemindersCard />, sources);

    await act(async () => {
      await fireEvent.press(screen.getByRole("switch", { name: "Workout-day reminders" }));
    });
    expect(await screen.findByText(/Notifications are off for GetFitBro/)).toBeTruthy();
    expect(screen.getByRole("switch", { name: "Workout-day reminders" }).props.accessibilityState).toEqual({ checked: false });
  });
});

describe("Today's target (from a tapped reminder)", () => {
  it("shows the volume to beat and starts the routine with +2.5 kg filled in", async () => {
    searchParams.current = { target: "r-push" };
    const storage = createMemoryStorage({ "7_overload_settings": { ...DEFAULT_OVERLOAD_SETTINGS, enabled: true } });
    const { sources, current } = createFakeSources({ history: [pastWorkout], routines: [pushDay] });
    await renderWithWorkouts(<WorkoutsHomeScreen />, sources, storage);

    expect(await screen.findByText("Today's target")).toBeTruthy();
    expect(screen.getByText("1,125 KG")).toBeTruthy();
    await act(async () => {
      await fireEvent.press(screen.getByText("Start Push Day with these targets"));
    });
    expect(current().active?.exercises[0].sets.map((s) => s.prefill.weightKg)).toEqual([62.5, 62.5]);
  });
});
