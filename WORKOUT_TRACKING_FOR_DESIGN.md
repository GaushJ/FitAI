# GetFitBro: Workout Tracking & Logging (design spec for Stitch)

**Purpose:** design brief for a new **Workouts** section in GetFitBro, on web and mobile. Use it to generate screens
in Google Stitch (project "Cross-Platform App Design System", `941530630070096593`). Each screen has a
ready-to-paste Stitch prompt.

**Status:** design only. Nothing is built yet, and the backend has no workout endpoints.

**Contents**

1. Goal and the core loop
2. Design rules (must match the current app)
3. Where Workouts lives (navigation)
4. Key concepts
5. Exercise images
6. Web screens (W1 to W7) with Stitch prompts
7. Mobile app screens (M1 to M7) with Stitch prompts
8. States and copy
9. Data the screens need (for the later build)
10. Out of scope for v1
11. Open questions
12. Appendix: full exercise catalog with images (238 exercises)

---

## 1. Goal and the core loop

GetFitBro already makes **food** logging effortless. Workouts get the same promise: **logging a set should take one
or two taps**, mid-workout, with sweaty hands and a phone balanced on a bench.

```
Start workout → Add exercise (search or tap a muscle, see the photo) → Enter weight + reps → ✓ → Next set → Finish
```

Design principles, in priority order:

1. **Fast set entry.** The previous session's numbers are prefilled, so most sets are a single tap on ✓.
2. **Recognise, don't recall.** Every exercise shows a photo. Users know the machine by sight, not always by name
   ("the chest machine with the handles at shoulder height").
3. **One thing per screen.** No dashboards inside the logger: no charts, no tips, no upsell.
4. **Same look as the rest of GetFitBro.** No new colours, fonts, radii or component styles (see §2).
5. **Nothing is lost.** An unfinished workout survives a refresh, app kill or tab switch, and resumes where it was.

---

## 2. Design rules (must match the current app)

The web app is the source of truth, and mobile mirrors it 1:1. Reuse existing components; don't invent new ones.

| Token / pattern | Value |
|---|---|
| Page background | `surface` #fbf9f5 with the dotted backdrop (`bg-dots`) |
| Cards | `card` #ffffff, **square corners**, 1px `line` #e4e2de border. "Primary panel" = 1px `ink` border + hard shadow `4px 4px 0 #1b1c1a` |
| Text | `ink` #1b1c1a, `ink-muted` #5f5e5e, `ink-subtle` #8b8a88 |
| Brand / accent | `primary` #ba090a (red); `primary-soft` #ffdad5 for tinted fills |
| Success | `success` #15803d / `success-soft` #dcfce7 (completed sets, new PR) |
| Fonts | **Oswald** uppercase for headings, buttons and big numbers · **Inter** for body · **JetBrains Mono** uppercase for kickers, labels, badges and numeric units |
| Page header | Mono red kicker `// WORKOUT LOG`, then a huge uppercase Oswald title, a muted description and right-aligned actions; bottom border |
| Section heading | `[ 01 ]` dark index box + uppercase Oswald title + mono subtitle (the existing `SectionHeading`) |
| Buttons | Primary = red fill, white uppercase Oswald, hard dark-red shadow `3px 3px 0 #930003` that "sinks" on press. Others: dark, outline (1px ink), ghost |
| Badges | Small mono uppercase tags (`dark`, `primary`, `muted`, `success`, `warning`) |
| Tabs / filters | `SegmentedTabs` (grey track, active tab = ink fill) |
| Icons | lucide (`Dumbbell`, `Plus`, `Check`, `Timer`, `History`, `Trophy`, `Search`, `X`, `MoreHorizontal`) |
| Modals | Web: centred dialog with header, body and footer. Mobile: bottom sheet with the same parts |

**No new colours.** Muscle groups are **not** colour-coded; use the exercise photo and a mono `muted` badge
(e.g. `CHEST`). Red stays reserved for the main action and the active state.

**Numbers:** Oswald for big stats (`12,450 KG`), JetBrains Mono for inline units and the set table (`60 kg × 8`).
Units are metric (kg, km), as in the rest of the app.

---

## 3. Where Workouts lives (navigation)

### Web sidebar

Add one item, second from the top so it sits next to the other daily action (logging food):

```
// NAVIGATION
  Dashboard
  Workouts            ← new (icon: Dumbbell)
  Brand Preferences
  Progress & Logs
  API Keys
  Settings & Targets
```

When a workout is in progress, the sidebar item shows a small red `LIVE` badge plus the elapsed time, so the user can
navigate away and come back.

### Mobile tab bar

The tab bar already has 5 tabs; 6 is too cramped on a phone. Proposal (needs sign-off, see §11):

```
Dashboard · Workouts · Progress · Brands · Settings
```

On mobile, **API Keys** moves into Settings as a row ("API Keys →"). This becomes one more intentional platform
difference in `mobile/docs/design-tokens.md`.

### Dashboard (both platforms)

Add a slim, single-line **Today's Workout** strip under Today's Macros, and nothing more:

- No workout today: `NO WORKOUT YET` and a **Start workout** outline button
- In progress: `IN PROGRESS · 32:14 · 4 exercises` and a **Resume** primary button
- Done: `PUSH DAY · 58 MIN · 18 SETS` and a ✓ success badge

---

## 4. Key concepts

| Concept | Meaning |
|---|---|
| **Exercise** | One movement from the catalog (Appendix) with a name, primary muscle group, equipment, how it's logged, and two photos (start and end position). |
| **Log type** | How sets are recorded. **Weight × reps** (most). **Reps (+ optional weight)** for bodyweight moves; added weight is optional, e.g. a weighted pull-up. **Assist weight × reps** for the assisted pull-up machine, where more weight makes it easier. **Time (+ optional weight)** for plank and farmer's walk. **Time + distance / level** for cardio. |
| **Set** | One row: weight, reps (or time / distance), ✓ done. Optional set tag: **W** warm-up, **D** drop set, **F** to failure. |
| **Workout** | One session: start time, duration, a list of exercises with their sets, and an optional note. Always logged to **today**, the same rule as meals. |
| **Previous** | What the user did for this exercise last time, set by set. Shown in grey and used to prefill. |
| **Routine** | A saved workout template ("Push Day"): exercises plus a target number of sets. The workout version of a **Saved Meal**. |
| **PR** | Personal record. v1 tracks two: heaviest weight, and best estimated 1-rep max (Epley: `weight × (1 + reps/30)`). |
| **Volume** | Σ weight × reps over completed sets (kg). Shown on summaries. |

---

## 5. Exercise images

Images are what make logging easy, so every exercise appears with a photo **everywhere it is listed**.

