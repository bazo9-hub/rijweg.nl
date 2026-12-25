// daily.js
// The daily challenge: every day 10 questions from the exams, the same ones for everybody. The date decides which ones,
// so no server is needed. The day is the date in the Netherlands.
// Saved: streak: { days: { "2026-12-25": 8 }, longest: 4 }. days: completed days with the number of right answers.
// The points are part of the progress (see progress.js): daily: right answers per day, bonus: 1 for every STREAK_BONUS.

const DAILY_COUNT = 10;
const STREAK_BONUS = [7, 30, 100]; // days in a row that give a bonus, each of them once

const DAILY_TEXT = {
  ar: {
    title: "التحدي اليومي", intro: "كل يوم 10 أسئلة جديدة من الامتحانات، وهي نفسها للجميع. أكملها كل يوم لتطول سلسلتك.",
    streak: "سلسلة الأيام", longest: "أطول سلسلة", points: "5 نقاط لكل إجابة صحيحة. 10 نقاط إضافية عندما تصل السلسلة إلى 7 ثم 30 ثم 100 يوم.",
    start: "ابدأ تحدي اليوم", resume: "أكمل تحدي اليوم", again: "أعد للتدريب", open: "لم تكمل تحدي اليوم بعد", done: "أكملت تحدي اليوم", score: "نتيجتك اليوم",
    practice: "تدريب: بدون نقاط", keep: "يمكنك الخروج والمتابعة لاحقاً اليوم.", dayDone: "أكملت هذا اليوم", dayOpen: "لم تكمل هذا اليوم", go: "إلى التحدي",
    finished: "أكملت تحدي اليوم!", trained: "انتهى التدريب", bonus: n => `مكافأة ${{ 7: "7 أيام متتالية", 30: "30 يوماً متتالياً", 100: "100 يوم متتالٍ" }[n]}: +10 نقاط`, tomorrow: "عد غداً لأسئلة جديدة.", home: "إلى الصفحة الرئيسية", stays: "حُفظ السؤال في «مراجعة أخطائي»."
  },
  nl: {
    title: "Dagelijkse uitdaging", intro: "Elke dag 10 nieuwe vragen uit de examens, voor iedereen dezelfde. Maak ze elke dag en je reeks groeit.",
    streak: "Dagen op rij", longest: "Langste reeks", points: "5 punten per goed antwoord. 10 punten extra bij 7, 30 en 100 dagen op rij.",
    start: "Start de uitdaging", resume: "Ga verder met de uitdaging", again: "Nog eens oefenen", open: "Vandaag nog niet gedaan", done: "Vandaag gedaan", score: "Je score van vandaag",
    practice: "Oefenen: geen punten", keep: "Je kunt stoppen en later vandaag verdergaan.", dayDone: "gedaan", dayOpen: "niet gedaan", go: "Naar de uitdaging",
    finished: "Uitdaging klaar!", trained: "Klaar met oefenen", bonus: n => `Bonus voor ${n} dagen op rij: +10 punten`, tomorrow: "Morgen staan er nieuwe vragen klaar.", home: "Naar de homepage", stays: "De vraag staat nu bij ‘Mijn fouten oefenen’."
  }
};

/* ---------- The date and the questions of a day ---------- */

function dutchDay(when = new Date()) {
  const part = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Amsterdam", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(when).map(p => [p.type, p.value]));
  return `${part.year}-${part.month}-${part.day}`;
}
const dayNumber = day => Date.parse(day + "T00:00:00Z") / 864e5; // whole days, so summer time makes no difference
const dayBefore = (day, n = 1) => new Date((dayNumber(day) - n) * 864e5).toISOString().slice(0, 10);

