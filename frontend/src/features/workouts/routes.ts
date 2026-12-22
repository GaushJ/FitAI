export const WORKOUT_ROUTES = {
  home: "/workouts",
  active: "/workouts/active",
  summary: (workoutId: string) => `/workouts/${workoutId}/summary`,
} as const;
