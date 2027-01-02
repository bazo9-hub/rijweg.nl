// duel.js
// Challenge a friend: 10 questions that only depend on a number (the seed), and a link with that number and your score:
// #duel-483920-8. Nothing is sent to a server. The part after # stays in the browser, and only a link that fits the
// pattern exactly is used; the numbers in it are never put in the page as they were typed.
// Seeds below 100000 are days (the number of dayNumber in daily.js): the set of the daily challenge of that day.
// The same version of the questions gives the same set, so adding exam questions changes the set of an old link.

const DUEL_COUNT = 10;
const DUEL_FIRST = 100000, DUEL_LAST = 999999; // seeds of random sets
const DUEL_DAY = 20000;                        // no daily challenge before this day

const DUEL_TEXT = {
  ar: {
    title: "تحدَّ صديقاً", intro: "أجب عن 10 أسئلة، ثم أرسل الرابط إلى صديقك. سيحصل على الأسئلة نفسها، وفي النهاية يرى نتيجتك بجانب نتيجته.",
    start: "ابدأ 10 أسئلة جديدة", invited: "صديقك يتحداك!", friendHad: "نتيجة صديقك", better: "هل تستطيع أن تحصل على أكثر؟", accept: "اقبل التحدي",
    broken: "هذا الرابط غير صحيح أو قديم. يمكنك أن تبدأ تحدياً جديداً.", free: "هذا التحدي بدون نقاط.",
    you: "أنت", friend: "صديقك", win: "فزت على صديقك!", lose: "فاز صديقك هذه المرة.", draw: "تعادل!", ready: "انتهيت!",
    share: "أرسل التحدي إلى صديق", shareLine: "يحصل صديقك على الأسئلة نفسها ويرى نتيجتك.", send: "مشاركة", copy: "انسخ الرابط", copied: "تم نسخ الرابط", link: "رابط التحدي",
    message: n => `حصلت على ${n} من 10 في أسئلة نظرية القيادة. هل تستطيع أن تحصل على أكثر؟`, again: "10 أسئلة أخرى", confirm: "هل تريد الخروج؟ ستفقد إجاباتك."
  },
  nl: {
    title: "Daag een vriend uit", intro: "Beantwoord 10 vragen en stuur de link naar een vriend. Die krijgt dezelfde vragen en ziet aan het einde jullie scores naast elkaar.",
    start: "Start 10 nieuwe vragen", invited: "Je vriend daagt je uit!", friendHad: "Score van je vriend", better: "Doe jij het beter?", accept: "Neem de uitdaging aan",
    broken: "Deze link klopt niet of is verouderd. Je kunt wel zelf een uitdaging starten.", free: "Deze uitdaging geeft geen punten.",
    you: "Jij", friend: "Je vriend", win: "Jij wint!", lose: "Deze keer wint je vriend.", draw: "Gelijkspel!", ready: "Klaar!",
    share: "Stuur de uitdaging naar een vriend", shareLine: "Je vriend krijgt dezelfde vragen en ziet jouw score.", send: "Delen", copy: "Link kopiëren", copied: "Link gekopieerd", link: "Link van de uitdaging",
    message: n => `Ik had ${n} van de 10 theorievragen goed. Doe jij het beter?`, again: "10 andere vragen", confirm: "Wil je stoppen? Je antwoorden gaan verloren."
  }
};
const duelText = () => DUEL_TEXT[currentLang()];

/* ---------- The link and the questions ---------- */

// "duel-483920-8" -> { seed: 483920, score: 8 }, or null for anything else.
function readDuelLink(text) {
  const found = /^duel-([1-9]\d{4,5})-(\d|10)$/.exec(text);
  if (!found) return null;
  const seed = Number(found[1]), score = Number(found[2]);
  const known = seed >= DUEL_FIRST || seed >= DUEL_DAY && seed <= dayNumber(dutchDay()) + 1; // a day of someone just past midnight
  return known ? { seed, score } : null;
}
const duelLink = (seed, score) => `${location.href.split(/[?#]/)[0].replace(/index\.html$/, "")}#duel-${seed}-${score}`;

function duelQuestions(seed) {
  if (seed < DUEL_FIRST) return questionsOf(dayBefore("1970-01-01", -seed));
  // The exams take turns, in an order that depends on the seed. The same sign never comes twice.
  const exams = seededOrder(EXAMS, `duel ${seed}`), chosen = [], signs = new Set();
  const lists = exams.map(e => seededOrder(e.questions.keys(), `${seed} ${e.id}`));
  for (let slot = 0; chosen.length < DUEL_COUNT; slot++) {
    const exam = exams[slot % exams.length], n = lists[slot % exams.length].find(k => !chosen.includes(`${exam.id}-${k + 1}`) && !signs.has(exam.questions[k].img));
    chosen.push(`${exam.id}-${n + 1}`);
    if (exam.questions[n].img) signs.add(exam.questions[n].img);
  }
  return chosen;
}

