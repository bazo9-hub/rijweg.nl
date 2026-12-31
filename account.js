// account.js
// Accounts and the leaderboard, with Firebase (settings: firebase-config.js). The site works without it:
// Firebase is only loaded when it is needed, and points always count on the device first (progress.js).
//   users/{uid}:       private. nickname, points, lessons, exams, best, stars, mistakes, streak, extra (own.js) and the other kinds of progress.js
//   leaderboard/{uid}: public.  exactly nickname and points

const FIREBASE_CDN = "https://www.gstatic.com/firebasejs/10.14.1/";
const MAX_STEP = 500; // most points in one update of the leaderboard

const ACCOUNT_TEXT = {
  ar: {
    title: "حسابي", intro: "الحساب اختياري. تحفظ به نقاطك وتظهر في لوحة المتصدرين.",
    signUp: "إنشاء حساب", signIn: "تسجيل الدخول", signOut: "تسجيل الخروج", reset: "نسيت كلمة السر؟",
    hello: "أهلاً",
    toSignIn: "لديك حساب؟ سجّل الدخول", toSignUp: "ليس لديك حساب؟ أنشئ حساباً", back: "رجوع إلى تسجيل الدخول",
    resetTitle: "كلمة سر جديدة", resetText: "اكتب بريدك الإلكتروني، ونرسل لك رابطاً لاختيار كلمة سر جديدة.", resetSend: "أرسل الرابط",
    resetDone: "إذا كان هناك حساب بهذا البريد، ستصلك رسالة. انظر أيضاً في البريد غير المرغوب فيه.",
    email: "البريد الإلكتروني", password: "كلمة السر", passwordHint: "6 أحرف على الأقل",
    nickname: "الاسم المستعار", nicknameHint: "من 3 إلى 20 حرفاً. يراه الجميع مع نقاطك، فلا تكتب اسمك الكامل.",
    nicknameTitle: "اختر اسماً مستعاراً", nicknameSave: "احفظ الاسم",
    take: n => `أضف ${n} نقطة من هذا الجهاز إلى حسابي`, privacy: "ماذا نحفظ؟ اقرأ سياسة الخصوصية",
    devicePoints: "نقاطك على هذا الجهاز", yourPoints: "نقاطك", next: n => `بقي ${n} نقطة للمستوى التالي`, top: "وصلت إلى أعلى مستوى",
    rules: "كيف تجمع النقاط؟",
    ruleList: ["قراءة جزء من درس: نقطتان، مرة واحدة لكل جزء.", "الامتحان: 5 نقاط لكل إجابة صحيحة. تُحسب أفضل نتيجة لك في كل امتحان.", "اللعبة: نقطة واحدة لكل 10 نقاط لعب. تُحسب أفضل نتيجة لك في كل مستوى تكمله.", "التحدي اليومي: 5 نقاط لكل إجابة صحيحة، مرة واحدة في اليوم. و10 نقاط إضافية عندما تصل سلسلتك إلى 7 ثم 30 ثم 100 يوم."],
    saved: "كل شيء محفوظ في حسابك.", saving: "جارٍ الحفظ…", retry: "حاول مرة أخرى", loading: "جارٍ التحميل…", busy: "لحظة من فضلك…",
    signOutAnyway: "لم نتمكن من حفظ آخر نقاطك. إذا خرجت الآن ستفقدها. هل تريد الخروج؟",
    remove: "احذف حسابي", removeText: "نحذف اسمك المستعار ونقاطك وتقدمك، ثم حسابك وبريدك الإلكتروني. لا يمكن التراجع عن ذلك.",
    removeSure: "اكتب كلمة السر للتأكيد", removeNow: "احذف حسابي نهائياً", cancel: "إلغاء", removed: "تم حذف حسابك وبياناتك.",
    boardEmpty: "لا يوجد لاعبون بعد. كن الأول!", boardError: "تعذّر تحميل لوحة المتصدرين. تحقق من الإنترنت وحاول مرة أخرى.",
    you: "أنت", join: "أنشئ حساباً وشارك", mine: "حسابي", place: "المركز"
  },
  nl: {
    title: "Mijn account", intro: "Een account is niet verplicht. Je bewaart er je punten mee en komt op de ranglijst.",
    signUp: "Account maken", signIn: "Inloggen", signOut: "Uitloggen", reset: "Wachtwoord vergeten?",
    hello: "Welkom",
    toSignIn: "Heb je al een account? Log in", toSignUp: "Nog geen account? Maak er een", back: "Terug naar inloggen",
    resetTitle: "Nieuw wachtwoord", resetText: "Vul je e-mailadres in. We sturen je een link om een nieuw wachtwoord te kiezen.", resetSend: "Stuur de link",
    resetDone: "Als er een account is met dit e-mailadres, krijg je een e-mail. Kijk ook bij je ongewenste e-mail.",
    email: "E-mailadres", password: "Wachtwoord", passwordHint: "Minstens 6 tekens",
    nickname: "Bijnaam", nicknameHint: "3 tot 20 tekens. Iedereen ziet deze naam met je punten, dus gebruik niet je volledige naam.",
    nicknameTitle: "Kies een bijnaam", nicknameSave: "Bijnaam bewaren",
    take: n => `Voeg ${n} punten van dit apparaat toe aan mijn account`, privacy: "Wat bewaren we? Lees het privacybeleid",
    devicePoints: "Je punten op dit apparaat", yourPoints: "Je punten", next: n => `Nog ${n} punten tot het volgende niveau`, top: "Je hebt het hoogste niveau",
    rules: "Hoe verdien je punten?",
    ruleList: ["Een deel van een les lezen: 2 punten, één keer per deel.", "Examen: 5 punten per goed antwoord. Je beste resultaat per examen telt.", "Spel: 1 punt per 10 spelpunten. Je beste score telt, per level dat je haalt.", "Dagelijkse uitdaging: 5 punten per goed antwoord, één keer per dag. Haalt je reeks 7, 30 en 100 dagen, dan krijg je elke keer 10 punten extra."],
    saved: "Alles is bewaard in je account.", saving: "Bezig met bewaren…", retry: "Probeer opnieuw", loading: "Laden…", busy: "Een moment…",
    signOutAnyway: "Je laatste punten konden niet worden bewaard. Als je nu uitlogt, ben je ze kwijt. Toch uitloggen?",
    remove: "Verwijder mijn account", removeText: "We verwijderen je bijnaam, punten en voortgang, en daarna je account met je e-mailadres. Dit kan niet ongedaan worden gemaakt.",
    removeSure: "Vul je wachtwoord in om te bevestigen", removeNow: "Verwijder definitief", cancel: "Annuleren", removed: "Je account en je gegevens zijn verwijderd.",
    boardEmpty: "Er zijn nog geen spelers. Word de eerste!", boardError: "De ranglijst kon niet worden geladen. Controleer je internet en probeer het opnieuw.",
    you: "jij", join: "Maak een account en doe mee", mine: "Mijn account", place: "Plaats"
  }
};

