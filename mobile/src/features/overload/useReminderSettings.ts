import { useState } from "react";
import type { Notice } from "@/types/notice";
import { useRoutines } from "@/features/workouts/hooks/useRoutines";
import { useWorkoutHistory } from "@/features/workouts/hooks/useWorkoutHistory";
import { useOverloadReminders } from "@/features/overload/OverloadRemindersContext";
import { routineTarget } from "@/features/overload/domain/overloadTarget";
import { reminderContent } from "@/features/overload/domain/reminderContent";
import { shiftMinutes, toggleWeekday, type OverloadSettings, type Weekday } from "@/features/overload/domain/settings";
import { requestReminderPermission, showReminderNow } from "@/features/overload/notifications/reminderNotifications";

const PERMISSION_DENIED: Notice = {
  tone: "error",
  text: "Notifications are off for GetFitBro. Turn them on in your phone's settings, then try again.",
};

/** The Settings card's state: every change is saved on the device and reschedules the reminders. */
export function useReminderSettings() {
  const { settings, saveSettings } = useOverloadReminders();
  const routines = useRoutines();
  const history = useWorkoutHistory();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [sending, setSending] = useState(false);

  const change = (patch: Partial<OverloadSettings>) => {
    setNotice(null);
    saveSettings({ ...settings, ...patch });
  };

  const setEnabled = async (enabled: boolean) => {
    if (enabled && !(await requestReminderPermission())) return setNotice(PERMISSION_DENIED);
    change({ enabled });
  };

  // The test uses the first routine with days set, else the first routine.
  const testRoutine = routines.routines.find((r) => (settings.schedule[r.id] ?? []).length > 0) ?? routines.routines[0] ?? null;

  const sendTest = async () => {
    if (!testRoutine) return;
    setSending(true);
    try {
      if (!(await requestReminderPermission())) return setNotice(PERMISSION_DENIED);
      const target = routineTarget(testRoutine, history.workouts, settings.mode, settings.stepKg);
      await showReminderNow(reminderContent(target, settings.mode, settings.stepKg), testRoutine.id);
      setNotice({ tone: "success", text: `Sent a reminder for ${testRoutine.name}. It should appear in a moment.` });
    } finally {
      setSending(false);
    }
  };

  return {
    settings,
    routines: routines.routines,
    loading: routines.loading,
    error: routines.error,
    notice,
    dismissNotice: () => setNotice(null),
    setEnabled,
    setMode: (mode: OverloadSettings["mode"]) => change({ mode }),
    setStepKg: (stepKg: number) => change({ stepKg }),
    shiftTime: (steps: number) => change({ minutes: shiftMinutes(settings.minutes, steps) }),
    toggleDay: (routineId: string, day: Weekday) => {
      setNotice(null);
      saveSettings(toggleWeekday(settings, routineId, day));
    },
    canSendTest: testRoutine !== null,
    sending,
    sendTest,
  };
}
