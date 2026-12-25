// progress.js
// Points and levels. Points are always calculated from the progress, and only the best result of an exam or a game level
// counts. So nothing is counted twice, progress of two devices can be put together, and points never go down.
//   lessons: { "0-3": 1 }     part 4 of lesson 1 is read (numbers of the lists in lessons.js, so keep their order)
//   exams:   { voorrang: 42 } most right answers in one exam
//   best:    { 0: 1750 }      best score per game level, stars: { 0: 3 }
//   signs:   { 0: 900 }       the same for the sign game (signgame.js), signStars: { 0: 3 }
//   daily:   { "2026-12-25": 8 } right answers in the daily challenge, bonus: { 7: 1 } streaks that gave a bonus (daily.js)

const POINTS = { part: 2, answer: 5, game: 1 / 10, bonus: 10 }; // per lesson part, per right answer, per game point, per streak bonus
const LEVEL_FROM = [0, 40, 100, 200, 350, 550, 800, 1150, 1600, 2200]; // points where each level starts

const POINT_TEXT = {
  ar: { points: "نقطة", level: "المستوى", up: "وصلت إلى المستوى" },
  nl: { points: "punten", level: "Niveau", up: "Je bent nu op niveau" }
};

const KINDS = ["lessons", "exams", "best", "stars", "signs", "signStars", "daily", "bonus"];
const emptyProgress = () => ({ lessons: {}, exams: {}, best: {}, stars: {}, signs: {}, signStars: {}, daily: {}, bonus: {} });

// Puts progress together: the highest number of every item wins. Anything that is not a positive number is left out.
function mergeProgress(...list) {
  const all = emptyProgress();
  for (const p of list) for (const kind of KINDS) for (const [key, n] of Object.entries(p?.[kind] || {}))
    if (Number.isFinite(n) && n > 0) all[kind][key] = Math.max(all[kind][key] || 0, Math.floor(n));
  return all;
}

function pointsOf(p) {
  const sum = (kind, each) => Object.values(p[kind]).reduce((total, n) => total + each(n), 0);
  return sum("lessons", () => POINTS.part) + sum("exams", n => n * POINTS.answer) + sum("best", n => Math.floor(n * POINTS.game)) + sum("signs", n => Math.floor(n * POINTS.game))
    + sum("daily", n => n * POINTS.answer) + sum("bonus", () => POINTS.bonus);
}

function levelOf(points) {
  const level = LEVEL_FROM.filter(from => points >= from).length;
  const from = LEVEL_FROM[level - 1], to = LEVEL_FROM[level] ?? null; // null: the highest level
  return { level, to, share: to === null ? 1 : (points - from) / (to - from) };
}

/* ---------- Saved on this device ---------- */

function readStore(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}
function writeStore(key, value) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

// Progress without an account and progress of the signed-in user are kept apart, so on a shared device
// nobody gets the points of someone else. Before there were points, the scores of the game were saved under "game".
let guest = mergeProgress(readStore("progress") || readStore("game"));
if (pointsOf(guest)) writeStore("progress", guest);
let account = readStore("account"); // { uid, nickname, progress } while someone is signed in
if (account) account = { uid: account.uid, nickname: account.nickname, progress: mergeProgress(account.progress), mistakes: account.mistakes, streak: account.streak, extra: account.extra || {} };

const activeProgress = () => account ? account.progress : guest;
function saveProgress() {
  writeStore("progress", guest);
  writeStore("account", account);
}

// Every change of the progress goes through here: record("exams", "voorrang", 42).
function record(kind, key, n) {
  const p = activeProgress();
  if (!(n > (p[kind][key] || 0))) return;
  const before = pointsOf(p);
  p[kind][key] = n;
  saveProgress();
  const after = pointsOf(p);
  if (after > before) {
    const txt = POINT_TEXT[document.documentElement.lang] || POINT_TEXT.nl;
    const { level } = levelOf(after);
    showToast(`+${after - before} ${txt.points}` + (level > levelOf(before).level ? ` · ${txt.up} ${level}` : ""));
  }
  document.dispatchEvent(new Event("progress"));
}

let toastTimer = 0;
function showToast(text) {
  const toast = document.getElementById("toast");
  toast.textContent = text;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

/* ---------- Lessons: a part counts when its end has been on the screen for three seconds ---------- */

let partWatcher = null;
function watchParts(lesson) {
  partWatcher?.disconnect();
  const timers = new Map();
  partWatcher = new IntersectionObserver(list => list.forEach(({ target, isIntersecting }) => {
    clearTimeout(timers.get(target));
    if (isIntersecting) timers.set(target, setTimeout(() => {
      if (!document.hidden && target.isConnected) record("lessons", target.dataset.part, 1);
    }, 3000));
  }));
  document.querySelectorAll("#v-lessons article.card").forEach((card, k) => {
    const end = card.lastElementChild;
    end.dataset.part = `${lesson}-${k}`;
    partWatcher.observe(end);
  });
}
