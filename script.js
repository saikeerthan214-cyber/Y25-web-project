/********************************
 INITIAL STUDENT DATA
*********************************/
let students = JSON.parse(localStorage.getItem("students"));

if (!students) {
    students = [];
    for (let i = 1; i <= 90; i++) {
        let roll = "25000" + String(i).padStart(5, "0");
        students.push({ roll, password: "student123" });
    }
    localStorage.setItem("students", JSON.stringify(students));
}

const subjects = ["Maths", "Physics", "Chemistry", "CS", "English"];

/********************************
 SAFE SUBMISSION FETCH
*********************************/
function getSubmission(key) {
    let raw = localStorage.getItem(key);
    if (!raw) return null;

    try {
        let parsed = JSON.parse(raw);
        if (parsed && parsed.submitted) return parsed;
    } catch {
        return {
            submitted: true,
            file: raw,
            fileName: "Uploaded File",
            submittedAt: "Earlier submission"
        };
    }
    return null;
}

/********************************
 STUDENT LOGIN
*********************************/
function studentLogin() {
    let roll = loginRoll.value.trim();
    let pass = loginPass.value;

    let found = students.find(s => s.roll === roll && s.password === pass);
    if (!found) {
        loginMsg.innerHTML = "Invalid Login";
        return;
    }

    sessionStorage.setItem("studentRoll", roll);
    window.location.href = "subjects.html";
}

/********************************
 LOGOUT
*********************************/
function logout() {
    sessionStorage.clear();
    window.location.href = "index.html";
}

/********************************
 SUBJECT SELECTION
*********************************/
function openSubject(subject) {
    sessionStorage.setItem("subject", subject);
    window.location.href = "assignments.html";
}

/********************************
 STUDENT ASSIGNMENTS PAGE
*********************************/
document.addEventListener("DOMContentLoaded", () => {
    let box = document.getElementById("studentAssignmentBox");
    if (!box) return;

    let roll = sessionStorage.getItem("studentRoll");
    let subject = sessionStorage.getItem("subject");

    if (!roll || !subject) {
        box.innerHTML = "Session expired. Login again.";
        return;
    }

    box.innerHTML = `<h2>${subject} Assignments</h2>`;

    for (let i = 1; i <= 5; i++) {
        let key = `${roll}_${subject}_A${i}`;
        let submission = getSubmission(key);
        let submitted = !!submission;

        let marks = localStorage.getItem(`${key}_marks`);
        let remark = localStorage.getItem(`${key}_remark`);

        box.innerHTML += `
        <div class="submission-card">
            <p><strong>Assignment ${i}</strong></p>
            <p class="status-line">
                Status: ${submitted ? "✅ Submitted" : "❌ Not Submitted"}
            </p>

            ${
                submitted
                ? `
                    <p>File: ${submission.fileName}</p>
                    <p>Submitted At: ${submission.submittedAt}</p>
                    <button onclick="viewFile('${submission.file}')">📄 View File</button>
                  `
                : `<input type="file" onchange="submitAssignment('${key}', this)">`
            }

            <p><strong>Marks:</strong> ${marks ? marks + "/25" : "Not graded yet"}</p>
            <p><strong>Remarks:</strong> ${remark || "Pending"}</p>
        </div>`;
    }
});

/********************************
 SUBMIT ASSIGNMENT (INSTANT STATUS)
*********************************/
function submitAssignment(key, input) {
    let file = input.files[0];
    if (!file) return;

    let card = input.closest(".submission-card");
    card.querySelector(".status-line").innerHTML = "Status: ✅ Submitted";
    input.disabled = true;

    let reader = new FileReader();
    reader.onload = () => {
        let submission = {
            submitted: true,
            file: reader.result,
            fileName: file.name,
            submittedAt: new Date().toLocaleString()
        };

        localStorage.setItem(key, JSON.stringify(submission));
        setTimeout(() => location.reload(), 500);
    };
    reader.readAsDataURL(file);
}

