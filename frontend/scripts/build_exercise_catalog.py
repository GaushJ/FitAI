"""Build frontend/src/features/workouts/catalog/exercises.json from the design doc appendix.

Usage (from frontend/):
  curl -L -o /tmp/exercises.json https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/dist/exercises.json
  python scripts/build_exercise_catalog.py ../WORKOUT_TRACKING_FOR_DESIGN.md /tmp/exercises.json src/features/workouts/catalog/exercises.json
"""
import json
import re
import sys

SECTION_TO_GROUP = {
    "Chest": ("chest", "Chest"),
    "Back: Lats": ("back", "Lats"),
    "Back: Mid back": ("back", "Mid back"),
    "Back: Lower back": ("back", "Lower back"),
    "Shoulders": ("shoulders", "Shoulders"),
    "Traps": ("shoulders", "Traps"),
    "Biceps": ("biceps", "Biceps"),
    "Triceps": ("triceps", "Triceps"),
    "Forearms & Grip": ("forearms", "Forearms"),
    "Quads": ("quads", "Quads"),
    "Hamstrings": ("hamstrings", "Hamstrings"),
    "Glutes": ("glutes", "Glutes"),
    "Inner & outer thigh": ("glutes", "Inner/outer thigh"),
    "Calves": ("calves", "Calves"),
    "Abs & core": ("abs", "Abs"),
    "Cardio": ("cardio", "Cardio"),
}

LOG_TYPES = {
    "Weight × reps": "weight_reps",
    "Reps (+ optional weight)": "reps",
    "Assist weight × reps": "assisted",
    "Time (+ optional weight)": "time",
    "Time + distance / level": "cardio",
}

# Raw equipment → the picker's filter tag.
EQUIPMENT_FILTER = {
    "Machine": "machine",
    "Cardio machine": "machine",
    "Cable": "cable",
    "Smith machine": "smith",
    "Barbell": "barbell",
    "Dumbbell": "dumbbell",
    "EZ bar": "ez_bar",
    "Bodyweight": "bodyweight",
}

IMAGE_RE = re.compile(r"free-exercise-db/main/exercises/([^/]+)/0\.jpg")
NAME_RE = re.compile(r"\*\*(.+?)\*\*")
SKIP_STEP = re.compile(r"^(repeat|perform|this will be your starting position\.?$)", re.I)
MAX_STEPS = 4


def slugify(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def first_sentence(text):
    text = text.strip()
    match = re.match(r"(.+?[.!?])(\s|$)", text)
    return match.group(1) if match else text


def trim_steps(steps):
    kept = [first_sentence(s) for s in steps if s.strip() and not SKIP_STEP.match(s.strip())]
    return kept[:MAX_STEPS]


def title_muscle(m):
    return m.replace("_", " ").title()


def main(design_path, dataset_path, out_path):
    dataset = {e["id"]: e for e in json.load(open(dataset_path, encoding="utf-8"))}
    lines = open(design_path, encoding="utf-8").read().split("\n")
    start = next(i for i, l in enumerate(lines) if l.startswith("## 12."))

    section = None
    exercises, seen = [], set()
    for line in lines[start:]:
        heading = re.match(r"^### (.+?) \(\d+\)$", line)
        if heading:
            section = heading.group(1)
            continue
        if not line.startswith("| ") or section is None:
            continue
        cells = [c.strip() for c in line.strip().strip("|").split("|")]
        name_match = NAME_RE.search(cells[2]) if len(cells) >= 5 else None
        if not name_match:
            continue

        name = name_match.group(1)
        group, primary = SECTION_TO_GROUP[section]
        equipment, log_as = cells[3], cells[4]
        image = IMAGE_RE.search(cells[0])
        source = dataset.get(image.group(1)) if image else None

        exercise_id = slugify(name)
        assert exercise_id not in seen, f"duplicate id {exercise_id}"
        seen.add(exercise_id)

        aliases = []
        if source and source["name"].lower() != name.lower():
            aliases.append(source["name"])
        primary_set = {primary.lower()}
        secondary = []
        if source:
            for m in source.get("secondaryMuscles", []):
                label = title_muscle(m)
                if label.lower() not in primary_set and label not in secondary:
                    secondary.append(label)

        exercises.append({
            "id": exercise_id,
            "name": name,
            "muscleGroup": group,
            "primaryMuscle": primary,
            "secondaryMuscles": secondary[:3],
            "equipment": equipment,
            "equipmentFilter": EQUIPMENT_FILTER.get(equipment, "other"),
            "logType": LOG_TYPES[log_as],
            "imageId": image.group(1) if image else None,
            "aliases": aliases,
            "instructions": trim_steps(source["instructions"]) if source else [],
        })

    with open(out_path, "w", encoding="utf-8", newline="\n") as out:
        # One exercise per line: compact, yet diffs stay readable.
        out.write("[\n" + ",\n".join(json.dumps(e, ensure_ascii=False) for e in exercises) + "\n]\n")
    print(f"wrote {len(exercises)} exercises; "
          f"{sum(1 for e in exercises if not e['imageId'])} without photos; "
          f"{sum(1 for e in exercises if e['imageId'] and not e['instructions'])} photo but no steps")


if __name__ == "__main__":
    main(*sys.argv[1:4])
