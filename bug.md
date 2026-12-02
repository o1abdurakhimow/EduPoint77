# BUG — ANIQLANGAN XATOLAR

> Aniqlangan xatolar, muammolar va ularning holati.

---

## XATOLAR JADVALI

| № | Sana | Xato tavsifi | Joylashuvi | Muhimlik | Holat |
|---|---|---|---|---|---|
| — | — | _(Ochiq xato yo'q)_ | — | — | — |

---

## XATO YOZISH SHAKLI

Yangi xato aniqlanganda quyidagi formatda qo'shiladi:

```
### XATO-XXX: [Qisqa nom]

- **Sana:** YYYY-MM-DD
- **Joylashuvi:** fayl / qator
- **Muhimlik:** past / o'rta / yuqori / kritik
- **Tavsif:** nima sodir bo'lyapti
- **Kutilgan natija:** nima bo'lishi kerak
- **Takrorlash qadamlari:** 1) ... 2) ...
- **Sabab:** (aniqlangan bo'lsa)
- **Holat:** ochiq / tuzatilmoqda / tuzatildi / yopildi
```

---

## TUZATILGAN XATOLAR ARXIVI

### XATO-001: Telegram bot hech qanday buyruqqa javob bermas edi

- **Sana:** 2026-12-01
- **Joylashuvi:** `server.js` (Telegram bo'limi)
- **Muhimlik:** yuqori
- **Tavsif:** Bot faqat `sendMessage` bilan administratorga xabar yuborardi; `getUpdates`
  yoki webhook yo'q edi, `getMyCommands` bo'sh qaytarardi. `/start` bosilganda javob yo'q.
- **Kutilgan natija:** Bot buyruqlar va tugmalarga javob berishi.
- **Sabab:** Long polling / webhook qismi yozilmagan.
- **Holat:** tuzatildi — long polling, 7 ta buyruq va inline tugmalar qo'shildi.

### XATO-002: Sharhlar va testlar sahifalari uslubsiz (CSS yo'q)

- **Sana:** 2026-12-01
- **Joylashuvi:** `public/css/style.css`
- **Muhimlik:** yuqori (vizual)
- **Tavsif:** `sharhlar.html`, `testlar.html` va bosh sahifadagi sharh formasi sinflari
  (`.sharhlar-grid`, `.sahifalash`, `.sharh-yozish`, `.yulduz-tanlash`, `.test-*` va h.k.)
  `style.css` da mavjud emas edi — sahifalar uslubsiz ko'rinardi.
- **Kutilgan natija:** Barcha sinflar Dark Futuristic uslubda qoplanishi.
- **Holat:** tuzatildi — barcha yetishmayotgan bloklar qo'shildi.

### XATO-004: Testlar bo'limida fanni tanlaganda test ochilmasdi

- **Sana:** 2026-12-01
- **Joylashuvi:** `public/js/testlar.js`, `public/testlar.html`
- **Muhimlik:** yuqori
- **Tavsif:** Fan kartasi bosilganda testni boshlash funksiyasi avval ism va telefonni talab
  qilardi; ular bo'sh bo'lsa, sahifaning yuqorisidagi xabar ko'rinmay qolib, tugma
  "hech narsa qilmayotgandek" taassurot berardi.
- **Kutilgan natija:** Fan bosilishi bilan test ochilishi, ism/telefon esa yakunda so'ralishi.
- **Sabab:** Ma'lumot kiritish ekrani tanlovdan oldin majburiy qadam qilib qo'yilgan edi.
- **Holat:** tuzatildi — test darhol ochiladi, `Tugatish` bosilganda ma'lumot tekshiriladi,
  javoblar botga yuboriladi va to'g'ri javoblar o'sha yerda ko'rsatiladi.

### XATO-003: Forma `textarea` umuman uslubsiz edi

- **Sana:** 2026-12-01
- **Joylashuvi:** `public/css/style.css`
- **Muhimlik:** o'rta
- **Tavsif:** `.forma-qator input/select` uslublangan, `textarea` esa yo'q — aloqa va sharh
  formalaridagi matn maydoni boshqacha ko'rinardi.
- **Holat:** tuzatildi.
