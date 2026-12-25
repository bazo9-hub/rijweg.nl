// i18n.js
const I18N = {
  ar: {
    navHome: "الرئيسية", navLessons: "الدروس", navExams: "الامتحانات", navGame: "اللعبة", navGames: "الألعاب", navAccount: "حسابي", navMistakes: "مراجعة أخطائي", navDaily: "التحدي اليومي", navGuide: "موسوعة العلامات", navMore: "المزيد", navCards: "بطاقات الكلمات", navDuel: "تحدَّ صديقاً", countdownTitle: "كم بقي على امتحانك؟", countdownLine: "هدف صغير كل يوم، حتى تجيب عن كل الأسئلة قبل امتحانك.", dailyLine: "10 أسئلة كل يوم، وهي نفسها للجميع. كم يوماً متتالياً تستطيع؟",
    navImportant: "الأسئلة المهمة", navWords: "الكلمات المهمة", navContact: "تواصل معنا",
    dayMode: "الوضع النهاري", nightMode: "الوضع الليلي",
    navPrivacy: "سياسة الخصوصية", navTerms: "شروط الاستخدام", navCopyright: "حقوق النشر",
    heroTitle: "نظرية القيادة الهولندية", heroBtn: "ابدأ الدرس الأول",
    carTitle: "جاهز للطريق", carLine: "تعلّم خطوة بخطوة، وانطلق بثقة نحو امتحانك النظري.",
    gameTitle: "قُد وقرّر", gameLine: "تقترب سيارتك من موقف على الطريق، والوقت يمر. ماذا تفعل؟", gameBtn: "العب الآن",
    examsTitle: "تدرّب على الأسئلة", examsLine: "اختر جواباً واقرأ السبب فوراً. بعدها ابدأ امتحاناً تدريبياً كاملاً.", examsBtn: "إلى الامتحانات",
    lessonsTitle: "اتبع اللوحات", lessonsLine: "اختر موضوعاً. كل لوحة تفتح درساً.", lessonsBtn: "كل الدروس",
    importantTitle: "سؤال قصير وجواب قصير", importantLine: "اضغط على السؤال لترى الجواب.", importantBtn: "كل الأسئلة المهمة",
    wordsTitle: "كلمات الطريق باللغتين", wordsLine: "الكلمة الهولندية، ومعناها بالعربية بجانبها.", wordsBtn: "كل الكلمات",
    boardTitle: "لوحة المتصدرين", boardLine: "اجمع النقاط من الدروس والامتحانات واللعبة. الكل يرى الاسم المستعار والنقاط فقط.",
    footLine: "موقع مجاني للتدرّب على نظرية القيادة الهولندية.",
    heroSub: "دروس وامتحانات وكلمات مهمة بالعربية والهولندية، للتحضير لامتحان الرخصة B.",
    contactTitle: "تواصل معنا",
    contactText: "ستتوفر طريقة التواصل معنا هنا قريباً."
  },
  nl: {
    navHome: "Home", navLessons: "Lessen", navExams: "Examens", navGame: "Spel", navGames: "Spelletjes", navAccount: "Account", navMistakes: "Mijn fouten oefenen", navDaily: "Dagelijkse uitdaging", navGuide: "Bordenwijzer", navMore: "Meer", navCards: "Woordkaarten", navDuel: "Daag een vriend uit", countdownTitle: "Op weg naar je examen", countdownLine: "Elke dag een klein doel, zodat je alle vragen kent voordat je examen doet.", dailyLine: "Elke dag 10 vragen, voor iedereen dezelfde. Hoeveel dagen op rij haal jij?",
    navImportant: "Belangrijke vragen", navWords: "Belangrijke woorden", navContact: "Contact",
    dayMode: "Dagmodus", nightMode: "Nachtmodus",
    navPrivacy: "Privacybeleid", navTerms: "Gebruiksvoorwaarden", navCopyright: "Auteursrecht",
    heroTitle: "Nederlandse rijtheorie", heroBtn: "Begin met les 1",
    carTitle: "Klaar voor de weg", carLine: "Leer stap voor stap en ga met vertrouwen naar je theorie-examen.",
    gameTitle: "Rijd en beslis", gameLine: "Je rijdt op een situatie af en de klok loopt. Wat doe jij?", gameBtn: "Speel nu",
    examsTitle: "Oefen met vragen", examsLine: "Kies een antwoord en lees meteen waarom. Begin daarna een heel oefenexamen.", examsBtn: "Naar de examens",
    lessonsTitle: "Volg de borden", lessonsLine: "Kies een onderwerp. Elk bord opent een les.", lessonsBtn: "Alle lessen",
    importantTitle: "Korte vraag, kort antwoord", importantLine: "Tik op een vraag voor het antwoord.", importantBtn: "Alle belangrijke vragen",
    wordsTitle: "Verkeerswoorden in twee talen", wordsLine: "Het Nederlandse woord, met de Arabische betekenis ernaast.", wordsBtn: "Alle woorden",
    boardTitle: "Ranglijst", boardLine: "Verdien punten met lessen, examens en het spel. Iedereen ziet alleen je bijnaam en je punten.",
    footLine: "Een gratis website om te oefenen voor de Nederlandse rijtheorie.",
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
