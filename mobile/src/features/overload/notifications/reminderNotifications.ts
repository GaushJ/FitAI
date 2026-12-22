import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import { REMINDER_ID_PREFIX, type ReminderPlan } from "@/features/overload/domain/reminderPlan";
import type { ReminderContent } from "@/features/overload/domain/reminderContent";

/**
 * Local notifications for workout-day reminders. Nothing leaves the phone: the
 * OS fires them on schedule, even when the app is closed. Web has no local
 * notifications, so everything here is a no-op there.
 */

const CHANNEL_ID = "workout-reminders";
const supported = Platform.OS !== "web";

/** Data each reminder carries, read back when it's tapped. */
export interface ReminderData {
  routineId: string;
}

// Show reminders even while the app is open (default is to drop them).
if (supported) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

// Android 13+ only shows the permission prompt once a channel exists.
async function ensureChannel() {
  if (Platform.OS !== "android") return;
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: "Workout reminders",
    importance: Notifications.AndroidImportance.HIGH,
  });
}

/** Asks once if needed; true when reminders may be shown. */
export async function requestReminderPermission(): Promise<boolean> {
  if (!supported) return false;
  await ensureChannel();
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  return (await Notifications.requestPermissionsAsync()).granted;
}

/** Swaps every scheduled workout reminder for `plans`; other notifications are left alone. */
export async function replaceScheduledReminders(plans: ReminderPlan[]) {
  if (!supported) return;
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    scheduled
      .filter((n) => n.identifier.startsWith(REMINDER_ID_PREFIX))
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );
  if (plans.length === 0) return;
  await ensureChannel();
  for (const plan of plans) {
    const data: ReminderData = { routineId: plan.routineId };
    await Notifications.scheduleNotificationAsync({
      identifier: plan.identifier,
      content: { ...plan.content, data: { ...data } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
        weekday: plan.triggerWeekday,
        hour: plan.hour,
        minute: plan.minute,
        channelId: CHANNEL_ID,
      },
    });
  }
}

/** Shows a reminder right away (the Settings test button). */
export async function showReminderNow(content: ReminderContent, routineId: string) {
  if (!supported) return;
  await ensureChannel();
  const data: ReminderData = { routineId };
  await Notifications.scheduleNotificationAsync({
    content: { ...content, data: { ...data } },
    // A one-second delay rather than `null`, so it goes out on the reminders channel.
    trigger: { type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL, seconds: 1, channelId: CHANNEL_ID },
  });
}

/** The routine a tapped reminder is for, or null for anything else. */
export function routineIdFromResponse(response: Notifications.NotificationResponse | null | undefined): string | null {
  const routineId = response?.notification.request.content.data?.routineId;
  return typeof routineId === "string" ? routineId : null;
}
