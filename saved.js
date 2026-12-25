// saved.js
// The star: keep a question or a part of a lesson, find it again on the page "Saved" and practise the saved questions.
// Names of the items, the same as in report.js: "voorrang-12" (exam question), "les-3-5" (part 5 of lesson 3) and
// "belangrijk-2" (important question 2).

const SAVED_TEXT = {
  ar: {
    title: "المحفوظات", intro: "الأسئلة وأجزاء الدروس التي وضعت عليها نجمة. تبقى على جهازك، وإذا سجّلت الدخول، في حسابك الخاص.",
    add: "احفظ", on: "محفوظ", questions: "أسئلة الامتحانات", parts: "أجزاء الدروس", important: "الأسئلة المهمة",
    practise: "تدرّب على الأسئلة المحفوظة", open: "افتح الدرس", empty: "لا توجد محفوظات بعد", emptyText: "اضغط على النجمة عند أي سؤال أو جزء من درس لتجده هنا.", toLessons: "إلى الدروس", toExams: "إلى الامتحانات",
    done: "انتهيت!", again: "أعد التدريب", back: "إلى المحفوظات", removed: "أزلت النجمة. اضغط عليها مرة أخرى للتراجع."
  },
  nl: {
    title: "Bewaard", intro: "De vragen en lesonderdelen met een ster. Ze blijven op je apparaat en, als je bent ingelogd, in je eigen privéaccount.",
    add: "Bewaren", on: "Bewaard", questions: "Examenvragen", parts: "Lesonderdelen", important: "Belangrijke vragen",
    practise: "Oefen de bewaarde vragen", open: "Open de les", empty: "Nog niets bewaard", emptyText: "Tik op de ster bij een vraag of een deel van een les. Dan vind je het hier terug.", toLessons: "Naar de lessen", toExams: "Naar de examens",
    done: "Klaar!", again: "Nog eens oefenen", back: "Terug naar Bewaard", removed: "De ster is weg. Tik er nog eens op om dat ongedaan te maken."
  }
};
const savedText = () => SAVED_TEXT[currentLang()];

// Per item: s = 1 with a star, 0 when the star was taken away; t = time of the change. The newest change counts,
// so an item that was removed on one device does not come back from another one.
const savedData = ownData("saved", (...lists) => {
  const all = {};
  for (const list of lists) for (const [id, e] of Object.entries(list || {})) {
    if (!/^[a-z]+(-\d{1,3}){1,2}$/.test(id) || !Number.isFinite(e?.t) || e.s !== 0 && e.s !== 1) continue;
    if (!all[id] || e.t > all[id].t) all[id] = { s: e.s, t: e.t };
  }
  return all;
});
const hasStar = id => savedData.value[id]?.s === 1;

function savedKind(id) {
  const [name, a, b] = id.split("-");
  if (name === "les") return LESSONS[a - 1]?.parts[b - 1] ? "parts" : null;
  if (name === "belangrijk") return IMPORTANT[a - 1] ? "important" : null;
  return findQuestion(id) ? "questions" : null;
}
// The items of one kind, the last one saved first.
const savedItems = kind => Object.entries(savedData.value).filter(([id, e]) => e.s && savedKind(id) === kind).sort((a, b) => b[1].t - a[1].t).map(([id]) => id);

const starButton = id => `<button type="button" class="star" data-star="${id}" aria-pressed="${hasStar(id)}">${icon("star")}<span>${savedText()[hasStar(id) ? "on" : "add"]}</span></button>`;

function showStars() {
  document.querySelectorAll("[data-star]").forEach(b => {
    const on = hasStar(b.dataset.star);
    if (b.getAttribute("aria-pressed") === String(on)) return;
    b.setAttribute("aria-pressed", String(on));
    b.querySelector("span").textContent = savedText()[on ? "on" : "add"];
  });
}
document.addEventListener("click", e => {
  const button = e.target.closest("[data-star]");
  if (!button) return;
  const id = button.dataset.star, all = savedData.value;
  savedData.value = { ...all, [id]: { s: hasStar(id) ? 0 : 1, t: Math.max(Date.now(), (all[id]?.t || 0) + 1) } };
  if (!hasStar(id) && button.closest("#v-bewaard")) showToast(savedText().removed);
});

