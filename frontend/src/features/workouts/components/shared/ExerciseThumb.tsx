"use client";

import { useState, type ReactNode } from "react";
import Image from "next/image";
import { Dumbbell } from "lucide-react";
import { cn } from "@/lib/cn";
import { exerciseImageUrl, type ImagePhase } from "@/features/workouts/catalog/exerciseImages";
import type { Exercise } from "@/features/workouts/domain/types";

type Size = "sm" | "routine" | "md" | "lg";

/** Pixel sizes from the design spec: history rows 40, routine cards 48, picker 56, logger 64. */
const PIXELS: Record<Size, number> = { sm: 40, routine: 48, md: 56, lg: 64 };

const BOX: Record<Size, string> = { sm: "size-10", routine: "size-12", md: "size-14", lg: "size-16" };

interface ExerciseThumbProps {
  exercise: Pick<Exercise, "name" | "imageId" | "equipment">;
  size?: Size;
  className?: string;
}

/** Square exercise photo; falls back to the placeholder tile when there's no photo or it fails to load. */
export function ExerciseThumb({ exercise, size = "md", className }: ExerciseThumbProps) {
  const box = cn("relative shrink-0 overflow-hidden border border-line bg-surface-low", BOX[size], className);
  return (
    <ExerciseImage
      exercise={exercise}
      phase="start"
      sizes={`${PIXELS[size]}px`}
      className={box}
      placeholder={<PlaceholderTile equipment={exercise.equipment} showCaption={PIXELS[size] >= 56} />}
    />
  );
}

interface ExerciseImageProps {
  exercise: Pick<Exercise, "name" | "imageId">;
  phase: ImagePhase;
  /** Responsive `sizes` hint for Next's optimiser. */
  sizes: string;
  className: string;
  placeholder: ReactNode;
}

/** An exercise photo filling its (relatively positioned) box. */
export function ExerciseImage({ exercise, phase, sizes, className, placeholder }: ExerciseImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const src = exercise.imageId ? exerciseImageUrl(exercise.imageId, phase) : null;

  return (
    <div className={className}>
      {src && src !== failedSrc ? (
        <Image
          src={src}
          alt={`${exercise.name}, ${phase} position`}
          fill
          sizes={sizes}
          className="object-cover grayscale"
          onError={() => setFailedSrc(src)}
        />
      ) : (
        placeholder
      )}
    </div>
  );
}

/** Shown for the exercises the dataset has no photo for, and for custom exercises. */
export function PlaceholderTile({ equipment, showCaption = true }: { equipment: string; showCaption?: boolean }) {
  return (
    <div className="flex size-full flex-col items-center justify-center gap-1 bg-surface-low text-ink-subtle">
      <Dumbbell className="size-1/3 max-h-10 max-w-10" aria-hidden />
      {showCaption && (
        <span className="max-w-full truncate px-1 font-mono text-[8px] uppercase tracking-wider">{equipment}</span>
      )}
    </div>
  );
}
