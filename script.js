const STORAGE_KEY = "student-results";
const PASS_MARK = 50;

const SEED = [
    { id: 1, name: "Akshay", marks: 75 },
    { id: 2, name: "Vignesh", marks: 42 },
    { id: 3, name: "Shiva", marks: 90 },
    { id: 4, name: "Vaishnavi", marks: 50 },
    { id: 5, name: "Akka", marks: 35 }
];

const BANDS = [
    { id: "distinction", label: "Distinction", min: 90, max: 100 },
    { id: "merit", label: "Merit", min: 75, max: 89 },
    { id: "credit", label: "Credit", min: 60, max: 74 },
    { id: "pass", label: "Pass", min: 51, max: 59 },
    { id: "focus", label: "Needs focus", min: 0, max: 50 }
];

let students = loadStudents();
let filter = "all";
let sort = "marks-desc";
let query = "";
let editingId = null;
let undoStudent = null;
let toastTimer = null;

const resultsList = document.getElementById("resultsList");
const emptyState = document.getElementById("emptyState");
const resultsInfo = document.getElementById("resultsInfo");
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("studentName");
const marksInput = document.getElementById("marks");
const nameError = document.getElementById("nameError");
const marksError = document.getElementById("marksError");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const toast = document.getElementById("toast");
const toastMessage = document.getElementById("toastMessage");
const toastAction = document.getElementById("toastAction");

function loadStudents() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) {
            return SEED.map((student) => ({ ...student }));
        }
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) {
            return SEED.map((student) => ({ ...student }));
        }
        return parsed
            .filter((student) => student && typeof student.name === "string" && Number.isFinite(student.marks))
            .map((student, index) => ({
                id: Number.isFinite(student.id) ? student.id : index + 1,
                name: student.name.trim(),
                marks: clampMarks(student.marks)
            }))
            .filter((student) => student.name);
    } catch {
        return SEED.map((student) => ({ ...student }));
    }
}

function saveStudents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function clampMarks(value) {
    return Math.min(100, Math.max(0, Math.round(Number(value))));
}

function isPassed(marks) {
    return marks > PASS_MARK;
}

function bandFor(marks) {
    return BANDS.find((band) => marks >= band.min && marks <= band.max) || BANDS[BANDS.length - 1];
}

function nextId() {
    return students.reduce((max, student) => Math.max(max, student.id), 0) + 1;
}

function rankFor(id) {
    const ordered = [...students].sort((a, b) => b.marks - a.marks || a.name.localeCompare(b.name));
    const student = students.find((item) => item.id === id);
    if (!student) {
        return 1;
    }
    const ahead = ordered.filter((item) => item.marks > student.marks).length;
    return ahead + 1;
}

