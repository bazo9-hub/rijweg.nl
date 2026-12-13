
/* words.js */
(function initWords() {
  const container = document.getElementById("v-words");
  const list = [
    ["voorrang", { ar: "الأفضلية", nl: "Voorrang", en: "Right of way", ku: "Pêşînî", tr: "Geçiş önceliği" }],
    ["rotonde", { ar: "الدوار", nl: "Rotonde", en: "Roundabout", ku: "Çerxerê", tr: "Döner kavşak" }],
    ["zebrapad", { ar: "ممر المشاة", nl: "Zebrapad", en: "Zebra crossing", ku: "Derbasgeha peyayan", tr: "Yaya geçidi" }],
    ["maximumsnelheid", { ar: "السرعة القصوى", nl: "Maximumsnelheid", en: "Speed limit", ku: "Leza herî zêde", tr: "Azami hız" }]
  ];
  let query = "";

  function render() {
    const filtered = list.filter(([nl, tr]) =>
      !query || nl.toLowerCase().includes(query) || tr[currentLang].toLowerCase().includes(query)
    );
    container.innerHTML = `
      <h2>${t("navWords")}</h2>
      <input id="wSearch" type="search" value="${query}" placeholder="NL / ${currentLang.toUpperCase()}" style="padding:8px 12px;border-radius:8px;border:1px solid var(--line);width:100%;max-width:360px" />
      <div class="grid">
        ${filtered.map(([nl, tr]) => `
          <div class="card"><strong>${nl}</strong><div>${tr[currentLang]}</div></div>
        `).join("")}
      </div>
    `;
    const inp = container.querySelector("#wSearch");
    inp.addEventListener("input", e => {
      query = e.target.value.trim().toLowerCase();
      render();
    });
  }

  onLangChange(render);
  render();
})();

/* contact.js */
(function initContact() {
  const container = document.getElementById("v-contact");
  let sent = false;

  function render() {
    container.innerHTML = `
      <h2>${t("navContact")}</h2>
      <form id="cForm" class="card">
        <div style="margin-bottom:10px"><input type="text" required placeholder="${t("navContact")}" style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--line)" /></div>
        <div style="margin-bottom:10px"><textarea rows="3" required style="width:100%;padding:8px;border-radius:8px;border:1px solid var(--line)"></textarea></div>
        <button class="btn primary" type="submit">OK</button>
        ${sent ? `<p style="color:var(--good);font-weight:700;margin-top:8px">✓</p>` : ""}
      </form>
    `;
    container.querySelector("#cForm").addEventListener("submit", e => {
      e.preventDefault();
      sent = true;
      render();
      e.target.reset();
    });
  }

  onLangChange(render);
  render();
})();
