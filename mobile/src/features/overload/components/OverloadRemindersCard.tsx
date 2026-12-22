import { Pressable, Text, View } from "react-native";
import { Bell, Minus, Plus, TrendingUp } from "lucide-react-native";
import { Alert, Button, Card, IconButton, SectionHeading } from "@/components/ui";
import { colors } from "@/theme/colors";
import {
  WEEKDAY_LETTERS,
  WEEKDAY_NAMES,
  WEEKDAYS,
  WEIGHT_STEPS_KG,
  formatTimeOfDay,
  type OverloadMode,
} from "@/features/overload/domain/settings";
import { useReminderSettings } from "@/features/overload/useReminderSettings";

const MODES: { id: OverloadMode; title: string; body: (stepKg: number) => string }[] = [
  { id: "weight", title: "Add weight", body: (step) => `+${step} kg on every working set, same sets and reps as last time.` },
  { id: "sets", title: "Add a set", body: () => "One more set on each exercise, at last time’s weight and reps." },
];

function Label({ children }: { children: string }) {
  return <Text className="font-mono text-xs uppercase tracking-widest text-ink-muted">{children}</Text>;
}

/** Settings › Progressive overload: workout-day reminders with the volume to beat. */
export function OverloadRemindersCard() {
  const form = useReminderSettings();
  const { settings } = form;
  const time = formatTimeOfDay(settings.minutes);
  const scheduledCount = form.routines.filter((r) => (settings.schedule[r.id] ?? []).length > 0).length;

  return (
    <Card tone="raised" padding="none">
      <View className="gap-2 border-b border-line p-5">
        <SectionHeading icon={TrendingUp} subtitle="Reminders">
          Progressive overload
        </SectionHeading>
        <Text className="font-sans text-sm text-ink-muted">
          On a routine&apos;s day, get one reminder with last time&apos;s volume and the target to beat.
        </Text>
      </View>

      <View className="flex-row items-center justify-between gap-3 border-b border-line px-5 py-4">
        <View className="flex-1">
          <Text className="font-sans-semibold text-base text-ink">Workout-day reminders</Text>
          <Text className="mt-0.5 font-sans text-xs text-ink-muted">{settings.enabled ? `On · ${time} on routine days` : "Off"}</Text>
        </View>
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel="Workout-day reminders"
          accessibilityState={{ checked: settings.enabled }}
          onPress={() => void form.setEnabled(!settings.enabled)}
          hitSlop={8}
          className={`h-[30px] w-[52px] flex-row border border-ink p-0.5 ${settings.enabled ? "justify-end bg-primary" : "justify-start bg-surface-container"}`}
        >
          <View className="h-6 w-6 border border-ink bg-card" />
        </Pressable>
      </View>

      <View className={`gap-5 p-5 ${settings.enabled ? "" : "opacity-40"}`} pointerEvents={settings.enabled ? "auto" : "none"}>
        <View className="gap-2">
          <Label>How to progress</Label>
          {MODES.map((mode) => {
            const selected = settings.mode === mode.id;
            return (
              <Pressable
                key={mode.id}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => form.setMode(mode.id)}
                className={`flex-row gap-3 p-3 ${selected ? "border-2 border-primary bg-primary-soft/40" : "border border-line-strong bg-card"}`}
              >
                <View className="mt-0.5 h-[18px] w-[18px] items-center justify-center rounded-full border border-ink">
                  {selected ? <View className="h-2.5 w-2.5 rounded-full bg-primary" /> : null}
                </View>
                <View className="flex-1 gap-0.5">
                  <Text className="font-display-semibold text-base uppercase text-ink">{mode.title}</Text>
                  <Text className="font-sans text-sm text-ink-muted">{mode.body(settings.stepKg)}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        {settings.mode === "weight" ? (
          <View className="gap-2">
            <Label>Weight step</Label>
            <View className="flex-row gap-2">
              {WEIGHT_STEPS_KG.map((step) => {
                const selected = settings.stepKg === step;
                return (
                  <Pressable
                    key={step}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => form.setStepKg(step)}
                    className={`h-11 flex-1 items-center justify-center border border-ink ${selected ? "bg-ink" : "bg-card"}`}
                  >
                    <Text className={`font-mono-bold text-sm ${selected ? "text-white" : "text-ink"}`}>{step} kg</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        ) : null}

        <View className="flex-row items-center justify-between gap-3">
          <View className="flex-1">
            <Label>Remind me at</Label>
            <Text className="mt-0.5 font-sans text-xs text-ink-muted">On each routine&apos;s days</Text>
          </View>
          <View className="flex-row items-center border border-line-strong">
            <IconButton label="15 minutes earlier" icon={Minus} onPress={() => form.shiftTime(-1)} />
            <Text className="w-[72px] text-center font-mono-bold text-base text-ink">{time}</Text>
            <IconButton label="15 minutes later" icon={Plus} onPress={() => form.shiftTime(1)} />
          </View>
        </View>

        <View className="gap-2">
          <View className="flex-row items-baseline justify-between">
            <Label>Routine days</Label>
            {form.routines.length > 0 ? (
              <Text className="font-mono text-xs uppercase text-ink">
                {scheduledCount} of {form.routines.length} scheduled
              </Text>
            ) : null}
          </View>
          {form.error ? <Alert tone="error">{form.error}</Alert> : null}
          {!form.loading && form.routines.length === 0 && !form.error ? (
            <Text className="border-t border-ink py-3 font-sans text-sm text-ink-muted">
              No routines yet. Create one on the Workouts tab (e.g. Push, Pull, Legs), then pick its days here.
            </Text>
          ) : (
            <View className="border-t border-ink">
              {form.routines.map((routine) => {
                const days = settings.schedule[routine.id] ?? [];
                return (
                  <View key={routine.id} className="gap-2 border-b border-line py-3">
                    <View className="flex-row items-baseline justify-between gap-2">
                      <Text className="flex-1 font-display-semibold text-base uppercase text-ink" numberOfLines={1}>
                        {routine.name}
                      </Text>
                      <Text className="font-mono text-xs uppercase text-ink-muted">
                        {days.length > 0 ? days.map((d) => WEEKDAY_NAMES[d]).join(" · ") : "No days"}
                      </Text>
                    </View>
                    <View className="flex-row gap-1">
                      {WEEKDAYS.map((day) => {
                        const on = days.includes(day);
                        return (
                          <Pressable
                            key={day}
                            accessibilityRole="button"
                            accessibilityLabel={`${routine.name} on ${WEEKDAY_NAMES[day]}`}
                            accessibilityState={{ selected: on }}
                            onPress={() => form.toggleDay(routine.id, day)}
                            className={`h-11 flex-1 items-center justify-center border ${on ? "border-ink bg-ink" : "border-line-strong bg-card"}`}
                          >
                            <Text className={`font-mono-bold text-xs ${on ? "text-white" : "text-ink-muted"}`}>{WEEKDAY_LETTERS[day]}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        <Button variant="outline" size="lg" icon={Bell} iconColor={colors.ink} loading={form.sending} disabled={!form.canSendTest} onPress={() => void form.sendTest()}>
          Send a test reminder now
        </Button>
      </View>

      {form.notice ? (
        <View className="px-5 pb-5">
          <Alert tone={form.notice.tone} onDismiss={form.dismissNotice}>
            {form.notice.text}
          </Alert>
        </View>
      ) : null}
    </Card>
  );
}
