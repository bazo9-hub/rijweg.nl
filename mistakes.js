// mistakes.js
// "Review my mistakes": exam questions that were answered wrongly, and a quiz to practise them. It gives no points.
// A mistake is saved as { "voorrang-12": { r: 0, t: 1766650000000 } }: question 12 of the exam "voorrang".
//   r: how many times in a row it was right in this quiz. With 2 it is off the list, but it stays saved,
//      so that another device with an older list does not bring it back.
//   t: when this last changed. When two lists come together, the newest one wins for every question.
// The numbers are those of the exam files, like in exam-photos.js, so add new questions at the end of an exam.

const RIGHT_NEEDED = 2;

const MISTAKE_TEXT = {
  ar: {
    title: "مراجعة أخطائي", intro: "هنا الأسئلة التي أخطأت فيها في الامتحانات. أجب عن السؤال بشكل صحيح مرتين متتاليتين، فيخرج من القائمة.",
    left: "أسئلة للمراجعة", start: "ابدأ المراجعة", empty: "لا توجد أخطاء للمراجعة", emptyText: "عندما تخطئ في سؤال في الامتحان، نحفظه هنا لتتدرّب عليه.",
    toExams: "إلى الامتحانات", check: "تحقق", result: "النتيجة", good: "صحيح!", bad: "ليس صحيحاً", choose: "اختر جواباً أولاً.",
    once: "أجب عنه بشكل صحيح مرة أخرى ليخرج من القائمة.", gone: "أجبت بشكل صحيح مرتين متتاليتين. خرج السؤال من القائمة.", stays: "يبقى السؤال في القائمة.",
    removed: "خرجت من القائمة", again: "راجع مرة أخرى", back: "رجوع"
  },
  nl: {
    title: "Mijn fouten oefenen", intro: "Hier staan de examenvragen die je fout had. Heb je een vraag twee keer achter elkaar goed, dan gaat die van de lijst.",
    left: "Vragen om te oefenen", start: "Begin met oefenen", empty: "Geen fouten om te oefenen", emptyText: "Heb je een examenvraag fout, dan bewaren we die hier, zodat je ermee kunt oefenen.",
    toExams: "Naar de examens", check: "Nakijken", result: "Naar het resultaat", good: "Goed!", bad: "Niet goed", choose: "Kies eerst een antwoord.",
    once: "Nog één keer goed en de vraag gaat van de lijst.", gone: "Twee keer achter elkaar goed. De vraag is van de lijst.", stays: "De vraag blijft op de lijst.",
    removed: "Van de lijst", again: "Nog een keer oefenen", back: "Terug"
  }
};

/* ---------- The list ---------- */

function mergeMistakes(...lists) {
  const all = {};
  for (const list of lists) for (const [id, m] of Object.entries(list || {})) {
    if (!Number.isFinite(m?.t) || !Number.isFinite(m.r)) continue;
    if (!all[id] || m.t > all[id].t) all[id] = { r: Math.min(RIGHT_NEEDED, Math.max(0, Math.floor(m.r))), t: m.t };
  }
  return all;
}
const sameMistakes = (a, b) => {
  const ids = Object.keys(a);
  return ids.length === Object.keys(b).length && ids.every(id => a[id].t === b[id]?.t && a[id].r === b[id].r);
};

// Like the points: one list for this device, and one for the signed-in user inside `account` (see progress.js).
let guestMistakes = mergeMistakes(readStore("mistakes"));
if (account) account.mistakes = mergeMistakes(account.mistakes);
const activeMistakes = () => account ? account.mistakes : guestMistakes;

function saveMistakes() {
  writeStore("mistakes", Object.keys(guestMistakes).length ? guestMistakes : null);
  writeStore("account", account);
  document.dispatchEvent(new Event("mistakes"));
}

// At sign-in the list of this device moves to the account.
function takeDeviceMistakes() {
  account.mistakes = mergeMistakes(account.mistakes, guestMistakes);
  guestMistakes = {};
  saveMistakes();
}