const ERROR_TEXT = {
  ar: {
    nickname: "الاسم المستعار يجب أن يكون من 3 إلى 20 حرفاً: حروف وأرقام ومسافات ونقطة و - و _ فقط.",
    "auth/email-already-in-use": "يوجد حساب بهذا البريد. سجّل الدخول أو اطلب كلمة سر جديدة.",
    "auth/invalid-email": "البريد الإلكتروني غير صحيح.", "auth/missing-email": "اكتب بريدك الإلكتروني.",
    "auth/weak-password": "كلمة السر ضعيفة. استعمل 6 أحرف على الأقل.", "auth/missing-password": "اكتب كلمة السر.",
    "auth/invalid-credential": "البريد الإلكتروني أو كلمة السر غير صحيحة.",
    "auth/too-many-requests": "محاولات كثيرة. انتظر قليلاً ثم حاول مرة أخرى.",
    "auth/network-request-failed": "لا يوجد اتصال. تحقق من الإنترنت وحاول مرة أخرى.",
    "auth/user-disabled": "هذا الحساب موقوف.", "auth/operation-not-allowed": "التسجيل بالبريد الإلكتروني غير متاح حالياً.",
    "permission-denied": "رفض الخادم حفظ البيانات. نقاطك ما زالت على هذا الجهاز.",
    other: "حدث خطأ. حاول مرة أخرى."
  },
  nl: {
    nickname: "Een bijnaam heeft 3 tot 20 tekens: alleen letters, cijfers, spaties, punt, - en _.",
    "auth/email-already-in-use": "Er is al een account met dit e-mailadres. Log in of vraag een nieuw wachtwoord aan.",
    "auth/invalid-email": "Dit e-mailadres klopt niet.", "auth/missing-email": "Vul je e-mailadres in.",
    "auth/weak-password": "Dit wachtwoord is te zwak. Gebruik minstens 6 tekens.", "auth/missing-password": "Vul je wachtwoord in.",
    "auth/invalid-credential": "Het e-mailadres of wachtwoord klopt niet.",
    "auth/too-many-requests": "Te veel pogingen. Wacht even en probeer het opnieuw.",
    "auth/network-request-failed": "Geen verbinding. Controleer je internet en probeer het opnieuw.",
    "auth/user-disabled": "Dit account is geblokkeerd.", "auth/operation-not-allowed": "Een account met e-mail kan nu niet worden gemaakt.",
    "permission-denied": "De server weigerde het bewaren. Je punten staan nog op dit apparaat.",
    other: "Er ging iets mis. Probeer het opnieuw."
  }
};
// Different codes with the same message.
const SAME_ERROR = {
  "auth/wrong-password": "auth/invalid-credential", "auth/user-not-found": "auth/invalid-credential", "auth/invalid-login-credentials": "auth/invalid-credential",
  "auth/password-does-not-meet-requirements": "auth/weak-password", unavailable: "auth/network-request-failed", "deadline-exceeded": "auth/network-request-failed",
  "firestore/permission-denied": "permission-denied", "firestore/unavailable": "auth/network-request-failed"
};
function errorText(error) {
  const txt = ERROR_TEXT[currentLang()];
  const code = error instanceof TypeError || !navigator.onLine ? "auth/network-request-failed" : error?.code;
  return txt[SAME_ERROR[code] || code] || txt.other;
}

