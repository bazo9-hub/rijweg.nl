// badges.js
// Badges for things you did on the site. They give no points. What counts comes from the progress that is saved already,
// so a badge can also be earned by something from before there were badges. An earned badge is never taken away.

const BADGE_TEXT = {
  ar: { title: "الأوسمة", line: "الأوسمة لا تعطي نقاطاً، لكنها تُظهر ما أنجزته.", earned: "حصلت على وسام!", many: "حصلت على أوسمة جديدة!", got: "حصلت عليه", open: "لم تحصل عليه بعد", all: "كل الأوسمة", close: "إغلاق" },
  nl: { title: "Badges", line: "Badges geven geen punten. Ze laten zien wat je hebt gedaan.", earned: "Badge verdiend!", many: "Nieuwe badges verdiend!", got: "Verdiend", open: "Nog niet verdiend", all: "Alle badges", close: "Sluiten" }
};

const examPassed = e => (activeProgress().exams[e.id] || 0) >= Math.ceil(e.questions.length * 0.88); // the same as in exams.js
const lessonsRead = () => LESSONS.filter((l, i) => l.parts.every((_, k) => activeProgress().lessons[`${i}-${k}`])).length;
const manyOf = list => Object.keys(list).length;

// count: how far you are, of: how much is needed.
const BADGES = [
  { id: "exam", icon: "exams", color: "blue", of: 1, count: () => manyOf(activeProgress().exams), ar: ["أول امتحان", "أكمل امتحاناً واحداً."], nl: ["Eerste examen", "Maak één examen af."] },
  { id: "passed", icon: "check", color: "green", of: 1, count: () => EXAMS.filter(examPassed).length, ar: ["ناجح", "انجح في امتحان واحد."], nl: ["Geslaagd", "Slaag voor één examen."] },
  { id: "perfect", icon: "cup", color: "gold", of: 1, count: () => EXAMS.filter(e => activeProgress().exams[e.id] >= e.questions.length).length, ar: ["علامة كاملة", "أجب عن كل أسئلة امتحان واحد بشكل صحيح."], nl: ["Foutloos", "Beantwoord alle vragen van één examen goed."] },
  { id: "allexams", icon: "good", color: "gold", of: EXAMS.length, count: () => EXAMS.filter(examPassed).length, ar: ["جاهز للامتحان", "انجح في كل الامتحانات."], nl: ["Klaar voor het echte werk", "Slaag voor alle examens."] },
  { id: "lesson", icon: "lessons", color: "blue", of: 1, count: lessonsRead, ar: ["أول درس", "اقرأ درساً كاملاً حتى آخره."], nl: ["Eerste les", "Lees één les helemaal uit."] },
  { id: "alllessons", icon: "bulb", color: "gold", of: LESSONS.length, count: lessonsRead, ar: ["قرأت كل شيء", "اقرأ كل الدروس حتى آخرها."], nl: ["Alles gelezen", "Lees alle lessen helemaal uit."] },
  { id: "game", icon: "game", color: "blue", of: 1, count: () => manyOf(activeProgress().best) + manyOf(activeProgress().signs), ar: ["أول لعبة", "أكمل مستوى واحداً في إحدى الألعاب."], nl: ["Eerste spel", "Speel één level van een spel uit."] },
  { id: "stars", icon: "star", color: "orange", of: 1, count: () => [...Object.values(activeProgress().stars), ...Object.values(activeProgress().signStars)].filter(n => n >= 3).length, ar: ["ثلاث نجوم", "احصل على ثلاث نجوم في مستوى واحد."], nl: ["Drie sterren", "Haal drie sterren in één level."] },
  { id: "daily", icon: "calendar", color: "blue", of: 1, count: () => manyOf(activeStreak().days), ar: ["أول تحدٍّ يومي", "أكمل التحدي اليومي مرة واحدة."], nl: ["Eerste uitdaging", "Maak één keer de dagelijkse uitdaging."] },
  { id: "week", icon: "flame", color: "orange", of: 7, count: () => activeStreak().longest, ar: ["أسبوع كامل", "أكمل التحدي اليومي 7 أيام متتالية."], nl: ["Hele week", "Maak de dagelijkse uitdaging 7 dagen op rij."] },
  { id: "month", icon: "flame", color: "gold", of: 30, count: () => activeStreak().longest, ar: ["شهر كامل", "أكمل التحدي اليومي 30 يوماً متتالياً."], nl: ["Hele maand", "Maak de dagelijkse uitdaging 30 dagen op rij."] },
  { id: "fixed", icon: "mistakes", color: "green", of: 10, count: () => Object.values(activeMistakes()).filter(m => m.r >= RIGHT_NEEDED).length, ar: ["تعلمت من أخطائي", "أخرج 10 أسئلة من قائمة أخطائك."], nl: ["Van fouten geleerd", "Werk 10 vragen weg uit ‘Mijn fouten oefenen’."] },
  { id: "words", icon: "cards", color: "green", of: 25, count: () => Object.values(cardData.value).filter(c => c.b >= 3).length, ar: ["خبير الكلمات", "أوصل 25 كلمة إلى الصندوق 4 أو أعلى."], nl: ["Woordkenner", "Krijg 25 woorden in bakje 4 of hoger."] },
  { id: "duel", icon: "duel", color: "orange", of: 1, count: () => 0, ar: ["فزت على صديق", "احصل على نتيجة أعلى من صديق تحداك."], nl: ["Vriend verslagen", "Haal een hogere score dan een vriend die je uitdaagt."] }
];

