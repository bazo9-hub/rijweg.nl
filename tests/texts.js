// texts.js: runs in the page (run.ps1). Checks that every text of the site exists in all six languages and makes the REVIEW files.
// Gives back { count, problems: [], reviews: { en, uk, ckb, fa } }.
(async () => {
  const problems = [], reviews = {}, data = textData();
  for (const [name, file, key] of [["TEXT", "text", "TEXT"], ["LES", "les-text", "LES"], ["Situations in Arnhem", "situations", "SITUATIONS"], ["Situations in the practice district", "wijk-situations", "SITUATIONS"], ["CREDITS", "credits", "CREDITS"]])
    data[name] = (await import(new URL(`arnhem/data/${file}.js`, document.baseURI)))[key];
  data["More signs (signs-more.js)"] = Object.values(MORE_SIGNS).map(([nl, ar, nlInfo, arInfo]) => ({ nl: [nl, nlInfo], ar: [ar, arInfo] }));
  data["Photos (exam-photos.js)"] = Object.values(PHOTOS).map(p => ({ nl: p[3], ar: p[2] }));
  const code = await Promise.all([...document.scripts].map(s => s.getAttribute("src")).filter(src => src && !/^https?:|^lang\//.test(src)).map(async src => (await fetch(src)).text()));
  data["Texts in the code"] = [...new Set(code.join("\n").match(/translated\("[^"]+"/g).map(x => x.slice(12, -1)))].map(nl => ({ nl, ar: nl }));

  // Every Dutch text and function with its place. Arabic must have the same keys.
  const parts = [], places = new Set();
  let count = 0;
  for (const [name, root] of Object.entries(data)) {
    const rows = [], walk = (nl, ar, at) => {
      if (typeof nl === "string" || typeof nl === "function") {
        if (nl && (typeof ar !== typeof nl || ar === "")) problems.push(`ar: missing ${at}`);
        if (nl) { rows.push([at, nl]); count++; places.add(at); }
      } else if (nl && typeof nl === "object") {
        for (const k of new Set([...Object.keys(nl), ...Object.keys(ar || {})])) {
          if (!(k in nl)) problems.push(`nl: missing ${at}.${k}`);
          else walk(nl[k], ar?.[k], `${at}.${k}`);
        }
      }
    };
    eachGroup(root, name, (group, at) => walk(group.nl, group.ar, at));
    parts.push([name, rows]);
  }

  const car = await (await fetch("rijweg-car/rijweg-car.js")).text(), labels = l => Object.fromEntries([...(car.match(new RegExp(`[{,]${l}:\\{(t:.*?)\\}`))?.[1] || "").matchAll(/(\w):"([^"]*)"/g)].map(m => [m[1], m[2]]));
  const cell = text => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\|/g, "\\|").replace(/\n/g, " ");
  const digits = text => (text.replace(/<[^>]*>/g, "").match(/\d+/g) || []).sort().join(" "), tags = text => (text.match(/<[^>]*>/g) || []).sort().join("");
  const people = Object.keys(SCENE_TEXT.nl.who).map(what => ({ what }));
  const script = { en: /[a-z]/i, uk: /[а-яіїєґ]/i, ckb: /[\u0600-\u06ff]/, fa: /[\u0600-\u06ff]/ };
  const strange = { en: /[\u0400-\u06ff]/, uk: /[ыэъё\u0600-\u06ff]/i, ckb: /[\u0400-\u04ffيكةىًٌٍّ]/, fa: /[\u0400-\u04ffيكةىەڕڵێۆ٠-٩۰-۹]/ }; // Russian letters, and letters that Sorani or Persian writes in another way
  const english = { en: "English", uk: "Ukrainian", ckb: "Kurdish Sorani", fa: "Persian" };

  for (const lang of ["en", "uk", "ckb", "fa"]) {
    if (!LANG_TEXTS[lang]) await loadLanguage(lang);
    const { texts, answers, functions, scene } = LANG_TEXTS[lang], used = new Set(), done = new Set(), out = [];
    const bad = (what, at, text) => problems.push(`${lang}: ${what} ${at}: ${String(text).slice(0, 160)}`);
    const row = (at, nl, own) => out.push(`| ${at} | ${cell(nl)} | ${cell(own)} |`);
    out.push(`# Review: ${english[lang]}`, "", `Every text of the site in Dutch and in ${english[lang]}. The translations are made by a machine and must be checked by a native speaker.`, "",
      `- Wrong text? Change it in \`lang/${lang}.js\`: look for the Dutch text, the translation stands behind it.`, "- A Dutch text that is used in more places is listed once, at the first place.",
      `- To hide this language until it is checked: \`visible: false\` at \`${lang}\` in \`LANGUAGES\`, at the top of \`i18n.js\`.`, "- This file is made by `tests/run.ps1`. Changes in this file do not change the site.", "");
    for (const [name, rows] of parts) {
      const at = out.length;
      for (const [place, nl] of rows) {
        const own = typeof nl === "function" ? functions[place] : texts[nl];
        if (typeof nl === "function") {
          if (typeof own !== "function") { bad("missing function", place, nl); continue; }
          // With examples: all pairs of road users for the rules of "Who goes first?", numbers for the rest
          const examples = !name.startsWith("WHY") ? [[1, 10, "X"], [3, 10, "X"], [25, 40, "X"]] : nl.length === 0 ? [[]] : people.flatMap(w => nl.length === 1 ? [[w]] : [[w, people[w === people[0] ? 1 : 0]]]);
          for (const values of examples) {
            const dutch = nl(...values), text = own(...values);
            if (!text || /undefined|null|NaN|\[object/.test(text)) bad("strange text", place, text);
            if (digits(dutch) !== digits(text)) bad("other numbers", place, `${dutch} => ${text}`);
            if (!done.has(place + dutch)) row(place, dutch, text);
            done.add(place + dutch);
          }
          continue;
        }
        if (done.has(nl)) continue;
        done.add(nl); used.add(nl);
        if (!own) { bad("missing", place, nl); continue; }
        if (tags(nl) !== tags(own)) bad("other HTML", place, own);
        if (String(nl.match(/\{\w+\}/g)) !== String(own.match(/\{\w+\}/g))) bad("other {name}", place, own);
        // A word of the word list may explain itself with a speed. "Zone 30" stands in brackets behind its translation.
        if (!place.startsWith("WORDS.") && new Set(digits(nl).split(" ")).size !== new Set((digits(nl) + " " + digits(own)).trim().split(" ")).size || digits(nl).split(" ").some(n => n && !digits(own).split(" ").includes(n))) bad("other numbers", place, `${nl} => ${own}`);
        if (strange[lang].test(own.replace(/<[^>]*>/g, ""))) bad("strange letters", place, own);
        // Street names, keys and names of files stay in our letters.
        if (/[a-z]{4}/.test(nl) && !/\.(location|file)$|\.key(s|List)\./.test(place) && !script[lang].test(own)) bad("not translated?", place, own);
        row(place, nl, own);
      }
      if (out.length > at) out.splice(at, 0, `## ${name}`, "", "| Place | Dutch | " + english[lang] + " |", "| --- | --- | --- |"), out.push("");
    }
    // An exam answer has no Dutch term in brackets: that would show which answer is right.
    EXAMS.forEach(e => e.questions.forEach((q, n) => inLanguage(q.o.nl, lang, `EXAMS.0.questions.${n}.o`).forEach((own, k) => {
      if (!q.o.nl[k].startsWith("Een vrije doorgang") && /\([^)]*[a-z]/i.test(own)) bad("Dutch term in an answer", `${e.id} ${n + 1}`, own);
    })));
    out.push("## Exam answers with their own translation", "", `| Place | Dutch | ${english[lang]} |`, "| --- | --- | --- |");
    for (const [nl, own] of Object.entries(answers)) row("exam answer", nl, own);
    out.push("");
    for (const place of Object.keys(functions)) if (!places.has(place)) bad("unused function", place, "");
    for (const nl of Object.keys(texts)) if (!used.has(nl)) bad("unused", "", nl);
    out.push("## Pictures of \"Who goes first?\", in words for screen readers", "", `| Place | Dutch | ${english[lang]} |`, "| --- | --- | --- |");
    SCENES.forEach((s, k) => {
      const text = scene(s);
      if (/undefined|null|NaN/.test(text)) bad("strange text", `scene ${k + 1}`, text);
      row(`scene ${k + 1}`, describeScene(s, "nl"), text);
    });
    out.push("", "## The 3D car on the home page (rijweg-car/rijweg-car.js)", "", `| Place | Dutch | ${english[lang]} |`, "| --- | --- | --- |");
    const dutch = labels("nl"), own = labels(lang.slice(0, 2));
    for (const [k, nl] of Object.entries(dutch)) own[k] ? row(k, nl, own[k]) : bad("missing", `car.${k}`, nl);
    if (LANG_TEXTS[lang].dates) {
      const days = [...Array(7).keys()].map(k => new Date(Date.UTC(2026, 0, 4 + k))), months = [...Array(12).keys()].map(k => new Date(Date.UTC(2026, k, 1))), name = (d, o) => new Intl.DateTimeFormat("nl", { ...o, timeZone: "UTC" }).format(d);
      out.push("", "## Days and months", "", `| Place | Dutch | ${english[lang]} |`, "| --- | --- | --- |");
      days.forEach((d, k) => row("day", name(d, { weekday: "long" }), `${LANG_TEXTS[lang].dates.days[k]} (${LANG_TEXTS[lang].dates.short[k]})`));
      months.forEach((d, k) => row("month", name(d, { month: "long" }), LANG_TEXTS[lang].dates.months[k]));
    }
    reviews[lang] = out.join("\n") + "\n";
  }
  return JSON.stringify({ count, problems, reviews });
})()
