// report.js
// "Report a mistake": a button next to every question and lesson part, only for signed-in users (the class "signed-in" on
// <html>, set in account.js). A report is a new document in the collection "reports": uid, question, note and createdAt.
// The rules of Firestore only allow creating it: nobody can read, change or delete reports from the website.
// Names of the subjects: "voorrang-12" = question 12 of that exam, "les-3-5" = part 5 of lesson 3, "belangrijk-2" = important question 2.

const NOTE_LENGTH = 300;
const REPORT_LIMIT = { day: 10, wait: 30000 }; // reports per day and milliseconds between two reports, on this device

const REPORT_TEXT = {
  ar: {
    button: "بلّغ عن خطأ", title: "بلّغ عن خطأ", about: "البلاغ عن", note: "ما الخطأ؟", hint: "حتى 300 حرف. لا تكتب معلومات شخصية.", send: "أرسل البلاغ", sending: "جارٍ الإرسال…", cancel: "إلغاء", close: "إغلاق",
    thanks: "شكراً! وصلنا بلاغك.", empty: "اكتب ما هو الخطأ.", soon: "أرسلت بلاغاً قبل قليل. انتظر نصف دقيقة.", many: "أرسلت اليوم بلاغات كثيرة. حاول غداً.", again: "أرسلت اليوم بلاغاً عن هذا السؤال أو الدرس.",
    refused: "لا يمكن إرسال البلاغات حالياً. حاول لاحقاً.", signIn: "سجّل الدخول أولاً لإرسال بلاغ.", lesson: (l, p) => `الدرس ${l}، الجزء ${p}`, question: "السؤال", important: "الأسئلة المهمة"
  },
  nl: {
    button: "Fout melden", title: "Fout melden", about: "Melding over", note: "Wat klopt er niet?", hint: "Maximaal 300 tekens. Schrijf geen persoonlijke gegevens op.", send: "Melding versturen", sending: "Versturen…", cancel: "Annuleren", close: "Sluiten",
    thanks: "Bedankt! We hebben je melding ontvangen.", empty: "Schrijf op wat er niet klopt.", soon: "Je hebt net een melding gestuurd. Wacht een halve minuut.", many: "Je hebt vandaag veel meldingen gestuurd. Probeer het morgen weer.", again: "Je hebt hierover vandaag al een melding gestuurd.",
    refused: "Meldingen versturen lukt nu niet. Probeer het later nog eens.", signIn: "Log eerst in om een melding te sturen.", lesson: (l, p) => `Les ${l}, deel ${p}`, question: "vraag", important: "Belangrijke vragen"
  }
};
const reportText = () => REPORT_TEXT[currentLang()];

const reportButton = id => `<button type="button" class="report" data-report="${id}">${icon("flag")}<span>${reportText().button}</span></button>`;
const reportRow = id => `<div class="q-tools">${starButton(id)}${reportButton(id)}</div>`;

// What the report is about, for people.
function reportSubject(id) {
  const lang = currentLang(), txt = reportText(), [name, a, b] = id.split("-");
  if (name === "les") return `${txt.lesson(a, b)}: ${LESSONS[a - 1].parts[b - 1].title[lang]}`;
  if (name === "belangrijk") return `${txt.important}, ${txt.question} ${a}: ${IMPORTANT[a - 1].q[lang]}`;
  const { exam, q } = findQuestion(id);
  return `${exam.title[lang]}, ${txt.question} ${a}: ${q.q[lang]}`;
}

/* ---------- The form ---------- */

const reportWindow = document.getElementById("reportWindow");
let reporting = null; // { id, from (the button), error, sent, busy }

function openReport(id, from) {
  reporting = { id, from };
  renderReport();
  if (reportWindow.showModal) reportWindow.showModal(); else reportWindow.setAttribute("open", "");
  document.getElementById("rNote").focus();
}
function closeReport() {
  if (!reporting) return;
  const { from } = reporting;
  reporting = null;
  if (reportWindow.close) reportWindow.close(); else reportWindow.removeAttribute("open");
  if (from.isConnected) from.focus({ preventScroll: true });
}

