// scenes.js
// "Who goes first?": a junction from above, drawn from the data in scenes-data.js. After the answer the road users drive
// away in the right order and the rule is explained. It gives no points.

const SCENE_TEXT = {
  ar: {
    title: "من يمر أولاً؟", intro: "انظر إلى التقاطع من الأعلى. أنت دائماً في السيارة البرتقالية في الأسفل. الأسهم تبيّن إلى أين يريد كل واحد أن يذهب.",
    start: "ابدأ 10 مواقف", all: "كل المواضيع معاً", known: "عرفتها", free: "هذه المواقف بدون نقاط.", ask: "من يمر أولاً؟", check: "تحقق", next: "التالي", result: "إلى النتيجة", exit: "خروج",
    choose: "اختر جواباً أولاً.", good: "صحيح!", bad: "ليس صحيحاً.", answer: "الجواب الصحيح", why: "القاعدة", again: "10 مواقف أخرى", back: "إلى المواضيع", replay: "شاهد مرة أخرى", done: "انتهيت!", situation: "الموقف", of: "من",
    groups: { equal: "بدون علامات: الأولوية لليمين", signs: "طريق الأولوية والعلامات", lights: "الإشارات الضوئية", round: "الدوّار", three: "ثلاثة على التقاطع" },
    who: { me: "أنت (السيارة البرتقالية)", blue: "السيارة الزرقاء", green: "السيارة الخضراء", truck: "الشاحنة", motor: "الدراجة النارية", bike: "الدراجة", bus: "الحافلة", tram: "الترام" }, together: "تستطيعان المرور معاً"
  },
  nl: {
    title: "Wie gaat eerst?", intro: "Je ziet het kruispunt van boven. Jij rijdt altijd in de oranje auto onderaan. De pijlen laten zien waar iedereen naartoe wil.",
    start: "Start 10 situaties", all: "Alle onderwerpen door elkaar", known: "Goed gehad", free: "Deze situaties geven geen punten.", ask: "Wie mag eerst?", check: "Controleer", next: "Volgende", result: "Naar het resultaat", exit: "Stoppen",
    choose: "Kies eerst een antwoord.", good: "Goed!", bad: "Niet goed.", answer: "Goede antwoord", why: "De regel", again: "10 andere situaties", back: "Naar de onderwerpen", replay: "Bekijk nog eens", done: "Klaar!", situation: "Situatie", of: "van",
    groups: { equal: "Zonder borden: rechts gaat voor", signs: "Voorrangsweg en borden", lights: "Verkeerslichten", round: "Rotonde", three: "Drie op het kruispunt" },
    who: { me: "Jij (de oranje auto)", blue: "De blauwe auto", green: "De groene auto", truck: "De vrachtwagen", motor: "De motorrijder", bike: "De fietser", bus: "De bus", tram: "De tram" }, together: "Jullie kunnen tegelijk"
  }
};
const sceneText = () => SCENE_TEXT[currentLang()];

/* ---------- The situation and the rule in words ---------- */

const small = text => text[0].toLowerCase() + text.slice(1);
const DUTCH = {
  subject: u => u.what === "me" ? "jij" : small(SCENE_TEXT.nl.who[u.what]), object: u => u.what === "me" ? "jou" : small(SCENE_TEXT.nl.who[u.what]),
  place: { S: "van onderen", E: "van rechts", N: "van de overkant", W: "van links" }, way: { 1: "slaat rechtsaf", 2: "gaat rechtdoor", 3: "slaat linksaf" }
};
const ARABIC = {
  name: u => u.what === "me" ? "أنت" : SCENE_TEXT.ar.who[u.what], before: u => u.what === "me" ? "أمامك" : `أمام ${SCENE_TEXT.ar.who[u.what]}`,
  right: u => u.what === "me" ? "يمينك" : `يمين ${SCENE_TEXT.ar.who[u.what]}`, must: u => u.what === "me" ? "عليك أن" : "عليها أن",
  place: { S: "من الأسفل", E: "من اليمين", N: "من الجهة المقابلة", W: "من اليسار" }, way: { 1: "إلى اليمين", 2: "مباشرة", 3: "إلى اليسار" }
};
const capital = text => text[0].toUpperCase() + text.slice(1);

