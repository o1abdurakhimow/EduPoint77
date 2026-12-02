# PROYEKT HAQIDA

> Bu fayl loyihaning umumiy tavsifi, maqsadi, texnologiyalari va tuzilishi uchun.

---

## 1. UMUMIY MA'LUMOT

| Maydon | Qiymat |
|---|---|
| Loyiha nomi | **EduPoint** — o'quv markazi sayti va CRM tizimi |
| Maqsad | Ochiq landing sahifa + `/admin` boshqaruv paneli |
| Muallif / egasi | _(kiritilmagan)_ |
| Boshlangan sana | 2026-11-17 |
| Joriy holat | Ishlaydi: ko'p sahifali sayt Dark Futuristic dizaynda, CRM, baza va API tekshirilgan |
| Papka manzili | `wekh/` |

---

## 2. LOYIHA MAQSADI

EduPoint nomli zamonaviy o'quv markazi uchun kichik web-loyiha:

1. **Ochiq sayt** — alohida sahifalar: bosh sahifa, kurslar, biz haqimizda, ustozlar,
   onlayn to'lov va aloqa (ro'yxatdan o'tish formasi bilan).
2. **CRM tizimi** — `http://localhost:3000/admin` manzilida: dashboard, o'quvchilar,
   arizalar, kurslar, ustozlar va to'lovlarni boshqarish.

Saytdan yuborilgan ariza avtomatik CRM'ning "Arizalar" bo'limiga tushadi.

---

## 3. TEXNOLOGIYALAR

| Qatlam | Texnologiya |
|---|---|
| Frontend | HTML5, CSS3, sof JavaScript (build qadamisiz) |
| Backend | Node.js + Express 4 |
| Ma'lumotlar bazasi | SQLite (`node:sqlite`, Node.js ichida, `file: edupoint.db`) |
| Autentifikatsiya | Parol + sessiya cookie (`ADMIN_PAROL`, standart `admin123`) |

Tashqi paketlar: faqat `express`.

---

## 4. PAPKA TUZILISHI

Hozirgi holat (2026-11-17):

```
wekh/
├── .agents/
│   └── skills/
│       └── project-memory/
│           └── SKILL.md
├── node_modules/
├── public/
│   ├── index.html          # Bosh sahifa
│   ├── kurslar.html        # Kurslar, narxlar, FAQ
│   ├── biz-haqimizda.html  # Markaz haqida
│   ├── ustozlar.html       # Ustozlar
│   ├── onlayn-tolov.html   # Onlayn to'lov (qo'ng'iroq orqali)
│   ├── aloqa.html          # Aloqa + ro'yxatdan o'tish formasi
│   ├── admin.html          # CRM panel (6 bo'lim + kirish ekrani)
│   ├── icons.svg           # Umumiy SVG ikonkalar to'plami
│   ├── css/
│   │   ├── style.css       # Sayt uslublari
│   │   └── admin.css       # Panel uslublari
│   └── js/
│       ├── app.js          # Sayt skripti (barcha sahifalar uchun)
│       └── admin.js        # Panel skripti
├── db.js                   # SQLite jadvallari + boshlang'ich ma'lumotlar
├── server.js               # Express server va barcha API
├── package.json
├── edupoint.db             # Baza fayli (ishga tushirilganda yaratiladi)
├── README.md
├── freebuff.md
├── proyekt_haqida.md
├── tahlil.md
├── qilingan_ishlar.md
├── done.md
├── bug.md
└── audit.md
```

Git repozitoriysi hozircha yo'q.

---

## 5. ASOSIY FAYLLAR VA ULARNING VAZIFASI

| Fayl | Vazifasi |
|---|---|
| `server.js` | Port, autentifikatsiya, ochiq API, CRM API, statik fayllar |
| `db.js` | Jadvallar: `kurslar`, `ustozlar`, `oquvchilar`, `arizalar`, `tolovlar`; birinchi yurgizishda 4 kurs va 4 ustoz |
| `public/index.html` | Bosh sahifa: hero, kurslar, afzalliklar, qadamlar, to'lov bloki, fikrlar |
| `public/kurslar.html` | Barcha kurslar, to'lov tartibi, FAQ |
| `public/biz-haqimizda.html` | Markaz tarixi, ko'rsatkichlar, yondashuv, jarayon |
| `public/ustozlar.html` | Ustozlar va dars o'tish tartibi |
| `public/onlayn-tolov.html` | Onlayn to'lov uchun qo'ng'iroq bloki, usullar, qadamlar |
| `public/sharhlar.html` | O'quvchilar sharhlari: reyting, sahifalash, sharh yozishga havola |
| `public/testlar.html` | Onlayn testlar: yo'nalish tanlash, savollar, natija ekrani |
| `public/aloqa.html` | Aloqa kartalari va ro'yxatdan o'tish formasi |
| `public/icons.svg` | SVG `<symbol>` ikonkalar to'plami (emoji o'rniga) |
| `public/admin.html` | Kirish ekrani + Dashboard, O'quvchilar, Arizalar, Kurslar, Ustozlar, To'lovlar |
| `public/js/app.js` | Kurs/ustozlarni yuklash, forma, mobil menyu, sanoq animatsiyasi, nusxalash, navbar skroll holati, 3D tilt, parallaks, chatbot, sharhlar ro'yxati va sharh formasi |
| `public/js/testlar.js` | Testlar sahifasi: yo'nalishlar, savollar, natija va yuborish |
| `public/js/admin.js` | Kirish/chiqish, bo'limlar almashinuvi, jadvallar, umumiy modal-forma |

---

## 6. ISHGA TUSHIRISH USULI

```bash
npm install
npm start
```

- Sayt: http://localhost:3000
- CRM: http://localhost:3000/admin (parol: `admin123`)
- Port: `PORT` muhit o'zgaruvchisi bilan; parol: `ADMIN_PAROL`

---

## 7. TASHQI BOG'LANISHLAR / XIZMATLAR

Barcha ma'lumot lokal SQLite bazasida saqlanadi. Yagona tashqi xizmat — **Telegram Bot API**:
`TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` berilganda bot long polling bilan ishlaydi,
buyruqlarga javob beradi va yangi ariza/sharh/test natijasini administratorga yuboradi.

---

## 8. O'ZGARISHLAR TARIXI (tuzilish bo'yicha)

| Sana | O'zgarish |
|---|---|
| 2026-11-17 | Loyiha xotirasi hujjatlari to'plami yaratildi (kod hali yo'q) |
| 2026-11-17 | Papka daraxti haqiqiy holatga moslashtirildi (7 ta hujjat qo'shildi) |
| 2026-11-17 | EduPoint loyihasi yaratildi: server, baza, landing, CRM, README |
| 2026-11-24 | Sayt 6 ta alohida sahifaga bo'lindi; emoji o'rniga SVG ikonkalar; onlayn to'lov sahifasi qo'shildi |
| 2026-11-30 | Dizayn Dark Futuristic + Neon Glassmorphism uslubiga o'tkazildi; chatbot qo'shildi (yangi fayl yo'q) |
| 2026-12-01 | Telegram bot buyruqlar bilan to'ldirildi; sharhlar/testlar sahifalari va sharh formasi uslublari qo'shildi |
