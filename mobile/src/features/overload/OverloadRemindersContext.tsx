import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { useAuth } from "@/features/auth/AuthContext";
import { deviceStorage, type DeviceStorage } from "@/features/workouts/data/deviceStorage";
import { useWorkoutsData } from "@/features/workouts/data/WorkoutsDataContext";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";
import { reminderPlans } from "@/features/overload/domain/reminderPlan";
import { DEFAULT_OVERLOAD_SETTINGS, type OverloadSettings } from "@/features/overload/domain/settings";
import { replaceScheduledReminders } from "@/features/overload/notifications/reminderNotifications";

interface OverloadRemindersValue {
  settings: OverloadSettings;
  saveSettings: (settings: OverloadSettings) => void;
  /** Rewords the reminders from lists the caller already loaded (the Workouts tab after a refresh). */
  syncWith: (history: CompletedWorkout[], routines: Routine[]) => void;
}

const OverloadRemindersContext = createContext<OverloadRemindersValue | null>(null);

/**
 * Keeps the phone's scheduled workout reminders in step with the settings (stored on
 * this device, per account), the routines and the latest history. A reminder's text is
 * fixed when it's scheduled, so all of them are rebuilt on every change and whenever
 * the app comes back to the front.
 */
export function OverloadRemindersProvider({ storage = deviceStorage, children }: { storage?: DeviceStorage; children: ReactNode }) {
  const { user } = useAuth();
  // Remounts per account, so settings are always read for the signed-in user.
  return (
    <RemindersForAccount key={user?.id ?? "signed-out"} userId={user?.id ?? null} storage={storage}>
      {children}
    </RemindersForAccount>
  );
}

interface RemindersForAccountProps {
  userId: number | null;
  storage: DeviceStorage;
  children: ReactNode;
}

function RemindersForAccount({ userId, storage, children }: RemindersForAccountProps) {
  const sources = useWorkoutsData();
  const storageKey = `${userId ?? 0}_overload_settings`;
  const [settings, setSettings] = useState(() => storage.read(storageKey, DEFAULT_OVERLOAD_SETTINGS));
  // One reschedule at a time, so a slow one can't cancel what a newer one just set.
  const queue = useRef(Promise.resolve());

  const schedule = useCallback(
    (load: () => Promise<[CompletedWorkout[], Routine[]]>) => {
      queue.current = queue.current
        .then(async () => {
          if (userId === null || !settings.enabled) return replaceScheduledReminders([]);
          const [history, routines] = await load();
          await replaceScheduledReminders(reminderPlans(settings, routines, history));
        })
        // Offline or the API is down: keep what's scheduled; the next sync rewords it.
        .catch(() => {});
    },
    [userId, settings],
  );

  const syncFromApi = useCallback(
    () => schedule(() => Promise.all([sources.history.list(), sources.routines.list()])),
    [schedule, sources],
  );

  useEffect(() => {
    syncFromApi();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") syncFromApi();
    });
    return () => subscription.remove();
  }, [syncFromApi]);

  const value = useMemo<OverloadRemindersValue>(
    () => ({
      settings,
      saveSettings: (next) => {
        storage.write(storageKey, next);
        setSettings(next);
      },
      syncWith: (history, routines) => schedule(async () => [history, routines]),
    }),
    [settings, storage, storageKey, schedule],
  );

  return <OverloadRemindersContext.Provider value={value}>{children}</OverloadRemindersContext.Provider>;
}

export function useOverloadReminders(): OverloadRemindersValue {
  const value = useContext(OverloadRemindersContext);
  if (!value) throw new Error("useOverloadReminders must be used within an OverloadRemindersProvider");
  return value;
}
