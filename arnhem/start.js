// start.js
// Loads the driving game in Arnhem when its page opens, and stops it when the page closes. Nothing of the game loads before.
// The best score is only kept on this device ("arnhem" in the browser). It is not part of the progress in progress.js, so it
// does not go to the account and does not give points.
(() => {
  const page = document.getElementById("v-arnhem"), base = new URL("arnhem/", document.baseURI);
  let game = null, open = false;

  async function check() {
    if (open === !page.hidden) return;
    open = !page.hidden;
    if (!open) return game?.unmount();
    if (!document.getElementById("arnhemStyle")) document.head.append(Object.assign(document.createElement("link"), { id: "arnhemStyle", rel: "stylesheet", href: new URL("arnhem.css", base).href }));
    try { game ||= await import(new URL("main.js", base).href); }
    catch { open = false; page.textContent = currentLang() === "ar" ? "تعذّر تحميل اللعبة. تحقق من الإنترنت." : translated("Het spel kon niet laden. Controleer je internet.", currentLang()); return; }
    if (open) game.mount(page);
  }
  new MutationObserver(check).observe(page, { attributes: true, attributeFilter: ["hidden"] });
  check();
})();
