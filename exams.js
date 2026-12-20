// exams.js
const EXAMS = [];

const Q = (qa, qn, oa, on, c) => ({ q: { ar: qa, nl: qn }, o: { ar: oa, nl: on }, c });

function lq() { return currentLang() === "ar" ? "ar" : "nl"; }

function renderExamList() {
  const lang = lq();
  const box = document.getElementById("v-exams");
  box.innerHTML = `<h1>${lang === "ar" ? "الامتحانات" : "Examens"}</h1>` + EXAMS.map((e, i) => `
      <div class="card">
        <h2>${e.title[lang]}</h2>
        <p>${e.questions.length} ${lang === "ar" ? "سؤال" : "vragen"}</p>
        <button class="btn accent" data-exam="${i}">${lang === "ar" ? "ابدأ" : "Start"}</button>
      </div>`).join("");
  box.querySelectorAll("[data-exam]").forEach(b =>
    b.addEventListener("click", () => startExam(Number(b.dataset.exam))));
}

function startExam(i) {
  const lang = lq();
  const exam = EXAMS[i];
  const box = document.getElementById("v-exams");
  box.innerHTML = `
    <h1>${exam.title[lang]}</h1>
    ${exam.questions.map((q, n) => `
      <div class="card" id="q${n}">
        <p><strong>${n + 1}. ${q.q[lang]}</strong></p>
        ${q.o[lang].map((opt, k) => `
          <label style="display:block;margin:6px 0">
            <input type="radio" name="q${n}" value="${k}"> ${opt}
          </label>`).join("")}
      </div>`).join("")}
    <button class="btn accent" id="submitExam">${lang === "ar" ? "إنهاء وتصحيح" : "Nakijken"}</button>
    <button class="btn ghost" id="backExams">${lang === "ar" ? "رجوع" : "Terug"}</button>
    <div id="result"></div>`;

  document.getElementById("backExams").addEventListener("click", renderExamList);
  document.getElementById("submitExam").addEventListener("click", () => {
    let score = 0;
    exam.questions.forEach((q, n) => {
      const card = document.getElementById("q" + n);
      const chosen = card.querySelector("input:checked");
      const ok = chosen && Number(chosen.value) === q.c;
      if (ok) score++;
      card.classList.remove("correct", "wrong");
      void card.offsetWidth;
      card.classList.add(ok ? "correct" : "wrong");
    });
    const total = exam.questions.length;
    const need = Math.ceil(total * 0.88);
    const pass = score >= need;
    document.getElementById("result").innerHTML = `
      <div class="card"><h2>${score} / ${total}</h2>
      <p>${pass
        ? (lang === "ar" ? "نجحت! 🎉" : "Geslaagd! 🎉")
        : (lang === "ar" ? `لم تنجح. المطلوب ${need} إجابة صحيحة.` : `Niet geslaagd. Je had ${need} goed nodig.`)}</p></div>`;
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  });
}

document.addEventListener("langchange", renderExamList);
