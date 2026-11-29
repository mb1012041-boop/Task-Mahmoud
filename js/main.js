"use strict";

/* =========================================================
   نظام إدارة النتائج - main.js
   ---------------------------------------------------------
   1) كلاس Student مع الكبسلة (Private Fields #) و "حارس الأمان" (set)
   2) التفاعل مع الشاشة (DOM) واصطياد الأخطاء (try / catch)
   3) لجنة الرأفة (filter / map / reduce + Template Literals)
   ========================================================= */


/* =========================================================
   الخطوة 2: الكلاس Student - الكبسلة وحماية البيانات
   ========================================================= */
class Student {
    // الحقول المخفية (Private Fields) - لا يمكن الوصول لها من خارج الكلاس
    #name = "";
    #subject1 = 0;
    #subject2 = 0;
    #subject3 = 0;
    #attendance = 0;

    static SUBJECTS = ["الرياضيات", "العلوم", "اللغة العربية"];
    static MIN_SCORE = 0;
    static MAX_SCORE = 100;

    constructor(name, subject1, subject2, subject3, attendance) {
        // كل عملية إسناد هنا تمر على "حارس الأمان" (set) تلقائياً
        this.name = name;
        this.subject1 = subject1;
        this.subject2 = subject2;
        this.subject3 = subject3;
        this.attendance = attendance;
    }

    /**
     * حارس الأمان: يتحقق من أن القيمة غير فارغة، ورقم صالح، وبين 0 و 100
     * @param {*} value     القيمة المدخلة
     * @param {string} label اسم الحقل (يظهر في رسالة الخطأ)
     * @param {string} field معرّف الحقل (لتمييزه على الشاشة)
     */
    static #validateScore(value, label, field) {
        if (value === undefined || value === null || String(value).trim() === "") {
            throw new Error(`لا يمكن ترك حقل "${label}" فارغاً، من فضلك أدخل قيمة.`, { cause: field });
        }

        const number = Number(value);

        if (!Number.isFinite(number)) {
            throw new Error(`قيمة "${label}" يجب أن تكون رقماً صالحاً.`, { cause: field });
        }

        if (number < Student.MIN_SCORE || number > Student.MAX_SCORE) {
            throw new Error(
                `قيمة "${label}" يجب أن تكون بين ${Student.MIN_SCORE} و ${Student.MAX_SCORE}، والقيمة المدخلة هي (${number}).`,
                { cause: field }
            );
        }

        return number;
    }

    /* ---------- الاسم ---------- */
    set name(value) {
        const cleanName = String(value ?? "").trim().replace(/\s+/g, " ");

        if (cleanName === "") {
            throw new Error("من فضلك أدخل اسم الطالب، لا يمكن ترك الحقل فارغاً.", { cause: "name" });
        }
        if (cleanName.length < 3) {
            throw new Error("اسم الطالب قصير جداً، يجب ألا يقل عن 3 أحرف.", { cause: "name" });
        }
        if (!/^[\p{L}\s.'-]+$/u.test(cleanName)) {
            throw new Error("اسم الطالب يجب أن يحتوي على حروف فقط (بدون أرقام أو رموز).", { cause: "name" });
        }

        this.#name = cleanName;
    }

    get name() {
        return this.#name;
    }

    /* ---------- درجات المواد ---------- */
    set subject1(value) {
        this.#subject1 = Student.#validateScore(value, `درجة ${Student.SUBJECTS[0]}`, "subject1");
    }

    get subject1() {
        return this.#subject1;
    }

    set subject2(value) {
        this.#subject2 = Student.#validateScore(value, `درجة ${Student.SUBJECTS[1]}`, "subject2");
    }

    get subject2() {
        return this.#subject2;
    }

    set subject3(value) {
        this.#subject3 = Student.#validateScore(value, `درجة ${Student.SUBJECTS[2]}`, "subject3");
    }

    get subject3() {
        return this.#subject3;
    }

    /* ---------- نسبة الحضور ---------- */
    set attendance(value) {
        this.#attendance = Student.#validateScore(value, "نسبة الحضور", "attendance");
    }

    get attendance() {
        return this.#attendance;
    }

    /* ---------- خصائص محسوبة ---------- */
    get grades() {
        return [this.#subject1, this.#subject2, this.#subject3];
    }

    get average() {
        const total = this.grades.reduce((sum, grade) => sum + grade, 0);
        return total / this.grades.length;
    }

    get status() {
        const avg = this.average;
        if (avg >= 50) return { label: "ناجح", cls: "status-pass" };
        if (avg >= 40) return { label: "متعثر", cls: "status-mercy" };
        return { label: "راسب", cls: "status-fail" };
    }
}


/* =========================================================
   أدوات مساعدة
   ========================================================= */

// حماية من حقن HTML عند عرض النصوص على الشاشة
const escapeHTML = (text) =>
    String(text).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[ch]);

