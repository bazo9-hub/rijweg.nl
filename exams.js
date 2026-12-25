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
    yourAnswer: "Jouw antwoord", none: "Niet beantwoord", rightAnswer: "Goede antwoord", why: "Uitleg"
  }
};

// The exam being taken, or null when the list is shown. Kept so switching language does not lose answers.
// at: number of the question on the screen, starting at 0.
// order: per question the order in which the options are shown. answers keeps the option numbers of the exam file.
let current = null;

function renderExams() {
  if (!current) renderExamList();
  else if (current.submitted) renderExamResult();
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
    index: i, at: 0, submitted: false,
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
          <img src="images/photos/${name}.jpg" alt="${lang === "ar" ? ar : nl}" loading="lazy">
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

// One question on the screen, with the progress on top and Back and Next below.
function renderExamQuestion() {
  const lang = currentLang();
  const txt = EXAM_TEXT[lang];
  const exam = EXAMS[current.index];
  const n = current.at;
  const q = exam.questions[n];
  const total = exam.questions.length;
  const last = n === total - 1;
  const box = document.getElementById("v-exams");
  box.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span><strong>${txt.question} ${n + 1}</strong> ${txt.of} ${total}</span>
        <button class="link" id="exitExam">${icon("close")} ${txt.exit}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${exam.title[lang]}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n + 1}">
        <div style="width:${(n + 1) / total * 100}%"></div>
      </div>
    </div>
    <h2 class="question" id="question" tabindex="-1">${questionText(q, lang)}</h2>
    ${questionTools(`${exam.id}-${n + 1}`, current.order[n])}
    ${questionPicture(exam, n, lang)}
    <div role="radiogroup" aria-labelledby="question">
      ${current.order[n].map(k => `
      <label class="option">
        <input type="radio" name="answer" value="${k}"${k === current.answers[n] ? " checked" : ""}> <span>${q.o[lang][k]}</span>
      </label>`).join("")}
    </div>
    <p class="open-note" id="openNote"></p>
    <div class="exam-actions">
      <button class="btn ghost" id="backBtn">${txt.back}</button>
      <button class="btn accent" id="nextBtn">${last ? txt.submit : txt.next}</button>
    </div>`;

  // On the last question, tell how many questions still have no answer.
  const showOpen = () => {
    const open = current.answers.filter(a => a === null).length;
    document.getElementById("openNote").textContent = last && open ? txt.open(open) : "";
  };
  showOpen();
  box.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    current.answers[n] = Number(r.value);
    showOpen();
  }));
  const goToQuestion = to => {
    current.at = to;
    renderExams();
    window.scrollTo(0, 0);
    document.getElementById("question").focus({ preventScroll: true });
  };
  document.getElementById("exitExam").addEventListener("click", leaveExam);
  // Back goes to the previous question; on the first question it goes to the list of exams.
  document.getElementById("backBtn").addEventListener("click", () => n ? goToQuestion(n - 1) : leaveExam());
  document.getElementById("nextBtn").addEventListener("click", () => {
    if (!last) return goToQuestion(n + 1);
    noteMistakes();
    current.submitted = true;
    record("exams", exam.id, exam.questions.filter((q, k) => current.answers[k] === q.c).length);
    renderExams();
    window.scrollTo(0, 0);
  });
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
