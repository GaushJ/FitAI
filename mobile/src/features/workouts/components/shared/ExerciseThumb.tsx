import { useState } from "react";
import { Image, Text, View, type ImageStyle, type StyleProp } from "react-native";
import { Dumbbell } from "lucide-react-native";
import { exerciseImageUrl, type ImagePhase } from "@/features/workouts/catalog/exerciseImages";
import type { Exercise } from "@/features/workouts/domain/types";
import { colors } from "@/theme/colors";

// Mirrors frontend/src/features/workouts/components/shared/ExerciseThumb.tsx.
type Size = "sm" | "routine" | "md" | "lg";

/** Mobile sizes from the design spec: history and routine rows 40, picker 48, logger card 48, routine cards 48. */
const PIXELS: Record<Size, number> = { sm: 40, routine: 48, md: 48, lg: 48 };

/** Web's `grayscale`; RN applies it on Android and web, iOS shows the colour photo. */
const GRAYSCALE: ImageStyle = { filter: "grayscale(1)" } as ImageStyle;

type Thumbable = Pick<Exercise, "name" | "imageId" | "equipment">;

/** Square exercise photo; falls back to the placeholder tile when there's no photo or it fails to load. */
export function ExerciseThumb({ exercise, size = "md" }: { exercise: Thumbable; size?: Size }) {
  const pixels = PIXELS[size];
  return (
    <View className="overflow-hidden border border-line bg-surface-low" style={{ width: pixels, height: pixels }}>
      <ExerciseImage
        exercise={exercise}
        phase="start"
        style={{ width: "100%", height: "100%" }}
        placeholder={<PlaceholderTile equipment={exercise.equipment} showCaption={pixels >= 56} />}
      />
    </View>
  );
}

interface ExerciseImageProps {
  exercise: Pick<Exercise, "name" | "imageId">;
  phase: ImagePhase;
  style: StyleProp<ImageStyle>;
  placeholder: React.ReactNode;
}

/** An exercise photo filling its box. */
export function ExerciseImage({ exercise, phase, style, placeholder }: ExerciseImageProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const uri = exercise.imageId ? exerciseImageUrl(exercise.imageId, phase) : null;

  if (!uri || uri === failedUri) return <>{placeholder}</>;
  return (
    <Image
      source={{ uri }}
      accessibilityLabel={`${exercise.name}, ${phase} position`}
      resizeMode="cover"
      style={[GRAYSCALE, style]}
      onError={() => setFailedUri(uri)}
    />
  );
}

/** Shown for the exercises the dataset has no photo for, and for custom exercises. */
export function PlaceholderTile({ equipment, showCaption = true }: { equipment: string; showCaption?: boolean }) {
  return (
    <View className="flex-1 items-center justify-center gap-1 bg-surface-low">
      <Dumbbell size={showCaption ? 28 : 18} color={colors.inkSubtle} />
      {showCaption ? (
        <Text numberOfLines={1} className="px-1 font-mono text-[9px] uppercase tracking-wider text-ink-subtle">
          {equipment}
        </Text>
      ) : null}
    </View>
  );
}
