// signguide.js
// The sign guide: every sign image of the site with its meaning. The images, meanings and explanations are those of
// the exam about signs (SIGNS in signgame.js), so a sign without a question, and so without a known meaning, is not shown.

const GUIDE_TEXT = {
  ar: { title: "موسوعة العلامات", sub: "كل العلامات في هذا الموقع مع معناها. اضغط على علامة لتراها كبيرة.", search: "ابحث عن علامة", all: "الكل",
    count: "العلامات", none: "لم نجد علامة بهذا الاسم.", clear: "امسح البحث", prev: "العلامة السابقة", next: "العلامة التالية", close: "إغلاق" },
  nl: { title: "Bordenwijzer", sub: "Alle borden van deze site met hun betekenis. Tik op een bord om het groot te zien.", search: "Zoek een bord", all: "Alle",
    count: "Borden", none: "Geen bord gevonden met deze naam.", clear: "Zoekveld leegmaken", prev: "Vorig bord", next: "Volgend bord", close: "Sluiten" }
};
// The types, in the order of the filter buttons. Together they hold every sign once.
const GUIDE_TYPES = [
  { name: { ar: "الأولوية", nl: "Voorrang" }, signs: ["B1", "B2", "B6"] },
  { name: { ar: "التحذير", nl: "Waarschuwing" }, signs: ["J2", "J6", "J9", "J11", "J16", "J17", "J20", "J21", "J27", "J29", "J32"] },
  { name: { ar: "المنع والتحديد", nl: "Verbod en beperking" }, signs: ["A1", "A1-zone", "C1", "C2", "C7", "C11", "C13", "C14", "C16", "C19", "C21", "E1", "E2", "F1", "F7", "F8"] },
  { name: { ar: "الإلزام", nl: "Gebod" }, signs: ["D1", "D5", "G7", "G11"] },
  { name: { ar: "المعلومات", nl: "Informatie" }, signs: ["A4", "C3", "E4", "E6", "G1", "H1", "H2", "L2"] }
];

const guide = { type: null, find: "" }; // the chosen filter (null: all) and the text in the search box
const guideBox = document.getElementById("v-bordenwijzer");

