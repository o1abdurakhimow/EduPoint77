// EduPoint — backend server (Express + SQLite)
const path = require('node:path');
const crypto = require('node:crypto');
const express = require('express');
const db = require('./db');
const TESTLAR = require('./testlar');

// Maxfiy sozlamalar .env faylidan o'qiladi (Node 20.12+)
try {
  process.loadEnvFile(path.join(__dirname, '.env'));
} catch {
  // .env bo'lmasa, muhit o'zgaruvchilari ishlatiladi
}

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PAROL = process.env.ADMIN_PAROL || 'admin123';
const TELEGRAM_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID || '';
let telegramUsername = '';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ---------- Sessiya (oddiy, xotirada saqlanadi) ----------
const sessiyalar = new Map(); // token -> { muddat }

function cookieOl(req, nomi) {
  const s = req.headers.cookie || '';
  for (const qism of s.split(';')) {
    const [k, ...v] = qism.trim().split('=');
    if (k === nomi) return v.join('=');
  }
  return null;
}

function avtorizatsiya(req, res, next) {
  const token = cookieOl(req, 'edupoint_sess');
  const sess = token && sessiyalar.get(token);
  if (!sess || sess.muddat < Date.now()) {
    if (token) sessiyalar.delete(token);
    return res.status(401).json({ xato: 'Avtorizatsiya talab qilinadi' });
  }
  next();
}

function yangiSessiya(res) {
  const token = crypto.randomBytes(24).toString('hex');
  sessiyalar.set(token, { muddat: Date.now() + 1000 * 60 * 60 * 8 }); // 8 soat
  res.setHeader('Set-Cookie', `edupoint_sess=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${60 * 60 * 8}`);
}

// ---------- Autentifikatsiya ----------
app.post('/api/kirish', (req, res) => {
  const { parol } = req.body || {};
  if (!parol || parol !== ADMIN_PAROL) {
    return res.status(401).json({ xato: "Parol noto'g'ri" });
  }
  yangiSessiya(res);
  res.json({ holat: 'ok' });
});

app.post('/api/chiqish', (req, res) => {
  const token = cookieOl(req, 'edupoint_sess');
  if (token) sessiyalar.delete(token);
  res.setHeader('Set-Cookie', 'edupoint_sess=; HttpOnly; Path=/; Max-Age=0');
  res.json({ holat: 'ok' });
});

app.get('/api/men', avtorizatsiya, (req, res) => res.json({ holat: 'ok' }));

// ---------- Telegram ----------
function telegramMatn(matn) {
  return String(matn)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function telegramgaYubor(matn) {
  if (!TELEGRAM_TOKEN || !TELEGRAM_CHAT_ID) return false;
  try {
    const javob = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TELEGRAM_CHAT_ID,
        text: matn,
        parse_mode: 'HTML',
        disable_web_page_preview: true
      })
    });
    if (!javob.ok) {
      console.error('Telegram xatosi:', javob.status, await javob.text());
      return false;
    }
    return true;
  } catch (xato) {
    console.error('Telegramga yuborishda xatolik:', xato.message);
    return false;
  }
}

async function telegramBotniAniqlash() {
  if (!TELEGRAM_TOKEN) return;
  try {
    const javob = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/getMe`);
    const data = await javob.json();
    if (data.ok && data.result && data.result.username) {
      telegramUsername = data.result.username;
      console.log(`Telegram bot ulandi: @${telegramUsername}`);
    } else {
      console.warn('Telegram bot tokeni tekshirilmadi:', data.description || '');
    }
  } catch (xato) {
    console.warn("Telegram bilan aloqa yo'q:", xato.message);
  }
}

// Bot buyruqlari va tugmalari
const BOT_TUGMALAR = [
  [
    { text: '📚 Kurslar', callback_data: 'kurslar' },
    { text: '💰 Narxlar', callback_data: 'narxlar' }
  ],
  [
    { text: '👨‍🏫 Ustozlar', callback_data: 'ustozlar' },
    { text: '📍 Aloqa va manzil', callback_data: 'aloqa' }
  ],
  [{ text: '🧪 Onlayn testlar', callback_data: 'testlar' }]
];

const BOT_BUYRUQLAR = [
  { command: 'start', description: "Botni ishga tushirish" },
  { command: 'kurslar', description: "Kurslar ro'yxati" },
  { command: 'narxlar', description: "Kurs narxlari" },
  { command: 'ustozlar', description: 'Ustozlar haqida' },
  { command: 'aloqa', description: 'Manzil, telefon, ish vaqti' },
  { command: 'testlar', description: 'Onlayn testlar' },
  { command: 'yordam', description: "Botdan foydalanish" }
];

let telegramOfset = 0;

async function telegramApi(usul, tana) {
  const javob = await fetch(`https://api.telegram.org/bot${TELEGRAM_TOKEN}/${usul}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(tana || {}),
    signal: AbortSignal.timeout(40000)
  });
  const data = await javob.json();
  if (!data.ok) throw new Error(data.description || 'Telegram API xatosi');
  return data.result;
}

