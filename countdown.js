// countdown.js
// The date of the real exam: how many days are left, and a goal for today. The goal is the number of questions that were
// never answered right, divided by the days that are left. Shown on the home page and on the account page.

const COUNTDOWN_TEXT = {
  ar: {
    ask: "متى امتحانك؟", askText: "أدخل تاريخ امتحانك، ونحسب لك كم سؤالاً تتدرّب عليه كل يوم.", date: "تاريخ الامتحان", save: "احفظ التاريخ",
    edit: "عدّل التاريخ", remove: "احذف التاريخ", cancel: "إلغاء", exam: "الامتحان", days: () => "الأيام المتبقية", today: "امتحانك اليوم. بالتوفيق!",
    past: "مرّ تاريخ امتحانك. هل لديك تاريخ جديد؟", goal: "هدف اليوم", right: "أسئلة جديدة أجبت عنها بشكل صحيح اليوم", reached: "حققت هدف اليوم!",
    open: "أسئلة لم تجب عنها بشكل صحيح بعد", all: "أجبت عن كل الأسئلة بشكل صحيح مرة واحدة على الأقل. راجع أخطاءك وتدرّب يومياً.",
    practise: "إلى الامتحانات", wrong: "اختر تاريخاً من اليوم وحتى سنتين من الآن."
  },
  nl: {
    ask: "Wanneer is je examen?", askText: "Vul je examendatum in. Dan rekenen we uit hoeveel vragen je per dag kunt oefenen.", date: "Examendatum", save: "Datum bewaren",
    edit: "Datum aanpassen", remove: "Datum verwijderen", cancel: "Annuleren", exam: "Examen", days: n => n === 1 ? "dag te gaan" : "dagen te gaan", today: "Vandaag is je examen. Succes!",
    past: "Je examendatum is voorbij. Heb je een nieuwe datum?", goal: "Doel voor vandaag", right: "Nieuwe vragen goed beantwoord vandaag", reached: "Doel van vandaag gehaald!",
    open: "Vragen die je nog niet goed had", all: "Je hebt elke vraag minstens één keer goed beantwoord. Herhaal je fouten en blijf oefenen.",
    practise: "Naar de examens", wrong: "Kies een datum vanaf vandaag tot over twee jaar."
  }
};

// d = the date, or "" when it was removed; t = time of the change. The newest change counts.
const realDate = d => typeof d === "string" && /^\d{4}-\d\d-\d\d$/.test(d) && new Date(d + "T00:00:00Z").toJSON()?.slice(0, 10) === d;
const examDate = ownData("exam", (...list) => list.filter(e => Number.isFinite(e?.t) && (e.d === "" || realDate(e.d)))
  .map(({ d, t }) => ({ d, t })).reduce((a, b) => a && a.t >= b.t ? a : b, null));

// Per question the day it was answered right for the first time: { "voorrang-12": "2026-12-25" }.
const rightData = ownData("right", (...lists) => {
  const all = {};
  for (const list of lists) for (const [id, day] of Object.entries(list || {}))
    if (/^[a-z]+-\d{1,3}$/.test(id) && realDate(day) && !(all[id] <= day)) all[id] = day;
  return all;
});

// Called wherever an exam question is checked.
function noteRight(ids) {
  const fresh = ids.filter(id => !rightData.value[id]);
  if (fresh.length) rightData.value = { ...rightData.value, ...Object.fromEntries(fresh.map(id => [id, dutchDay()])) };
}

function goalToday() {
  const today = dutchDay(), days = dayNumber(examDate.value.d) - dayNumber(today), seen = rightData.value;
  let open = 0, done = 0;
  for (const exam of EXAMS) {
    // Before this was kept per question, only the best score of an exam was known. A perfect score means every question.
    const perfect = activeProgress().exams[exam.id] >= exam.questions.length;
    exam.questions.forEach((_, n) => {
      const day = seen[`${exam.id}-${n + 1}`];
      if (day === today) done++;
      else if (!day && !perfect) open++;
    });
  }
  return { days, open, done, goal: Math.ceil((open + done) / Math.max(1, days)) };
}

let editing = ""; // the place where the date is being changed: "home", "account" or ""
let dateError = ""; // the place where a wrong date was entered

function saveExamDate(d) {
  // Without an account nothing has to be remembered about a removed date.
  examDate.value = d || account ? { d, t: Math.max(Date.now(), (examDate.value?.t || 0) + 1) } : null;
}