function visibleStudents() {
    const needle = query.trim().toLowerCase();
    let list = students.filter((student) => {
        const matchesQuery = student.name.toLowerCase().includes(needle);
        const matchesFilter = filter === "all"
            || (filter === "passed" && isPassed(student.marks))
            || (filter === "focus" && !isPassed(student.marks));
        return matchesQuery && matchesFilter;
    });

    list.sort((a, b) => {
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

    return list;
}

function renderStats() {
    const count = students.length;
    document.getElementById("statCount").textContent = String(count);

    if (count === 0) {
        document.getElementById("statAverage").textContent = "—";
        document.getElementById("statPassRate").textContent = "—";
        document.getElementById("statHighest").textContent = "—";
        document.getElementById("statHighestName").textContent = "Add a student to begin";
        renderBands();
        return;
    }

    const total = students.reduce((sum, student) => sum + student.marks, 0);
    const average = total / count;
    const passed = students.filter((student) => isPassed(student.marks)).length;
    const top = [...students].sort((a, b) => b.marks - a.marks)[0];

    document.getElementById("statAverage").textContent = `${average.toFixed(1)}%`;
    document.getElementById("statPassRate").textContent = `${Math.round((passed / count) * 100)}%`;
    document.getElementById("statHighest").textContent = String(top.marks);
    document.getElementById("statHighestName").textContent = top.name;
    renderBands();
}

function renderBands() {
    const track = document.getElementById("bandTrack");
    const legend = document.getElementById("bandLegend");
    track.replaceChildren();
    legend.replaceChildren();

    const counts = BANDS.map((band) => ({
        ...band,
        count: students.filter((student) => bandFor(student.marks).id === band.id).length
    }));

    if (students.length === 0) {
        const empty = document.createElement("span");
        empty.className = "band-empty";
        empty.textContent = "No marks yet";
        track.appendChild(empty);
        return;
    }

    counts.forEach((band) => {
        if (band.count === 0) {
            return;
        }
        const segment = document.createElement("span");
        segment.className = `band-segment band-${band.id}`;
        segment.style.flexGrow = String(band.count);
        segment.title = `${band.label}: ${band.count}`;
        track.appendChild(segment);
    });

    counts.forEach((band) => {
        const item = document.createElement("li");
        const swatch = document.createElement("span");
        swatch.className = `swatch band-${band.id}`;
        const text = document.createElement("span");
        text.textContent = `${band.label} ${band.count}`;
        item.append(swatch, text);
        legend.appendChild(item);
    });
}

function renderList() {
    const list = visibleStudents();
    resultsList.replaceChildren();

    const shown = list.length;
    const total = students.length;
    if (total === 0) {
        resultsInfo.textContent = "The class list is empty.";
    } else if (shown === total && !query && filter === "all") {
        resultsInfo.textContent = `${total} student${total === 1 ? "" : "s"} in this class.`;
    } else {
        resultsInfo.textContent = `Showing ${shown} of ${total}.`;
    }

    if (shown === 0) {
        emptyState.hidden = false;
        emptyState.textContent = total === 0
            ? "Add the first student to start the ledger."
            : "No students match this search or filter.";
        return;
    }

    emptyState.hidden = true;
    list.forEach((student) => {
        resultsList.appendChild(
            editingId === student.id ? buildEditor(student) : buildCard(student)
        );
    });
}

function buildCard(student) {
    const card = document.createElement("li");
    const passed = isPassed(student.marks);
    const band = bandFor(student.marks);
    card.className = `student-card ${passed ? "passed" : "failed"}`;

    const info = document.createElement("div");
    info.className = "student-card-info";

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = student.name;

    const meta = document.createElement("div");
    meta.className = "student-id";
    meta.textContent = `Rank ${rankFor(student.id)} · Student #${student.id} · ${band.label}`;

    const meter = document.createElement("div");
    meter.className = "meter";
    meter.setAttribute("role", "meter");
    meter.setAttribute("aria-valuemin", "0");
    meter.setAttribute("aria-valuemax", "100");
    meter.setAttribute("aria-valuenow", String(student.marks));
    meter.setAttribute("aria-label", `${student.name} marks`);
    const fill = document.createElement("span");
    fill.style.width = `${student.marks}%`;
    meter.appendChild(fill);

    info.append(name, meta, meter);

    const right = document.createElement("div");
    right.className = "student-card-right";

    const marks = document.createElement("div");
    marks.className = "marks";
    marks.textContent = `${student.marks}/100`;

    const status = document.createElement("div");
    status.className = "status";
    status.textContent = passed ? "Passed" : "Needs focus";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "ghost";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => {
        editingId = student.id;
        renderList();
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "ghost danger";
    deleteButton.textContent = "Remove";
    deleteButton.addEventListener("click", () => removeStudent(student.id));

    actions.append(editButton, deleteButton);
    right.append(marks, status, actions);
    card.append(info, right);
    return card;
}

function buildEditor(student) {
    const card = document.createElement("li");
    card.className = "student-card editing";

    const editor = document.createElement("form");
    editor.className = "inline-editor";

    const nameField = document.createElement("input");
    nameField.type = "text";
    nameField.value = student.name;
    nameField.setAttribute("aria-label", "Student name");
    nameField.maxLength = 60;
    nameField.required = true;

    const marksField = document.createElement("input");
    marksField.type = "number";
    marksField.value = String(student.marks);
    marksField.min = "0";
    marksField.max = "100";
    marksField.setAttribute("aria-label", "Marks");
    marksField.required = true;

    const error = document.createElement("p");
    error.className = "field-error";

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "ghost";
    saveButton.textContent = "Save";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "ghost";
    cancelButton.textContent = "Cancel";
    cancelButton.addEventListener("click", () => {
        editingId = null;
        renderList();
    });

    editor.addEventListener("submit", (event) => {
        event.preventDefault();
        const name = nameField.value.trim();
        const marks = Number(marksField.value);
        if (!name) {
            error.textContent = "Enter a name.";
            nameField.focus();
            return;
        }
        if (!Number.isFinite(marks) || marks < 0 || marks > 100) {
            error.textContent = "Marks must be between 0 and 100.";
            marksField.focus();
            return;
        }
        student.name = name;
        student.marks = clampMarks(marks);
        editingId = null;
        saveStudents();
        render();
        showToast("Student updated");
    });

    actions.append(saveButton, cancelButton);
    editor.append(nameField, marksField, actions, error);
    card.appendChild(editor);
    queueMicrotask(() => nameField.focus());
    return card;
}

function render() {
    renderStats();
    renderList();
}

function clearFieldErrors() {
    nameError.textContent = "";
    marksError.textContent = "";
    nameInput.classList.remove("invalid");
    marksInput.classList.remove("invalid");
}

function showToast(message, actionLabel, onAction) {
    window.clearTimeout(toastTimer);
    toastMessage.textContent = message;
    toast.hidden = false;
    if (actionLabel && onAction) {
        toastAction.hidden = false;
        toastAction.textContent = actionLabel;
        toastAction.onclick = () => {
            hideToast();
            onAction();
        };
    } else {
        toastAction.hidden = true;
        toastAction.onclick = null;
    }
    toastTimer = window.setTimeout(hideToast, actionLabel ? 5000 : 2400);
}

function hideToast() {
    toast.hidden = true;
    toastAction.onclick = null;
}

function removeStudent(id) {
    const index = students.findIndex((student) => student.id === id);
    if (index === -1) {
        return;
    }
    const [removed] = students.splice(index, 1);
    if (editingId === id) {
        editingId = null;
    }
    undoStudent = { student: removed, index };
    saveStudents();
    render();
    showToast(`${removed.name} removed`, "Undo", () => {
        if (!undoStudent) {
            return;
        }
        students.splice(undoStudent.index, 0, undoStudent.student);
        undoStudent = null;
        saveStudents();
        render();
    });
}

form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFieldErrors();
    
    const name = nameInput.value.trim();
    const marks = Number(marksInput.value);
    let valid = true;

    if (!name) {
        nameError.textContent = "Enter a student name.";
        nameInput.classList.add("invalid");
        valid = false;
    }

    if (marksInput.value === "" || !Number.isFinite(marks) || marks < 0 || marks > 100) {
        marksError.textContent = "Enter marks between 0 and 100.";
        marksInput.classList.add("invalid");
        valid = false;
    }

    if (!valid) {
        (name ? marksInput : nameInput).focus();
        return;
    }

    students.push({
        id: nextId(),
        name,
        marks: clampMarks(marks)
    });
    saveStudents();
    form.reset();
    render();
    showToast(`${name} added`);
    nameInput.focus();
});

searchInput.addEventListener("input", () => {
    query = searchInput.value;
    renderList();
});

sortSelect.addEventListener("change", () => {
    sort = sortSelect.value;
    renderList();
});

document.querySelectorAll(".filter").forEach((button) => {
    button.addEventListener("click", () => {
        filter = button.dataset.filter;
        document.querySelectorAll(".filter").forEach((item) => {
            const active = item === button;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-selected", String(active));
        });
        renderList();
    });
});

document.getElementById("resetButton").addEventListener("click", () => {
    students = SEED.map((student) => ({ ...student }));
    editingId = null;
    undoStudent = null;
    query = "";
    filter = "all";
    sort = "marks-desc";
    searchInput.value = "";
    sortSelect.value = sort;
    document.querySelectorAll(".filter").forEach((item) => {
        const active = item.dataset.filter === "all";
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", String(active));
    });
    saveStudents();
    render();
    showToast("Sample class restored");
});

nameInput.addEventListener("input", () => {
    nameError.textContent = "";
    nameInput.classList.remove("invalid");
});

marksInput.addEventListener("input", () => {
    marksError.textContent = "";
    marksInput.classList.remove("invalid");
});

render();