function renderReport() {
  const txt = reportText(), { id, error, sent, busy } = reporting, typed = document.getElementById("rNote")?.value || "";
  reportWindow.innerHTML = `
    <button type="button" class="s-close" id="rClose" aria-label="${txt.close}">${icon("close")}</button>
    <h2 id="rTitle">${txt.title}</h2>
    ${sent ? `<p class="d-status ok" role="status">${icon("good")} <strong>${txt.thanks}</strong></p><button type="button" class="btn accent" id="rDone">${txt.close}</button>` : `
    <form id="rForm" novalidate>
      <p class="r-about"><span class="small">${txt.about}</span><bdi dir="ltr">${id}</bdi><span>${reportSubject(id)}</span></p>
      <label for="rNote">${txt.note}</label>
      <textarea id="rNote" maxlength="${NOTE_LENGTH}" rows="4" dir="auto" aria-describedby="rHint"></textarea>
      <p class="small r-hint" id="rHint"><span>${txt.hint}</span><span id="rCount" dir="ltr"></span></p>
      ${error ? `<p class="a-notice error" role="alert">${txt[error] || error}</p>` : ""}
      <div class="r-buttons">
        <button class="btn accent" id="rSend"${busy ? " disabled" : ""}>${busy ? txt.sending : txt.send}</button>
        <button type="button" class="btn ghost" id="rCancel">${txt.cancel}</button>
      </div>
    </form>`}`;
  const note = document.getElementById("rNote");
  if (note) {
    const count = () => { document.getElementById("rCount").textContent = `${note.value.length} / ${NOTE_LENGTH}`; };
    note.value = typed;
    note.addEventListener("input", count);
    count();
  }
  for (const name of ["rClose", "rCancel", "rDone"]) document.getElementById(name)?.addEventListener("click", closeReport);
  document.getElementById("rForm")?.addEventListener("submit", e => { e.preventDefault(); sendReport(); });
}

// The reports of the last 24 hours on this device: [{ q, t }].
const lastReports = () => (Array.isArray(readStore("reports")) ? readStore("reports") : []).filter(r => r?.t <= Date.now() && Date.now() - r.t < 864e5);
function reportProblem(id, note) {
  const list = lastReports();
  if (!note) return "empty";
  if (list.some(r => r.q === id)) return "again";
  if (list.length >= REPORT_LIMIT.day) return "many";
  return list.some(r => Date.now() - r.t < REPORT_LIMIT.wait) ? "soon" : "";
}

async function sendReport() {
  const mine = reporting;
  if (!mine || mine.busy) return;
  const note = document.getElementById("rNote").value.trim().slice(0, NOTE_LENGTH);
  mine.error = reportProblem(mine.id, note);
  mine.busy = !mine.error;
  renderReport();
  if (mine.error) return document.getElementById("rNote").focus();
  try {
    // Just after the page loads, the login may still be loading.
    if (authState !== "ready") {
      const ready = new Promise(done => document.addEventListener("accountready", done, { once: true }));
      await startAuth();
      if (authState === "failed") throw new TypeError("offline");
      await ready;
    }
    if (!user) mine.error = "signIn";
    else {
      const f = await loadDatabase();
      await f.addDoc(f.collection(f.db, "reports"), { uid: user.uid, question: mine.id, note, createdAt: f.serverTimestamp() });
      writeStore("reports", [...lastReports(), { q: mine.id, t: Date.now() }]);
      mine.sent = true;
    }
  } catch (e) {
    mine.error = /permission-denied$/.test(e?.code) ? "refused" : errorText(e);
  }
  mine.busy = false;
  if (reporting !== mine) return; // closed in the meantime
  renderReport();
  document.getElementById(mine.sent ? "rDone" : "rNote").focus();
}

document.addEventListener("click", e => {
  const button = e.target.closest("[data-report]");
  if (button) openReport(button.dataset.report, button);
});
reportWindow.addEventListener("cancel", e => { e.preventDefault(); closeReport(); }); // Escape
window.addEventListener("hashchange", closeReport);
document.addEventListener("langchange", () => { if (reporting) renderReport(); });