const WHY = {
  nl: {
    right: (w, g) => `${capital(DUTCH.subject(g))} komt voor ${DUTCH.object(w)} van rechts. Op een kruispunt zonder borden en lichten gaan bestuurders van rechts voor.`,
    tram: () => "Op een kruispunt zonder borden en lichten gaat de tram voor, ook als hij van links komt.",
    teeth: w => `Voor ${DUTCH.object(w)} staan haaientanden en het bord ‘verleen voorrang’. ${capital(DUTCH.subject(w))} moet voorrang verlenen aan bestuurders op de kruisende weg.`,
    stop: w => `Voor ${DUTCH.object(w)} staat een stopbord. ${capital(DUTCH.subject(w))} moet helemaal stoppen en daarna voorrang verlenen aan bestuurders op de kruisende weg.`,
    turn: (w, g) => `${capital(DUTCH.subject(w))} slaat af en ${DUTCH.subject(g)} gaat rechtdoor op dezelfde weg. Wie afslaat, laat verkeer dat op dezelfde weg rechtdoor gaat voorgaan.`,
    left: (w, g) => `${capital(DUTCH.subject(w))} slaat linksaf en ${DUTCH.subject(g)} slaat rechtsaf. Wie linksaf slaat, laat de tegenligger voorgaan die op hetzelfde kruispunt rechtsaf slaat.`,
    beside: () => "Jij slaat af en de fietser naast je gaat rechtdoor op dezelfde weg. Wie afslaat, laat verkeer dat op dezelfde weg rechtdoor gaat voorgaan.",
    light: (w, g) => `Voor ${DUTCH.object(w)} is het licht rood: stoppen. Voor ${DUTCH.object(g)} is het groen.`,
    over: (w, g) => `Verkeerslichten gaan boven borden die de voorrang regelen. Voor ${DUTCH.object(w)} is het licht rood: stoppen. Voor ${DUTCH.object(g)} is het groen.`,
    round: w => `Voor ${DUTCH.object(w)} staan haaientanden bij de rotonde. ${capital(DUTCH.subject(w))} moet voorrang verlenen aan bestuurders op de rotonde.`,
    together: () => "Jullie gaan allebei rechtdoor en komen van tegenover elkaar. Jullie wegen kruisen elkaar niet."
  },
  ar: {
    right: (w, g) => `${ARABIC.name(g)} تأتي من ${ARABIC.right(w)}. في تقاطع بدون علامات وبدون إشارات ضوئية، الأولوية للسائق القادم من اليمين.`,
    tram: () => "في تقاطع بدون علامات وبدون إشارات ضوئية، الأولوية للترام، حتى لو جاء من اليسار.",
    teeth: w => `${ARABIC.before(w)} أسنان القرش وعلامة «أعطِ الأولوية». ${ARABIC.must(w)} تعطي الأولوية للسائقين على الطريق المتقاطع.`,
    stop: w => `${ARABIC.before(w)} علامة قف. ${ARABIC.must(w)} تتوقف توقفاً كاملاً، ثم تعطي الأولوية للسائقين على الطريق المتقاطع.`,
    turn: (w, g) => `${ARABIC.name(w)} تنعطف، و${ARABIC.name(g)} تتابع مباشرة على الطريق نفسه. من ينعطف يدع من يتابع مباشرة على الطريق نفسه يمر أولاً.`,
    left: (w, g) => `${ARABIC.name(w)} تنعطف يساراً، و${ARABIC.name(g)} تنعطف يميناً. من ينعطف يساراً يدع القادم من الجهة المقابلة الذي ينعطف يميناً في التقاطع نفسه يمر أولاً.`,
    beside: () => "أنت تنعطف، والدراجة بجانبك تتابع مباشرة على الطريق نفسه. من ينعطف يدع من يتابع مباشرة على الطريق نفسه يمر أولاً.",
    light: (w, g) => `الضوء ${ARABIC.before(w)} أحمر: يجب التوقف. والضوء ${ARABIC.before(g)} أخضر.`,
    over: (w, g) => `الإشارات الضوئية أهم من علامات الأولوية. الضوء ${ARABIC.before(w)} أحمر: يجب التوقف. والضوء ${ARABIC.before(g)} أخضر.`,
    round: w => `${ARABIC.before(w)} أسنان القرش عند الدوّار. ${ARABIC.must(w)} تعطي الأولوية للسائقين داخل الدوّار.`,
    together: () => "كلاكما يتابع مباشرة، وأنتما قادمان من جهتين متقابلتين. طريقاكما لا يتقاطعان."
  }
};
const explainScene = (s, lang) => s.why.length ? s.why.map(p => WHY[lang][p.why](p.waits, p.goes)) : [WHY[lang].together()];

