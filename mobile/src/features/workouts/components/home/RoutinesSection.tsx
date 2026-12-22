import { ScrollView, View, useWindowDimensions } from "react-native";
import { Plus } from "lucide-react-native";
import { Alert, Button, EmptyState, SectionHeading } from "@/components/ui";
import type { ExerciseCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { RoutineCard } from "@/features/workouts/components/home/RoutineCard";
import { lastDoneAt } from "@/features/workouts/domain/history";
import type { CompletedWorkout, Routine } from "@/features/workouts/domain/types";

/** Cards are ~80% of the screen so the next one peeks in from the right. */
const CARD_WIDTH_RATIO = 0.8;
const GAP = 12;

interface RoutinesSectionProps {
  routines: Routine[];
  error: string | null;
  catalog: ExerciseCatalog;
  history: CompletedWorkout[];
  startDisabled: boolean;
  onNew: () => void;
  onStart: (routine: Routine) => void;
  onEdit: (routine: Routine) => void;
  onDuplicate: (routine: Routine) => void;
  onDelete: (routine: Routine) => void;
}

/** `[ 01 ] ROUTINES`: a horizontal carousel of routine cards (web shows a grid). */
export function RoutinesSection({ routines, error, catalog, history, startDisabled, onNew, ...handlers }: RoutinesSectionProps) {
  const { width } = useWindowDimensions();
  const cardWidth = Math.round(width * CARD_WIDTH_RATIO);

  return (
    <View className="gap-4">
      <SectionHeading
        index="01"
        subtitle="Saved workouts you can repeat in one tap"
        className="border-b border-line pb-3"
        action={
          <Button variant="ghost" size="sm" icon={Plus} onPress={onNew}>
            New routine
          </Button>
        }
      >
        Routines
      </SectionHeading>
      {error ? <Alert tone="error">{error}</Alert> : null}
      {routines.length === 0 ? (
        <EmptyState size="sm">Build one with New routine (e.g. Push, Pull, Legs), or save a finished workout as a routine.</EmptyState>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          snapToInterval={cardWidth + GAP}
          decelerationRate="fast"
          className="-mx-4"
          contentContainerStyle={{ paddingHorizontal: 16, gap: GAP }}
        >
          {routines.map((routine) => (
            <RoutineCard
              key={routine.id}
              routine={routine}
              catalog={catalog}
              width={cardWidth}
              lastDoneAt={lastDoneAt(history, routine.id)}
              startDisabled={startDisabled}
              onStart={() => handlers.onStart(routine)}
              onEdit={() => handlers.onEdit(routine)}
              onDuplicate={() => handlers.onDuplicate(routine)}
              onDelete={() => handlers.onDelete(routine)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}