const pulFmt = (qiymat) =>
  Number(qiymat || 0).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + " so'm";

function kurslarMatni() {
  const kurslar = db.prepare('SELECT * FROM kurslar ORDER BY id').all();
  if (!kurslar.length) return "Hozircha kurslar ro'yxati bo'sh.";
  return (
    '📚 <b>EduPoint kurslari</b>\n\n' +
    kurslar
      .map((k) => {
        let qator = `<b>${telegramMatn(k.nomi)}</b>\n`;
        if (k.davomiyligi) qator += `⏳ Davomiylik: ${telegramMatn(k.davomiyligi)}\n`;
        if (k.narxi) qator += `💰 ${pulFmt(k.narxi)} / oy\n`;
        if (k.tavsif) qator += `${telegramMatn(k.tavsif)}\n`;
        return qator.trim();
      })
      .join('\n\n')
  );
}

function narxlarMatni() {
  const kurslar = db.prepare('SELECT nomi, narxi, davomiyligi FROM kurslar ORDER BY narxi').all();
  if (!kurslar.length) return "Hozircha narxlar kiritilmagan.";
  return (
    '💰 <b>Kurs narxlari</b>\n\n' +
    kurslar
      .map((k) => `• ${telegramMatn(k.nomi)} — <b>${pulFmt(k.narxi)}</b> / oy` + (k.davomiyligi ? ` (${telegramMatn(k.davomiyligi)})` : ''))
      .join('\n') +
    '\n\nBirinchi sinov darsi bepul.'
  );
}

function ustozlarMatni() {
  const ustozlar = db.prepare('SELECT * FROM ustozlar ORDER BY id').all();
  if (!ustozlar.length) return "Hozircha ustozlar kiritilmagan.";
  return (
    '👨‍🏫 <b>EduPoint ustozlari</b>\n\n' +
    ustozlar
      .map((u) => {
        let qator = `<b>${telegramMatn(u.ism)}</b>`;
        if (u.fan) qator += ` — ${telegramMatn(u.fan)}`;
        if (u.tajriba) qator += `\n🕐 Tajriba: ${telegramMatn(u.tajriba)}`;
        if (u.tavsif) qator += `\n${telegramMatn(u.tavsif)}`;
        return qator;
      })
      .join('\n\n')
  );
}

function aloqaMatni() {
  return (
    '📍 <b>EduPoint manzili</b>\n\n' +
    "Toshkent sh., Chilonzor tumani, Bunyodkor ko'chasi, 12-uy\n" +
    'Metro: Chilonzor bekati\n\n' +
    '📞 <a href="tel:+998901234567">+998 90 123 45 67</a>\n' +
    '✉️ <a href="mailto:info@edupoint.uz">info@edupoint.uz</a>\n\n' +
    '🕐 Ish vaqti: Dushanba–Shanba, 09:00–19:00\n\n' +
    "Ro'yxatdan o'tish uchun saytdagi <a href=\"#\">Aloqa</a> formasidan foydalaning yoki qo'ng'iroq qiling."
  );
}