// For screen readers and for REVIEW-scenarios.md.
function describeScene(s, lang) {
  if (LANG_TEXTS[lang]) return LANG_TEXTS[lang].scene(s); // English, Ukrainian and Kurdish: lang/
  const nl = lang === "nl", minor = s.major && [...SHAPES[s.shape]].filter(x => !s.major.includes(x)), L = nl ? DUTCH : ARABIC;
  const place = s.kind === "round" ? (nl ? "Rotonde met haaientanden bij elke toegang." : "دوّار عند كل مدخل له أسنان القرش.")
    : (s.shape === "cross" ? (nl ? "Kruispunt" : "تقاطع") : (nl ? "T-kruising" : "تقاطع على شكل T")) + (s.lights || s.major ? "." : nl ? " zonder borden en lichten." : " بدون علامات وبدون إشارات ضوئية.");
  const signs = s.major ? (nl ? ` ${s.major === "SN" ? "Jouw weg" : "De kruisende weg"} is voorrangsweg. ${s.stop ? "Een stopbord" : s.lights ? "Het bord ‘verleen voorrang’" : "Haaientanden"} voor wie komt ${minor.map(x => DUTCH.place[x]).join(" en ")}.`
    : ` ${s.major === "SN" ? "طريقك" : "الطريق المتقاطع"} هو طريق الأولوية. ${s.stop ? "علامة قف" : s.lights ? "علامة «أعطِ الأولوية»" : "أسنان القرش"} للقادم ${minor.map(x => ARABIC.place[x]).join(" و")}.`) : "";
  const lights = s.lights ? (nl ? ` Groen licht voor wie komt ${[...s.lights].map(x => DUTCH.place[x]).join(" en ")}, rood voor de anderen.` : ` ضوء أخضر للقادم ${[...s.lights].map(x => ARABIC.place[x]).join(" و")}، وأحمر للآخرين.`) : "";
  const users = s.users.map(u => {
    if (nl) return s.kind === "round" ? `${capital(DUTCH.subject(u))} ${u.ring ? "rijdt op de rotonde" : `${u.what === "me" ? "wilt" : "wil"} de rotonde op${u.what === "me" ? "" : ` ${DUTCH.place[u.from]}`}`}.`
      : `${capital(DUTCH.subject(u))} ${u.what === "me" ? "" : u.beside ? "rijdt rechts naast je en " : `komt ${DUTCH.place[u.from]} en `}${DUTCH.way[turnOf(u)]}.`;
    const go = u.what === "me" ? "تريد أن تذهب" : u.what === "tram" ? "يريد أن يذهب" : "تريد أن تذهب", come = u.what === "tram" ? "يأتي" : "تأتي";
    return s.kind === "round" ? `${ARABIC.name(u)} ${u.ring ? "داخل الدوّار" : `${u.what === "me" ? "تريد" : `تأتي ${ARABIC.place[u.from]} وتريد`} أن تدخل الدوّار`}.`
      : `${ARABIC.name(u)} ${u.what === "me" ? "" : u.beside ? "على يمينك و" : `${come} ${ARABIC.place[u.from]} و`}${go} ${ARABIC.way[turnOf(u)]}.`;
  });
  return [place + signs + lights, ...users].join(" ");
}
const answerName = (s, lang) => s.answer === "together" ? SCENE_TEXT[lang].together : SCENE_TEXT[lang].who[s.users.find(u => u.id === s.answer).what];

