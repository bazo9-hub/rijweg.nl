// tour.js
// Four short tips on the first visit: lessons, exams, account and points. Shown once; "tour" is saved on this device.
// Someone who has been here before (saved data, or the site was already kept for offline use) does not see it.

const TOUR_TEXT = {
  ar: { label: "جولة قصيرة", skip: "تخطي", next: "التالي", back: "السابق", done: "ابدأ", step: (a, b) => `${a} من ${b}`, menu: "تجد كل هذا في القائمة.",
    tips: [["الدروس", "ابدأ من هنا. الدروس تشرح قواعد السير بالهولندية والعربية والإنجليزية والأوكرانية والكردية (السورانية) والفارسية."], ["الامتحانات", "تدرّب على امتحانات فيها أسئلة مثل أسئلة النظري، مع شرح لكل سؤال."],
      ["حسابي", "الحساب اختياري ومجاني. يحفظ تقدمك لتكمل على جهاز آخر."], ["النقاط", "تكسب نقاطاً من الدروس والامتحانات والألعاب. ترى نقاطك ومستواك في صفحة «حسابي»."]] },
  nl: { label: "Korte uitleg", skip: "Overslaan", next: "Volgende", back: "Terug", done: "Beginnen", step: (a, b) => `${a} van ${b}`, menu: "Je vindt dit in het menu.",
    tips: [["Lessen", "Begin hier. De lessen leggen de verkeersregels uit in het Nederlands, Arabisch, Engels, Oekraïens, Koerdisch (Sorani) en Perzisch."], ["Examens", "Oefen met examenvragen. Bij elke vraag krijg je uitleg."],
      ["Account", "Een account is gratis en hoeft niet. Het bewaart je voortgang, zodat je op een ander apparaat verder kunt."], ["Punten", "Je krijgt punten voor lessen, examens en spelletjes. Je punten en niveau staan op de pagina Account."]] }
};
// The part of the menu that belongs to each tip.
const TOUR_AT = ['#tabs [data-view="lessons"]', '#tabs [data-view="exams"]', "#accountBtn", "#accountBtn"];

// Checked at once, before this visit saves anything itself.
const wasHere = (() => {
  try {
    return !!navigator.serviceWorker?.controller || ["tour", "lang", "langHint", "theme", "progress", "game", "account", "mistakes", "streak", ...Object.keys(OWN)].some(key => localStorage.getItem(key) !== null);
  } catch { return true; } // nothing can be saved here, so it would come back at every visit
})();

let tourStep = 0, tourBox = null;

function startTour() {
  if (wasHere || tourBox || document.getElementById("v-home").hidden || document.querySelector("dialog[open]") || !window.HTMLDialogElement) return;
  try { localStorage.setItem("tour", "1"); } catch { return; }
  tourBox = document.createElement("dialog");
  tourBox.id = "tour";
  tourBox.setAttribute("aria-labelledby", "tourTitle");
  tourBox.setAttribute("aria-describedby", "tourText");
  document.body.append(tourBox);
  tourBox.addEventListener("close", () => { tourBox.remove(); window.removeEventListener("resize", placeTour); document.dispatchEvent(new Event("tourend")); }); // also with Escape
  tourBox.addEventListener("click", e => { if (e.target === tourBox) tourBox.close(); }); // next to the tip
  window.addEventListener("resize", placeTour);
  renderTour();
  tourBox.showModal();
  renderTour(true);
}

function renderTour(focus) {
  const txt = TOUR_TEXT[currentLang()], [title, text] = txt.tips[tourStep], last = tourStep === txt.tips.length - 1, target = tourTarget();
  tourBox.innerHTML = `
    <i class="t-ring" aria-hidden="true"></i>
    <div class="t-tip">
      <p class="small"><span>${txt.label}</span> <span>${txt.step(tourStep + 1, txt.tips.length)}</span></p>
      <h2 id="tourTitle" tabindex="-1">${title}</h2>
      <p id="tourText">${text}${target?.id === "menuBtn" ? ` ${txt.menu}` : ""}</p>
      <div class="t-buttons">
        ${last ? "" : `<button class="link" data-tour="skip">${txt.skip}</button>`}
        ${tourStep ? `<button class="btn ghost" data-tour="back">${txt.back}</button>` : ""}
        <button class="btn accent" data-tour="next">${last ? txt.done : txt.next}</button>
      </div>
    </div>`;
  tourBox.querySelectorAll("[data-tour]").forEach(b => b.addEventListener("click", () => {
    if (b.dataset.tour === "skip" || b.dataset.tour === "next" && last) return tourBox.close();
    tourStep += b.dataset.tour === "back" ? -1 : 1;
    renderTour(true);
  }));
  placeTour();
  if (focus) document.getElementById("tourTitle").focus(); // a screen reader reads the new tip
}

// On a phone the pages are in the menu, so the ring goes around the menu button.
const tourTarget = () => [TOUR_AT[tourStep], "#menuBtn"].map(x => document.querySelector(x)).find(el => el?.offsetWidth && getComputedStyle(el).visibility !== "hidden");
function placeTour() {
  const ring = tourBox.querySelector(".t-ring"), tip = tourBox.querySelector(".t-tip"), at = tourTarget()?.getBoundingClientRect();
  ring.hidden = !at;
  if (!at) return;
  Object.assign(ring.style, { left: `${at.left - 5}px`, top: `${at.top - 5}px`, width: `${at.width + 10}px`, height: `${at.height + 10}px` });
  const width = tip.offsetWidth, x = Math.max(12, Math.min(document.documentElement.clientWidth - width - 12, at.left + at.width / 2 - width / 2));
  Object.assign(tip.style, { left: `${x}px`, top: `${at.bottom + 16}px` });
}

if (!wasHere) {
  setTimeout(startTour, 1200);
  window.addEventListener("hashchange", () => setTimeout(startTour, 600)); // first visit through another page
  document.addEventListener("langchange", () => { if (tourBox?.open) renderTour(true); });
}
