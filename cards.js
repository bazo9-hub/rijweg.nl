// cards.js
// Flashcards of the important words (words.js) with spaced repetition: Leitner boxes. A word you know moves up one box
// and stays away longer, a word you do not know goes back to the first box and returns a few cards later.

const CARD_GAPS = [0, 1, 3, 7, 14, 30, 60]; // days before a card of each box comes back
const NEW_CARDS = 10;  // new words per day, so the first day does not start with every word
const CARD_AGAIN = 4;  // an unknown word comes back after this many other cards

const CARD_TEXT = {
  ar: {
    title: "بطاقات الكلمات", intro: "انظر إلى الكلمة الهولندية وفكّر في معناها، ثم اقلب البطاقة. الكلمات التي تعرفها تعود بعد مدة أطول في كل مرة.",
    due: "بطاقات اليوم", repeat: "للمراجعة", fresh: "كلمات جديدة", known: "كلمات تعرفها", start: "ابدأ", more: "أضف 10 كلمات جديدة",
    nothing: "انتهيت من بطاقات اليوم!", next: "المراجعة القادمة", tomorrow: "غداً", complete: "كل الكلمات في الصناديق. أحسنت!",
    boxes: "الصناديق", box: "صندوق", boxHint: "كلما ارتفع الصندوق، عادت الكلمة بعد مدة أطول.", flip: "اقلب البطاقة", think: "ماذا تعني هذه الكلمة؟",
    yes: "عرفتها", no: "لم أعرفها", left: "البطاقات المتبقية", stop: "خروج", done: "أحسنت!", right: "عرفتها من أول مرة", words: "إلى قائمة الكلمات", practise: "تدرّب بالبطاقات"
  },
  nl: {
    title: "Woordkaarten", intro: "Bekijk het Nederlandse woord, bedenk wat het betekent en draai de kaart om. Woorden die je kent, komen steeds later terug.",
    due: "Kaarten voor vandaag", repeat: "Herhalen", fresh: "Nieuwe woorden", known: "Woorden die je kent", start: "Beginnen", more: "10 nieuwe woorden erbij",
    nothing: "Alle kaarten van vandaag gedaan!", next: "Volgende herhaling", tomorrow: "morgen", complete: "Alle woorden zitten in de bakjes. Knap!",
    boxes: "Bakjes", box: "Bakje", boxHint: "Hoe hoger het bakje, hoe later het woord terugkomt.", flip: "Draai de kaart om", think: "Wat betekent dit woord?",
    yes: "Ik wist het", no: "Ik wist het niet", left: "Kaarten te gaan", stop: "Stoppen", done: "Goed gedaan!", right: "In één keer goed", words: "Naar de woordenlijst", practise: "Oefen met kaarten"
  }
};
const cardText = () => CARD_TEXT[currentLang()];

// Per Dutch word: b = box, d = day it is due, s = day it was new, t = time of the last answer (the newest one counts).
const isDay = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d));
const cardData = ownData("cards", (...lists) => {
  const all = {};
  for (const list of lists) for (const [word, c] of Object.entries(list || {})) {
    if (!CARD_GAPS[c?.b] && c?.b !== 0 || !isDay(c.d) || !isDay(c.s) || !Number.isFinite(c.t)) continue;
    if (!all[word] || c.t > all[word].t) all[word] = { b: c.b, d: c.d, s: c.s, t: c.t };
  }
  return all;
});

function cardsToday(extra = 0) {
  const today = dutchDay(), data = cardData.value;
  const seen = WORDS.filter(w => data[w.nl]), fresh = WORDS.filter(w => !data[w.nl]);
  const free = Math.max(0, NEW_CARDS - seen.filter(w => data[w.nl].s === today).length) + extra;
  return { repeat: seen.filter(w => data[w.nl].d <= today).map(w => w.nl), fresh: fresh.slice(0, free).map(w => w.nl), left: fresh.length };
}
const cardCount = () => { const { repeat, fresh } = cardsToday(); return repeat.length + fresh.length; };