/* ---------- Drawing: 400 x 400, everything is made for the road at the bottom and then turned ---------- */

const ANGLE = { S: 0, E: -90, N: 180, W: 90 };
const LONG = { me: 42, blue: 42, green: 42, truck: 60, motor: 28, bike: 26, bus: 66, tram: 84 };
const carShape = c => `<rect x="-11" y="-21" width="22" height="42" rx="7" fill="${c}"/><rect x="-8.500" y="-9" width="17" height="8" rx="2.500" fill="#1c2940"/><rect x="-8" y="10" width="16" height="5" rx="2" fill="#1c2940"/><path d="M-8-19h4M4-19h4" stroke="#fff6d6" stroke-width="3"/>`;
const bodyShape = (w, h, c, more) => `<rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="4" fill="${c}"/>${more}`;
const SHAPE = {
  me: carShape("#ff7a1a"), blue: carShape("#2f7de1"), green: carShape("#37a862"),
  truck: bodyShape(25, 60, "#eef2f8", `<rect x="-12.500" y="-30" width="25" height="16" rx="4" fill="#c23a34"/><rect x="-9.500" y="-27" width="19" height="6" rx="2" fill="#1c2940"/><path d="M-12.500-12h25" stroke="#8c98ab" stroke-width="2"/>`),
  bus: bodyShape(25, 66, "#f0c22e", `<rect x="-10" y="-31" width="20" height="7" rx="2" fill="#1c2940"/><path d="M-6-14h12v10h-12zM-6 6h12v10h-12z" fill="#d3a516"/>`),
  tram: bodyShape(22, 84, "#e9edf4", `<rect x="-11" y="-42" width="22" height="11" rx="4" fill="#1c2940"/><path d="M-11-22v58M11-22v58" stroke="#c23a34" stroke-width="4"/><path d="M-6-4h12M-6 14h12" stroke="#8c98ab" stroke-width="3"/>`),
  bike: `<path d="M0-13V13" stroke="#e6ecf6" stroke-width="4" stroke-linecap="round"/><path d="M-8-6H8" stroke="#e6ecf6" stroke-width="2.500" stroke-linecap="round"/><ellipse rx="8" ry="5.500" cy="3" fill="#d0479a"/><circle r="4.500" cy="1" fill="#5b3a29"/>`,
  motor: `<path d="M0-14V14" stroke="#e6ecf6" stroke-width="7" stroke-linecap="round"/><path d="M-9-6H9" stroke="#e6ecf6" stroke-width="3" stroke-linecap="round"/><ellipse rx="9" ry="6" cy="3" fill="#7a4fd0"/><circle r="5" cy="1" fill="#f4f6fa"/>`
};
const vehicleIcon = what => `<svg class="n-icon" viewBox="${-LONG[what] / 2 - 4} ${-LONG[what] / 2 - 4} ${LONG[what] + 8} ${LONG[what] + 8}" aria-hidden="true">${SHAPE[what]}</svg>`;