const accountText = () => ACCOUNT_TEXT[currentLang()];
// Nicknames come from other people: never put them in the page as HTML.
const safe = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
function cleanNickname(text) {
  const name = text.normalize("NFC").trim().replace(/\s+/g, " ");
  if (name.length < 3 || name.length > 20 || !/^[\p{L}\p{M}\p{N} ._-]+$/u.test(name)) throw { code: "nickname" };
  return name;
}

/* ---------- Loading Firebase ---------- */

let databaseParts = null, authParts = null;

function loadDatabase() {
  databaseParts ||= (async () => {
    const [app, store] = await Promise.all([import(FIREBASE_CDN + "firebase-app.js"), import(FIREBASE_CDN + "firebase-firestore-lite.js")]);
    const site = app.initializeApp(firebaseConfig);
    return { ...store, site, db: store.getFirestore(site) };
  })().catch(e => { databaseParts = null; throw e; });
  return databaseParts;
}

function loadAuth() {
  authParts ||= (async () => {
    const [{ site }, auth] = await Promise.all([loadDatabase(), import(FIREBASE_CDN + "firebase-auth.js")]);
    // Only email and password: without the parts for pop-ups, which would load more scripts from Google.
    const login = auth.initializeAuth(site, { persistence: [auth.indexedDBLocalPersistence, auth.browserLocalPersistence] });
    return { ...auth, login };
  })().catch(e => { authParts = null; throw e; });
  return authParts;
}

/* ---------- Signing in and out ---------- */

let user = null;          // the Firebase user
let authState = "idle";   // idle, loading, ready or failed
let mode = "signUp";      // the form without an account: signUp, signIn or reset
let removing = false;     // the form to delete the account is open
let notice = null;        // { text, error } above the form
let working = false;      // a form is being sent
let saveState = "saved";  // saved, saving or an error
let needsNickname = false;
let newNickname = null, takeDevice = false; // chosen in the form, used once the user is signed in

async function startAuth() {
  if (authState === "loading" || authState === "ready") return;
  authState = "loading";
  notice = null;
  renderAccount();
  try {
    const auth = await loadAuth();
    auth.onAuthStateChanged(auth.login, userChanged);
  } catch (e) {
    authState = "failed";
    notice = { text: () => errorText(e), error: true };
    renderAccount();
  }
}

