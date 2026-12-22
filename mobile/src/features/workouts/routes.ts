/** expo-router paths of the Workouts screens. */
export const WORKOUT_ROUTES = {
  home: "/workouts",
  active: "/workout/active",
  summary: (workoutId: string) => ({ pathname: "/workout/summary/[id]", params: { id: workoutId } }) as const,
} as const;