// A point of the bottom road, turned to another side.
function turned(x, y, side) {
  const a = ANGLE[side] * Math.PI / 180, dx = x - 200, dy = y - 200;
  return `${Math.round((200 + dx * Math.cos(a) - dy * Math.sin(a)) * 10) / 10} ${Math.round((200 + dx * Math.sin(a) + dy * Math.cos(a)) * 10) / 10}`;
}
// The way of a road user. The short way is the arrow, the long way leaves the picture.
function wayOf(scene, u, long) {
  const half = LONG[u.what] / 2, at = (x, y, side = u.from) => turned(x, y, side);
  if (scene.kind === "round") {
    const start = SIDES.indexOf(u.from) * 90, end = SIDES.indexOf(u.to) * 90 - 28, ring = d => { const r = d * Math.PI / 180; return `${(200 + 63 * Math.sin(r)).toFixed(1)} ${(200 + 63 * Math.cos(r)).toFixed(1)}`; };
    const from = start + (u.ring ? 40 : 28), far = (end - from + 720) % 360 > 180 ? 1 : 0;
    return `M${u.ring ? ring(from) : `${at(223, 314 + half)}L${at(223, 300)}Q${at(223, 259)} ${ring(from)}`}A63 63 0 ${far} 0 ${ring(end)}Q${at(177, 259, u.to)} ${at(177, 300, u.to)}L${at(177, long ? 460 : 330, u.to)}`;
  }
  const x = u.beside ? 239 : scene.users.some(o => o.beside) && u.what === "me" ? 215 : 223, turn = turnOf(u), start = `M${at(x, 268 + half)}`;
  if (turn === 2) return `${start}L${at(x, long ? -60 : 105)}`;
  return turn === 1 ? `${start}L${at(x, 260)}Q${at(x, 223)} ${at(264, 223)}L${at(long ? 460 : 300, 223)}` : `${start}L${at(x, 232)}Q${at(x, 177)} ${at(166, 177)}L${at(long ? -60 : 100, 177)}`;
}

const SIGN = {
  major: '<path d="M0-15 15 0 0 15-15 0z" fill="#fff" stroke="#22314a" stroke-width="1.500"/><path d="M0-9 9 0 0 9-9 0z" fill="#f2c200"/>',
  minor: '<path d="M-15-12H15L0 14z" fill="#fff" stroke="#c4161c" stroke-width="4.500" stroke-linejoin="round"/>',
  stop: '<path d="M-6-14.500H6L14.500-6V6L6 14.500H-6L-14.500 6V-6z" fill="#c4161c" stroke="#fff" stroke-width="1.500"/><text y="3.800" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">STOP</text>',
  light: green => `<rect x="-9" y="-22" width="18" height="44" rx="6" fill="#161c28"/><circle cy="-13" r="5.500" fill="${green ? "#4a2a2a" : "#ff3b30"}"/><circle r="5.500" fill="#4a4024"/><circle cy="13" r="5.500" fill="${green ? "#2fd36b" : "#21402c"}"/>`
};

