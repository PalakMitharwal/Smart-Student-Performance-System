const STORAGE_KEY = "smart-student-performance-system";

const DEFAULT_STUDENTS = [
  { regNo: "23BCE1001", name: "Aarav", cat1: 82, cat2: 88, fat: 91 },
  { regNo: "23BCE1002", name: "Diya", cat1: 67, cat2: 72, fat: 64 },
  { regNo: "23BCE1003", name: "Nikhil", cat1: 39, cat2: 44, fat: 42 },
];

class StudentManager {
  constructor(initialStudents = []) {
    this.students = initialStudents.map((student) =>
      this.normalizeStudent(student),
    );
  }

  normalizeStudent(student) {
    const cat1 = Number(student.cat1);
    const cat2 = Number(student.cat2);
    const fat = Number(student.fat);
    const total = cat1 + cat2 + fat;
    const average = total / 3;

    let grade = "F";
    if (average >= 80) grade = "A";
    else if (average >= 60) grade = "B";
    else if (average >= 40) grade = "C";

    return {
      regNo: String(student.regNo).trim(),
      name: String(student.name).trim(),
      cat1,
      cat2,
      fat,
      total,
      average,
      grade,
    };
  }

  hasDuplicate(regNo) {
    return this.students.some(
      (student) => student.regNo.toLowerCase() === regNo.toLowerCase(),
    );
  }

  isValidMarks(cat1, cat2, fat) {
    return [cat1, cat2, fat].every(
      (mark) => Number.isFinite(mark) && mark >= 0 && mark <= 100,
    );
  }

  addStudent(regNo, name, cat1, cat2, fat) {
    if (!regNo.trim() || !name.trim()) {
      return {
        ok: false,
        message: "Registration number and name are required.",
      };
    }

    if (this.hasDuplicate(regNo.trim())) {
      return { ok: false, message: "Duplicate RegNo not allowed." };
    }

    if (!this.isValidMarks(cat1, cat2, fat)) {
      return { ok: false, message: "Marks must be between 0 and 100." };
    }

    this.students.unshift(
      this.normalizeStudent({ regNo, name, cat1, cat2, fat }),
    );
    return { ok: true, message: "Student added successfully." };
  }

  updateStudent(regNo, cat1, cat2, fat) {
    const index = this.students.findIndex(
      (student) => student.regNo.toLowerCase() === regNo.trim().toLowerCase(),
    );
    if (index === -1) {
      return { ok: false, message: "Student not found." };
    }

    if (!this.isValidMarks(cat1, cat2, fat)) {
      return { ok: false, message: "Marks must be between 0 and 100." };
    }

    const current = this.students[index];
    this.students[index] = this.normalizeStudent({
      regNo: current.regNo,
      name: current.name,
      cat1,
      cat2,
      fat,
    });

    return { ok: true, message: "Updated successfully." };
  }

  deleteStudent(regNo) {
    const index = this.students.findIndex(
      (student) => student.regNo.toLowerCase() === regNo.toLowerCase(),
    );
    if (index === -1) {
      return { ok: false, message: "Student not found." };
    }

    const [removed] = this.students.splice(index, 1);
    return { ok: true, message: `${removed.name} was deleted successfully.` };
  }

  searchStudents(query, gradeFilter = "all") {
    const normalizedQuery = query.trim().toLowerCase();

    return this.students.filter((student) => {
      const matchesQuery =
        !normalizedQuery ||
        student.regNo.toLowerCase().includes(normalizedQuery) ||
        student.name.toLowerCase().includes(normalizedQuery);

      const matchesGrade =
        gradeFilter === "all" || student.grade === gradeFilter;
      return matchesQuery && matchesGrade;
    });
  }