function findQuestion(id) {
  const cut = id.lastIndexOf("-");
  const exam = EXAMS.find(e => e.id === id.slice(0, cut)), n = Number(id.slice(cut + 1)) - 1;
  return exam?.questions[n] ? { exam, n, q: exam.questions[n] } : null;
}
const openMistakes = () => Object.entries(activeMistakes()).filter(([id, m]) => m.r < RIGHT_NEEDED && findQuestion(id)).map(([id]) => id);

function setMistake(id, r) {
  const list = activeMistakes();
  list[id] = { r, t: Math.max(Date.now(), (list[id]?.t || 0) + 1) };
}

// Called when an exam is finished or left. Questions without an answer are not counted as a mistake.
function noteMistakes() {
  if (!current || current.submitted) return;
  const exam = EXAMS[current.index];
  noteRight(exam.questions.map((q, n) => n).filter(n => current.answers[n] === exam.questions[n].c).map(n => `${exam.id}-${n + 1}`));
  const wrong = exam.questions.map((q, n) => n).filter(n => current.answers[n] !== null && current.answers[n] !== exam.questions[n].c);
  if (!wrong.length) return;
  wrong.forEach(n => setMistake(`${exam.id}-${n + 1}`, 0));
  saveMistakes();
}
window.addEventListener("pagehide", noteMistakes);

/* ---------- The quiz ---------- */

// The quiz being taken, or null for the start page.
// chosen: option of the question on the screen, told: it is checked, right and gone: totals for the result.
let drill = null;
const mistakesBox = document.getElementById("v-mistakes");

function startDrill() {
  const ids = openMistakes();
  drill = { ids: shuffled(ids.length).map(k => ids[k]), at: 0, right: 0, gone: 0, done: false };
  showDrillQuestion(0);
}

function showDrillQuestion(at) {
  Object.assign(drill, { at, chosen: null, told: false, order: shuffled(findQuestion(drill.ids[at]).q.o.nl.length) });
  renderMistakes();
  window.scrollTo(0, 0);
  document.getElementById("mQuestion").focus({ preventScroll: true });
}

function checkDrill() {
  const id = drill.ids[drill.at], ok = drill.chosen === findQuestion(id).q.c;
  const times = ok ? Math.min(RIGHT_NEEDED, (activeMistakes()[id]?.r || 0) + 1) : 0;
  setMistake(id, times);
  Object.assign(drill, { told: true, times });
  if (ok) noteRight([id]);
  if (ok) drill.right++;
  if (times === RIGHT_NEEDED) drill.gone++;
  saveMistakes();
  renderMistakes();
  const told = document.getElementById("mTold");
  told.focus({ preventScroll: true });
  told.scrollIntoView({ block: "center" });
}

function closeDrill() {
  drill = null;
  renderMistakes();
  window.scrollTo(0, 0);
}

function renderMistakes() {
  renderMistakeCounts();
  if (!drill) renderMistakeStart();
  else if (drill.done) renderDrillResult();
  else renderDrillQuestion();
}

function renderMistakeCounts() {
  const count = openMistakes().length;
  document.querySelectorAll("[data-mistakes]").forEach(el => { el.textContent = count; });
}

const mistakesEmpty = txt => `
    <div class="card m-empty">${icon("good")}<h2>${txt.empty}</h2><p>${txt.emptyText}</p>
    <button class="btn accent" id="mExams">${txt.toExams}</button></div>`;

function renderMistakeStart() {
  const lang = currentLang(), txt = MISTAKE_TEXT[lang], ids = openMistakes();
  const perExam = EXAMS.map(e => [e.title[lang], ids.filter(id => findQuestion(id).exam === e).length]).filter(([, n]) => n);
  mistakesBox.innerHTML = `
    <h1>${txt.title}</h1>
    ${ids.length ? `<p>${txt.intro}</p>
    <div class="card m-start">
      <p class="m-count">${txt.left}: <strong>${ids.length}</strong></p>
      <ul>${perExam.map(([title, n]) => `<li><span>${title}</span><span>${n}</span></li>`).join("")}</ul>
      <button class="btn accent" id="mStart">${txt.start}</button>
    </div>` : mistakesEmpty(txt)}`;
  document.getElementById("mStart")?.addEventListener("click", startDrill);
  document.getElementById("mExams")?.addEventListener("click", () => goTo("exams"));
}