let drawnScenes = 0; // every drawing needs its own names for the arrow heads
function drawScene(scene) {
  const tip = `nTip${++drawnScenes}`;
  const { kind, shape, major, stop, lights, users } = scene, sides = [...SHAPES[shape]], round = kind === "round", y = round ? 298 : 250, tram = users.some(u => u.what === "tram");
  const side = s => `<g transform="rotate(${ANGLE[s]} 200 200)">
      <path class="n-road" d="M154 ${round ? 270 : 244}V420H246V${round ? 270 : 244}z"/><path class="n-line" d="M200 ${y + 14}V420"/>
      ${round || major && !lights && !major.includes(s) ? (stop ? `<path d="M203 ${y + 4}H244" stroke="#fff" stroke-width="7"/>` : `<path d="${[0, 1, 2, 3].map(k => `M${203.500 + k * 10.500} ${y}h8.500l-4.250 11z`).join("")}" fill="#fff"/>`) : ""}
      ${lights ? `<path d="M203 ${y + 4}H244" stroke="#fff" stroke-width="4"/>` : ""}</g>`;
  const put = (s, dx, dy, drawing) => `<g transform="translate(${turned(dx, dy, s)})">${drawing}</g>`;
  const signs = sides.map(s => (lights ? put(s, 266, 274, SIGN.light(lights.includes(s))) : "")
    + (major ? put(s, 268, lights ? 322 : 270, SIGN[major.includes(s) ? "major" : stop ? "stop" : "minor"]) : "") + (round ? put(s, 268, 312, SIGN.minor) : "")).join("");
  return `<svg class="n-scene" viewBox="0 0 400 400" role="img" aria-label="${describeScene(scene, currentLang())}">
    <defs><marker id="${tip}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z" fill="#fff"/></marker><marker id="${tip}Me" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0 10 5 0 10z" fill="#ffb26b"/></marker></defs>
    <rect class="n-grass" width="400" height="400"/>
    <rect class="n-road" x="154" y="154" width="92" height="92"/>${sides.map(side).join("")}
    ${round ? '<circle class="n-road" cx="200" cy="200" r="98"/><circle class="n-grass n-island" cx="200" cy="200" r="29"/>' : ""}
    ${tram ? '<path d="M0 170H400M0 184H400M0 216H400M0 230H400" stroke="#aeb8c8" stroke-width="2"/>' : ""}
    ${signs}
    ${users.map(u => `<path class="n-arrow${u.what === "me" ? " me" : ""}" d="${wayOf(scene, u)}" marker-end="url(#${tip}${u.what === "me" ? "Me" : ""})"/>`).join("")}
    ${users.map(u => `<path class="n-way" id="n-way-${u.id}" d="${wayOf(scene, u, true)}"/>`).join("")}
    ${users.map(u => `<g id="n-${u.id}"><g class="n-body">${SHAPE[u.what]}</g><g class="n-number" hidden><circle r="12"/><text y="5" text-anchor="middle"></text></g></g>`).join("")}
  </svg>`;
}

// Puts a road user at a part (0 to 1) of its way.
function placeUser(id, part) {
  const way = document.getElementById(`n-way-${id}`), group = document.getElementById(`n-${id}`);
  if (!way || !group) return;
  const long = way.getTotalLength(), at = part * long, a = way.getPointAtLength(at), b = way.getPointAtLength(Math.min(long, at + 1)), c = way.getPointAtLength(Math.max(0, at - 1));
  group.setAttribute("transform", `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`);
  group.firstElementChild.setAttribute("transform", `rotate(${(Math.atan2(b.y - c.y, b.x - c.x) * 180 / Math.PI + 90).toFixed(1)})`);
}

/* ---------- Driving away after the answer ---------- */

let sceneFrame = 0;
const DRIVE = 1900, GAP = 1250; // milliseconds: one way, and from one round to the next
function playScene(scene) {
  cancelAnimationFrame(sceneFrame);
  const redOnes = scene.why.filter(p => p.why === "light" || p.why === "over").map(p => p.waits);
  scene.order.forEach((round, k) => round.forEach(u => {
    const number = document.querySelector(`#n-${u.id} .n-number`);
    if (redOnes.includes(u)) return; // stays at the red light
    number.removeAttribute("hidden");
    number.querySelector("text").textContent = k + 1;
  }));
  if (lessMotion.matches) return;
  const begin = performance.now(), end = (scene.order.length - 1) * GAP + DRIVE + 500, svg = document.querySelector(".n-scene");
  const step = now => {
    if (!svg.isConnected || svg.closest("[hidden]")) return;
    const time = now - begin;
    scene.order.forEach((round, k) => round.forEach(u => {
      if (redOnes.includes(u)) return;
      const t = Math.max(0, Math.min(1, (time - k * GAP) / DRIVE));
      placeUser(u.id, time > end ? 0 : t * t * (3 - 2 * t));
    }));
    if (time <= end) sceneFrame = requestAnimationFrame(step);
  };
  sceneFrame = requestAnimationFrame(step);
}