/* ---------- The page ---------- */

const savedBox = document.getElementById("v-bewaard");
let savedDrill = null; // { ids, at, order, chosen, told, right, done } while practising

function openPart(id) {
  const [, a, b] = id.split("-");
  openLesson(a - 1);
  goTo("lessons");
  // The new address shows the page once more, from the top. So go to the part after that.
  window.addEventListener("hashchange", () => {
    const part = document.getElementById(`part${b - 1}`);
    part.scrollIntoView();
    part.focus({ preventScroll: true });
  }, { once: true });
}

function savedItem(id, kind) {
  const lang = currentLang(), txt = savedText(), [, a, b] = id.split("-");
  if (kind === "parts") return `
    <article class="card v-part"><p class="small">${LESSON_TEXT[lang].lesson} ${a}: ${LESSONS[a - 1].title[lang]}</p><h3>${LESSONS[a - 1].parts[b - 1].title[lang]}</h3>
      <button class="link" data-open-part="${id}">${txt.open}</button><div class="q-tools">${starButton(id)}</div></article>`;
  if (kind === "important") return `
    <details class="card"><summary>${IMPORTANT[a - 1].q[lang]}</summary><p>${icon("good")} ${IMPORTANT[a - 1].a[lang]}</p>${reportRow(id)}</details>`;
  const { exam, n, q } = findQuestion(id);
  return `
    <details class="card"><summary>${questionText(q, lang)}${q.img ? `<img class="sign" src="images/${q.img}" alt="${q.q[lang]}">` : ""}</summary>
      <p class="small">${exam.title[lang]}</p>${q.img ? "" : questionPicture(exam, n, lang)}
      <p>${icon("good")} <strong>${q.o[lang][q.c]}</strong></p><p>${icon("bulb")} ${q.e[lang]}</p>${questionTools(id)}</details>`;
}

function renderSaved() {
  if (savedDrill) return savedDrill.done ? renderSavedResult() : renderSavedQuestion();
  const txt = savedText(), lists = ["questions", "parts", "important"].map(kind => [kind, savedItems(kind)]).filter(([, ids]) => ids.length);
  savedBox.innerHTML = `
    <h1>${txt.title}</h1><p>${txt.intro}</p>
    ${lists.length ? lists.map(([kind, ids]) => `
    <h2>${txt[kind]} <span class="m-badge">${ids.length}</span></h2>
    ${kind === "questions" ? `<button class="btn accent v-start" id="vStart">${icon("play")} ${txt.practise}</button>` : ""}
    ${ids.map(id => savedItem(id, kind)).join("")}`).join("") : `
    <div class="card m-empty">${icon("star")}<h2>${txt.empty}</h2><p>${txt.emptyText}</p>
      <button class="btn accent" data-to="lessons">${txt.toLessons}</button><button class="btn ghost" data-to="exams">${txt.toExams}</button></div>`}`;
  document.getElementById("vStart")?.addEventListener("click", startSaved);
  savedBox.querySelectorAll("[data-open-part]").forEach(b => b.addEventListener("click", () => openPart(b.dataset.openPart)));
  savedBox.querySelectorAll("[data-to]").forEach(b => b.addEventListener("click", () => goTo(b.dataset.to)));
}

/* ---------- Practising: the explanation comes right after the answer. It gives no points. ---------- */

function startSaved() {
  const ids = savedItems("questions");
  savedDrill = { ids: shuffled(ids.length).map(k => ids[k]), at: -1, right: 0, done: false };
  nextSaved();
}
function nextSaved() {
  const at = savedDrill.at + 1;
  if (at === savedDrill.ids.length) savedDrill.done = true;
  else Object.assign(savedDrill, { at, chosen: null, told: false, order: shuffled(findQuestion(savedDrill.ids[at]).q.o.nl.length) });
  renderSaved();
  window.scrollTo(0, 0);
  document.getElementById(savedDrill.done ? "vDone" : "vQuestion").focus({ preventScroll: true });
}
function closeSaved() {
  savedDrill = null;
  renderSaved();
  window.scrollTo(0, 0);
}
function checkSaved() {
  const id = savedDrill.ids[savedDrill.at];
  savedDrill.told = true;
  if (savedDrill.chosen === findQuestion(id).q.c) { savedDrill.right++; noteRight([id]); }
  else { setMistake(id, 0); saveMistakes(); }
  renderSaved();
  const told = document.getElementById("vTold");
  told.focus({ preventScroll: true });
  told.scrollIntoView({ block: "center" });
}