function renderCountdown() {
  for (const place of ["home", "account"]) {
    const box = document.getElementById(place + "Countdown");
    if (!box) continue;
    const typed = box.querySelector("input")?.value, active = box.contains(document.activeElement) ? document.activeElement.dataset.do : "";
    box.innerHTML = countdownBlock(place);
    if (typed && box.querySelector("input")) box.querySelector("input").value = typed;
    if (active) box.querySelector(`[data-do="${active}"]`)?.focus({ preventScroll: true });
    box.querySelectorAll("button[data-do]").forEach(b => b.addEventListener("click", () => countdownAction(place, b.dataset.do)));
    box.querySelector("input")?.addEventListener("keydown", e => { if (e.key === "Enter") countdownAction(place, "save"); });
  }
}

function countdownAction(place, name) {
  const box = document.getElementById(place + "Countdown"), input = box.querySelector("input"), today = dutchDay();
  if (name === "practise") return goTo("exams");
  const chosen = input?.value;
  dateError = name === "save" && (!realDate(chosen) || chosen < today || chosen > dayBefore(today, -731)) ? place : "";
  if (dateError) {
    renderCountdown();
    return box.querySelector("input").focus();
  }
  editing = name === "edit" ? place : "";
  if (input) input.value = ""; // so the next form starts with the saved date
  if (name === "save") saveExamDate(chosen);
  else if (name === "remove") saveExamDate("");
  else renderCountdown();
  box.querySelector(name === "edit" ? "input" : "button")?.focus({ preventScroll: true });
}

function countdownForm(place) {
  const txt = COUNTDOWN_TEXT[currentLang()], today = dutchDay(), old = examDate.value?.d || "", wrong = dateError === place;
  return `<div class="e-form">
      <label for="${place}Date">${txt.date}</label>
      <input type="date" id="${place}Date" data-do="input" min="${today}" max="${dayBefore(today, -731)}" value="${old >= today ? old : ""}"${wrong ? ` aria-invalid="true" aria-describedby="${place}DateNote"` : ""}>
      ${wrong ? `<p class="open-note" id="${place}DateNote" role="alert">${txt.wrong}</p>` : ""}
      <button type="button" class="btn accent" data-do="save">${txt.save}</button>
      ${editing === place ? `<button type="button" class="btn ghost" data-do="cancel">${txt.cancel}</button>` : ""}
    </div>`;
}

function countdownBlock(place) {
  const txt = COUNTDOWN_TEXT[currentLang()], date = examDate.value?.d;
  if (!date) return `<div class="e-ask"><h3>${txt.ask}</h3><p>${txt.askText}</p>${countdownForm(place)}</div>`;
  if (editing === place) return `<div class="e-ask"><h3>${txt.ask}</h3>${countdownForm(place)}</div>`;
  const { days, open, done, goal } = goalToday();
  if (days < 0) return `<div class="e-ask"><h3>${txt.past}</h3>${countdownForm(place)}<button type="button" class="link" data-do="remove">${txt.remove}</button></div>`;
  const when = new Intl.DateTimeFormat(currentLang() === "ar" ? "ar-u-nu-latn" : "nl", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(date + "T12:00:00Z"));
  return `
    <div class="e-sign"><p>${icon("calendar")} ${txt.exam}</p>
      ${days ? `<p class="e-days"><strong>${days}</strong> <span>${txt.days(days)}</span></p>` : `<p class="e-now">${txt.today}</p>`}
      <p>${when}</p></div>
    ${!days ? "" : !open && !done ? `<p class="d-status ok">${icon("good")} <strong>${txt.all}</strong></p>` : `
    <div class="e-goal">
      <p><strong>${txt.goal}</strong> <bdi dir="ltr">${done} / ${goal}</bdi></p>
      <div class="progress" role="progressbar" aria-label="${txt.goal}" aria-valuemin="0" aria-valuemax="${goal}" aria-valuenow="${Math.min(done, goal)}"><div style="width:${Math.min(1, done / goal) * 100}%"></div></div>
      ${done >= goal ? `<p class="d-status ok">${icon("good")} <strong>${txt.reached}</strong></p>` : `<p class="small">${txt.right}: ${done}</p>`}
      <p class="small">${txt.open}: ${open}</p>
    </div>`}
    <div class="e-buttons">
      ${days ? `<button type="button" class="btn accent" data-do="practise">${txt.practise} ${icon("arrow")}</button>` : ""}
      <button type="button" class="link" data-do="edit">${txt.edit}</button>
      <button type="button" class="link" data-do="remove">${txt.remove}</button>
    </div>`;
}

for (const event of ["own", "progress", "daily", "langchange"]) document.addEventListener(event, renderCountdown);
