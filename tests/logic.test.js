const test = require("node:test");
const assert = require("node:assert/strict");
const {
    clampMarks,
    isPassed,
    bandFor,
    nextId,
    rankFor,
    visibleStudents,
    summarize
} = require("../logic.js");
const { SEED_STUDENTS } = require("../data.js");

test("clampMarks rounds and clamps to 0-100", () => {
    assert.equal(clampMarks(42.6), 43);
    assert.equal(clampMarks(-5), 0);
    assert.equal(clampMarks(140), 100);
    assert.equal(clampMarks("75"), 75);
});

test("clampMarks returns 0 for non-numeric input", () => {
    assert.equal(clampMarks("abc"), 0);
    assert.equal(clampMarks(NaN), 0);
    assert.equal(clampMarks(undefined), 0);
});

test("isPassed requires more than 50 marks", () => {
    assert.equal(isPassed(50), false);
    assert.equal(isPassed(51), true);
    assert.equal(isPassed(100), true);
});

test("bandFor maps marks to grade bands", () => {
    assert.equal(bandFor(100).id, "distinction");
    assert.equal(bandFor(90).id, "distinction");
    assert.equal(bandFor(80).id, "merit");
    assert.equal(bandFor(65).id, "credit");
    assert.equal(bandFor(55).id, "pass");
    assert.equal(bandFor(50).id, "focus");
    assert.equal(bandFor(0).id, "focus");
});

test("nextId returns one more than the highest id", () => {
    assert.equal(nextId([]), 1);
    assert.equal(nextId(SEED_STUDENTS), 6);
});

test("rankFor counts students with higher marks, ties share rank", () => {
    const list = [
        { id: 1, name: "A", marks: 90 },
        { id: 2, name: "B", marks: 80 },
        { id: 3, name: "C", marks: 80 },
        { id: 4, name: "D", marks: 10 }
    ];
    assert.equal(rankFor(1, list), 1);
    assert.equal(rankFor(2, list), 2);
    assert.equal(rankFor(3, list), 2);
    assert.equal(rankFor(4, list), 4);
    assert.equal(rankFor(999, list), 1);
});

test("visibleStudents filters by query and result", () => {
    const list = [
        { id: 1, name: "Akshay", marks: 75 },
        { id: 2, name: "Vignesh", marks: 42 },
        { id: 3, name: "Shiva", marks: 90 }
    ];
    assert.equal(visibleStudents(list, { query: "shiv" }).length, 1);
    assert.equal(visibleStudents(list, { query: "sh" }).length, 3);
    assert.deepEqual(
        visibleStudents(list, { filter: "passed" }).map((s) => s.name),
        ["Shiva", "Akshay"]
    );
    assert.deepEqual(
        visibleStudents(list, { filter: "focus" }).map((s) => s.name),
        ["Vignesh"]
    );
});

test("visibleStudents sorts by marks, name, and recency", () => {
    const list = [
        { id: 1, name: "Bina", marks: 60 },
        { id: 2, name: "Aman", marks: 60 },
        { id: 3, name: "Cara", marks: 90 }
    ];
    assert.deepEqual(
        visibleStudents(list, { sort: "marks-desc" }).map((s) => s.name),
        ["Cara", "Aman", "Bina"]
    );
    assert.deepEqual(
        visibleStudents(list, { sort: "marks-asc" }).map((s) => s.name),
        ["Aman", "Bina", "Cara"]
    );
    assert.deepEqual(
        visibleStudents(list, { sort: "name" }).map((s) => s.name),
        ["Aman", "Bina", "Cara"]
    );
    assert.deepEqual(
        visibleStudents(list, { sort: "recent" }).map((s) => s.id),
        [3, 2, 1]
    );
});

test("summarize computes count, average, pass rate, and top student", () => {
    assert.deepEqual(summarize([]), { count: 0, average: null, passRate: null, top: null });

    const stats = summarize(SEED_STUDENTS);
    assert.equal(stats.count, 5);
    assert.equal(stats.average, (75 + 42 + 90 + 50 + 35) / 5);
    assert.equal(stats.passRate, 40);
    assert.equal(stats.top.name, "Shiva");
    assert.equal(stats.top.marks, 90);
});