function renderSavedQuestion() {
  const lang = currentLang(), exams = EXAM_TEXT[lang], drills = MISTAKE_TEXT[lang];
  const { ids, at, order, chosen, told } = savedDrill, { exam, n, q } = findQuestion(ids[at]), ok = chosen === q.c;
  const mark = k => !told ? "" : k === q.c ? " correct" : k === chosen ? " wrong" : "";
  savedBox.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span><strong>${exams.question} ${at + 1}</strong> ${exams.of} ${ids.length}</span>
        <button class="link" id="vExit">${icon("close")} ${exams.exit}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${savedText().title}" aria-valuemin="0" aria-valuemax="${ids.length}" aria-valuenow="${at + 1}"><div style="width:${(at + 1) / ids.length * 100}%"></div></div>
    </div>
    <p class="small">${exam.title[lang]}</p>
    <h2 class="question" id="vQuestion" tabindex="-1">${questionText(q, lang)}</h2>
    ${questionTools(ids[at], order)}
    ${questionPicture(exam, n, lang)}
    <div role="radiogroup" aria-labelledby="vQuestion">
      ${order.map(k => `
      <label class="option${mark(k)}">
        <input type="radio" name="vAnswer" value="${k}"${k === chosen ? " checked" : ""}${told ? " disabled" : ""}> <span>${q.o[lang][k]}</span>
      </label>`).join("")}
    </div>
    ${told ? `
    <div class="explain" id="vTold" tabindex="-1">
      <p>${icon(ok ? "good" : "bad")} <strong>${ok ? drills.good : drills.bad}</strong></p>
      ${ok ? "" : `<p>${exams.rightAnswer}: <strong>${q.o[lang][q.c]}</strong></p>`}
      <p>${icon("bulb")} ${exams.why}: ${q.e[lang]}</p>
    </div>` : `<p class="open-note" id="vNote" role="status"></p>`}
    <div class="exam-actions"><button class="btn accent" id="vNext">${!told ? drills.check : at === ids.length - 1 ? drills.result : exams.next}</button></div>`;
  savedBox.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    savedDrill.chosen = Number(r.value);
    document.getElementById("vNote").textContent = "";
  }));
  document.getElementById("vExit").addEventListener("click", closeSaved);
  document.getElementById("vNext").addEventListener("click", () => {
    if (savedDrill.told) nextSaved();
    else if (savedDrill.chosen === null) document.getElementById("vNote").textContent = drills.choose;
    else checkSaved();
  });
}

function renderSavedResult() {
  const txt = savedText(), { right, ids } = savedDrill;
  savedBox.innerHTML = `
    <div class="card result">
      <h1 id="vDone" tabindex="-1">${txt.done}</h1>
      <p class="score" dir="ltr">${right} / ${ids.length}</p>
      <div class="progress"><div style="width:${right / ids.length * 100}%"></div></div>
      ${savedItems("questions").length ? `<button class="btn accent" id="vAgain">${txt.again}</button>` : ""}
      <button class="btn ghost" id="vBack">${txt.back}</button>
    </div>`;
  document.getElementById("vAgain")?.addEventListener("click", startSaved);
  document.getElementById("vBack").addEventListener("click", closeSaved);
}

// The open page keeps an item whose star was taken away, so that can be undone. The list is new at the next visit.
document.addEventListener("own", () => {
  showStars();
  if (!savedDrill && savedBox.hidden) renderSaved();
});
document.addEventListener("accountready", () => { if (!savedDrill) renderSaved(); });
new MutationObserver(() => { if (!savedBox.hidden && !savedDrill) renderSaved(); }).observe(savedBox, { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("langchange", renderSaved);
