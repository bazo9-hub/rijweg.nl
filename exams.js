// exams.js
const EXAMS = [];

// qa/qn: question, oa/on: options, c: index of the correct option, ea/en: explanation (Arabic/Dutch),
// img: optional sign image. Only use it when the sign itself is the question, never when it gives away the answer.
// With an image, a short standard question is shown and qa/qn (a description of the sign) becomes the alt text.
const Q = (qa, qn, oa, on, c, ea, en, img) => ({ q: { ar: qa, nl: qn }, o: { ar: oa, nl: on }, c, e: { ar: ea, nl: en }, img });

const EXAM_TEXT = {
  ar: {
    title: "الامتحانات", questions: "سؤال", start: "ابدأ", question: "السؤال", of: "من",
    back: "رجوع", next: "التالي", submit: "إنهاء وتصحيح", retry: "إعادة الامتحان", exit: "خروج",
    exitConfirm: "هل تريد الخروج من الامتحان؟ ستفقد إجاباتك.",
    open: n => `أسئلة بدون إجابة: ${n}. تُحسب خطأ.`,
    signQuestion: "ماذا تعني هذه العلامة؟", photo: "الصورة",
    pass: "نجحت! 🎉", fail: need => `لم تنجح. المطلوب ${need} إجابة صحيحة.`,
    review: "الشرح لكل سؤال", reviewHint: "اضغط على سؤال أجبت عنه بشكل صحيح لترى شرحه أيضاً.",
    inOther: { nl: "اعرض هذا السؤال بالهولندية", ar: "اعرض هذا السؤال بالعربية", en: "اعرض هذا السؤال بالإنجليزية", uk: "اعرض هذا السؤال بالأوكرانية", ckb: "اعرض هذا السؤال بالكردية", fa: "اعرض هذا السؤال بالفارسية" }, time: "الوقت", flag: "ضع علامة للمراجعة", flagged: "عليه علامة", overview: "نظرة عامة", overviewText: "راجع أسئلتك قبل الإنهاء. اضغط على رقم لتعود إلى السؤال.", numbers: "أسئلة الامتحان",
    answered: "أجبت عنها", unanswered: "بدون إجابة", toQuestions: "رجوع إلى الأسئلة", practice: "هذا امتحان تدريبي من RijWegTheorie.nl، وليس الامتحان الرسمي. لا يوجد حد للوقت.",
    yourAnswer: "إجابتك", none: "لم تُجب", rightAnswer: "الإجابة الصحيحة", why: "الشرح"
  },
  nl: {
    title: "Examens", questions: "vragen", start: "Start", question: "Vraag", of: "van",
    back: "Terug", next: "Volgende", submit: "Nakijken", retry: "Opnieuw proberen", exit: "Stoppen",
    exitConfirm: "Wil je het examen verlaten? Je antwoorden gaan verloren.",
    open: n => `Vragen zonder antwoord: ${n}. Die tellen als fout.`,
    signQuestion: "Wat betekent dit bord?", photo: "Foto",
    pass: "Geslaagd! 🎉", fail: need => `Niet geslaagd. Je had ${need} goed nodig.`,
    review: "Uitleg per vraag", reviewHint: "Tik op een vraag die je goed had om ook daarvan de uitleg te zien.",
    inOther: { nl: "Toon deze vraag in het Nederlands", ar: "Toon deze vraag in het Arabisch", en: "Toon deze vraag in het Engels", uk: "Toon deze vraag in het Oekraïens", ckb: "Toon deze vraag in het Koerdisch", fa: "Toon deze vraag in het Perzisch" }, time: "Tijd", flag: "Markeer om terug te kijken", flagged: "Gemarkeerd", overview: "Overzicht", overviewText: "Kijk je vragen na voordat je klaar bent. Tik op een nummer om terug te gaan naar die vraag.", numbers: "Vragen van dit examen",
    answered: "Beantwoord", unanswered: "Niet beantwoord", toQuestions: "Terug naar de vragen", practice: "Dit is een oefenexamen van RijWegTheorie.nl, niet het officiële examen. Er is geen tijdslimiet.",
    yourAnswer: "Jouw antwoord", none: "Niet beantwoord", rightAnswer: "Goede antwoord", why: "Uitleg"
  }
};

// The exam being taken, or null when the list is shown. Kept so switching language does not lose answers.
// at: number of the question on the screen, starting at 0.
// overview: the list of all questions is on the screen. flags: questions to look at again. started and time: for the clock.
// langs: the language of a question when it is not the language of the site.
// order: per question the order in which the options are shown. answers keeps the option numbers of the exam file.
let current = null;

function renderExams() {
  if (!current) renderExamList();
  else if (current.submitted) renderExamResult();
  else if (current.overview) renderExamOverview();
  else renderExamQuestion();
}

