<div dir="rtl">

# 🎓 نظام إدارة النتائج | Results Management System

تطبيق ويب تفاعلي لإدارة نتائج الطلاب. يجمع بين **واجهة مستخدم احترافية** (HTML + Bootstrap 5) و **محرك برمجي** (JavaScript OOP). يحمي النظام البيانات من الإدخال الخاطئ دون أن ينهار، ويطبّق **لجنة الرأفة** على الطلاب المتعثرين.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Bootstrap](https://img.shields.io/badge/Bootstrap_5-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)

---

## ✨ المميزات

- 🧑‍🎓 **إضافة الطلاب**: اسم الطالب ودرجات 3 مواد ونسبة الحضور.
- 🛡️ **حارس الأمان**: تحقق كامل من البيانات داخل الكلاس باستخدام `Private Fields (#)` و `set`.
- 🚨 **اصطياد الأخطاء**: تظهر رسائل الخطأ على الشاشة باللون الأحمر، ويتم تمييز الحقل الخاطئ.
- 📋 **قائمة الطلاب**: جدول يعرض الدرجات والمتوسط والحضور وحالة كل طالب (ناجح / متعثر / راسب).
- ❤️ **لجنة الرأفة**: `filter` ← `map` ← `reduce` مع تقرير نهائي مفصّل.
- 📊 **إحصائيات مباشرة**: إجمالي الطلاب، الناجحون، المتعثرون، متوسط الدفعة.
- ⚡ **مميزات إضافية**: بيانات تجريبية، حذف طالب، مسح الكل، الإضافة بزر `Enter`، منع تكرار الأسماء.
- 📱 **تصميم متجاوب** بالكامل ويدعم العربية (RTL).
- 🔒 **حماية من حقن HTML (XSS)** عند عرض الأسماء.

---

## 📁 هيكل المشروع

```
results-management-system/
├── index.html        ← واجهة المستخدم
├── css/
│   └── style.css     ← التنسيقات
├── js/
│   └── main.js       ← المنطق البرمجي (Class + DOM + Array Methods)
├── README.md
├── LICENSE
└── .gitignore
```

---

## 🧠 المفاهيم البرمجية المطبّقة

| المتطلب | طريقة التنفيذ |
|---|---|
| **الكبسلة (Encapsulation)** | الحقول `#name`, `#subject1`, `#subject2`, `#subject3`, `#attendance` |
| **حارس الأمان (set)** | يرمي `throw new Error(...)` إذا كانت القيمة فارغة أو أقل من 0 أو أكبر من 100 |
| **DOM** | `getElementById` لكل الحقول والأزرار والصناديق |
| **try / catch** | داخل `addStudentBtn.onclick`، والخطأ يُعرض في `#errorBox` |
| **مصفوفة الطلاب** | `const studentsList = []` + `push` |
| **Filter** | الطلاب الذين متوسطهم من 40 إلى 49 |
| **Map** | إضافة 5 درجات رأفة لكل متوسط |
| **Reduce** | جمع المتوسطات الجديدة ثم حساب المتوسط العام (مع منع القسمة على صفر) |
| **Template Literals** | بناء HTML التقرير باستخدام `${}` |

### مثال على حارس الأمان

```javascript
set subject1(value) {
    this.#subject1 = Student.#validateScore(value, "درجة الرياضيات", "subject1");
}

static #validateScore(value, label, field) {
    if (value === "" || value === null || value === undefined)
        throw new Error(`لا يمكن ترك حقل "${label}" فارغاً`);
    const number = Number(value);
    if (number < 0 || number > 100)
        throw new Error(`قيمة "${label}" يجب أن تكون بين 0 و 100`);
    return number;
}
```

---

## 🚀 طريقة التشغيل

**الطريقة 1:** افتح ملف `index.html` مباشرة في المتصفح.

**الطريقة 2:** استخدم إضافة **Live Server** في VS Code.

> ملاحظة: التطبيق يحمّل Bootstrap والخطوط من CDN، لذلك يحتاج اتصالاً بالإنترنت ليظهر التصميم كاملاً.

---

## 🌐 الرفع على GitHub و GitHub Pages

```bash
git init
git add .
git commit -m "Initial commit: Results Management System"
git branch -M main
git remote add origin https://github.com/USERNAME/results-management-system.git
git push -u origin main
```

لنشر الموقع مجاناً:
1. افتح الريبو على GitHub ثم **Settings** ← **Pages**.
2. من **Source** اختر `Deploy from a branch`.
3. اختر الفرع `main` والمجلد `/ (root)` ثم **Save**.
4. سيكون موقعك متاحاً خلال دقيقة على:
   `https://USERNAME.github.io/results-management-system/`

---

## 🧪 سيناريوهات الاختبار

| الإدخال | النتيجة المتوقعة |
|---|---|
| ترك اسم الطالب فارغاً | ❌ "من فضلك أدخل اسم الطالب..." |
| درجة = `120` أو `-5` | ❌ "القيمة يجب أن تكون بين 0 و 100" |
| ترك حقل درجة فارغاً | ❌ "لا يمكن ترك الحقل فارغاً" |
| بيانات صحيحة | ✅ يُضاف الطالب للقائمة وتُفرّغ الحقول |
| لجنة الرأفة بدون طلاب متعثرين | ✅ تقرير "لا يوجد طلاب متعثرون" بدون قسمة على صفر |

---

## 📄 الترخيص

المشروع مرخّص تحت رخصة [MIT](LICENSE).

</div>
