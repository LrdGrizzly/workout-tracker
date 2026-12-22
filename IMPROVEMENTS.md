# Workout Tracker: open improvements

Re-checked against the code on 2026-12-22 (app version 5.4.0, commit `247b213`:
`index.html` 11,981 lines, `styles.css` 4,875 lines). Checked by reading the code, not by testing on a phone.
Line numbers drift, so items name the function to search for.

## 1. Bugs

### CSV / Excel import drops or garbles data
- The file input accepts `.xlsx`, but `processImportFile()` reads anything that isn't `.json` as plain text, so real Excel files cannot work.
- `parseCSV()` keeps only the first 200 rows. The button still says "Import N Rows" with the full count.
- It splits on every comma, so a note containing a comma shifts the columns. Re-importing the app's own CSV can hit this.

### Unescaped text in the page
- `esc()` exists, but names, notes and loads still go into the page raw in `editSession()`, `buildEditSetRow()`, `renderImportPreview()` and several session and exercise lists. A `"` or `<` in a load or note can break the edit form.
- `replace(/'/g, "\'")` does nothing in JavaScript. It is used in the load pills and in the progress pills (`selectProgressExercise`), so an apostrophe in a load or exercise name breaks the tap. Use `data-*` attributes instead of inline `onclick` strings.

## 2. Install and theme polish

- The light theme is now `#F1EFE9` / `#FCFBF8`, but the old cream `#FFF8EC` is still hardcoded in the script at the top of `index.html`, `applyTheme()`, the web manifest, the exercise chart and the heatmap ink.
- The manifest is an inline `data:` URL with SVG icons, and there is no `apple-touch-icon`. A real `manifest.json` with PNG icons installs more reliably, especially on iPhone. If added, list the new files in `.assetsignore` or they won't be published.

## 3. Gym-floor features

- **Rest timer:** rest targets per session (`restPeriods`) are stored, but nothing counts down after a set.
- **One-tap confirm:** a ✓ per set that logs the prescribed load, reps and RIR.

## 4. Accessibility and code health

- 41 lines in `index.html` have a clickable `<div>` or `<span>` without a proper button; no `<label>` uses `for`; `styles.css` has 11 `outline: none` lines against 3 with `:focus-visible`.
- `index.html` is one large file. Native ES modules would need no build step and would allow tests for the progression engine. New files would also need adding to `.assetsignore` and the `SHELL` list in `sw.js`.
- The light theme tokens are defined twice in `styles.css` (Layer 2 near the top, then overridden in "F. Calmer light theme"). Merge them.

## Suggested order

1. CSV import and escaping.
2. Theme colour leftovers and the real manifest.
3. Rest timer, then one-tap confirm.
4. Module split and progression tests.

## Done since the first audit

- Draft autosave with resume, a confirmation before discarding a session, and screen wake lock.
- Drive sync: profiles kept apart, first upload to an empty Drive, HTTP errors reported, newest edit wins, deletions carried across devices.
- JSON backup includes programme, weight log and settings.
- Drag-to-reorder listeners attached once; the rep-pill long-press handler is gone.
- Offline: styles, body map and Chart.js are cached, the exercise chart no longer crashes without Chart.js, and the second full-page download on every load is gone.
- Training calendar kept as a permanent dashboard section.
- Dummy data generator and unused folder picker removed; `.gitignore` added.
- `.assetsignore` keeps notes and prompts out of the Cloudflare deploy. They are still visible in the GitHub repository if it is public.