function userChanged(next) {
  user = next;
  authState = "ready";
  needsNickname = false;
  const previousUid = account?.uid;
  if (!user) {
    if (account) drill = daily = null; // they belong to the account
    account = null;
    document.dispatchEvent(new Event("mistakes"));
    document.dispatchEvent(new Event("daily"));
    document.dispatchEvent(new CustomEvent("own", { detail: Object.keys(OWN) }));
  }
  else {
    if (account?.uid !== user.uid) account = { uid: user.uid, nickname: "", progress: emptyProgress(), mistakes: {}, streak: mergeStreak(), extra: {} };
    if (previousUid !== user.uid) drill = daily = null;
    takeDeviceMistakes();
    takeDeviceStreak();
    takeDeviceOwn();
    if (takeDevice) takeDevicePoints();
    if (newNickname) account.nickname = newNickname;
    newNickname = null;
    takeDevice = false;
  }
  saveProgress();
  document.dispatchEvent(new Event("progress"));
  redrawLevels();
  renderAccount();
  renderBoard();
  sync();
  document.dispatchEvent(new Event("accountready"));
}

// The list of game levels shows the scores of the player. A game that is being played is left alone.
function redrawLevels() {
  if (!run) renderGame();
}

// The points of this device move to the account, so they cannot be added to a second account.
// The daily challenge gives points once. So for a day that was already saved, that result stays.
function keepFirstDaily(progress, first) {
  Object.assign(progress.daily, mergeProgress(first).daily);
}
document.addEventListener("daily", renderHello);

function takeDevicePoints() {
  const own = account.progress;
  account.progress = mergeProgress(account.progress, guest);
  keepFirstDaily(account.progress, own);
  guest = emptyProgress();
  saveProgress();
}

/* ---------- Saving in Firestore ---------- */

let syncing = null, syncTimer = 0, stopSync = false;

// Saves one at a time. Gives true when everything is saved.
function sync() {
  clearTimeout(syncTimer);
  syncing = (syncing || Promise.resolve()).then(async () => {
    if (!user || stopSync) return true;
    const uid = user.uid;
    saveState = "saving";
    renderSaveState();
    try {
      await saveUser(uid);
      saveState = "saved";
    } catch (e) {
      saveState = e;
    }
    if (user?.uid === uid) renderSaveState();
    return saveState === "saved";
  });
  return syncing;
}

async function saveUser(uid) {
  const f = await loadDatabase();
  const own = f.doc(f.db, "users", uid), board = f.doc(f.db, "leaderboard", uid);
  const mine = () => account?.uid === uid;
  const result = await f.runTransaction(f.db, async tx => {
    const snap = await tx.get(own);
    if (!mine()) return null;
    const old = snap.exists() ? snap.data() : {};
    const nickname = old.nickname || account.nickname;
    if (!nickname) return { nickname: "" };
    const progress = mergeProgress(old, account.progress);
    keepFirstDaily(progress, old);
    const mistakes = mergeMistakes(old.mistakes, account.mistakes);
    const streak = mergeStreak(old.streak, account.streak);
    const extra = mergeOwn(old.extra, account.extra);
    const data = { nickname, points: pointsOf(progress), ...progress, mistakes, streak, extra };
    const same = textOf(old.extra || {}) === textOf(extra) && old.streak && sameStreak(mergeStreak(old.streak), streak) && old.mistakes && sameMistakes(old.mistakes, mistakes) && old.nickname === nickname && old.points === data.points && KINDS.every(k =>
      Object.keys(old[k] || {}).length === Object.keys(data[k]).length && Object.entries(data[k]).every(([key, n]) => old[k]?.[key] === n));
    if (!same) tx.set(own, data);
    return { nickname, progress, mistakes, streak, extra };
  });
  if (!result || !mine()) return;
  if (needsNickname !== !result.nickname) {
    needsNickname = !result.nickname;
    renderAccount();
  }
  if (needsNickname) return;
  const before = pointsOf(account.progress), hadName = account.nickname === result.nickname;
  account.nickname = result.nickname;
  account.progress = mergeProgress(account.progress, result.progress); // new points may have come in meanwhile
  keepFirstDaily(account.progress, result.progress);
  const extra = mergeOwn(result.extra, account.extra);
  if (textOf(extra) !== textOf(account.extra)) {
    account.extra = extra;
    saveOwn(...Object.keys(OWN));
  }
  const streak = mergeStreak(result.streak, account.streak);
  if (!sameStreak(streak, account.streak)) {
    account.streak = streak;
    saveStreak();
  }
  giveBonus();
  const mistakes = mergeMistakes(account.mistakes, result.mistakes);
  if (!sameMistakes(mistakes, account.mistakes)) {
    account.mistakes = mistakes;
    saveMistakes();
  }
  saveProgress();
  if (!hadName || pointsOf(account.progress) !== before) { renderAccount(); redrawLevels(); }
  await savePoints(f, board, result.nickname, pointsOf(result.progress));
  boardRows = null;
  if (boardSeen) loadBoard();
}

