import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { createCatalog } from "@/features/workouts/catalog/exerciseCatalog";
import { RoutineEditorSheet } from "@/features/workouts/components/routines/RoutineEditorSheet";
import type { Routine } from "@/features/workouts/domain/types";
import { pushDay } from "@/features/workouts/testing/fakeSources";

const catalog = createCatalog([]);

async function renderEditor(routine: Routine | null) {
  const onSave = jest.fn(async () => undefined);
  const onClose = jest.fn();
  await render(<RoutineEditorSheet routine={routine} catalog={catalog} history={[]} onSave={onSave} onCreateCustom={jest.fn()} onClose={onClose} />);
  return { onSave, onClose };
}

describe("Routine editor (M7)", () => {
  it("edits an existing routine's name and sets, keeping its id", async () => {
    const { onSave, onClose } = await renderEditor(pushDay);
    expect(screen.getByText("Edit routine")).toBeTruthy();
    expect(screen.getByText("02 items")).toBeTruthy();

    await act(async () => {
      await fireEvent.changeText(screen.getByLabelText("Routine name"), "Push Day A");
    });
    await act(async () => {
      await fireEvent.press(screen.getAllByLabelText("More sets")[0]);
    });
    await act(async () => {
      await fireEvent.press(screen.getByLabelText("Remove Dumbbell Lateral Raise"));
    });
    await act(async () => {
      await fireEvent.press(screen.getByText("Save routine"));
    });

    expect(onSave).toHaveBeenCalledWith({
      ...pushDay,
      name: "Push Day A",
      exercises: [{ exerciseId: "machine-chest-press", targetSets: 4 }],
    });
    expect(onClose).toHaveBeenCalled();
  });

  it("builds a new routine from the picker", async () => {
    const { onSave } = await renderEditor(null);
    await act(async () => {
      await fireEvent.changeText(screen.getByLabelText("Routine name"), "Legs");
    });
    await act(async () => {
      await fireEvent.press(screen.getByText("Add exercise"));
    });
    await act(async () => {
      await fireEvent.changeText(screen.getByLabelText("Search exercises"), "leg press");
    });
    await act(async () => {
      await fireEvent.press(screen.getAllByRole("checkbox")[0]);
    });
    await act(async () => {
      await fireEvent.press(screen.getByText("Add 1 exercise"));
    });
    expect(screen.getByText("01 items")).toBeTruthy();

    await act(async () => {
      await fireEvent.press(screen.getByText("Save routine"));
    });
    const saved = (onSave.mock.calls[0] as unknown as [Routine])[0];
    expect(saved.name).toBe("Legs");
    expect(saved.exercises).toHaveLength(1);
    expect(saved.exercises[0].targetSets).toBe(3);
  });

  it("won't save without a name or exercises", async () => {
    const { onSave } = await renderEditor(null);
    await act(async () => {
      await fireEvent.press(screen.getByText("Save routine"));
    });
    expect(screen.getByText("Give the routine a name.")).toBeTruthy();
    await act(async () => {
      await fireEvent.changeText(screen.getByLabelText("Routine name"), "Pull");
    });
    await act(async () => {
      await fireEvent.press(screen.getByText("Save routine"));
    });
    expect(screen.getByText("Add at least one exercise.")).toBeTruthy();
    expect(onSave).not.toHaveBeenCalled();
  });
});