function testlarMatni() {
  const roy = Object.values(TESTLAR)
    .map((t) => `• ${telegramMatn(t.nomi)} — ${t.savollar.length} savol, ${telegramMatn(t.davomiylik)}`)
    .join('\n');
  return (
    '🧪 <b>Onlayn testlar</b>\n\n' +
    roy +
    "\n\nTestni saytning «Testlar» bo'limida topshirishingiz mumkin. Natija darhol ko'rsatiladi."
  );
}

function botJavobi(matn, ism) {
  const s = String(matn || '').trim().toLowerCase();
  const salom = ism ? `Assalomu alaykum, ${telegramMatn(ism)}! 👋\n\n` : 'Assalomu alaykum! 👋\n\n';

  if (/^\/(start|yordam|help)\b/.test(s) || !s) {
    return {
      matn:
        salom +
        "<b>EduPoint</b> o'quv markazi botiga xush kelibsiz.\n\n" +
        'Quyidagi tugmalardan birini tanlang yoki buyruq yuboring:\n' +
        '/kurslar — kurslar ro\'yxati\n' +
        '/narxlar — narxlar\n' +
        '/ustozlar — ustozlar\n' +
        '/aloqa — manzil va telefon\n' +
        '/testlar — onlayn testlar',
      tugma: true
    };
  }

  if (/^\/kurslar\b|kurs|yo.?nalish/.test(s)) return { matn: kurslarMatni(), tugma: true };
  if (/^\/narxlar\b|narx|to.?lov|qancha|summa/.test(s)) return { matn: narxlarMatni(), tugma: true };
  if (/^\/ustozlar\b|ustoz|o.?qituvchi/.test(s)) return { matn: ustozlarMatni(), tugma: true };
  if (/^\/aloqa\b|aloqa|manzil|telefon|raqam|qayer|joy|ish vaqti/.test(s)) {
    return { matn: aloqaMatni(), tugma: true };
  }
  if (/^\/testlar\b|test|sinov/.test(s)) return { matn: testlarMatni(), tugma: true };
  if (/salom|assalom|hayrli|xayrli/.test(s)) {
    return { matn: salom + "Sizga qanday yordam bera olaman? /yordam buyrug'ini yuboring.", tugma: true };
  }

  return {
    matn:
      "Bu savolga hozircha javob topa olmadim. 🙂\n\n" +
      '/kurslar, /narxlar, /ustozlar, /aloqa, /testlar buyruqlaridan foydalaning ' +
      "yoki +998 90 123 45 67 raqamiga qo'ng'iroq qiling.",
    tugma: true
  };
}

async function telegramXabarYubor(chatId, matn, tugma) {
  return telegramApi('sendMessage', {
    chat_id: chatId,
    text: matn,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: tugma ? { inline_keyboard: BOT_TUGMALAR } : undefined
  });
}

async function telegramUpdateQabul(update) {
  if (update.message && update.message.text && update.message.chat) {
    const from = update.message.from || {};
    const ism = [from.first_name, from.last_name].filter(Boolean).join(' ');
    const javob = botJavobi(update.message.text, ism);
    await telegramXabarYubor(update.message.chat.id, javob.matn, javob.tugma);
    return;
  }

  if (update.callback_query && update.callback_query.data) {
    const cq = update.callback_query;
    try {
      await telegramApi('answerCallbackQuery', { callback_query_id: cq.id });
    } catch (_) {}
    const chatId = (cq.message && cq.message.chat && cq.message.chat.id) || cq.from.id;
    const javob = botJavobi('/' + cq.data, [cq.from.first_name, cq.from.last_name].filter(Boolean).join(' '));
    await telegramXabarYubor(chatId, javob.matn, javob.tugma);
  }
}