// The day every badge was earned: { exam: "2026-12-25" }. The first day counts.
const badgeData = ownData("badges", (...lists) => {
  const all = {};
  for (const list of lists) for (const [id, day] of Object.entries(list || {}))
    if (/^[a-z]{1,20}$/.test(id) && /^\d{4}-\d\d-\d\d$/.test(day) && !(all[id] <= day)) all[id] = day;
  return all;
});

// extra: a badge for something that is not saved, such as winning from a friend. quiet: without the message.
function checkBadges(extra, quiet = false) {
  const own = badgeData.value, fresh = BADGES.filter(b => !own[b.id] && (b.id === extra || b.count() >= b.of));
  if (!fresh.length) return;
  badgeData.value = { ...own, ...Object.fromEntries(fresh.map(b => [b.id, dutchDay()])) };
  if (!quiet) showBadges(fresh);
}

const medal = (b, on) => `<span class="medal ${b.color} ${on ? "" : "locked"}" aria-hidden="true">${icon(b.icon)}${on ? "" : `<i>${icon("lock")}</i>`}</span>`;

/* ---------- On the account page ---------- */

function renderBadges() {
  const box = document.getElementById("badges");
  if (!box) return;
  const lang = currentLang(), txt = BADGE_TEXT[lang], own = badgeData.value;
  const day = d => new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "nl", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(d + "T12:00:00Z"));
  box.innerHTML = `
    <h2 id="badgeTitle" tabindex="-1">${txt.title} <span dir="ltr">${BADGES.filter(b => own[b.id]).length} / ${BADGES.length}</span></h2><p>${txt.line}</p>
    <ul>${BADGES.map(b => {
      const on = own[b.id], n = Math.min(b.count(), b.of);
      return `<li class="${on ? "" : "locked"}">${medal(b, on)}<div><strong>${b[lang][0]}</strong><p>${b[lang][1]}</p>
        ${on ? `<p class="small">${txt.got}: ${day(on)}</p>` : b.of > 1 ? `<p class="small"><span class="sr-only">${txt.open}: </span><bdi dir="ltr">${n} / ${b.of}</bdi></p>` : `<p class="sr-only">${txt.open}</p>`}</div></li>`;
    }).join("")}</ul>`;
}

/* ---------- The message for a new badge ---------- */

const badgeBox = document.getElementById("badgePop");
let badgeTimer = 0;
function showBadges(list) {
  const lang = currentLang(), txt = BADGE_TEXT[lang];
  const paper = [...Array(18).keys()].map(k => `<i style="--a:${k * 20 + (k % 3) * 6}deg;--d:${70 + (k * 37) % 60}px;--c:${["var(--orange)", "#2f7de1", "#ffc53d", "#2fae66"][k % 4]}"></i>`).join("");
  badgeBox.innerHTML = `
    <div class="b-medals">${list.slice(0, 4).map(b => medal(b, true)).join("")}<span class="b-paper" aria-hidden="true">${paper}</span></div>
    <div class="b-words"><strong>${list.length > 1 ? txt.many : txt.earned}</strong><p>${list.map(b => b[lang][0]).join(lang === "ar" ? "، " : ", ")}</p>
      <button class="link" id="badgeAll">${txt.all}</button></div>
    <button class="p-close" id="badgeClose" aria-label="${txt.close}">${icon("close")}</button>`;
  badgeBox.classList.remove("show");
  void badgeBox.offsetWidth; // start the animation again
  badgeBox.classList.add("show");
  const close = () => badgeBox.classList.remove("show");
  clearTimeout(badgeTimer);
  badgeTimer = setTimeout(close, 8000);
  document.getElementById("badgeClose").addEventListener("click", close);
  document.getElementById("badgeAll").addEventListener("click", () => {
    close();
    goTo("account");
    document.getElementById("badgeTitle").scrollIntoView();
    document.getElementById("badgeTitle").focus({ preventScroll: true });
  });
}

// Everything that can earn a badge sends one of these events. A moment later all data of that change is in place.
// Badges that come from older progress, when the page opens or someone signs in or out, are added without a message.
let badgeWait = 0, badgeOwner = account?.uid;
function badgesChanged() {
  clearTimeout(badgeWait);
  badgeWait = setTimeout(() => {
    const quiet = badgeOwner !== account?.uid;
    badgeOwner = account?.uid;
    checkBadges(null, quiet);
    renderBadges();
  }, 250);
}
for (const event of ["progress", "mistakes", "daily", "own"]) document.addEventListener(event, badgesChanged);
document.addEventListener("langchange", () => { badgeBox.classList.remove("show"); checkBadges(null, true); renderBadges(); });
