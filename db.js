// EduPoint — ma'lumotlar bazasi qatlami (SQLite)
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync(path.join(__dirname, 'edupoint.db'));

db.exec(`
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS kurslar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nomi TEXT NOT NULL,
    tavsif TEXT DEFAULT '',
    davomiyligi TEXT DEFAULT '',
    narxi INTEGER DEFAULT 0,
    belgi TEXT DEFAULT '📘',
    yaratilgan TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS ustozlar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ism TEXT NOT NULL,
    fan TEXT DEFAULT '',
    tajriba TEXT DEFAULT '',
    tavsif TEXT DEFAULT '',
    telefon TEXT DEFAULT '',
    yaratilgan TEXT DEFAULT (datetime('now', 'localtime'))
  );

  CREATE TABLE IF NOT EXISTS oquvchilar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ism TEXT NOT NULL,
    telefon TEXT NOT NULL,
    kurs_id INTEGER,
    holati TEXT DEFAULT 'faol',
    yaratilgan TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (kurs_id) REFERENCES kurslar(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS arizalar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ism TEXT NOT NULL,
    telefon TEXT NOT NULL,
    kurs_id INTEGER,
    holati TEXT DEFAULT 'yangi',
    yaratilgan TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (kurs_id) REFERENCES kurslar(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS tolovlar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    oquvchi_id INTEGER NOT NULL,
    summa INTEGER NOT NULL,
    sana TEXT DEFAULT (date('now', 'localtime')),
    izoh TEXT DEFAULT '',
    FOREIGN KEY (oquvchi_id) REFERENCES oquvchilar(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS sharhlar (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ism TEXT NOT NULL,
    kurs_id INTEGER,
    baho INTEGER NOT NULL DEFAULT 5,
    matn TEXT NOT NULL,
    yaratilgan TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY (kurs_id) REFERENCES kurslar(id) ON DELETE SET NULL
  );

  CREATE TABLE IF NOT EXISTS test_natijalari (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ism TEXT NOT NULL,
    telefon TEXT DEFAULT '',
    yonalish TEXT NOT NULL,
    togri INTEGER NOT NULL DEFAULT 0,
    jami INTEGER NOT NULL DEFAULT 0,
    javoblar TEXT DEFAULT '[]',
    yaratilgan TEXT DEFAULT (datetime('now', 'localtime'))
  );
`);

// Boshlang'ich ma'lumotlar (faqat jadval bo'sh bo'lsa)
const kurslarSoni = db.prepare('SELECT COUNT(*) AS s FROM kurslar').get().s;
if (kurslarSoni === 0) {
  const qoshish = db.prepare(
    "INSERT INTO kurslar (nomi, tavsif, davomiyligi, narxi, belgi) VALUES (?, ?, ?, ?, ?)"
  );
  qoshish.run('Ingliz tili', 'Noldan boshlab yuqori darajagacha, IELTS va so\'zlashuv guruhlari.', '9 oy', 450000, '🇬🇧');
  qoshish.run('Matematika', 'Maktab dasturini mustahkamlash va oliy o\'quv yurtiga tayyorlov.', '9 oy', 400000, '📐');
  qoshish.run('IT', 'Frontend dasturlash, kompyuter savodxonligi va grafik dizayn.', '6 oy', 600000, '💻');
  qoshish.run('Rus tili', 'So\'zlashuv va grammatika, ish va o\'qish uchun rus tili.', '6 oy', 400000, '📖');
}

const ustozlarSoni = db.prepare('SELECT COUNT(*) AS s FROM ustozlar').get().s;
if (ustozlarSoni === 0) {
  const qoshish = db.prepare(
    'INSERT INTO ustozlar (ism, fan, tajriba, tavsif, telefon) VALUES (?, ?, ?, ?, ?)'
  );
  qoshish.run('Dilnoza Karimova', 'Ingliz tili', '8 yil', 'IELTS 8.0, xalqaro sertifikatga ega. 500 dan ortiq o\'quvchini tayyorlagan.', '+998 90 111 22 33');
  qoshish.run('Sardor Aliyev', 'Matematika', '12 yil', 'Olimpiada masalalari bo\'yicha murabbiy, respublika g\'oliblarini tayyorlagan.', '+998 90 222 33 44');
  qoshish.run('Javohir Toshev', 'IT', '6 yil', 'Frontend dasturchi, amaliy loyihalar asosida dars o\'tadi.', '+998 90 333 44 55');
  qoshish.run('Nilufar Yusupova', 'Rus tili', '10 yil', 'So\'zlashuv metodikasi bo\'yicha mutaxassis, guruhlarda jonli muloqot.', '+998 90 444 55 66');
}

// Boshlang'ich sharhlar (saytda avvaldan ko'rsatilgan fikrlar bazaga ko'chiriladi)
const sharhlarSoni = db.prepare('SELECT COUNT(*) AS s FROM sharhlar').get().s;
if (sharhlarSoni === 0) {
  const kursId = (nom) => {
    const qator = db.prepare('SELECT id FROM kurslar WHERE nomi LIKE ? LIMIT 1').get(nom + '%');
    return qator ? qator.id : null;
  };
  const qoshish = db.prepare('INSERT INTO sharhlar (ism, kurs_id, baho, matn) VALUES (?, ?, ?, ?)');
  qoshish.run(
    'Aziza Karimova',
    kursId('Ingliz tili'),
    5,
    "IELTS 7.0 oldim. Ustoz har bir xatoni alohida tushuntirardi, guruh kichik bo'lgani uchun gapirishga ko'p imkoniyat bor edi."
  );
  qoshish.run(
    'Javohir Tursunov',
    kursId('Matematika'),
    5,
    "Matematikadan qo'rqardim. Uch oyda maktab baholarim 3 dan 5 ga ko'tarildi. Har oy test bo'lishi natijani ko'rishga yordam berdi."
  );
  qoshish.run(
    'Malika Nazarova',
    kursId('IT'),
    5,
    "IT kursida birinchi loyihamni yozdim. To'lovni onlayn qildim — bir qo'ng'iroq bilan hal bo'ldi, navbat kutish yo'q."
  );
}

module.exports = db;