async function telegramBotniIshgaTushir() {
  if (!TELEGRAM_TOKEN) return;

  try {
    await telegramApi('setMyCommands', { commands: BOT_BUYRUQLAR });
  } catch (xato) {
    console.warn("Bot buyruqlarini o'rnatib bo'lmadi:", xato.message);
  }

  // Long polling: bot kelgan xabarlarga javob beradi
  for (;;) {
    try {
      const yangilanishlar = await telegramApi('getUpdates', {
        offset: telegramOfset + 1,
        timeout: 25,
        allowed_updates: ['message', 'callback_query']
      });

      for (const update of yangilanishlar) {
        telegramOfset = Math.max(telegramOfset, update.update_id);
        try {
          await telegramUpdateQabul(update);
        } catch (xato) {
          console.error('Bot javobida xatolik:', xato.message);
        }
      }
    } catch (xato) {
      if (/409|terminated by other|Conflict/i.test(xato.message)) {
        console.error('Telegram bot boshqa nusxada ishlayapti (409 Conflict):', xato.message);
      } else {
        console.warn('Telegram getUpdates xatosi:', xato.message);
      }
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
}

app.get('/api/telegram', (req, res) => {
  res.json({
    ulangan: Boolean(TELEGRAM_TOKEN && TELEGRAM_CHAT_ID),
    havola: telegramUsername ? `https://t.me/${telegramUsername}` : ''
  });
});

// ---------- Ochiq sayt API ----------
app.get('/api/kurslar', (req, res) => {
  res.json(db.prepare('SELECT * FROM kurslar ORDER BY id').all());
});

app.get('/api/ustozlar', (req, res) => {
  res.json(db.prepare('SELECT * FROM ustozlar ORDER BY id').all());
});

// Saytdan kelgan ariza — to'g'ridan-to'g'ri CRM'ga tushadi
app.post('/api/ariza', (req, res) => {
  const ism = String((req.body || {}).ism || '').trim();
  const telefon = String((req.body || {}).telefon || '').trim();
  const kurs_id = Number((req.body || {}).kurs_id) || null;

  if (ism.length < 2) return res.status(400).json({ xato: 'Ismingizni to\'liq kiriting' });
  if (telefon.replace(/\D/g, '').length < 9) {
    return res.status(400).json({ xato: 'Telefon raqamini to\'g\'ri kiriting' });
  }
  if (!kurs_id) return res.status(400).json({ xato: 'Kursni tanlang' });

  const kurs = db.prepare('SELECT id FROM kurslar WHERE id = ?').get(kurs_id);
  if (!kurs) return res.status(400).json({ xato: 'Tanlangan kurs topilmadi' });

  db.prepare('INSERT INTO arizalar (ism, telefon, kurs_id) VALUES (?, ?, ?)').run(ism, telefon, kurs_id);
  res.status(201).json({ holat: 'ok', xabar: 'Arizangiz qabul qilindi. Tez orada bog\'lanamiz!' });
});

// ---------- Sharhlar ----------
app.get('/api/sharhlar', (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 9, 1), 50);
  const offset = Math.max(Number(req.query.offset) || 0, 0);

  const jami = db.prepare('SELECT COUNT(*) AS s FROM sharhlar').get().s;
  const ortacha = db.prepare('SELECT COALESCE(AVG(baho), 0) AS s FROM sharhlar').get().s;
  const sharhlar = db.prepare(`
    SELECT s.*, k.nomi AS kurs_nomi FROM sharhlar s
    LEFT JOIN kurslar k ON k.id = s.kurs_id
    ORDER BY s.id DESC LIMIT ? OFFSET ?
  `).all(limit, offset);

  res.json({
    jami,
    ortacha: Math.round(ortacha * 10) / 10,
    limit,
    offset,
    sharhlar
  });
});

