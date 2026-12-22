import { render } from "@testing-library/react-native";
import { AuthProvider } from "@/features/auth/AuthContext";
import type { WorkoutsDataSources } from "@/features/workouts/data/ports";
import { WorkoutsDataProvider } from "@/features/workouts/data/WorkoutsDataContext";

/** Renders `ui` inside the providers the workouts screens need, backed by `sources`. */
export const renderWithWorkouts = (ui: React.ReactElement, sources: WorkoutsDataSources) =>
  render(
    <AuthProvider>
      <WorkoutsDataProvider sources={sources}>{ui}</WorkoutsDataProvider>
    </AuthProvider>,
  );
