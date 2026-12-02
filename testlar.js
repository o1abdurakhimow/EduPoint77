// EduPoint — onlayn testlar ma'lumotlari
// Har bir savolda `togri` — to'g'ri javobning indeksi (0 dan boshlanadi).
// To'g'ri javoblar faqat serverda saqlanadi va brauzerga yuborilmaydi.

const TESTLAR = {
  ingliz: {
    kalit: 'ingliz',
    nomi: 'Ingliz tili',
    belgi: 'globus',
    izoh: "Grammatika, so'z boyligi va tushunishni tekshiruvchi 8 savol.",
    davomiylik: '10 daqiqa',
    savollar: [
      {
        savol: 'She ___ to school every day.',
        variantlar: ['go', 'goes', 'going', 'gone'],
        togri: 1
      },
      {
        savol: 'I have lived here ___ 2018.',
        variantlar: ['for', 'since', 'from', 'at'],
        togri: 1
      },
      {
        savol: "«Child» so'zining ko'plik shakli qaysi?",
        variantlar: ['childs', 'childes', 'children', 'childrens'],
        togri: 2
      },
      {
        savol: 'They ___ football now.',
        variantlar: ['play', 'plays', 'are playing', 'played'],
        togri: 2
      },
      {
        savol: "«Expensive» so'zining teskarisi qaysi?",
        variantlar: ['cheap', 'rich', 'costly', 'free'],
        togri: 0
      },
      {
        savol: 'If it rains, we ___ at home.',
        variantlar: ['stay', 'stayed', 'will stay', 'staying'],
        togri: 2
      },
      {
        savol: "Qaysi so'z fe'l (verb)?",
        variantlar: ['beautiful', 'quickly', 'run', 'happy'],
        togri: 2
      },
      {
        savol: "I'm looking forward ___ you.",
        variantlar: ['to meet', 'meeting', 'meet', 'met'],
        togri: 1
      }
    ]
  },

  matematika: {
    kalit: 'matematika',
    nomi: 'Matematika',
    belgi: 'kalkulyator',
    izoh: 'Hisoblash, algebra va geometriya bo‘yicha 8 savol.',
    davomiylik: '12 daqiqa',
    savollar: [
      {
        savol: '200 ning 15% i nechaga teng?',
        variantlar: ['20', '25', '30', '35'],
        togri: 2
      },
      {
        savol: '3x − 7 = 14 tenglamani yeching.',
        variantlar: ['x = 5', 'x = 6', 'x = 7', 'x = 8'],
        togri: 2
      },
      {
        savol: "Uchburchak ichki burchaklarining yig'indisi necha gradus?",
        variantlar: ['90°', '180°', '270°', '360°'],
        togri: 1
      },
      {
        savol: '2⁵ nechaga teng?',
        variantlar: ['16', '25', '32', '64'],
        togri: 2
      },
      {
        savol: '(x + 2)(x − 2) ifodani soddalashtiring.',
        variantlar: ['x² − 4', 'x² + 4', 'x² − 4x + 4', 'x² + 4x + 4'],
        togri: 0
      },
      {
        savol: '0,25 ni foizda ifodalang.',
        variantlar: ['2,5%', '25%', '250%', '0,25%'],
        togri: 1
      },
      {
        savol: '12 va 18 sonlarining eng katta umumiy bo‘luvchisi (EKUB) qaysi?',
        variantlar: ['2', '3', '6', '9'],
        togri: 2
      },
      {
        savol: 'Kvadratning perimetri 36 sm. Uning tomoni necha sm?',
        variantlar: ['6', '8', '9', '12'],
        togri: 2
      }
    ]
  },

  dasturlash: {
    kalit: 'dasturlash',
    nomi: 'Dasturlash',
    belgi: 'kod',
    izoh: 'Web asoslari, JavaScript va Git bo‘yicha 8 savol.',
    davomiylik: '12 daqiqa',
    savollar: [
      {
        savol: 'HTML nima uchun ishlatiladi?',
        variantlar: [
          'Sahifa tuzilishini belgilash uchun',
          'Dizaynni bo‘yash uchun',
          'Ma’lumotlar bazasini boshqarish uchun',
          'Serverni ishga tushirish uchun'
        ],
        togri: 0
      },
      {
        savol: 'CSS ning asosiy vazifasi nima?',
        variantlar: [
          'Ma’lumotlarni saqlash',
          'Sahifa ko‘rinishini bezash',
          'So‘rovlarni qayta ishlash',
          'Testlarni yozish'
        ],
        togri: 1
      },
      {
        savol: "JavaScript da o'zgartiruvchi (variable) e'lon qilish uchun qaysi kalit so'z ishlatiladi?",
        variantlar: ['let', 'varible', 'define', 'int'],
        togri: 0
      },
      {
        savol: 'Massiv (array) elementlarining indeksi nechidan boshlanadi?',
        variantlar: ['0', '1', '2', '-1'],
        togri: 0
      },
      {
        savol: 'console.log(typeof "5") nima chiqaradi?',
        variantlar: ['number', 'string', 'boolean', 'undefined'],
        togri: 1
      },
      {
        savol: 'Qaysi operator qoldiqni (modul) hisoblaydi?',
        variantlar: ['/', '%', '//', '^'],
        togri: 1
      },
      {
        savol: 'Git da repozitoriyani nusxalash uchun qaysi buyruq ishlatiladi?',
        variantlar: ['git push', 'git clone', 'git commit', 'git init'],
        togri: 1
      },
      {
        savol: '10 % 3 nechaga teng?',
        variantlar: ['1', '2', '3', '0'],
        togri: 0
      }
    ]
  },

  rus: {
    kalit: 'rus',
    nomi: 'Rus tili',
    belgi: 'kitob',
    izoh: "So'z boyligi va oddiy grammatika bo'yicha 8 savol.",
    davomiylik: '10 daqiqa',
    savollar: [
      {
        savol: '«Здравствуйте» so‘zining tarjimasi qaysi?',
        variantlar: ['Xayr', 'Assalomu alaykum', 'Rahmat', 'Kechirasiz'],
        togri: 1
      },
      {
        savol: '«Как дела?» nimani anglatadi?',
        variantlar: ['Ismingiz nima?', 'Qalaysiz?', 'Qayerdansiz?', 'Necha yoshdasiz?'],
        togri: 1
      },
      {
        savol: '«Men o‘qiyman» gapining ruscha tarjimasi qaysi?',
        variantlar: ['Я читаю', 'Я читал', 'Я буду читать', 'Я читаю книгу'],
        togri: 0
      },
      {
        savol: '«Книга» so‘zining ko‘plik shakli qaysi?',
        variantlar: ['книгы', 'книги', 'книгах', 'книгой'],
        togri: 1
      },
      {
        savol: '«Спасибо» so‘zi nimani anglatadi?',
        variantlar: ['Salom', 'Rahmat', 'Xayr', 'Iltimos'],
        togri: 1
      },
      {
        savol: '«Uy» so‘zining ruscha tarjimasi qaysi?',
        variantlar: ['дом', 'стол', 'окно', 'дверь'],
        togri: 0
      },
      {
        savol: '«Меня зовут Али» gapining ma’nosi nima?',
        variantlar: ['Men Alini bilaman', 'Mening ismim Ali', 'Ali men bilan', 'Ali uyda'],
        togri: 1
      },
      {
        savol: 'Rus alifbosida nechta harf bor?',
        variantlar: ['26', '31', '33', '36'],
        togri: 2
      }
    ]
  }
};

module.exports = TESTLAR;