/********************************
 TEACHER LOGIN
*********************************/
function teacherLogin() {
    if (teacherUser.value === "teacher" && teacherPass.value === "admin123") {
        window.location.href = "grade.html";
    } else {
        loginMsg.innerHTML = "Invalid Login";
    }
}

/********************************
 LOAD STUDENTS + SUBJECTS
*********************************/
document.addEventListener("DOMContentLoaded", () => {
    let studentSelect = document.getElementById("studentSelect");
    let subjectSelect = document.getElementById("subjectSelect");

    if (studentSelect) {
        students.forEach(s => {
            let opt = document.createElement("option");
            opt.value = s.roll;
            opt.textContent = s.roll;
            studentSelect.appendChild(opt);
        });
    }

    if (subjectSelect) {
        subjects.forEach(sub => {
            let opt = document.createElement("option");
            opt.value = sub;
            opt.textContent = sub;
            subjectSelect.appendChild(opt);
        });
    }
});

/********************************
 TEACHER VIEW ASSIGNMENTS
*********************************/
function showStudentAssignments() {
    let roll = studentSelect.value;
    let subject = subjectSelect.value;
    let box = teacherAssignmentBox;

    if (!roll || !subject) return;

    box.innerHTML = `<h2>${subject} Assignments</h2>`;

    for (let i = 1; i <= 5; i++) {
        let key = `${roll}_${subject}_A${i}`;
        let submission = getSubmission(key);
        let submitted = !!submission;

        box.innerHTML += `
        <div class="grade-card">
            <p><strong>Assignment ${i}</strong></p>
            <p>Status: ${submitted ? "Submitted ✅" : "Not Submitted ❌"}</p>

            ${
                submitted
                ? `
                    <p>File: ${submission.fileName}</p>
                    <p>Submitted At: ${submission.submittedAt}</p>
                    <button onclick="viewFile('${submission.file}')">📄 View File</button>
                  `
                : `<p style="color:#b91c1c;">No file uploaded yet</p>`
            }

            <input type="number" id="m${i}" min="0" max="25" placeholder="Marks (0–25)">
            <textarea id="r${i}" placeholder="Remarks"></textarea>

            <button onclick="saveGrade('${key}', ${i})">Save Grade</button>
        </div>`;
    }
}

/********************************
 SAVE GRADE
*********************************/
function saveGrade(key, i) {
    let marks = document.getElementById(`m${i}`).value;
    let remark = document.getElementById(`r${i}`).value;

    if (marks === "" || marks < 0 || marks > 25) {
        alert("Marks must be between 0 and 25");
        return;
    }

    localStorage.setItem(`${key}_marks`, marks);
    localStorage.setItem(`${key}_remark`, remark);
    alert("Grade Saved");
}

/********************************
 STUDENT RESULTS
*********************************/
document.addEventListener("DOMContentLoaded", () => {
    let box = document.getElementById("resultBox");
    if (!box) return;

    let roll = sessionStorage.getItem("studentRoll");
    if (!roll) return;

    subjects.forEach(sub => {
        box.innerHTML += `<h3>${sub}</h3>`;
        for (let i = 1; i <= 5; i++) {
            let key = `${roll}_${sub}_A${i}`;
            let marks = localStorage.getItem(`${key}_marks`);
            let remark = localStorage.getItem(`${key}_remark`);

            box.innerHTML += `
            <p>
                Assignment ${i}: 
                ${marks ? marks + "/25" : "Not graded"} |
                ${remark || "Pending"}
            </p>`;
        }
    });
});

/********************************
 VIEW FILE (BLOB PDF VIEWER)
*********************************/
function viewFile(base64Data) {
    const parts = base64Data.split(',');
    const mime = parts[0].match(/:(.*?);/)[1];
    const bstr = atob(parts[1]);

    let n = bstr.length;
    let u8arr = new Uint8Array(n);
    while (n--) {
        u8arr[n] = bstr.charCodeAt(n);
    }

    const blob = new Blob([u8arr], { type: mime });
    const url = URL.createObjectURL(blob);

    window.open(url, '_blank');
}