/* ---------- Practising ---------- */

// The situations that were answered right: { id: 1 }.
const sceneData = ownData("scenes", (...lists) => Object.fromEntries(lists.flatMap(l => Object.entries(l || {})).filter(([id, n]) => n === 1 && /^[a-z0-9-]{3,60}$/.test(id))));
const SCENE_ROUND = 10;
let sceneRun = null; // { group, list, at, chosen, told, right, done }
const sceneBox = document.getElementById("v-situaties");
const scenesOf = group => group ? SCENES.filter(s => s.group === group) : SCENES;

function startScenes(group) {
  const list = scenesOf(group), order = shuffled(list.length).map(k => list[k]), known = sceneData.value;
  sceneRun = { group, list: [...order.filter(s => !known[s.id]), ...order.filter(s => known[s.id])].slice(0, SCENE_ROUND), at: -1, right: 0, done: false };
  nextScene();
}
function nextScene() {
  const at = sceneRun.at + 1;
  if (at === sceneRun.list.length) sceneRun.done = true;
  else Object.assign(sceneRun, { at, chosen: null, told: false });
  renderScenes();
  window.scrollTo(0, 0);
  document.getElementById(sceneRun.done ? "nDone" : "nQuestion").focus({ preventScroll: true });
}
function closeScenes() {
  sceneRun = null;
  renderScenes();
  window.scrollTo(0, 0);
}
function checkScene() {
  const scene = sceneRun.list[sceneRun.at];
  sceneRun.told = true;
  if (sceneRun.chosen === scene.answer) {
    sceneRun.right++;
    if (!sceneData.value[scene.id]) sceneData.value = { ...sceneData.value, [scene.id]: 1 };
  }
  renderScenes();
  document.getElementById("nTold").focus({ preventScroll: true });
  document.querySelector(".n-scene").scrollIntoView({ block: "center" });
  playScene(scene);
}

function renderScenes() {
  if (!sceneRun) renderSceneStart();
  else if (sceneRun.done) renderSceneResult();
  else renderSceneQuestion();
}

function renderSceneStart() {
  const txt = sceneText(), known = sceneData.value, count = list => `<bdi dir="ltr">${list.filter(s => known[s.id]).length} / ${list.length}</bdi>`;
  sceneBox.innerHTML = `
    <h1>${txt.title}</h1><p>${txt.intro}</p>
    <button class="btn accent" data-scenes="">${icon("play")} ${txt.all}</button>
    <p class="small">${txt.free}</p>
    <div class="n-groups">${SCENE_GROUPS.map(g => { const list = scenesOf(g); return `
      <button class="card n-group" data-scenes="${g}">${drawScene(list[g === "three" ? 1 : 4])}<span><strong>${txt.groups[g]}</strong><span class="small">${txt.known}: ${count(list)}</span></span></button>`; }).join("")}</div>`;
  // The small pictures are only decoration.
  sceneBox.querySelectorAll(".n-group").forEach((card, k) => {
    const g = SCENE_GROUPS[k], scene = scenesOf(g)[g === "three" ? 1 : 4], svg = card.querySelector("svg");
    svg.setAttribute("aria-hidden", "true");
    scene.users.forEach(u => {
      const way = svg.querySelector(`#n-way-${u.id}`), group = svg.querySelector(`#n-${u.id}`), a = way.getPointAtLength(0), b = way.getPointAtLength(2);
      group.setAttribute("transform", `translate(${a.x} ${a.y})`);
      group.firstElementChild.setAttribute("transform", `rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90})`);
    });
    svg.querySelectorAll("[id]").forEach(el => { if (el.tagName !== "marker") el.removeAttribute("id"); });
  });
  sceneBox.querySelectorAll("[data-scenes]").forEach(b => b.addEventListener("click", () => startScenes(b.dataset.scenes || null)));
}