/* ---------- Practising ---------- */

let cards = null; // { queue, total, missed (words), flipped, done }
const cardsBox = document.getElementById("v-kaarten");

function startCards(extra = 0) {
  const { repeat, fresh } = cardsToday(extra);
  const queue = [...shuffled(repeat.length).map(k => repeat[k]), ...fresh];
  if (!queue.length) return;
  cards = { queue, total: queue.length, missed: new Set(), flipped: false, done: false };
  renderCards();
  window.scrollTo(0, 0);
  document.getElementById("kFlip").focus({ preventScroll: true });
}

function flipCard() {
  cards.flipped = true;
  document.getElementById("kCard").classList.add("flipped");
  document.getElementById("kBack").removeAttribute("aria-hidden");
  document.getElementById("kFlip").hidden = true;
  document.getElementById("kAnswers").hidden = false;
  document.getElementById("kYes").focus({ preventScroll: true });
}

function answerCard(knew) {
  const word = cards.queue.shift(), all = cardData.value, old = all[word], today = dutchDay();
  const b = knew ? Math.min((old?.b || 0) + 1, CARD_GAPS.length - 1) : 0;
  cardData.value = { ...all, [word]: { b, d: dayBefore(today, -CARD_GAPS[b]), s: old?.s || today, t: Math.max(Date.now(), (old?.t || 0) + 1) } };
  if (!knew) {
    cards.missed.add(word);
    cards.queue.splice(CARD_AGAIN, 0, word);
  }
  cards.flipped = false;
  cards.done = !cards.queue.length;
  renderCards();
  document.getElementById(cards.done ? "kDone" : "kFlip").focus({ preventScroll: true });
}

function closeCards() {
  cards = null;
  renderCards();
  window.scrollTo(0, 0);
}

/* ---------- Screens ---------- */

function renderCardCounts() {
  document.querySelectorAll("[data-cards]").forEach(el => { el.textContent = cardCount(); });
}
function renderCards() {
  renderCardCounts();
  if (!cards) renderCardStart();
  else if (cards.done) renderCardResult();
  else renderCard();
}

function boxesBlock() {
  const txt = cardText(), data = cardData.value, count = CARD_GAPS.map((_, b) => WORDS.filter(w => data[w.nl]?.b === b).length);
  const most = Math.max(1, ...count);
  return `<div class="k-boxes"><h2>${txt.boxes}</h2><p class="small">${txt.boxHint}</p>
      <ol>${count.map((n, b) => `<li aria-label="${txt.box} ${b + 1}: ${n}"><strong>${n}</strong><i style="height:${n ? 8 + Math.round(64 * n / most) : 3}px"></i><span>${b + 1}</span></li>`).join("")}</ol></div>`;
}

// What can be done now: start, or add new words when today is finished.
function cardButtons() {
  const txt = cardText(), { left } = cardsToday(), count = cardCount();
  if (count) return `<button class="btn accent" id="kStart">${txt.start} ${icon("arrow")}</button>`;
  return left ? `<button class="btn ghost" id="kMore">${txt.more}</button>` : `<p>${txt.complete}</p>`;
}
function wireCardButtons() {
  document.getElementById("kStart")?.addEventListener("click", () => startCards());
  document.getElementById("kMore")?.addEventListener("click", () => startCards(NEW_CARDS));
  document.getElementById("kWords")?.addEventListener("click", () => { cards = null; goTo("words"); renderCards(); });
}
function nextReview() {
  const today = dutchDay(), days = Object.values(cardData.value).map(c => c.d).filter(d => d > today).sort();
  if (!days.length) return "";
  const date = new Intl.DateTimeFormat(currentLang() === "ar" ? "ar-u-nu-latn" : "nl", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(days[0] + "T12:00:00Z"));
  return `<p>${cardText().next}: <strong>${dayBefore(days[0]) === today ? cardText().tomorrow : date}</strong></p>`;
}

