import { useEffect, useState } from "react";
import { Vibration } from "react-native";
import { useNow } from "@/features/workouts/hooks/useNow";

const ADJUST_STEP_SECONDS = 15;

interface RestState {
  endsAt: number;
  totalSeconds: number;
}

const END_BUZZ_MS = 400;

/** Countdown started when a set is ticked. Buzzes and disappears when it reaches zero. */
export function useRestTimer() {
  const [rest, setRest] = useState<RestState | null>(null);
  const now = useNow(250, rest !== null);

  useEffect(() => {
    if (!rest) return;
    const timer = setTimeout(() => Vibration.vibrate(END_BUZZ_MS), Math.max(0, rest.endsAt - Date.now()));
    return () => clearTimeout(timer);
  }, [rest]);

  // `now` can lag the tick that started the rest, so cap at the rest length.
  const remainingSeconds = rest ? Math.min(rest.totalSeconds, Math.max(0, Math.ceil((rest.endsAt - now) / 1000))) : 0;
  const running = rest !== null && remainingSeconds > 0;

  const start = (seconds: number) => {
    if (seconds > 0) setRest({ endsAt: Date.now() + seconds * 1000, totalSeconds: seconds });
  };

  const adjust = (direction: -1 | 1) =>
    setRest((current) => {
      if (!current) return current;
      const delta = direction * ADJUST_STEP_SECONDS * 1000;
      return { endsAt: current.endsAt + delta, totalSeconds: Math.max(1, current.totalSeconds + direction * ADJUST_STEP_SECONDS) };
    });

  return {
    running,
    remainingSeconds,
    /** 1 → 0 as the rest runs out. */
    progress: rest && running ? remainingSeconds / rest.totalSeconds : 0,
    start,
    adjust,
    skip: () => setRest(null),
    adjustStepSeconds: ADJUST_STEP_SECONDS,
  };
}
