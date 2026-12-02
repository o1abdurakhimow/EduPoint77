# EduPoint — o'quv markazi sayti va CRM

EduPoint uchun kichik, lekin to'liq ishlaydigan web-loyiha: ko'p sahifali ochiq sayt va
`/admin` manzilidagi boshqaruv paneli (CRM). Barcha interfeys o'zbek tilida.

## Ishga tushirish

```bash
npm install
npm start
```

- Sayt: http://localhost:3000
- CRM: http://localhost:3000/admin
- Standart parol: `admin123` (o'zgartirish: `ADMIN_PAROL` muhit o'zgaruvchisi)

```bash
# Windows (bash)
ADMIN_PAROL=yangiParol npm start
```

Portni o'zgartirish: `PORT=4000 npm start`

## Texnologiyalar

- **Backend:** Node.js + Express
- **Ma'lumotlar bazasi:** SQLite (`node:sqlite`, alohida o'rnatish kerak emas) — `edupoint.db`
- **Frontend:** oddiy HTML, CSS, JavaScript (build qadamisiz)

## Sayt sahifalari

| Manzil | Sahifa |
|---|---|
| `/` | Bosh sahifa — qisqa tanishtiruv, kurslar, qadamlar, to'lov bloki |
| `/kurslar` | Barcha kurslar, to'lov tartibi, tez-tez so'raladigan savollar |
| `/biz-haqimizda` | Markaz, yondashuv va o'quv jarayoni |
| `/ustozlar` | Ustozlar va dars o'tish tartibi |
| `/onlayn-tolov` | Onlayn to'lov: telefon orqali murojaat va qadamlar |
| `/sharhlar` | O'quvchilar sharhlari: reyting, sahifalash, sharh yozish havolasi |
| `/testlar` | Onlayn testlar: yo'nalish tanlash, savollar va darhol natija |
| `/aloqa` | Aloqa ma'lumotlari va ro'yxatdan o'tish formasi |

Saytdan yuborilgan ariza darhol bazaga yoziladi va CRM'ning "Arizalar" bo'limida ko'rinadi.

Onlayn to'lov hozircha to'lov shlyuzi emas: foydalanuvchi ko'rsatilgan raqamga qo'ng'iroq
qiladi va operator to'lovni kelishib tasdiqlaydi.

Bosh sahifadagi forma orqali yuborilgan sharh darhol `/sharhlar` sahifasida ko'rinadi va
Telegram orqali administratorga xabar qilinadi. Onlayn test natijalari ham Telegram'ga yuboriladi.

## Telegram bot

`.env` faylida `TELEGRAM_BOT_TOKEN` va `TELEGRAM_CHAT_ID` bo'lsa, bot avtomatik ishga tushadi
(long polling) va quyidagi buyruqlarga javob beradi:

`/start`, `/kurslar`, `/narxlar`, `/ustozlar`, `/aloqa`, `/testlar`, `/yordam`

Yangi ariza, sharh va test natijasi `TELEGRAM_CHAT_ID` ga xabar sifatida keladi. Bot havolasi
sayt footerida va bosh sahifada avtomatik ko'rsatiladi.

## CRM imkoniyatlari

| Bo'lim | Imkoniyat |
|---|---|
| Dashboard | O'quvchilar, arizalar, to'lovlar statistikasi, oxirgi arizalar |
| O'quvchilar | Ro'yxat, qo'shish, tahrirlash, o'chirish |
| Arizalar | Saytdan kelgan arizalar, holatni o'zgartirish, o'chirish |
| Kurslar | Qo'shish, tahrirlash, o'chirish |
| Ustozlar | Qo'shish, tahrirlash, o'chirish |
| To'lovlar | To'lov qayd etish, ro'yxat, o'chirish |

Ariza holatlari: `Yangi` → `Aloqada` → `Qabul qilindi` / `Rad etildi`.

## Ma'lumotlar bazasi jadvallari

`kurslar`, `ustozlar`, `oquvchilar`, `arizalar`, `tolovlar`, `sharhlar`, `test_natijalari`

Birinchi ishga tushirishda 4 ta kurs va 4 ta ustoz avtomatik qo'shiladi.

## Fayl tuzilishi

```
wekh/
├── server.js              # Express server va API
├── db.js                  # SQLite jadvallari va boshlang'ich ma'lumotlar
├── public/
│   ├── index.html         # Bosh sahifa
│   ├── kurslar.html       # Kurslar va narxlar
│   ├── biz-haqimizda.html # Markaz haqida
│   ├── ustozlar.html      # Ustozlar
│   ├── onlayn-tolov.html  # Onlayn to'lov (qo'ng'iroq orqali)
│   ├── sharhlar.html      # O'quvchilar sharhlari
│   ├── testlar.html       # Onlayn testlar
│   ├── aloqa.html         # Aloqa va ro'yxatdan o'tish
│   ├── admin.html         # CRM panel
│   ├── icons.svg          # Umumiy SVG ikonkalar
│   ├── css/style.css      # Sayt uslublari
│   ├── css/admin.css      # Panel uslublari
│   ├── js/app.js          # Sayt skripti (sharhlar, chatbot, menyu)
│   ├── js/testlar.js      # Testlar sahifasi skripti
│   └── js/admin.js        # Panel skripti
└── edupoint.db            # Baza (ishga tushirilganda yaratiladi)
```

## Eslatma

Parol oddiy sessiya cookie orqali tekshiriladi — bu kichik loyiha uchun yetarli,
lekin haqiqiy foydalanishda HTTPS va kuchli parol qo'llang.
