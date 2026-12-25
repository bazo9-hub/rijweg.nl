// listen.js
// The Listen button: the browser reads Dutch text aloud with a Dutch voice that is installed on the device.
// Voices that send the text to a server (localService is false) are not used. Without a suitable voice the page has no
// buttons: they are only visible when <html> has the class "can-speak" (listen.css).

const LISTEN_TEXT = { ar: { play: "استمع", stop: "إيقاف" }, nl: { play: "Luister", stop: "Stop" } };

const speech = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window ? window.speechSynthesis : null;
let dutchVoice = null;
let speaking = null; // { button, parts } while something is read

function findVoice() {
  const own = (speech.getVoices() || []).filter(v => v.localService && /^nl\b/i.test(v.lang.replace("_", "-")));
  dutchVoice = own.find(v => /^nl[-_]NL/i.test(v.lang)) || own[0] || null;
  document.documentElement.classList.toggle("can-speak", !!dutchVoice);
}
if (speech) {
  findVoice();
  // Most browsers know their voices a moment after loading.
  if (speech.addEventListener) speech.addEventListener("voiceschanged", findVoice);
  else speech.onvoiceschanged = findVoice;
}

// texts: Dutch sentences, read one after the other. small: only the icon, for in a list.
function listenButton(texts, small = false) {
  const txt = LISTEN_TEXT[currentLang()], first = texts[0];
  return `<button type="button" class="listen${small ? " small-listen" : ""}" data-say="${safe(texts.join("\n"))}" aria-pressed="false"${small ? ` aria-label="${txt.play}: ${safe(first)}"` : ""}>${icon("sound")}${small ? "" : `<span>${txt.play}</span>`}</button>`;
}

// The buttons that belong to a question. order: the answers on the screen, for a question that is still open.
// Without it the right answer and the explanation are read.
function questionTools(id, order) {
  const { q } = findQuestion(id);
  return `<div class="q-tools">${listenButton([questionText(q, "nl"), ...order ? order.map(k => q.o.nl[k]) : [q.o.nl[q.c], q.e.nl]])}${starButton(id)}${reportButton(id)}</div>`;
}

function stopListening() {
  if (!speaking) return;
  const { button } = speaking;
  speaking = null;
  speech.cancel();
  showListening(button, false);
}
function showListening(button, on) {
  button.setAttribute("aria-pressed", String(on));
  const label = button.querySelector("span");
  if (label) label.textContent = LISTEN_TEXT[currentLang()][on ? "stop" : "play"];
}

function listen(button) {
  const again = speaking?.button === button;
  stopListening();
  if (again || !dutchVoice) return;
  // Short pieces: some browsers stop in the middle of a long text.
  const parts = button.dataset.say.split(/\n|(?<=[.?!])\s+/).filter(Boolean).map(text => {
    const part = new SpeechSynthesisUtterance(text);
    part.voice = dutchVoice;
    part.lang = dutchVoice.lang.replace("_", "-");
    part.rate = .9;
    return part;
  });
  const mine = speaking = { button, parts };
  const end = () => { if (speaking === mine) stopListening(); };
  parts.at(-1).onend = end;
  parts.forEach(part => { part.onerror = end; speech.speak(part); });
  showListening(button, true);
}

document.addEventListener("click", e => {
  const button = e.target.closest("[data-say]");
  if (button) listen(button);
});
// Another page or question: stop reading.
new MutationObserver(() => { if (speaking && !speaking.button.isConnected) stopListening(); }).observe(document.querySelector("main"), { childList: true, subtree: true });
window.addEventListener("hashchange", stopListening);
window.addEventListener("pagehide", stopListening);