// The public points only go up, with at most 500 in one update.
async function savePoints(f, board, nickname, target) {
  for (let done = false; !done;) {
    done = await f.runTransaction(f.db, async tx => {
      const snap = await tx.get(board);
      if (stopSync) return true;
      if (!snap.exists()) { tx.set(board, { nickname, points: 0 }); return target === 0; }
      const now = snap.data().points;
      if (now >= target) return true;
      const points = Math.min(target, now + MAX_STEP);
      tx.update(board, { points });
      return points === target;
    });
  }
}

document.addEventListener("progress", () => {
  renderPoints();
  if (!user) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(sync, 3000);
});
for (const event of ["mistakes", "daily", "own"]) document.addEventListener(event, () => {
  if (!user) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(sync, 3000);
});
window.addEventListener("online", () => user && sync());

/* ---------- The account page ---------- */

const accountBox = document.getElementById("v-account");

function pointsBlock() {
  const txt = accountText(), points = pointsOf(activeProgress()), { level, to, share } = levelOf(points);
  return `
    <p class="small">${account ? txt.yourPoints : txt.devicePoints}</p>
    <p class="a-points"><strong>${points}</strong> <span>${POINT_TEXT[currentLang()].points}</span><span class="a-level">${POINT_TEXT[currentLang()].level} ${level}</span></p>
    <div class="progress" role="progressbar" aria-label="${POINT_TEXT[currentLang()].level} ${level}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(share * 100)}"><div style="width:${share * 100}%"></div></div>
    <p class="small">${to === null ? txt.top : txt.next(to - points)}</p>`;
}
function renderPoints() {
  const box = document.getElementById("aPoints");
  if (box) box.innerHTML = pointsBlock();
  renderHello();
}

function renderSaveState() {
  const box = document.getElementById("aSave");
  if (!box) return;
  const txt = accountText(), error = typeof saveState !== "string";
  box.className = error ? "a-notice error" : "small";
  box.innerHTML = error ? `${errorText(saveState)} <button class="link" id="aRetry">${txt.retry}</button>` : txt[saveState];
  document.getElementById("aRetry")?.addEventListener("click", sync);
}

const field = (id, type, label, auto, hint = "", more = "") => `
  <label class="a-field"><span>${label}</span>
  <input id="${id}" type="${type}" autocomplete="${auto}" required ${more} ${hint ? `aria-describedby="${id}Hint"` : ""}>
  ${hint ? `<span class="small" id="${id}Hint">${hint}</span>` : ""}</label>`;
const emailField = () => field("aEmail", "email", accountText().email, "email", "", 'dir="ltr"');
const passwordField = (auto, hint, label) => field("aPassword", "password", label || accountText().password, auto, hint, 'dir="ltr"');
const nicknameField = () => field("aNickname", "text", accountText().nickname, "nickname", accountText().nicknameHint, 'minlength="3" maxlength="20"');
const sendButton = (label, kind = "accent") => `<button class="btn ${kind}" ${working ? "disabled" : ""}>${working ? accountText().busy : label}</button>`;

function accountForm() {
  const txt = accountText(), points = pointsOf(guest);
  if (mode === "reset") return `
    <h2>${txt.resetTitle}</h2><p>${txt.resetText}</p>
    <form id="aForm" novalidate>${emailField()}${sendButton(txt.resetSend)}</form>
    <button class="link" data-mode="signIn">${txt.back}</button>`;
  const up = mode === "signUp";
  return `
    <h2>${up ? txt.signUp : txt.signIn}</h2>
    <form id="aForm" novalidate>
      ${up ? nicknameField() : ""}${emailField()}${passwordField(up ? "new-password" : "current-password", up ? txt.passwordHint : "")}
      ${points ? `<label class="a-check"><input type="checkbox" id="aTake" ${up ? "checked" : ""}> <span>${txt.take(points)}</span></label>` : ""}
      ${sendButton(up ? txt.signUp : txt.signIn)}
    </form>
    <p class="a-links"><button class="link" data-mode="${up ? "signIn" : "signUp"}">${up ? txt.toSignIn : txt.toSignUp}</button>
    ${up ? "" : `<button class="link" data-mode="reset">${txt.reset}</button>`}
    <button class="link" data-page="privacy">${txt.privacy}</button></p>`;
}

