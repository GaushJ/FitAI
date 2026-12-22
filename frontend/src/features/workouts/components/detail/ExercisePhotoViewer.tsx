"use client";

import { useEffect, useState } from "react";
import { SegmentedTabs } from "@/components/molecules/SegmentedTabs";
import type { ImagePhase } from "@/features/workouts/catalog/exerciseImages";
import { ExerciseImage, PlaceholderTile } from "@/features/workouts/components/shared/ExerciseThumb";
import type { Exercise } from "@/features/workouts/domain/types";

const ALTERNATE_EVERY_MS = 1200;

const PHASE_TABS = [
  { id: "start" as const, label: "Start" },
  { id: "end" as const, label: "End" },
];

/**
 * Large 4:3 photo that flips start ↔ end to show the movement. Picking a phase
 * by hand stops the animation so the user can study that position.
 */
export function ExercisePhotoViewer({ exercise }: { exercise: Exercise }) {
  const [phase, setPhase] = useState<ImagePhase>("start");
  const [autoPlay, setAutoPlay] = useState(true);
  const hasPhotos = exercise.imageId !== null;

  useEffect(() => {
    if (!autoPlay || !hasPhotos) return;
    const timer = window.setInterval(() => setPhase((p) => (p === "start" ? "end" : "start")), ALTERNATE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [autoPlay, hasPhotos]);

  return (
    <div>
      <ExerciseImage
        exercise={exercise}
        phase={phase}
        sizes="(min-width: 640px) 460px, 100vw"
        className="relative aspect-[4/3] w-full overflow-hidden border border-ink bg-surface-container"
        placeholder={<PlaceholderTile equipment={exercise.equipment} />}
      />
      {hasPhotos && (
        <div className="mt-3 flex justify-center">
          <SegmentedTabs
            tabs={PHASE_TABS}
            value={phase}
            fullWidth={false}
            onChange={(next) => {
              setAutoPlay(false);
              setPhase(next);
            }}
          />
        </div>
      )}
    </div>
  );
}
