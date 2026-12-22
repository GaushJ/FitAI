import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import { useRouter } from "expo-router";
import * as Notifications from "expo-notifications";
import { routineIdFromResponse } from "@/features/overload/notifications/reminderNotifications";

/**
 * Tapping a workout-day reminder opens the Workouts tab on that routine's target.
 * Covers a cold start (the app opened by the tap) as well as taps while it runs.
 */
function useNativeReminderTaps() {
  const router = useRouter();
  const response = Notifications.useLastNotificationResponse();
  const handled = useRef<string | null>(null);

  useEffect(() => {
    const routineId = routineIdFromResponse(response);
    if (!response || !routineId) return;
    const key = `${response.notification.request.identifier}@${response.notification.date}`;
    if (handled.current === key) return;
    handled.current = key;
    router.navigate({ pathname: "/workouts", params: { target: routineId } });
    // Otherwise the same tap would reopen the target on the next launch.
    void Notifications.clearLastNotificationResponseAsync();
  }, [response, router]);
}

export const useReminderTaps = Platform.OS === "web" ? () => {} : useNativeReminderTaps;
