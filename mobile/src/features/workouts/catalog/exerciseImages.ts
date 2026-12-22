import { EXERCISE_IMAGE_BASE_URL } from "@/lib/api/config";

export type ImagePhase = "start" | "end";

/** free-exercise-db stores the start position as 0.jpg and the end position as 1.jpg. */
const PHASE_FILE: Record<ImagePhase, string> = { start: "0.jpg", end: "1.jpg" };

export const exerciseImageUrl = (imageId: string, phase: ImagePhase = "start") =>
  `${EXERCISE_IMAGE_BASE_URL}/${imageId}/${PHASE_FILE[phase]}`;
