
(function initLessons() {
  const container = document.getElementById("v-lessons");
  const lessons = [
    {
      title: { ar: "الأولوية من اليمين", nl: "Voorrang van rechts", en: "Right of way from right", ku: "Pêşînî ji rastê", tr: "Sağdan geçiş önceliği" },
      body: { ar: "في التقاطعات المتساوية بدون إشارات، القادم من اليمين له الأفضلية.", nl: "Op gelijkwaardige kruispunten gaat verkeer van rechts voor.", en: "At equal intersections, traffic from the right has priority.", ku: "Li xaçerêyên wekhev yê ji rastê pêşînî digire.", tr: "Eşdeğer kavşaklarda sağdan gelen önceliklidir." }
    },
    {
      title: { ar: "السرعة داخل المدينة", nl: "Snelheid binnen bebouwde kom", en: "Urban speed limit", ku: "Leza nav bajêr", tr: "Yerleşim içi hız sınırı" },
      body: { ar: "الحد الأقصى الافتراضي داخل المدينة هو 50 كم/س.", nl: "Binnen de bebouwde kom geldt standaard 50 km/u.", en: "Default speed limit inside built-up areas is 50 km/h.", ku: "Di nav bajêr de leza asayî 50 km/saet e.", tr: "Yerleşim içi standart hız sınırı 50 km/s'dir." }
    }
  ];
  let selected = 0;

  function render() {
    container.innerHTML = `
      <h2>${t("navLessons")}</h2>
      <div class="grid">
        ${lessons.map((item, i) => `
          <button class="opt ${i === selected ? "right" : ""}" data-l="${i}">${item.title[currentLang]}</button>
        `).join("")}
      </div>
      <div class="card">
        <h3>${lessons[selected].title[currentLang]}</h3>
        <p>${lessons[selected].body[currentLang]}</p>
      </div>
    `;
    container.querySelectorAll("[data-l]").forEach(btn => {
      btn.addEventListener("click", () => {
        selected = Number(btn.dataset.l);
        render();
      });
    });
  }

  onLangChange(render);
  render();
})();
