const PASS_MARK = 50;

const BANDS = [
    { id: "distinction", label: "Distinction", min: 90, max: 100 },
    { id: "merit", label: "Merit", min: 75, max: 89 },
    { id: "credit", label: "Credit", min: 60, max: 74 },
    { id: "pass", label: "Pass", min: 51, max: 59 },
    { id: "focus", label: "Needs focus", min: 0, max: 50 }
];

function clampMarks(value) {
    const number = Number(value);
    if (!Number.isFinite(number)) {
        return 0;
    }
    return Math.min(100, Math.max(0, Math.round(number)));
}

function isPassed(marks) {
    return marks > PASS_MARK;
}

function bandFor(marks) {
    return BANDS.find((band) => marks >= band.min && marks <= band.max) || BANDS[BANDS.length - 1];
}

function nextId(list) {
    return list.reduce((max, student) => Math.max(max, student.id), 0) + 1;
}

function rankFor(id, list) {
    const student = list.find((item) => item.id === id);
    if (!student) {
        return 1;
    }
    return list.filter((item) => item.marks > student.marks).length + 1;
}

function visibleStudents(list, { query = "", filter = "all", sort = "marks-desc" } = {}) {
    const needle = query.trim().toLowerCase();
    const filtered = list.filter((student) => {
        const matchesQuery = student.name.toLowerCase().includes(needle);
        const matchesFilter = filter === "all"
            || (filter === "passed" && isPassed(student.marks))
            || (filter === "focus" && !isPassed(student.marks));
        return matchesQuery && matchesFilter;
    });

    filtered.sort((a, b) => {
        if (sort === "name") {
            return a.name.localeCompare(b.name);
        }
        if (sort === "marks-asc") {
            return a.marks - b.marks || a.name.localeCompare(b.name);
        }
        if (sort === "recent") {
            return b.id - a.id;
        }
        return b.marks - a.marks || a.name.localeCompare(b.name);
    });

    return filtered;
}

function summarize(list) {
    if (list.length === 0) {
        return { count: 0, average: null, passRate: null, top: null };
    }
    const total = list.reduce((sum, student) => sum + student.marks, 0);
    const passed = list.filter((student) => isPassed(student.marks)).length;
    const top = [...list].sort((a, b) => b.marks - a.marks)[0];
    return {
        count: list.length,
        average: total / list.length,
        passRate: Math.round((passed / list.length) * 100),
        top
    };
}

const StudentLogic = {
    PASS_MARK,
    BANDS,
    clampMarks,
    isPassed,
    bandFor,
    nextId,
    rankFor,
    visibleStudents,
    summarize
};

if (typeof module !== "undefined" && module.exports) {
    module.exports = StudentLogic;
} else {
    globalThis.StudentLogic = StudentLogic;
}
