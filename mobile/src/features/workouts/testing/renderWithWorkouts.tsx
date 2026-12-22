import { render } from "@testing-library/react-native";
import { AuthProvider } from "@/features/auth/AuthContext";
import type { DeviceStorage } from "@/features/workouts/data/deviceStorage";
import type { WorkoutsDataSources } from "@/features/workouts/data/ports";
import { WorkoutsDataProvider } from "@/features/workouts/data/WorkoutsDataContext";
import { OverloadRemindersProvider } from "@/features/overload/OverloadRemindersContext";

/** A DeviceStorage kept in memory, for settings stored on the phone. */
export function createMemoryStorage(initial: Record<string, unknown> = {}): DeviceStorage {
  const values = new Map(Object.entries(initial));
  return {
    read: <T,>(key: string, fallback: T) => (values.has(key) ? (values.get(key) as T) : fallback),
    write: (key, value) => void values.set(key, value),
    remove: (key) => void values.delete(key),
  };
}

/** Renders `ui` inside the providers the workouts screens need, backed by `sources` (and `storage` for on-phone settings). */
export const renderWithWorkouts = (ui: React.ReactElement, sources: WorkoutsDataSources, storage = createMemoryStorage()) =>
  render(
    <AuthProvider>
      <WorkoutsDataProvider sources={sources}>
        <OverloadRemindersProvider storage={storage}>{ui}</OverloadRemindersProvider>
      </WorkoutsDataProvider>
    </AuthProvider>,
  );
