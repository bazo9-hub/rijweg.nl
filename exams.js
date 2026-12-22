// exams.js
const EXAMS = [];

// qa/qn: question, oa/on: options, c: index of the correct option, ea/en: explanation (Arabic/Dutch),
// img: optional sign image. Only use it when the sign itself is the question, never when it gives away the answer.
// With an image, a short standard question is shown and qa/qn (a description of the sign) becomes the alt text.
const Q = (qa, qn, oa, on, c, ea, en, img) => ({ q: { ar: qa, nl: qn }, o: { ar: oa, nl: on }, c, e: { ar: ea, nl: en }, img });

const EXAM_TEXT = {
  ar: {
    title: "الامتحانات", questions: "سؤال", start: "ابدأ", submit: "إنهاء وتصحيح", retry: "إعادة الامتحان", back: "رجوع",
    signQuestion: "ماذا تعني هذه العلامة؟", photo: "الصورة",
    pass: "نجحت! 🎉", fail: need => `لم تنجح. المطلوب ${need} إجابة صحيحة.`,
    review: "راجع شرح الأسئلة الخاطئة بالأسفل.",
    yourAnswer: "إجابتك", none: "لم تُجب", rightAnswer: "الإجابة الصحيحة", why: "الشرح"
  },
  nl: {
    title: "Examens", questions: "vragen", start: "Start", submit: "Nakijken", retry: "Opnieuw proberen", back: "Terug",
    signQuestion: "Wat betekent dit bord?", photo: "Foto",
    pass: "Geslaagd! 🎉", fail: need => `Niet geslaagd. Je had ${need} goed nodig.`,
    review: "Bekijk hieronder de uitleg bij je foute antwoorden.",
    yourAnswer: "Jouw antwoord", none: "Niet beantwoord", rightAnswer: "Goede antwoord", why: "Uitleg"
  }
};

// The exam being taken, or null when the list is shown. Kept so switching language does not lose answers.
let current = null;

function renderExams() {
  if (current) renderExam();
  else renderExamList();
}

function renderExamList() {
  current = null;
  const lang = currentLang();
  const txt = EXAM_TEXT[lang];
  const box = document.getElementById("v-exams");
  box.innerHTML = `<h1>${txt.title}</h1>` + EXAMS.map((e, i) => `
      <div class="card">
        <h2>${e.title[lang]}</h2>
        <p>${e.questions.length} ${txt.questions}</p>
        <button class="btn accent" data-exam="${i}">${txt.start}</button>
      </div>`).join("");
  box.querySelectorAll("[data-exam]").forEach(b =>
    b.addEventListener("click", () => startExam(Number(b.dataset.exam))));
}

function startExam(i) {
  current = { index: i, answers: EXAMS[i].questions.map(() => null), submitted: false };
  renderExam();
  window.scrollTo(0, 0);
}

// Photo of the situation with a credit line. The photos and their questions are listed in exam-photos.js.
function renderPhoto(name, lang) {
  if (!name) return "";
  const [id, author, ar, nl, licence] = PHOTOS[name];
  const page = licence ? `https://commons.wikimedia.org/?curid=${id}` : `https://www.pexels.com/photo/${id}/`;
  // "CC BY-SA 4.0" -> creativecommons.org/licenses/by-sa/4.0/
  const [, type, version] = (licence || "").split(" ");
  const licenceUrl = "https://creativecommons.org/" + (type ? `licenses/${type.toLowerCase()}/${version}/` : "publicdomain/zero/1.0/");
  const licenceLink = licence ? ` · <a href="${licenceUrl}" target="_blank" rel="noopener"><bdi>${licence}</bdi></a>` : "";
  return `
        <figure class="photo">
          <img src="images/photos/${name}.jpg" alt="${lang === "ar" ? ar : nl}" loading="lazy">
          <figcaption>${EXAM_TEXT[lang].photo}: <a href="${page}" target="_blank" rel="noopener"><bdi>${author}</bdi> / ${licence ? "Wikimedia Commons" : "Pexels"}</a>${licenceLink}</figcaption>
        </figure>`;
}

function renderQuestion(q, n, lang) {
  const txt = EXAM_TEXT[lang];
  const chosen = current.answers[n];
  const done = current.submitted;
  const ok = chosen === q.c;
  const optionClass = k => {
    if (!done) return "option";
    if (k === q.c) return "option right";
    return k === chosen ? "option chosen-wrong" : "option";
  };
  return `
      <div class="card ${done ? (ok ? "correct" : "wrong") : ""}" id="q${n}">
        <p><strong>${n + 1}. ${q.img ? txt.signQuestion : q.q[lang]}</strong></p>
        ${q.img ? `<img class="sign" src="images/${q.img}" alt="${q.q[lang]}">` : ""}
        ${renderPhoto(EXAM_PHOTOS[EXAMS[current.index].id]?.[n + 1], lang)}
        ${q.o[lang].map((opt, k) => `
          <label class="${optionClass(k)}">
            <input type="radio" name="q${n}" value="${k}"${k === chosen ? " checked" : ""}${done ? " disabled" : ""}> ${opt}
          </label>`).join("")}
        ${done && !ok ? `
        <div class="explain">
          <p>❌ ${txt.yourAnswer}: ${chosen === null ? txt.none : q.o[lang][chosen]}</p>
          <p>✅ ${txt.rightAnswer}: <strong>${q.o[lang][q.c]}</strong></p>
          <p>💡 ${txt.why}: ${q.e[lang]}</p>
        </div>` : ""}
      </div>`;
}

function renderResult(exam, txt) {
  const total = exam.questions.length;
  const score = exam.questions.filter((q, n) => current.answers[n] === q.c).length;
  const need = Math.ceil(total * 0.88);
  return `
      <div class="card" id="result"><h2><span dir="ltr">${score} / ${total}</span></h2>
      <p>${score >= need ? txt.pass : txt.fail(need)}</p>
      ${score < total ? `<p>${txt.review}</p>` : ""}</div>`;
}

function renderExam() {
  const lang = currentLang();
  const txt = EXAM_TEXT[lang];
  const exam = EXAMS[current.index];
  const box = document.getElementById("v-exams");
  box.innerHTML = `
    <h1>${exam.title[lang]}</h1>
    ${current.submitted ? renderResult(exam, txt) : ""}
    ${exam.questions.map((q, n) => renderQuestion(q, n, lang)).join("")}
    <button class="btn accent" id="submitExam">${current.submitted ? txt.retry : txt.submit}</button>
    <button class="btn ghost" id="backExams">${txt.back}</button>`;

  box.querySelectorAll("input[type=radio]").forEach(r =>
    r.addEventListener("change", () => { current.answers[Number(r.name.slice(1))] = Number(r.value); }));
  document.getElementById("backExams").addEventListener("click", () => {
    renderExamList();
    window.scrollTo(0, 0);
  });
  document.getElementById("submitExam").addEventListener("click", () => {
    if (current.submitted) {
      startExam(current.index);
      return;
    }
    current.submitted = true;
    renderExam();
    window.scrollTo(0, 0);
  });
}

document.addEventListener("langchange", renderExams);