/* ---------- The quiz ---------- */

let duel = null;       // { seed, from (score of the friend or null), ids, answers, order, chosen, told, done }
let duelInvite = null; // { seed, score } of the link
let duelSeen = "";     // the link that was opened last
let duelBroken = false;
const duelBox = document.getElementById("v-duel");

// Called for every address of the site (showView in index.html). Gives the name of the page.
function openDuelLink(name) {
  if (!name.startsWith("duel")) return name;
  if (name !== "duel" && name !== duelSeen) {
    duelSeen = name;
    duelInvite = readDuelLink(name);
    duelBroken = !duelInvite;
    duel = null;
    renderDuel();
  }
  return "duel";
}

function startDuel(seed, from = null) {
  seed ??= DUEL_FIRST + Math.floor(Math.random() * (DUEL_LAST - DUEL_FIRST + 1));
  duel = { seed, from, ids: duelQuestions(seed), answers: [], done: false };
  duelInvite = null;
  duelBroken = false;
  showDuelQuestion();
}
function showDuelQuestion() {
  Object.assign(duel, { chosen: null, told: false, order: shuffled(findQuestion(duel.ids[duel.answers.length]).q.o.nl.length) });
  renderDuel();
  window.scrollTo(0, 0);
  document.getElementById("uQuestion").focus({ preventScroll: true });
}
const duelRight = () => duel.answers.filter((a, k) => a === findQuestion(duel.ids[k]).q.c).length;

function checkDuel() {
  const id = duel.ids[duel.answers.length];
  duel.answers.push(duel.chosen);
  duel.told = true;
  if (duel.chosen === findQuestion(id).q.c) noteRight([id]);
  else { setMistake(id, 0); saveMistakes(); }
  renderDuel();
  const told = document.getElementById("uTold");
  told.focus({ preventScroll: true });
  told.scrollIntoView({ block: "center" });
}

function leaveDuel() {
  if (duel.answers.length && !confirm(duelText().confirm)) return;
  duel = null;
  renderDuel();
  window.scrollTo(0, 0);
}

/* ---------- Sharing ---------- */

// The buttons to send a set. Also used under the result of the daily challenge.
function shareBlock(seed, score) {
  const txt = duelText(), link = duelLink(seed, score);
  return `
    <div class="u-share">
      <h2>${txt.share}</h2><p>${txt.shareLine}</p>
      <div class="u-buttons">
        ${navigator.share ? `<button class="btn accent" data-share="send">${icon("share")} ${txt.send}</button>` : ""}
        <a class="btn ${navigator.share ? "ghost" : "accent"}" data-share="whatsapp" href="https://wa.me/?text=${encodeURIComponent(`${txt.message(score)} ${link}`)}" target="_blank" rel="noopener noreferrer">${icon("contact")} WhatsApp</a>
        <button class="btn ghost" data-share="copy">${icon("copy")} <span>${txt.copy}</span></button>
      </div>
      <input class="u-link" readonly dir="ltr" aria-label="${txt.link}" value="${safe(link)}">
    </div>`;
}
function wireShare(box, seed, score) {
  const txt = duelText(), url = duelLink(seed, score), field = box.querySelector(".u-link");
  box.querySelector('[data-share="send"]')?.addEventListener("click", () => {
    navigator.share({ title: "RijWegTheorie.nl", text: txt.message(score), url }).catch(() => {}); // closed without sharing
  });
  field.addEventListener("focus", () => field.select());
  box.querySelector('[data-share="copy"]').addEventListener("click", async e => {
    const label = e.currentTarget.querySelector("span");
    let ok = false;
    try { await navigator.clipboard.writeText(url); ok = true; }
    catch { // an older browser, or no permission: select the link and copy that
      field.focus();
      field.select();
      try { ok = document.execCommand("copy"); } catch {}
    }
    if (!ok) return; // the link stays selected, so it can be copied by hand
    label.textContent = txt.copied;
    showToast(txt.copied);
    setTimeout(() => { label.textContent = txt.copy; }, 2500);
  });
}

/* ---------- Screens ---------- */

function renderDuel() {
  if (!duel) renderDuelStart();
  else if (duel.done) renderDuelResult();
  else renderDuelQuestion();
}

