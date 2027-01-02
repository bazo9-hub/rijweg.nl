// i18n.js

// The languages of the site. visible: false hides a language from the menu, for example until a native speaker has checked it.
// Its translations stay, and somebody who chose it before gets Dutch.
// locale: how dates and numbers are written (the Kurdish names of days and months are in lang/ckb.js).
// font: the letters that the normal font does not have. Only loaded for that language (styles.css).
const LANGUAGES = {
  nl: { visible: true, name: "Nederlands", dir: "ltr", locale: "nl" },
  ar: { visible: true, name: "العربية", dir: "rtl", locale: "ar-u-nu-latn" },
  en: { visible: true, name: "English", dir: "ltr", locale: "en-GB" },
  uk: { visible: true, name: "Українська", dir: "ltr", locale: "uk", font: "Noto Sans" },
  ckb: { visible: true, name: "کوردی (سۆرانی)", dir: "rtl", locale: "en-GB", font: "Noto Sans Arabic" },
  fa: { visible: true, name: "فارسی", dir: "rtl", locale: "fa-IR-u-ca-gregory-nu-latn", font: "Noto Sans Arabic" }
};
// The language that stands next to Dutch in the word list, on the word cards and in the sign guide.
const wordLang = () => currentLang() === "nl" ? "ar" : currentLang();
const langAttr = lang => `lang="${lang}" dir="${LANGUAGES[lang].dir}"`;
// A date in the language of the site. options: as for Intl.DateTimeFormat.
function dateText(date, options) {
  const lang = currentLang(), own = LANG_TEXTS[lang]?.dates;
  if (!own) return new Intl.DateTimeFormat(LANGUAGES[lang].locale, { ...options, timeZone: "UTC" }).format(date);
  const day = options.weekday && own[options.weekday === "long" ? "days" : "short"][date.getUTCDay()];
  if (!options.day) return day;
  return `${day ? `${day}، ` : ""}${date.getUTCDate()}ی ${own.months[date.getUTCMonth()]}${options.year ? `ی ${date.getUTCFullYear()}` : ""}`;
}

// A hidden language is taken out of the menu.
const hideLanguages = () => [...document.getElementById("langPicker").options].forEach(option => { if (!LANGUAGES[option.value].visible) option.remove(); });
hideLanguages();

// English, Ukrainian, Kurdish and Persian have their own file (lang/texts.js). The chosen one is read here, before the rest of the site.
if (/^(en|uk|ckb|fa)$/.test(document.documentElement.lang) && LANGUAGES[document.documentElement.lang].visible)
  document.write(`<script src="lang/${document.documentElement.lang}.js"><\/script>`);
const loadLanguage = lang => new Promise(done => {
  const script = Object.assign(document.createElement("script"), { src: `lang/${lang}.js`, onload: () => done(true), onerror: () => { script.remove(); done(false); } });
  document.body.append(script);
});

