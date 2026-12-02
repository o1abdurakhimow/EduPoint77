# TAHLIL

> Bu fayl loyiha tahlili, muammolar tahlili va qabul qilingan muhim qarorlar uchun.

---

## 1. JORIY HOLAT TAHLILI

**Sana:** 2026-11-24

EduPoint loyihasi ishlaydi: Node.js + Express server, SQLite baza, 6 ta sahifali sayt
va CRM panel. Sayt 2026-11-24 da alohida sahifalarga bo'lindi, emoji o'rniga SVG
ikonkalar qo'yildi va onlayn to'lov sahifasi qo'shildi.

Birinchi holat (o'sha kuni, loyiha boshlanishidan oldin): `wekh/` papkasida kod yo'q edi,
faqat `.agents/skills/project-memory/` ko'nikmasi mavjud edi.

---

## 2. ANIQLANGAN MUAMMOLAR

_(Aniqlangan muammolar yo'q — loyiha kodi hali mavjud emas.)_

---

## 3. QABUL QILINGAN QARORLAR

| № | Sana | Qaror | Sabab |
|---|---|---|---|
| 1 | 2026-11-17 | Loyiha xotirasi uchun 7 ta hujjatdan iborat tizim joriy etildi | Seanslar orasida ish uzluksizligini ta'minlash |
| 2 | 2026-11-17 | Hujjatlar tili — o'zbek tili | Foydalanuvchi talabi |
| 3 | 2026-11-17 | Hujjatlar bo'sh shablon sifatida yaratildi, ma'lumot to'qilmadi | Loyiha haqida haqiqiy ma'lumot yo'q |
| 4 | 2026-11-17 | Stack: Node.js + Express + SQLite (`node:sqlite`) | Build qadamisiz, bitta bog'liqlik, native kompilyatsiya muammosi yo'q |
| 5 | 2026-11-17 | Frontend: sof HTML/CSS/JS, frameworksiz | Loyiha kichik; ortiqcha murakkablik talab qilinmadi |
| 6 | 2026-11-17 | Autentifikatsiya: parol + HttpOnly sessiya cookie | CRM'ni himoyalash uchun minimal yechim |
| 7 | 2026-11-17 | Ariza saytdan to'g'ridan-to'g'ri `arizalar` jadvaliga yoziladi | "Arizalar avtomatik CRM'ga tushsin" talabi |
| 8 | 2026-11-17 | Sabab: kurs o'chirilganda o'quvchi yozuvi qolishi uchun `ON DELETE SET NULL` | Ma'lumot yo'qolmasligi |
| 9 | 2026-11-24 | Sayt bitta landing emas, 6 ta alohida sahifa | Foydalanuvchi "landing page qilma, bo'limlarga bo'l" dedi |
| 10 | 2026-11-24 | Emoji stikerlar o'rniga `/icons.svg` dagi SVG ikonkalar | Emoji platformaga qarab har xil ko'rinadi va professional emas |
| 11 | 2026-11-24 | Onlayn to'lov — real to'lov shlyuzisiz, telefon orqali murojaat | Foydalanuvchi "raqamga qo'ng'iroq qilib to'lov qilsin" talabini berdi |
| 12 | 2026-11-30 | Dizayn Dark Futuristic + Neon Glassmorphism uslubiga o'tkazildi | Foydalanuvchi mavjud saytni premium EdTech ko'rinishga keltirishni so'radi |
| 13 | 2026-11-30 | Redizayn faqat CSS va qo'shimcha JS qatlamida; HTML o'zgartirilmadi | Mavjud sahifalar, kontent va funksiyalarni buzmaslik talabi |
| 14 | 2026-11-30 | Chatbot alohida `app.js` bloki sifatida qo'shildi, kurs ma'lumotlari API'dan olinadi | Yangi videjet mavjud backend bilan ishlashi va ma'lumot takrorlanmasligi uchun |

---

## 4. TEXNIK QARORLAR (arxiv)

_(Kiritilmagan.)_

---

## 5. OCHIQ SAVOLLAR

1. Markazning haqiqiy telefon raqami, manzili va email'i qanday? (hozir namunaviy)
2. Ishlab chiqarishga chiqarishda parol qanday boshqariladi?
3. Haqiqiy to'lov shlyuzi (Payme/Click va h.k.) kerakmi? Hozircha qo'ng'iroq orqali ishlaydi.

---

## 6. KEYINGI TAHLIL REJASI

_(Loyiha kodi qo'shilgach belgilanadi.)_
