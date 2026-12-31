// home.js
// The home page: a small sample of every section. The car at the top is in car.js.
// The samples come from the game, exams, lessons, questions and words themselves.

const HOME_TEXT = {
  ar: { right: "صحيح!", wrong: "ليس صحيحاً. الجواب الصحيح:" },
  nl: { right: "Goed!", wrong: "Niet goed. Het goede antwoord is:" }
};
const homeBox = document.getElementById("v-home");

/* ---------- The landscape with the windmill: not used now that the car is the hero ---------- */
// To use it again: put <svg id="land" viewBox="0 0 1440 400"> in the page and call renderLand().

function renderLand() {
  const put = (x, y, s, drawing, more = "") => `<g transform="translate(${x} ${y}) scale(${s})" ${more}>${drawing}</g>`;
  const rows = [...Array(17).keys()].map(i => { // rows of tulips, towards one point on the horizon
    const x = 380 + i * 80, far = 1010 + (x - 1010) * .16;
    return `<path class="${i % 2 ? "tulips" : "leaves"}" d="M${x},400H${x + 80}L${far + 12.8},282H${far}Z"/>`;
  }).join("");
  const sail = [0, 90, 180, 270].map(a => `<g transform="rotate(${a})"><path d="M0,0V-104" stroke="#4b2e1f" stroke-width="4"/><path d="M2,-100H20V-22H2M2,-80H20M2,-61H20M2,-42H20M11,-100V-22" fill="none" stroke="#f3ead9" stroke-width="2.4"/></g>`).join("");
  document.getElementById("land").innerHTML = `
    <circle class="land-sun" cx="1010" cy="196" r="46"/>
    <path class="land-far" d="M0,270V236Q90,214 180,232T380,226T590,236T800,224T1010,236T1230,222T1440,234V270Z"/>
    ${[[820, .24], [868, .28], [914, .22]].map(([x, s], k) => put(x, 264, s, DRAW.poplar({ k }))).join("")}
    ${[1282, 1336, 1390].map((x, k) => put(x, 264, .18, DRAW.house({ k }))).join("")}
    <rect class="land-dike" y="262" width="1440" height="22"/>
    <g transform="translate(1150 266)">
      <path d="M-40,0-25,-118H25L40,0Z" fill="#7a4a35"/><path d="M0,0V-118H25L40,0Z" fill="#000" opacity=".14"/>
      <path d="M-46,-44H46" stroke="#f3ead9" stroke-width="5"/><path d="M-27,-118Q0,-152 27,-118Z" fill="#22314a"/>
      <rect x="-9" y="-28" width="18" height="28" rx="2" fill="#f3ead9"/><rect x="-7" y="-92" width="14" height="18" rx="2" fill="var(--win)"/>
      <g transform="translate(0 -126)"><g class="sails">${sail}</g><circle r="6" fill="#ff7a1a"/></g>
    </g>
    <g class="rider">${put(0, 272, .26, `<g transform="scale(-1 1)">${DRAW.bikeSide()}</g>`)}</g>
    <rect class="leaves" y="282" width="1440" height="118"/>${rows}`;
}

/* ---------- The game: a second scene, only for this page ---------- */

// The drawing code of the game works with one scene at a time: this puts ours in its place for a moment.
let preview = null;
function withPreview(work) {
  const own = [stage, parts, world];
  if (preview) [stage, parts, world] = preview;
  work();
  preview = [stage, parts, world];
  [stage, parts, world] = own;
}

const driveBox = document.getElementById("drive");
function buildPreview() {
  const night = document.documentElement.dataset.theme === "dark";
  preview?.[0].remove();
  preview = null;
  withPreview(() => {
    buildStage(LEVELS[night ? 4 : 2]);
    addEvent({ moving: 1, who: [
      ["carRear", 165, 3.8, 0, { c: "#e8edf5" }],
      ["carFront", -165, 7, 0, { c: "#b94a48", beam: night && 1 }],
      ["bikeRear", 285, 6, 0]
    ] });
    Object.assign(world.event, { lead: 0, near: .5 });
    drawWorld();
  });
  showPreview();
}

function movePreview(dt) {
  world.pos += 2.5 * dt;
  const [front, bike] = [-165, 285].map(x => world.event.who.find(a => a.x === x));
  front.dz = front.dz < .5 ? 11 : front.dz - 3.4 * dt;
  bike.dz = bike.dz < .5 ? 11 : bike.dz - 1.1 * dt;
  world.scenery.forEach(recycle);
  drawWorld();
}

