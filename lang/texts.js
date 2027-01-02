// texts.js
// The other languages. Dutch and Arabic stand next to each other in the files of the site. English, Ukrainian, Kurdish
// Sorani and Persian are in lang/en.js, lang/uk.js, lang/ckb.js and lang/fa.js, and only the file of the chosen language is loaded (i18n.js).
//
// A file in this folder fills LANG_TEXTS.<language> with:
//   texts      { Dutch text: translation }. The Dutch text is the key: change a Dutch text and the old translation is no longer
//              used, so the site shows the Dutch text until the translation is changed too
//   answers    { Dutch text: translation } for exam answers that have the Dutch term in brackets in other places. An answer never
//              has it, because that gives the right answer away: the explanation has it
//   functions  { place: function }, for texts with a number or a name in them, such as "EXAM_TEXT.open"
//   scene      the description of a situation of "Who goes first?" in words
// The tests (tests/run.ps1) check that nothing is missing and make the REVIEW files.

const LANG_TEXTS = {};

// One text in another language. Without a translation it stays Dutch.
const translated = (text, lang) => LANG_TEXTS[lang]?.texts[text] ?? text;

const ANSWER = /^EXAMS\.\d+\.questions\.\d+\.o\./; // the place of an answer of an exam question

// A Dutch text, list of texts, group of texts or function, in another language.
function inLanguage(value, lang, place) {
  if (typeof value === "string") return ANSWER.test(place) && LANG_TEXTS[lang]?.answers?.[value] || translated(value, lang);
  if (typeof value === "function") return LANG_TEXTS[lang]?.functions[place] || value;
  if (Array.isArray(value)) return value.map((v, k) => inLanguage(v, lang, `${place}.${k}`));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, inLanguage(v, lang, `${place}.${k}`)]));
  return value;
}

// Looks for every { nl, ar } in the data and gives found(group, place) for each of them.
function eachGroup(data, place, found) {
  if (!data || typeof data !== "object") return;
  if ("nl" in data && "ar" in data) return found(data, place);
  for (const [k, v] of Object.entries(data)) eachGroup(v, `${place}.${k}`, found);
}
const addTexts = (data, place, lang) => eachGroup(data, place, (group, at) => { group[lang] ||= inLanguage(group.nl, lang, at); });

// All data of the site with { nl, ar } in it. The driving game adds its own when it is opened (arnhem/main.js).
const textData = () => ({
  I18N, EXAM_TEXT, LESSON_TEXT, GAME_TEXT, GAMES_TEXT, SIGN_TEXT, GUIDE_TEXT, SCENE_TEXT, MISTAKE_TEXT, DAILY_TEXT, CARD_TEXT, COUNTDOWN_TEXT,
  DUEL_TEXT, BADGE_TEXT, BADGES, REPORT_TEXT, SHARE_TEXT, PARTY_TEXT, SAVED_TEXT, TAP_TEXT, LISTEN_TEXT, MYCAR_TEXT, CERT_TEXT, POINT_TEXT, HOME_TEXT,
  ACCOUNT_TEXT, ERROR_TEXT, RATING_TEXT, TOUR_TEXT, APP_TEXT, LEGAL_DATE, LEGAL, LEVELS, SIGN_LEVELS, GUIDE_TYPES, WHY, LESSONS, EXAMS, IMPORTANT, WORDS
});
