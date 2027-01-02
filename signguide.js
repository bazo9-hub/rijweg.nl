// signguide.js
// The sign guide: every sign image of the site with its meaning. The signs with a question in the exam about signs have
// the meaning and explanation of that question (SIGNS in signgame.js). The others come from signs-more.js.

const GUIDE_TEXT = {
  ar: { title: "موسوعة العلامات", sub: "كل العلامات في هذا الموقع مع معناها. اضغط على علامة لتراها كبيرة.", search: "ابحث عن علامة", all: "الكل",
    count: "العلامات", none: "لم نجد علامة بهذا الاسم.", clear: "امسح البحث", prev: "العلامة السابقة", next: "العلامة التالية", close: "إغلاق" },
  nl: { title: "Bordenwijzer", sub: "Alle borden van deze site met hun betekenis. Tik op een bord om het groot te zien.", search: "Zoek een bord", all: "Alle",
    count: "Borden", none: "Geen bord gevonden met deze naam.", clear: "Zoekveld leegmaken", prev: "Vorig bord", next: "Volgend bord", close: "Sluiten" }
};
const guideName = (id, lang) => SIGNS[id] ? meaning(id, lang) : lang === "ar" ? MORE_SIGNS[id][1] : translated(MORE_SIGNS[id][0], lang);
const guideInfo = (id, lang) => SIGNS[id] ? SIGNS[id].e[lang] : lang === "ar" ? MORE_SIGNS[id][3] : translated(MORE_SIGNS[id][2], lang);
const guideLooks = (id, lang) => SIGNS[id] ? looks(id, lang) : guideName(id, lang);
// The places where a long Dutch word may be split in a narrow card (soft hyphens).
const breakable = name => name.replace(/(voorrangs|gehandicapten|tegen|motor|snel)(?=[a-z]{7})/gi, "$1&shy;");
// All signs of one letter, in the order of their numbers.
const signRange = letter => [...Object.keys(SIGNS), ...Object.keys(MORE_SIGNS)].filter(id => id[0] === letter).sort((a, b) => parseInt(a.slice(1), 10) - parseInt(b.slice(1), 10) || (a < b ? -1 : 1));
// The types, in the order of the filter buttons. Together they hold every sign once.
const GUIDE_TYPES = [
  { name: { ar: "الأولوية", nl: "Voorrang" }, signs: ["B1", "B2", "B3", "B4", "B5", "B6", "B7"] },
  { name: { ar: "التحذير", nl: "Waarschuwing" }, signs: signRange("J") },
  { name: { ar: "المنع والتحديد", nl: "Verbod en beperking" }, signs: ["A1", "A1-zone", "A2", "A3", "C1", "C2", "C6", "C7", "C7a", "C7b", "C8", "C9", "C10", "C11", "C12", "C13", "C14", "C15", "C16", "C17", "C18", "C19", "C20", "C21", "C22", "C23-02",
    "E1", "E2", "E3", "F1", "F2", "F3", "F4", "F5", "F7", "F8", "F9", "F10"] },
  { name: { ar: "الإلزام", nl: "Gebod" }, signs: ["D1", "D2", "D4", "D5", "D6", "D7", "F11", "F13", "F14", "F15", "F16", "F17", "F19", "F21", "G7", "G8", "G9", "G10", "G11", "G12", "G12a"] },
  { name: { ar: "المعلومات", nl: "Informatie" }, signs: ["A4", "A5", "C3", "C4", "C5", "C23-01", "C23-03", "D3", "E4", "E5", "E6", "E7", "E8", "E9", "E10", "E11", "E12", "E13", "F6", "G1", "G2", "G3", "G4", "G5", "G6", "G13", "G14", "H1", "H2", ...signRange("L")] }
];

const guide = { type: null, find: "" }; // the chosen filter (null: all) and the text in the search box
const guideBox = document.getElementById("v-bordenwijzer");

// Searching ignores capitals, accents, Arabic vowel signs, the different forms of alif, ya, kaf and ta marbuta, and the half space of Persian.
const plain = text => text.toLowerCase().normalize("NFKD").replace(/\p{M}|ـ/gu, "").replace(/[أإآٱ]/g, "ا").replace(/[ىی]/g, "ي").replace(/ک/g, "ك").replace(/\u200c/g, "").replace(/ة/g, "ه").trim();
const wordsOfSigns = langs => Object.fromEntries([...Object.keys(SIGNS), ...Object.keys(MORE_SIGNS)].map(id => [id, plain(id + langs.map(l =>
  ` ${guideName(id, l)} ${SIGNS[id] ? SIGNS[id].q[l] : guideInfo(id, l)} ${GUIDE_TYPES.find(g => g.signs.includes(id))?.name[l]}`).join(" "))]));
const guideIndex = {}; // language: the words of every sign in Dutch, Arabic and that language

function guideSigns() {
  const guideWords = guideIndex[currentLang()] ||= wordsOfSigns([...new Set(["nl", "ar", currentLang()])]);
  const words = plain(guide.find).split(/\s+/).filter(Boolean);
  return (guide.type === null ? GUIDE_TYPES : [GUIDE_TYPES[guide.type]]).flatMap(g => g.signs)
    .filter(id => guideWords[id] && words.every(w => guideWords[id].includes(w)));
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
  const lang = currentLang(), other = lang === "nl" ? "ar" : "nl", txt = GUIDE_TEXT[lang], list = guideSigns();
  document.getElementById("sCount").textContent = `${txt.count}: ${list.length}`;
  document.getElementById("sGrid").innerHTML = list.map(id => `
      <li><button class="card s-sign" data-guide="${id}">
        <img src="images/${id}.svg" alt="" width="84" height="84" loading="lazy">
        <strong>${breakable(guideName(id, lang))}</strong><span class="small" ${langAttr(other)}>${breakable(guideName(id, other))}</span>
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
    <div class="s-large"><img src="images/${id}.svg" alt="${guideLooks(id, lang)}"></div>
    ${[lang, lang === "nl" ? "ar" : "nl"].map((l, k) => `
    <div class="s-text" ${langAttr(l)}><h2 ${k ? "" : 'id="sName"'}>${guideName(id, l)}</h2><p>${guideInfo(id, l)}</p></div>`).join("")}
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