// It only moves while it is on the screen, with at most 30 pictures per second to spare old phones.
let previewFrame = 0, previewTime = 0, previewSeen = false;
function previewStep(now) {
  previewFrame = requestAnimationFrame(previewStep);
  if (now - previewTime < 30) return;
  const dt = Math.min(.08, (now - previewTime) / 1000);
  previewTime = now;
  withPreview(() => movePreview(dt));
}
function showPreview() {
  // The drawings share names for their colours, so only the scene of the open page is in the document.
  if (homeBox.hidden) preview[0].remove();
  else if (!preview[0].isConnected) driveBox.prepend(preview[0]);
  const on = !homeBox.hidden && previewSeen && !document.hidden && !lessMotion.matches;
  preview[0].classList.toggle("still", !on);
  if (on && !previewFrame) previewFrame = requestAnimationFrame(previewStep);
  if (!on && previewFrame) { cancelAnimationFrame(previewFrame); previewFrame = 0; }
}
new IntersectionObserver(list => { previewSeen = list.at(-1).isIntersecting; showPreview(); }).observe(driveBox);
new MutationObserver(showPreview).observe(homeBox, { attributes: true, attributeFilter: ["hidden"] });
new MutationObserver(buildPreview).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
document.addEventListener("visibilitychange", showPreview);
lessMotion.addEventListener("change", showPreview);

/* ---------- Samples of the other sections ---------- */

const sample = EXAMS.find(e => e.id === "borden").questions.find(q => q.img === "D1.svg");
const sampleOrder = shuffled(3);
let sampleAnswer = null;

function renderSample() {
  const lang = currentLang(), txt = HOME_TEXT[lang], told = sampleAnswer !== null;
  document.getElementById("sample").innerHTML = `
    <img src="images/${sample.img}" alt="${sample.q[lang]}" width="112" height="112">
    <h3>${questionText(sample, lang)}</h3>
    ${questionTools(`borden-${SIGN_EXAM.indexOf(sample) + 1}`, sampleOrder)}
    ${sampleOrder.map(k => `<button class="option ${told && k === sample.c ? "correct" : told && k === sampleAnswer ? "wrong" : ""}" data-sample="${k}" aria-pressed="${k === sampleAnswer}">${sample.o[lang][k]}</button>`).join("")}
    <div role="status">${told ? `<p class="explain"><strong>${sampleAnswer === sample.c ? txt.right : `${txt.wrong} ${sample.o[lang][sample.c]}`}</strong><br>${sample.e[lang]}</p>` : ""}</div>`;
  document.querySelectorAll("[data-sample]").forEach(b => b.addEventListener("click", () => {
    sampleAnswer = Number(b.dataset.sample);
    renderSample();
    document.querySelector(`[data-sample="${sampleAnswer}"]`).focus({ preventScroll: true });
  }));
}

function renderHome() {
  const lang = currentLang();
  renderSample();
  document.getElementById("boards").innerHTML = LESSONS.map((l, i) =>
    `<li><button class="board" data-open="${i}"><span>${l.title[lang]}</span>${icon("arrow")}</button></li>`).join("");
  document.querySelectorAll("[data-open]").forEach(b => b.addEventListener("click", () => {
    openLesson(Number(b.dataset.open));
    goTo("lessons");
  }));
  document.getElementById("asks").innerHTML = IMPORTANT.slice(0, 4).map(i =>
    `<details class="card"><summary>${i.q[lang]}</summary><p>${i.a[lang]}</p></details>`).join("");
  document.getElementById("pairs").innerHTML = WORDS.slice(0, 6).map(w =>
    `<li><span lang="nl" dir="ltr">${w.nl}${listenButton([w.nl], true)}</span><span ${langAttr(wordLang())}>${w[wordLang()]}</span></li>`).join("");
}

document.getElementById("startBtn").addEventListener("click", () => { openLesson(0); goTo("lessons"); });

// Parts of the page appear softly the first time they come into view.
const reveal = new IntersectionObserver(list => list.forEach(x => {
  if (!x.isIntersecting) return;
  x.target.classList.add("seen");
  reveal.unobserve(x.target);
}), { rootMargin: "0px 0px -8% 0px" });
document.querySelectorAll(".reveal").forEach(el => reveal.observe(el));

buildPreview();
document.addEventListener("langchange", renderHome);
