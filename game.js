// game.js
// The driving game. Every situation uses a question from an exam: the text, the answers and the explanation
// come from there, so the game has no rules of its own. Everything is drawn here with SVG; the style is in game.css.

const GAME_TEXT = {
  ar: {
    title: "رحلة RijWeg", sub: "قُد السيارة، انظر إلى الطريق، وقرّر بسرعة. لديك ثلاثة قلوب في كل مستوى.",
    level: "المستوى", situations: "مواقف", seconds: "ثانية لكل موقف", best: "أفضل نتيجة", total: "مجموع أفضل النتائج",
    play: "ابدأ", locked: "أكمل المستوى السابق أولاً", watch: "انظر إلى الطريق…", situation: "الموقف", of: "من",
    good: "صحيح!", wrong: "ليس صحيحاً", late: "انتهى الوقت", right: "الإجابة الصحيحة", why: "القاعدة",
    streak: "متتالية", next: "أكمل القيادة", finish: "النتيجة", paused: "اللعبة متوقفة", resume: "أكمل اللعب",
    pause: "إيقاف مؤقت", soundOn: "شغّل الصوت", soundOff: "أوقف الصوت", exit: "خروج",
    exitConfirm: "هل تريد الخروج من المستوى؟ ستفقد نقاطك.", lives: "القلوب", score: "النقاط", time: "الوقت المتبقي",
    done: "أكملت المستوى!", over: "انتهت القلوب", overSub: "راجع القواعد في الأسفل وحاول مرة أخرى.",
    record: "رقم قياسي جديد!", correct: "إجابات صحيحة", bestStreak: "أطول سلسلة", stars: "نجوم",
    retry: "العب مرة أخرى", nextLevel: "المستوى التالي", levels: "كل المستويات", review: "قواعد تحتاج إلى مراجعة"
  },
  nl: {
    title: "RijWeg Rit", sub: "Rijd, kijk naar de weg en beslis snel. Je hebt drie levens per level.",
    level: "Level", situations: "situaties", seconds: "seconden per situatie", best: "Beste score", total: "Beste scores samen",
    play: "Start", locked: "Haal eerst het vorige level", watch: "Kijk naar de weg…", situation: "Situatie", of: "van",
    good: "Goed!", wrong: "Niet goed", late: "De tijd is om", right: "Goede antwoord", why: "De regel",
    streak: "op rij", next: "Rijd verder", finish: "Naar het resultaat", paused: "Het spel staat stil", resume: "Verder spelen",
    pause: "Pauze", soundOn: "Geluid aan", soundOff: "Geluid uit", exit: "Stoppen",
    exitConfirm: "Wil je het level verlaten? Je punten gaan verloren.", lives: "Levens", score: "Punten", time: "Resterende tijd",
    done: "Level gehaald!", over: "Geen levens meer", overSub: "Bekijk de regels hieronder en probeer het nog eens.",
    record: "Nieuw record!", correct: "goede antwoorden", bestStreak: "Langste reeks", stars: "sterren",
    retry: "Opnieuw spelen", nextLevel: "Volgende level", levels: "Alle levels", review: "Regels om te herhalen"
  }
};

// A situation: ask: [exam id, question number]. Update the numbers when you move a question in an exam.
//   road: cross, rail, bike or round (what lies across the road), zebra, teeth, line: markings on the road,
//   light: colour of the traffic light, sign: file from the images folder or "stop", turn: indicator of your car,
//   moving: the car keeps driving during the question,
//   who: list of [drawing, place across the road, distance, movement after the answer, options].
//     Movement: [sideways, away]. Option after: only visible after the answer, so the picture does not give it away.
const LEVELS = [
  {
    name: { ar: "حي هادئ", nl: "Rustige wijk" }, icon: "sun", time: 25, look: "day", place: "homes",
    list: [
      { ask: ["voorrang", 1], road: "cross", who: [["carSide", 640, 1.35, [-520, 0], { c: "#d9534f", flip: 1 }]] },
      { ask: ["voorrang", 2], road: "cross", teeth: 1 },
      { ask: ["voorrang", 3], road: "cross", line: 1, sign: "stop" },
      { ask: ["voorrang", 5], road: "cross", who: [["bikeSide", 560, 1.35, [-330, 0], { flip: 1 }]] },
      { ask: ["voorrang", 16], zebra: 1, who: [["walker", 400, .45, [-190, 0], { c: "#ff7a1a", flip: 1 }], ["walker", 470, .35, [-190, 0], { c: "#2f9e8f", flip: 1 }]] },
      { ask: ["risico", 1], who: [["child", 450, .6, [-230, 0], { after: 1, flip: 1 }], ["ball", 190, .4, [-130, 0]]] },
      { ask: ["risico", 5], who: [["carFront", -400, 1.6, 0, { c: "#7a8aa5" }], ["carRear", 395, 1.5, 0, { c: "#c9d3e3" }], ["child", 330, .95, [-120, 0], { after: 1, flip: 1 }], ["carFront", -400, .5, 0, { c: "#b94a48" }], ["carRear", 395, .3, 0, { c: "#3c6e71" }]] },
      { ask: ["snelheid", 17], who: [["child", 450, 1, 0, { c: "#2f9e8f" }], ["ball", 480, .7, 0], ["child", 410, .4, 0, { flip: 1 }]] }
    ]
  },
  {
    name: { ar: "مدينة مزدحمة", nl: "Drukke stad" }, icon: "city", time: 22, look: "day", place: "city",
    list: [
      { ask: ["lichten", 2], road: "cross", line: 1, light: "orange" },
      { ask: ["voorrang", 6], road: "cross", rails: 1, who: [["tramSide", -900, .8, [620, 0]]] },
      { ask: ["voorrang", 15], who: [["busRear", 410, .7, [-70, 1.4], { blink: "left" }]] },
      { ask: ["voorrang", 36], road: "cross", light: "green", turn: "left", who: [["carFront", -165, 2, [0, -2], { c: "#e0b03c" }]] },
      { ask: ["voorrang", 28], road: "cross", line: 1, light: "green", who: [["carSide", 420, 1.35, [-160, 0], { c: "#7a8aa5", flip: 1 }], ["carSide", -120, 1.35, [-160, 0], { c: "#d9534f", flip: 1 }], ["carSide", -330, .75, [160, 0], { c: "#3c6e71" }], ["carSide", 190, .75, [160, 0], { c: "#e0b03c" }]] },
      { ask: ["voorrang", 18], road: "cross", light: "green", turn: "right", who: [["bikeRear", 355, -.3, [0, 1.3]]] },
      { ask: ["voorrang", 9], road: "cross", line: 1, light: "red", who: [["agent", 0, 1, 0]] },
      { ask: ["risico", 39], road: "cross", line: 1, zebra: 1, light: "green", who: [["walker", 40, .4, [-170, 0], { c: "#8a5fbf", flip: 1, after: 1 }]] }
    ]
  },
  {
    name: { ar: "طريق ريفي عند الغروب", nl: "Landweg bij zonsondergang" }, icon: "sunset", time: 19, look: "sunset", place: "country",
    list: [
      { ask: ["voorrang", 22], road: "cross", sign: "B1.svg", who: [["carSide", 760, 1.35, 0, { c: "#d9534f", flip: 1 }]] },
      { ask: ["voorrang", 7], road: "round", teeth: 1, sign: "D1.svg", who: [["carSide", -620, .75, [430, 0], { c: "#7a8aa5" }]] },
      { ask: ["voorrang", 13], road: "cross", turn: "left", who: [["carFront", -165, 2, [0, -2], { c: "#3c6e71" }]] },
      { ask: ["voorrang", 37], road: "rail", line: 1, who: [["trainSide", -2700, .75, [1500, 0]], ["railLight", 410, .1, 0]] },
      { ask: ["risico", 44], moving: 1, who: [["tractorRear", 165, 3, 0]] },
      { ask: ["risico", 8], moving: 1, who: [["bikeRear", 270, 2.6, [-90, .5], { look: 1 }]] },
      { ask: ["risico", 43], who: [["deer", 80, .5, [-260, 0], { flip: 1 }], ["deer", 420, .7, [-240, 0], { flip: 1, after: 1 }], ["deer", 560, .6, [-240, 0], { flip: 1, after: 1 }]] },
      { ask: ["snelheid", 27], moving: 1, who: [["bikeRear", 270, 2.7, 0]] },
      { ask: ["snelheid", 6], moving: 1, who: [["carRear", 165, 3.3, 0, { c: "#e8edf5" }]] }
    ]
  },
  {
    name: { ar: "المدينة تحت المطر", nl: "Stad in de regen" }, icon: "rain", time: 17, look: "rain", place: "city",
    list: [
      { ask: ["snelheid", 9], moving: 1, who: [["carRear", 165, 4, 0, { c: "#7a8aa5" }]] },
      { ask: ["voorrang", 38], road: "cross", turn: "right", who: [["walker", 450, 1.4, [0, -.35], { c: "#ff7a1a" }], ["walker", 510, .9, [0, .35], { c: "#8a5fbf" }]] },
      { ask: ["voorrang", 42], zebra: 1, who: [["walker", 10, .45, [-170, 0], { c: "#ff7a1a", flip: 1, after: 1 }], ["carRear", 165, .1, 0, { c: "#c9d3e3", brake: 1 }]] },
      { ask: ["risico", 4], moving: 1, who: [["carRear", 165, 2.6, 0, { c: "#b94a48", brake: 1 }]] },
      { ask: ["voorrang", 29], road: "cross", sign: "B1.svg", who: [["fireSide", -760, .75, [800, 0]]] },
      { ask: ["risico", 11], who: [["walker", 400, .45, [-140, 0], { c: "#546a8c", flip: 1, cane: 1 }]] },
      { ask: ["voorrang", 30], road: "bike", teeth: 1, who: [["bikeSide", 560, .6, [-330, 0], { flip: 1 }]] },
      { ask: ["risico", 13], who: [["walker", 385, .5, [-90, 0], { c: "#2f9e8f", flip: 1, phone: 1 }]] },
      { ask: ["voorrang", 46], road: "cross", sign: "B1.svg", who: [["motorSide", 800, 1.35, 0, { flip: 1 }]] },
      { ask: ["risico", 37], road: "cross", sign: "B1.svg", who: [["carSide", 1000, 1.35, [-900, 0], { c: "#d9534f", flip: 1 }]] }
    ]
  },
  {
    // The first five situations are at night, the fog comes in after that. That is why this list is not shuffled.
    name: { ar: "ليل وضباب", nl: "Nacht en mist" }, icon: "moon", time: 15, look: "night", place: "country", fogFrom: 5,
    list: [
      { ask: ["snelheid", 40], moving: 1 },
      { ask: ["risico", 17], moving: 1, who: [["carFront", -165, 4, [0, -3], { c: "#546a8c", beam: 1 }]] },
      { ask: ["voorrang", 14], road: "cross", turn: "right", who: [["carFront", -165, 2, 0, { c: "#7a8aa5", blink: "right", beam: 1 }]] },
      { ask: ["risico", 16], moving: 1, who: [["carFront", -165, 3, [0, -3], { c: "#3c6e71", beam: 2 }]] },
      { ask: ["voorrang", 8], road: "cross", turn: "right", who: [["bikeRear", 355, -.3, [0, 1.3]]] },
      { ask: ["snelheid", 10], moving: 1, who: [["carRear", 165, 4.6, 0, { c: "#7a8aa5" }]] },
      { ask: ["snelheid", 11], moving: 1 },
      { ask: ["snelheid", 24], moving: 1, who: [["truckRear", 165, 3, 0]] },
      { ask: ["voorrang", 48], who: [["barrier", -170, .5, 0], ["agent", 120, .35, 0, { stop: 1 }]] },
      { ask: ["lichten", 15], road: "cross", line: 1, light: "green", who: [["ambulanceSide", -720, .75, [800, 0]]] }
    ]
  }
];

