// wordtap.js
// Dutch words of the word list (words.js) in lessons and questions: a tap shows the meaning in a small bubble.
// The texts themselves are not changed. When a page is drawn, the words in it are marked afterwards.

const TAP_TEXT = { ar: { show: "المعنى", close: "إغلاق" }, nl: { show: "betekenis", close: "Sluiten" } };
const TAP_VIEWS = ["lessons", "exams", "mistakes", "daily", "duel", "bewaard", "important", "situaties"];
const TAP_PLACES = "article.card > ul > li, .example summary, .example > p, .question, .option span, .explain p, details.card > summary, details.card > p";

// Other forms of the first 100 words. An empty list: never marked, because the word also means something else in the
// texts (motor: the engine). null: a phrase with the same letters but another meaning, which stays plain text.
const TAP_FORMS = {
  motor: [], stuur: ["het stuur"], kruispunt: ["kruispunten"], rotonde: ["rotondes"], voorrangsweg: ["voorrangswegen"], autosnelweg: ["autosnelwegen"], verkeerslicht: ["verkeerslichten"],
  voetganger: ["voetgangers"], fietser: ["fietsers"], tegenligger: ["tegenliggers"], verkeersbord: ["verkeersborden"], waarschuwingsbord: ["waarschuwingsborden"], voorrangsbord: ["voorrangsborden"],
  richtingaanwijzer: ["richtingaanwijzers"], rijstrook: ["rijstroken"], fietspad: ["fietspaden"], vrachtwagen: ["vrachtwagens"], bromfiets: ["bromfietsen"], ongeval: ["ongevallen"], spiegel: ["spiegels"], bocht: ["bochten"], knipperlicht: ["knipperlichten"]
};
const TAP_NOT = ["je mist", "eerdere verboden", "alle verboden", "verboden en geboden", "laat voorgaan"];

// First word -> [{ text, word }], the longest text first.
const tapIndex = {};
for (const word of WORDS) {
  const own = TAP_FORMS[word.nl], texts = word.nl === "motor" || word.nl === "stuur" ? own : [word.nl, ...word.forms || [], ...own || []];
  for (const text of texts) (tapIndex[text.toLowerCase().split(" ")[0]] ||= []).push({ text: text.toLowerCase(), word });
}
for (const text of TAP_NOT) (tapIndex[text.split(" ")[0]] ||= []).push({ text, word: null });
for (const list of Object.values(tapIndex)) list.sort((a, b) => b.text.length - a.text.length);

const LETTER = /[\p{L}\p{M}-]/u;
// The words in a text: [{ at, length, word }].
function findWords(text) {
  const low = text.toLowerCase(), found = [];
  if (low.length !== text.length) return found;
  for (const m of low.matchAll(/[\p{L}\p{M}'-]+/gu)) {
    if (m.index < (found.at(-1)?.end || 0) || !Object.hasOwn(tapIndex, m[0])) continue;
    const hit = tapIndex[m[0]].find(({ text: t }) => low.startsWith(t, m.index) && !LETTER.test(low[m.index + t.length] || " "));
    if (hit) found.push({ at: m.index, end: m.index + hit.text.length, word: hit.word });
  }
  return found.filter(f => f.word);
}

// Marks every word once per lesson part or question, so the text stays easy to read.
function markWords(view) {
  const seen = new Map();
  view.querySelectorAll(TAP_PLACES).forEach(place => {
    if (place.closest("[lang]").lang !== "nl" || place.querySelector(".w")) return;
    const scope = place.closest("article, details.card") || view;
    if (!seen.has(scope)) seen.set(scope, new Set());
    const had = seen.get(scope), walk = document.createTreeWalker(place, NodeFilter.SHOW_TEXT), nodes = [];
    while (walk.nextNode()) if (!walk.currentNode.parentElement.closest("a, button, figure")) nodes.push(walk.currentNode);
    for (const node of nodes) {
      let from = 0;
      const text = node.data, parts = [];
      for (const { at, end, word } of findWords(text)) {
        if (had.has(word.nl)) continue;
        had.add(word.nl);
        const mark = document.createElement("span");
        mark.className = "w";
        mark.tabIndex = 0;
        mark.setAttribute("role", "button");
        mark.dataset.word = word.nl;
        mark.textContent = text.slice(at, end);
        parts.push(text.slice(from, at), mark);
        from = end;
      }
      if (parts.length) node.replaceWith(...parts.filter(Boolean), text.slice(from));
    }
  });
}

for (const name of TAP_VIEWS) {
  const view = document.getElementById("v-" + name), watch = new MutationObserver(() => {
    markWords(view);
    watch.takeRecords(); // our own changes
    if (tapFrom && !tapFrom.isConnected) closeWord();
  });
  if (view) watch.observe(view, { childList: true, subtree: true });
}

/* ---------- The bubble ---------- */

const wordPop = Object.assign(document.createElement("div"), { id: "wordPop", hidden: true });
wordPop.setAttribute("role", "status");
document.body.append(wordPop);
let tapFrom = null; // the word in the text

function openWord(mark) {
  const word = WORDS.find(w => w.nl === mark.dataset.word);
  tapFrom = mark;
  wordPop.innerHTML = `<p ${langAttr(wordLang())}>${word[wordLang()]}</p><p class="w-nl" lang="nl" dir="ltr">${word.nl}${listenButton([word.nl], true)}</p>`;
  wordPop.hidden = false;
  // Above the word, or below it when there is no room. Always inside the screen.
  const at = mark.getClientRects()[0], box = wordPop.getBoundingClientRect(), wide = document.documentElement.clientWidth, middle = at.left + at.width / 2;
  const left = Math.max(8, Math.min(wide - box.width - 8, middle - box.width / 2)), below = at.top - box.height - 12 < 70;
  wordPop.classList.toggle("below", below);
  wordPop.style.left = `${left + scrollX}px`;
  wordPop.style.top = `${(below ? at.bottom + 10 : at.top - box.height - 10) + scrollY}px`;
  wordPop.style.setProperty("--tip", `${Math.max(14, Math.min(box.width - 14, middle - left))}px`);
}
function closeWord() {
  tapFrom = null;
  wordPop.hidden = true;
}

function tapWord(mark) {
  if (tapFrom === mark) closeWord(); else openWord(mark);
}
// A tap on a word in an answer still chooses that answer, and in a closed question it still opens the question.
document.addEventListener("click", e => {
  const mark = e.target.closest(".w");
  if (!mark) {
    if (tapFrom && !wordPop.contains(e.target)) closeWord();
    return;
  }
  const answer = mark.closest("label")?.querySelector("input"), question = mark.closest("summary");
  if (answer) {
    e.preventDefault();
    if (!answer.checked && !answer.disabled) answer.click();
  } else if (question) {
    e.preventDefault();
    question.parentElement.open = !question.parentElement.open;
  }
  if (mark.isConnected) tapWord(mark);
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && tapFrom) {
    e.preventDefault();
    return closeWord();
  }
  if (e.key !== "Enter" && e.key !== " " || !e.target.classList?.contains("w")) return;
  e.preventDefault(); // only the meaning: the arrow keys choose an answer
  tapWord(e.target);
});
window.addEventListener("hashchange", closeWord);
window.addEventListener("resize", closeWord);
document.addEventListener("langchange", closeWord);
