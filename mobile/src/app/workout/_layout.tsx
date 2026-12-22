import { Redirect, Stack } from "expo-router";
import { useAuth } from "@/features/auth/AuthContext";

/** The logger and summary are full-screen stack screens over the tabs, behind the same sign-in guard. */
export default function WorkoutLayout() {
  const { user, isBootstrapping } = useAuth();
  if (isBootstrapping) return null;
  if (!user) return <Redirect href="/(auth)/login" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
