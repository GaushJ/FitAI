import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";
import { routineTarget } from "@/features/overload/domain/overloadTarget";
import { reminderContent, type ReminderContent } from "@/features/overload/domain/reminderContent";
import { toTriggerWeekday, type OverloadSettings } from "@/features/overload/domain/settings";

/** One weekly notification: a routine on one of its days. */
export interface ReminderPlan {
  identifier: string;
  routineId: string;
  /** 1 = Sunday … 7 = Saturday, as the notification trigger counts. */
  triggerWeekday: number;
  hour: number;
  minute: number;
  content: ReminderContent;
}

export const REMINDER_ID_PREFIX = "overload:";

/**
 * Every reminder the settings call for, worded from history as it is now. Rebuilt
 * whenever history, routines or settings change, so each reminder beats the latest session.
 */
export function reminderPlans(settings: OverloadSettings, routines: Routine[], history: CompletedWorkout[]): ReminderPlan[] {
  if (!settings.enabled) return [];
  return routines.flatMap((routine) => {
    const days = settings.schedule[routine.id] ?? [];
    if (days.length === 0) return [];
    const content = reminderContent(routineTarget(routine, history, settings.mode, settings.stepKg), settings.mode, settings.stepKg);
    return days.map((day) => ({
      identifier: `${REMINDER_ID_PREFIX}${routine.id}:${day}`,
      routineId: routine.id,
      triggerWeekday: toTriggerWeekday(day),
      hour: Math.floor(settings.minutes / 60),
      minute: settings.minutes % 60,
      content,
    }));
  });
}