app.post('/api/sharhlar', async (req, res) => {
  const tana = req.body || {};
  const ism = String(tana.ism || '').trim();
  const matn = String(tana.matn || '').trim();
  const baho = Number(tana.baho) || 0;
  const kurs_id = Number(tana.kurs_id) || null;

  if (ism.length < 2) return res.status(400).json({ xato: "Ismingizni to'liq kiriting" });
  if (matn.length < 10) return res.status(400).json({ xato: "Sharh kamida 10 ta belgidan iborat bo'lsin" });
  if (matn.length > 600) return res.status(400).json({ xato: 'Sharh 600 ta belgidan oshmasin' });
  if (baho < 1 || baho > 5) return res.status(400).json({ xato: 'Bahoni 1 dan 5 gacha tanlang' });

  let kursNomi = '';
  if (kurs_id) {
    const kurs = db.prepare('SELECT nomi FROM kurslar WHERE id = ?').get(kurs_id);
    if (!kurs) return res.status(400).json({ xato: 'Tanlangan kurs topilmadi' });
    kursNomi = kurs.nomi;
  }

  const natija = db.prepare(
    'INSERT INTO sharhlar (ism, kurs_id, baho, matn) VALUES (?, ?, ?, ?)'
  ).run(ism, kurs_id, baho, matn);

  telegramgaYubor(
    '⭐️ <b>Yangi sharh — EduPoint</b>\n' +
      `👤 ${telegramMatn(ism)}\n` +
      (kursNomi ? `📚 ${telegramMatn(kursNomi)}\n` : '') +
      `⭐️ ${baho}/5\n` +
      `💬 ${telegramMatn(matn)}`
  );

  res.status(201).json({
    holat: 'ok',
    xabar: "Sharhingiz uchun rahmat! U sharhlar sahifasida ko'rinadi.",
    id: Number(natija.lastInsertRowid)
  });
});

// ---------- Onlayn testlar ----------
app.get('/api/testlar', (req, res) => {
  res.json(
    Object.values(TESTLAR).map((t) => ({
      kalit: t.kalit,
      nomi: t.nomi,
      belgi: t.belgi,
      izoh: t.izoh,
      davomiylik: t.davomiylik,
      savollar_soni: t.savollar.length
    }))
  );
});

app.get('/api/testlar/:kalit', (req, res) => {
  const test = TESTLAR[req.params.kalit];
  if (!test) return res.status(404).json({ xato: 'Bunday test topilmadi' });
  res.json({
    kalit: test.kalit,
    nomi: test.nomi,
    izoh: test.izoh,
    davomiylik: test.davomiylik,
    savollar: test.savollar.map((s) => ({ savol: s.savol, variantlar: s.variantlar }))
  });
});