const I18N = {
  ar: {
    navHome: "الرئيسية", navLessons: "الدروس", navExams: "الامتحانات", navGame: "اللعبة", navGames: "الألعاب", navAccount: "حسابي", navMistakes: "مراجعة أخطائي", navDaily: "التحدي اليومي", navGuide: "موسوعة العلامات", navMore: "المزيد", navCards: "بطاقات الكلمات", navDuel: "تحدَّ صديقاً", navSaved: "المحفوظات", navScenes: "من يمر أولاً؟", navArnhem: "القيادة في آرنهيم", countdownTitle: "كم بقي على امتحانك؟", countdownLine: "هدف صغير كل يوم، حتى تجيب عن كل الأسئلة قبل امتحانك.", dailyLine: "10 أسئلة كل يوم، وهي نفسها للجميع. كم يوماً متتالياً تستطيع؟",
    navImportant: "الأسئلة المهمة", navWords: "الكلمات المهمة", navContact: "تواصل معنا",
    dayMode: "الوضع النهاري", nightMode: "الوضع الليلي",
    navPrivacy: "سياسة الخصوصية", navTerms: "شروط الاستخدام", navCopyright: "حقوق النشر",
    heroTitle: "نظرية القيادة الهولندية", heroBtn: "ابدأ الدرس الأول",
    gameTitle: "قُد وقرّر", gameLine: "تقترب سيارتك من موقف على الطريق، والوقت يمر. ماذا تفعل؟", gameBtn: "العب الآن",
    examsTitle: "تدرّب على الأسئلة", examsLine: "اختر جواباً واقرأ السبب فوراً. بعدها ابدأ امتحاناً تدريبياً كاملاً.", examsBtn: "إلى الامتحانات",
    lessonsTitle: "اتبع اللوحات", lessonsLine: "اختر موضوعاً. كل لوحة تفتح درساً.", lessonsBtn: "كل الدروس",
    importantTitle: "سؤال قصير وجواب قصير", importantLine: "اضغط على السؤال لترى الجواب.", importantBtn: "كل الأسئلة المهمة",
    wordsTitle: "كلمات الطريق بست لغات", wordsLine: "الكلمة الهولندية، ومعناها بالعربية بجانبها.", wordsBtn: "كل الكلمات",
    boardTitle: "لوحة المتصدرين", boardLine: "اجمع النقاط من الدروس والامتحانات واللعبة. الكل يرى الاسم المستعار والنقاط فقط.",
    footLine: "موقع مجاني للتدرّب على نظرية القيادة الهولندية.",
    heroSub: "دروس وامتحانات وكلمات مهمة بالهولندية والعربية والإنجليزية والأوكرانية والكردية (السورانية) والفارسية، للتحضير لامتحان الرخصة B.",
    contactTitle: "تواصل معنا",
    contactText: "هل لديك سؤال؟ تواصل معنا."
  },
  nl: {
    navHome: "Home", navLessons: "Lessen", navExams: "Examens", navGame: "Spel", navGames: "Spelletjes", navAccount: "Account", navMistakes: "Mijn fouten oefenen", navDaily: "Dagelijkse uitdaging", navGuide: "Bordenwijzer", navMore: "Meer", navCards: "Woordkaarten", navDuel: "Daag een vriend uit", navSaved: "Bewaard", navScenes: "Wie gaat eerst?", navArnhem: "Rijden in Arnhem", countdownTitle: "Op weg naar je examen", countdownLine: "Elke dag een klein doel, zodat je alle vragen kent voordat je examen doet.", dailyLine: "Elke dag 10 vragen, voor iedereen dezelfde. Hoeveel dagen op rij haal jij?",
    navImportant: "Belangrijke vragen", navWords: "Belangrijke woorden", navContact: "Contact",
    dayMode: "Dagmodus", nightMode: "Nachtmodus",
    navPrivacy: "Privacybeleid", navTerms: "Gebruiksvoorwaarden", navCopyright: "Auteursrecht",
    heroTitle: "Nederlandse rijtheorie", heroBtn: "Begin met les 1",
    gameTitle: "Rijd en beslis", gameLine: "Je rijdt op een situatie af en de klok loopt. Wat doe jij?", gameBtn: "Speel nu",
    examsTitle: "Oefen met vragen", examsLine: "Kies een antwoord en lees meteen waarom. Begin daarna een heel oefenexamen.", examsBtn: "Naar de examens",
    lessonsTitle: "Volg de borden", lessonsLine: "Kies een onderwerp. Elk bord opent een les.", lessonsBtn: "Alle lessen",
    importantTitle: "Korte vraag, kort antwoord", importantLine: "Tik op een vraag voor het antwoord.", importantBtn: "Alle belangrijke vragen",
    wordsTitle: "Verkeerswoorden in zes talen", wordsLine: "Het Nederlandse woord, met de Arabische betekenis ernaast.", wordsBtn: "Alle woorden",
    boardTitle: "Ranglijst", boardLine: "Verdien punten met lessen, examens en het spel. Iedereen ziet alleen je bijnaam en je punten.",
    footLine: "Een gratis website om te oefenen voor de Nederlandse rijtheorie.",
    heroSub: "Lessen, examens en belangrijke woorden in het Nederlands, Arabisch, Engels, Oekraïens, Koerdisch (Sorani) en Perzisch voor je theorie-examen B.",
    contactTitle: "Contact",
    contactText: "Heb je een vraag? Neem contact met ons op."
  }
};

function t(key) {
  const lang = document.documentElement.lang;
  return (I18N[lang] && I18N[lang][key]) || I18N.nl[key] || key;
}

let wantedLanguage = ""; // the last choice, also while its file is still loading

function setLanguage(lang) {
  if (!LANGUAGES[lang]?.visible) lang = "nl";
  wantedLanguage = lang;
  if (!(lang in I18N) && !LANG_TEXTS[lang]) {
    // Without internet the file may be missing: then the language stays as it was.
    loadLanguage(lang).then(ok => { if (wantedLanguage === lang) setLanguage(ok ? lang : currentLang()); });
    return;
  }
  if (!(lang in I18N)) for (const [name, data] of Object.entries(textData())) addTexts(data, name, lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = LANGUAGES[lang].dir;
  document.getElementById("langPicker").value = lang;
  document.querySelectorAll("[data-i18n]").forEach(el => {
    el.textContent = t(el.dataset.i18n);
  });
  document.dispatchEvent(new Event("langchange"));
}
