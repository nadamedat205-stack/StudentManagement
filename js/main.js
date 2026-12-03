// Student class with private fields to protect student data.
class Student {
    #name;
    #subject1;
    #subject2;
    #subject3;
    #attendance;

    constructor(name, subject1, subject2, subject3, attendance) {
        this.name = name;
        this.subject1 = subject1;
        this.subject2 = subject2;
        this.subject3 = subject3;
        this.attendance = attendance;
    }

    set name(value) {
        if (typeof value !== "string" || value.trim() === "") {
            throw new Error("Please enter the student's name.");
        }
        this.#name = value.trim();
    }

    get name() {
        return this.#name;
    }

    set subject1(value) {
        this.#subject1 = this.validateNumber(value, "Subject 1 grade");
    }

    get subject1() {
        return this.#subject1;
    }

    set subject2(value) {
        this.#subject2 = this.validateNumber(value, "Subject 2 grade");
    }

    get subject2() {
        return this.#subject2;
    }

    set subject3(value) {
        this.#subject3 = this.validateNumber(value, "Subject 3 grade");
    }

    get subject3() {
        return this.#subject3;
    }

    set attendance(value) {
        this.#attendance = this.validateNumber(value, "Attendance percentage");
    }

    get attendance() {
        return this.#attendance;
    }

    validateNumber(value, fieldName) {
        if (value === "" || value === null || value === undefined) {
            throw new Error(fieldName + " is required.");
        }

        const numberValue = Number(value);

        if (!Number.isFinite(numberValue) || numberValue < 0 || numberValue > 100) {
            throw new Error(fieldName + " must be a number from 0 to 100.");
        }

        return numberValue;
    }

    getAverage() {
        return (this.#subject1 + this.#subject2 + this.#subject3) / 3;
    }
}

// Main students array.
const studentsList = [];

// Get page elements.
const studentForm = document.getElementById("studentForm");
const studentNameInput = document.getElementById("studentName");
const subject1Input = document.getElementById("subject1");
const subject2Input = document.getElementById("subject2");
const subject3Input = document.getElementById("subject3");
const attendanceInput = document.getElementById("attendance");
const studentsContainer = document.getElementById("studentsList");
const studentCount = document.getElementById("studentCount");
const errorMessage = document.getElementById("errorMessage");
const successMessage = document.getElementById("successMessage");
const mercyButton = document.getElementById("mercyButton");
const mercyReport = document.getElementById("mercyReport");

function showMessage(element, message) {
    element.textContent = message;
    element.classList.remove("d-none");
}

function hideMessages() {
    errorMessage.textContent = "";
    errorMessage.classList.add("d-none");
    successMessage.textContent = "";
    successMessage.classList.add("d-none");
}

function displayStudents() {
    if (studentsList.length === 0) {
        studentsContainer.innerHTML = '<p class="empty-state" id="emptyStudents">No students have been added yet.</p>';
    } else {
        studentsContainer.innerHTML = studentsList.map((student, index) => `
            <article class="student-card">
                <h3>${escapeHTML(student.name)}</h3>
                <p>Subject 1: ${student.subject1.toFixed(2)}</p>
                <p>Subject 2: ${student.subject2.toFixed(2)}</p>
                <p>Subject 3: ${student.subject3.toFixed(2)}</p>
                <p>Attendance: ${student.attendance.toFixed(2)}%</p>
                <p class="student-average">Average: ${student.getAverage().toFixed(2)}</p>
            </article>
        `).join("");
    }

    studentCount.textContent = `${studentsList.length} ${studentsList.length === 1 ? "student" : "students"}`;
}

// Escape user-provided names before placing them inside HTML.
function escapeHTML(value) {
    return value.replace(/[&<>"']/g, function (character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };
        return characters[character];
    });
}

studentForm.addEventListener("submit", function (event) {
    event.preventDefault();
    hideMessages();

    try {
        const newStudent = new Student(
            studentNameInput.value,
            subject1Input.value,
            subject2Input.value,
            subject3Input.value,
            attendanceInput.value
        );

        studentsList.push(newStudent);
        displayStudents();
        studentForm.reset();
        mercyReport.innerHTML = '<p class="empty-state mb-0">A new student was added. Activate the committee to refresh the report.</p>';
        showMessage(successMessage, "Student added successfully.");
    } catch (error) {
        showMessage(errorMessage, error.message);
    }
});

mercyButton.addEventListener("click", function () {
    hideMessages();

    // Filter students whose average is from 40 to 49.
    const eligibleStudents = studentsList.filter(function (student) {
        const average = student.getAverage();
        return average >= 40 && average <= 49;
    });

    if (eligibleStudents.length === 0) {
        mercyReport.innerHTML = `
            <p class="report-summary mb-1">No eligible students found.</p>
            <p class="empty-state mb-0">There are no students with an average between 40 and 49.</p>
            <p class="mb-0 mt-2"><strong>General average after mercy:</strong> Not available</p>
        `;
        return;
    }

    // Add five mercy marks to each eligible student's average, without changing original grades.
    const studentsAfterMercy = eligibleStudents.map(function (student) {
        return {
            name: student.name,
            newAverage: Math.min(student.getAverage() + 5, 100)
        };
    });

    // Calculate the general average using reduce.
    const totalAverages = studentsAfterMercy.reduce(function (total, student) {
        return total + student.newAverage;
    }, 0);

    const generalAverage = totalAverages / studentsAfterMercy.length;

    const studentsHTML = studentsAfterMercy.map(function (student) {
        return `
            <li>
                <span>${escapeHTML(student.name)}</span>
                <span class="report-average">${student.newAverage.toFixed(2)} / 100</span>
            </li>
        `;
    }).join("");

    mercyReport.innerHTML = `
        <p class="report-summary">Eligible students: ${studentsAfterMercy.length}</p>
        <ul class="report-list">${studentsHTML}</ul>
        <p class="mb-0 mt-3"><strong>General average after mercy:</strong>
            <span class="report-average">${generalAverage.toFixed(2)} / 100</span>
        </p>
    `;
});