app.post('/api/testlar', async (req, res) => {
  const tana = req.body || {};
  const test = TESTLAR[String(tana.kalit || '')];
  const ism = String(tana.ism || '').trim();
  const telefon = String(tana.telefon || '').trim();
  const javoblar = Array.isArray(tana.javoblar) ? tana.javoblar : [];

  if (!test) return res.status(400).json({ xato: "Yo'nalishni tanlang" });
  if (ism.length < 2) return res.status(400).json({ xato: "Ismingizni to'liq kiriting" });
  if (telefon.replace(/\D/g, '').length < 9) {
    return res.status(400).json({ xato: "Telefon raqamini to'g'ri kiriting" });
  }
  if (javoblar.length !== test.savollar.length) {
    return res.status(400).json({ xato: 'Barcha savollarga javob bering' });
  }

  const belgilangan = javoblar.map((j) => {
    const n = Number(j);
    return Number.isInteger(n) && n >= 0 && n < 4 ? n : null;
  });

  let togri = 0;
  const qatorlar = test.savollar.map((s, i) => {
    const tanlov = belgilangan[i];
    const holat = tanlov === s.togri ? '✅' : '❌';
    if (tanlov === s.togri) togri++;
    return `${i + 1}. ${holat} ${telegramMatn(tanlov === null ? 'javob berilmagan' : s.variantlar[tanlov])}`;
  });

  const jami = test.savollar.length;
  const foiz = Math.round((togri / jami) * 100);

  db.prepare(
    'INSERT INTO test_natijalari (ism, telefon, yonalish, togri, jami, javoblar) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(ism, telefon, test.nomi, togri, jami, JSON.stringify(belgilangan));

  const botga = await telegramgaYubor(
    '🧪 <b>Yangi test natijasi — EduPoint</b>\n' +
      `👤 ${telegramMatn(ism)}\n` +
      `📞 ${telegramMatn(telefon)}\n` +
      `📚 ${telegramMatn(test.nomi)}\n` +
      `✅ Natija: <b>${togri}/${jami}</b> (${foiz}%)\n\n` +
      `Javoblar:\n${qatorlar.join('\n')}`
  );

  res.status(201).json({
    holat: 'ok',
    togri,
    jami,
    foiz,
    botga,
    natijalar: test.savollar.map((s, i) => {
      const tanlov = belgilangan[i];
      return {
        savol: s.savol,
        sizning: tanlov === null ? null : s.variantlar[tanlov],
        togriJavob: s.variantlar[s.togri],
        togrimi: tanlov === s.togri
      };
    })
  });
});

// ---------- CRM: statistika ----------
app.get('/api/statistika', avtorizatsiya, (req, res) => {
  const bitta = (sql, ...p) => db.prepare(sql).get(...p).s;
  const bugun = new Date().toISOString().slice(0, 10);
  res.json({
    oquvchilar: bitta('SELECT COUNT(*) AS s FROM oquvchilar'),
    faolOquvchilar: bitta("SELECT COUNT(*) AS s FROM oquvchilar WHERE holati = 'faol'"),
    arizalar: bitta('SELECT COUNT(*) AS s FROM arizalar'),
    yangiArizalar: bitta("SELECT COUNT(*) AS s FROM arizalar WHERE holati = 'yangi'"),
    kurslar: bitta('SELECT COUNT(*) AS s FROM kurslar'),
    ustozlar: bitta('SELECT COUNT(*) AS s FROM ustozlar'),
    jamiTolov: db.prepare('SELECT COALESCE(SUM(summa), 0) AS s FROM tolovlar').get().s,
    bugungiTolov: db.prepare('SELECT COALESCE(SUM(summa), 0) AS s FROM tolovlar WHERE sana = ?').get(bugun).s,
    oxirgiArizalar: db.prepare(`
      SELECT a.*, k.nomi AS kurs_nomi FROM arizalar a
      LEFT JOIN kurslar k ON k.id = a.kurs_id
      ORDER BY a.id DESC LIMIT 5
    `).all(),
    kurslarBoyicha: db.prepare(`
      SELECT k.nomi, COUNT(o.id) AS soni FROM kurslar k
      LEFT JOIN oquvchilar o ON o.kurs_id = k.id AND o.holati = 'faol'
      GROUP BY k.id ORDER BY k.id
    `).all()
  });
});

// ---------- CRM: o'quvchilar ----------
app.get('/api/oquvchilar', avtorizatsiya, (req, res) => {
  res.json(db.prepare(`
    SELECT o.*, k.nomi AS kurs_nomi FROM oquvchilar o
    LEFT JOIN kurslar k ON k.id = o.kurs_id ORDER BY o.id DESC
  `).all());
});

app.post('/api/oquvchilar', avtorizatsiya, (req, res) => {
  const { ism, telefon, kurs_id, holati } = req.body || {};
  if (!ism || !String(ism).trim()) return res.status(400).json({ xato: 'Ism kiritilishi shart' });
  if (!telefon || !String(telefon).trim()) return res.status(400).json({ xato: 'Telefon kiritilishi shart' });
  const r = db.prepare(
    'INSERT INTO oquvchilar (ism, telefon, kurs_id, holati) VALUES (?, ?, ?, ?)'
  ).run(String(ism).trim(), String(telefon).trim(), kurs_id || null, holati || 'faol');
  res.status(201).json({ holat: 'ok', id: Number(r.lastInsertRowid) });
});

app.put('/api/oquvchilar/:id', avtorizatsiya, (req, res) => {
  const { ism, telefon, kurs_id, holati } = req.body || {};
  if (!ism || !String(ism).trim()) return res.status(400).json({ xato: 'Ism kiritilishi shart' });
  const r = db.prepare(
    'UPDATE oquvchilar SET ism = ?, telefon = ?, kurs_id = ?, holati = ? WHERE id = ?'
  ).run(String(ism).trim(), String(telefon || '').trim(), kurs_id || null, holati || 'faol', req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: "O'quvchi topilmadi" });
  res.json({ holat: 'ok' });
});

