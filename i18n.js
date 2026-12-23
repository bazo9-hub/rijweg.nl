// i18n.js
const I18N = {
  ar: {
    navHome: "الرئيسية", navLessons: "الدروس", navExams: "الامتحانات", navGame: "اللعبة",
    navImportant: "الأسئلة المهمة", navWords: "الكلمات المهمة", navContact: "تواصل معنا",
    dayMode: "الوضع النهاري", nightMode: "الوضع الليلي",
    navPrivacy: "سياسة الخصوصية", navTerms: "شروط الاستخدام", navCopyright: "حقوق النشر",
    heroTitle: "دروس نظرية القيادة الهولندية",
    heroSub: "دروس وامتحانات وكلمات مهمة بالعربية والهولندية، للتحضير لامتحان الرخصة B.",
    contactTitle: "تواصل معنا",
    contactText: "ستتوفر طريقة التواصل معنا هنا قريباً."
  },
  nl: {
    navHome: "Home", navLessons: "Lessen", navExams: "Examens", navGame: "Spel",
    navImportant: "Belangrijke vragen", navWords: "Belangrijke woorden", navContact: "Contact",
    dayMode: "Dagmodus", nightMode: "Nachtmodus",
    navPrivacy: "Privacybeleid", navTerms: "Gebruiksvoorwaarden", navCopyright: "Auteursrecht",
    heroTitle: "Nederlandse theorielessen",
    heroSub: "Lessen, examens en belangrijke woorden in het Arabisch en Nederlands voor je theorie-examen B.",
    contactTitle: "Contact",
    contactText: "Binnenkort vind je hier hoe je contact met ons kunt opnemen."
  }
};

function t(key) {
  const lang = document.documentElement.lang;
  return (I18N[lang] && I18N[lang][key]) || I18N.nl[key] || key;
}

function setLanguage(lang) {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.getElementById("langPicker").value = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.dispatchEvent(new Event("langchange"));
}
