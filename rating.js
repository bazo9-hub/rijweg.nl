// rating.js
// Stars for the site. After an exam a signed-in user can give 1 to 5 stars and change them later. Only the number is
// saved, in the document ratings/{uid}. The home page shows the average from 5 ratings on; Firestore calculates it, so
// the site does not read every rating. A technical user can make many accounts, so the average is only an indication.

const RATING_TEXT = {
  ar: {
    title: "كيف تجد الموقع؟", line: "اختر من 1 إلى 5 نجوم. يمكنك تغيير اختيارك لاحقاً.", stars: ["نجمة واحدة", "نجمتان", "3 نجوم", "4 نجوم", "5 نجوم"], yours: "تقييمك للموقع", saving: "جارٍ الحفظ…",
    saved: "شكراً! حفظنا تقييمك.", failed: "لم نتمكن من حفظ تقييمك. حاول مرة أخرى لاحقاً.", average: (a, n) => `متوسط التقييم ${a} من 5، عدد التقييمات: ${n}`
  },
  nl: {
    title: "Wat vind je van de website?", line: "Geef 1 tot 5 sterren. Je kunt het later veranderen.", stars: ["1 ster", "2 sterren", "3 sterren", "4 sterren", "5 sterren"], yours: "Jouw beoordeling van de website", saving: "Opslaan…",
    saved: "Bedankt! Je beoordeling is bewaard.", failed: "Je beoordeling kon niet worden bewaard. Probeer het later nog eens.", average: (a, n) => `Gemiddeld ${a} van 5 sterren, ${n} beoordelingen`
  }
};
const RATINGS_FROM = 5; // the average is shown from this number of ratings on

// The stars this user gave, also kept in the private account so the page can show them without asking the database.
const ratingData = ownData("rating", (...list) => list.filter(r => r && Number.isInteger(r.stars) && r.stars >= 1 && r.stars <= 5 && Number.isFinite(r.t))
  .sort((a, b) => b.t - a.t).map(({ stars, t }) => ({ stars, t }))[0] || {});

const starShape = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2.800 2.850 5.900 6.450.9-4.700 4.500 1.150 6.400L12 17.400 6.250 20.500l1.150-6.400-4.700-4.500 6.450-.9z"/></svg>';

let ratingBusy = false, ratingNote = ""; // ratingNote: name of a text above

function renderRating() {
  const more = document.getElementById("resultMore");
  if (!more || !account?.nickname) return document.getElementById("rating")?.remove();
  let box = document.getElementById("rating");
  if (!box) {
    box = document.createElement("div");
    box.id = "rating";
    box.className = "card";
    more.append(box);
  }
  const txt = RATING_TEXT[currentLang()], { stars } = ratingData.value, focus = box.contains(document.activeElement) ? document.activeElement.value : "";
  box.innerHTML = `
    <fieldset><legend>${stars ? txt.yours : txt.title}</legend><p class="small">${txt.line}</p>
      <div class="r-stars">${txt.stars.map((name, k) => `<label title="${name}"><input type="radio" name="siteStars" value="${k + 1}"${stars === k + 1 ? " checked" : ""}><span class="sr-only">${name}</span>${starShape}</label>`).join("")}</div>
    </fieldset>
    <p class="small r-note" role="status">${txt[ratingNote] || ""}</p>
    <button class="btn accent" id="ratingSend"${ratingBusy ? " disabled" : ""}>${currentLang() === "ar" ? "حفظ" : translated("Bewaren", currentLang())}</button>`;
  if (focus) box.querySelector(`input[value="${focus}"]`)?.focus({ preventScroll: true });
  // The arrow keys move through the stars, so they are only sent with the button.
  box.querySelector("#ratingSend").addEventListener("click", () => {
    const chosen = Number(box.querySelector("input:checked")?.value);
    if (chosen) sendRating(chosen);
    else box.querySelector("input").focus();
  });
}

async function sendRating(stars) {
  if (ratingBusy) return;
  const old = ratingData.value, who = account.uid;
  const show = note => {
    ratingNote = note;
    const line = document.querySelector("#rating .r-note"), button = document.getElementById("ratingSend");
    if (line) line.textContent = RATING_TEXT[currentLang()][note];
    if (button) button.disabled = ratingBusy;
  };
  ratingBusy = true;
  show("saving");
  try {
    await signedIn();
    const f = await loadDatabase();
    if (user?.uid !== who) throw new Error("signed out");
    await f.setDoc(f.doc(f.db, "ratings", who), { stars });
    if (account?.uid === who) ratingData.value = { stars, t: Date.now() };
    ratingBusy = false;
    show("saved");
  } catch {
    if (account?.uid === who) ratingData.value = old;
    ratingBusy = false;
    show("failed");
  }
}

// Right after the page loads, the login may still be loading.
async function signedIn() {
  if (authState === "ready") return;
  const ready = new Promise((done, stop) => {
    document.addEventListener("accountready", done, { once: true });
    setTimeout(() => stop(new Error("no login")), 15000);
  });
  await startAuth();
  if (authState === "failed") throw new Error("no login");
  await ready;
}

/* ---------- The average on the home page ---------- */

let siteRating = null; // { average, count }
async function loadRating() {
  try {
    const f = await loadDatabase();
    const data = (await f.getAggregate(f.collection(f.db, "ratings"), { count: f.count(), average: f.average("stars") })).data();
    if (data.count >= RATINGS_FROM && data.average >= 1 && data.average <= 5) siteRating = data;
  } catch { /* without the average the page is complete too */ }
  renderSiteRating();
}
function renderSiteRating() {
  const box = document.getElementById("siteRating"), lang = currentLang();
  box.hidden = !siteRating;
  if (!siteRating) return;
  const text = new Intl.NumberFormat(LANGUAGES[lang].locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(siteRating.average);
  box.innerHTML = `<span class="r-row" aria-hidden="true"><span class="r-full" style="width:${siteRating.average * 20}%">${starShape.repeat(5)}</span>${starShape.repeat(5)}</span> <span>${RATING_TEXT[lang].average(`<bdi>${text}</bdi>`, siteRating.count)}</span>`;
}

document.addEventListener("examresult", () => { if (!ratingBusy) ratingNote = ""; renderRating(); });
document.addEventListener("accountready", renderRating);
document.addEventListener("langchange", renderSiteRating);
// Together with the leaderboard: when the visitor scrolls near it.
new IntersectionObserver((list, watcher) => {
  if (!list.at(-1).isIntersecting) return;
  watcher.disconnect();
  loadRating();
}, { rootMargin: "300px" }).observe(document.getElementById("board"));