function accountSignedIn() {
  const txt = accountText(), points = pointsOf(guest);
  if (needsNickname) return `
    <h2>${txt.nicknameTitle}</h2>
    <form id="aForm" novalidate>${nicknameField()}${sendButton(txt.nicknameSave)}</form>
    <p><button class="link" id="aOut">${txt.signOut}</button></p>${removeBlock()}`;
  return `
    <h2><bdi>${safe(account.nickname) || "…"}</bdi></h2>
    <p class="small" dir="ltr">${safe(user.email || "")}</p>
    <p id="aSave" role="status"></p>
    ${points ? `<button class="btn accent" id="aAdd">${txt.take(points)}</button>` : ""}
    <button class="btn ghost" id="aOut" ${working ? "disabled" : ""}>${txt.signOut}</button>
    ${removeBlock()}`;
}

function removeBlock() {
  const txt = accountText();
  return `
    <div class="a-remove">
      ${removing ? `<h3>${txt.remove}</h3><p>${txt.removeText}</p>
      <form id="aRemoveForm" novalidate>${passwordField("current-password", "", txt.removeSure)}
      ${sendButton(txt.removeNow, "danger")}<button type="button" class="btn ghost" id="aCancel">${txt.cancel}</button></form>`
      : `<button class="btn danger" id="aRemove">${txt.remove}</button>`}
    </div>`;
}

function renderAccount() {
  const txt = accountText();
  // What is already filled in stays there, also when the language changes. Focus stays at the same field.
  const filled = [...accountBox.querySelectorAll("input")].map(i => [i.id, i.type === "checkbox" ? i.checked : i.value]);
  const focus = accountBox.contains(document.activeElement) ? document.activeElement.id : "";
  const main = authState === "ready" ? (user ? accountSignedIn() : accountForm())
    : authState === "failed" ? `<button class="btn accent" id="aLoad">${txt.retry}</button>` : `<p>${txt.loading}</p>`;
  accountBox.innerHTML = `
    <h1>${txt.title}</h1>${user ? "" : `<p>${txt.intro}</p>`}
    <button class="card m-entry" data-page="daily">${icon("flame")}<span>${t("navDaily")}</span><span class="m-badge" data-streak></span></button>
    <button class="card m-entry" data-page="mistakes">${icon("mistakes")}<span>${t("navMistakes")}</span><span class="m-badge" data-mistakes></span></button>
    <div class="e-box" id="accountCountdown"></div>
    <div class="a-page">
      <div class="card">
        ${notice ? `<p class="a-notice ${notice.error ? "error" : ""}" role="${notice.error ? "alert" : "status"}">${notice.text()}</p>` : ""}
        ${main}
      </div>
      <div class="card"><div id="aPoints">${pointsBlock()}</div>
        <h3>${txt.rules}</h3><ul>${txt.ruleList.map(r => `<li>${r}</li>`).join("")}</ul>
      </div>
    </div>
    <div class="card" id="myCar"></div>
    <div class="card" id="badges"></div>
    <div class="card" id="certificate"></div>`;
  renderMyCar();
  renderBadges();
  renderCertificate();
  renderCountdown();
  filled.forEach(([id, value]) => {
    const input = document.getElementById(id);
    if (input) input[input.type === "checkbox" ? "checked" : "value"] = value;
  });
  if (focus) document.getElementById(focus)?.focus({ preventScroll: true });
  renderSaveState();
  renderHello();
  renderMistakeCounts();
  renderDailyEntries();
  const on = (id, event, work) => document.getElementById(id)?.addEventListener(event, work);
  accountBox.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => openForm(b.dataset.mode)));
  accountBox.querySelectorAll("[data-page]").forEach(b => b.addEventListener("click", () => goTo(b.dataset.page)));
  on("aLoad", "click", () => { notice = null; startAuth(); });
  on("aForm", "submit", e => { e.preventDefault(); send(user ? "nickname" : mode); });
  on("aRemoveForm", "submit", e => { e.preventDefault(); send("remove"); });
  on("aRemove", "click", () => { removing = true; notice = null; renderAccount(); document.getElementById("aPassword").focus(); });
  on("aCancel", "click", () => { removing = false; notice = null; renderAccount(); document.getElementById("aRemove").focus(); });
  on("aAdd", "click", () => { takeDevicePoints(); renderAccount(); redrawLevels(); sync(); });
  on("aOut", "click", () => send("signOut"));
}