/* ---------- Drawings ---------- */
// Every drawing stands on the point 0,0 (the middle of its bottom edge). A lane is 330 wide.

const box = (x, y, w, h, fill, r = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill, more = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const shape = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const shadow = w => `<ellipse cy="1" rx="${w}" ry="${Math.min(13, w * .14)}" fill="#000" opacity=".28"/>`;
const wheel = (x, r) => dot(x, -r, r, "#1b2230") + dot(x, -r, r * .58, "#aeb9c9") + dot(x, -r, r * .2, "#4a566b");
const BODY = "M-98,-32V-70Q-97,-88 -84,-93L-64,-138Q-60,-148 -46,-149H46Q60,-148 64,-138L84,-93Q97,-88 98,-70V-32Q98,-18 88,-18H-88Q-98,-18 -98,-32Z";
const GLASS = "M-71,-94L-55,-134Q-53,-139 -45,-139H45Q53,-139 55,-134L71,-94Z";
const person = (x, y, c) => dot(x, y - 17, 9, "#e9b893") + shape(`M${x - 13},${y + 8}v-8q0,-8 13,-8t13,8v8z`, c);
const blinkers = (x, y, blink) => ["left", "right"].map((side, i) =>
  box(i ? x - 16 : -x, y, 16, 12, "#ffae42", 3, `class="blink ${blink === side ? "on" : ""}" data-side="${side}"`)).join("");

const DRAW = {
  carRear: ({ c = "#1d5fd0", brake, blink, plate = "NL-26-RW" }) => `<g class="${brake ? "brake" : ""}">` + shadow(112) +
    box(-90, -36, 32, 38, "#161c28", 7) + box(58, -36, 32, 38, "#161c28", 7) +
    box(-112, -104, 18, 13, c, 5) + box(94, -104, 18, 13, c, 5) +
    shape(BODY, c) + shape("M-98,-32V-56H98V-32Q98,-18 88,-18H-88Q-98,-18 -98,-32Z", "#000", 'opacity=".22"') +
    shape(GLASS, "#22314a") + box(-44, -120, 24, 26, "#121b2b", 8) + box(20, -120, 24, 26, "#121b2b", 8) +
    shape("M-60,-98L-45,-134H-18L-38,-98Z", "#fff", 'opacity=".16"') +
    line("M-46,-145H46", "#fff", 3, 'opacity=".35"') + line("M-84,-86H84", "#fff", 2.5, 'opacity=".28"') +
    box(-94, -82, 34, 17, "#a3262a", 5, 'class="tail"') + box(60, -82, 34, 17, "#a3262a", 5, 'class="tail"') +
    box(-22, -134, 44, 5, "#a3262a", 2, 'class="tail"') + blinkers(94, -64, blink) +
    box(-31, -62, 62, 17, "#f5c518", 3) + `<text y="-49" text-anchor="middle" font-size="12" font-weight="700" fill="#1b2230">${plate}</text>` +
    box(-72, -30, 18, 6, "#3a4458", 3) + box(54, -30, 18, 6, "#3a4458", 3) + "</g>",

  carFront: ({ c = "#7a8aa5", beam, blink }) => shadow(112) +
    box(-90, -36, 32, 38, "#161c28", 7) + box(58, -36, 32, 38, "#161c28", 7) +
    box(-112, -104, 18, 13, c, 5) + box(94, -104, 18, 13, c, 5) + shape(BODY, c) +
    shape(GLASS, "#2b3d5c") + person(-32, -102, "#c96f4a") + shape("M-10,-98L6,-134H34L18,-98Z", "#fff", 'opacity=".18"') +
    line("M-60,-86Q0,-94 60,-86", "#000", 2, 'opacity=".25"') + box(-48, -60, 96, 20, "#1b2230", 6) +
    box(-26, -37, 52, 13, "#f5c518", 3) +
    `<ellipse cx="-74" cy="-66" rx="18" ry="11" fill="#fff6d6"/><ellipse cx="74" cy="-66" rx="18" ry="11" fill="#fff6d6"/>` +
    blinkers(96, -50, blink) +
    (beam ? [-74, 74].map(x => dot(x, -66, beam * 75, "url(#g-glow)")).join("") : ""),

  carSide: ({ c = "#d9534f" }) => shadow(205) +
    shape("M-198,-34Q-202,-74 -176,-82L-120,-90L-74,-128Q-62,-137 -44,-137H42Q60,-137 74,-126L116,-90L172,-80Q198,-74 199,-44L196,-30H-194Z", c) +
    shape("M-104,-90L-66,-122Q-60,-127 -48,-127H-12V-90Z", "#2b3d5c") + shape("M0,-127H40Q54,-127 64,-118L96,-90H0Z", "#2b3d5c") +
    person(34, -96, "#c96f4a") + shape("M-84,-92L-52,-124H-36L-66,-92Z", "#fff", 'opacity=".2"') +
    line("M-190,-62H190", "#000", 3, 'opacity=".16"') + line("M-6,-88V-36M100,-86L92,-40M-110,-86L-104,-40", "#000", 2.5, 'opacity=".22"') +
    box(-34, -78, 22, 5, "#fff", 2, 'opacity=".5"') + box(66, -78, 22, 5, "#fff", 2, 'opacity=".5"') +
    box(182, -72, 16, 14, "#fff6d6", 5) + box(-199, -72, 13, 16, "#c3272b", 4) + wheel(-118, 33) + wheel(120, 33),

  busRear: ({ blink }) => shadow(150) + box(-120, -44, 40, 46, "#161c28", 6) + box(80, -44, 40, 46, "#161c28", 6) +
    box(-138, -330, 276, 306, "#ff7a1a", 20) + box(-138, -110, 276, 86, "#c95a08", 14) +
    box(-112, -300, 224, 112, "#22314a", 12) + shape("M-96,-194L-46,-294H0L-50,-194Z", "#fff", 'opacity=".14"') +
    box(-54, -322, 108, 16, "#1b2230", 4) + `<text y="-309" text-anchor="middle" font-size="14" font-weight="700" fill="#ffc46b">12 Centrum</text>` +
    box(-126, -150, 26, 44, "#a3262a", 6, 'class="tail"') + box(100, -150, 26, 44, "#a3262a", 6, 'class="tail"') +
    blinkers(126, -176, blink) + box(-34, -70, 68, 20, "#f5c518", 3),

  truckRear: () => shadow(160) + box(-128, -50, 46, 52, "#161c28", 6) + box(82, -50, 46, 52, "#161c28", 6) +
    box(-146, -390, 292, 340, "#dfe6f1", 8) + line("M0,-384V-60", "#93a1b8", 4) + box(-146, -60, 292, 16, "#5a677d", 3) +
    line("M-20,-330V-110M20,-330V-110", "#93a1b8", 6) + box(-146, -390, 292, 16, "#1d5fd0", 6) +
    box(-138, -44, 38, 17, "#d5302f", 4, 'class="tail"') + box(100, -44, 38, 17, "#d5302f", 4, 'class="tail"') + box(-32, -44, 64, 18, "#f5c518", 3),

  tractorRear: () => shadow(170) + box(-168, -170, 74, 172, "#1b2230", 24) + box(94, -170, 74, 172, "#1b2230", 24) +
    [-150, -120, -90, -60, -30].map(y => line(`M-162,${y}L-100,${y - 12}M162,${y}L100,${y - 12}`, "#3a4458", 6)).join("") +
    box(-86, -150, 172, 100, "#2f8f4e", 12) + box(-76, -286, 152, 144, "#2f8f4e", 12) + box(-62, -270, 124, 100, "#22314a", 8) + person(0, -178, "#c96f4a") +
    box(-88, -300, 176, 18, "#25723e", 6) + shape("M0,-132l34,54h-68z", "#ff7a1a") + shape("M0,-114l18,28h-36z", "#d5302f") +
    box(-82, -140, 20, 16, "#d5302f", 4, 'class="tail"') + box(62, -140, 20, 16, "#d5302f", 4, 'class="tail"'),

  tramSide: () => shadow(500) + box(-500, -300, 1000, 272, "#f4f7fc", 40) + box(-500, -110, 1000, 82, "#1d5fd0", 24) + box(-500, -122, 1000, 14, "#ff7a1a") +
    [-440, -300, -20, 120, 300].map(x => box(x, -262, 116, 100, "#2b3d5c", 10)).join("") + [-170, 246].map(x => box(x - 4, -262, 46, 224, "#3a4b68", 8)).join("") +
    [-380, -240, 60, 180].map(x => person(x, -172, "#7a8aa5")).join("") + box(430, -250, 62, 110, "#2b3d5c", 16) + box(470, -92, 24, 18, "#fff6d6", 6) +
    line("M-60,-300L0,-356L60,-300M-50,-356H50", "#4a566b", 7) + [-350, -270, 250, 330].map(x => dot(x, -20, 20, "#1b2230")).join(""),

  trainSide: () => [-900, 0, 900].map(x => box(x - 445, -330, 890, 300, "#f5c518", 24) + box(x - 445, -120, 890, 62, "#1d4a9a") +
    [-390, -260, -130, 40, 170, 300].map(k => box(x + k, -276, 100, 96, "#22314a", 10)).join("") + [-340, -260, 260, 340].map(k => dot(x + k, -24, 24, "#1b2230")).join("")).join(""),

  fireSide: () => van("#c62828", "#fff", 235, 235),
  ambulanceSide: () => van("#f5d327", "#1d4a9a", 200, 190),

  bikeSide: () => shadow(84) + [-56, 56].map(x => dot(x, -36, 34, "none", 'stroke="#1b2230" stroke-width="6"') + line(`M${x - 30},-36H${x + 30}M${x},-66V-6`, "#8b97ab", 1.6)).join("") +
    line("M-56,-36L-20,-92H40L4,-36H-56M4,-36L-24,-100M56,-36L38,-110H54", "#1d5fd0", 6) + box(-42, -108, 34, 8, "#1b2230", 4) +
    line("M-24,-112L10,-72L2,-32", "#33415c", 15, 'class="pedal"') + line("M-22,-116L6,-176", "#ff7a1a", 30) + line("M4,-166L24,-134L48,-114", "#ff7a1a", 11) +
    dot(16, -204, 19, "#e9b893") + shape("M-4,-206a20,20 0 0 1 38,-8q-16,-2 -38,8z", "#4b2e1f") + dot(58, -104, 6, "#fff6d6"),

  bikeRear: ({ look }) => shadow(34) + box(-6, -70, 12, 70, "#1b2230", 6) + line("M-34,-122H34", "#4a566b", 7) + box(-20, -118, 40, 10, "#1b2230", 5) +
    line("M-13,-112L-16,-46M13,-112L16,-62", "#33415c", 15) + line("M0,-122V-176", "#2f9e8f", 44) + line("M-20,-180L-32,-128M20,-180L32,-128", "#2f9e8f", 12) +
    dot(look ? -5 : 0, -218, 20, "#e9b893") + shape(look ? "M-8,-238a21,21 0 0 1 24,30q-14,-2 -12,-18q-10,2 -20,-4z" : "M-20,-214a20,21 0 1 1 40,0q-20,10 -40,0z", "#4b2e1f") +
    box(-7, -88, 14, 10, "#d5302f", 3, 'class="tail"') + dot(0, -60, 4, "#d5302f"),

  motorSide: () => shadow(100) + wheel(-66, 36) + wheel(68, 36) + shape("M-70,-60Q-40,-96 -6,-84L40,-104L62,-80L34,-40H-34Z", "#1d5fd0") +
    line("M68,-36L46,-116L26,-122", "#4a566b", 8) + box(-62, -92, 58, 12, "#1b2230", 6) + line("M-28,-96L10,-74L-2,-36", "#22314a", 19) +
    line("M-26,-104L2,-164", "#22314a", 36) + line("M2,-154L22,-126L36,-120", "#22314a", 13) + dot(14, -192, 24, "#ff7a1a") + box(14, -200, 24, 14, "#1b2230", 6) + dot(72, -92, 9, "#fff6d6"),

  walker: ({ c, cane, phone }) => shadow(34) + line("M0,-104L-16,-8h10", "#33415c", 16, 'class="leg a"') + line("M0,-104L16,-8h10", "#22314a", 16, 'class="leg b"') +
    line("M0,-116V-172", c, 42) + line(cane || phone ? "M4,-174L26,-140L44,-136" : "M2,-174L-18,-134L-12,-112", c, 13) + dot(6, -216, 21, "#e9b893") +
    shape("M-16,-214a22,22 0 0 1 42,-10q-18,0 -26,8l-4,16q-10,-2 -12,-14z", "#4b2e1f") +
    (cane ? line("M46,-136L84,-4", "#fff", 7) + line("M56,-102l5,16M68,-60l5,16", "#d5302f", 7) : "") + (phone ? box(42, -156, 13, 26, "#1b2230", 3) + box(40, -153, 3, 20, "#bfe0ff", 1) : ""),

  child: ({ c = "#ff7a1a" }) => shadow(26) + line("M0,-74L-13,-6h9", "#33415c", 13, 'class="leg a"') + line("M0,-74L13,-6h9", "#22314a", 13, 'class="leg b"') +
    line("M0,-82V-116", c, 34) + line("M2,-118L24,-92M-2,-118L-20,-88", c, 11) + dot(3, -154, 20, "#e9b893") + shape("M-18,-152a21,21 0 0 1 41,-9q-22,0 -41,9z", "#7a4a24"),

  ball: () => shadow(24) + dot(0, -24, 24, "#ff7a1a") + line("M-23,-26Q0,-12 23,-26M-6,-47Q10,-24 -4,-1", "#fff", 5),

  deer: () => shadow(70) + line("M-42,-70L-48,-4M-28,-66L-26,-4M34,-70L30,-4M46,-72L54,-4", "#8a5a34", 9) +
    shape("M-62,-104Q-20,-126 40,-112L70,-160L88,-156L70,-92Q50,-62 -30,-64Q-66,-70 -62,-104Z", "#a8703f") + shape("M66,-164q8,-22 28,-16l26,16q-4,12 -22,12l-20,6z", "#a8703f") +
    shape("M70,-176l-14,-16l22,6z", "#8a5a34") + dot(92, -168, 3.5, "#1b2230") + dot(-62, -98, 9, "#f3e6d6") + line("M80,-180V-206M80,-194L92,-206", "#6b4526", 5),

  agent: ({ stop }) => shadow(42) + line("M-10,-104V-8M12,-104V-8", "#1b2a4a", 21) + line("M0,-122V-176", stop ? "#ff7a1a" : "#d9e84a", 54) + line("M-26,-140H26M-14,-190V-108M14,-190V-108", "#f4f7fc", 7) +
    (stop ? line("M24,-180L52,-214", "#ff7a1a", 15) + line("M52,-190V-262", "#8b97ab", 7) + stopPlate(52, -292, 38) : line("M26,-180L88,-178M-26,-180L-88,-178", "#d9e84a", 15) + dot(94, -178, 10, "#fff") + dot(-94, -178, 10, "#fff")) +
    dot(0, -220, 21, "#e9b893") + shape("M-24,-226q0,-24 24,-24t24,24z", "#1b2a4a") + box(-26, -230, 52, 7, "#101a30", 3),

  barrier: () => shadow(120) + box(-100, -90, 10, 90, "#4a566b") + box(90, -90, 10, 90, "#4a566b") + box(-124, -108, 248, 34, "#fff", 4) +
    [-116, -58, 0, 58].map(x => shape(`M${x},-74l24,-34h28l-24,34z`, "#d5302f")).join("") + [-104, 104].map(x => dot(x, -120, 11, "#ffae42", 'class="blink on"')).join(""),

  railLight: () => shadow(26) + box(-6, -330, 12, 330, "#c3ccda") + line("M-54,-386L54,-326M54,-386L-54,-326", "#fff", 18) + line("M-54,-386L-28,-371M54,-386L28,-371M-54,-326L-28,-341M54,-326L28,-341", "#d5302f", 18) +
    box(-62, -286, 124, 62, "#1b2230", 12) + dot(-30, -255, 21, "#ff4136", 'class="blink on"') + dot(30, -255, 21, "#ff4136", 'class="blink on late"'),

  light: ({ on }) => shadow(24) + box(-7, -210, 14, 210, "#5a677d") + [0, 1, 2, 3].map(i => box(-7, -60 + i * 15, 14, 7, "#fff")).join("") + box(-40, -380, 80, 190, "#151c2a", 16) +
    ["red", "orange", "green"].map((k, i) => (k === on ? dot(0, -348 + i * 57, 60, `url(#g-${k})`) : "") + dot(0, -348 + i * 57, 23, k === on ? { red: "#ff4136", orange: "#ffae1a", green: "#3ddc84" }[k] : "#2c3648")).join(""),

  sign: ({ file }) => shadow(20) + box(-6, -330, 12, 330, "#c3ccda") + (file === "stop" ? stopPlate(0, -330, 78) : `<image href="images/${file}" x="-80" y="-410" width="160" height="160"/>`),

  tree: ({ k }) => shadow(70) + shape("M-13,0L-8,-150H8L13,0Z", "#6b4a33") + dot(-46, -190, 62, "var(--leaf1)") + dot(48, -200, 66, "var(--leaf1)") + dot(0, -262 - k * 20, 78, "var(--leaf2)") + dot(-22, -286 - k * 20, 32, "#fff", 'opacity=".09"'),
  poplar: ({ k }) => shadow(40) + box(-8, -90, 16, 90, "#6b4a33") + `<ellipse cy="${-240 - k * 26}" rx="${46 + k * 6}" ry="${180 + k * 26}" fill="var(--leaf1)"/><ellipse cx="-12" cy="${-262 - k * 26}" rx="22" ry="${130 + k * 20}" fill="var(--leaf2)"/>`,
  bush: () => shadow(80) + dot(-44, -36, 40, "var(--leaf1)") + dot(42, -40, 44, "var(--leaf1)") + dot(0, -56, 48, "var(--leaf2)"),
  lamp: ({ side }) => shadow(14) + line(`M0,0V-430Q0,-460 ${-side * 60},-462`, "#5a677d", 11) + box(-side * 86 - 26, -470, 52, 14, "#3a4458", 6) + dot(-side * 86, -450, 95, "url(#g-glow)", 'class="night-only"'),
  house: ({ k }) => { // Dutch terraced house with a stepped, bell or pointed gable
    const c = ["#a5513a", "#c98a4b", "#7d4a3c"][k % 3];
    const gable = ["M-150,-330H-110V-372H-70V-414H-30V-450H30V-414H70V-372H110V-330H150V0H-150Z", "M-150,-330Q-90,-340 -76,-410Q-60,-452 0,-456Q60,-452 76,-410Q90,-340 150,-330V0H-150Z", "M-150,-320L0,-460L150,-320V0H-150Z"][k % 3];
    return shape(gable, c) + line(gable.replace("V0H-150Z", ""), "#f3ead9", 9) + [-300, -180].map(y => [-105, -28, 49].map(x => box(x, y, 56, 78, "#f3ead9", 2) + box(x + 6, y + 6, 44, 66, "var(--win)")).join("")).join("") +
      box(-108, -86, 60, 86, "#1d4a9a", 3) + box(-10, -82, 116, 58, "#f3ead9", 2) + box(-4, -76, 104, 46, "var(--win)") + box(-20, -384, 40, 46, "var(--win)", 20);
  },
  tower: ({ k }) => {
    const h = [620, 780, 540][k % 3], c = ["#7d8da8", "#94836f", "#5f738f"][k % 3];
    let win = "";
    for (let y = -h + 40; y < -130; y += 74) for (let i = 0; i < 4; i++) win += box(-146 + i * 76, y, 54, 44, (i * 7 + y + k) % 5 ? "var(--win)" : "#33435f", 3);
    return box(-170, -h, 340, h, c, 6) + box(-170, -h, 340, 14, "#fff", 4, 'opacity=".25"') + win + box(-170, -104, 340, 104, "#2a3850") + box(-150, -84, 140, 76, "var(--win)", 3) + box(10, -84, 140, 76, "var(--win)", 3) +
      box(-170, -112, 340, 20, k % 2 ? "#ff7a1a" : "#1d5fd0", 4);
  }
};

function stopPlate(x, y, r) {
  const points = k => [...Array(8).keys()].map(i => { const a = (i + .5) * Math.PI / 4; return `${(x + k * Math.cos(a)).toFixed(1)},${(y + k * Math.sin(a)).toFixed(1)}`; }).join(" ");
  return `<polygon points="${points(r)}" fill="#fff"/><polygon points="${points(r * .9)}" fill="#c62828"/><text x="${x}" y="${y + r * .22}" text-anchor="middle" font-size="${r * .62}" font-weight="800" fill="#fff">STOP</text>`;
}

function van(c, stripe, half, height) {
  return shadow(half + 8) + shape(`M${-half},-30V${-height + 12}Q${-half},${-height} ${-half + 14},${-height}H${half - 70}Q${half - 50},${-height} ${half - 40},${-height + 18}L${half - 8},-104Q${half},-92 ${half},-70V-30Z`, c) +
    box(-half, -92, half * 2 - 4, 20, stripe) + shape(`M${half - 84},${-height + 24}H${half - 58}L${half - 26},-108H${half - 84}Z`, "#22314a") + box(-half + 26, -height + 26, 96, 48, "#22314a", 6) +
    box(half - 16, -66, 16, 15, "#fff6d6", 5) + [-half + 60, half - 120].map((x, i) => box(x, -height - 16, 42, 18, "#3b8cff", 7) + dot(x + 21, -height - 8, 80, "url(#g-blue)", `class="blink on ${i ? "late" : ""}"`)).join("") +
    wheel(-half + 74, 36) + wheel(half - 78, 36);
}

/* ---------- The road: from places on the road to places on the screen ---------- */

const HORIZON = 180, DEPTH = 300, CAMERA = 110, FAR = 12, STOP_AT = 2, SPEED = 5;
const screenX = (x, z) => 400 + (x - CAMERA) / z;
const screenY = z => HORIZON + DEPTH / z;
const quad = (x1, x2, z1, z2) => {
  z1 = Math.max(.9, z1); z2 = Math.max(.9, z2);
  if (z2 <= z1) return "";
  const p = (x, z) => screenX(x, z).toFixed(1) + "," + screenY(z).toFixed(1);
  return `M${p(x1, z1)}L${p(x2, z1)}L${p(x2, z2)}L${p(x1, z2)}Z`;
};
const ring = (rx, rz, z) => z - rz < .95 ? "" : "M" + [...Array(28).keys()].map(i => {
  const a = i * Math.PI / 14, d = z + rz * Math.sin(a);
  return screenX(rx * Math.cos(a), d).toFixed(1) + "," + screenY(d).toFixed(1);
}).join("L") + "Z";

const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
let stage = null;        // the drawing, made once per level
let parts = {};          // the parts of the drawing that change
let world = null;        // { pos, speed, scenery, event }

function buildStage(level) {
  const glow = (id, c, o = .75) => `<radialGradient id="g-${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  const fade = (id, stops) => `<linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" style="stop-color:${c};stop-opacity:${a}"/>`).join("")}</linearGradient>`;
  const skyline = level.place === "country"
    ? `<path class="hills" d="M0,180V160Q60,140 130,156T270,150T420,160T560,146T700,158T800,150V180Z"/>
       <g transform="translate(212 158)"><path class="mill" d="M-9,0L-5,-38H5L9,0Z"/><g class="blades" transform="translate(0 -36)"><path class="spin" d="M-1.5,-30h3v60h-3zM-30,-1.5h60v3h-60z"/></g></g>`
    : `<path class="hills" d="M0,180V130H40V108H84V140H120V96H150V80H164V96H190V136H236V118H280V150H330V138H372V152H430V134H470V146H520V112H560V130H600V92H640V126H690V104H730V138H770V118H800V180Z"/>`;
  stage = document.createElement("div");
  stage.className = `stage look-${level.look} place-${level.place}`;
  stage.innerHTML = `
    <svg viewBox="0 0 800 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>${glow("glow", "#fff3c4")}${glow("red", "#ff4136")}${glow("orange", "#ffae1a")}${glow("green", "#3ddc84")}${glow("blue", "#3b8cff", .9)}
        ${fade("sky", [[0, "var(--sky1)"], [1, "var(--sky2)"]])}
        ${fade("fog", [[0, "var(--fog)", .5], [.39, "var(--fog)", .96], [.62, "var(--fog)", .7], [1, "var(--fog)", .1]])}
        ${fade("beam", [[0, "#fff3c4", 0], [1, "#fff3c4", .42]])}</defs>
      <rect width="800" height="190" fill="url(#g-sky)"/>
      <g class="stars">${[[60, 40], [140, 90], [230, 30], [320, 70], [420, 36], [500, 84], [640, 100], [740, 44], [690, 24]].map(([x, y]) => dot(x, y, 1.8, "#fff")).join("")}</g>
      <circle class="sun" cx="610" cy="70" r="30"/>
      <g class="clouds">${[[120, 60, 1], [420, 40, .7], [700, 86, .8]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})">${dot(-34, 4, 20, "#fff")}${dot(0, -8, 28, "#fff")}${dot(34, 2, 22, "#fff")}${box(-54, 4, 110, 20, "#fff", 10)}</g>`).join("")}</g>
      ${skyline}
      <rect class="ground" y="${HORIZON}" width="800" height="280"/>
      <path class="bands"/>
      <path class="walk" d="${quad(-440, 440, .9, 90)}"/><path class="kerb" d="${quad(-346, 346, .9, 90)}"/><path class="road" d="${quad(-330, 330, .9, 90)}"/>
      <path class="edge" d="${quad(-318, -308, .9, 90)}${quad(308, 318, .9, 90)}"/><path class="dashes"/>
      <path class="road across"/><path class="bikepath"/><path class="island"/><path class="rails"/><path class="marks"/>
      <g class="scenery"></g><rect class="fog" width="800" height="460" fill="url(#g-fog)"/><g class="who"></g>
      <rect class="dark" width="800" height="460"/><path class="beam" d="M390,372L330,215H520L506,372Z" fill="url(#g-beam)"/>
      <g class="me"><g class="bounce">${DRAW.carRear({ blink: "none" })}<path d="M-98,-60H98" stroke="#ff7a1a" stroke-width="5"/></g></g>
    </svg>
    <div class="rain"></div>`;
  const find = s => stage.querySelector(s);
  parts = { bands: find(".bands"), dashes: find(".dashes"), across: find(".across"), bikepath: find(".bikepath"), island: find(".island"), rails: find(".rails"), marks: find(".marks"), scenery: find(".scenery"), who: find(".who"), me: find(".me") };
  parts.me.setAttribute("transform", `translate(${screenX(165, 1.2).toFixed(1)} ${screenY(1.2).toFixed(1)}) scale(.86)`);
  world = { pos: 0, speed: lessMotion.matches ? 0 : 2.5, event: null, scenery: [], last: 1, count: 0, place: level.place };
  for (let z = 1.6; z < FAR; z += 1.15) for (const side of [-1, 1]) {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    parts.scenery.prepend(el);
    const item = { el, side };
    world.scenery.push(item);
    dressScenery(item, z);
  }
  drawWorld();
}

// Gives a piece of scenery a new look and a place at distance w. Keeps the space around a crossing free.
function dressScenery(item, w) {
  const n = world.count++, { place, event } = world;
  const row = n >> 1, kind = row % 3 === 2 ? "lamp" : place === "country" ? (row % 2 ? "poplar" : "bush") : row % 4 === 3 ? "tree" : place === "city" ? "tower" : "house";
  item.w = w;
  item.x = item.side * (kind === "lamp" ? 400 : kind === "house" || kind === "tower" ? 660 : 540);
  item.free = !event || event.moving || w < event.w - 1.2 || w > event.w + 2.1;
  item.el.innerHTML = item.free ? DRAW[kind]({ k: (n * 5 + 1) % 3, side: item.side }) : "";
}

function placeOnRoad(el, x, z, near = .95) {
  const seen = z > near && z < 40;
  el.style.display = seen ? "" : "none";
  if (seen) el.setAttribute("transform", `translate(${screenX(x, z).toFixed(1)} ${screenY(z).toFixed(1)}) scale(${(1 / z).toFixed(4)})`);
}

function addEvent(sit) {
  const w = world.pos + 11;
  const list = [...(sit.who || [])];
  if (sit.light) list.push(["light", 405, .08, 0, { on: sit.light }]);
  if (sit.sign) list.push(sit.sign === "D1.svg" ? ["sign", 0, 1.35, 0, { file: sit.sign }] : ["sign", 420, .02, 0, { file: sit.sign }]);
  if (sit.road === "round") list.push(["bush", 0, 1.6, 0, {}]);
  list.sort((a, b) => b[2] - a[2]); // far things first, so near things are drawn over them
  parts.who.innerHTML = "";
  const who = list.map(([kind, x, dz, go, more = {}]) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", "g");
    el.innerHTML = more.flip ? `<g transform="scale(-1 1)">${DRAW[kind](more)}</g>` : DRAW[kind](more);
    el.classList.toggle("after", !!more.after);
    parts.who.append(el);
    return { el, x, dz, go };
  });
  world.event = { sit, w, who, moving: !!sit.moving, lead: 6, released: false };
  // Clear scenery that already stands in the space of the crossing.
  world.scenery.forEach(s => { if (!sit.moving && s.free && s.w > w - 1.2) { s.free = false; s.el.innerHTML = ""; } });
  parts.me.querySelectorAll(".blink").forEach(b => b.classList.toggle("on", b.dataset.side === sit.turn));
}

// After the answer the others do what they are allowed to do.
function releaseEvent() {
  const e = world.event;
  e.released = true;
  e.who.forEach(a => { a.el.classList.remove("after"); a.el.classList.toggle("walking", !!a.go); });
}

function drawWorld() {
  const { pos, event: e } = world;
  let bands = "", dashes = "";
  for (let k = Math.ceil(pos / 2) * 2 - 2; k < pos + 16; k += 2) bands += quad(-9000, -440, k - pos, k + 1 - pos) + quad(440, 9000, k - pos, k + 1 - pos);
  for (let k = Math.ceil(pos) - 1; k < pos + 18; k++) dashes += quad(-7, 7, k - pos, k + .5 - pos);
  parts.bands.setAttribute("d", bands);
  parts.dashes.setAttribute("d", dashes);
  world.scenery.forEach(s => s.free && placeOnRoad(s.el, s.x, s.w - pos));
  const ground = { across: "", bikepath: "", island: "", rails: "", marks: "" };
  if (e) {
    const z = e.w - pos, { sit } = e;
    e.who.forEach(a => placeOnRoad(a.el, a.x, e.moving ? a.dz + e.lead : z + a.dz, e.near || 1));
    parts.who.style.opacity = Math.min(1, Math.max(0, (e.moving ? 9 - e.lead * 1.5 : 10 - z) / 3)).toFixed(2);
    if (!e.moving) {
      if (sit.road === "cross" || sit.road === "round") ground.across = quad(-9000, 9000, z + .35, z + 1.75);
      if (sit.road === "cross" && !sit.rails) for (let x = -3000; x < 3000; x += 260) if (Math.abs(x + 65) > 400) ground.marks += quad(x, x + 130, z + 1.03, z + 1.07);
      if (sit.rails) for (const d of [.6, .92]) ground.rails += quad(-9000, 9000, z + d, z + d + .05);
      if (sit.road === "round") { ground.across += ring(860, 1.15, z + 1.45); ground.island = ring(330, .5, z + 1.5); }
      if (sit.road === "bike") ground.bikepath = quad(-9000, 9000, z + .35, z + .85);
      if (sit.road === "rail") for (const d of [.5, .95]) ground.rails += quad(-9000, 9000, z + d, z + d + .07);
      if (sit.zebra) for (let x = -300; x < 300; x += 92) ground.marks += quad(x, x + 50, z + .24, z + .62);
      if (sit.line) ground.marks += quad(8, 322, z + .06, z + .13);
      if (sit.teeth && z > .95) for (let x = 20; x < 310; x += 58) // the points face the driver
        ground.marks += `M${[[x, .26], [x + 46, .26], [x + 23, .06]].map(([a, d]) => screenX(a, z + d).toFixed(1) + "," + screenY(z + d).toFixed(1)).join("L")}Z`;
    }
  }
  for (const k in ground) parts[k].setAttribute("d", ground[k]);
}

/* ---------- Saved on this device: best scores, stars and the sound choice ---------- */

const saved = { best: {}, stars: {}, sound: false };
try {
  const old = JSON.parse(localStorage.getItem("game"));
  if (old) { Object.assign(saved.best, old.best); Object.assign(saved.stars, old.stars); saved.sound = old.sound === true; }
} catch {}
const saveGame = () => { try { localStorage.setItem("game", JSON.stringify(saved)); } catch {} };

/* ---------- Sound: short soft tones, made by the browser ---------- */

let audio = null;
function tones(list, volume = .05) {
  if (!saved.sound) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    list.forEach(([pitch, start, length]) => {
      const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + start;
      o.type = "sine"; o.frequency.value = pitch;
      g.gain.setValueAtTime(0, t0);
      g.gain.linearRampToValueAtTime(volume, t0 + .02);
      g.gain.exponentialRampToValueAtTime(.0001, t0 + length);
      o.connect(g).connect(audio.destination);
      o.start(t0); o.stop(t0 + length);
    });
  } catch {}
}
const SOUND = {
  start: () => tones([[330, 0, .2], [440, .12, .3]]),
  good: () => tones([[587, 0, .18], [880, .1, .3]]),
  wrong: () => tones([[247, 0, .25], [185, .16, .4]]),
  tick: () => tones([[740, 0, .07]], .025),
  end: () => tones([[523, 0, .25], [659, .14, .25], [784, .28, .5]])
};

/* ---------- The game ---------- */

// The level being played, or null on the start screen.
// phase: drive (on the way), ask (question on the screen), told (explanation on the screen) or done.
let run = null;
const gameBox = document.getElementById("v-game");
const gameText = () => GAME_TEXT[currentLang()];
const gameQuestion = sit => EXAMS.find(e => e.id === sit.ask[0]).questions[sit.ask[1] - 1];
const unlocked = i => i === 0 || saved.stars[i - 1] > 0;

function startLevel(i) {
  const level = LEVELS[i];
  const list = level.fogFrom ? level.list : shuffled(level.list.length).map(k => level.list[k]);
  run = { i, level, list, at: 0, phase: "drive", lives: 3, score: 0, streak: 0, longest: 0, correct: 0, missed: [], paused: false };
  buildStage(level);
  SOUND.start();
  nextSituation(0);
  window.scrollTo(0, 0);
}

function nextSituation(at) {
  Object.assign(run, { at, phase: "drive", left: run.level.time, chosen: null, order: shuffled(3), gained: 0, bonus: 0 });
  stage.classList.toggle("foggy", !!run.level.fogFrom && at >= run.level.fogFrom);
  addEvent(run.list[at]);
  renderGame();
}

function answer(option) { // option: number of the answer, or null when the time is up
  if (run?.phase !== "ask" || run.paused) return;
  const q = gameQuestion(run.list[run.at]);
  run.phase = "told";
  run.chosen = option;
  run.ok = option === q.c;
  if (run.ok) {
    run.streak++;
    run.correct++;
    run.longest = Math.max(run.longest, run.streak);
    run.bonus = Math.min(100, (run.streak - 1) * 25);
    run.gained = 100 + Math.round(50 * run.left / run.level.time) + run.bonus;
    run.score += run.gained;
  } else {
    run.streak = 0;
    run.lives--;
    run.missed.push(q);
  }
  SOUND[run.ok ? "good" : "wrong"]();
  releaseEvent();
  renderGame();
  // On a small screen the button can be just out of view.
  document.getElementById("gNext").focus({ preventScroll: true });
  gameBox.querySelector(".g-panel").scrollIntoView({ block: "nearest" });
}

function goOn() {
  if (run.lives && run.at + 1 < run.list.length) return nextSituation(run.at + 1);
  run.phase = "done";
  run.stars = run.lives; // three lives left: three stars
  if (run.stars) {
    run.record = run.score > (saved.best[run.i] || 0);
    if (run.record) saved.best[run.i] = run.score;
    saved.stars[run.i] = Math.max(saved.stars[run.i] || 0, run.stars);
    saveGame();
    SOUND.end();
  }
  renderGame();
  window.scrollTo(0, 0);
}

function leaveLevel() {
  if (run && run.phase !== "done" && !confirm(gameText().exitConfirm)) return;
  run = null;
  buildStage(LEVELS[0]);
  renderGame();
  window.scrollTo(0, 0);
}

function pauseGame(on) {
  if (!run || run.paused === on || (run.phase !== "ask" && run.phase !== "drive")) return;
  run.paused = on;
  renderGame();
  document.getElementById(on ? "gResume" : "gPause")?.focus({ preventScroll: true });
}

/* ---------- Moving everything, only while the game is in view ---------- */

let frame = 0, lastTime = 0;
function step(now) {
  frame = requestAnimationFrame(step);
  const dt = Math.min(.05, (now - lastTime) / 1000);
  lastTime = now;
  if (run?.phase === "done") return;
  stage.classList.toggle("still", !!run?.paused || lessMotion.matches);
  if (run?.paused) return;
  const e = world.event, still = lessMotion.matches;

  if (still) {
    // Without motion the car is at the situation at once.
    if (run?.phase === "drive") {
      if (e.moving) e.lead = 0; else world.pos = e.w - STOP_AT;
      world.scenery.forEach(recycle);
      drawWorld();
      arrive();
    }
  } else {
    let want = 2.5;
    if (run && !e.moving) want = run.phase === "drive" ? Math.min(SPEED, (e.w - world.pos - STOP_AT) * 1.7 + .1) : 0;
    else if (run) want = run.phase === "drive" ? SPEED : 2;
    world.speed = want < world.speed ? Math.max(want, world.speed - dt * 14) : Math.min(want, world.speed + dt * 5);
    world.pos += world.speed * dt;
    parts.me.classList.toggle("brake", !!run && !e.moving && world.speed < 4 && run.phase !== "drive" || !!run && want < world.speed);
    if (e?.moving) e.lead = Math.max(0, e.lead - dt * (e.lead * 1.3 + .4));
    if (e?.released) e.who.forEach(a => { if (a.go) { a.x += a.go[0] * dt; a.dz += a.go[1] * dt; } });
    world.scenery.forEach(recycle);
    drawWorld();
    if (run?.phase === "drive" && (e.moving ? e.lead <= .02 : e.w - world.pos <= STOP_AT + .03)) arrive();
  }
  if (run?.phase === "ask") countDown(dt);
}

function recycle(s) {
  if (s.w - world.pos > .95) return;
  while (s.w - world.pos <= .95) s.w += Math.ceil((FAR - 1.6) / 1.15) * 1.15;
  parts.scenery.prepend(s.el);
  dressScenery(s, s.w);
}

function arrive() {
  world.speed = world.event.moving ? world.speed : 0;
  run.phase = "ask";
  renderGame();
  document.getElementById("gQuestion").focus({ preventScroll: true });
}

function countDown(dt) {
  const before = Math.ceil(run.left);
  run.left = Math.max(0, run.left - dt);
  const now = Math.ceil(run.left);
  if (!lessMotion.matches || now !== before) showTime();
  if (now !== before && now > 0 && now <= 5) SOUND.tick();
  if (run.left === 0) answer(null);
}

function showTime() {
  const box = document.getElementById("gTime");
  if (!box) return;
  const share = run.left / run.level.time;
  box.querySelector("i").style.transform = `scaleX(${share.toFixed(3)})`;
  const text = String(Math.ceil(run.left)), b = box.querySelector("b");
  if (b.textContent !== text) b.textContent = text;
  box.classList.toggle("low", run.left <= 5);
}

// The home page has a scene of its own, so this one leaves the document while the game is closed.
function placeStage() {
  if (gameBox.hidden) stage.remove();
  else document.getElementById("gStage")?.prepend(stage);
}

function syncLoop() {
  placeStage();
  const on = !gameBox.hidden && !document.hidden;
  if (on && !frame) { lastTime = performance.now(); frame = requestAnimationFrame(step); }
  if (!on && frame) { cancelAnimationFrame(frame); frame = 0; pauseGame(true); }
}
new MutationObserver(syncLoop).observe(gameBox, { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("visibilitychange", syncLoop);

document.addEventListener("keydown", e => {
  if (gameBox.hidden || !run || e.ctrlKey || e.altKey || e.metaKey || e.target.closest("nav")) return;
  if (run.phase === "ask" && ["1", "2", "3"].includes(e.key)) answer(run.order[e.key - 1]);
  if (e.key === "Escape" || e.key.toLowerCase() === "p") pauseGame(!run.paused);
});

/* ---------- Screens ---------- */

const starRow = n => `<span class="g-stars" role="img" aria-label="${n} / 3 ${gameText().stars}">${[1, 2, 3].map(k =>
  `<svg viewBox="0 0 24 24" class="${k <= n ? "won" : ""}"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/></svg>`).join("")}</span>`;
const heart = on => `<svg viewBox="0 0 24 24" class="${on ? "" : "lost"}"><path d="M12 21S2.5 14.6 2.5 8.3A5.2 5.2 0 0 1 12 5.4a5.2 5.2 0 0 1 9.5 2.9C21.5 14.6 12 21 12 21z"/></svg>`;
const ICONS = {
  pause: "M7 5h4v14H7zM13 5h4v14h-4z", exit: "M6.4 5L12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4L12 13.4 6.4 19 5 17.6 10.6 12 5 6.4z",
  on: "M4 9v6h4l5 5V4L8 9zM15.5 8.5a5 5 0 0 1 0 7l1.4 1.4a7 7 0 0 0 0-9.8z", off: "M4 9v6h4l5 5V4L8 9zM15 9.4l1.4-1.4L18.6 10.2 20.8 8l1.4 1.4L20 11.6l2.2 2.2-1.4 1.4-2.2-2.2-2.2 2.2L15 13.8l2.2-2.2z"
};
const toolButton = (id, icon, label, pressed = "") => `<button class="g-tool" id="${id}" title="${label}" aria-label="${label}" ${pressed}><svg viewBox="0 0 24 24"><path d="${ICONS[icon]}"/></svg></button>`;
const soundButton = () => toolButton("gSound", saved.sound ? "on" : "off", gameText()[saved.sound ? "soundOff" : "soundOn"]);

function renderGame() {
  if (!stage) buildStage(LEVELS[0]);
  if (!run) renderGameStart();
  else if (run.phase === "done") renderGameResult();
  else renderGamePlay();
  document.getElementById("gSound")?.addEventListener("click", () => {
    saved.sound = !saved.sound;
    saveGame();
    SOUND.good();
    renderGame();
    document.getElementById("gSound").focus({ preventScroll: true });
  });
}

function renderGameStart() {
  const txt = gameText(), lang = currentLang();
  const total = Object.values(saved.best).reduce((a, b) => a + b, 0);
  gameBox.innerHTML = `
    <div class="g-stage g-hero" id="gStage">
      <div class="g-hud"><span></span><span class="g-tools">${soundButton()}</span></div>
      <div class="g-title"><h1>${txt.title}</h1><p>${txt.sub}</p>${total ? `<p class="g-chip">${icon("cup")} ${txt.total}: <strong>${total}</strong></p>` : ""}</div>
    </div>
    <div class="g-levels">${LEVELS.map((l, i) => {
      const open = unlocked(i);
      return `
      <button class="card g-level" data-level="${i}" ${open ? "" : "disabled"}>
        <span class="g-icon" aria-hidden="true">${icon(open ? l.icon : "lock")}</span>
        <span class="g-info"><span class="small">${txt.level} ${i + 1}</span><strong>${l.name[lang]}</strong>
        <span class="small">${open ? `${l.list.length} ${txt.situations} · ${l.time} ${txt.seconds}` : txt.locked}</span>
        ${saved.best[i] ? `<span class="small">${txt.best}: <strong>${saved.best[i]}</strong></span>` : ""}</span>
        ${starRow(saved.stars[i] || 0)}
      </button>`;
    }).join("")}</div>`;
  placeStage();
  gameBox.querySelectorAll("[data-level]").forEach(b => b.addEventListener("click", () => startLevel(Number(b.dataset.level))));
}

function renderGamePlay() {
  const txt = gameText(), lang = currentLang();
  const q = gameQuestion(run.list[run.at]);
  const last = !run.lives || run.at + 1 === run.list.length;
  let panel;
  if (run.paused) panel = `<h2>${txt.paused}</h2><button class="btn accent" id="gResume">${txt.resume}</button>`;
  else if (run.phase === "drive") panel = `<p class="g-wait">${txt.watch}</p>`;
  else if (run.phase === "ask") panel = `
      <h2 class="question" id="gQuestion" tabindex="-1">${questionText(q, lang)}</h2>
      ${run.order.map((k, n) => `<button class="option g-option" data-option="${k}"><kbd>${n + 1}</kbd><span>${q.o[lang][k]}</span></button>`).join("")}`;
  else panel = `
      <div role="status" class="g-told ${run.ok ? "yes" : "no"}">
        <h2>${run.ok ? `${icon("good")} ${txt.good} <span class="g-plus">+${run.gained}</span>` : `${icon("bad")} ${run.chosen === null ? txt.late : txt.wrong}`}</h2>
        ${run.bonus ? `<p class="g-chip">${icon("flame")} ${run.streak} ${txt.streak}: +${run.bonus}</p>` : ""}
        ${run.ok ? "" : `<p>${txt.right}: <strong>${q.o[lang][q.c]}</strong></p>`}
        <p class="explain">${icon("bulb")} ${txt.why}: ${q.e[lang]}</p>
      </div>
      <button class="btn accent" id="gNext">${last ? txt.finish : txt.next}</button>`;
  gameBox.innerHTML = `
    <div class="g-play">
      <div class="g-stage ${run.phase === "told" ? (run.ok ? "yes" : "no") : ""}" id="gStage">
        <div class="g-hud">
          <span class="g-hearts" role="img" aria-label="${txt.lives}: ${run.lives}">${[1, 2, 3].map(k => heart(k <= run.lives)).join("")}</span>
          <span class="g-score" aria-label="${txt.score}: ${run.score}">${run.score}</span>
          ${run.streak > 1 ? `<span class="g-score g-fire" aria-label="${run.streak} ${txt.streak}">${icon("flame")} ${run.streak}</span>` : ""}
          <span class="g-tools">${soundButton()}${toolButton("gPause", "pause", txt.pause, run.phase === "told" || run.paused ? "disabled" : "")}${toolButton("gExit", "exit", txt.exit)}</span>
        </div>
      </div>
      <div class="g-panel">
        <div class="g-line"><span class="small">${txt.level} ${run.i + 1} · ${txt.situation} ${run.at + 1} ${txt.of} ${run.list.length}</span></div>
        <div class="g-time" id="gTime" role="timer" aria-label="${txt.time}"><span class="g-bar"><i></i></span><b></b></div>
        ${panel}
      </div>
    </div>`;
  placeStage();
  showTime();
  gameBox.querySelectorAll("[data-option]").forEach(b => b.addEventListener("click", () => answer(Number(b.dataset.option))));
  document.getElementById("gNext")?.addEventListener("click", goOn);
  document.getElementById("gResume")?.addEventListener("click", () => pauseGame(false));
  document.getElementById("gPause").addEventListener("click", () => pauseGame(true));
  document.getElementById("gExit").addEventListener("click", leaveLevel);
}

function renderGameResult() {
  const txt = gameText(), lang = currentLang();
  const next = run.i + 1;
  gameBox.innerHTML = `
    <div class="g-result">
      <p class="small">${txt.level} ${next} · ${run.level.name[lang]}</p>
      <h1>${run.stars ? txt.done : txt.over}</h1>
      ${starRow(run.stars)}
      <p class="score">${run.score}</p>
      ${run.record ? `<p class="g-chip">${icon("cup")} ${txt.record}</p>` : saved.best[run.i] ? `<p>${txt.best}: <strong>${saved.best[run.i]}</strong></p>` : ""}
      <p>${run.correct} / ${run.list.length} ${txt.correct} · ${txt.bestStreak}: ${run.longest}</p>
      ${run.stars ? "" : `<p>${txt.overSub}</p>`}
      <div>${run.stars && LEVELS[next] ? `<button class="btn accent" id="gUp">${txt.nextLevel}</button>` : ""}
      <button class="btn ${run.stars && LEVELS[next] ? "ghost" : "accent"}" id="gAgain">${txt.retry}</button>
      <button class="btn ghost" id="gLevels">${txt.levels}</button></div>
    </div>
    ${run.missed.length ? `<h2>${txt.review}</h2>` + run.missed.map(q => `
      <details class="card" open><summary>${questionText(q, lang)}</summary><p>${icon("good")} <strong>${q.o[lang][q.c]}</strong></p><p>${icon("bulb")} ${q.e[lang]}</p></details>`).join("") : ""}`;
  document.getElementById("gUp")?.addEventListener("click", () => startLevel(next));
  document.getElementById("gAgain").addEventListener("click", () => startLevel(run.i));
  document.getElementById("gLevels").addEventListener("click", leaveLevel);
}

document.addEventListener("langchange", renderGame);
