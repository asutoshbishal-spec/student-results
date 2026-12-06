# Student Results

A small class ledger for recording marks, seeing who passed, and keeping the list in the browser. Source: [asutoshbishal-spec/student-results](https://github.com/asutoshbishal-spec/student-results).

## Run it locally

From this folder:

```bash
node server.js
```

Then open [http://127.0.0.1:8765/](http://127.0.0.1:8765/). `index.html` is the app. `student-results.html` redirects there.

You can also open `index.html` directly in a browser. Saving the class list needs a normal page origin, so the local server is the reliable way to keep data between visits.

## What you can do

- See the class size, average, pass rate, highest mark, and grade mix.
- Add a student with a mark from 0 to 100. Invalid input is shown on the form.
- Search by name, sort the list, and filter to passed or needs-focus students.
- Edit or remove a student. A removal can be undone.
- Restore the sample class (Akshay, Vignesh, Shiva, Vaishnavi, and Akka).

The list is stored in `localStorage` on this device.

## Grades

A mark above 50 is a pass.

| Marks | Grade |
| --- | --- |
| 90–100 | Distinction |
| 75–89 | Merit |
| 60–74 | Credit |
| 51–59 | Pass |
| 0–50 | Needs focus |