function renderSceneQuestion() {
  const lang = currentLang(), txt = sceneText(), { list, at, chosen, told } = sceneRun, scene = list[at], ok = chosen === scene.answer;
  const options = [...scene.users.map(u => [u.id, txt.who[u.what], vehicleIcon(u.what)]), ...scene.users.length === 2 ? [["together", txt.together, ""]] : []];
  const mark = id => !told ? "" : id === scene.answer ? " correct" : id === chosen ? " wrong" : "";
  sceneBox.innerHTML = `
    <div class="exam-top">
      <div class="exam-info">
        <span><strong>${txt.situation} ${at + 1}</strong> ${txt.of} ${list.length}</span>
        <button class="link" id="nExit">${icon("close")} ${txt.exit}</button>
      </div>
      <div class="progress" role="progressbar" aria-label="${txt.title}" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${at + 1}"><div style="width:${(at + 1) / list.length * 100}%"></div></div>
    </div>
    <div class="n-page">
      <div class="n-stage">${drawScene(scene)}${told && !lessMotion.matches ? `<button class="btn ghost" id="nReplay">${icon("play")} ${txt.replay}</button>` : ""}</div>
      <div>
        <h2 class="question" id="nQuestion" tabindex="-1">${txt.ask}</h2>
        <div role="radiogroup" aria-labelledby="nQuestion">
          ${options.map(([id, name, picture]) => `
          <label class="option${mark(id)}"><input type="radio" name="nAnswer" value="${id}"${id === chosen ? " checked" : ""}${told ? " disabled" : ""}> <span>${name}</span>${picture}</label>`).join("")}
        </div>
        ${told ? `
        <div class="explain" id="nTold" tabindex="-1">
          <p>${icon(ok ? "good" : "bad")} <strong>${ok ? txt.good : txt.bad}</strong></p>
          ${ok ? "" : `<p>${txt.answer}: <strong>${answerName(scene, lang)}</strong></p>`}
          ${explainScene(scene, lang).map(x => `<p>${icon("bulb")} ${x}</p>`).join("")}
        </div>` : `<p class="open-note" id="nNote" role="status"></p>`}
      </div>
    </div>
    <div class="exam-actions"><button class="btn accent" id="nNext">${!told ? txt.check : at === list.length - 1 ? txt.result : txt.next}</button></div>`;
  scene.users.forEach(u => placeUser(u.id, 0));
  sceneBox.querySelectorAll("input[type=radio]").forEach(r => r.addEventListener("change", () => {
    sceneRun.chosen = r.value;
    document.getElementById("nNote").textContent = "";
  }));
  document.getElementById("nExit").addEventListener("click", closeScenes);
  document.getElementById("nReplay")?.addEventListener("click", () => playScene(scene));
  document.getElementById("nNext").addEventListener("click", () => {
    if (sceneRun.told) nextScene();
    else if (sceneRun.chosen === null) document.getElementById("nNote").textContent = txt.choose;
    else checkScene();
  });
}

function renderSceneResult() {
  const txt = sceneText(), { right, list, group } = sceneRun;
  sceneBox.innerHTML = `
    <div class="card result">
      <h1 id="nDone" tabindex="-1">${txt.done}</h1>
      <p class="score" dir="ltr">${right} / ${list.length}</p>
      <div class="progress"><div style="width:${right / list.length * 100}%"></div></div>
      <button class="btn accent" id="nAgain">${txt.again}</button>
      <button class="btn ghost" id="nBack">${txt.back}</button>
    </div>`;
  document.getElementById("nAgain").addEventListener("click", () => startScenes(group));
  document.getElementById("nBack").addEventListener("click", closeScenes);
}

// The page is drawn when it is opened, so other pages do not wait for the drawings.
new MutationObserver(() => { if (!sceneBox.hidden && !sceneRun) renderScenes(); }).observe(sceneBox, { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("langchange", () => { if (sceneRun || !sceneBox.hidden) renderScenes(); });