function openForm(name) {
  mode = name;
  notice = null;
  renderAccount();
  accountBox.querySelector("form input")?.focus({ preventScroll: true });
}

const SEND = {
  async signUp(auth, get) {
    newNickname = cleanNickname(get("aNickname"));
    takeDevice = !!get("aTake");
    await auth.createUserWithEmailAndPassword(auth.login, get("aEmail").trim(), get("aPassword"));
  },
  async signIn(auth, get) {
    takeDevice = !!get("aTake");
    await auth.signInWithEmailAndPassword(auth.login, get("aEmail").trim(), get("aPassword"));
  },
  async reset(auth, get) {
    auth.login.languageCode = currentLang() === "ckb" ? "en" : currentLang(); // the email service does not know Kurdish
    try {
      await auth.sendPasswordResetEmail(auth.login, get("aEmail").trim());
    } catch (e) {
      if (e.code !== "auth/user-not-found") throw e; // do not tell strangers who has an account
    }
    mode = "signIn";
    return "resetDone";
  },
  async nickname(auth, get) {
    account.nickname = cleanNickname(get("aNickname"));
    saveProgress();
    if (!await sync()) throw saveState;
  },
  async signOut(auth) {
    if (!needsNickname && !await sync() && !confirm(accountText().signOutAnyway)) return;
    await auth.signOut(auth.login);
    mode = "signIn";
  },
  // The password is checked first, so the account can really be deleted after its documents are gone.
  async remove(auth, get) {
    const who = auth.login.currentUser;
    await auth.reauthenticateWithCredential(who, auth.EmailAuthProvider.credential(who.email, get("aPassword")));
    stopSync = true;
    try {
      await syncing;
      const f = await loadDatabase();
      await f.deleteDoc(f.doc(f.db, "leaderboard", who.uid));
      await f.deleteDoc(f.doc(f.db, "users", who.uid));
      // The stars for the site. If the database rules do not allow it, the account is still deleted.
      await f.deleteDoc(f.doc(f.db, "ratings", who.uid)).catch(e => { if (e.code !== "permission-denied") throw e; });
      await auth.deleteUser(who);
    } finally {
      stopSync = false;
    }
    removing = false;
    mode = "signUp";
    boardRows = null;
    if (boardSeen) loadBoard();
    return "removed";
  }
};

async function send(name) {
  if (working) return;
  const values = Object.fromEntries([...accountBox.querySelectorAll("input")].map(i => [i.id, i.type === "checkbox" ? i.checked : i.value]));
  notice = null;
  try {
    const work = loadAuth().then(auth => SEND[name](auth, id => values[id] || ""));
    working = true;
    accountBox.querySelectorAll("form button:not([type=button]), #aOut").forEach(b => { b.disabled = true; });
    const done = await work;
    if (done) notice = { text: () => accountText()[done] };
  } catch (e) {
    newNickname = null;
    takeDevice = false;
    notice = { text: () => errorText(e), error: true };
  }
  working = false;
  renderAccount();
}

/* ---------- The welcome for someone who is signed in ---------- */

const helloBox = document.getElementById("hello"), helloBtn = document.getElementById("helloBtn");
const helloMenu = document.getElementById("helloMenu"), menuHello = document.getElementById("menuHello");

// The nickname always comes from the account. Until it is known, the page looks the same as without an account.
function renderHello() {
  const name = account?.nickname, homeHello = document.getElementById("homeHello");
  helloBox.hidden = menuHello.hidden = homeHello.hidden = !name;
  document.getElementById("accountBtn").hidden = !!name;
  document.documentElement.classList.toggle("signed-in", !!name);
  if (!name) return openHello(false);
  const { level } = levelOf(pointsOf(account.progress));
  const line = `<span class="hello-name">${accountText().hello} <bdi title="${safe(name)}">${safe(name)}</bdi></span> <span class="hello-row">${carPicture(myCar())}<span class="hello-level">${POINT_TEXT[currentLang()].level} ${level}</span><span class="hello-streak" role="img" aria-label="${streakLabel()}">${streakBadge()}</span></span>`;
  [helloBtn, homeHello, menuHello.querySelector("p")].forEach(el => { el.innerHTML = line; });
  document.querySelectorAll("[data-signout]").forEach(b => { b.textContent = accountText().signOut; b.disabled = working; });
}

function openHello(open) {
  helloMenu.hidden = !open;
  helloBtn.setAttribute("aria-expanded", String(open));
}