// Puts a list in an order that only depends on the text `seed`.
function seededOrder(list, seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  const random = () => { // mulberry32
    h = h + 0x6D2B79F5 | 0;
    let x = Math.imul(h ^ h >>> 15, 1 | h);
    x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x;
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// The exams take turns, so every day has questions about every topic. An exam always goes round in the same order,
// so it takes weeks before a question comes back.
function questionsOf(day) {
  const chosen = [], signs = new Set(), first = dayNumber(day) * DAILY_COUNT;
  for (let slot = first; slot < first + DAILY_COUNT; slot++) {
    const exam = EXAMS[slot % EXAMS.length], count = exam.questions.length, turn = Math.floor(slot / EXAMS.length);
    const order = seededOrder(exam.questions.keys(), exam.id);
    // The same sign never comes twice on one day: then a question from the other half of the round takes its place.
    for (let k = 0; k < count; k++) {
      const n = order[(turn + (k ? Math.floor(count / 2) + k - 1 : 0)) % count], id = `${exam.id}-${n + 1}`, sign = exam.questions[n].img;
      if (chosen.includes(id) || sign && signs.has(sign)) continue;
      chosen.push(id);
      if (sign) signs.add(sign);
      break;
    }
  }
  return seededOrder(chosen, day);
}

/* ---------- Completed days and the streak ---------- */

// The first list decides the score of a day; the longest streak wins.
function mergeStreak(...lists) {
  const days = {};
  let longest = 0;
  for (const s of lists) {
    for (const [day, n] of Object.entries(s?.days || {}))
      if (/^\d{4}-\d\d-\d\d$/.test(day) && Number.isInteger(n) && n >= 0 && n <= DAILY_COUNT) days[day] ??= n;
    if (Number.isInteger(s?.longest)) longest = Math.max(longest, s.longest);
  }
  let row = 0, last = null; // two lists together can make a longer streak
  for (const day of Object.keys(days).sort()) {
    row = last && dayBefore(day) === last ? row + 1 : 1;
    longest = Math.max(longest, row);
    last = day;
  }
  return { days, longest };
}
const sameStreak = (a, b) => a.longest === b.longest && Object.keys(a.days).length === Object.keys(b.days).length && Object.keys(a.days).every(d => a.days[d] === b.days[d]);

// Like the points: one for this device, and one for the signed-in user inside `account`.
let guestStreak = mergeStreak(readStore("streak"));
if (account) account.streak = mergeStreak(account.streak);
const activeStreak = () => account ? account.streak : guestStreak;

function saveStreak() {
  writeStore("streak", Object.keys(guestStreak.days).length ? guestStreak : null);
  writeStore("account", account);
  document.dispatchEvent(new Event("daily"));
}

const dayDone = day => activeStreak().days[day] !== undefined;
// Days in a row up to today. As long as today is not over, yesterday counts too.
function streakNow() {
  let day = dutchDay(), n = 0;
  if (!dayDone(day)) day = dayBefore(day);
  while (dayDone(day)) { n++; day = dayBefore(day); }
  return n;
}

function giveBonus() {
  const reached = STREAK_BONUS.filter(n => activeStreak().longest >= n && !activeProgress().bonus[n]);
  reached.forEach(n => record("bonus", n, 1));
  return reached;
}

// At sign-in the days of this device move to the account, also a challenge that is not finished.
function takeDeviceStreak() {
  account.streak = mergeStreak(account.streak, guestStreak);
  guestStreak = mergeStreak();
  const now = readStore("dailyNow");
  if (now && !now.who) writeStore("dailyNow", { ...now, who: account.uid });
  saveStreak();
}

/* ---------- The challenge ---------- */

// The challenge being taken, or null for the start page.
// answers: chosen options so far, told: the answer on the screen is checked, done: the result is on the screen.
let daily = null;
const dailyBox = document.getElementById("v-daily");
const whoNow = () => account?.uid || "";
// A challenge that was left earlier today goes on where it was: every question can be answered once.
function savedAnswers(day) {
  const now = readStore("dailyNow");
  return now?.day === day && now.who === whoNow() && Array.isArray(now.answers)
    ? now.answers.slice(0, DAILY_COUNT).filter(a => a === 0 || a === 1 || a === 2) : [];
}

function startDaily() {
  const day = dutchDay(), practice = dayDone(day), ids = questionsOf(day);
  daily = { day, practice, ids, answers: practice ? [] : savedAnswers(day), bonus: [], paid: 0, done: false };
  showDailyQuestion();
}
function showDailyQuestion() {
  Object.assign(daily, { chosen: null, told: false, order: shuffled(findQuestion(daily.ids[daily.answers.length]).q.o.nl.length) });
  renderDaily();
  window.scrollTo(0, 0);
  document.getElementById("dQuestion").focus({ preventScroll: true });
}
const dailyRight = () => daily.answers.filter((a, k) => a === findQuestion(daily.ids[k]).q.c).length;

function checkDaily() {
  const id = daily.ids[daily.answers.length];
  daily.answers.push(daily.chosen);
  daily.told = true;
  daily.missed = daily.chosen !== findQuestion(id).q.c;
  if (daily.missed) { setMistake(id, 0); saveMistakes(); }
  else noteRight([id]);
  if (!daily.practice) {
    const all = daily.answers.length === DAILY_COUNT;
    writeStore("dailyNow", all ? null : { day: daily.day, who: whoNow(), answers: daily.answers });
    if (all) completeDay();
  }
  renderDaily();
  const told = document.getElementById("dTold");
  told.focus({ preventScroll: true });
  told.scrollIntoView({ block: "center" });
}

function completeDay() {
  const today = dutchDay(), { day } = daily, right = dailyRight();
  // Finished just after midnight still counts for the day it was started. Later, or done meanwhile elsewhere: practice.
  if (dayDone(day) || day !== today && day !== dayBefore(today)) { daily.practice = true; return; }
  const own = activeStreak();
  Object.assign(own, mergeStreak(own, { days: { [day]: right } }));
  saveStreak();
  if (!activeProgress().daily[day]) {
    daily.paid = right * POINTS.answer;
    daily.bonus = giveBonus();
    record("daily", day, right);
  }
}

function closeDaily() {
  daily = null;
  renderDaily();
  window.scrollTo(0, 0);
}

/* ---------- Screens ---------- */

const dailyText = () => DAILY_TEXT[currentLang()];
const flame = lit => `<span class="flame ${lit ? "lit" : ""}">${icon("flame")}</span>`;

// The streak with the last seven days, on the start page, the result and the home page.
function streakBlock() {
  const txt = dailyText(), today = dutchDay(), locale = currentLang() === "ar" ? "ar-u-nu-latn" : "nl";
  const week = [6, 5, 4, 3, 2, 1, 0].map(n => dayBefore(today, n)).map(day => {
    const date = new Date(day + "T12:00:00Z"), name = style => new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(date), ok = dayDone(day);
    return `<li class="${ok ? "ok" : ""} ${day === today ? "today" : ""}" aria-label="${name("long")}: ${ok ? txt.dayDone : txt.dayOpen}"><span aria-hidden="true">${currentLang() === "ar" ? name("narrow") : name("short")}</span><i>${ok ? icon("check") : ""}</i></li>`;
  }).join("");
  return `<div class="d-streak">${flame(dayDone(today))}<p><strong>${streakNow()}</strong> <span>${txt.streak}</span></p><p class="d-longest">${icon("cup")} ${txt.longest}: <strong>${activeStreak().longest}</strong></p></div>
    <ul class="d-week">${week}</ul>`;
}
function dayStatus() {
  const txt = dailyText(), today = dutchDay(), ok = dayDone(today);
  return `<p class="d-status ${ok ? "ok" : ""}">${icon(ok ? "good" : "flame")} <span><strong>${ok ? txt.done : txt.open}</strong>${ok ? ` · ${txt.score}: <bdi dir="ltr">${activeStreak().days[today]} / ${DAILY_COUNT}</bdi>` : ""}</span></p>`;
}
const startLabel = () => dailyText()[dayDone(dutchDay()) ? "again" : savedAnswers(dutchDay()).length ? "resume" : "start"];

// The small streak next to the welcome and in the menus.
const streakBadge = () => `${flame(dayDone(dutchDay()))}${streakNow()}`;
const streakLabel = () => `${dailyText().streak}: ${streakNow()}. ${dayDone(dutchDay()) ? dailyText().done : dailyText().open}`;

function renderDailyEntries() {
  document.querySelectorAll("[data-streak]").forEach(el => {
    el.innerHTML = `<span aria-hidden="true">${streakBadge()}</span><span class="sr-only">${streakLabel()}</span>`;
  });
  const ok = dayDone(dutchDay());
  document.getElementById("dailyHome").innerHTML = `${dayStatus()}${streakBlock()}
    <button class="btn ${ok ? "ghost" : "accent"}" id="dGo">${ok ? dailyText().go : startLabel()} ${icon("arrow")}</button>`;
  document.getElementById("dGo").addEventListener("click", () => {
    goTo("daily");
    if (!dayDone(dutchDay()) && !daily) startDaily();
  });
}

function renderDaily() {
  renderDailyEntries();
  if (!daily) renderDailyStart();
  else if (daily.done) renderDailyResult();
  else renderDailyQuestion();
}

function renderDailyStart() {
  const txt = dailyText(), ok = dayDone(dutchDay());
  dailyBox.innerHTML = `
    <h1>${txt.title}</h1><p>${txt.intro}</p>
    <div class="card d-card">
      ${dayStatus()}${streakBlock()}
      <button class="btn ${ok ? "ghost" : "accent"}" id="dStart">${startLabel()}</button>
      <p class="small">${ok ? `${txt.practice}. ${txt.tomorrow}` : `${txt.points} ${txt.keep}`}</p>
    </div>`;
  document.getElementById("dStart").addEventListener("click", startDaily);
}

function renderDailyQuestion() {
  const lang = currentLang(), txt = dailyText(), exams = EXAM_TEXT[lang], drills = MISTAKE_TEXT[lang];
  const { told, missed, practice, answers } = daily, at = answers.length - (told ? 1 : 0), last = at === DAILY_COUNT - 1;
  const { exam, n, q } = findQuestion(daily.ids[at]), chosen = told ? answers[at] : daily.chosen;
  const mark = k => !told ? "" : k === q.c ? " correct" : k === chosen ? " wrong" : "";
  dailyBox.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span><strong>${exams.question} ${at + 1}</strong> ${exams.of} ${DAILY_COUNT}</span>
        <button class="link" id="dExit">${icon("close")} ${exams.exit}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${txt.title}" aria-valuemin="0" aria-valuemax="${DAILY_COUNT}" aria-valuenow="${at + 1}">
        <div style="width:${(at + 1) / DAILY_COUNT * 100}%"></div>
      </div>
    </div>
    <p class="small">${exam.title[lang]}${practice ? ` · ${txt.practice}` : ""}</p>
    <h2 class="question" id="dQuestion" tabindex="-1">${questionText(q, lang)}</h2>
    ${questionTools(daily.ids[at], daily.order)}
    ${questionPicture(exam, n, lang)}
    <div role="radiogroup" aria-labelledby="dQuestion">
      ${daily.order.map(k => `
      <label class="option${mark(k)}">
        <input type="radio" name="dAnswer" value="${k}"${k === chosen ? " checked" : ""}${told ? " disabled" : ""}> <span>${q.o[lang][k]}</span>
      </label>`).join("")}
    </div>
    ${told ? `
    <div class="explain" id="dTold" tabindex="-1">
      <p>${icon(missed ? "bad" : "good")} <strong>${missed ? drills.bad : drills.good}</strong></p>
      ${missed ? `<p>${exams.rightAnswer}: <strong>${q.o[lang][q.c]}</strong></p>` : ""}
      <p>${icon("bulb")} ${exams.why}: ${q.e[lang]}</p>
      ${missed ? `<p class="small">${txt.stays}</p>` : ""}
    </div>` : `<p class="open-note" id="dNote" role="status"></p>`}
    <div class="exam-actions">
      <button class="btn accent" id="dNext">${!told ? drills.check : last ? drills.result : exams.next}</button>
    </div>`;
  dailyBox.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    daily.chosen = Number(r.value);
    document.getElementById("dNote").textContent = "";
  }));
  document.getElementById("dExit").addEventListener("click", closeDaily);
  document.getElementById("dNext").addEventListener("click", () => {
    if (!told) {
      if (daily.chosen === null) document.getElementById("dNote").textContent = drills.choose;
      else checkDaily();
    } else if (!last) showDailyQuestion();
    else {
      daily.done = true;
      renderDaily();
      window.scrollTo(0, 0);
      document.getElementById("dDone").focus({ preventScroll: true });
    }
  });
}

function renderDailyResult() {
  const txt = dailyText(), right = dailyRight(), { practice, paid, bonus } = daily;
  dailyBox.innerHTML = `
    <div class="card result d-card">
      <h1 id="dDone" tabindex="-1">${practice ? txt.trained : txt.finished}</h1>
      <p class="score" dir="ltr">${right} / ${DAILY_COUNT}</p>
      <div class="progress"><div style="width:${right / DAILY_COUNT * 100}%"></div></div>
      ${practice ? `<p>${txt.practice}</p>` : paid ? `<p class="d-paid"><bdi dir="ltr">+${paid}</bdi> ${POINT_TEXT[currentLang()].points}</p>` : ""}
      ${bonus.map(n => `<p class="d-paid bonus">${icon("flame")} ${txt.bonus(n)}</p>`).join("")}
      ${streakBlock()}
      <p>${txt.tomorrow}</p>
      <button class="btn accent" id="dHome">${txt.home}</button>
      <button class="btn ghost" id="dAgain">${txt.again}</button>
      ${shareBlock(dayNumber(daily.day), right)}
    </div>`;
  wireShare(dailyBox, dayNumber(daily.day), right);
  document.getElementById("dHome").addEventListener("click", () => { daily = null; goTo("home"); renderDaily(); });
  document.getElementById("dAgain").addEventListener("click", startDaily);
}

// A challenge that is busy stays as it is when the days change, for example after saving in the account.
document.addEventListener("daily", () => daily ? renderDailyEntries() : renderDaily());
document.addEventListener("langchange", renderDaily);
// Someone who comes back to an open page the next day sees the new day.
let dailySeen = dutchDay();
document.addEventListener("visibilitychange", () => {
  if (document.hidden || dailySeen === dutchDay()) return;
  dailySeen = dutchDay();
  document.dispatchEvent(new Event("daily"));
});