// تنسيق الأرقام: الأعداد الصحيحة كما هي، والكسور برقمين عشريين
const formatNumber = (num) => (Number.isInteger(num) ? String(num) : num.toFixed(2));

// لون شريط الحضور حسب النسبة
const attendanceColor = (value) => {
    if (value >= 75) return "#10b981";
    if (value >= 50) return "#f59e0b";
    return "#ef4444";
};


/* =========================================================
   الخطوة 3: التفاعل مع الشاشة (DOM) واصطياد الأخطاء
   ========================================================= */

// سلة حفظ الطلاب
const studentsList = [];

// الإمساك بعناصر الشاشة
const nameInput = document.getElementById("studentName");
const subject1Input = document.getElementById("subject1");
const subject2Input = document.getElementById("subject2");
const subject3Input = document.getElementById("subject3");
const attendanceInput = document.getElementById("attendance");

const addStudentBtn = document.getElementById("addStudentBtn");
const mercyBtn = document.getElementById("mercyBtn");
const demoBtn = document.getElementById("demoBtn");
const clearBtn = document.getElementById("clearBtn");

const errorBox = document.getElementById("errorBox");
const successBox = document.getElementById("successBox");
const studentsBox = document.getElementById("studentsBox");
const reportBox = document.getElementById("reportBox");

const listCount = document.getElementById("listCount");
const statTotal = document.getElementById("statTotal");
const statPassed = document.getElementById("statPassed");
const statStruggling = document.getElementById("statStruggling");
const statAverage = document.getElementById("statAverage");
const yearEl = document.getElementById("year");

// ربط معرّف الحقل بعنصر الإدخال (لتمييز الحقل الخاطئ باللون الأحمر)
const fieldInputs = {
    name: nameInput,
    subject1: subject1Input,
    subject2: subject2Input,
    subject3: subject3Input,
    attendance: attendanceInput
};

let successTimer = null;
let newRowIndex = -1;


/* ---------- عرض الرسائل ---------- */
function clearMessages() {
    errorBox.innerHTML = "";
    successBox.innerHTML = "";
    Object.values(fieldInputs).forEach((input) => input.classList.remove("is-invalid"));
}

function showError(message, field) {
    successBox.innerHTML = "";
    errorBox.innerHTML = `<i class="bi bi-exclamation-octagon-fill"></i><span>${escapeHTML(message)}</span>`;

    // إعادة تشغيل حركة الاهتزاز
    errorBox.classList.remove("shake");
    void errorBox.offsetWidth;
    errorBox.classList.add("shake");

    // تمييز الحقل الذي به الخطأ
    if (field && fieldInputs[field]) {
        fieldInputs[field].classList.add("is-invalid");
        fieldInputs[field].focus();
    }
}

function showSuccess(message) {
    errorBox.innerHTML = "";
    successBox.innerHTML = `<i class="bi bi-check-circle-fill"></i><span>${escapeHTML(message)}</span>`;

    clearTimeout(successTimer);
    successTimer = setTimeout(() => {
        successBox.innerHTML = "";
    }, 3500);
}


