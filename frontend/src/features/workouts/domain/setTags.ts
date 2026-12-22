import type { SetTag } from "@/features/workouts/domain/types";

/** Clicking a set number steps through this order and wraps around. */
const TAG_CYCLE: readonly SetTag[] = ["normal", "warmup", "drop", "failure"];

export const nextSetTag = (tag: SetTag): SetTag => TAG_CYCLE[(TAG_CYCLE.indexOf(tag) + 1) % TAG_CYCLE.length];

export const SET_TAG_LETTERS: Record<Exclude<SetTag, "normal">, string> = {
  warmup: "W",
  drop: "D",
  failure: "F",
};

export const SET_TAG_NAMES: Record<SetTag, string> = {
  normal: "Normal set",
  warmup: "Warm-up",
  drop: "Drop set",
  failure: "To failure",
};
