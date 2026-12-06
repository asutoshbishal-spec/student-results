# Student Results

A small class ledger for recording marks, seeing who passed, and keeping the list in the browser. Add students, search and filter the class, and watch the grade mix update live — all data stays on your device.

Source: [asutoshbishal-spec/student-results](https://github.com/asutoshbishal-spec/student-results)

## Features

- Class summary stats: student count, average mark, pass rate, and highest scorer
- Grade distribution bar showing Distinction, Merit, Credit, Pass, and Needs focus bands
- Add students with validated name and marks (0–100), with inline error messages
- Inline editing and removal of students, with undo for removals
- Search by name, sort by marks/name/recency, and filter by passed or needs-focus
- Empty, loading, success (toast), and error states
- Accessible markup: semantic HTML, labelled inputs, keyboard support, visible focus styles, and live regions for status updates
- Data persists in `localStorage` on the device — no account or backend needed

## Technologies used

- HTML5, CSS3 (custom properties, CSS grid, responsive media queries)
- Vanilla JavaScript (ES2020+) — no frameworks or build step
- Node.js `http` module for the optional local static server
- Node.js built-in test runner (`node:test`) for unit tests

## Project structure

```
student-results/
├── index.html          # Main application page
├── styles.css          # All styling and responsive layout
├── script.js           # DOM rendering and event handling
├── logic.js            # Pure functions: grading, filtering, sorting, stats
├── data.js             # Sample seed students
├── server.js           # Tiny zero-dependency local server
├── student-results.html# Redirect to index.html (backwards compatibility)
├── tests/
│   └── logic.test.js   # Unit tests for logic.js
├── package.json        # npm start / npm test scripts
├── LICENSE             # MIT license
└── README.md
```

## Setup

No installation is required — the app has no dependencies.

Requirements:

- A modern web browser
- Node.js (only needed for the local server and tests)

## How to run

### Local server (recommended)

```bash
npm start
# or: node server.js
```

Then open <http://127.0.0.1:8765/>.

### Direct file open

Open `index.html` directly in a browser. The app works, but data will not persist between visits because `localStorage` needs a real page origin.

## How to test

```bash
npm test
```

Runs the unit tests in `tests/logic.test.js` covering grade bands, pass logic, ranking, filtering, sorting, and summary statistics.

### Manual test checklist

1. The sample class (Akshay, Vignesh, Shiva, Vaishnavi, Akka) loads with stats and grade bars.
2. Add a student with a name and marks 0–100 — success toast appears.
3. Submit empty name or marks outside 0–100 — inline error appears and focus moves to the field.
4. Search by name, change the sort order, and toggle Passed / Needs focus filters.
5. Edit a student inline, then remove one and use Undo in the toast.
6. Click "Restore sample class" to reset the list.
7. Resize the window — layout adapts from mobile to desktop.
8. Use only the keyboard (Tab / Enter) — every control is reachable with a visible focus ring.

## Demo

1. Run `npm start` and open <http://127.0.0.1:8765/>.
2. The dashboard shows five sample students with a grade distribution bar.
3. Try searching for "Shiva", filtering to "Needs focus", or adding a new student.

Screenshot placeholder: add an image of the dashboard under `docs/` (e.g. `docs/dashboard.png`) and replace this section with `![Student Results dashboard](docs/dashboard.png)`.

## Grade scale

A mark above 50 is a pass.

| Marks   | Grade        |
| ------- | ------------ |
| 90–100  | Distinction  |
| 75–89   | Merit        |
| 60–74   | Credit       |
| 51–59   | Pass         |
| 0–50    | Needs focus  |

## Privacy

All data is stored in the browser's `localStorage` under the `student-results` key. No data is sent to any server. Only fictional sample names are included — do not enter real personal data you would not want stored on the device.

## Future improvements

- Multiple classes or subjects with separate mark categories
- Export/import the class list as CSV or JSON
- Optional backend or cloud sync for sharing across devices
- Print-friendly report view
- Dark mode theme
- More granular grade weighting per assessment

## License

MIT — see [LICENSE](LICENSE) for details.
