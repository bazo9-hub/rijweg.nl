
const LANG_TEXT = {
  ar: {
    dir: "rtl",
    navHome: "الرئيسية", navLessons: "الدروس", navExams: "الامتحانات",
    navImportant: "الأسئلة المهمة", navWords: "الكلمات المهمة", navContact: "تواصل معنا",
    heroTitle: "ادرس نظري السواقة الهولندي مع RijWeg NL",
    heroSub: "كل قسم مفصول في كود مستقل لسهولة التطوير ومنع توقف باقي الصفحات.",
    next: "التالي", prev: "السابق", finish: "النتيجة", restart: "إعادة",
    right: "صحيح ✓", wrong: "خطأ ✗", score: "النتيجة"
  },
  nl: {
    dir: "ltr",
    navHome: "Home", navLessons: "Lessen", navExams: "Examens",
    navImportant: "Belangrijke vragen", navWords: "Woorden", navContact: "Contact",
    heroTitle: "Leer de Nederlandse auto-theorie met RijWeg NL",
    heroSub: "Elk onderdeel heeft eigen code voor eenvoudig onderhoud.",
    next: "Volgende", prev: "Vorige", finish: "Resultaat", restart: "Opnieuw",
    right: "Juist ✓", wrong: "Fout ✗", score: "Score"
  },
  en: {
    dir: "ltr",
    navHome: "Home", navLessons: "Lessons", navExams: "Exams",
    navImportant: "Important Qs", navWords: "Key Words", navContact: "Contact",
    heroTitle: "Study Dutch Driving Theory with RijWeg NL",
    heroSub: "Each section has its own standalone code file.",
    next: "Next", prev: "Previous", finish: "Results", restart: "Restart",
    right: "Correct ✓", wrong: "Incorrect ✗", score: "Score"
  },
  ku: {
    dir: "ltr",
    navHome: "Sereke", navLessons: "Ders", navExams: "Ezmûn",
    navImportant: "Pirsên Girîng", navWords: "Peyv", navContact: "Têkilî",
    heroTitle: "Teoriya ajotinê ya Holendî bi RijWeg NL bixwîne",
    heroSub: "Her beşek koda xwe ya taybet heye.",
    next: "Pêş", prev: "Paş", finish: "Encam", restart: "Ji nû ve",
    right: "Rast ✓", wrong: "Şaş ✗", score: "Encam"
  },
  tr: {
    dir: "ltr",
    navHome: "Ana Sayfa", navLessons: "Dersler", navExams: "Sınavlar",
    navImportant: "Önemli Sorular", navWords: "Kelimeler", navContact: "İletişim",
    heroTitle: "RijWeg NL ile Hollanda ehliyet teorisini çalışın",
    heroSub: "Her bölüm için ayrı kod yapısı.",
    next: "Sonraki", prev: "Önceki", finish: "Sonuç", restart: "Tekrar",
    right: "Doğru ✓", wrong: "Yanlış ✗", score: "Puan"
  }
};

let currentLang = "ar";
const langListeners = [];

function t(key) {
  return (LANG_TEXT[currentLang] && LANG_TEXT[currentLang][key]) || LANG_TEXT.ar[key] || key;
}

function onLangChange(fn) {
  langListeners.push(fn);
}

function setLanguage(lang) {
  currentLang = LANG_TEXT[lang] ? lang : "ar";
  document.documentElement.lang = currentLang;
  document.documentElement.dir = LANG_TEXT[currentLang].dir;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  langListeners.forEach(fn => fn(currentLang));
}

/* يخلط الأسئلة الفريدة مرة واحدة دون تكرار، ويخلط خيارات كل سؤال */
function prepareUniqueQuestions(rawList) {
  const copy = rawList.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  return copy.map(item => {
    const order = [0, 1, 2, 3];
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    const shuffledOptions = {};
    ["ar", "nl", "en", "ku", "tr"].forEach(l => {
      shuffledOptions[l] = order.map(idx => item.o[l][idx]);
    });
    return {
      q: item.q,
      o: shuffledOptions,
      a: order.indexOf(item.a),
      e: item.e
    };
  });
}