helloBtn.addEventListener("click", () => {
  openMenu(false);
  openHello(helloMenu.hidden);
});
helloMenu.addEventListener("click", () => openHello(false));
document.addEventListener("click", e => { if (!helloBox.contains(e.target)) openHello(false); });
helloBox.addEventListener("focusout", e => { if (e.relatedTarget && !helloBox.contains(e.relatedTarget)) openHello(false); });
helloBox.addEventListener("keydown", e => {
  if (e.key !== "Escape" || helloMenu.hidden) return;
  openHello(false);
  helloBtn.focus();
});

// Right after the page loads, the login may still be loading. Wait for it, so the last points are saved first.
async function signOutHere() {
  if (authState !== "ready") {
    const ready = new Promise(done => document.addEventListener("accountready", done, { once: true }));
    await startAuth();
    if (authState === "failed") return goTo("account"); // the message is shown there
    await ready;
  }
  if (!user) return;
  await send("signOut");
  if (notice?.error) return goTo("account");
  if (!user) {
    openMenu(false);
    [document.getElementById("accountBtn"), menuBtn].find(b => b.offsetWidth)?.focus({ preventScroll: true });
  }
}
document.querySelectorAll("[data-signout]").forEach(b => b.addEventListener("click", signOutHere));

/* ---------- The leaderboard on the home page ---------- */

let boardRows = null, boardSeen = false, boardFailed = false, boardLoading = false;

async function loadBoard() {
  if (boardLoading) return;
  boardLoading = true;
  boardFailed = false;
  renderBoard();
  try {
    const f = await loadDatabase();
    const list = await f.getDocs(f.query(f.collection(f.db, "leaderboard"), f.orderBy("points", "desc"), f.limit(10)));
    boardRows = list.docs.map(d => ({ uid: d.id, nickname: String(d.data().nickname).slice(0, 20), points: Math.floor(Number(d.data().points)) || 0 }));
  } catch {
    boardFailed = true;
  }
  boardLoading = false;
  renderBoard();
}

function renderBoard() {
  const txt = accountText(), points = POINT_TEXT[currentLang()].points;
  document.getElementById("joinBtn").textContent = account ? txt.mine : txt.join;
  const me = r => r.uid === account?.uid ? ` <span class="b-you">${txt.you}</span>` : "";
  const box = document.getElementById("board");
  if (boardFailed) box.innerHTML = `<p>${txt.boardError}</p><button class="btn ghost" id="boardRetry">${txt.retry}</button>`;
  else if (!boardRows) box.innerHTML = `<p>${txt.loading}</p>`;
  else if (!boardRows.length) box.innerHTML = `<p>${txt.boardEmpty}</p>`;
  else box.innerHTML = `
    <ol class="podium">${boardRows.slice(0, 3).map((r, i) => `
      <li class="step-${i + 1}"><span class="b-name"><bdi>${safe(r.nickname)}</bdi>${me(r)}</span><span class="b-points">${r.points} ${points}</span>
      <span class="b-step" aria-label="${txt.place} ${i + 1}">${i + 1}</span></li>`).join("")}</ol>
    ${boardRows.length > 3 ? `<ol class="b-list" start="4">${boardRows.slice(3).map((r, i) => `
      <li><span class="b-place">${i + 4}</span><span class="b-name"><bdi>${safe(r.nickname)}</bdi>${me(r)}</span><span class="b-points">${r.points} ${points}</span></li>`).join("")}</ol>` : ""}`;
  document.getElementById("boardRetry")?.addEventListener("click", loadBoard);
}

document.getElementById("joinBtn").addEventListener("click", () => {
  if (!account) { mode = "signUp"; notice = null; renderAccount(); }
  goTo("account");
});
// Loaded when the visitor scrolls near it, so the first screen stays fast.
new IntersectionObserver((list, watcher) => {
  if (!list.at(-1).isIntersecting) return;
  watcher.disconnect();
  boardSeen = true;
  loadBoard();
}, { rootMargin: "300px" }).observe(document.getElementById("board"));

// Firebase login: when the account page opens, or soon after loading for someone who was signed in.
new MutationObserver(() => { if (!accountBox.hidden) startAuth(); }).observe(accountBox, { attributes: true, attributeFilter: ["hidden"] });
if (account) setTimeout(startAuth, 1500);

document.addEventListener("langchange", () => { renderAccount(); renderBoard(); });