  getReports() {
    if (!this.students.length) {
      return {
        highest: 0,
        lowest: 0,
        average: 0,
        gradeCounts: { A: 0, B: 0, C: 0, F: 0 },
        toppers: [],
      };
    }

    const totals = this.students.map((student) => student.total);
    const highest = Math.max(...totals);
    const lowest = Math.min(...totals);
    const average =
      totals.reduce((sum, value) => sum + value, 0) / this.students.length;

    const gradeCounts = { A: 0, B: 0, C: 0, F: 0 };
    for (const student of this.students) {
      gradeCounts[student.grade] += 1;
    }

    const toppers = this.students.filter(
      (student) => student.total === highest,
    );

    return { highest, lowest, average, gradeCounts, toppers };
  }
}

const state = {
  query: "",
  gradeFilter: "all",
  wasmLoaded: false,
  manager: new StudentManager(loadStudents()),
};

const elements = {
  addStudentForm: document.getElementById("addStudentForm"),
  updateStudentForm: document.getElementById("updateStudentForm"),
  searchInput: document.getElementById("searchInput"),
  gradeFilter: document.getElementById("gradeFilter"),
  totalStudents: document.getElementById("totalStudents"),
  classAverage: document.getElementById("classAverage"),
  highestTotal: document.getElementById("highestTotal"),
  lowestTotal: document.getElementById("lowestTotal"),
  wasmStatus: document.getElementById("wasmStatus"),
  gradeA: document.getElementById("gradeA"),
  gradeB: document.getElementById("gradeB"),
  gradeF: document.getElementById("gradeF"),
  gradeAChip: document.getElementById("gradeAChip"),
  gradeBChip: document.getElementById("gradeBChip"),
  gradeCChip: document.getElementById("gradeCChip"),
  gradeFChip: document.getElementById("gradeFChip"),
  topperList: document.getElementById("topperList"),
  studentList: document.getElementById("studentList"),
  toast: document.getElementById("toast"),
};

function loadStudents() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_STUDENTS));
    return DEFAULT_STUDENTS;
  }

  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch (error) {
    console.warn("Could not parse saved student data.", error);
  }

  return DEFAULT_STUDENTS;
}

