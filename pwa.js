// pwa.js
// The site as an app: starts sw.js, tells it which files to save, and shows three small messages:
// no internet, a new version, and how to put the site on the home screen.

const APP_TEXT = {
  ar: {
    offline: "أنت بدون إنترنت. الدروس والامتحانات تعمل، لكن الحساب ولوحة المتصدرين يحتاجان إلى الإنترنت.", update: "توجد نسخة جديدة من الموقع.", reload: "تحديث", close: "إغلاق",
    title: "ضع RijWegTheorie.nl على شاشتك الرئيسية", text: "افتحه مثل أي تطبيق، وتعلّم حتى بدون إنترنت.", install: "إضافة إلى الشاشة الرئيسية",
    ios: share => `اضغط على زر المشاركة ${share} في المتصفح، ثم اختر «إضافة إلى الشاشة الرئيسية».`
  },
  nl: {
    offline: "Je bent offline. Lessen en examens werken gewoon, maar je account en de ranglijst hebben internet nodig.", update: "Er is een nieuwe versie van de site.", reload: "Vernieuwen", close: "Sluiten",
    title: "Zet RijWegTheorie.nl op je beginscherm", text: "Open de site als een app en leer ook zonder internet.", install: "Zet op beginscherm",
    ios: share => `Tik in je browser op Deel ${share} en kies ‘Zet op beginscherm’.`
  }
};

/* ---------- Saving the site for use without internet ---------- */

// Everything the site is made of. The photos and signs come from the lists of the site itself.
const siteFiles = () => [
  ...[...document.scripts].map(s => s.getAttribute("src")), ...[...document.querySelectorAll('link[rel~="stylesheet"], link[rel="preload"], link[rel="manifest"], link[rel~="icon"], link[rel="apple-touch-icon"]')].map(l => l.getAttribute("href")),
  ...[...Object.keys(SIGNS), ...Object.keys(MORE_SIGNS)].map(id => `images/${id}.svg`), ...Object.keys(PHOTOS).map(name => `images/photos/${name}.jpg`),
  "images/icon-192.png", "images/icon-512.png", "images/icon-maskable.png", ...Object.keys(LANGUAGES).map(id => `images/flags/${id}.svg`), "fonts/readex-arabic.woff2", ...CAR_FILES,
  { uk: "fonts/noto-cyrillic.woff2", ckb: "fonts/noto-arabic.woff2", fa: "fonts/noto-arabic.woff2" }[currentLang()] // the texts of the language are in document.scripts
].filter((file, k, all) => file && all.indexOf(file) === k);
const pageVersion = Date.parse(document.lastModified); // the time of the deploy, in seconds

async function startWorker() {
  try {
    // "none": the browser never keeps an old sw.js.
    await navigator.serviceWorker.register("sw.js", { updateViaCache: "none" });
    const { active } = await navigator.serviceWorker.ready;
    active.postMessage({ type: "save", version: pageVersion, files: siteFiles() });
  } catch {} // the site also works without it
}
const canWork = "serviceWorker" in navigator && isSecureContext && location.protocol.startsWith("http");
if (canWork) {
  if (document.readyState === "complete") startWorker();
  else window.addEventListener("load", startWorker);
  // Another language has its own file: save that one too.
  document.addEventListener("langchange", () => { if (document.readyState === "complete") startWorker(); });
}

/* ---------- Messages under the top bar ---------- */

const siteNote = document.getElementById("siteNote");
let siteNoteShown = ""; // "offline", "update" or ""

function showSiteNote(name) {
  siteNoteShown = name;
  const txt = APP_TEXT[currentLang()];
  siteNote.hidden = !name;
  siteNote.innerHTML = name ? `<div class="wrap"><p>${txt[name]}</p>${name === "update" ? `<button class="p-reload" id="pReload">${txt.reload}</button>` : ""}<button class="p-close" id="pClose" aria-label="${txt.close}">${icon("close")}</button></div>` : "";
  document.getElementById("pReload")?.addEventListener("click", () => location.reload());
  document.getElementById("pClose")?.addEventListener("click", () => showSiteNote(""));
}
window.addEventListener("offline", () => showSiteNote("offline"));
window.addEventListener("online", () => {
  if (siteNoteShown === "offline") showSiteNote("");
  if (account && authState === "failed") startAuth();
});
if (!navigator.onLine) showSiteNote("offline");

// A page or app that stays open for days does not load again by itself: look for a new version when it is used again.
let lastLook = Date.now();
async function lookForUpdate() {
  if (!canWork || document.hidden || !navigator.onLine || Date.now() - lastLook < 6e5) return;
  lastLook = Date.now();
  try {
    const time = Date.parse((await fetch("./", { method: "HEAD", cache: "no-store" })).headers.get("Last-Modified"));
    if (time > pageVersion && (time - pageVersion) % 36e5) showSiteNote("update");
  } catch {}
}
document.addEventListener("visibilitychange", lookForUpdate);

/* ---------- "Add to home screen" on the home page ---------- */

const installBox = document.getElementById("installHint");
let installEvent = null; // Chrome, Edge and Samsung Internet: the browser can install the site
const onIos = /iphone|ipad|ipod/i.test(navigator.userAgent) || navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
const isApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

function renderInstall() {
  const txt = APP_TEXT[currentLang()], show = !isApp() && !readStore("installClosed") && (installEvent || onIos);
  installBox.hidden = !show;
  installBox.innerHTML = show ? `<div class="p-install">
      <img src="images/icon-192.png" alt="" width="56" height="56">
      <div><strong>${txt.title}</strong><p>${installEvent ? txt.text : txt.ios(icon("share"))}</p></div>
      ${installEvent ? `<button class="btn accent" id="pInstall">${txt.install}</button>` : ""}
      <button class="p-close" id="pHide" aria-label="${txt.close}">${icon("close")}</button>
    </div>` : "";
  document.getElementById("pHide")?.addEventListener("click", () => { writeStore("installClosed", 1); renderInstall(); });
  document.getElementById("pInstall")?.addEventListener("click", async () => {
    const event = installEvent;
    installEvent = null; // can be used once
    try { await event.prompt(); } catch {}
    renderInstall();
  });
}
window.addEventListener("beforeinstallprompt", e => {
  e.preventDefault(); // our own button instead of the bar of the browser
  installEvent = e;
  renderInstall();
});
window.addEventListener("appinstalled", () => { installEvent = null; renderInstall(); });
document.addEventListener("langchange", () => { renderInstall(); showSiteNote(siteNoteShown); });