app.delete('/api/oquvchilar/:id', avtorizatsiya, (req, res) => {
  const r = db.prepare('DELETE FROM oquvchilar WHERE id = ?').run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: "O'quvchi topilmadi" });
  res.json({ holat: 'ok' });
});

// ---------- CRM: arizalar ----------
app.get('/api/arizalar', avtorizatsiya, (req, res) => {
  res.json(db.prepare(`
    SELECT a.*, k.nomi AS kurs_nomi FROM arizalar a
    LEFT JOIN kurslar k ON k.id = a.kurs_id ORDER BY a.id DESC
  `).all());
});

app.put('/api/arizalar/:id', avtorizatsiya, (req, res) => {
  const { holati } = req.body || {};
  const ruxsat = ['yangi', 'aloqada', 'qabul_qilindi', 'rad_etildi'];
  if (!ruxsat.includes(holati)) return res.status(400).json({ xato: 'Holat noto\'g\'ri' });
  const r = db.prepare('UPDATE arizalar SET holati = ? WHERE id = ?').run(holati, req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: 'Ariza topilmadi' });
  res.json({ holat: 'ok' });
});

app.delete('/api/arizalar/:id', avtorizatsiya, (req, res) => {
  const r = db.prepare('DELETE FROM arizalar WHERE id = ?').run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: 'Ariza topilmadi' });
  res.json({ holat: 'ok' });
});

// ---------- CRM: kurslar ----------
app.get('/api/admin/kurslar', avtorizatsiya, (req, res) => {
  res.json(db.prepare(`
    SELECT k.*, (SELECT COUNT(*) FROM oquvchilar o WHERE o.kurs_id = k.id AND o.holati = 'faol') AS oquvchilar_soni
    FROM kurslar k ORDER BY k.id
  `).all());
});

app.post('/api/kurslar', avtorizatsiya, (req, res) => {
  const { nomi, tavsif, davomiyligi, narxi, belgi } = req.body || {};
  if (!nomi || !String(nomi).trim()) return res.status(400).json({ xato: 'Kurs nomi kiritilishi shart' });
  const r = db.prepare(
    'INSERT INTO kurslar (nomi, tavsif, davomiyligi, narxi, belgi) VALUES (?, ?, ?, ?, ?)'
  ).run(String(nomi).trim(), tavsif || '', davomiyligi || '', Number(narxi) || 0, belgi || '📘');
  res.status(201).json({ holat: 'ok', id: Number(r.lastInsertRowid) });
});

app.put('/api/kurslar/:id', avtorizatsiya, (req, res) => {
  const { nomi, tavsif, davomiyligi, narxi, belgi } = req.body || {};
  if (!nomi || !String(nomi).trim()) return res.status(400).json({ xato: 'Kurs nomi kiritilishi shart' });
  const r = db.prepare(
    'UPDATE kurslar SET nomi = ?, tavsif = ?, davomiyligi = ?, narxi = ?, belgi = ? WHERE id = ?'
  ).run(String(nomi).trim(), tavsif || '', davomiyligi || '', Number(narxi) || 0, belgi || '📘', req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: 'Kurs topilmadi' });
  res.json({ holat: 'ok' });
});

app.delete('/api/kurslar/:id', avtorizatsiya, (req, res) => {
  const r = db.prepare('DELETE FROM kurslar WHERE id = ?').run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: 'Kurs topilmadi' });
  res.json({ holat: 'ok' });
});

// ---------- CRM: ustozlar ----------
app.get('/api/admin/ustozlar', avtorizatsiya, (req, res) => {
  res.json(db.prepare('SELECT * FROM ustozlar ORDER BY id').all());
});

app.post('/api/ustozlar', avtorizatsiya, (req, res) => {
  const { ism, fan, tajriba, tavsif, telefon } = req.body || {};
  if (!ism || !String(ism).trim()) return res.status(400).json({ xato: 'Ism kiritilishi shart' });
  const r = db.prepare(
    'INSERT INTO ustozlar (ism, fan, tajriba, tavsif, telefon) VALUES (?, ?, ?, ?, ?)'
  ).run(String(ism).trim(), fan || '', tajriba || '', tavsif || '', telefon || '');
  res.status(201).json({ holat: 'ok', id: Number(r.lastInsertRowid) });
});