/* ---------- عرض قائمة الطلاب ---------- */
function renderStudents() {
    listCount.textContent = studentsList.length;

    if (studentsList.length === 0) {
        studentsBox.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon"><i class="bi bi-people"></i></div>
                <h3>لا يوجد طلاب بعد</h3>
                <p>ابدأ بإضافة أول طالب من النموذج، أو جرّب زر "بيانات تجريبية".</p>
            </div>`;
        return;
    }

    const rows = studentsList.map((student, index) => {
        const status = student.status;
        const gradesCells = student.grades
            .map((grade) => `<td class="text-center">${formatNumber(grade)}</td>`)
            .join("");

        return `
            <tr class="${index === newRowIndex ? "row-new" : ""}">
                <td class="text-muted">${index + 1}</td>
                <td>
                    <div class="student-cell">
                        <span class="avatar">${escapeHTML(student.name.charAt(0))}</span>
                        <span class="fw-semibold">${escapeHTML(student.name)}</span>
                    </div>
                </td>
                ${gradesCells}
                <td class="text-center">
                    <div class="attendance">
                        <span>${formatNumber(student.attendance)}%</span>
                        <div class="attendance-bar">
                            <div class="attendance-fill" style="width:${student.attendance}%; background:${attendanceColor(student.attendance)}"></div>
                        </div>
                    </div>
                </td>
                <td class="text-center fw-bold">${formatNumber(student.average)}</td>
                <td class="text-center"><span class="status-badge ${status.cls}">${status.label}</span></td>
                <td class="text-center">
                    <button type="button" class="btn-delete" data-index="${index}" title="حذف الطالب" aria-label="حذف ${escapeHTML(student.name)}">
                        <i class="bi bi-trash3"></i>
                    </button>
                </td>
            </tr>`;
    }).join("");

    studentsBox.innerHTML = `
        <div class="table-responsive">
            <table class="table students-table align-middle">
                <thead>
                    <tr>
                        <th>#</th>
                        <th>اسم الطالب</th>
                        <th class="text-center">${Student.SUBJECTS[0]}</th>
                        <th class="text-center">${Student.SUBJECTS[1]}</th>
                        <th class="text-center">${Student.SUBJECTS[2]}</th>
                        <th class="text-center">الحضور</th>
                        <th class="text-center">المتوسط</th>
                        <th class="text-center">الحالة</th>
                        <th></th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>`;

    newRowIndex = -1;
}


/* ---------- تحديث الإحصائيات ---------- */
function updateStats() {
    const total = studentsList.length;
    const passed = studentsList.filter((s) => s.average >= 50).length;
    const struggling = studentsList.filter((s) => s.average >= 40 && s.average < 50).length;
    const classAverage = total > 0
        ? studentsList.reduce((sum, s) => sum + s.average, 0) / total
        : null;

    statTotal.textContent = total;
    statPassed.textContent = passed;
    statStruggling.textContent = struggling;
    statAverage.textContent = classAverage === null ? "—" : formatNumber(classAverage);
}


/* ---------- حالة التقرير الافتراضية ---------- */
function resetReport() {
    reportBox.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon amber"><i class="bi bi-clipboard2-pulse"></i></div>
            <h3>لم يتم تفعيل لجنة الرأفة بعد</h3>
            <p>اضغط على زر "تفعيل لجنة الرأفة" لاستخراج الطلاب المتعثرين (متوسط من 40 إلى 49) وإضافة 5 درجات لكل منهم.</p>
        </div>`;
}


/* ---------- تحديث الواجهة بالكامل ---------- */
function refreshUI() {
    renderStudents();
    updateStats();
    resetReport();
}

function resetForm() {
    Object.values(fieldInputs).forEach((input) => {
        input.value = "";
    });
    nameInput.focus();
}


/* ---------- زر "إضافة طالب" ---------- */
addStudentBtn.onclick = function () {
    clearMessages();

    try {
        // محاولة تخليق كائن جديد - حارس الأمان سيرمي خطأ لو البيانات غير صحيحة
        const student = new Student(
            nameInput.value,
            subject1Input.value,
            subject2Input.value,
            subject3Input.value,
            attendanceInput.value
        );

        // منع تكرار نفس الطالب
        const isDuplicate = studentsList.some((s) => s.name === student.name);
        if (isDuplicate) {
            throw new Error(`الطالب "${student.name}" مسجل بالفعل في القائمة.`, { cause: "name" });
        }

        // نجحت العملية
        studentsList.push(student);
        newRowIndex = studentsList.length - 1;

        refreshUI();
        resetForm();
        showSuccess(`تمت إضافة الطالب "${student.name}" بنجاح — المتوسط: ${formatNumber(student.average)}`);
    } catch (error) {
        // اصطياد الخطأ الذي رماه حارس الأمان وعرضه على الشاشة
        showError(error.message, error.cause);
    }
};


/* =========================================================
   الخطوة 4: لجنة الرأفة (filter / map / reduce)
   ========================================================= */
const MERCY_POINTS = 5;

mercyBtn.onclick = function () {
    clearMessages();

    if (studentsList.length === 0) {
        showError("لا يوجد طلاب في القائمة بعد، أضف طلاباً أولاً ثم فعّل لجنة الرأفة.");
        return;
    }

    // 1) Filter: الطلاب الذين متوسطهم بين 40 و 49 (أقل من 50 لتغطية الكسور مثل 49.67)
    const strugglingStudents = studentsList.filter(
        (student) => student.average >= 40 && student.average < 50
    );

    // 2) Map: إضافة 5 درجات رأفة لمتوسط كل طالب
    const studentsAfterMercy = strugglingStudents.map((student) => ({
        name: student.name,
        oldAverage: student.average,
        newAverage: student.average + MERCY_POINTS
    }));

    // 3) Reduce: مجموع المتوسطات الجديدة ثم القسمة على العدد (مع منع القسمة على صفر)
    const count = studentsAfterMercy.length;
    const totalAfterMercy = studentsAfterMercy.reduce((sum, s) => sum + s.newAverage, 0);
    const overallAverage = count > 0 ? totalAfterMercy / count : 0;

    // 4) الطباعة على الشاشة
    renderReport(studentsAfterMercy, count, overallAverage);
    document.getElementById("reportSection").scrollIntoView({ behavior: "smooth", block: "start" });
};


function renderReport(studentsAfterMercy, count, overallAverage) {
    const reportDate = new Date().toLocaleString("ar-EG", {
        dateStyle: "long",
        timeStyle: "short"
    });

    // لا يوجد طلاب متعثرون
    if (count === 0) {
        reportBox.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon green"><i class="bi bi-emoji-smile"></i></div>
                <h3>لا يوجد طلاب متعثرون 🎉</h3>
                <p>تمت مراجعة ${studentsList.length} طالب، ولا يوجد أي طالب متوسطه بين 40 و 49. المتوسط العام بعد الرأفة: 0</p>
            </div>`;
        return;
    }

    const passedAfterMercy = studentsAfterMercy.filter((s) => s.newAverage >= 50).length;

    const namesChips = studentsAfterMercy
        .map((s) => `<span class="name-chip"><i class="bi bi-person-fill"></i>${escapeHTML(s.name)}</span>`)
        .join("");

    const tableRows = studentsAfterMercy.map((s, i) => {
        const nowPassed = s.newAverage >= 50;
        return `
            <tr>
                <td class="text-muted">${i + 1}</td>
                <td class="fw-semibold">${escapeHTML(s.name)}</td>
                <td class="text-center">${formatNumber(s.oldAverage)}</td>
                <td class="text-center grade-up">+${MERCY_POINTS}</td>
                <td class="text-center fw-bold">${formatNumber(s.newAverage)}</td>
                <td class="text-center">
                    <span class="status-badge ${nowPassed ? "status-pass" : "status-mercy"}">
                        ${nowPassed ? "ناجح بعد الرأفة" : "ما زال متعثراً"}
                    </span>
                </td>
            </tr>`;
    }).join("");

    reportBox.innerHTML = `
        <div class="report-meta">
            <span><i class="bi bi-calendar3"></i> تاريخ التقرير: ${reportDate}</span>
            <span><i class="bi bi-people"></i> تمت مراجعة ${studentsList.length} طالب</span>
        </div>

        <div class="row g-3">
            <div class="col-md-4">
                <div class="report-stat s-count">
                    <div class="r-label"><i class="bi bi-person-exclamation"></i> عدد الطلاب المتعثرين</div>
                    <div class="r-value">${count}</div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="report-stat s-bonus">
                    <div class="r-label"><i class="bi bi-heart-fill"></i> نجحوا بعد الرأفة</div>
                    <div class="r-value">${passedAfterMercy} <small class="fs-6 text-muted fw-semibold">من ${count}</small></div>
                </div>
            </div>
            <div class="col-md-4">
                <div class="report-stat s-avg">
                    <div class="r-label"><i class="bi bi-graph-up"></i> المتوسط العام بعد الرأفة</div>
                    <div class="r-value">${formatNumber(overallAverage)}</div>
                </div>
            </div>
        </div>

        <h3 class="report-section-title"><i class="bi bi-person-lines-fill text-warning"></i> أسماء الطلاب المستفيدين</h3>
        <div class="names-wrap">${namesChips}</div>

        <h3 class="report-section-title"><i class="bi bi-table text-primary"></i> تفاصيل الدرجات</h3>
        <div class="report-table-wrap">
            <div class="table-responsive">
                <table class="table students-table align-middle">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>اسم الطالب</th>
                            <th class="text-center">المتوسط قبل</th>
                            <th class="text-center">درجات الرأفة</th>
                            <th class="text-center">المتوسط بعد</th>
                            <th class="text-center">النتيجة</th>
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
            </div>
        </div>`;
}


/* =========================================================
   مميزات إضافية
   ========================================================= */

// حذف طالب (تفويض الأحداث على صندوق القائمة)
studentsBox.onclick = function (event) {
    const deleteBtn = event.target.closest("[data-index]");
    if (!deleteBtn) return;

    const index = Number(deleteBtn.dataset.index);
    const [removed] = studentsList.splice(index, 1);

    clearMessages();
    refreshUI();
    if (removed) showSuccess(`تم حذف الطالب "${removed.name}" من القائمة.`);
};

// تحميل بيانات تجريبية
demoBtn.onclick = function () {
    clearMessages();

    const demoData = [
        ["أحمد محمد", 85, 90, 78, 95],
        ["سارة علي", 45, 42, 50, 88],
        ["محمود حسن", 38, 44, 47, 70],
        ["مريم خالد", 92, 88, 95, 100],
        ["يوسف إبراهيم", 30, 25, 35, 60],
        ["نور الهدى", 48, 47, 49, 85],
        ["عمر طارق", 60, 55, 52, 80]
    ];

    let added = 0;

    try {
        demoData.forEach(([name, s1, s2, s3, att]) => {
            if (studentsList.some((s) => s.name === name)) return;
            studentsList.push(new Student(name, s1, s2, s3, att));
            added++;
        });

        refreshUI();
        showSuccess(added > 0
            ? `تم تحميل ${added} طلاب تجريبيين بنجاح.`
            : "البيانات التجريبية محمّلة بالفعل.");
    } catch (error) {
        showError(error.message, error.cause);
    }
};

// مسح كل الطلاب
clearBtn.onclick = function () {
    clearMessages();

    if (studentsList.length === 0) {
        showError("القائمة فارغة بالفعل، لا يوجد ما يمكن مسحه.");
        return;
    }

    if (confirm("هل أنت متأكد من مسح جميع الطلاب؟")) {
        studentsList.length = 0;
        refreshUI();
        showSuccess("تم مسح جميع الطلاب.");
    }
};

// الإضافة بزر Enter + إزالة اللون الأحمر عند الكتابة
Object.values(fieldInputs).forEach((input) => {
    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            addStudentBtn.click();
        }
    });

    input.addEventListener("input", () => input.classList.remove("is-invalid"));
});


/* ---------- التشغيل الأولي ---------- */
yearEl.textContent = new Date().getFullYear();
refreshUI();