function renderExamList() {
  current = null;
  const lang = currentLang();
  const txt = EXAM_TEXT[lang];
  const box = document.getElementById("v-exams");
  box.innerHTML = `<h1>${txt.title}</h1><div class="grid">` + EXAMS.map((e, i) => `
      <div class="card">
        <h2>${e.title[lang]}</h2>
        <p>${e.questions.length} ${txt.questions}</p>
        <button class="btn accent" data-exam="${i}">${txt.start}</button>
      </div>`).join("") + "</div>";
  box.querySelectorAll("[data-exam]").forEach(b =>
    b.addEventListener("click", () => startExam(Number(b.dataset.exam))));
}

function leaveExam() {
  const busy = current && !current.submitted && current.answers.some(a => a !== null);
  if (busy && !confirm(EXAM_TEXT[currentLang()].exitConfirm)) return;
  noteMistakes();
  renderExamList();
  window.scrollTo(0, 0);
}

// The numbers 0 to count - 1 in random order.
function shuffled(count) {
  const list = [...Array(count).keys()];
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function startExam(i) {
  noteMistakes(); // of an exam that is left for this one
  const questions = EXAMS[i].questions;
  current = {
    index: i, at: 0, submitted: false, overview: false, started: Date.now(),
    flags: questions.map(() => false),
    langs: questions.map(() => null),
    answers: questions.map(() => null),
    order: questions.map(q => shuffled(q.o.nl.length))
  };
  renderExams();
  window.scrollTo(0, 0);
}

// Credit line of a photo. The photos and their questions are listed in exam-photos.js.
function photoCredit(name) {
  const [id, author, , , licence] = PHOTOS[name];
  const page = licence ? `https://commons.wikimedia.org/?curid=${id}` : `https://www.pexels.com/photo/${id}/`;
  // "CC BY-SA 4.0" -> creativecommons.org/licenses/by-sa/4.0/
  const [, type, version] = (licence || "").split(" ");
  const licenceUrl = "https://creativecommons.org/" + (type ? `licenses/${type.toLowerCase()}/${version}/` : "publicdomain/zero/1.0/");
  const licenceLink = licence ? ` · <a href="${licenceUrl}" target="_blank" rel="noopener"><bdi>${licence}</bdi></a>` : "";
  return `<a href="${page}" target="_blank" rel="noopener"><bdi>${author}</bdi> / ${licence ? "Wikimedia Commons" : "Pexels"}</a>${licenceLink}`;
}

function renderPhoto(name, lang) {
  if (!name) return "";
  const [, , ar, nl] = PHOTOS[name];
  return `
        <figure class="photo">
          <img src="images/photos/${name}.jpg" alt="${lang === "ar" ? ar : translated(nl, lang)}" loading="lazy">
          <figcaption>${EXAM_TEXT[lang].photo}: ${photoCredit(name)}</figcaption>
        </figure>`;
}

const questionText = (q, lang) => q.img ? EXAM_TEXT[lang].signQuestion : q.q[lang];

// Sign or photo that belongs to question n (starting at 0) of an exam.
function questionPicture(exam, n, lang) {
  const q = exam.questions[n];
  if (q.img) return `<img class="sign" src="images/${q.img}" alt="${q.q[lang]}">`;
  return renderPhoto(EXAM_PHOTOS[exam.id]?.[n + 1], lang);
}

/* ---------- The exam screen: a bar with the clock, one question, and a number for every question ---------- */

// The clock only shows how long you are busy. There is no time limit.
const examTime = () => {
  const s = Math.floor(((current.time ?? Date.now()) - current.started) / 1000), two = n => String(n).padStart(2, "0");
  return `${s >= 3600 ? `${Math.floor(s / 3600)}:` : ""}${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
};
setInterval(() => {
  const clock = document.getElementById("examClock");
  if (clock && current) clock.textContent = examTime();
}, 1000);

function examBar(exam, middle, lang) {
  const txt = EXAM_TEXT[lang];
  return `
    <div class="exam-top x-top">
      <div class="x-bar">
        <span class="x-title">${exam.title[lang]}</span>
        ${middle}
        <span class="x-time" role="timer" aria-live="off"><span class="sr-only">${txt.time}: </span>${icon("clock")} <bdi id="examClock" dir="ltr">${examTime()}</bdi></span>
        <button class="x-exit" id="exitExam">${icon("close")} ${txt.exit}</button>
      </div>
      ${numberStrip(lang)}
    </div>`;
}

function numberLabel(k, lang) {
  const txt = EXAM_TEXT[lang];
  return `${txt.question} ${k + 1}, ${current.answers[k] === null ? txt.unanswered : txt.answered}${current.flags[k] ? `, ${txt.flagged}` : ""}`;
}
function numberStrip(lang) {
  return `<div class="x-numbers" role="group" aria-label="${EXAM_TEXT[lang].numbers}">${current.answers.map((_, k) =>
    `<button type="button" class="x-number" data-to-question="${k}">${k + 1}</button>`).join("")}</div>`;
}
// Colours and names of the numbers. Also after an answer or a flag, without drawing the page again.
function showNumbers() {
  const lang = currentLang();
  document.querySelectorAll("#v-exams [data-to-question]").forEach(b => {
    const k = Number(b.dataset.toQuestion), here = !current.overview && k === current.at;
    b.classList.toggle("done", current.answers[k] !== null);
    b.classList.toggle("flag", current.flags[k]);
    b.setAttribute("aria-label", numberLabel(k, lang));
    if (here) b.setAttribute("aria-current", "true");
  });
}
function goToQuestion(to) {
  current.overview = false;
  current.at = to;
  renderExams();
  window.scrollTo(0, 0);
  document.getElementById("question").focus({ preventScroll: true });
}
function goToOverview() {
  current.overview = true;
  renderExams();
  window.scrollTo(0, 0);
  document.getElementById("overview").focus({ preventScroll: true });
}
function wireExam(box) {
  showNumbers();
  document.getElementById("exitExam").addEventListener("click", leaveExam);
  box.querySelectorAll("[data-to-question]").forEach(b => b.addEventListener("click", () => goToQuestion(Number(b.dataset.toQuestion))));
  // On a phone the numbers are one line: keep this question in the middle of it.
  const strip = box.querySelector(".x-numbers"), now = strip.querySelector("[aria-current]");
  if (now) strip.scrollLeft += now.getBoundingClientRect().left - strip.getBoundingClientRect().left - (strip.clientWidth - now.offsetWidth) / 2;
}

// A question can only change language when everything on the screen has a translation.
const inBoth = q => ["nl", wordLang()].every(l => q.q[l] && q.o[l]?.length === q.o.nl.length && q.o[l].every(Boolean));

function renderExamQuestion() {
  const lang = currentLang();
  const txt = EXAM_TEXT[lang];
  const exam = EXAMS[current.index];
  const n = current.at;
  const q = exam.questions[n];
  const total = exam.questions.length;
  const last = n === total - 1;
  const box = document.getElementById("v-exams");
  // The language of the site can change during the exam: then only Dutch or the new language is left.
  const shown = inBoth(q) && ["nl", wordLang()].includes(current.langs[n]) ? current.langs[n] : lang, other = shown === "nl" ? wordLang() : "nl";
  const inLang = langAttr(shown);
  const picture = questionPicture(exam, n, lang);
  box.innerHTML = `
    ${examBar(exam, `<span class="x-count"><strong>${txt.question} ${n + 1}</strong> ${txt.of} ${total}</span>`, lang)}
    <div class="x-page${picture ? "" : " x-plain"}">
      ${picture ? `<div class="x-picture">${picture}</div>` : ""}
      <div>
        <h2 class="question" id="question" tabindex="-1" ${inLang}>${questionText(q, shown)}</h2>
        <div class="x-tools">${inBoth(q) ? `<button type="button" class="x-lang" id="questionLang" aria-label="${txt.inOther[other]}" title="${txt.inOther[other]}">${icon("words")} <span lang="${other}">${LANGUAGES[other].name}</span></button>` : ""}${questionTools(`${exam.id}-${n + 1}`, current.order[n])}</div>
        <div role="radiogroup" aria-labelledby="question" ${inLang}>
          ${current.order[n].map((k, place) => `
          <label class="option">
            <input type="radio" name="answer" value="${k}"${k === current.answers[n] ? " checked" : ""}> <b class="x-letter" aria-hidden="true">${"ABCD"[place]}</b> <span>${q.o[shown][k]}</span>
          </label>`).join("")}
        </div>
      </div>
    </div>
    <div class="exam-actions x-actions">
      <button class="btn ghost" id="backBtn">${txt.back}</button>
      <button class="btn ghost x-flag" id="flagBtn" aria-pressed="${current.flags[n]}" aria-label="${txt.flag}" title="${txt.flag}">${icon("flag")} <span>${txt.flag}</span></button>
      <button class="btn accent" id="nextBtn">${last ? txt.overview : txt.next}</button>
    </div>
    ${last ? "" : `<p class="x-more"><button class="link" id="overviewBtn">${txt.overview}</button></p>`}`;

  box.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    current.answers[n] = Number(r.value);
    showNumbers();
  }));
  document.getElementById("questionLang")?.addEventListener("click", () => {
    current.langs[n] = other;
    renderExamQuestion();
    document.getElementById("questionLang").focus({ preventScroll: true });
  });
  document.getElementById("flagBtn").addEventListener("click", e => {
    current.flags[n] = !current.flags[n];
    e.currentTarget.setAttribute("aria-pressed", String(current.flags[n]));
    showNumbers();
  });
  // Back goes to the previous question; on the first question it goes to the list of exams.
  document.getElementById("backBtn").addEventListener("click", () => n ? goToQuestion(n - 1) : leaveExam());
  document.getElementById("nextBtn").addEventListener("click", () => last ? goToOverview() : goToQuestion(n + 1));
  document.getElementById("overviewBtn")?.addEventListener("click", goToOverview);
  wireExam(box);
}

// All questions once more, before the exam is checked.
function renderExamOverview() {
  const lang = currentLang(), txt = EXAM_TEXT[lang], exam = EXAMS[current.index], box = document.getElementById("v-exams");
  const open = current.answers.filter(a => a === null).length, flags = current.flags.filter(Boolean).length;
  box.innerHTML = `
    ${examBar(exam, "", lang)}
    <div class="x-overview">
      <h1 id="overview" tabindex="-1">${txt.overview}</h1>
      <p>${txt.overviewText}</p>
      <ul class="x-totals">
        <li><i class="x-number done" aria-hidden="true"></i> ${txt.answered}: <strong>${current.answers.length - open}</strong></li>
        <li><i class="x-number" aria-hidden="true"></i> ${txt.unanswered}: <strong>${open}</strong></li>
        <li><i class="x-number flag" aria-hidden="true"></i> ${txt.flagged}: <strong>${flags}</strong></li>
      </ul>
      ${open ? `<p class="open-note">${txt.open(open)}</p>` : ""}
      <p class="small">${txt.practice}</p>
    </div>
    <div class="exam-actions">
      <button class="btn ghost" id="backBtn">${txt.toQuestions}</button>
      <button class="btn accent" id="submitBtn">${txt.submit}</button>
    </div>`;
  document.getElementById("backBtn").addEventListener("click", () => goToQuestion(current.at));
  document.getElementById("submitBtn").addEventListener("click", () => {
    noteMistakes();
    current.submitted = true;
    current.time = Date.now();
    record("exams", exam.id, exam.questions.filter((q, k) => current.answers[k] === q.c).length);
    renderExams();
    window.scrollTo(0, 0);
  });
  wireExam(box);
}

// Explanation of one question after the exam. A wrong answer is shown open, a right one can be opened.
function renderReview(exam, n, lang) {
  const txt = EXAM_TEXT[lang];
  const q = exam.questions[n];
  const chosen = current.answers[n];
  const ok = chosen === q.c;
  return `
      <details class="card ${ok ? "correct" : "wrong"}"${ok ? "" : " open"}>
        <summary>${icon(ok ? "good" : "bad")} ${n + 1}. ${questionText(q, lang)}</summary>
        ${questionPicture(exam, n, lang)}
        ${questionTools(`${exam.id}-${n + 1}`)}
        <div class="explain">
          ${ok ? "" : `<p>${icon("bad")} ${txt.yourAnswer}: ${chosen === null ? txt.none : q.o[lang][chosen]}</p>`}
          <p>${icon("good")} ${txt.rightAnswer}: <strong>${q.o[lang][q.c]}</strong></p>
          <p>${icon("bulb")} ${txt.why}: ${q.e[lang]}</p>
        </div>
      </details>`;
}

function renderExamResult() {
  const lang = currentLang();
  const txt = EXAM_TEXT[lang];
  const exam = EXAMS[current.index];
  const total = exam.questions.length;
  const score = exam.questions.filter((q, n) => current.answers[n] === q.c).length;
  const need = Math.ceil(total * 0.88);
  const box = document.getElementById("v-exams");
  box.innerHTML = `
    <h1>${exam.title[lang]}</h1>
    <div class="card result" id="result">
      <p class="score" dir="ltr">${score} / ${total}</p>
      <div class="progress"><div style="width:${score / total * 100}%"></div></div>
      <p>${score >= need ? txt.pass : txt.fail(need)}</p>
      <p class="small">${txt.time}: <bdi dir="ltr">${examTime()}</bdi></p>
    </div>
    <div id="resultMore"></div>
    <h2>${txt.review}</h2>
    ${score ? `<p>${txt.reviewHint}</p>` : ""}
    ${exam.questions.map((q, n) => renderReview(exam, n, lang)).join("")}
    <div class="exam-actions">
      <button class="btn ghost" id="backBtn">${txt.back}</button>
      <button class="btn accent" id="retryBtn">${txt.retry}</button>
    </div>`;
  document.getElementById("backBtn").addEventListener("click", leaveExam);
  document.getElementById("retryBtn").addEventListener("click", () => startExam(current.index));
  document.dispatchEvent(new Event("examresult")); // other scripts put their part in #resultMore
}

document.addEventListener("langchange", renderExams);