function persistStudents() {
  const students = state.manager.students.map(
    ({ regNo, name, cat1, cat2, fat }) => ({
      regNo,
      name,
      cat1,
      cat2,
      fat,
    }),
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function gradeClass(grade) {
  return `grade-${grade.toLowerCase()}`;
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2200);
}

function getVisibleStudents() {
  return state.manager.searchStudents(state.query, state.gradeFilter);
}

function renderSummary() {
  const reports = state.manager.getReports();
  const totalStudents = state.manager.students.length;

  elements.totalStudents.textContent = String(totalStudents);
  elements.classAverage.textContent = totalStudents
    ? reports.average.toFixed(1)
    : "0";
  elements.highestTotal.textContent = String(reports.highest);
  elements.lowestTotal.textContent = String(reports.lowest);
  elements.gradeA.textContent = String(reports.gradeCounts.A);
  elements.gradeB.textContent = String(reports.gradeCounts.B);
  elements.gradeF.textContent = String(reports.gradeCounts.F);
  elements.gradeAChip.textContent = String(reports.gradeCounts.A);
  elements.gradeBChip.textContent = String(reports.gradeCounts.B);
  elements.gradeCChip.textContent = String(reports.gradeCounts.C);
  elements.gradeFChip.textContent = String(reports.gradeCounts.F);

  if (!reports.toppers.length) {
    elements.topperList.innerHTML =
      '<span class="topper-pill">No data yet</span>';
    return;
  }

  elements.topperList.innerHTML = reports.toppers
    .map(
      (student) => `
    <span class="topper-pill">
      ${escapeHtml(student.name)} (${escapeHtml(student.regNo)}) • ${student.total}
    </span>
  `,
    )
    .join("");
}

function renderStudents() {
  const students = getVisibleStudents();

  if (!students.length) {
    elements.studentList.innerHTML = `
      <div class="empty">
        <strong>No students found.</strong>
        <p>Try another search, switch the grade filter, or add a new student.</p>
      </div>
    `;
    return;
  }

  elements.studentList.innerHTML = students
    .map(
      (student) => `
    <article class="student">
      <div class="student-top">
        <div>
          <div class="student-reg">${escapeHtml(student.regNo)}</div>
          <h3 class="student-name">${escapeHtml(student.name)}</h3>
        </div>
        <div class="badge ${gradeClass(student.grade)}">Grade ${student.grade}</div>
      </div>

      <div class="score-grid">
        <div class="score">
          <label>CAT1</label>
          <strong>${student.cat1}</strong>
        </div>
        <div class="score">
          <label>CAT2</label>
          <strong>${student.cat2}</strong>
        </div>
        <div class="score">
          <label>FAT</label>
          <strong>${student.fat}</strong>
        </div>
        <div class="score">
          <label>Total</label>
          <strong>${student.total}</strong>
        </div>
        <div class="score">
          <label>Average</label>
          <strong>${student.average.toFixed(1)}</strong>
        </div>
      </div>

      <div class="student-actions">
        <button type="button" data-action="prefill" data-reg="${escapeHtml(student.regNo)}" class="subtle">Load Into Update Form</button>
        <button type="button" data-action="delete" data-reg="${escapeHtml(student.regNo)}" class="danger">Delete Student</button>
      </div>
    </article>
  `,
    )
    .join("");
}

function render() {
  renderSummary();
  renderStudents();
}

function bindEvents() {
  elements.addStudentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = state.manager.addStudent(
      String(form.get("regNo")),
      String(form.get("studentName")),
      Number(form.get("cat1")),
      Number(form.get("cat2")),
      Number(form.get("fat")),
    );

    if (result.ok) {
      persistStudents();
      event.currentTarget.reset();
      render();
    }

    showToast(result.message);
  });

  elements.updateStudentForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const result = state.manager.updateStudent(
      String(form.get("updateRegNo")),
      Number(form.get("updateCat1")),
      Number(form.get("updateCat2")),
      Number(form.get("updateFat")),
    );

    if (result.ok) {
      persistStudents();
      event.currentTarget.reset();
      render();
    }

    showToast(result.message);
  });

  elements.searchInput.addEventListener("input", (event) => {
    state.query = event.target.value;
    renderStudents();
  });

  elements.gradeFilter.addEventListener("change", (event) => {
    state.gradeFilter = event.target.value;
    renderStudents();
  });

  elements.studentList.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) {
      return;
    }

    const action = button.dataset.action;
    const regNo = button.dataset.reg;
    const student = state.manager.students.find(
      (entry) => entry.regNo === regNo,
    );

    if (!student) {
      showToast("Student not found.");
      return;
    }

    if (action === "prefill") {
      document.getElementById("updateRegNo").value = student.regNo;
      document.getElementById("updateCat1").value = student.cat1;
      document.getElementById("updateCat2").value = student.cat2;
      document.getElementById("updateFat").value = student.fat;
      document
        .getElementById("updateRegNo")
        .scrollIntoView({ behavior: "smooth", block: "center" });
      showToast(`Loaded ${student.name} into the update form.`);
    }

    if (action === "delete") {
      const confirmed = window.confirm(
        `Delete ${student.name} (${student.regNo})?`,
      );
      if (!confirmed) {
        return;
      }

      const result = state.manager.deleteStudent(student.regNo);
      if (result.ok) {
        persistStudents();
        render();
      }
      showToast(result.message);
    }
  });
}

async function loadWasm() {
  try {
    const response = await fetch("./index.wasm");
    const bytes = await response.arrayBuffer();
    await WebAssembly.instantiate(bytes, {});
    state.wasmLoaded = true;
    elements.wasmStatus.textContent = "Ready";
  } catch (error) {
    console.warn("Could not load index.wasm.", error);
    elements.wasmStatus.textContent = "Fallback";
  }
}

bindEvents();
render();
loadWasm();