app.put('/api/ustozlar/:id', avtorizatsiya, (req, res) => {
  const { ism, fan, tajriba, tavsif, telefon } = req.body || {};
  if (!ism || !String(ism).trim()) return res.status(400).json({ xato: 'Ism kiritilishi shart' });
  const r = db.prepare(
    'UPDATE ustozlar SET ism = ?, fan = ?, tajriba = ?, tavsif = ?, telefon = ? WHERE id = ?'
  ).run(String(ism).trim(), fan || '', tajriba || '', tavsif || '', telefon || '', req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: 'Ustoz topilmadi' });
  res.json({ holat: 'ok' });
});

app.delete('/api/ustozlar/:id', avtorizatsiya, (req, res) => {
  const r = db.prepare('DELETE FROM ustozlar WHERE id = ?').run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: 'Ustoz topilmadi' });
  res.json({ holat: 'ok' });
});

// ---------- CRM: to'lovlar ----------
app.get('/api/tolovlar', avtorizatsiya, (req, res) => {
  res.json(db.prepare(`
    SELECT t.*, o.ism AS oquvchi_ism, k.nomi AS kurs_nomi FROM tolovlar t
    JOIN oquvchilar o ON o.id = t.oquvchi_id
    LEFT JOIN kurslar k ON k.id = o.kurs_id
    ORDER BY t.id DESC
  `).all());
});

app.post('/api/tolovlar', avtorizatsiya, (req, res) => {
  const { oquvchi_id, summa, sana, izoh } = req.body || {};
  if (!oquvchi_id) return res.status(400).json({ xato: "O'quvchini tanlang" });
  if (!Number(summa) || Number(summa) <= 0) return res.status(400).json({ xato: "Summani to'g'ri kiriting" });
  const oquvchi = db.prepare('SELECT id FROM oquvchilar WHERE id = ?').get(oquvchi_id);
  if (!oquvchi) return res.status(400).json({ xato: "O'quvchi topilmadi" });
  const r = db.prepare(
    'INSERT INTO tolovlar (oquvchi_id, summa, sana, izoh) VALUES (?, ?, ?, ?)'
  ).run(oquvchi_id, Number(summa), sana || new Date().toISOString().slice(0, 10), izoh || '');
  res.status(201).json({ holat: 'ok', id: Number(r.lastInsertRowid) });
});

app.delete('/api/tolovlar/:id', avtorizatsiya, (req, res) => {
  const r = db.prepare('DELETE FROM tolovlar WHERE id = ?').run(req.params.id);
  if (r.changes === 0) return res.status(404).json({ xato: "To'lov topilmadi" });
  res.json({ holat: 'ok' });
});

// ---------- Statik fayllar ----------
app.get('/admin', (req, res) => res.sendFile(path.join(__dirname, 'public', 'admin.html')));

// Sayt sahifalari uchun toza manzillar
const SAHIFALAR = {
  '/kurslar': 'kurslar.html',
  '/biz-haqimizda': 'biz-haqimizda.html',
  '/ustozlar': 'ustozlar.html',
  '/onlayn-tolov': 'onlayn-tolov.html',
  '/aloqa': 'aloqa.html',
  '/sharhlar': 'sharhlar.html',
  '/testlar': 'testlar.html'
};
for (const [manzil, fayl] of Object.entries(SAHIFALAR)) {
  app.get(manzil, (req, res) => res.sendFile(path.join(__dirname, 'public', fayl)));
}

app.use(express.static(path.join(__dirname, 'public')));

// Noma'lum API yo'llari uchun
app.use('/api', (req, res) => res.status(404).json({ xato: 'Bunday manzil mavjud emas' }));

app.listen(PORT, () => {
  console.log(`EduPoint serveri ishga tushdi: http://localhost:${PORT}`);
  console.log(`CRM panel: http://localhost:${PORT}/admin  (parol: ${ADMIN_PAROL})`);
  telegramBotniAniqlash().then(telegramBotniIshgaTushir);
});
