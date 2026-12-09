# dastyar-kelas-web

دستیار مدیریت کلاس — وب‌اپ PWA فارسی (بدون build).

## ساختار فایل‌ها
- `index.html` — پوسته و ترتیب بارگذاری
- `styles.css` — همهٔ استایل‌ها
- `core.js` — داده، ذخیره‌سازی، ابزارها، ناوبری، داشبورد، دیالوگ‌ها
- `students.js` — دانش‌آموزان
- `exams-attendance.js` — آزمون‌ها، برنامهٔ درسی/هفتگی، حضور و غیاب، تقویم
- `activities.js` — گروه‌ها، روزنامهٔ دیواری، آزمونک، رفتار، دیدار، کارنامهٔ توصیفی
- `reports.js` — عملکرد، ZIP/PNG، پیام والدین، گزارش‌ها
- `settings-sync.js` — تنظیمات، همگام‌سازی گیت‌هاب، اکسل
- `print-voice.js` — چاپ و فرمان صوتی
- `main.js` — شروع برنامه

ترتیب `<script>` در `index.html` مهم است. با هر تغییر، `SW_VERSION` در `sw.js` را بالا ببرید.

## تست‌ها
`node tests/app-smoke.cjs` و `node tests/print-layout.cjs` (نیاز به Playwright).
