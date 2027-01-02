// switch.js: functions in the page for the test of switching languages (run.ps1).
window.languageTest = {
  // Chooses a language in the menu, like a visitor, and waits until the page has it.
  async choose(lang) {
    const button = document.getElementById("langBtn"), menu = document.getElementById("langMenu");
    if (menu.hidden) button.click();
    menu.querySelector(`[data-lang="${lang}"]`).click();
    for (let k = 0; k < 300 && !(document.documentElement.lang === lang && currentLang() === lang); k++) await new Promise(done => setTimeout(done, 50));
    await document.fonts.ready;
  },
  wait: ms => new Promise(done => setTimeout(done, ms)),

  // The language, direction and menu, and that the choice is saved.
  state(lang) {
    const found = [], { documentElement: page } = document, want = ["ar", "ckb", "fa"].includes(lang) ? "rtl" : "ltr", button = document.getElementById("langBtn"), menu = document.getElementById("langMenu");
    if (page.lang !== lang) found.push(`lang is ${page.lang}`);
    if (page.dir !== want || getComputedStyle(document.body).direction !== want) found.push(`direction is ${page.dir}`);
    if (button.querySelectorAll("img").length !== 1 || button.innerText.trim() || !button.querySelector("img").src.endsWith(`images/flags/${lang}.svg`)) found.push("the button does not show only the flag");
    if (!button.getAttribute("aria-label").endsWith(": " + LANGUAGES[lang].name)) found.push(`the button is called ${button.getAttribute("aria-label")}`);
    if (!menu.hidden || button.getAttribute("aria-expanded") !== "false") found.push("the menu stays open");
    if (localStorage.getItem("lang") !== lang) found.push("the choice is not saved");
    if ([...menu.querySelectorAll("button")].map(b => b.dataset.lang + b.innerText.trim()).join() !== Object.entries(LANGUAGES).map(([id, l]) => id + l.name).join()) found.push("not six languages in the menu");
    if ([...menu.querySelectorAll("[aria-current=true]")].map(b => b.dataset.lang).join() !== lang) found.push("another language is marked in the menu");
    const box = button.getBoundingClientRect();
    if (!box.width || box.left < 0 || box.right > innerWidth) found.push("the button is not on the screen");
    return found;
  },

  // Looks at everything that is on the page now: no Dutch or Arabic text left, nothing broken, nothing wider than the screen.
  look(lang, place) {
    const found = [], own = LANG_TEXTS[lang]?.texts, walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) found.push(`${place}: wider than the screen (${document.documentElement.scrollWidth})`);
    const check = (text, where) => {
      text = text.replace(/\u00ad/g, "").trim();
      if (/\bundefined\b|\[object|\bNaN\b/.test(text)) found.push(`${place}: "${text.slice(0, 80)}"`);
      // Short words can be the same in two languages: "van" is also an English word.
      if (text.length > 3 && own?.[text] && own[text] !== text) found.push(`${place}: still Dutch${where}: ${text.slice(0, 80)}`);
      // Persian has other letters for k and y than Arabic, and no ة.
      if (own && lang !== "ckb" && (lang === "fa" ? /[يكةى]/ : /[\u0600-\u06ff]/).test(text)) found.push(`${place}: Arabic${where}: ${text.slice(0, 80)}`);
    };
    while (walk.nextNode()) {
      const el = walk.currentNode.parentElement;
      if (el.closest("script, style, #langMenu, #langBtn, [lang='nl']:not(html), section[hidden], [data-own], .x-lang, dialog:not([open]), #badgePop, #toast") || el.closest("#v-words td:first-of-type")) continue;
      check(walk.currentNode.data, "");
    }
    document.querySelectorAll("[aria-label], [title], [placeholder], img[alt]").forEach(el => {
      if (el.closest("#langMenu, #langBtn, [lang='nl']:not(html), section[hidden], dialog:not([open]), #badgePop, #toast")) return;
      for (const name of ["aria-label", "title", "placeholder", "alt"]) if (el.getAttribute(name)) check(el.getAttribute(name), ` (${name})`);
    });
    return [...new Set(found)];
  },

  // The top bar: everything on the screen and in one row, nothing over anything else, big enough to tap, no boxes, and the menu with six flags.
  async header(lang, place) {
    document.getAnimations().forEach(a => { if (a instanceof CSSTransition) a.finish(); }); // the colour of a button fades
    const found = [], shown = e => e.getBoundingClientRect().width > 0, seen = e => { const b = e.getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth && b.bottom <= innerHeight; };
    const tools = [...document.querySelectorAll(".nav-tools > button, #langBtn, #helloBtn")].filter(shown), all = [document.getElementById("logoBtn"), ...document.querySelectorAll("#tabs button")].filter(shown).concat(tools);
    const name = e => `${place}, ${lang}: ${e.id || e.innerText}`, hit = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > .5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > .5;
    all.forEach((e, k) => {
      const box = e.getBoundingClientRect();
      if (!seen(e)) found.push(`${name(e)} is not on the screen`);
      if (e.scrollWidth > e.clientWidth + 1) found.push(`${name(e)}: the text does not fit`);
      all.slice(k + 1).forEach(o => { if (!o.contains(e) && !e.contains(o) && hit(box, o.getBoundingClientRect())) found.push(`${name(e)} lies over ${o.id || o.innerText}`); });
    });
    tools.forEach(e => {
      const box = e.getBoundingClientRect();
      if (box.height < 44 || box.width < 40) found.push(`${name(e)} is too small`);
      if (getComputedStyle(e).backgroundColor !== "rgba(0, 0, 0, 0)") found.push(`${name(e)} has a coloured box`);
      if (!e.getAttribute("aria-label") && e.id !== "helloBtn") found.push(`${name(e)} has no name`);
    });
    if (document.getElementById("logoBtn").innerText.trim() !== "RijWegTheorie.nl") found.push(`${place}: another name in the logo`);
    if (innerWidth <= 1240 && !shown(document.getElementById("homeBtn"))) found.push(`${place}: no home button`);
    const button = document.getElementById("langBtn"), menu = document.getElementById("langMenu");
    button.click();
    await this.wait(60);
    if (!shown(menu) || !seen(menu) || button.getAttribute("aria-expanded") !== "true") found.push(`${place}, ${lang}: the language menu is not on the screen`);
    const flags = [...menu.querySelectorAll("img")];
    await Promise.race([Promise.all(flags.map(f => f.decode().catch(() => found.push(`${place}: no flag ${f.src}`)))), this.wait(3000)]);
    if (flags.some(f => !f.complete || !f.naturalWidth)) found.push(`${place}: a flag does not load`);
    menu.querySelectorAll("button").forEach(b => { if (b.offsetHeight < 44 || b.scrollWidth > b.clientWidth + 1) found.push(`${place}: ${b.innerText} does not fit`); });
    menu.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    if (!menu.contains(document.activeElement)) found.push(`${place}: the arrow keys do not work in the menu`);
    document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    if (!menu.hidden || document.activeElement !== button) found.push(`${place}: Escape does not close the menu`);
    button.click(); document.querySelector("main").click();
    if (!menu.hidden) found.push(`${place}: a tap next to the menu does not close it`);
    return found;
  },

  // The four contact icons in the footer and on the contact page: links, names, size, colour; no text and no address on the page.
  icons(place) {
    const found = [], address = contactAddress();
    const links = { "E-mail": "mailto:" + address, Instagram: "https://www.instagram.com/rijweg.nl/", TikTok: "https://www.tiktok.com/@rijwegtheorienl", YouTube: "https://www.youtube.com/@rijwegnl" };
    for (const list of [document.querySelector("footer .contact-icons"), ...document.querySelectorAll("main > section:not([hidden]) .contact-icons")]) {
      const all = [...list.querySelectorAll("a")], boxes = all.map(a => a.getBoundingClientRect());
      if (all.map(a => `${a.getAttribute("aria-label")} ${a.getAttribute("href")}`).join() !== Object.entries(links).map(l => l.join(" ")).join()) found.push(`${place}: other links`);
      if (list.textContent.trim()) found.push(`${place}: text next to the icons`);
      if (boxes.some(b => b.width < 44 || b.height < 44 || b.left < 0 || b.right > innerWidth)) found.push(`${place}: an icon is too small or not on the screen`);
      if (new Set(boxes.map(b => b.top)).size !== 1) found.push(`${place}: the icons are not in one row`);
      if ((boxes[0].left < boxes[1].left) !== (document.documentElement.dir === "ltr")) found.push(`${place}: the icons are in the wrong direction`);
      all.forEach(a => {
        const web = a.protocol === "https:", svg = a.querySelector("svg");
        if (web !== (a.target === "_blank" && a.rel === "noopener noreferrer")) found.push(`${place}: ${a.href} opens in the wrong way`);
        if (!svg?.getBoundingClientRect().width || getComputedStyle(a).color === getComputedStyle(a).backgroundColor) found.push(`${place}: ${a.href} has no icon`);
      });
    }
    if (document.getElementById("footYear").textContent !== `© ${new Date().getFullYear()} RijWegTheorie.nl`) found.push(`${place}: the year in the footer is wrong`);
    const shown = document.body.innerText.includes(address);
    if (shown !== (place === "v-privacy")) found.push(`${place}: the address is ${shown ? "" : "not "}on the page`);
    return found;
  },

  // Opens all pages, an exam with every step, a sign, a card and the start of the games.
  async tour(lang) {
    const found = [...this.state(lang)], look = place => found.push(...this.look(lang, place));
    for (const section of document.querySelectorAll("main > section")) {
      goTo(section.id.slice(2));
      await this.wait(section.id === "v-arnhem" ? 500 : 60);
      look(section.id);
      if (section.id !== "v-arnhem") found.push(...this.icons(section.id));
    }
    // Day and night
    for (const turn of [1, 2]) {
      document.getElementById("themeBtn").click(); goTo("contact"); await this.wait(300);
      found.push(...this.icons(`contact, ${document.documentElement.dataset.theme}`));
      if (document.querySelectorAll("#v-contact .contact-icons").length !== 1) found.push("no icons on the contact page");
    }
    goTo("lessons"); openLesson(0); look("lesson"); currentLesson = null; renderLessons();
    goTo("exams"); startExam(0); await this.wait(50); look("exam");
    const question = document.getElementById("question").textContent, other = lang === "nl" ? "ar" : "nl";
    document.getElementById("questionLang").click();
    if (document.getElementById("question").lang !== other || document.getElementById("question").textContent === question) found.push("the language button of the question does not work");
    document.getElementById("questionLang").click();
    if (document.getElementById("question").textContent !== question) found.push("the language button of the question does not go back");
    document.querySelector("#v-exams input[type=radio]").click();
    document.getElementById("nextBtn").click(); look("exam 2");
    goToOverview(); look("exam overview");
    document.getElementById("submitBtn").click(); await this.wait(50); look("exam result");
    document.getElementById("backBtn").click();
    goTo("bordenwijzer"); openSign("B6"); look("sign"); closeSign();
    guide.find = { nl: "voorrang", ar: "الأولوية", en: "give way", uk: "дорогу", ckb: "پێشینە", fa: "حق تقدم" }[lang]; renderGuide();
    if (!guideSigns().length) found.push("the search in the sign guide finds nothing");
    guide.find = ""; renderGuide();
    goTo("kaarten"); startCards(); flipCard(); look("card"); closeCards();
    goTo("home");
    return found;
  }
};
