
(function initImportant() {
  const container = document.getElementById("v-important");
  const rawImp = [
    {
      q: { ar: "ماذا تفعل عند إشارة STOP؟", nl: "Wat doe je bij een STOP-bord?", en: "What do you do at a STOP sign?", ku: "Li ber STOP çi dikî?", tr: "STOP levhasında ne yaparsınız?" },
      o: {
        ar: ["تتوقف توقفاً كاملاً دائماً", "تخفف السرعة فقط", "تتوقف ليلاً فقط", "تطلق المنبه"],
        nl: ["Altijd volledig stoppen", "Alleen vaart minderen", "Alleen 's nachts stoppen", "Claxonneren"],
        en: ["Always come to a full stop", "Only slow down", "Stop only at night", "Honk"],
        ku: ["Her dem bi tevahî rawestî", "Tenê hêdî bibe", "Tenê bi şev", "Korna lêxe"],
        tr: ["Her zaman tam durursunuz", "Sadece yavaşlarsınız", "Sadece gece durursunuz", "Korna çalarsınız"]
      },
      a: 0,
      e: { ar: "التوقف التام إلزامي عند STOP.", nl: "Volledig stoppen is verplicht.", en: "A full stop is mandatory.", ku: "Rawestana tevahî pêwîst e.", tr: "Tam duruş zorunludur." }
    }
  ];

  let unlocked = false;
  let seconds = 30;
  let interval = null;
  let qs = prepareUniqueQuestions(rawImp);
  let idx = 0;
  let picked = Array(qs.length).fill(null);

  function startCountdown() {
    if (interval) clearInterval(interval);
    seconds = 30;
    render();
    interval = setInterval(() => {
      seconds--;
      if (seconds <= 0) {
        seconds = 0;
        clearInterval(interval);
        interval = null;
        unlocked = true;
        qs = prepareUniqueQuestions(rawImp);
        idx = 0;
        picked = Array(qs.length).fill(null);
      }
      render();
    }, 1000);
  }

  function render() {
    if (!unlocked) {
      container.innerHTML = `
        <h2>${t("navImportant")}</h2>
        <div class="card">
          <p><strong>${seconds}s</strong></p>
          <button class="btn accent" id="startAdBtn" ${interval ? "disabled" : ""}>30s</button>
        </div>
      `;
      const btn = container.querySelector("#startAdBtn");
      if (btn && !interval) btn.addEventListener("click", startCountdown);
      return;
    }

    if (idx >= qs.length) {
      const score = picked.reduce((sum, ans, i) => sum + (ans === qs[i].a ? 1 : 0), 0);
      container.innerHTML = `
        <h2>${t("navImportant")}</h2>
        <div class="card">
          <h3>${t("score")}: ${score} / ${qs.length}</h3>
          <button class="btn accent" id="impAgain">${t("restart")}</button>
        </div>
      `;
      container.querySelector("#impAgain").addEventListener("click", () => {
        unlocked = false;
        render();
      });
      return;
    }

    const item = qs[idx];
    const ans = picked[idx];
    container.innerHTML = `
      <h2>${t("navImportant")} (${idx + 1} / ${qs.length})</h2>
      <div class="card">
        <h3>${item.q[currentLang]}</h3>
        <div class="opts">
          ${item.o[currentLang].map((opt, i) => {
            let cls = "opt";
            if (ans !== null) {
              if (i === item.a) cls += " right";
              else if (i === ans) cls += " wrong";
            }
            return `<button class="${cls}" data-io="${i}" ${ans !== null ? "disabled" : ""}>${opt}</button>`;
          }).join("")}
        </div>
        ${ans !== null ? `<div class="explain">${item.e[currentLang]}</div>` : ""}
        <div class="row">
          <button class="btn ghost" id="impPrev" ${idx === 0 ? "disabled" : ""}>${t("prev")}</button>
          <button class="btn primary" id="impNext">${idx === qs.length - 1 ? t("finish") : t("next")}</button>
        </div>
      </div>
    `;
    container.querySelectorAll("[data-io]").forEach(btn => {
      btn.addEventListener("click", () => { picked[idx] = Number(btn.dataset.io); render(); });
    });
    container.querySelector("#impPrev").addEventListener("click", () => { if (idx > 0) { idx--; render(); } });
    container.querySelector("#impNext").addEventListener("click", () => { idx++; render(); });
  }

  onLangChange(render);
  render();
})();