function renderDuelStart() {
  const txt = duelText();
  duelBox.innerHTML = duelInvite ? `
    <div class="card result u-card">
      <h1>${txt.invited}</h1>
      <p>${txt.friendHad}</p><p class="score" dir="ltr">${duelInvite.score} / ${DUEL_COUNT}</p>
      <p><strong>${txt.better}</strong></p>
      <button class="btn accent" id="uAccept">${txt.accept} ${icon("arrow")}</button>
      <p class="small">${txt.free}</p>
    </div>` : `
    <h1>${txt.title}</h1><p>${txt.intro}</p>
    ${duelBroken ? `<p class="a-notice error" role="alert">${txt.broken}</p>` : ""}
    <button class="btn accent" id="uStart">${txt.start} ${icon("arrow")}</button>
    <p class="small">${txt.free}</p>`;
  document.getElementById("uAccept")?.addEventListener("click", () => startDuel(duelInvite.seed, duelInvite.score));
  document.getElementById("uStart")?.addEventListener("click", () => startDuel());
}

// The same page as a question of the daily challenge.
function renderDuelQuestion() {
  const lang = currentLang(), txt = duelText(), exams = EXAM_TEXT[lang], drills = MISTAKE_TEXT[lang];
  const { told, answers } = duel, at = answers.length - (told ? 1 : 0), last = at === DUEL_COUNT - 1;
  const { exam, n, q } = findQuestion(duel.ids[at]), chosen = told ? answers[at] : duel.chosen, ok = chosen === q.c;
  const mark = k => !told ? "" : k === q.c ? " correct" : k === chosen ? " wrong" : "";
  duelBox.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span><strong>${exams.question} ${at + 1}</strong> ${exams.of} ${DUEL_COUNT}</span>
        <button class="link" id="uExit">${icon("close")} ${exams.exit}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${txt.title}" aria-valuemin="0" aria-valuemax="${DUEL_COUNT}" aria-valuenow="${at + 1}">
        <div style="width:${(at + 1) / DUEL_COUNT * 100}%"></div>
      </div>
    </div>
    <p class="small">${exam.title[lang]}</p>
    <h2 class="question" id="uQuestion" tabindex="-1">${questionText(q, lang)}</h2>
    ${questionTools(duel.ids[at], duel.order)}
    ${questionPicture(exam, n, lang)}
    <div role="radiogroup" aria-labelledby="uQuestion">
      ${duel.order.map(k => `
      <label class="option${mark(k)}">
        <input type="radio" name="uAnswer" value="${k}"${k === chosen ? " checked" : ""}${told ? " disabled" : ""}> <span>${q.o[lang][k]}</span>
      </label>`).join("")}
    </div>
    ${told ? `
    <div class="explain" id="uTold" tabindex="-1">
      <p>${icon(ok ? "good" : "bad")} <strong>${ok ? drills.good : drills.bad}</strong></p>
      ${ok ? "" : `<p>${exams.rightAnswer}: <strong>${q.o[lang][q.c]}</strong></p>`}
      <p>${icon("bulb")} ${exams.why}: ${q.e[lang]}</p>
    </div>` : `<p class="open-note" id="uNote" role="status"></p>`}
    <div class="exam-actions">
      <button class="btn accent" id="uNext">${!told ? drills.check : last ? drills.result : exams.next}</button>
    </div>`;
  duelBox.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    duel.chosen = Number(r.value);
    document.getElementById("uNote").textContent = "";
  }));
  document.getElementById("uExit").addEventListener("click", leaveDuel);
  document.getElementById("uNext").addEventListener("click", () => {
    if (!told) {
      if (duel.chosen === null) document.getElementById("uNote").textContent = drills.choose;
      else checkDuel();
    } else if (!last) showDuelQuestion();
    else {
      duel.done = true;
      if (duel.from !== null && duelRight() > duel.from) checkBadges("duel");
      renderDuel();
      window.scrollTo(0, 0);
      document.getElementById("uDone").focus({ preventScroll: true });
    }
  });
}

function renderDuelResult() {
  const txt = duelText(), right = duelRight(), { from, seed } = duel;
  const side = (name, n, best) => `<div class="${best ? "best" : ""}"><span>${name}</span><strong dir="ltr">${n} / ${DUEL_COUNT}</strong><i style="height:${10 + n * 9}px"></i></div>`;
  duelBox.innerHTML = `
    <div class="card result u-card">
      <h1 id="uDone" tabindex="-1">${from === null ? txt.ready : right > from ? txt.win : right < from ? txt.lose : txt.draw}</h1>
      ${from === null ? `<p class="score" dir="ltr">${right} / ${DUEL_COUNT}</p>` : `<div class="u-sides">${side(txt.you, right, right >= from)}${side(txt.friend, from, from >= right)}</div>`}
      ${shareBlock(seed, right)}
      <button class="btn ghost" id="uAgain">${txt.again}</button>
    </div>`;
  wireShare(duelBox, seed, right);
  document.getElementById("uAgain").addEventListener("click", () => startDuel());
}

document.addEventListener("langchange", renderDuel);
