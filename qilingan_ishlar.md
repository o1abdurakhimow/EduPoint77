# QILINGAN ISHLAR

> Bajarilgan ishlar tarixi. Eng yangi yozuv yuqorida turadi.

---

## 2026-12-01 — Testlar oqimi qayta qurildi va bosh sahifaga test bo'limi qo'shildi

**Maqsad:** Testlar bo'limida fan tanlanganda test ochilmasligi (ism/telefon to'ldirilmaguncha
bloklanishi) muammosini yo'q qilish; yakunda "Tugatish" tugmasi javoblarni botga yuborib,
to'g'ri javoblarni shu yerda ko'rsatishi; bosh sahifadagi Telegram tugmasini olib tashlab,
o'rniga test bo'limini qo'shish.

**Bajarilgan ishlar:**

1. `public/testlar.html` — ism/telefon bloki tanlash ekranidan test ekraniga ko'chirildi;
   `Tugatish ✓` tugmasi va natijada javoblar tahlili uchun `#testJavoblar` qo'shildi.
2. `public/js/testlar.js` — fan ustiga bosilganda test darhol ochiladi (avval ism/telefon
   talab qilinardi va xato ko'rinmay qolardi). `Tugatish` bosilganda ism/telefon tekshiriladi,
   javob berilmagan savollar bo'lsa tasdiq so'raladi, so'ng natija botga yuboriladi va
   har bir savol bo'yicha sizning javobingiz + to'g'ri javob chiqariladi. `?fan=...` bilan
   kelinsa test avtomatik ochiladi.
3. `server.js` — `POST /api/testlar` javobi endi `natijalar` (savol, sizning javob, to'g'ri
   javob, to'g'ri/noto'g'ri) va `botga` (xabar yuborildimi) maydonlarini qaytaradi.
4. `public/index.html` — hero'dagi Telegram bot tugmasi olib tashlandi; "Bilimingizni
   tekshirib ko'ring" bo'limi qo'shildi (4 ta fan kartasi `/testlar?fan=...` ga havola).
5. `public/css/style.css` — yangi bloklar: `.test-cta-*`, `.test-info-kichik`,
   `.test-tugmalar-guruh`, `.test-yuborildi`, `.test-javoblar*` + mobil moslashuv.

**Tekshiruv:** `node --check` (server va frontal JS) — xatosiz; CSS qavslari 526/526.
Headless Chrome'da: `/testlar` da 4 ta fan, fan bosilganda test ekrani ochildi, 8 javob
belgilandi, ismsiz `Tugatish` validatsiya xabarini berdi, to'ldirilgach natija (13%) va
8 ta javob tahlili chiqdi, konsolda JS xatosi yo'q. `POST /api/testlar` — `botga: true`
(Telegram xabari yetib bordi). `?fan=rus` avtomatik ochildi; bosh sahifada 4 ta test kartasi
bor, hero'da Telegram tugmasi qolmagan.

---

## 2026-12-01 — Telegram botni to'ldirish va sharhlar/testlar uslublari

**Maqsad:** Oldingi seansda yarim qolgan ikki qismni tugatish: Telegram bot faqat xabar
yuborardi (hech qanday buyruqqa javob bermasdi), sharhlar va testlar sahifalari hamda bosh
sahifadagi sharh formasi uchun CSS umuman yozilmagan edi.

**Bajarilgan ishlar:**

1. `server.js` — Telegram bot long polling bilan ishlaydigan bo'ldi: `getUpdates`
   tsikli, `setMyCommands` orqali buyruqlar ro'yxati va quyidagi javoblar:
   `/start`, `/kurslar`, `/narxlar`, `/ustozlar`, `/aloqa`, `/testlar`, `/yordam`.
   Matnli xabarlarda kalit so'z bo'yicha ham javob beradi (narx, manzil, ustoz, test va h.k.).
2. Inline tugmalar (Kurslar, Narxlar, Ustozlar, Aloqa, Testlar) `callback_query` orqali
   ishlaydi; kurs narxlari va ustozlar bazadan olinadi.
3. Bot xatolarga chidamli: tarmoq xatosida 5 soniya kutib qayta urinadi, 409 konfliktni
   logga yozadi; `PORT` band bo'lsa server ishga tushmaydi (avvalgi xatti-harakat).
4. `public/css/style.css` ga yetishmayotgan bloklar qo'shildi:
   - sharhlar sahifasi — `.sharh-statlar`, `.sharhlar-grid`, `.sahifalash`, `.sahifa-raqam`,
     `.sharh-bosh`, `.sharh-cta`;
   - bosh sahifadagi sharh bloki — `.sharh-yozish`, `.sharh-royxat`, `.sharh-forma`,
     `.yulduz-tanlash` (yulduz bilan baholash, klaviatura fokusi bilan);
   - `.forma-qator textarea` (avval umuman uslubsiz edi — aloqa formasiga ham tegishli);
   - `.btn-telegram`;
   - testlar sahifasi — `.test-tanlash-bosh`, `.test-yonalish(lar)`, `.test-ekran`,
     `.test-variant`, `.test-progress`, `.test-natija` va h.k.
5. `README.md` — sharhlar/testlar sahifalari, Telegram bot bo'limi va yangi jadvallar
   hujjatlashtirildi.

**Tekshiruv:**

- `node --check server.js`, `public/js/app.js`, `public/js/testlar.js` — xatosiz.
- CSS qavslar balansi: 497 / 497.
- Sahifalarning barcha klasslari `style.css` da mavjudligi skript bilan tekshirildi:
  `sharhlar.html`, `testlar.html`, `index.html` — yetishmayotgan klass yo'q.
- `/`, `/sharhlar`, `/testlar`, `/admin`, `/css/style.css`, `/js/app.js`, `/js/testlar.js`,
  `/api/sharhlar`, `/api/telegram` — hammasi 200.
- Bot: `getMyCommands` 7 ta buyruqni qaytardi, `getUpdates` boshqa so'rovdan 409
  ("terminated by other getUpdates") oldi — bu long polling faol ekanini tasdiqlaydi;
  20 soniya davomida log o'smadi (tsikl tinch ishlaydi).
- Sharh yuborish API'si tekshirildi (201) va vaqtinchalik test yozuvi bazadan o'chirildi.
- Brauzerda vizual tekshiruv o'tkazilmadi.

**Natija:** Bot buyruqlarga javob beradi; sharhlar, sharh formasi va testlar sahifasi
Dark Futuristic uslubda to'liq ko'rinishga ega.

---

## 2026-11-30 — Dark Futuristic UI/UX yangilanishi

**Maqsad:** Mavjud saytning HTML tuzilishi, sahifalari, kontenti va JS funksiyalarini
saqlab, dizaynni Dark Futuristic + Neon Glassmorphism uslubiga o'tkazish.

**Bajarilgan ishlar:**

1. `public/css/style.css` to'liq qayta yozildi: `#080B14` asosiy fon, `#2563EB` /
   `#8B5CF6` / `#06B6D4` neon gradientlar, glass kartalar, glow va nozik animatsiyalar.
   Barcha mavjud klass nomlari (`.kurs-karta`, `.ustoz-karta`, `.forma`, `.faq` va h.k.)
   saqlangan — HTML o'zgartirilmagan.
2. Navbar: sticky glass panel, skroll holatida kuchayuvchi soya, faol band uchun neon
   chiziq, mobil hamburger animatsiyasi va to'liq kenglikdagi menyu.
3. Hero: gradient sarlavha, sekin harakatlanuvchi neon orblar, yengil parallaks, glass
   "Bugungi dars jadvali" kartasi va suzish animatsiyasi.
4. Kurs, ustoz, afzallik, fikr, narx, FAQ va aloqa kartalari neon glass uslubiga o'tkazildi;
   hover animatsiyalari va 3D tilt qo'shildi.
5. `public/js/app.js` ga mavjud funksiyalarga tegmasdan qo'shildi: navbar skroll holati,
   mobil tugma holati, 3D card tilt (faqat sichqonchali qurilmalarda), hero parallaks va
   chatbot vidjeti. Chatbot kurslar/narxlarni `/api/kurslar` dan oladi, manzil, ish vaqti,
   ustozlar va ro'yxatdan o'tish bo'yicha javob beradi.
6. Responsive yaxshilandi: 1024 / 960 / 860 / 760 / 420 px breakpointlar, mobil qurilmada
   fikrlar gorizontal karuseli, kichik ekranlarda chat oynasi to'liq kenglikda.
   `prefers-reduced-motion` hisobga olingan.

**Tekshiruv:**

- `node --check public/js/app.js` — xatosiz.
- CSS qavslar balansi: 403 / 403.
- Barcha sahifalar va statik fayllar: `/`, `/kurslar`, `/biz-haqimizda`, `/ustozlar`,
  `/onlayn-tolov`, `/aloqa`, `/admin`, `/css/style.css`, `/js/app.js`, `/icons.svg` — 200.
- Headless Chrome: bosh sahifada 4 ta kurs kartasi va chatbot render bo'ldi; `/aloqa`
  formasida 5 ta kurs varianti yuklandi; JS xatosi kuzatilmadi.
- Admin panel va `admin.css` o'zgartirilmagan; `/admin` 200.
- Piksel darajasidagi vizual tekshiruv o'tkazilmadi.

**Natija:** Sayt funksiyalari (kurs/ustoz yuklash, ariza formasi, CRM, to'lov sahifasi)
va kontenti saqlangan holda dizayn to'liq Dark Futuristic ko'rinishga o'tdi.

---

## 2026-11-24 — Saytni sahifalarga bo'lish, SVG ikonkalar va onlayn to'lov

**Maqsad:** Bir sahifali landing o'rniga alohida sahifalardan iborat sayt qilish,
emoji stikerlarni almashtirish, saytni mazmunan boyitish va onlayn to'lov bo'limini qo'shish.

**Bajarilgan ishlar:**

1. Sayt 6 ta alohida sahifaga bo'lindi: `index.html`, `kurslar.html`,
   `biz-haqimizda.html`, `ustozlar.html`, `onlayn-tolov.html`, `aloqa.html`.
   Har bir sahifada umumiy header (faol menyu bandi bilan) va footer.
2. `public/icons.svg` yaratildi — 20 ta chiziqli SVG ikonka. Saytdagi barcha emoji
   stikerlar (kurs belgilari, afzalliklar, aloqa kartalari, yulduzlar) shu ikonkalarga
   almashtirildi. Kurs ikonkasi nom bo'yicha avtomatik tanlanadi (`app.js`).
3. `public/js/app.js` qayta yozildi: sahifaga mos ishlash (element yo'q bo'lsa xato bermaydi),
   SVG kurs ikonkalari, telefon raqamini nusxalash, sanoq animatsiyasi, ochilish animatsiyasi.
4. Yangi sahifalarga mazmun qo'shildi: 4 qadamli o'quv jarayoni, FAQ akkordeoni,
   to'lov tartibi kartalari, ko'rsatkichlar, o'quvchilar fikrlari, dars o'tish tartibi.
5. `onlayn-tolov.html` yaratildi — qolgan bo'limlardan ajralib turadigan to'q ko'k + oltin
   dizayn, katta telefon raqami, "Qo'ng'iroq qilish" va "Raqamni nusxalash" tugmalari,
   to'lov usullari va 3 qadamli yo'riqnoma. Bosh sahifada ham alohida to'lov bloki bor.
6. `server.js` ga toza manzillar qo'shildi: `/kurslar`, `/biz-haqimizda`, `/ustozlar`,
   `/onlayn-tolov`, `/aloqa`.
7. `style.css` ga yangi bloklar uchun uslublar qo'shildi (ikonka qutilari, sahifa sarlavhasi,
   to'lov bloklari, FAQ, narxlar, fikrlar, animatsiya, moslashuvchanlik).
8. `README.md` va loyiha hujjatlari yangilandi.

**Tekshiruv:**

- Server qayta ishga tushirildi; `/`, `/kurslar`, `/biz-haqimizda`, `/ustozlar`,
  `/onlayn-tolov`, `/aloqa`, `/admin`, `/icons.svg`, `/css/style.css`, `/js/app.js` — hammasi 200.
- `/api/kurslar` va `/api/ustozlar` — 200; avtorizatsiyasiz CRM API — 401.
- CSS qavslar balansi tekshirildi (270/270); sayt HTML/JS fayllarida emoji qolmagan.
- Brauzerda vizual tekshiruv o'tkazilmadi.

**Natija:** Sayt ko'p sahifali, ikonkalar SVG, onlayn to'lov bo'limi alohida sahifa sifatida ishlaydi.

---

## 2026-11-17 — Loyiha xotirasi tizimini yaratish

**Maqsad:** Loyiha hujjatlari uchun asosiy xotira tizimini yo'lga qo'yish.

**Bajarilgan ishlar:**

1. `wekh/` papkasi tekshirildi — loyiha kodi va hujjatlar mavjud emasligi aniqlandi.
2. `freebuff.md` yaratildi — yangi seans tartibi, hujjatlar ro'yxati, yangilash qoidalari,
   foydalanuvchi buyruqlari va seans yakunlash tartibi yozildi.
3. `proyekt_haqida.md` yaratildi — bo'sh bo'limlar bilan shablon.
4. `tahlil.md` yaratildi — joriy holat tahlili, qarorlar jadvali, ochiq savollar.
5. `qilingan_ishlar.md` yaratildi — shu jurnal.
6. `done.md` yaratildi — tugallangan vazifalar shabloni.
7. `bug.md` yaratildi — xatolar shabloni.
8. `audit.md` yaratildi — tekshiruv shabloni.

**Eslatma:** Loyiha kodiga oid hech qanday ma'lumot to'qib yozilmadi; barcha noma'lum
maydonlar "_(kiritilmagan)_" deb belgilandi.

**Tekshiruv:** Yaratilgan fayllar ro'yxati papkada tasdiqlandi.

---

## 2026-11-17 — EduPoint loyihasini yaratish (sayt + CRM)

**Maqsad:** "EduPoint" o'quv markazi uchun ochiq sayt va CRM boshqaruv paneli.

**Bajarilgan ishlar:**

1. `package.json` yaratildi (faqat `express` bog'liqligi), `npm install` bajarildi.
2. `db.js` yaratildi — SQLite (`node:sqlite`) jadvallari: `kurslar`, `ustozlar`,
   `oquvchilar`, `arizalar`, `tolovlar`. Birinchi yurgizishda 4 kurs va 4 ustoz qo'shiladi.
3. `server.js` yaratildi — Express server, parol + sessiya cookie autentifikatsiyasi,
   ochiq API (`/api/kurslar`, `/api/ustozlar`, `/api/ariza`), CRM API (statistika, o'quvchilar,
   arizalar, kurslar, ustozlar, to'lovlar), `/admin` marshruti va statik fayllar.
4. `public/index.html` + `public/css/style.css` + `public/js/app.js` — landing: bosh sahifa,
   kurslar, biz haqimizda (6 afzallik), ustozlar, aloqa, ro'yxatdan o'tish formasi; mobil menyu.
5. `public/admin.html` + `public/css/admin.css` + `public/js/admin.js` — CRM: kirish ekrani,
   dashboard (statistika + oxirgi arizalar + kurs grafigi), o'quvchilar, arizalar, kurslar,
   ustozlar, to'lovlar; umumiy modal-forma, o'chirishni tasdiqlash, xabarlar.
6. Ranglar: to'q ko'k `#0b2545`, oq, to'q sariq `#c8961e`. Telefon/planshet uchun moslashuv.
7. `README.md` yozildi — ishga tushirish, imkoniyatlar, fayl tuzilishi.

**Tekshiruv (curl orqali, haqiqiy serverda):**

- `/api/kurslar` va `/api/ustozlar` — 200, boshlang'ich ma'lumotlar qaytdi.
- Saytdan ariza yuborildi — 201, so'ng CRM `/api/arizalar` da ko'rindi ("yangi" holatida).
- Noto'g'ri ariza (qisqa ism/telefon) — 400 va o'zbekcha xato xabari.
- Avtorizatsiyasiz CRM API — 401; noto'g'ri parol — 401; kirish/chiqish ishladi.
- Ariza holati o'zgartirildi, o'quvchi qo'shildi/tahrirlandi/o'chirildi,
  to'lov qo'shildi/o'chirildi, kurs va ustoz to'liq CRUD — hammasi 200/201.
- Mavjud bo'lmagan ID — 404. Statistika to'g'ri hisoblaydi.
- `/`, `/admin`, `/css/style.css`, `/js/admin.js` — 200.
- Test ma'lumotlari o'chirildi; baza toza holatda qoldirildi.

**Natija:** Loyiha ishlaydi, `npm start` bilan ko'tariladi.

---

## 2026-11-17 — Yangi seans: holatni tiklash tekshiruvi

**Maqsad:** `freebuff.md` tartibiga muvofiq loyiha holatini tiklash.

**Bajarilgan ishlar:**

1. `freebuff.md` to'liq o'qildi.
2. 6 ta hujjat (`proyekt_haqida.md`, `tahlil.md`, `qilingan_ishlar.md`, `done.md`, `bug.md`, `audit.md`) o'qildi.
3. Papka `find` bilan tekshirildi: 7 ta hujjat + `.agents/skills/project-memory/SKILL.md` mavjud,
   kod fayllari (js/ts/py/html/css/json) yo'q, git repozitoriysi yo'q.
4. Hujjat ma'lumotlari haqiqiy holat bilan solishtirildi — umumiy mos, 1 nomuvofiqlik topildi.
5. `proyekt_haqida.md` dagi papka daraxti haqiqiy holatga moslashtirildi.

**Natija:** Hujjatlar haqiqiy holatni aks ettiradi; loyiha kodi hali mavjud emas.

---

## ARXIV

_(Hozircha bo'sh.)_
