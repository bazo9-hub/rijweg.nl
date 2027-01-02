// langmenu.js
// The language button in the top bar: the flag of the chosen language, and a menu with all languages of i18n.js.
// The flags are images/flags/<language>.svg. Also the tip under the button, shown once ("langHint" on this device).

const langBox = document.getElementById("langBox"), langBtn = document.getElementById("langBtn");
const langMenu = document.getElementById("langMenu"), langHint = document.getElementById("langHint");
const flagPicture = (id, more = "") => `<img class="flag" src="images/flags/${id}.svg" alt="" width="27" height="18" ${more}>`;

function renderLangMenu() {
  const now = currentLang();
  langBtn.innerHTML = flagPicture(now);
  langBtn.title = `${t("navLang")}: ${LANGUAGES[now].name}`;
  langBtn.setAttribute("aria-label", langBtn.title);
  // "lazy": the flags in the menu only load when it opens
  langMenu.innerHTML = Object.entries(LANGUAGES).filter(([, l]) => l.visible).map(([id, l]) =>
    `<li><button type="button" data-lang="${id}" aria-current="${id === now}">${flagPicture(id, 'loading="lazy"')}<span ${langAttr(id)}>${l.name}</span>${id === now ? icon("check") : ""}</button></li>`).join("");
  renderLangHint();
}

function openLangMenu(open) {
  langMenu.hidden = !open;
  langBtn.setAttribute("aria-expanded", String(open));
  if (open) openMenu(false); // the other menu of the bar
}

langBtn.addEventListener("click", () => openLangMenu(langMenu.hidden));
langMenu.addEventListener("click", e => {
  const lang = e.target.closest("[data-lang]")?.dataset.lang;
  if (!lang) return;
  setLanguage(lang);
  try { localStorage.setItem("lang", lang); } catch {}
  openLangMenu(false);
  langBtn.focus();
});
document.addEventListener("click", e => { if (!langBox.contains(e.target)) openLangMenu(false); });
langBox.addEventListener("focusout", e => { if (e.relatedTarget && !langBox.contains(e.relatedTarget)) openLangMenu(false); });
langBox.addEventListener("keydown", e => {
  if (langMenu.hidden) return;
  if (e.key === "Escape") { openLangMenu(false); langBtn.focus(); }
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  e.preventDefault();
  const rows = [...langMenu.querySelectorAll("button")], at = rows.indexOf(document.activeElement);
  rows[at < 0 ? (e.key === "ArrowDown" ? 0 : rows.length - 1) : (at + (e.key === "ArrowDown" ? 1 : -1) + rows.length) % rows.length].focus();
});

/* ---------- The tip: this site has six languages ---------- */

function renderLangHint() {
  langHint.innerHTML = langHint.hidden ? "" : `<p>${t("langHint")}</p><button type="button" id="langHintClose" aria-label="${APP_TEXT[currentLang()].close}">${icon("close")}</button>`;
}

// Only on the home page, and never together with the tips of tour.js or another message.
function showLangHint() {
  if (!langHint.hidden || document.getElementById("v-home").hidden || document.querySelector("dialog[open]") || tabs.classList.contains("open") || !langMenu.hidden || !siteNote.hidden) return;
  // Saved at once, so it can never come a second time. If nothing can be saved it would come at every visit: then it stays away.
  try {
    if (localStorage.getItem("langHint") !== null) return;
    localStorage.setItem("langHint", "1");
  } catch { return; }
  langHint.hidden = false;
  langHint.classList.toggle("away", scrollY > 80);
  renderLangHint();
}
function hideLangHint() {
  if (langHint.hidden) return;
  langHint.hidden = true;
  renderLangHint();
}
// A tap anywhere, Escape, another page or another language closes it. Further down the page it would lie over the text.
document.addEventListener("click", hideLangHint);
document.addEventListener("keydown", e => { if (e.key === "Escape") hideLangHint(); });
window.addEventListener("hashchange", hideLangHint);
window.addEventListener("scroll", () => langHint.classList.toggle("away", scrollY > 80), { passive: true });

document.addEventListener("langchange", () => { hideLangHint(); renderLangMenu(); });
document.addEventListener("tourend", () => setTimeout(showLangHint, 400)); // a new visitor: after the tips of tour.js
if (wasHere) {
  setTimeout(showLangHint, 1200);
  window.addEventListener("hashchange", () => setTimeout(showLangHint, 600));
}