function renderCardStart() {
  const txt = cardText(), { repeat, fresh } = cardsToday(), count = cardCount();
  cardsBox.innerHTML = `
    <h1>${txt.title}</h1><p>${txt.intro}</p>
    <div class="card k-start">
      ${count ? `<p class="k-due"><strong>${count}</strong> <span>${txt.due}</span></p>
      <p class="k-split"><span>${txt.repeat}: <strong>${repeat.length}</strong></span><span>${txt.fresh}: <strong>${fresh.length}</strong></span></p>`
      : `<p class="d-status ok">${icon("good")} <strong>${txt.nothing}</strong></p>${nextReview()}`}
      ${cardButtons()}
      ${boxesBlock()}
    </div>
    <button class="link" id="kWords">${txt.words}</button>`;
  wireCardButtons();
}

function renderCard() {
  const txt = cardText(), word = WORDS.find(w => w.nl === cards.queue[0]), left = cards.queue.length, done = Math.max(0, cards.total - new Set(cards.queue).size);
  cardsBox.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span>${txt.left}: <strong>${left}</strong></span>
        <button class="link" id="kExit">${icon("close")} ${txt.stop}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${txt.title}" aria-valuemin="0" aria-valuemax="${cards.total}" aria-valuenow="${done}"><div style="width:${done / cards.total * 100}%"></div></div>
    </div>
    <div class="k-stage">
      <div class="k-card${cards.flipped ? " flipped" : ""}" id="kCard">
        <div class="k-side k-front"><p class="small">${txt.think}</p><p class="k-word" lang="nl" dir="ltr">${word.nl}</p>${listenButton([word.nl])}</div>
        <div class="k-side k-back" id="kBack" aria-live="polite"${cards.flipped ? "" : ' aria-hidden="true"'}><p class="k-word" lang="ar" dir="rtl">${word.ar}</p><p class="k-dutch" lang="nl" dir="ltr">${word.nl}</p></div>
      </div>
    </div>
    <div class="exam-actions">
      <button class="btn accent" id="kFlip"${cards.flipped ? " hidden" : ""}>${txt.flip}</button>
      <div class="k-answers" id="kAnswers"${cards.flipped ? "" : " hidden"}>
        <button class="btn k-no" id="kNo">${icon("bad")} ${txt.no}</button>
        <button class="btn k-yes" id="kYes">${icon("good")} ${txt.yes}</button>
      </div>
    </div>`;
  document.getElementById("kExit").addEventListener("click", closeCards);
  document.getElementById("kFlip").addEventListener("click", flipCard);
  // The card itself can be tapped too.
  document.getElementById("kCard").addEventListener("click", e => { if (!cards.flipped && !e.target.closest("button")) flipCard(); });
  document.getElementById("kNo").addEventListener("click", () => answerCard(false));
  document.getElementById("kYes").addEventListener("click", () => answerCard(true));
}

function renderCardResult() {
  const txt = cardText(), right = cards.total - cards.missed.size;
  cardsBox.innerHTML = `
    <div class="card result k-start">
      <h1 id="kDone" tabindex="-1">${txt.done}</h1>
      <p class="score" dir="ltr">${right} / ${cards.total}</p>
      <p>${txt.right}</p>
      ${nextReview()}
      ${cardButtons()}
      <button class="btn ghost" id="kWords">${txt.words}</button>
      ${boxesBlock()}
    </div>`;
  wireCardButtons();
}

// The list of words gets a button to the cards.
function renderWordsButton() {
  document.querySelector("#v-words h1").insertAdjacentHTML("afterend", `<button class="btn accent k-open" id="kOpen">${icon("cards")} ${cardText().practise} <span class="m-badge" data-cards>${cardCount()}</span></button>`);
  document.getElementById("kOpen").addEventListener("click", () => goTo("kaarten"));
}

// Cards that are being practised stay on the screen when the data changes, for example after saving in the account.
document.addEventListener("own", () => cards ? renderCardCounts() : renderCards());
document.addEventListener("langchange", () => { renderCards(); renderWordsButton(); });
