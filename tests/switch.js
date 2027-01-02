// switch.js: functions in the page for the test of switching languages (run.ps1).
window.languageTest = {
  // Chooses a language in the menu, like a visitor, and waits until the page has it.
  async choose(lang) {
    const picker = document.getElementById("langPicker");
    picker.value = lang;
    picker.dispatchEvent(new Event("change", { bubbles: true }));
    for (let k = 0; k < 100 && !(document.documentElement.lang === lang && currentLang() === lang); k++) await new Promise(done => setTimeout(done, 50));
    await document.fonts.ready;
  },
  wait: ms => new Promise(done => setTimeout(done, ms)),

  // The language, direction and menu, and that the choice is saved.
  state(lang) {
    const found = [], { documentElement: page } = document, want = lang === "ar" || lang === "ckb" ? "rtl" : "ltr", picker = document.getElementById("langPicker");
    if (page.lang !== lang) found.push(`lang is ${page.lang}`);
    if (page.dir !== want || getComputedStyle(document.body).direction !== want) found.push(`direction is ${page.dir}`);
    if (picker.value !== lang) found.push(`the menu shows ${picker.value}`);
    if (localStorage.getItem("lang") !== lang) found.push("the choice is not saved");
    if ([...picker.options].map(o => o.value).join() !== "nl,ar,en,uk,ckb") found.push("not five languages in the menu");
    const box = picker.getBoundingClientRect();
    if (!box.width || box.left < 0 || box.right > innerWidth) found.push("the menu is not on the screen");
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
      if (own && lang !== "ckb" && /[\u0600-\u06ff]/.test(text)) found.push(`${place}: Arabic${where}: ${text.slice(0, 80)}`);
    };
    while (walk.nextNode()) {
      const el = walk.currentNode.parentElement;
      if (el.closest("script, style, #langPicker, [lang='nl']:not(html), section[hidden], [data-own], .x-lang, dialog:not([open]), #badgePop, #toast") || el.closest("#v-words td:first-of-type")) continue;
      check(walk.currentNode.data, "");
    }
    document.querySelectorAll("[aria-label], [title], [placeholder], img[alt]").forEach(el => {
      if (el.closest("#langPicker, [lang='nl']:not(html), section[hidden], dialog:not([open]), #badgePop, #toast")) return;
      for (const name of ["aria-label", "title", "placeholder", "alt"]) if (el.getAttribute(name)) check(el.getAttribute(name), ` (${name})`);
    });
    return [...new Set(found)];
  },

  // Opens all pages, an exam with every step, a sign, a card and the start of the games.
  async tour(lang) {
    const found = [...this.state(lang)], look = place => found.push(...this.look(lang, place));
    for (const section of document.querySelectorAll("main > section")) {
      goTo(section.id.slice(2));
      await this.wait(section.id === "v-arnhem" ? 500 : 60);
      look(section.id);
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
    guide.find = { nl: "voorrang", ar: "الأولوية", en: "give way", uk: "дорогу", ckb: "پێشینە" }[lang]; renderGuide();
    if (!guideSigns().length) found.push("the search in the sign guide finds nothing");
    guide.find = ""; renderGuide();
    goTo("kaarten"); startCards(); flipCard(); look("card"); closeCards();
    goTo("home");
    return found;
  }
};
