# Flow playbook: every exercise picture with the fewest generations

Base images (approved 2026-12-13): `front-approved.webp`, `back-approved.webp` in `Exercise flow playbook/`, with their prompts in `mannequin-prompts.md` (grey mannequin, transparent background).
Colours: primary `#F5B830` (solid amber), secondary `#FADC98` (= amber mixed 50 % with white; checked: 245->250, 184->220, 48->152).

## Why not one image per exercise
The app has 68 exercises, each needing 2 muscle pictures + 2 movement pictures = ~270 images done naively.
Muscle pictures only depend on WHICH muscles are lit, not on the exercise. The app tags every exercise with
muscle ids (`KNOWN_EXERCISE_ATTRS` in index.html). Only 14 muscle regions are needed, each rendered in two tones (28 shots); the app stacks them. Role (primary/secondary) is chosen per exercise, not per shot.

| Job | Naive | This plan |
|---|---|---|
| Muscle pictures | ~136 | **28** region shots (14 primary amber + 14 secondary tint) |
| Movement pictures | ~136 | **~68** two-pose sheets (Start | End on one canvas), fewer with shared lifts |

## Status (2026-12-22)
- One muscle shot so far: `Exercise flow playbook/front-chest1.webp` (chest, amber). Not yet checked against the base image.
- The app does not load any of these pictures yet (step 4 below).

## PART 1: Muscle region shots (28 generations: 14 primary + 14 secondary)

Always attach the approved grey image for that view as the reference. One muscle region per generation, amber only.
Generate 2 variations each, keep the one where nothing else changed.

Template (the wording that already worked for glutes + hamstrings):
```text
Colour only the {MUSCLES} solid amber (#F5B830). Keep each muscle's fibre lines and shading. Tendons stay grey. Change nothing else: same body, pose, size, position, greys and lighting. Keep the fully transparent background: no backdrop, floor, ground shadow, text, labels or arrows.
```

| # | File | Reference | {MUSCLES} |
|---|---|---|---|
| F1 | `front-chest.webp` | front | pectoralis major (both sides) |
| F2 | `front-shoulders.webp` | front | deltoids (front and side heads, both shoulders) |
| F3 | `front-biceps.webp` | front | biceps brachii (both arms) |
| F4 | `front-forearms.webp` | front | forearm muscles (both arms) |
| F5 | `front-core.webp` | front | rectus abdominis and obliques |
| F6 | `front-hip-flexors.webp` | front | hip flexors: sartorius, tensor fasciae latae and the upper rectus femoris at the front of the hip |
| F7 | `front-quads.webp` | front | quadriceps (all four heads, both thighs) |
| F8 | `front-adductors.webp` | front | inner-thigh adductors (both legs) |
| B1 | `back-back.webp` | back | trapezius, latissimus dorsi and lower-back erectors (not the rear shoulders) |
| B2 | `back-shoulders.webp` | back | rear deltoids (both shoulders) |
| B3 | `back-triceps.webp` | back | triceps brachii (both arms) |
| B4 | `back-glutes.webp` | back | glutes (both sides) |
| B5 | `back-hamstrings.webp` | back | hamstrings (both legs) |
| B6 | `back-calves.webp` | back | calves: gastrocnemius and soleus (both legs) |

Notes
- The app maps tibialis to `calves`, so no shin shot is needed.
- `hip-flexors` is mostly deep muscle; the prompt above lights the visible parts. Check F6 looks right.
- Shoulders exist in both views: the app uses front for presses, rear for rear-delt work.
- Secondary tint is rendered in Flow (decided): after the 14 amber shots, rerun the SAME 14 rows with the tint prompt below and save as `*-secondary.webp` (e.g. `back-triceps-secondary.webp`).
- Do each muscle's two tones back to back, from the same grey reference, so framing matches.

Secondary template (identical except colour and wording):
```text
Colour only the {MUSCLES} a light amber tint (#FADC98). Keep each muscle's fibre lines and shading. Tendons stay grey. Change nothing else: same body, pose, size, position, greys and lighting. Keep the fully transparent background: no backdrop, floor, ground shadow, text, labels or arrows.
```

### Quality gate before moving on
Every shot must be pixel-aligned with the base (same position, size, no drift). Drop all 28 files in
`exercises/muscles/`; I can run a diff against the base and flag any shot where non-amber pixels moved.
Redo only the flagged ones (add "Do not move, resize or re-pose the figure" to the prompt).

## PART 2: Movement pictures (about 68 generations)

Step 0: approve a SIDE-view grey mannequin first (same prompt style as front/back). It is the base for every pose.
So far only front and back are approved. `Exercise flow playbook/idea1.webp` is a turnaround that includes a side view.

Per exercise, one generation on a wide canvas with two poses side by side (so scale is identical):
```text
Use the attached side-view mannequin as the exact reference: same body, proportions, material, greys and shading. Show it twice on one wide canvas, side by side, same size, same ground line: LEFT = START position, RIGHT = END position of "{EXERCISE}". Start: {START}. End: {END}. Equipment: {EQUIPMENT}, drawn in the same grey satin style. Fully transparent background: no backdrop, floor, ground shadow, text, labels or arrows. No muscle colouring.
```
Start/End/Equipment text is already written for every exercise in `exercise-art-prompts.md` (the "Movement view" lines); paste those in.
Crop the two halves in code, so each exercise gets its Start and End picture.

Reduce further by reusing poses:
- Shared lifts get one sheet: Hip Thrust, Dead Bug, Hollow Body Hold, Banded Straight-Arm Pulldown, Turkish Get-Up.
- Near-identical families: KB Swing / Two-Hand Swing / Alternating Swing; the Clean variants; Push-up variants. Generate the base one, then edit it ("same image, change only the grip/stance to ...") instead of starting cold.
- Do the sheets in batches by equipment (KB, band, bodyweight) in one Flow session to keep the look stable.

## Order of work
1. Part 1 (28 shots: 14 amber, then 14 tint), quality gate.
2. Side-view mannequin approval.
3. Part 2 in batches.
4. Then wire the app: stack region shots per exercise (primary = amber shot, secondary = tint shot) over the base, front and back.

## Budget rules (from Google's Flow help page, read 2026-12-19)
Free account, image limits per day: Nano Banana 3 native 1K = 20; Nano Banana 2.1 + 2 Lite share one pool = 400; 2K upscale = 200.
Images cost 0 credits. Limit resets 24 h after the FIRST generation with that model/pool. Failed or safety-blocked generations do not count.
- ONE output per prompt. A prompt that returns several images very likely counts each one (the page doesn't say; 20 were used up in one session with 2 outputs).
- Do NOT use Flow's background removal / Extract: it counts against the Nano Banana 3 limit even when another model is selected. Ask for the transparent background in the prompt instead.
- Nano Banana Pro is not available on free accounts and retires 22 Dec 2026.
- Test first: one muscle shot on Nano Banana 2.1/2 Lite (400 pool) vs Nano Banana 3. If 2.1 matches the approved look, do the bulk there.
