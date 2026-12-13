
(function initExams() {
  const container = document.getElementById("v-exams");
  const bank = [
    {
      name: { ar: "امتحان 1: الأولوية والسرعة", nl: "Examen 1: Voorrang & Snelheid", en: "Exam 1: Priority & Speed", ku: "Ezmûn 1: Pêşînî & Lez", tr: "Sınav 1: Öncelik & Hız" },
      raw: [
        {
          q: { ar: "لمن الأفضلية في تقاطع متساوٍ بدون إشارات؟", nl: "Wie heeft voorrang op een gelijkwaardig kruispunt?", en: "Who has priority at an equal intersection?", ku: "Li xaçerêya wekhev kî pêşînî digire?", tr: "Eşdeğer kavşakta kim önceliklidir?" },
          o: {
            ar: ["القادم من اليمين", "القادم من اليسار", "الأسرع", "الأكبر"],
            nl: ["Verkeer van rechts", "Verkeer van links", "Snelste", "Grootste"],
            en: ["From the right", "From the left", "Fastest", "Largest"],
            ku: ["Ji rastê", "Ji çepê", "Bileztir", "Mezintir"],
            tr: ["Sağdan gelen", "Soldan gelen", "En hızlı", "En büyük"]
          },
          a: 0,
          e: { ar: "القادم من اليمين له الأفضلية.", nl: "Rechts gaat voor.", en: "Right has priority.", ku: "Ji rastê pêşînî heye.", tr: "Sağdan gelen önceliklidir." }
        },
        {
          q: { ar: "ما السرعة القصوى الافتراضية داخل المدينة؟", nl: "Wat is de standaardlimiet binnen de bebouwde kom?", en: "What is the default urban speed limit?", ku: "Leza asayî di nav bajêr de çend e?", tr: "Yerleşim içi standart hız sınırı nedir?" },
          o: {
            ar: ["50 كم/س", "80 كم/س", "100 كم/س", "30 كم/س"],
            nl: ["50 km/u", "80 km/u", "100 km/u", "30 km/u"],
            en: ["50 km/h", "80 km/h", "100 km/h", "30 km/h"],
            ku: ["50 km/saet", "80 km/saet", "100 km/saet", "30 km/saet"],
            tr: ["50 km/s", "80 km/s", "100 km/s", "30 km/s"]
          },
          a: 0,
          e: { ar: "داخل المدينة الحد الافتراضي 50 كم/س.", nl: "Binnen bebouwde kom is het 50 km/u.", en: "Default urban limit is 50 km/h.", ku: "Di nav bajêr de 50 km/saet e.", tr: "Yerleşim içi 50 km/s'dir." }
        }
      ]
    }
  ];

  let examIdx = 0;
  let questions = prepareUniqueQuestions(bank[0].raw);
  let qIdx = 0;
  let picked = Array(questions.length).fill(null);

  function startExam(i) {
    examIdx = i;
    questions = prepareUniqueQuestions(bank[i].raw);
    qIdx = 0;
    picked = Array(questions.length).fill(null);
    render();
  }

  function render() {
    const total = questions.length;
    if (qIdx >= total) {
      const score = picked.reduce((acc, ans, i) => acc + (ans === questions[i].a ? 1 : 0), 0);
      container.innerHTML = `
        <h2>${bank[examIdx].name[currentLang]}</h2>
        <div class="card">
          <h3>${t("score")}: ${score} / ${total}</h3>
          <button class="btn accent" id="exRestart">${t("restart")}</button>
        </div>
      `;
      container.querySelector("#exRestart").addEventListener("click", () => startExam(examIdx));
      return;
    }

    const item = questions[qIdx];
    const ans = picked[qIdx];
    container.innerHTML = `
      <h2>${t("navExams")}</h2>
      <div class="row">
        <strong>${bank[examIdx].name[currentLang]}</strong>
        <span>${qIdx + 1} / ${total}</span>
      </div>
      <div class="card" style="margin-top:10px">
        <h3>${item.q[currentLang]}</h3>
        <div class="opts">
          ${item.o[currentLang].map((opt, idx) => {
            let cls = "opt";
            if (ans !== null) {
              if (idx === item.a) cls += " right";
              else if (idx === ans) cls += " wrong";
            }
            return `<button class="${cls}" data-ans="${idx}" ${ans !== null ? "disabled" : ""}>${opt}</button>`;
          }).join("")}
        </div>
        ${ans !== null ? `<div class="explain"><strong>${ans === item.a ? t("right") : t("wrong")}</strong> — ${item.e[currentLang]}</div>` : ""}
        <div class="row">
          <button class="btn ghost" id="exPrev" ${qIdx === 0 ? "disabled" : ""}>${t("prev")}</button>
          <button class="btn primary" id="exNext">${qIdx === total - 1 ? t("finish") : t("next")}</button>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-ans]").forEach(btn => {
      btn.addEventListener("click", () => {
        picked[qIdx] = Number(btn.dataset.ans);
        render();
      });
    });
    container.querySelector("#exPrev").addEventListener("click", () => { if (qIdx > 0) { qIdx--; render(); } });
    container.querySelector("#exNext").addEventListener("click", () => { qIdx++; render(); });
  }

  onLangChange(render);
  render();
})();
