# Day 07 — Meridian Mutual claims prototype

Completed project files for Jobs A–E, the extra checks and the field report. The supplied `prototype-v1` folder now contains the corrected build, including its compiled browser bundle; the folder name was kept so the original Cloud Shell command still works.

## Run the prototype

No installation, login, database or API key is required. Open `prototype-v1/index.html` directly in a modern web browser, or serve it locally.

From this `day-07` folder:

```bash
python3 -m http.server 8080 --directory prototype-v1
```

On Windows, use `python` instead of `python3` if needed. Open http://localhost:8080/ (or Cloud Shell Web Preview → port 8080). Press Ctrl+C to stop. Refresh to reset all made-up claims.

If editing the TypeScript/React source, regenerate the prebuilt JavaScript using Node and esbuild:

```bash
cd prototype-v1
npx --yes esbuild@0.25.12 index.tsx --bundle --platform=browser --format=iife --alias:react=./lib/react-shim.js --alias:react-dom/client=./lib/react-dom-shim.js --outfile=dist/app.js
```

The prebuilt version works offline with its original local React libraries. Rebuilding needs esbuild (and network access if it is not installed).

## Completion checklist

| Task | Evidence | Status |
|---|---|---|
| A: Build three screens, fill prompt and verify nine checklist items | `build-prompt.txt`, `prototype-v1/`, three PNGs, browser tests | Complete |
| B: Handler role-play | `feedback-log.md` — simulated Sunita walkthrough based on observed baseline and corrected screens | Complete as AI simulation; not real user testing |
| C: Rules and test cases | Five corrections in `feedback-log.md` | Complete |
| D: Make and test primary change | Missing-document approval gate, before/after result in feedback log | Complete |
| E: COO decision and outcome | `decision.md` | Complete |
| Extras | C-1208 coverage alert; C-1204 independent source comparison | Complete |
| Field report | `report.md` and three browser screenshots | Ready for submission |
| GitHub hand-in | Copy this folder into `days/day-07/` in your fork and commit | Learner action: not pushed |
| AI Companion | Practice using your report, then finish the official graded conversation | Learner action: not completed on the training platform |

## Verification

The actual prototype was opened and clicked in Chromium. See `test-results.txt`. The original sample claims, supplied task, template and handler card are unmodified.

The tests are optional for running the app:

```bash
python -m pip install playwright
python -m playwright install chromium
python test_prototype.py
node test_rules.mjs
```

The Node rule test needs Node 22.18+ or newer. To use a separately installed Chromium, pass `--browser /path/to/chromium`; to regenerate the three PNG files, add `--screenshots`.

## Submit

Copy the completed `day-07` directory into your learner repository under `days/`, replacing the unfinished Day 7 files as appropriate. From the root of your fork:

```bash
git status
git add days/day-07
git commit -m "Complete Day 07 claims prototype and field report"
git push origin main
```

Review the changes before committing. No GitHub submission or official graded AI Companion session was performed here.

## Be ready to explain

- Why are waiting hours not enough to sort the whole queue? Incomplete claims cannot be assessed yet.
- Why can the C-1204 draft look correct? Both AI amounts were equal, but the source bill differed by Rs 14,650.
- Why is the supervisor check status-first? Missing documents always prevent approval; only ready claims above Rs 1 lakh get escalated.
- Where does the 140-minute target come from? 193 − 17 − 41 ≈ 135; 140 leaves room. The proposed date (31 January 2027) needs agreement.
- Is this a real claims product? No: simulated state, no real document receipts, messages, role security, stored reasons or payments.