// The same page as a question of an exam, but the explanation comes right after the answer.
function renderDrillQuestion() {
  const lang = currentLang(), txt = MISTAKE_TEXT[lang], exams = EXAM_TEXT[lang];
  const { exam, n, q } = findQuestion(drill.ids[drill.at]);
  const { told, chosen, times } = drill, total = drill.ids.length, last = drill.at === total - 1, ok = chosen === q.c;
  const mark = k => !told ? "" : k === q.c ? " correct" : k === chosen ? " wrong" : "";
  mistakesBox.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span><strong>${exams.question} ${drill.at + 1}</strong> ${exams.of} ${total}</span>
        <button class="link" id="mExit">${icon("close")} ${exams.exit}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${txt.title}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${drill.at + 1}">
        <div style="width:${(drill.at + 1) / total * 100}%"></div>
      </div>
    </div>
    <p class="small">${exam.title[lang]}</p>
    <h2 class="question" id="mQuestion" tabindex="-1">${questionText(q, lang)}</h2>
    ${questionTools(drill.ids[drill.at], drill.order)}
    ${questionPicture(exam, n, lang)}
    <div role="radiogroup" aria-labelledby="mQuestion">
      ${drill.order.map(k => `
      <label class="option${mark(k)}">
        <input type="radio" name="mAnswer" value="${k}"${k === chosen ? " checked" : ""}${told ? " disabled" : ""}> <span>${q.o[lang][k]}</span>
      </label>`).join("")}
    </div>
    ${told ? `
    <div class="explain" id="mTold" tabindex="-1">
      <p>${icon(ok ? "good" : "bad")} <strong>${ok ? txt.good : txt.bad}</strong></p>
      ${ok ? "" : `<p>${exams.rightAnswer}: <strong>${q.o[lang][q.c]}</strong></p>`}
      <p>${icon("bulb")} ${exams.why}: ${q.e[lang]}</p>
      <p class="small">${!ok ? txt.stays : times === RIGHT_NEEDED ? txt.gone : txt.once}</p>
    </div>` : `<p class="open-note" id="mNote" role="status"></p>`}
    <div class="exam-actions">
      <button class="btn accent" id="mNext">${!told ? txt.check : last ? txt.result : exams.next}</button>
    </div>`;
  mistakesBox.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    drill.chosen = Number(r.value);
    document.getElementById("mNote").textContent = "";
  }));
  document.getElementById("mExit").addEventListener("click", closeDrill);
  document.getElementById("mNext").addEventListener("click", () => {
    if (!told) {
      if (drill.chosen === null) document.getElementById("mNote").textContent = txt.choose;
      else checkDrill();
    } else if (!last) showDrillQuestion(drill.at + 1);
    else {
      drill.done = true;
      renderMistakes();
      window.scrollTo(0, 0);
    }
  });
}

function renderDrillResult() {
  const txt = MISTAKE_TEXT[currentLang()], left = openMistakes().length, total = drill.ids.length;
  mistakesBox.innerHTML = `
    <h1>${txt.title}</h1>
    <div class="card result">
      <p class="score" dir="ltr">${drill.right} / ${total}</p>
      <div class="progress"><div style="width:${drill.right / total * 100}%"></div></div>
      <p>${txt.removed}: <strong>${drill.gone}</strong> · ${txt.left}: <strong>${left}</strong></p>
      ${left ? `<button class="btn accent" id="mAgain">${txt.again}</button>` : ""}
      <button class="btn ghost" id="mBack">${txt.back}</button>
    </div>
    ${left ? "" : mistakesEmpty(txt)}`;
  document.getElementById("mAgain")?.addEventListener("click", startDrill);
  document.getElementById("mBack").addEventListener("click", closeDrill);
  document.getElementById("mExams")?.addEventListener("click", () => goTo("exams"));
}

// A quiz that is busy stays as it is when the list changes, for example after saving in the account.
document.addEventListener("mistakes", () => drill ? renderMistakeCounts() : renderMistakes());
document.addEventListener("langchange", renderMistakes);