**Source:** [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (public domain, Unlicense). Each exercise
has two photos, **0.jpg (start position)** and **1.jpg (end position)**. URL pattern:
`https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/<id>/<0|1>.jpg`. All 452 links in the
Appendix were checked and return HTTP 200.

For production, copy the images into our own storage (Supabase Storage or the web `public/` folder plus the mobile
bundle or CDN). Don't hot-link GitHub.

**Where photos appear and how:**

| Place | Treatment |
|---|---|
| Exercise picker list row | 56×56 thumbnail (web) / 48×48 (mobile), start photo, `object-fit: cover`, square, 1px `line` border |
| Logger exercise card header | 64×64 thumbnail (start photo). Tap it to open Exercise detail |
| Exercise detail | Large photo that **auto-alternates start ↔ end every 1.2 s** (a 2-frame animation showing the movement), with a manual `START / END` segmented toggle |
| Routine & history rows | 40×40 thumbnail |

**12 exercises have no dataset photo** (marked *needs illustration* in the Appendix): Assisted Pull-Up Machine, Seated
Row Machine (chest pad), Back Extension Machine, Lateral Raise Machine, Landmine Press, Pendulum Squat, Bulgarian Split
Squat, Hip Thrust Machine, Glute Kickback Machine, Smith Machine Hip Thrust, Cable Hip Abduction, Air Bike. Until art
exists, show a **placeholder tile**: `surface-low` fill, 1px `line` border, a centred lucide `Dumbbell` icon in
`ink-subtle`, and the equipment as a mono caption. Never leave a blank space.

Stitch can't load these URLs reliably. In prompts, ask for "a square greyscale-ish gym exercise photo thumbnail".
The real photos replace them at build time.

---

## 6. Web screens

Layout: the existing app shell (sidebar left, content right, max width as on the other pages).

### W1. Workouts home (`/workouts`)

**Purpose:** start or resume a workout in one click, and glance at this week.

Top to bottom:

1. **PageHeader**: kicker `// WORKOUT LOG`, title `WORKOUTS`, description "Log your sets in seconds. Pick an
   exercise by photo, tap ✓ and move on.", actions: **Start empty workout** (primary, `Plus` icon).
2. **Resume banner** (only when a workout is in progress): raised card, red `LIVE` badge, "Workout in progress ·
   32:14 · 4 exercises", buttons **Resume** (primary) and **Discard** (ghost).
3. **This week strip**: 3 stat cells in one card: `WORKOUTS 3`, `SETS 52`, `VOLUME 14,820 KG`. Big Oswald numbers,
   mono labels. No chart.
4. **`[ 01 ] ROUTINES`**: grid of routine cards (2 columns ≥ md). Each card shows the name (Oswald), up to 3
   overlapping 40px exercise thumbnails + "+3", the line `6 EXERCISES · 18 SETS`, "Last done 3 days ago", and a **Start**
   button (outline). Kebab menu: Edit, Duplicate, Delete. Header action: **New routine** (ghost).
5. **`[ 02 ] RECENT WORKOUTS`**: a list of the last 10. Each row: date (mono), name, duration, sets, volume, PR badge
   if any (`success`, `Trophy` icon, "2 PR"). Click a row to open W6. "View all in Progress & Logs →" link at the bottom.

**Stitch prompt (W1)**
> Desktop web page for a gym workout tracker, in an existing app with a left sidebar (items: Dashboard, Workouts
> [active], Brand Preferences, Progress & Logs, API Keys, Settings & Targets). Style: brutalist-minimal editorial.
> Cream background #fbf9f5 with a subtle dot grid, white square-cornered cards with 1px #e4e2de borders, near-black
> text #1b1c1a, a single red accent #ba090a. Headings in Oswald uppercase, body in Inter, labels in JetBrains Mono
> uppercase. Page header: small red mono kicker "// WORKOUT LOG", huge uppercase title "WORKOUTS", grey description,
> red primary button "START EMPTY WORKOUT" with a hard dark-red offset shadow. Below: a resume banner card with a
> black border and 4px hard black shadow, a red "LIVE" tag and "Workout in progress · 32:14 · 4 exercises", plus
> Resume and Discard buttons. Then a stats card with three cells: WORKOUTS 3, SETS 52, VOLUME 14,820 KG (big Oswald
> numbers, small mono labels). Section "[ 01 ] ROUTINES" with a dark index box: 2-column grid of routine cards
> (name "PUSH DAY", 3 small square exercise photo thumbnails, "6 EXERCISES · 18 SETS", "Last done 3 days ago",
> outline "START" button). Section "[ 02 ] RECENT WORKOUTS": a clean list of rows with date, name, duration, sets,
> volume and a green "2 PR" trophy tag. Generous whitespace, no charts, no gradients, no rounded corners.

### W2. Active workout / logger (`/workouts/active`)

**Purpose:** the screen users spend 95% of their time in. It must be calm and fast.

**Header bar** (sticky): editable workout name (defaults to "Evening Workout", based on time of day), an elapsed
timer `32:14` in mono, and a **Finish** button (primary). Under the name, a ghost "Add note" link.

**Exercise cards** (one per exercise, stacked, full width, `plain` card):

```
┌────────────────────────────────────────────────────────────────┐
│ [photo] MACHINE CHEST PRESS                    [CHEST] [⋯]     │
│         Machine · Last: 60 kg × 10, 10, 8                      │
├──────┬────────────────┬──────────┬──────────┬─────────────────┤
│ SET  │ PREVIOUS       │ KG       │ REPS     │  ✓              │
│  W   │ 30 × 12        │ [ 30 ]   │ [ 12 ]   │ [✓] (green row) │
│  1   │ 60 × 10        │ [ 60 ]   │ [ 10 ]   │ [✓] (green row) │
│  2   │ 60 × 10        │ [ 60 ]   │ [    ]   │ [ ]             │
│  3   │ 60 × 8         │ [    ]   │ [    ]   │ [ ]             │
├──────┴────────────────┴──────────┴──────────┴─────────────────┤
│ + ADD SET                                                       │
└────────────────────────────────────────────────────────────────┘
```

- **Prefill:** a new set copies the previous session's same set number, so the user only has to press ✓. Prefilled
  values show in `ink-subtle` until edited or confirmed.
- **✓** turns the row `success-soft` with a `success` check and starts the **rest timer**.
- **Set number cell** is tappable and cycles Normal → W (warm-up) → D (drop) → F (failure). Tags are mono badges.
- **Previous** cell is tappable and copies those values into the row.
- **Columns change with the log type**: Reps-only shows `+KG` (optional) and `REPS`; Assisted shows `ASSIST KG` and
  `REPS`; Timed shows `TIME` (mm:ss); Cardio shows `TIME`, `KM`, `LEVEL`.
- **Kebab menu (⋯)**: Replace exercise, Reorder, Add note, Remove exercise.
- **New PR**: when a ✓'d set beats a record, a small green `PR` badge appears on that row. No confetti, no modal.

**Rest timer:** a slim bar pinned to the bottom of the content: `REST 1:28`, a thin red progress line, and
`−15s` / `+15s` / `Skip`. The default is 90 s, editable per exercise from the kebab. It disappears when finished.

**Bottom of the list:** a large dashed-border **+ ADD EXERCISE** button that opens W3.

**Empty state** (new workout): a single centred card: "Add your first exercise", "Pick by muscle or search, every
exercise has a photo.", and a **+ Add exercise** primary button.

**Finish flow:** "Finish" with unchecked sets opens a confirm dialog: "3 sets aren't ticked. Finish anyway? Unticked
sets won't be saved." Actions: **Finish** and **Keep logging**. Then go to W5.

**Stitch prompt (W2)**
> Desktop web workout logger screen in the same brutalist-minimal style (cream #fbf9f5 background, white square
> cards with 1px #e4e2de borders, near-black text, single red accent #ba090a, Oswald uppercase headings, Inter body,
> JetBrains Mono numbers). Sticky top bar: editable title "EVENING WORKOUT", mono timer "32:14", red primary button
> "FINISH". Below, a stack of exercise cards. Each card: a square 64px greyscale gym exercise photo, exercise name
> in Oswald uppercase ("MACHINE CHEST PRESS"), a small grey mono "CHEST" tag, subline "Machine · Last: 60 kg × 10,
> 10, 8", and a kebab menu. Inside: a clean set table with mono column headers SET | PREVIOUS | KG | REPS | ✓.
> Rows: a "W" warm-up row and set 1 are completed (pale green background #dcfce7, green check), set 2 has 60 entered
> and reps empty, set 3 is empty with grey placeholder values. Small "+ ADD SET" text button under each table. Two
> exercise cards shown (second: "LAT PULLDOWN (WIDE GRIP)"). At the bottom, a wide dashed-border "+ ADD EXERCISE"
> button. A slim rest-timer bar fixed to the bottom: "REST 1:28" with a thin red progress line and "−15s +15s SKIP".
> Very clean, lots of whitespace, no charts, no rounded corners, no gradients.

### W3. Exercise picker (modal)

**Purpose:** find the right exercise in under 5 seconds, by **photo**.

- **Header:** "ADD EXERCISE" and a close ✕.
- **Search input** (autofocus) with the placeholder "Search 238 exercises… e.g. chest press, lat pulldown". It matches
  the name, aliases ("pec deck" → Butterfly) and equipment.
- **Muscle chips** (one scrollable row, single-select, `All` default): All · Chest · Back · Shoulders · Biceps · Triceps
  · Forearms · Quads · Hamstrings · Glutes · Calves · Abs · Cardio. The active chip uses an ink fill.
- **Equipment filter** (a second, smaller row of mono toggle tags, multi-select): Machine · Cable · Smith machine ·
  Barbell · Dumbbell · EZ bar · Bodyweight · Other.
- **Results:** first a `RECENT` group (the last 8 exercises the user did), then grouped by muscle, alphabetical.
  Each row: 56px photo · name (semibold) · mono line `MACHINE · LAST 60 KG × 10` (or `NEW` if never done) · a
  checkbox on the right. **Multi-select:** tick several and add them all at once.
- The **(i)** on a row (or a click on its photo) opens W4 in place (a slide-over inside the modal).
- **Footer:** a sticky primary button `ADD 3 EXERCISES` (disabled at 0). A ghost link: "Can't find it? Create custom
  exercise" opens a tiny form: name, muscle group, equipment and log type (no photo; uses the placeholder tile).
- **No results:** "No match for 'pendlum'. Try another word, or create it as a custom exercise."

**Stitch prompt (W3)**
> Centred modal dialog on a dimmed page, brutalist-minimal style: white, square corners, 1px black border, hard
> 4px black offset shadow. Title "ADD EXERCISE" in Oswald uppercase with a close X. A full-width search field
> "Search 238 exercises…". A row of filter chips: ALL, CHEST (active, black fill white text), BACK, SHOULDERS,
> BICEPS, TRICEPS, QUADS, HAMSTRINGS, GLUTES, CALVES, ABS, CARDIO. A second row of small mono toggle tags: MACHINE
> (on), CABLE, SMITH MACHINE, BARBELL, DUMBBELL, BODYWEIGHT. A scrolling list grouped under mono labels "RECENT" and
> "CHEST": each row has a 56px square greyscale gym exercise photo, the exercise name (e.g. "Machine Chest Press",
> "Pec Deck (Butterfly)", "Smith Machine Incline Press", "Cable Crossover (High to Low)"), a grey mono subline
> "MACHINE · LAST 60 KG × 10", and a square checkbox on the right; two rows are ticked. Sticky footer: red primary
> button "ADD 2 EXERCISES" and a small grey link "Can't find it? Create custom exercise". Clean, airy, no rounded
> corners.

### W4. Exercise detail (slide-over inside the picker, or a modal from the logger)

- **Large photo** (4:3) auto-alternating start ↔ end, with a `START | END` segmented toggle under it.
- **Name** (Oswald) and tags: primary muscle (`dark` badge), secondary muscles (`muted`), equipment (`muted`).
- **How to do it:** up to 4 short numbered steps (from the dataset's instructions, trimmed).
- **Your stats** (only if done before): `BEST 70 KG × 6` · `EST. 1RM 84 KG` · `LAST 60 KG × 10, 10, 8 · 3 DAYS AGO`.
- **Footer:** **Add to workout** (primary) or, when opened from the logger, **Close**.

**Stitch prompt (W4)**
> Side panel inside a modal, brutalist-minimal style. Large 4:3 greyscale photo of a person using a chest press
> machine, with a small segmented toggle under it, "START | END" (START active, black fill). Title "MACHINE CHEST
> PRESS" in Oswald uppercase, tags: black "CHEST", grey "TRICEPS", grey "SHOULDERS", grey "MACHINE". Section "HOW TO
> DO IT" with 4 short numbered steps in Inter. Section "YOUR STATS" with three mono stat lines: BEST 70 KG × 6, EST.
> 1RM 84 KG, LAST 60 KG × 10, 10, 8 · 3 DAYS AGO. Red primary button "ADD TO WORKOUT" at the bottom.

### W5. Workout summary (after Finish)

A single raised card, centred:

- Kicker `// WORKOUT COMPLETE`, then the workout name as the title.
- Stats row: `DURATION 58:12` · `SETS 18` · `VOLUME 9,840 KG` (Oswald numbers).
- **PRs** (if any): a green-tinted box listing, e.g., "🏆 Machine Chest Press: 70 kg × 6 (new best weight)".
- Exercise list: a 40px thumbnail, name, and sets compressed into mono (`60×10 · 60×10 · 60×8`).
- Actions: **Done** (primary) · **Save as routine** (outline, only if not started from a routine) · **Update routine**
  (outline, if started from a routine and something changed).

**Stitch prompt (W5)**
> Centred completion card, brutalist-minimal: white card, 1px black border, hard 4px black shadow, on a cream dotted
> background. Red mono kicker "// WORKOUT COMPLETE", huge Oswald uppercase title "PUSH DAY". Three stats in a row
> with big Oswald numbers and mono labels: DURATION 58:12, SETS 18, VOLUME 9,840 KG. A pale green box with a trophy
> icon: "NEW PR · Machine Chest Press: 70 kg × 6". A compact list of exercises, each with a 40px square greyscale
> photo, name, and a mono set summary like "60×10 · 60×10 · 60×8". Buttons: red primary "DONE" and outline "SAVE AS
> ROUTINE".

### W6. Past workout detail (modal)

The same layout as W5, read-only, plus the date. Actions: **Repeat this workout** (primary, starts a new workout with
the same exercises and prefilled numbers), **Edit** (opens the logger on that workout) and **Delete** (ghost, red
text). Deletes have no confirm dialog, like the rest of the web app.

### W7. Routine editor (modal)

The same pattern as the existing Saved Meal Editor: a **Name** field, then a reorderable list of exercises (drag handle ·
40px photo · name · stepper `SETS [−] 3 [+]` · remove ✕), then **+ Add exercise** (opens W3). Footer: **Save
routine** (primary), **Cancel**.

### Progress & Logs page (small additions)

- The existing 90-day heatmap stays food-only; workouts are **not** mixed in (keeps it honest).
- Add a `[ 0X ] WORKOUT HISTORY` section: a paginated list identical to W1's Recent Workouts.
- Add **Exercise progress**: pick an exercise (with its photo) to see a simple list, or the same plain bar style as
  the existing weekly chart, of best set per session. No new chart library.

---

## 7. Mobile app

Same features, copy, section order and components as web. Only phone conventions differ. Design for **one-handed
use at the gym**: big tap targets (≥ 44 pt), the main actions in thumb reach, and the numeric keypad by default.

### M1. Workouts tab (home)

Mirrors W1, in one column:

1. **PageHeader**: `// WORKOUT LOG`, `WORKOUTS`, description.
2. **Start empty workout**: full-width primary button directly under the header (thumb reach).
3. **Resume banner** if a workout is live.
4. **This week**: 3 compact stat cells in a row.
5. **`[ 01 ] ROUTINES`**: a **horizontal swipe carousel** of routine cards (≈ 80% width, so the next card peeks).
   Tap → Start. Long-press → Edit / Duplicate / Delete sheet.
6. **`[ 02 ] RECENT WORKOUTS`**: vertical list; tap → M6.

**Stitch prompt (M1)**
> Mobile app screen (iPhone 15 size) for a gym workout tracker, brutalist-minimal editorial style: cream background
> #fbf9f5 with a faint dot grid, white square-cornered cards with 1px #e4e2de borders, near-black text #1b1c1a,
> single red accent #ba090a, Oswald uppercase headings, Inter body, JetBrains Mono labels. Top: red mono kicker "//
> WORKOUT LOG", huge title "WORKOUTS", short grey description. Full-width red primary button "START EMPTY WORKOUT"
> with a hard dark-red offset shadow. A stats card with three cells: WORKOUTS 3 · SETS 52 · VOLUME 14.8K KG. Section
> "[ 01 ] ROUTINES" with a dark index box: horizontally scrolling cards (the next one peeks in from the right),
> each with the name "PUSH DAY", three small square greyscale exercise photos, "6 EXERCISES · 18 SETS" and an outline
> START button. Section "[ 02 ] RECENT WORKOUTS": list rows with date, name, "58 MIN · 18 SETS" and a green "2 PR"
> tag. Bottom tab bar: DASHBOARD, WORKOUTS (active, red icon), PROGRESS, BRANDS, SETTINGS in small Oswald uppercase.

### M2. Active workout (full-screen stack screen, not a bottom sheet)

The logger is long and scrolls, so it is a **full screen** pushed over the tabs, not a sheet.

- **Top bar:** `⌄` (minimise, back to the tabs while the workout keeps running), workout name, mono timer, and a
  **Finish** primary button.
- **Exercise cards:** like W2, compacted. The 48px photo and name sit on one line; the set table has 4 columns:
  `SET · PREVIOUS · KG · REPS` plus a large **✓ button (44×44)** at the row end.
- **Input:** tapping a KG/REPS cell opens the **numeric keypad** with a small toolbar above it: `−2.5 | +2.5 | Next →`
  for KG (`−1 | +1 | Next →` for reps). **Next** jumps KG → REPS → ✓, so a whole set can be entered without leaving
  the keyboard.
- **Swipe left on a set row → Delete.** Long-press the set number → tag sheet (Warm-up / Drop / Failure).
- **Rest timer:** a floating pill above the home indicator, `REST 1:28 · −15 · +15 · SKIP`, with a haptic tick at
  0 and a local notification if the app is in the background.
- **+ Add exercise:** a full-width dashed button at the end of the list; opens M3.
- **Screen stays awake** while this screen is open.
- **Minimised state:** when the user leaves to another tab, a slim **"Workout in progress · 32:14 ›" bar** sits above
  the tab bar on every tab; tap to return.

**Stitch prompt (M2)**
> Mobile workout logging screen (iPhone 15), brutalist-minimal style: cream #fbf9f5 background, white square cards
> with 1px #e4e2de borders, near-black text, single red accent #ba090a, Oswald uppercase headings, JetBrains Mono
> numbers. Top bar: a chevron-down icon on the left, the title "EVENING WORKOUT" with the mono timer "32:14" under
> it, and a small red "FINISH" button on the right. An exercise card: 48px square greyscale photo of a lat pulldown
> machine, the name "LAT PULLDOWN (WIDE GRIP)" and a grey mono tag "BACK", a kebab icon. A set table with mono headers
> SET | PREVIOUS | KG | REPS and a big square check button per row: rows 1–2 completed (pale green #dcfce7 background,
> green check), row 3 active with "55" entered and the reps field focused (red outline). "+ ADD SET" under it. A
> second card partly visible ("SEATED CABLE ROW"). A numeric keypad at the bottom with a toolbar above it showing
> "−2.5 | +2.5 | NEXT →". A floating black pill above the keypad: "REST 1:28 · −15 · +15 · SKIP". Large tap targets,
> clean, no rounded corners except the pill.

### M3. Exercise picker (bottom sheet, 85% height)

Mirrors W3: search field at top (`BottomSheetTextInput`), horizontally scrolling **muscle chips**, an **equipment**
filter behind a `Filter` icon button (opens a small sheet of toggle tags, so the main view stays uncluttered), the
`RECENT` group first, then rows with a 48px photo, name, mono subline and a checkbox. A sticky footer with
`ADD 2 EXERCISES`. Tap a photo → M4.

**Stitch prompt (M3)**
> Mobile bottom sheet (85% of screen height) over a dimmed workout screen, brutalist-minimal style, white, square top
> edge with a small grab handle. Title "ADD EXERCISE" in Oswald uppercase with a close X. Search field "Search 238
> exercises…" with a filter icon button beside it. A horizontally scrolling chip row: ALL, CHEST, BACK (active, black
> fill), SHOULDERS, BICEPS, TRICEPS, LEGS… A list under a mono label "RECENT", then "BACK": rows with a 48px square
> greyscale gym photo, a name ("Lat Pulldown (Wide Grip)", "Seated Cable Row", "Chest-Supported T-Bar Row", "Machine
> Row (Iso-Lateral)", "Assisted Pull-Up Machine" with a placeholder dumbbell-icon tile), a grey mono subline
> "MACHINE · LAST 55 KG × 10", and a square checkbox. Sticky footer with the red button "ADD 2 EXERCISES".

### M4. Exercise detail (bottom sheet)

The same content as W4, stacked: photo (tap to toggle start/end; it also auto-alternates), name and tags, steps,
your stats, and an **Add to workout** button.

### M5. Workout summary (full screen)

The same content as W5. **Done** is a full-width primary button at the bottom; **Save as routine** is an outline
button above it. A light success haptic on open.

### M6. Past workout detail (bottom sheet)

The same as W6, with **Repeat this workout** as a full-width primary button.

### M7. Routine editor (bottom sheet, scrolling)

The same as W7. Reorder with a long-press drag handle; `SETS [−] 3 [+]` stepper; **Save routine** in the sheet footer.

### Mobile-only behaviours (allowed platform differences)

| Web | Mobile | Why |
|---|---|---|
| Logger is a page | Logger is a full-screen stack screen with a minimise chevron | Phone navigation |
| In-progress `LIVE` badge in the sidebar | "Workout in progress" bar above the tab bar | No sidebar |
| Type into KG/REPS inputs | Numeric keypad + `±2.5 / Next` toolbar | Faster one-handed entry |
| Row hover shows delete | Swipe left to delete a set | Touch convention |
| Rest timer bar | Floating pill + haptic + background notification | Users lock the phone between sets |
| n/a | Keep screen awake while logging | Gym use |
| Equipment filter row visible | Equipment filter behind a `Filter` button | Width |

---

## 8. States and copy

| Situation | What the user sees |
|---|---|
| First visit, no workouts | W1/M1 hide "This week" and "Recent". A single card: **"Your first workout starts here."** "Pick exercises by photo, enter weight and reps, tap ✓." with the button **Start empty workout**. |
| No routines | Routines section shows a dashed card: "Save a workout as a routine to repeat it in one tap." |
| Exercise never done | "Previous" column shows `—`; mono `NEW` badge in the picker |
| Loading | Skeleton rows (grey bars) in the same shape as the content; no spinners in the set table |
| Save fails (offline / server) | Sets are kept locally. Banner: "Couldn't sync. Your sets are saved on this device and will upload when you're back online." `warning` tone |
| Discard workout | Confirm: "Discard this workout? All sets will be lost." **Discard** (danger) / **Keep** |
| Finish with nothing ticked | "Tick at least one set to save this workout." The Finish button stays enabled and shows this message inline |
| Missing photo | Placeholder tile (see §5) |

Tone: short, direct, no exclamation marks, no motivational fluff. Matches existing copy ("Log a meal", "Today's Macros").

---

## 9. Data the screens need (for the later build)

Not a design concern, but it keeps the designs honest about what exists:

- `exercises`: id, name, aliases[], muscle_group, secondary_muscles[], equipment, log_type, image_start, image_end,
  instructions[], is_custom, user_id (custom only). Seeded from the Appendix catalog.
- `workouts`: id, user_id, name, started_at, finished_at, note, routine_id?
- `workout_exercises`: id, workout_id, exercise_id, position, rest_seconds, note
- `workout_sets`: id, workout_exercise_id, position, tag (normal / warmup / drop / failure), weight_kg, reps,
  duration_s, distance_km, level, completed
- `routines` + `routine_exercises` (exercise_id, position, target_sets)
- Derived (not stored): previous sets, PRs, volume, weekly stats.

Web and mobile each get a `features/workouts/` folder with their own `api.ts`, following the existing convention.

---

## 10. Out of scope for v1

Supersets/circuits, plate calculator, body-part heat map, programs/periodisation, social sharing, wearables /
Health Connect / Apple Health, calories burned (not estimated, so we don't show a made-up number), AI workout
suggestions, lb units, back-dating workouts.

---

## 11. Open questions

1. **Mobile tab bar:** OK to move API Keys into Settings on mobile so Workouts gets a tab? Alternative: keep 5 tabs and
   put Workouts behind the Dashboard strip only (weaker).
2. **Pro:** should routines or exercise history be a Pro feature, or is everything free (as now)?
3. **Exercise images in production:** self-host the 452 free-exercise-db photos? Commission line-art for the
   12 missing ones, or for all of them, for a more consistent look?
4. **Food ⇄ workout link:** should a logged workout ever change the day's calorie target? (Recommendation: no, not in v1.)

---

## 12. Appendix: exercise catalog (238 exercises)

Grouped by the muscle-group chips used in the picker, then by equipment (machines first, since that's how most gym
users think). Photos: **Start** = 0.jpg, **End** = 1.jpg from free-exercise-db (public domain). Equipment values are
the picker's filter tags. "Logs as" decides the set-table columns (§4).

Counts: Chest 30 · Back 35 (lats 15, mid back 14, lower back 6) · Shoulders 28 · Traps 9 · Biceps 21 · Triceps 21 ·
Forearms & grip 11 · Quads 25 · Hamstrings 11 · Glutes 8 · Inner & outer thigh 4 · Calves 8 · Abs & core 16 · Cardio 11.

In the picker, "Back" covers lats, mid back and lower back, and "Traps" sits under Shoulders. Inner & outer thigh
is filed under Glutes.

### Chest (30)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Chest_Press/0.jpg" width="88" alt="Machine Chest Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Chest_Press/1.jpg" width="88" alt="Machine Chest Press, end"> | **Machine Chest Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bench_Press/0.jpg" width="88" alt="Seated Machine Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bench_Press/1.jpg" width="88" alt="Seated Machine Bench Press, end"> | **Seated Machine Bench Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Incline_Chest_Press/0.jpg" width="88" alt="Incline Machine Chest Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Incline_Chest_Press/1.jpg" width="88" alt="Incline Machine Chest Press, end"> | **Incline Machine Chest Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Decline_Chest_Press/0.jpg" width="88" alt="Decline Machine Chest Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Decline_Chest_Press/1.jpg" width="88" alt="Decline Machine Chest Press, end"> | **Decline Machine Chest Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Butterfly/0.jpg" width="88" alt="Pec Deck (Butterfly), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Butterfly/1.jpg" width="88" alt="Pec Deck (Butterfly), end"> | **Pec Deck (Butterfly)** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Bench_Press/0.jpg" width="88" alt="Smith Machine Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Bench_Press/1.jpg" width="88" alt="Smith Machine Bench Press, end"> | **Smith Machine Bench Press** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Incline_Bench_Press/0.jpg" width="88" alt="Smith Machine Incline Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Incline_Bench_Press/1.jpg" width="88" alt="Smith Machine Incline Press, end"> | **Smith Machine Incline Press** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Decline_Press/0.jpg" width="88" alt="Smith Machine Decline Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Decline_Press/1.jpg" width="88" alt="Smith Machine Decline Press, end"> | **Smith Machine Decline Press** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crossover/0.jpg" width="88" alt="Cable Crossover (High to Low), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crossover/1.jpg" width="88" alt="Cable Crossover (High to Low), end"> | **Cable Crossover (High to Low)** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Low_Cable_Crossover/0.jpg" width="88" alt="Low Cable Crossover (Low to High), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Low_Cable_Crossover/1.jpg" width="88" alt="Low Cable Crossover (Low to High), end"> | **Low Cable Crossover (Low to High)** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single-Arm_Cable_Crossover/0.jpg" width="88" alt="Single-Arm Cable Crossover, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single-Arm_Cable_Crossover/1.jpg" width="88" alt="Single-Arm Cable Crossover, end"> | **Single-Arm Cable Crossover** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Cable_Chest_Press/0.jpg" width="88" alt="Standing Cable Chest Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Cable_Chest_Press/1.jpg" width="88" alt="Standing Cable Chest Press, end"> | **Standing Cable Chest Press** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Cable_Flye/0.jpg" width="88" alt="Incline Cable Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Cable_Flye/1.jpg" width="88" alt="Incline Cable Fly, end"> | **Incline Cable Fly** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Flat_Bench_Cable_Flyes/0.jpg" width="88" alt="Flat Bench Cable Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Flat_Bench_Cable_Flyes/1.jpg" width="88" alt="Flat Bench Cable Fly, end"> | **Flat Bench Cable Fly** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/0.jpg" width="88" alt="Barbell Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/1.jpg" width="88" alt="Barbell Bench Press, end"> | **Barbell Bench Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Incline_Bench_Press_-_Medium_Grip/0.jpg" width="88" alt="Incline Barbell Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Incline_Bench_Press_-_Medium_Grip/1.jpg" width="88" alt="Incline Barbell Bench Press, end"> | **Incline Barbell Bench Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Barbell_Bench_Press/0.jpg" width="88" alt="Decline Barbell Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Barbell_Bench_Press/1.jpg" width="88" alt="Decline Barbell Bench Press, end"> | **Decline Barbell Bench Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Barbell_Bench_Press/0.jpg" width="88" alt="Wide-Grip Barbell Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Barbell_Bench_Press/1.jpg" width="88" alt="Wide-Grip Barbell Bench Press, end"> | **Wide-Grip Barbell Bench Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bench_Press/0.jpg" width="88" alt="Dumbbell Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bench_Press/1.jpg" width="88" alt="Dumbbell Bench Press, end"> | **Dumbbell Bench Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Press/0.jpg" width="88" alt="Incline Dumbbell Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Press/1.jpg" width="88" alt="Incline Dumbbell Press, end"> | **Incline Dumbbell Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Dumbbell_Bench_Press/0.jpg" width="88" alt="Decline Dumbbell Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Dumbbell_Bench_Press/1.jpg" width="88" alt="Decline Dumbbell Press, end"> | **Decline Dumbbell Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bench_Press_with_Neutral_Grip/0.jpg" width="88" alt="Neutral-Grip Dumbbell Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bench_Press_with_Neutral_Grip/1.jpg" width="88" alt="Neutral-Grip Dumbbell Press, end"> | **Neutral-Grip Dumbbell Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Flyes/0.jpg" width="88" alt="Dumbbell Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Flyes/1.jpg" width="88" alt="Dumbbell Fly, end"> | **Dumbbell Fly** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Flyes/0.jpg" width="88" alt="Incline Dumbbell Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Flyes/1.jpg" width="88" alt="Incline Dumbbell Fly, end"> | **Incline Dumbbell Fly** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Dumbbell_Flyes/0.jpg" width="88" alt="Decline Dumbbell Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Dumbbell_Flyes/1.jpg" width="88" alt="Decline Dumbbell Fly, end"> | **Decline Dumbbell Fly** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Straight-Arm_Dumbbell_Pullover/0.jpg" width="88" alt="Dumbbell Pullover, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Straight-Arm_Dumbbell_Pullover/1.jpg" width="88" alt="Dumbbell Pullover, end"> | **Dumbbell Pullover** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Svend_Press/0.jpg" width="88" alt="Plate Squeeze Press (Svend Press), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Svend_Press/1.jpg" width="88" alt="Plate Squeeze Press (Svend Press), end"> | **Plate Squeeze Press (Svend Press)** | Plate | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dips_-_Chest_Version/0.jpg" width="88" alt="Chest Dip, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dips_-_Chest_Version/1.jpg" width="88" alt="Chest Dip, end"> | **Chest Dip** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pushups/0.jpg" width="88" alt="Push-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pushups/1.jpg" width="88" alt="Push-Up, end"> | **Push-Up** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push-Ups_With_Feet_Elevated/0.jpg" width="88" alt="Feet-Elevated Push-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push-Ups_With_Feet_Elevated/1.jpg" width="88" alt="Feet-Elevated Push-Up, end"> | **Feet-Elevated Push-Up** | Bodyweight | Reps (+ optional weight) |

### Back: Lats (15)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/0.jpg" width="88" alt="Lat Pulldown (Wide Grip), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/1.jpg" width="88" alt="Lat Pulldown (Wide Grip), end"> | **Lat Pulldown (Wide Grip)** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Front_Lat_Pulldown/0.jpg" width="88" alt="Close-Grip Lat Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Front_Lat_Pulldown/1.jpg" width="88" alt="Close-Grip Lat Pulldown, end"> | **Close-Grip Lat Pulldown** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Underhand_Cable_Pulldowns/0.jpg" width="88" alt="Reverse-Grip Lat Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Underhand_Cable_Pulldowns/1.jpg" width="88" alt="Reverse-Grip Lat Pulldown, end"> | **Reverse-Grip Lat Pulldown** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/V-Bar_Pulldown/0.jpg" width="88" alt="V-Bar Lat Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/V-Bar_Pulldown/1.jpg" width="88" alt="V-Bar Lat Pulldown, end"> | **V-Bar Lat Pulldown** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One_Arm_Lat_Pulldown/0.jpg" width="88" alt="Single-Arm Lat Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One_Arm_Lat_Pulldown/1.jpg" width="88" alt="Single-Arm Lat Pulldown, end"> | **Single-Arm Lat Pulldown** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Pulldown_Behind_The_Neck/0.jpg" width="88" alt="Behind-the-Neck Lat Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Pulldown_Behind_The_Neck/1.jpg" width="88" alt="Behind-the-Neck Lat Pulldown, end"> | **Behind-the-Neck Lat Pulldown** | Machine | Weight × reps |
| *needs illustration* |  | **Assisted Pull-Up Machine** | Machine | Assist weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Straight-Arm_Pulldown/0.jpg" width="88" alt="Straight-Arm Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Straight-Arm_Pulldown/1.jpg" width="88" alt="Straight-Arm Pulldown, end"> | **Straight-Arm Pulldown** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rope_Straight-Arm_Pulldown/0.jpg" width="88" alt="Rope Straight-Arm Pulldown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rope_Straight-Arm_Pulldown/1.jpg" width="88" alt="Rope Straight-Arm Pulldown, end"> | **Rope Straight-Arm Pulldown** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Kneeling_High_Pulley_Row/0.jpg" width="88" alt="Kneeling High-Pulley Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Kneeling_High_Pulley_Row/1.jpg" width="88" alt="Kneeling High-Pulley Row, end"> | **Kneeling High-Pulley Row** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent-Arm_Barbell_Pullover/0.jpg" width="88" alt="Barbell Pullover, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent-Arm_Barbell_Pullover/1.jpg" width="88" alt="Barbell Pullover, end"> | **Barbell Pullover** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pullups/0.jpg" width="88" alt="Pull-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pullups/1.jpg" width="88" alt="Pull-Up, end"> | **Pull-Up** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chin-Up/0.jpg" width="88" alt="Chin-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Chin-Up/1.jpg" width="88" alt="Chin-Up, end"> | **Chin-Up** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Weighted_Pull_Ups/0.jpg" width="88" alt="Weighted Pull-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Weighted_Pull_Ups/1.jpg" width="88" alt="Weighted Pull-Up, end"> | **Weighted Pull-Up** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Band_Assisted_Pull-Up/0.jpg" width="88" alt="Band-Assisted Pull-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Band_Assisted_Pull-Up/1.jpg" width="88" alt="Band-Assisted Pull-Up, end"> | **Band-Assisted Pull-Up** | Band | Reps (+ optional weight) |

### Back: Mid back (14)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Rows/0.jpg" width="88" alt="Seated Cable Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Rows/1.jpg" width="88" alt="Seated Cable Row, end"> | **Seated Cable Row** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_One-arm_Cable_Pulley_Rows/0.jpg" width="88" alt="Single-Arm Seated Cable Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_One-arm_Cable_Pulley_Rows/1.jpg" width="88" alt="Single-Arm Seated Cable Row, end"> | **Single-Arm Seated Cable Row** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Iso_Row/0.jpg" width="88" alt="Machine Row (Iso-Lateral), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Iso_Row/1.jpg" width="88" alt="Machine Row (Iso-Lateral), end"> | **Machine Row (Iso-Lateral)** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_High_Row/0.jpg" width="88" alt="High Row Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_High_Row/1.jpg" width="88" alt="High Row Machine, end"> | **High Row Machine** | Machine | Weight × reps |
| *needs illustration* |  | **Seated Row Machine (Chest Pad)** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_T-Bar_Row/0.jpg" width="88" alt="Chest-Supported T-Bar Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_T-Bar_Row/1.jpg" width="88" alt="Chest-Supported T-Bar Row, end"> | **Chest-Supported T-Bar Row** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/T-Bar_Row_with_Handle/0.jpg" width="88" alt="T-Bar Row (Landmine), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/T-Bar_Row_with_Handle/1.jpg" width="88" alt="T-Bar Row (Landmine), end"> | **T-Bar Row (Landmine)** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Bent_Over_Row/0.jpg" width="88" alt="Smith Machine Bent-Over Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Bent_Over_Row/1.jpg" width="88" alt="Smith Machine Bent-Over Row, end"> | **Smith Machine Bent-Over Row** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent_Over_Barbell_Row/0.jpg" width="88" alt="Barbell Bent-Over Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent_Over_Barbell_Row/1.jpg" width="88" alt="Barbell Bent-Over Row, end"> | **Barbell Bent-Over Row** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Grip_Bent-Over_Rows/0.jpg" width="88" alt="Reverse-Grip Barbell Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Grip_Bent-Over_Rows/1.jpg" width="88" alt="Reverse-Grip Barbell Row, end"> | **Reverse-Grip Barbell Row** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Dumbbell_Row/0.jpg" width="88" alt="One-Arm Dumbbell Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Dumbbell_Row/1.jpg" width="88" alt="One-Arm Dumbbell Row, end"> | **One-Arm Dumbbell Row** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent_Over_Two-Dumbbell_Row/0.jpg" width="88" alt="Bent-Over Dumbbell Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bent_Over_Two-Dumbbell_Row/1.jpg" width="88" alt="Bent-Over Dumbbell Row, end"> | **Bent-Over Dumbbell Row** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Incline_Row/0.jpg" width="88" alt="Chest-Supported Dumbbell Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Incline_Row/1.jpg" width="88" alt="Chest-Supported Dumbbell Row, end"> | **Chest-Supported Dumbbell Row** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Inverted_Row_with_Straps/0.jpg" width="88" alt="Inverted Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Inverted_Row_with_Straps/1.jpg" width="88" alt="Inverted Row, end"> | **Inverted Row** | Bodyweight | Reps (+ optional weight) |

### Back: Lower back (6)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hyperextensions_Back_Extensions/0.jpg" width="88" alt="Back Extension (Hyperextension Bench), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hyperextensions_Back_Extensions/1.jpg" width="88" alt="Back Extension (Hyperextension Bench), end"> | **Back Extension (Hyperextension Bench)** | Bench | Reps (+ optional weight) |
| *needs illustration* |  | **Back Extension Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Hyperextension/0.jpg" width="88" alt="Reverse Hyperextension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Hyperextension/1.jpg" width="88" alt="Reverse Hyperextension, end"> | **Reverse Hyperextension** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Deadlift/0.jpg" width="88" alt="Barbell Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Deadlift/1.jpg" width="88" alt="Barbell Deadlift, end"> | **Barbell Deadlift** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rack_Pulls/0.jpg" width="88" alt="Rack Pull, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rack_Pulls/1.jpg" width="88" alt="Rack Pull, end"> | **Rack Pull** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Trap_Bar_Deadlift/0.jpg" width="88" alt="Trap-Bar Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Trap_Bar_Deadlift/1.jpg" width="88" alt="Trap-Bar Deadlift, end"> | **Trap-Bar Deadlift** | Trap bar | Weight × reps |

### Shoulders (28)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Shoulder_Military_Press/0.jpg" width="88" alt="Machine Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Shoulder_Military_Press/1.jpg" width="88" alt="Machine Shoulder Press, end"> | **Machine Shoulder Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Shoulder_Press/0.jpg" width="88" alt="Plate-Loaded Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Shoulder_Press/1.jpg" width="88" alt="Plate-Loaded Shoulder Press, end"> | **Plate-Loaded Shoulder Press** | Machine | Weight × reps |
| *needs illustration* |  | **Lateral Raise Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Machine_Flyes/0.jpg" width="88" alt="Reverse Pec Deck (Rear Delt), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Machine_Flyes/1.jpg" width="88" alt="Reverse Pec Deck (Rear Delt), end"> | **Reverse Pec Deck (Rear Delt)** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Overhead_Shoulder_Press/0.jpg" width="88" alt="Smith Machine Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Overhead_Shoulder_Press/1.jpg" width="88" alt="Smith Machine Shoulder Press, end"> | **Smith Machine Shoulder Press** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Shoulder_Press/0.jpg" width="88" alt="Seated Cable Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Shoulder_Press/1.jpg" width="88" alt="Seated Cable Shoulder Press, end"> | **Seated Cable Shoulder Press** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Low-Pulley_Deltoid_Raise/0.jpg" width="88" alt="Single-Arm Cable Lateral Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Low-Pulley_Deltoid_Raise/1.jpg" width="88" alt="Single-Arm Cable Lateral Raise, end"> | **Single-Arm Cable Lateral Raise** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Seated_Lateral_Raise/0.jpg" width="88" alt="Seated Cable Lateral Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Seated_Lateral_Raise/1.jpg" width="88" alt="Seated Cable Lateral Raise, end"> | **Seated Cable Lateral Raise** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Cable_Raise/0.jpg" width="88" alt="Cable Front Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Cable_Raise/1.jpg" width="88" alt="Cable Front Raise, end"> | **Cable Front Raise** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Rear_Delt_Fly/0.jpg" width="88" alt="Cable Rear-Delt Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Rear_Delt_Fly/1.jpg" width="88" alt="Cable Rear-Delt Fly, end"> | **Cable Rear-Delt Fly** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Face_Pull/0.jpg" width="88" alt="Face Pull, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Face_Pull/1.jpg" width="88" alt="Face Pull, end"> | **Face Pull** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/External_Rotation_with_Cable/0.jpg" width="88" alt="Cable External Rotation, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/External_Rotation_with_Cable/1.jpg" width="88" alt="Cable External Rotation, end"> | **Cable External Rotation** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Internal_Rotation/0.jpg" width="88" alt="Cable Internal Rotation, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Internal_Rotation/1.jpg" width="88" alt="Cable Internal Rotation, end"> | **Cable Internal Rotation** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Military_Press/0.jpg" width="88" alt="Standing Barbell Overhead Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Military_Press/1.jpg" width="88" alt="Standing Barbell Overhead Press, end"> | **Standing Barbell Overhead Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Barbell_Military_Press/0.jpg" width="88" alt="Seated Barbell Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Barbell_Military_Press/1.jpg" width="88" alt="Seated Barbell Shoulder Press, end"> | **Seated Barbell Shoulder Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push_Press/0.jpg" width="88" alt="Push Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push_Press/1.jpg" width="88" alt="Push Press, end"> | **Push Press** | Barbell | Weight × reps |
| *needs illustration* |  | **Landmine Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Press/0.jpg" width="88" alt="Seated Dumbbell Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Press/1.jpg" width="88" alt="Seated Dumbbell Shoulder Press, end"> | **Seated Dumbbell Shoulder Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Press/0.jpg" width="88" alt="Standing Dumbbell Shoulder Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Press/1.jpg" width="88" alt="Standing Dumbbell Shoulder Press, end"> | **Standing Dumbbell Shoulder Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Arnold_Dumbbell_Press/0.jpg" width="88" alt="Arnold Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Arnold_Dumbbell_Press/1.jpg" width="88" alt="Arnold Press, end"> | **Arnold Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Lateral_Raise/0.jpg" width="88" alt="Dumbbell Lateral Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Lateral_Raise/1.jpg" width="88" alt="Dumbbell Lateral Raise, end"> | **Dumbbell Lateral Raise** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Side_Lateral_Raise/0.jpg" width="88" alt="Seated Dumbbell Lateral Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Side_Lateral_Raise/1.jpg" width="88" alt="Seated Dumbbell Lateral Raise, end"> | **Seated Dumbbell Lateral Raise** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Dumbbell_Raise/0.jpg" width="88" alt="Dumbbell Front Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Dumbbell_Raise/1.jpg" width="88" alt="Dumbbell Front Raise, end"> | **Dumbbell Front Raise** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Bent-Over_Rear_Delt_Raise/0.jpg" width="88" alt="Seated Bent-Over Rear-Delt Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Bent-Over_Rear_Delt_Raise/1.jpg" width="88" alt="Seated Bent-Over Rear-Delt Raise, end"> | **Seated Bent-Over Rear-Delt Raise** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Flyes/0.jpg" width="88" alt="Reverse Dumbbell Fly, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Flyes/1.jpg" width="88" alt="Reverse Dumbbell Fly, end"> | **Reverse Dumbbell Fly** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/External_Rotation/0.jpg" width="88" alt="Dumbbell External Rotation, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/External_Rotation/1.jpg" width="88" alt="Dumbbell External Rotation, end"> | **Dumbbell External Rotation** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Plate_Raise/0.jpg" width="88" alt="Plate Front Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Plate_Raise/1.jpg" width="88" alt="Plate Front Raise, end"> | **Plate Front Raise** | Plate | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Handstand_Push-Ups/0.jpg" width="88" alt="Pike / Handstand Push-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Handstand_Push-Ups/1.jpg" width="88" alt="Pike / Handstand Push-Up, end"> | **Pike / Handstand Push-Up** | Bodyweight | Reps (+ optional weight) |

### Traps (9)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Shrug/0.jpg" width="88" alt="Barbell Shrug, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Shrug/1.jpg" width="88" alt="Barbell Shrug, end"> | **Barbell Shrug** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Shrug/0.jpg" width="88" alt="Dumbbell Shrug, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Shrug/1.jpg" width="88" alt="Dumbbell Shrug, end"> | **Dumbbell Shrug** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Behind_the_Back_Shrug/0.jpg" width="88" alt="Smith Machine Shrug, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Behind_the_Back_Shrug/1.jpg" width="88" alt="Smith Machine Shrug, end"> | **Smith Machine Shrug** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Shrug/0.jpg" width="88" alt="Machine Shrug, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leverage_Shrug/1.jpg" width="88" alt="Machine Shrug, end"> | **Machine Shrug** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Shrugs/0.jpg" width="88" alt="Cable Shrug, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Shrugs/1.jpg" width="88" alt="Cable Shrug, end"> | **Cable Shrug** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Upright_Barbell_Row/0.jpg" width="88" alt="Barbell Upright Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Upright_Barbell_Row/1.jpg" width="88" alt="Barbell Upright Row, end"> | **Barbell Upright Row** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Upright_Row/0.jpg" width="88" alt="Smith Machine Upright Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Upright_Row/1.jpg" width="88" alt="Smith Machine Upright Row, end"> | **Smith Machine Upright Row** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Upright_Cable_Row/0.jpg" width="88" alt="Cable Upright Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Upright_Cable_Row/1.jpg" width="88" alt="Cable Upright Row, end"> | **Cable Upright Row** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Upright_Row/0.jpg" width="88" alt="Dumbbell Upright Row, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Upright_Row/1.jpg" width="88" alt="Dumbbell Upright Row, end"> | **Dumbbell Upright Row** | Dumbbell | Weight × reps |

### Biceps (21)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bicep_Curl/0.jpg" width="88" alt="Machine Biceps Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Bicep_Curl/1.jpg" width="88" alt="Machine Biceps Curl, end"> | **Machine Biceps Curl** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Preacher_Curls/0.jpg" width="88" alt="Machine Preacher Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Preacher_Curls/1.jpg" width="88" alt="Machine Preacher Curl, end"> | **Machine Preacher Curl** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Biceps_Cable_Curl/0.jpg" width="88" alt="Cable Curl (Straight Bar), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Biceps_Cable_Curl/1.jpg" width="88" alt="Cable Curl (Straight Bar), end"> | **Cable Curl (Straight Bar)** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_One-Arm_Cable_Curl/0.jpg" width="88" alt="Single-Arm Cable Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_One-Arm_Cable_Curl/1.jpg" width="88" alt="Single-Arm Cable Curl, end"> | **Single-Arm Cable Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hammer_Curls_-_Rope_Attachment/0.jpg" width="88" alt="Rope Hammer Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hammer_Curls_-_Rope_Attachment/1.jpg" width="88" alt="Rope Hammer Curl, end"> | **Rope Hammer Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Preacher_Curl/0.jpg" width="88" alt="Cable Preacher Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Preacher_Curl/1.jpg" width="88" alt="Cable Preacher Curl, end"> | **Cable Preacher Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/High_Cable_Curls/0.jpg" width="88" alt="High Cable Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/High_Cable_Curls/1.jpg" width="88" alt="High Cable Curl, end"> | **High Cable Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Overhead_Cable_Curl/0.jpg" width="88" alt="Overhead Cable Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Overhead_Cable_Curl/1.jpg" width="88" alt="Overhead Cable Curl, end"> | **Overhead Cable Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Curl/0.jpg" width="88" alt="Barbell Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Curl/1.jpg" width="88" alt="Barbell Curl, end"> | **Barbell Curl** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Preacher_Curl/0.jpg" width="88" alt="Preacher Curl (Bar), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Preacher_Curl/1.jpg" width="88" alt="Preacher Curl (Bar), end"> | **Preacher Curl (Bar)** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Drag_Curl/0.jpg" width="88" alt="Drag Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Drag_Curl/1.jpg" width="88" alt="Drag Curl, end"> | **Drag Curl** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/EZ-Bar_Curl/0.jpg" width="88" alt="EZ-Bar Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/EZ-Bar_Curl/1.jpg" width="88" alt="EZ-Bar Curl, end"> | **EZ-Bar Curl** | EZ bar | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Spider_Curl/0.jpg" width="88" alt="Spider Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Spider_Curl/1.jpg" width="88" alt="Spider Curl, end"> | **Spider Curl** | EZ bar | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bicep_Curl/0.jpg" width="88" alt="Dumbbell Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Bicep_Curl/1.jpg" width="88" alt="Dumbbell Curl, end"> | **Dumbbell Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Alternate_Bicep_Curl/0.jpg" width="88" alt="Alternating Dumbbell Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Alternate_Bicep_Curl/1.jpg" width="88" alt="Alternating Dumbbell Curl, end"> | **Alternating Dumbbell Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hammer_Curls/0.jpg" width="88" alt="Hammer Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hammer_Curls/1.jpg" width="88" alt="Hammer Curl, end"> | **Hammer Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cross_Body_Hammer_Curl/0.jpg" width="88" alt="Cross-Body Hammer Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cross_Body_Hammer_Curl/1.jpg" width="88" alt="Cross-Body Hammer Curl, end"> | **Cross-Body Hammer Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Curl/0.jpg" width="88" alt="Incline Dumbbell Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Incline_Dumbbell_Curl/1.jpg" width="88" alt="Incline Dumbbell Curl, end"> | **Incline Dumbbell Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Concentration_Curls/0.jpg" width="88" alt="Concentration Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Concentration_Curls/1.jpg" width="88" alt="Concentration Curl, end"> | **Concentration Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One_Arm_Dumbbell_Preacher_Curl/0.jpg" width="88" alt="One-Arm Dumbbell Preacher Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One_Arm_Dumbbell_Preacher_Curl/1.jpg" width="88" alt="One-Arm Dumbbell Preacher Curl, end"> | **One-Arm Dumbbell Preacher Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Zottman_Curl/0.jpg" width="88" alt="Zottman Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Zottman_Curl/1.jpg" width="88" alt="Zottman Curl, end"> | **Zottman Curl** | Dumbbell | Weight × reps |

### Triceps (21)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown/0.jpg" width="88" alt="Triceps Pushdown (Straight Bar), start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown/1.jpg" width="88" alt="Triceps Pushdown (Straight Bar), end"> | **Triceps Pushdown (Straight Bar)** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown_-_Rope_Attachment/0.jpg" width="88" alt="Rope Pushdown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown_-_Rope_Attachment/1.jpg" width="88" alt="Rope Pushdown, end"> | **Rope Pushdown** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown_-_V-Bar_Attachment/0.jpg" width="88" alt="V-Bar Pushdown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown_-_V-Bar_Attachment/1.jpg" width="88" alt="V-Bar Pushdown, end"> | **V-Bar Pushdown** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Grip_Triceps_Pushdown/0.jpg" width="88" alt="Reverse-Grip Pushdown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Grip_Triceps_Pushdown/1.jpg" width="88" alt="Reverse-Grip Pushdown, end"> | **Reverse-Grip Pushdown** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_One_Arm_Tricep_Extension/0.jpg" width="88" alt="Single-Arm Cable Pushdown, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_One_Arm_Tricep_Extension/1.jpg" width="88" alt="Single-Arm Cable Pushdown, end"> | **Single-Arm Cable Pushdown** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Overhead_Extension_with_Rope/0.jpg" width="88" alt="Overhead Rope Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Overhead_Extension_with_Rope/1.jpg" width="88" alt="Overhead Rope Extension, end"> | **Overhead Rope Extension** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Triceps_Extension/0.jpg" width="88" alt="Machine Triceps Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Machine_Triceps_Extension/1.jpg" width="88" alt="Machine Triceps Extension, end"> | **Machine Triceps Extension** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dip_Machine/0.jpg" width="88" alt="Seated Dip Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dip_Machine/1.jpg" width="88" alt="Seated Dip Machine, end"> | **Seated Dip Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Close-Grip_Bench_Press/0.jpg" width="88" alt="Smith Machine Close-Grip Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Close-Grip_Bench_Press/1.jpg" width="88" alt="Smith Machine Close-Grip Bench Press, end"> | **Smith Machine Close-Grip Bench Press** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Barbell_Bench_Press/0.jpg" width="88" alt="Close-Grip Bench Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Close-Grip_Barbell_Bench_Press/1.jpg" width="88" alt="Close-Grip Bench Press, end"> | **Close-Grip Bench Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/JM_Press/0.jpg" width="88" alt="JM Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/JM_Press/1.jpg" width="88" alt="JM Press, end"> | **JM Press** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Overhead_Barbell_Triceps_Extension/0.jpg" width="88" alt="Overhead Barbell Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Overhead_Barbell_Triceps_Extension/1.jpg" width="88" alt="Overhead Barbell Extension, end"> | **Overhead Barbell Extension** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/EZ-Bar_Skullcrusher/0.jpg" width="88" alt="EZ-Bar Skull Crusher, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/EZ-Bar_Skullcrusher/1.jpg" width="88" alt="EZ-Bar Skull Crusher, end"> | **EZ-Bar Skull Crusher** | EZ bar | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Triceps_Press/0.jpg" width="88" alt="Seated Dumbbell Overhead Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Triceps_Press/1.jpg" width="88" alt="Seated Dumbbell Overhead Extension, end"> | **Seated Dumbbell Overhead Extension** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_One-Arm_Dumbbell_Triceps_Extension/0.jpg" width="88" alt="Single-Arm Dumbbell Overhead Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_One-Arm_Dumbbell_Triceps_Extension/1.jpg" width="88" alt="Single-Arm Dumbbell Overhead Extension, end"> | **Single-Arm Dumbbell Overhead Extension** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Dumbbell_Tricep_Extension/0.jpg" width="88" alt="Lying Dumbbell Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Dumbbell_Tricep_Extension/1.jpg" width="88" alt="Lying Dumbbell Extension, end"> | **Lying Dumbbell Extension** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Tricep_Dumbbell_Kickback/0.jpg" width="88" alt="Dumbbell Kickback, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Tricep_Dumbbell_Kickback/1.jpg" width="88" alt="Dumbbell Kickback, end"> | **Dumbbell Kickback** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Tate_Press/0.jpg" width="88" alt="Tate Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Tate_Press/1.jpg" width="88" alt="Tate Press, end"> | **Tate Press** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dips_-_Triceps_Version/0.jpg" width="88" alt="Triceps Dip, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dips_-_Triceps_Version/1.jpg" width="88" alt="Triceps Dip, end"> | **Triceps Dip** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bench_Dips/0.jpg" width="88" alt="Bench Dip, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bench_Dips/1.jpg" width="88" alt="Bench Dip, end"> | **Bench Dip** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push-Ups_-_Close_Triceps_Position/0.jpg" width="88" alt="Close-Grip (Diamond) Push-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push-Ups_-_Close_Triceps_Position/1.jpg" width="88" alt="Close-Grip (Diamond) Push-Up, end"> | **Close-Grip (Diamond) Push-Up** | Bodyweight | Reps (+ optional weight) |

### Forearms & Grip (11)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Up_Barbell_Wrist_Curl_Over_A_Bench/0.jpg" width="88" alt="Barbell Wrist Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Up_Barbell_Wrist_Curl_Over_A_Bench/1.jpg" width="88" alt="Barbell Wrist Curl, end"> | **Barbell Wrist Curl** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Down_Wrist_Curl_Over_A_Bench/0.jpg" width="88" alt="Barbell Reverse Wrist Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Palms-Down_Wrist_Curl_Over_A_Bench/1.jpg" width="88" alt="Barbell Reverse Wrist Curl, end"> | **Barbell Reverse Wrist Curl** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl/0.jpg" width="88" alt="Behind-the-Back Wrist Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Palms-Up_Barbell_Behind_The_Back_Wrist_Curl/1.jpg" width="88" alt="Behind-the-Back Wrist Curl, end"> | **Behind-the-Back Wrist Curl** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Barbell_Curl/0.jpg" width="88" alt="Reverse Barbell Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Barbell_Curl/1.jpg" width="88" alt="Reverse Barbell Curl, end"> | **Reverse Barbell Curl** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Palms-Up_Wrist_Curl/0.jpg" width="88" alt="Dumbbell Wrist Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Palms-Up_Wrist_Curl/1.jpg" width="88" alt="Dumbbell Wrist Curl, end"> | **Dumbbell Wrist Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Palms-Down_Wrist_Curl/0.jpg" width="88" alt="Dumbbell Reverse Wrist Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Dumbbell_Palms-Down_Wrist_Curl/1.jpg" width="88" alt="Dumbbell Reverse Wrist Curl, end"> | **Dumbbell Reverse Wrist Curl** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Wrist_Curl/0.jpg" width="88" alt="Cable Wrist Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Wrist_Curl/1.jpg" width="88" alt="Cable Wrist Curl, end"> | **Cable Wrist Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Cable_Curl/0.jpg" width="88" alt="Reverse Cable Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Cable_Curl/1.jpg" width="88" alt="Reverse Cable Curl, end"> | **Reverse Cable Curl** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wrist_Roller/0.jpg" width="88" alt="Wrist Roller, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wrist_Roller/1.jpg" width="88" alt="Wrist Roller, end"> | **Wrist Roller** | Other | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plate_Pinch/0.jpg" width="88" alt="Plate Pinch, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plate_Pinch/1.jpg" width="88" alt="Plate Pinch, end"> | **Plate Pinch** | Plate | Time (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Farmers_Walk/0.jpg" width="88" alt="Farmer's Walk, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Farmers_Walk/1.jpg" width="88" alt="Farmer's Walk, end"> | **Farmer's Walk** | Dumbbell | Time (+ optional weight) |

### Quads (25)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Press/0.jpg" width="88" alt="Leg Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Press/1.jpg" width="88" alt="Leg Press, end"> | **Leg Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Narrow_Stance_Leg_Press/0.jpg" width="88" alt="Narrow-Stance Leg Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Narrow_Stance_Leg_Press/1.jpg" width="88" alt="Narrow-Stance Leg Press, end"> | **Narrow-Stance Leg Press** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hack_Squat/0.jpg" width="88" alt="Hack Squat Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hack_Squat/1.jpg" width="88" alt="Hack Squat Machine, end"> | **Hack Squat Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Machine_Squat/0.jpg" width="88" alt="V-Squat / Lying Machine Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Machine_Squat/1.jpg" width="88" alt="V-Squat / Lying Machine Squat, end"> | **V-Squat / Lying Machine Squat** | Machine | Weight × reps |
| *needs illustration* |  | **Pendulum Squat** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Extensions/0.jpg" width="88" alt="Leg Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Extensions/1.jpg" width="88" alt="Leg Extension, end"> | **Leg Extension** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single-Leg_Leg_Extension/0.jpg" width="88" alt="Single-Leg Leg Extension, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single-Leg_Leg_Extension/1.jpg" width="88" alt="Single-Leg Leg Extension, end"> | **Single-Leg Leg Extension** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Squat/0.jpg" width="88" alt="Smith Machine Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Squat/1.jpg" width="88" alt="Smith Machine Squat, end"> | **Smith Machine Squat** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Single-Leg_Split_Squat/0.jpg" width="88" alt="Smith Machine Split Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Single-Leg_Split_Squat/1.jpg" width="88" alt="Smith Machine Split Squat, end"> | **Smith Machine Split Squat** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Squat/0.jpg" width="88" alt="Barbell Back Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Squat/1.jpg" width="88" alt="Barbell Back Squat, end"> | **Barbell Back Squat** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Barbell_Squat/0.jpg" width="88" alt="Front Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Front_Barbell_Squat/1.jpg" width="88" alt="Front Squat, end"> | **Front Squat** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Box_Squat/0.jpg" width="88" alt="Box Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Box_Squat/1.jpg" width="88" alt="Box Squat, end"> | **Box Squat** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Lunge/0.jpg" width="88" alt="Barbell Lunge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Lunge/1.jpg" width="88" alt="Barbell Lunge, end"> | **Barbell Lunge** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Walking_Lunge/0.jpg" width="88" alt="Barbell Walking Lunge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Walking_Lunge/1.jpg" width="88" alt="Barbell Walking Lunge, end"> | **Barbell Walking Lunge** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Step_Ups/0.jpg" width="88" alt="Barbell Step-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Step_Ups/1.jpg" width="88" alt="Barbell Step-Up, end"> | **Barbell Step-Up** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Goblet_Squat/0.jpg" width="88" alt="Goblet Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Goblet_Squat/1.jpg" width="88" alt="Goblet Squat, end"> | **Goblet Squat** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Squat/0.jpg" width="88" alt="Dumbbell Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Squat/1.jpg" width="88" alt="Dumbbell Squat, end"> | **Dumbbell Squat** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Lunges/0.jpg" width="88" alt="Dumbbell Lunge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Lunges/1.jpg" width="88" alt="Dumbbell Lunge, end"> | **Dumbbell Lunge** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Rear_Lunge/0.jpg" width="88" alt="Dumbbell Reverse Lunge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Rear_Lunge/1.jpg" width="88" alt="Dumbbell Reverse Lunge, end"> | **Dumbbell Reverse Lunge** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Split_Squat_with_Dumbbells/0.jpg" width="88" alt="Dumbbell Split Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Split_Squat_with_Dumbbells/1.jpg" width="88" alt="Dumbbell Split Squat, end"> | **Dumbbell Split Squat** | Dumbbell | Weight × reps |
| *needs illustration* |  | **Bulgarian Split Squat** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Step_Ups/0.jpg" width="88" alt="Dumbbell Step-Up, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Step_Ups/1.jpg" width="88" alt="Dumbbell Step-Up, end"> | **Dumbbell Step-Up** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Weighted_Sissy_Squat/0.jpg" width="88" alt="Sissy Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Weighted_Sissy_Squat/1.jpg" width="88" alt="Sissy Squat, end"> | **Sissy Squat** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bodyweight_Squat/0.jpg" width="88" alt="Bodyweight Squat, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bodyweight_Squat/1.jpg" width="88" alt="Bodyweight Squat, end"> | **Bodyweight Squat** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bodyweight_Walking_Lunge/0.jpg" width="88" alt="Walking Lunge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bodyweight_Walking_Lunge/1.jpg" width="88" alt="Walking Lunge, end"> | **Walking Lunge** | Bodyweight | Reps (+ optional weight) |

### Hamstrings (11)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Leg_Curls/0.jpg" width="88" alt="Lying Leg Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Lying_Leg_Curls/1.jpg" width="88" alt="Lying Leg Curl, end"> | **Lying Leg Curl** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Leg_Curl/0.jpg" width="88" alt="Seated Leg Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Leg_Curl/1.jpg" width="88" alt="Seated Leg Curl, end"> | **Seated Leg Curl** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Leg_Curl/0.jpg" width="88" alt="Standing Leg Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Leg_Curl/1.jpg" width="88" alt="Standing Leg Curl, end"> | **Standing Leg Curl** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Glute_Ham_Raise/0.jpg" width="88" alt="Glute-Ham Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Glute_Ham_Raise/1.jpg" width="88" alt="Glute-Ham Raise, end"> | **Glute-Ham Raise** | Machine | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Stiff-Legged_Deadlift/0.jpg" width="88" alt="Smith Machine Romanian Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Stiff-Legged_Deadlift/1.jpg" width="88" alt="Smith Machine Romanian Deadlift, end"> | **Smith Machine Romanian Deadlift** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Romanian_Deadlift/0.jpg" width="88" alt="Romanian Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Romanian_Deadlift/1.jpg" width="88" alt="Romanian Deadlift, end"> | **Romanian Deadlift** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stiff-Legged_Barbell_Deadlift/0.jpg" width="88" alt="Stiff-Leg Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stiff-Legged_Barbell_Deadlift/1.jpg" width="88" alt="Stiff-Leg Deadlift, end"> | **Stiff-Leg Deadlift** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Sumo_Deadlift/0.jpg" width="88" alt="Sumo Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Sumo_Deadlift/1.jpg" width="88" alt="Sumo Deadlift, end"> | **Sumo Deadlift** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Good_Morning/0.jpg" width="88" alt="Good Morning, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Good_Morning/1.jpg" width="88" alt="Good Morning, end"> | **Good Morning** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stiff-Legged_Dumbbell_Deadlift/0.jpg" width="88" alt="Dumbbell Romanian Deadlift, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stiff-Legged_Dumbbell_Deadlift/1.jpg" width="88" alt="Dumbbell Romanian Deadlift, end"> | **Dumbbell Romanian Deadlift** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Natural_Glute_Ham_Raise/0.jpg" width="88" alt="Nordic Curl, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Natural_Glute_Ham_Raise/1.jpg" width="88" alt="Nordic Curl, end"> | **Nordic Curl** | Bodyweight | Reps (+ optional weight) |

### Glutes (8)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| *needs illustration* |  | **Hip Thrust Machine** | Machine | Weight × reps |
| *needs illustration* |  | **Glute Kickback Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Hip_Thrust/0.jpg" width="88" alt="Barbell Hip Thrust, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Hip_Thrust/1.jpg" width="88" alt="Barbell Hip Thrust, end"> | **Barbell Hip Thrust** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Glute_Bridge/0.jpg" width="88" alt="Barbell Glute Bridge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Glute_Bridge/1.jpg" width="88" alt="Barbell Glute Bridge, end"> | **Barbell Glute Bridge** | Barbell | Weight × reps |
| *needs illustration* |  | **Smith Machine Hip Thrust** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Legged_Cable_Kickback/0.jpg" width="88" alt="Cable Kickback, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Legged_Cable_Kickback/1.jpg" width="88" alt="Cable Kickback, end"> | **Cable Kickback** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pull_Through/0.jpg" width="88" alt="Cable Pull-Through, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pull_Through/1.jpg" width="88" alt="Cable Pull-Through, end"> | **Cable Pull-Through** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single_Leg_Glute_Bridge/0.jpg" width="88" alt="Single-Leg Glute Bridge, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Single_Leg_Glute_Bridge/1.jpg" width="88" alt="Single-Leg Glute Bridge, end"> | **Single-Leg Glute Bridge** | Bodyweight | Reps (+ optional weight) |

### Inner & outer thigh (4)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Abductor/0.jpg" width="88" alt="Hip Abduction Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Abductor/1.jpg" width="88" alt="Hip Abduction Machine, end"> | **Hip Abduction Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Adductor/0.jpg" width="88" alt="Hip Adduction Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Thigh_Adductor/1.jpg" width="88" alt="Hip Adduction Machine, end"> | **Hip Adduction Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hip_Adduction/0.jpg" width="88" alt="Cable Hip Adduction, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Hip_Adduction/1.jpg" width="88" alt="Cable Hip Adduction, end"> | **Cable Hip Adduction** | Cable | Weight × reps |
| *needs illustration* |  | **Cable Hip Abduction** | Cable | Weight × reps |

### Calves (8)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Calf_Raises/0.jpg" width="88" alt="Standing Calf Raise Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Calf_Raises/1.jpg" width="88" alt="Standing Calf Raise Machine, end"> | **Standing Calf Raise Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Calf_Raise/0.jpg" width="88" alt="Seated Calf Raise Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Calf_Raise/1.jpg" width="88" alt="Seated Calf Raise Machine, end"> | **Seated Calf Raise Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Press_On_The_Leg_Press_Machine/0.jpg" width="88" alt="Leg Press Calf Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Press_On_The_Leg_Press_Machine/1.jpg" width="88" alt="Leg Press Calf Raise, end"> | **Leg Press Calf Raise** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Press/0.jpg" width="88" alt="Calf Press Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Calf_Press/1.jpg" width="88" alt="Calf Press Machine, end"> | **Calf Press Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Calf_Raise/0.jpg" width="88" alt="Smith Machine Calf Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Calf_Raise/1.jpg" width="88" alt="Smith Machine Calf Raise, end"> | **Smith Machine Calf Raise** | Smith machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Barbell_Calf_Raise/0.jpg" width="88" alt="Barbell Calf Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Barbell_Calf_Raise/1.jpg" width="88" alt="Barbell Calf Raise, end"> | **Barbell Calf Raise** | Barbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Calf_Raise/0.jpg" width="88" alt="Dumbbell Calf Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Dumbbell_Calf_Raise/1.jpg" width="88" alt="Dumbbell Calf Raise, end"> | **Dumbbell Calf Raise** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Donkey_Calf_Raises/0.jpg" width="88" alt="Donkey Calf Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Donkey_Calf_Raises/1.jpg" width="88" alt="Donkey Calf Raise, end"> | **Donkey Calf Raise** | Bodyweight | Reps (+ optional weight) |

### Abs & core (16)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Crunch_Machine/0.jpg" width="88" alt="Ab Crunch Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Crunch_Machine/1.jpg" width="88" alt="Ab Crunch Machine, end"> | **Ab Crunch Machine** | Machine | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crunch/0.jpg" width="88" alt="Cable Crunch, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crunch/1.jpg" width="88" alt="Cable Crunch, end"> | **Cable Crunch** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Cable_Wood_Chop/0.jpg" width="88" alt="Cable Woodchop, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Standing_Cable_Wood_Chop/1.jpg" width="88" alt="Cable Woodchop, end"> | **Cable Woodchop** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pallof_Press/0.jpg" width="88" alt="Pallof Press, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pallof_Press/1.jpg" width="88" alt="Pallof Press, end"> | **Pallof Press** | Cable | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Side_Bend/0.jpg" width="88" alt="Dumbbell Side Bend, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Side_Bend/1.jpg" width="88" alt="Dumbbell Side Bend, end"> | **Dumbbell Side Bend** | Dumbbell | Weight × reps |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hanging_Leg_Raise/0.jpg" width="88" alt="Hanging Leg Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Hanging_Leg_Raise/1.jpg" width="88" alt="Hanging Leg Raise, end"> | **Hanging Leg Raise** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Knee_Hip_Raise_On_Parallel_Bars/0.jpg" width="88" alt="Captain's Chair Knee Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Knee_Hip_Raise_On_Parallel_Bars/1.jpg" width="88" alt="Captain's Chair Knee Raise, end"> | **Captain's Chair Knee Raise** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Flat_Bench_Lying_Leg_Raise/0.jpg" width="88" alt="Lying Leg Raise, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Flat_Bench_Lying_Leg_Raise/1.jpg" width="88" alt="Lying Leg Raise, end"> | **Lying Leg Raise** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Crunch/0.jpg" width="88" alt="Decline Crunch, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Decline_Crunch/1.jpg" width="88" alt="Decline Crunch, end"> | **Decline Crunch** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Crunches/0.jpg" width="88" alt="Crunch, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Crunches/1.jpg" width="88" alt="Crunch, end"> | **Crunch** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Crunch/0.jpg" width="88" alt="Reverse Crunch, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Crunch/1.jpg" width="88" alt="Reverse Crunch, end"> | **Reverse Crunch** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Russian_Twist/0.jpg" width="88" alt="Russian Twist, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Russian_Twist/1.jpg" width="88" alt="Russian Twist, end"> | **Russian Twist** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Roller/0.jpg" width="88" alt="Ab Wheel Rollout, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Roller/1.jpg" width="88" alt="Ab Wheel Rollout, end"> | **Ab Wheel Rollout** | Other | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dead_Bug/0.jpg" width="88" alt="Dead Bug, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dead_Bug/1.jpg" width="88" alt="Dead Bug, end"> | **Dead Bug** | Bodyweight | Reps (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/0.jpg" width="88" alt="Plank, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/1.jpg" width="88" alt="Plank, end"> | **Plank** | Bodyweight | Time (+ optional weight) |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Bridge/0.jpg" width="88" alt="Side Plank, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Side_Bridge/1.jpg" width="88" alt="Side Plank, end"> | **Side Plank** | Bodyweight | Time (+ optional weight) |

### Cardio (11)

| Start | End | Exercise | Equipment | Logs as |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Running_Treadmill/0.jpg" width="88" alt="Treadmill Run, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Running_Treadmill/1.jpg" width="88" alt="Treadmill Run, end"> | **Treadmill Run** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Walking_Treadmill/0.jpg" width="88" alt="Treadmill Incline Walk, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Walking_Treadmill/1.jpg" width="88" alt="Treadmill Incline Walk, end"> | **Treadmill Incline Walk** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bicycling_Stationary/0.jpg" width="88" alt="Stationary Bike, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Bicycling_Stationary/1.jpg" width="88" alt="Stationary Bike, end"> | **Stationary Bike** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Recumbent_Bike/0.jpg" width="88" alt="Recumbent Bike, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Recumbent_Bike/1.jpg" width="88" alt="Recumbent Bike, end"> | **Recumbent Bike** | Cardio machine | Time + distance / level |
| *needs illustration* |  | **Air Bike** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Elliptical_Trainer/0.jpg" width="88" alt="Elliptical, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Elliptical_Trainer/1.jpg" width="88" alt="Elliptical, end"> | **Elliptical** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rowing_Stationary/0.jpg" width="88" alt="Rowing Machine, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rowing_Stationary/1.jpg" width="88" alt="Rowing Machine, end"> | **Rowing Machine** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stairmaster/0.jpg" width="88" alt="Stair Climber, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Stairmaster/1.jpg" width="88" alt="Stair Climber, end"> | **Stair Climber** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Step_Mill/0.jpg" width="88" alt="Step Mill, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Step_Mill/1.jpg" width="88" alt="Step Mill, end"> | **Step Mill** | Cardio machine | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rope_Jumping/0.jpg" width="88" alt="Jump Rope, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Rope_Jumping/1.jpg" width="88" alt="Jump Rope, end"> | **Jump Rope** | Other | Time + distance / level |
| <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Battling_Ropes/0.jpg" width="88" alt="Battle Ropes, start"> | <img src="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Battling_Ropes/1.jpg" width="88" alt="Battle Ropes, end"> | **Battle Ropes** | Other | Time (+ optional weight) |