// Searching ignores capitals, accents, Arabic vowel signs and the different forms of alif, ya and ta marbuta.
const plain = text => text.toLowerCase().normalize("NFKD").replace(/\p{M}|ـ/gu, "").replace(/[أإآٱ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
const guideWords = Object.fromEntries(Object.keys(SIGNS).map(id => [id, plain(["nl", "ar"].map(l =>
  `${meaning(id, l)} ${SIGNS[id].q[l]} ${GUIDE_TYPES.find(g => g.signs.includes(id))?.name[l]}`).join(" "))]));

function guideSigns() {
  const words = plain(guide.find).split(/\s+/).filter(Boolean);
  return (guide.type === null ? GUIDE_TYPES : [GUIDE_TYPES[guide.type]]).flatMap(g => g.signs)
    .filter(id => SIGNS[id] && words.every(w => guideWords[id].includes(w)));
}

function renderGuide() {
  const lang = currentLang(), txt = GUIDE_TEXT[lang];
  guideBox.innerHTML = `
    <h1>${txt.title}</h1><p>${txt.sub}</p>
    <div class="s-find">
      <label class="s-search">${icon("search")}<span class="sr-only">${txt.search}</span>
        <input type="search" id="sFind" placeholder="${txt.search}" autocomplete="off" maxlength="40" enterkeyhint="search"></label>
      <div class="s-types" role="group" aria-label="${txt.count}">${[{ name: { [lang]: txt.all } }, ...GUIDE_TYPES].map((g, k) =>
        `<button class="s-type" data-type="${k - 1}" aria-pressed="${(guide.type ?? -1) === k - 1}">${k ? `<img src="images/${["B1", "J2", "C1", "D5", "E4"][k - 1]}.svg" alt="">` : ""}${g.name[lang]}</button>`).join("")}</div>
    </div>
    <p class="small" id="sCount" role="status"></p>
    <ul class="s-grid" id="sGrid"></ul>`;
  const input = document.getElementById("sFind");
  input.value = guide.find;
  input.addEventListener("input", () => { guide.find = input.value; showGuideSigns(); });
  guideBox.querySelectorAll("[data-type]").forEach(b => b.addEventListener("click", () => {
    guide.type = b.dataset.type === "-1" ? null : Number(b.dataset.type);
    guideBox.querySelectorAll("[data-type]").forEach(x => x.setAttribute("aria-pressed", String(x === b)));
    showGuideSigns();
  }));
  showGuideSigns();
}

// Only the list is drawn again while typing, so the search box keeps its place.
function showGuideSigns() {
  const lang = currentLang(), other = lang === "ar" ? "nl" : "ar", txt = GUIDE_TEXT[lang], list = guideSigns();
  document.getElementById("sCount").textContent = `${txt.count}: ${list.length}`;
  document.getElementById("sGrid").innerHTML = list.map(id => `
      <li><button class="card s-sign" data-guide="${id}">
        <img src="images/${id}.svg" alt="" width="84" height="84" loading="lazy">
        <strong>${meaning(id, lang)}</strong><span class="small" lang="${other}" dir="${other === "ar" ? "rtl" : "ltr"}">${meaning(id, other)}</span>
      </button></li>`).join("") || `<li class="s-none"><p>${txt.none}</p><button class="btn ghost" id="sClear">${txt.clear}</button></li>`;
  document.querySelectorAll("[data-guide]").forEach(b => b.addEventListener("click", () => openSign(b.dataset.guide)));
  document.getElementById("sClear")?.addEventListener("click", () => {
    Object.assign(guide, { find: "", type: null });
    renderGuide();
    document.getElementById("sFind").focus();
  });
}

/* ---------- One sign, large ---------- */

const guideWindow = document.getElementById("signWindow");
let guideOpen = null; // the sign in the window

function openSign(id) {
  guideOpen = id;
  const lang = currentLang(), txt = GUIDE_TEXT[lang], list = guideSigns(), at = list.indexOf(id), type = GUIDE_TYPES.find(g => g.signs.includes(id));
  guideWindow.innerHTML = `
    <button class="s-close" id="sClose" aria-label="${txt.close}">${icon("close")}</button>
    <p class="s-kind">${type.name[lang]}</p>
    <div class="s-large"><img src="images/${id}.svg" alt="${looks(id, lang)}"></div>
    ${["nl", "ar"].sort(l => l === lang ? -1 : 1).map((l, k) => `
    <div class="s-text" lang="${l}" dir="${l === "ar" ? "rtl" : "ltr"}"><h2 ${k ? "" : 'id="sName"'}>${meaning(id, l)}</h2><p>${SIGNS[id].e[l]}</p></div>`).join("")}
    ${list.length > 1 ? `<div class="s-steps"><button class="btn ghost" id="sPrev" aria-label="${txt.prev}">${icon("arrow")}</button><span dir="ltr">${at + 1} / ${list.length}</span><button class="btn ghost" id="sNext" aria-label="${txt.next}">${icon("arrow")}</button></div>` : ""}`;
  if (!guideWindow.open) guideWindow.showModal ? guideWindow.showModal() : guideWindow.setAttribute("open", "");
  guideWindow.scrollTop = 0;
  const step = by => { const next = list[(at + by + list.length) % list.length]; openSign(next); document.getElementById(by > 0 ? "sNext" : "sPrev").focus(); };
  document.getElementById("sClose").addEventListener("click", closeSign);
  document.getElementById("sPrev")?.addEventListener("click", () => step(-1));
  document.getElementById("sNext")?.addEventListener("click", () => step(1));
}
function closeSign() {
  if (guideWindow.close) guideWindow.close(); else guideWindow.removeAttribute("open");
  const id = guideOpen;
  guideOpen = null;
  document.querySelector(`[data-guide="${id}"]`)?.focus({ preventScroll: true });
}
guideWindow.addEventListener("cancel", e => { e.preventDefault(); closeSign(); }); // Escape
guideWindow.addEventListener("click", e => { if (e.target === guideWindow) closeSign(); }); // next to the window
guideWindow.addEventListener("keydown", e => {
  if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
  document.getElementById((e.key === "ArrowRight") === (document.documentElement.dir !== "rtl") ? "sNext" : "sPrev")?.click();
});
window.addEventListener("hashchange", () => { if (guideOpen) closeSign(); });
document.addEventListener("langchange", () => { renderGuide(); if (guideOpen) openSign(guideOpen); });
