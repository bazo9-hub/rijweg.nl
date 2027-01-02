// signgame.js
// "Bordenploeg": the player works in a road crew and hangs the right sign on every post.
// The signs, their meanings and the explanations all come from the exam about signs (exam-borden.js), so the game
// has no rules of its own. The scene is drawn here; the style is in signgame.css.
// The best scores are part of the progress of the player (kinds "signs" and "signStars" in progress.js).

const SIGN_TEXT = {
  ar: {
    title: "فريق علامات المرور", sub: "أنت تعمل مع فريق الطريق. علّق العلامة الصحيحة قبل أن ينتهي الوقت.",
    level: "المستوى", tasks: "المهام", time: "الوقت", sec: "ث", noTime: "بدون وقت", best: "أفضل نتيجة", locked: "أكمل المستوى السابق أولاً",
    place: "علّق هذه العلامة:", kind: "علّق علامة من هذا النوع:", read: "ماذا تعني هذه العلامة؟", check: "هل هذا معنى العلامة؟",
    yes: "نعم، صحيح", no: "لا، خطأ", good: ["صحيح!", "ممتاز!", "أحسنت!", "رائع!"], wrong: "ليس صحيحاً", late: "انتهى الوقت",
    right: "الإجابة الصحيحة", chose: "اخترتَ", next: "أكمل العمل", finish: "النتيجة", again: "ستعود هذه العلامة بعد قليل.", streak: "متتالية", heart: "كسبت قلباً!",
    drive: "إلى المهمة التالية…", paused: "اللعبة متوقفة", resume: "أكمل اللعب", pause: "إيقاف مؤقت", soundOn: "شغّل الصوت", soundOff: "أوقف الصوت", exit: "خروج",
    exitConfirm: "هل تريد الخروج من المستوى؟ ستفقد نقاطك.", lives: "القلوب", score: "النقاط", left: "الوقت المتبقي",
    calm: "وضع هادئ", calmLine: "العب بدون وقت. لا توجد نقاط إضافية للسرعة.",
    book: "دفتر العلامات", bookLine: "أجب عن العلامة بشكل صحيح فتظهر هنا بالألوان. بعد ثلاث إجابات صحيحة تحصل على إطار ذهبي. اضغط على أي علامة لتقرأ معناها.",
    known: "علامات تعرفها", gold: "بإطار ذهبي", back: "رجوع", close: "إغلاق",
    done: "انتهى العمل!", over: "انتهت القلوب", overSub: "انظر إلى العلامات في الأسفل وحاول مرة أخرى.", record: "رقم قياسي جديد!",
    correct: "إجابات صحيحة", longest: "أطول سلسلة", retry: "العب مرة أخرى", nextLevel: "المستوى التالي", levels: "كل المستويات",
    review: "علامات تحتاج إلى مراجعة", games: "كل الألعاب"
  },
  nl: {
    title: "Bordenploeg", sub: "Je werkt bij de wegploeg. Hang het goede bord op voordat de tijd om is.",
    level: "Level", tasks: "Klussen", time: "Tijd", sec: "s", noTime: "geen tijd", best: "Beste score", locked: "Haal eerst het vorige level",
    place: "Hang dit bord op:", kind: "Hang een bord van deze soort op:", read: "Wat betekent dit bord?", check: "Betekent het bord dit?",
    yes: "Ja, klopt", no: "Nee, klopt niet", good: ["Goed!", "Top!", "Netjes!", "Knap!"], wrong: "Niet goed", late: "De tijd is om",
    right: "Goede antwoord", chose: "Jij koos", next: "Verder werken", finish: "Naar het resultaat", again: "Dit bord komt straks terug.", streak: "op rij", heart: "Leven erbij!",
    drive: "Op naar de volgende klus…", paused: "Het spel staat stil", resume: "Verder spelen", pause: "Pauze", soundOn: "Geluid aan", soundOff: "Geluid uit", exit: "Stoppen",
    exitConfirm: "Wil je het level verlaten? Je punten gaan verloren.", lives: "Levens", score: "Punten", left: "Resterende tijd",
    calm: "Rustig spelen", calmLine: "Speel zonder tijd. Je krijgt dan geen extra punten voor snelheid.",
    book: "Bordenboek", bookLine: "Heb je een bord goed, dan krijgt het hier kleur. Na drie keer goed krijgt het een gouden rand. Tik op een bord om te lezen wat het betekent.",
    known: "Borden die je kent", gold: "Met gouden rand", back: "Terug", close: "Sluiten",
    done: "Klus geklaard!", over: "Geen levens meer", overSub: "Bekijk de borden hieronder en probeer het nog eens.", record: "Nieuw record!",
    correct: "Goede antwoorden", longest: "Langste reeks", retry: "Opnieuw spelen", nextLevel: "Volgende level", levels: "Alle levels",
    review: "Borden om te herhalen", games: "Alle spelletjes"
  }
};

/* ---------- The signs ---------- */

// Every sign image with its exam question. The meaning is the right answer, the rule is the explanation.
const SIGN_EXAM = EXAMS.find(e => e.id === "borden").questions;
const SIGNS = Object.fromEntries(SIGN_EXAM.filter(q => q.img).map(q => [q.img.replace(".svg", ""), q]));
const meaning = (id, lang) => SIGNS[id].o[lang][SIGNS[id].c];
// What the sign looks like, for screen readers: the question without "What does it mean?".
const looks = (id, lang) => SIGNS[id].q[lang].replace(/[^.]*[?؟]\s*$/, "").trim();
const signImage = (id, alt = "") => `<img src="images/${id}.svg" alt="${alt}" draggable="false">`;

// The four kinds of signs: questions 1 to 4 of the exam. Signs with an unusual look for their kind are left out.
const SIGN_KINDS = [
  ["J2", "J6", "J9", "J11", "J16", "J17", "J20", "J21", "J27", "J29", "J32"],
  ["A1", "C1", "C7", "C11", "C13", "C14", "C16", "C19", "C21", "F1", "F7"],
  ["D1", "D5", "G7", "G11"],
  ["A4", "C3", "E4", "E6", "G1", "L2"]
];
// Signs that are easy to mix up. They are shown next to each other, because that teaches the difference best.
const LOOKALIKES = [
  ["E1", "E2"], ["E4", "E6"], ["C14", "G11", "C13"], ["C11", "C13", "C14"], ["C16", "G7", "L2"], ["J21", "L2", "G7"], ["D1", "J9"],
  ["A1", "A4", "A1-zone"], ["C19", "C21", "A1"], ["B1", "B2"], ["B2", "F8"], ["H1", "H2"], ["C1", "C2"], ["C7", "C1"], ["F1", "C7"],
  ["C3", "D5"], ["D5", "F7", "J2"], ["J29", "J17"], ["J2", "J20", "J6"], ["J16", "J21"], ["J11", "J27"], ["J32", "J9"], ["B6", "J29"], ["G1", "C3"]
];
// A sign that also says (part of) what another sign says. Those two never compete, so there is always one right answer.
const ALSO_SAYS = {
  C1: ["C2", "C7", "C11", "C13", "C14"], C2: ["C7", "C11", "C13", "C14"], E2: ["E1"], E6: ["E4"], H1: ["A1"], D1: ["C3"], D5: ["F7"],
  G1: ["C13", "C14", "C16", "F7"], G7: ["C7", "C11", "C13", "C14"], G11: ["C7", "C11", "C16"]
};

/* ---------- The levels ---------- */
// do: the kinds of work, in this proportion. place: hang the sign with this meaning, read: choose the meaning of the sign,
// check: is this the meaning, kind: hang any sign of this kind. rack: number of signs to choose from.

const EVERY = Object.keys(SIGNS);
const SIGN_LEVELS = [
  { name: { ar: "أول يوم عمل", nl: "Eerste werkdag" }, place: "polder", look: "day", tasks: 10, time: 14, rack: 3, easy: 1, do: ["place"],
    signs: ["J21", "E4", "B1", "A1", "G11", "J11", "C2", "B6", "D1", "F1", "J16", "H1"] },
  { name: { ar: "انتبه، خطر!", nl: "Let op, gevaar!" }, place: "coast", look: "day", tasks: 10, time: 13, rack: 3, do: ["place", "place", "read"], signs: SIGN_KINDS[0] },
  { name: { ar: "الأولوية والسرعة", nl: "Voorrang en snelheid" }, place: "town", look: "day", tasks: 10, time: 12, rack: 3, do: ["place", "read", "place", "kind"],
    signs: ["B1", "B2", "B6", "A1", "A1-zone", "A4", "F8", "H1", "H2", "J9", "D1"] },
  { name: { ar: "ممنوع!", nl: "Verboden!" }, place: "polder", look: "sunset", tasks: 12, time: 12, rack: 4, do: ["place", "place", "read"],
    signs: ["C1", "C2", "C7", "C11", "C13", "C14", "C16", "C19", "C21", "F1", "F7", "E1", "E2"] },
  { name: { ar: "العلامات الزرقاء", nl: "Blauwe borden" }, place: "town", look: "sunset", tasks: 12, time: 11, rack: 4, do: ["place", "read", "check"],
    signs: ["D1", "D5", "G11", "G7", "E4", "E6", "E1", "E2", "C3", "G1", "L2", "A4", "H1"] },
  { name: { ar: "علامات متشابهة", nl: "Dubbelgangers" }, place: "coast", look: "sunset", tasks: 12, time: 10, rack: 4, do: ["place", "check", "read"],
    signs: ["E1", "E2", "G11", "C14", "C13", "C11", "G7", "C16", "L2", "D1", "J9", "A1", "A4", "B1", "B2", "H1", "H2", "C1", "C2", "J29", "J17"] },
  { name: { ar: "عمل تحت المطر", nl: "Werken in de regen" }, place: "town", look: "rain", tasks: 12, time: 9, rack: 4, do: ["place", "read", "kind", "check"], signs: EVERY },
  { name: { ar: "وردية الليل", nl: "Nachtdienst" }, place: "polder", look: "night", tasks: 12, time: 9, rack: 6, do: ["place", "place", "read"], signs: EVERY },
  { name: { ar: "عاصفة على الساحل", nl: "Storm aan de kust" }, place: "coast", look: "rain", tasks: 14, time: 8, rack: 6, do: ["place", "check", "read", "kind"], signs: EVERY },
  { name: { ar: "اختبار المحترفين", nl: "Meesterproef" }, place: "town", look: "night", tasks: 15, time: 7, rack: 6, do: ["place", "read", "place", "check"], signs: EVERY }
];

/* ---------- Saved on this device ---------- */

// skill: how well every sign is known, 0 to 3. Signs you know less come back more often.
const signSaved = Object.assign({ sound: false, calm: false, skill: {} }, readStore("signgame"));
const saveSigns = () => writeStore("signgame", signSaved);
const signBest = () => activeProgress().signs;
const signStars = () => activeProgress().signStars;
const signOpen = i => i === 0 || signStars()[i - 1] > 0;

let signAudio = null;
function signTones(...list) { // [pitch, start, length]
  if (!signSaved.sound) return;
  try {
    signAudio ||= new AudioContext();
    signAudio.resume();
    for (const [pitch, start, length, type = "sine"] of list) {
      const o = signAudio.createOscillator(), g = signAudio.createGain(), at = signAudio.currentTime + start;
      o.type = type; o.frequency.value = pitch;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(.05, at + .015);
      g.gain.exponentialRampToValueAtTime(.0001, at + length);
      o.connect(g).connect(signAudio.destination);
      o.start(at); o.stop(at + length);
    }
  } catch {}
}
// The sound of a right answer climbs with the streak.
const signSound = {
  good: n => { const p = 523 * 2 ** (Math.min(n - 1, 7) * 2 / 12); signTones([p, 0, .14, "triangle"], [p * 1.5, .08, .26, "triangle"]); },
  wrong: () => signTones([233, 0, .2], [175, .14, .35]),
  tick: () => signTones([880, 0, .05]),
  end: () => signTones([523, 0, .2, "triangle"], [659, .13, .2, "triangle"], [784, .26, .2, "triangle"], [1047, .39, .5, "triangle"])
};

/* ---------- Drawing the scene ---------- */
// Three strips move past at their own speed. One tile is 780 x 300; every strip has three of them, so it can go on for ever.
// While driving only the position of the strips changes. That is cheap, also for an old phone.

const TILE = 780;
const art = (name, more = "") => `<svg class="${name}" ${more} aria-hidden="true" focusable="false">`;
const ink = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const spot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const win = (x, y, w = 9, h = 13) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="var(--win)"/>`;

const tree = (x, s = 1) => `<g transform="translate(${x} 232) scale(${s})">${ink("M-3,0V-40H3V0Z", "#6b4c3b")}${spot(0, -58, 25, "var(--leaf1)")}${spot(-15, -45, 17, "var(--leaf1)")}${spot(14, -47, 18, "var(--leaf2)")}${spot(6, -66, 15, "var(--leaf2)")}</g>`;
const poplarTree = (x, s = 1) => `<g transform="translate(${x} 232) scale(${s})">${ink("M-2.5,0V-20H2.5V0Z", "#6b4c3b")}${ink("M0,-112C16,-84 17,-32 0,-12C-17,-32 -16,-84 0,-112Z", "var(--leaf1)")}${ink("M2,-104C15,-80 15,-34 2,-16Z", "var(--leaf2)")}</g>`;
// A canal house. top: 0 a stepped gable, 1 a neck gable, 2 a bell gable, 3 a straight cornice.
function canalHouse(x, w, h, top, wall) {
  const y = 232 - h, m = w / 2, roof = [
    `M0,${y}v-8h${w * .16}v-9h${w * .16}v-9h${w * .36}v9h${w * .16}v9h${w * .16}v8Z`,
    `M0,${y}q${w * .24},-2 ${w * .28},-26h${w * .44}q${w * .04},24 ${w * .28},26Z`,
    `M0,${y}C${w * .18},${y - 4} ${w * .2},${y - 30} ${m},${y - 32}C${w * .8},${y - 30} ${w * .82},${y - 4} ${w},${y}Z`,
    `M-2,${y}v-7h${w + 4}v7Z`][top];
  const rows = Math.floor((h - 34) / 25), cols = w > 46 ? 3 : 2, gap = w / cols;
  let windows = "";
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) windows += win(gap * (c + .5) - 5, y + 9 + r * 25, 10, 15);
  return `<g transform="translate(${x} 0)">${ink(`M0,232V${y}H${w}V232Z`, wall)}${ink(roof, top === 3 ? "#f3ead9" : wall)}${top < 3 ? win(m - 4, y - 12, 8, 9) : ""}${windows}
    ${ink(`M0,${y + 1}H${w}`, "none", 'stroke="#f3ead9" stroke-width="2.5" opacity=".85"')}${ink(`M${m - 6},232v-22h12v22Z`, "#22314a")}${ink(`M${w - 5},232V${y}h5V232Z`, "#000", 'opacity=".1"')}</g>`;
}
const cow = x => `<g transform="translate(${x} 231)">${ink("M-14,-16q0,-4 4,-4h20q5,0 5,5v7h-29Z", "#f7f3ea")}${ink("M-9,-20h9q2,7 -4,8t-5,-8ZM6,-12h9v4h-8Z", "#2a2f3a")}${ink("M-12,-9h3V0h-3ZM10,-9h3V0h-3ZM14,-20l8,3 1,5 -6,1 -4,-4Z", "#2a2f3a")}</g>`;
const mill = x => `<g transform="translate(${x} 232)">${ink("M-26,0 -16,-84H16L26,0Z", "#7a4a35")}${ink("M0,0V-84H16L26,0Z", "#000", 'opacity=".13"')}${ink("M-31,-32H31v4H-31Z", "#f3ead9")}${ink("M-18,-83Q0,-108 18,-83Z", "#22314a")}
  ${win(-5, -66, 10, 13)}${ink("M-6,0v-19h12V0Z", "#f3ead9")}${[20, 110, 200, 290].map(a => `<g transform="translate(0 -90) rotate(${a})">${ink("M0,0V-74", "none", 'stroke="#4b2e1f" stroke-width="3"')}${ink("M1,-71H14V-16H1M1,-57H14M1,-43H14M1,-29H14", "none", 'stroke="#f3ead9" stroke-width="1.8"')}</g>`).join("")}${spot(0, -90, 4.5, "#ff7a1a")}</g>`;
const farm = x => `<g transform="translate(${x} 232)">${ink("M0,0V-26H76V0Z", "#a8543c")}${ink("M-6,-25 12,-62H64L82,-25Z", "#5a4334")}${ink("M12,-62H64l4,8H8Z", "#fff", 'opacity=".12"')}${win(9, -19)}${win(24, -19)}${ink("M44,0v-20h18V0Z", "#2f6b52")}</g>`;
const lighthouse = x => `<g transform="translate(${x} 226)">${ink("M-16,0 -10,-118H10L16,0Z", "#f7f3ea")}${ink("M-14.6,-28 -13.2,-56H13.2L14.6,-28ZM-11.8,-84 -10.4,-110H10.4L11.8,-84Z", "#c8372d")}${ink("M0,0V-118H10L16,0Z", "#000", 'opacity=".09"')}${ink("M-14,-118H14v4H-14Z", "#22314a")}<rect x="-8" y="-134" width="16" height="16" fill="var(--lamp)"/>${ink("M-11,-134Q0,-148 11,-134Z", "#c8372d")}</g>`;
const beachHut = (x, c) => `<g transform="translate(${x} 232)">${ink("M0,0V-24L15,-36 30,-24V0Z", "#f7f3ea")}${ink("M-3,-22 15,-38 33,-22 30,-19 15,-32 0,-19Z", c)}${ink("M9,0v-18h12V0Z", c)}</g>`;
const dunes = ink("M0,232V206Q60,176 130,196T270,190T400,204T540,178T660,200T780,206V232Z", "var(--dune1)") + ink("M0,232V222Q90,200 190,216T380,214T560,212T780,222V232Z", "var(--dune2)");
const reeds = x => ink(`M${x},224q-2,-12 -8,-18M${x + 3},224q0,-14 1,-22M${x + 6},224q2,-12 8,-17`, "none", 'stroke="var(--leaf1)" stroke-width="2" stroke-linecap="round"');
const turbine = (x, s, a) => `<g transform="translate(${x} 200) scale(${s})" opacity=".8">${ink("M-2,0 -1,-90H1L2,0Z", "#f2f5f9")}${[a, a + 120, a + 240].map(d => ink("M-1.6,0 0,-44 1.6,0Z", "#f2f5f9", `transform="translate(0 -90) rotate(${d})"`)).join("")}</g>`;

const STRIP_FAR = {
  polder: ink("M0,240V206Q40,190 90,204T200,200T320,206T440,198T560,206T690,200T780,206V240Z", "var(--hills)") + ink("M610,206V170l7,-26 7,26V206ZM624,206V186h34v20Z", "var(--hills)"),
  town: ink("M0,240V190h40v-14h30v14h36v-30h22v30h52v-20h38v14h50V150l9,-44 9,44v40h40v-22h44v16h36v-34h26v40h60v-16h30v10h54V160h20l12,-20 12,20v24h70v-14h42v20h18V240Z", "var(--hills)"),
  coast: ink("M0,240V194H780V240Z", "var(--sea)") + ink("M40,204h60M190,212h90M420,203h70M600,210h80", "none", 'stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"') +
    turbine(500, .62, 10) + turbine(556, .5, 50) + turbine(604, .62, 85) + ink("M230,196V160l24,34ZM226,196V168l-15,26ZM206,198h54l-8,9h-38Z", "#f7f3ea")
};
const STRIP_MID = {
  polder: farm(64) + poplarTree(28) + poplarTree(168, .86) + poplarTree(204, 1.02) + cow(268) + cow(322) + mill(420) + tree(500, .8) + poplarTree(560, .8) + poplarTree(594, .95) + poplarTree(628, .85) + cow(690) + tree(744, .74),
  town: [[6, 44, 112, 0, "#a8543c"], [50, 38, 128, 2, "#3f5a78"], [88, 50, 104, 3, "#c98a4b"], [138, 40, 122, 1, "#7c3f35"], [178, 44, 98, 0, "#5d7d6b"], [286, 48, 120, 2, "#b96a45"], [334, 40, 106, 3, "#40536e"],
    [374, 42, 130, 1, "#a8543c"], [416, 50, 100, 0, "#c79a5d"], [532, 42, 116, 1, "#5b4a63"], [574, 50, 104, 2, "#a8543c"], [624, 38, 128, 0, "#3f6f73"], [662, 46, 110, 3, "#b96a45"]].map(h => canalHouse(...h)).join("") + tree(252, .86) + tree(498, .92) + tree(742, .8),
  coast: dunes + lighthouse(236) + reeds(60) + reeds(330) + beachHut(410, "#2f7f9e") + beachHut(450, "#e0a52e") + beachHut(490, "#c8372d") + reeds(600) + reeds(700)
};
const STRIP_GROUND = ink("M0,230H781V300H0Z", "var(--verge)") + ink("M0,238H781V250H0Z", "var(--bike)") + ink("M0,253H781V288H0Z", "var(--road)") +
  ink("M0,254.5H781M0,286.5H781", "none", 'stroke="#fff" stroke-width="1.6" opacity=".75"') + ink("M15,270.5H781", "none", 'stroke="#fff" stroke-width="2.6" stroke-dasharray="30 30" opacity=".85"') +
  Array.from({ length: 26 }, (_, i) => { const x = 12 + i * 30 + i % 3 * 5, y = 292 + i % 2 * 2; return ink(`M${x},302V${y}`, "none", 'stroke="var(--leaf1)" stroke-width="2"') + ink(`M${x - 4},${y - 6}l2.6,2.4L${x},${y - 7.5}l1.4,3.9 2.6,-2.4v4q0,4 -4,4t-4,-4Z`, ["#ff8b3d", "#e5484d", "#ffd23f"][i % 3]); }).join("");

// The lorry of the crew with a lifting arm. Its worker can cheer.
const LORRY = `${art("sg-lorry", 'viewBox="0 -62 290 262"')}
  <ellipse cx="132" cy="198" rx="118" ry="5" fill="#000" opacity=".25"/>
  ${ink("M24,152H236v16H24Z", "#2a3347")}
  ${ink("M70,130 126,42", "none", 'stroke="#d9601a" stroke-width="13" stroke-linecap="round"')}${ink("M126,42 236,34", "none", 'stroke="#ff7a1a" stroke-width="10" stroke-linecap="round"')}${spot(126, 42, 8, "#2a3347")}
  <g class="sg-flags">${ink("M130,48Q180,76 232,40", "none", 'stroke="#fff" stroke-width="1.6"')}${[[142, 54], [160, 60], [178, 62], [196, 59], [213, 52]].map(([x, y], i) => ink(`M${x - 6},${y}h12l-6,13Z`, ["#e5484d", "#fff", "#1d5fd0"][i % 3])).join("")}</g>
  ${ink("M52,132h36v-14q0,-6 -6,-6H58q-6,0 -6,6Z", "#2a3347")}
  ${ink("M20,130H150V156H20Z", "#ff7a1a")}${ink("M20,146H150V156H20Z", "#fff")}${[24, 48, 72, 96, 120].map(x => ink(`M${x},156l10,-10h11l-10,10Z`, "#d9362b")).join("")}
  <text x="85" y="142" text-anchor="middle" font-size="13" font-weight="700" fill="#0a2146">RijWegTheorie.nl</text>
  ${ink("M154,168V98q0,-9 9,-9h42q8,0 12,8l14,32q9,3 9,12v27Z", "#ff7a1a")}${ink("M154,150h86v7h-86Z", "#fff")}${ink("M165,99h37q4,0 6,4l11,25h-54Z", "#22314a")}${ink("M165,99h16l-16,24Z", "#fff", 'opacity=".2"')}
  ${spot(191, 116, 8, "#e9b893")}${ink("M182,113q1,-10 9,-10t10,10Z", "#ffd23f")}${ink("M179,128q2,-7 12,-7t13,7Z", "#c6e04a")}
  <rect x="232" y="140" width="8" height="9" rx="2" fill="#fff3c4"/><rect x="172" y="81" width="18" height="9" rx="4" class="sg-beacon"/>
  ${[60, 206].map(x => `<g class="sg-wheel">${spot(x, 180, 19, "#161c28")}${spot(x, 180, 10, "#c3ccda")}${ink(`M${x - 8},180h16M${x},172v16`, "none", 'stroke="#5b6780" stroke-width="3"')}</g>`).join("")}
  <g class="sg-worker">
    <g class="sg-arms-down">${ink("M242,0l-10,16M264,0l14,2", "none", 'stroke="#c6e04a" stroke-width="8" stroke-linecap="round"')}${spot(280, 2, 4.5, "#e9b893")}</g>
    <g class="sg-arms-up">${ink("M242,2 230,-20M264,2 276,-20", "none", 'stroke="#c6e04a" stroke-width="8" stroke-linecap="round"')}${spot(229, -23, 4.5, "#e9b893")}${spot(277, -23, 4.5, "#e9b893")}</g>
    ${ink("M238,34V4q0,-9 9,-9h12q9,0 9,9v30Z", "#c6e04a")}${ink("M238,14h30v5h-30Z", "#fff")}${spot(253, -19, 12, "#e9b893")}
    ${spot(257, -20, 1.6, "#22314a")}${ink("M252,-14q4,4 8,0", "none", 'stroke="#22314a" stroke-width="1.6" stroke-linecap="round"')}${ink("M239,-22q0,-15 14,-15t14,15h5v3h-33Z", "#ff7a1a")}
  </g>
  ${ink("M230,22h46v26q0,5 -5,5h-36q-5,0 -5,-5Z", "#2a3347")}${ink("M230,22h46v5h-46Z", "#ffd23f")}
</svg>`;

const sceneMarkup = level => {
  // Only the part with something in it, so the strips take little memory: from height y, h high.
  const strip = (name, tile, y, h) => `${art(`sg-strip ${name}`, `viewBox="0 ${y} ${TILE * 3} ${h}" style="top:${y / 3}%;height:${h / 3}%;aspect-ratio:${TILE * 3}/${h}"`)}${[0, 1, 2].map(k => `<g transform="translate(${k * TILE} 0)">${tile}</g>`).join("")}</svg>`;
  const post = name => `<div class="sg-post" id="${name}"><svg viewBox="0 0 100 240" aria-hidden="true">${ink("M46,20h8V240h-8Z", "#9aa6b8")}${ink("M51,20h3V240h-3Z", "#6f7c92")}${ink("M36,240q14,-12 28,0Z", "var(--leaf1)")}</svg><div class="sg-face"></div></div>`;
  return `<div class="sg-scene look-${level.look}" id="sgScene" dir="ltr"><i class="sg-sun"></i>${strip("far", STRIP_FAR[level.place], 100, 140)}${strip("mid", STRIP_MID[level.place], 64, 176)}${strip("ground", STRIP_GROUND, 229, 71)}
    ${post("sgPostA")}${LORRY}${post("sgPostB")}<i class="sg-rain"></i></div>`;
};

/* ---------- One level ---------- */

// The level being played, or null. phase: drive, ask, good (short), told (explanation) or done.
let job = null;
let signPage = "start"; // start, book, or play while there is a job
const signBox = document.getElementById("v-signs");
const signText = () => SIGN_TEXT[currentLang()];
const pick = list => list[Math.floor(Math.random() * list.length)];
const mixed = list => shuffled(list.length).map(k => list[k]);
const calmMotion = () => lessMotion.matches;

function startJob(i) {
  const level = SIGN_LEVELS[i];
  // Signs that are not well known yet come first. A short list starts again.
  const order = () => mixed(level.signs).map(id => [id, (signSaved.skill[id] || 0) + Math.random() * 2.5]).sort((a, b) => a[1] - b[1]).map(([id]) => id);
  let signs = [];
  while (signs.length < level.tasks) signs.push(...order().filter(id => id !== signs.at(-1)));
  signs = mixed(signs.slice(0, level.tasks));
  for (let k = 1; k < signs.length; k++) if (signs[k] === signs[k - 1]) signs[k] = pick(level.signs.filter(id => id !== signs[k - 1] && id !== signs[k + 1]));
  const kinds = mixed(signs.map((_, k) => level.do[k % level.do.length]));
  stopClock();
  job = { i, level, list: signs.map((id, k) => ({ id, type: kinds[k] })), at: 0, phase: "drive", lives: 3, score: 0, streak: 0, longest: 0, correct: 0, missed: [], paused: false, slack: 0, pos: Math.random(), calm: signSaved.calm };
  signPage = "play";
  level.signs.forEach(id => { new Image().src = `images/${id}.svg`; });
  renderSignGame();
  window.scrollTo(0, 0);
  nextTask(0);
}

// Other signs next to the right one: first the lookalikes, then signs from this level.
function rivals(id, count, type, level) {
  const fits = other => other !== id && !(type === "place" ? ALSO_SAYS[other]?.includes(id) : ALSO_SAYS[id]?.includes(other));
  const near = LOOKALIKES.filter(g => g.includes(id)).flat(), kind = SIGN_KINDS.find(k => k.includes(id)) || [];
  const list = level.easy
    ? [...mixed(level.signs.filter(s => !near.includes(s) && !kind.includes(s))), ...mixed(level.signs)]
    : [...mixed(near), ...mixed(level.signs.filter(s => kind.includes(s))), ...mixed(level.signs), ...mixed(EVERY)];
  return [...new Set(list)].filter(fits).slice(0, count);
}

function prepareTask(task) {
  const { level, slack } = job;
  // After a mistake the next task is a bit easier: fewer signs and more time.
  const rack = slack ? 3 : level.rack;
  if (task.type === "kind") {
    task.kind = Math.floor(Math.random() * 4);
    task.id = pick(SIGN_KINDS[task.kind]);
    task.options = mixed([task.id, ...mixed([0, 1, 2, 3].filter(k => k !== task.kind)).slice(0, Math.min(rack, 4) - 1).map(k => pick(SIGN_KINDS[k]))]);
  } else if (task.type === "check") {
    task.says = Math.random() < .5 ? task.id : rivals(task.id, 1, "read", level)[0];
    task.options = [true, false];
  } else task.options = mixed([task.id, ...rivals(task.id, (task.type === "place" ? rack : 3) - 1, task.type, level)]);
  task.time = level.time * (slack ? 1.3 : 1);
  task.chosen = undefined;
}

function nextTask(at) {
  const run = job;
  Object.assign(run, { at, phase: "drive" });
  prepareTask(run.list[at]);
  renderTask();
  driveOn(run.list[at]);
  setTimeout(() => {
    if (job !== run || run.phase !== "drive") return;
    run.phase = "ask";
    renderTask();
    document.getElementById("sgOrder").focus({ preventScroll: true });
    if (!run.calm) startClock(run.list[at].time);
    if (signBox.hidden || document.hidden) pauseSigns(true);
  }, calmMotion() ? 60 : at ? 760 : 950);
}

// choice: a sign, true or false, or null when the time is up.
function answerTask(choice, button) {
  if (job?.phase !== "ask" || job.paused) return;
  const run = job, task = run.list[run.at], share = run.calm ? 0 : clockLeft();
  stopClock();
  task.chosen = choice;
  const right = task.type === "check" ? choice === (task.says === task.id) : choice === task.id;
  const old = signSaved.skill[task.id];
  if (task.type !== "kind") {
    signSaved.skill[task.id] = right ? Math.min(3, (old || 0) + 1) : old ? Math.max(1, old - 1) : 0; // a sign keeps its colour in the book
    saveSigns();
  }
  let heartBack = false;
  if (right) {
    run.streak++;
    run.correct++;
    run.slack = 0;
    run.longest = Math.max(run.longest, run.streak);
    run.gained = 50 + Math.round(25 * share) + Math.min(50, (run.streak - 1) * 10);
    run.score += run.gained;
    if (run.streak % 6 === 0 && run.lives < 3) { run.lives++; heartBack = true; }
    signSound.good(run.streak);
  } else {
    run.streak = 0;
    run.slack = 1;
    run.lives--;
    run.missed.push(task);
    // The sign comes back a few tasks later: remembering it after a short while makes it stick.
    const later = [run.at + 3, run.at + 2].find(k => k < run.list.length);
    run.returns = run.lives > 0 && !!later && task.type !== "kind";
    if (run.returns) run.list[later] = { id: task.id, type: run.list[later].type === "read" ? "read" : "place" };
    signSound.wrong();
  }
  run.phase = right ? "good" : "told";
  showAnswer(task, right, button);
  renderHud();
  renderTask();
  if (right) {
    floatText(heartBack ? `+${run.gained} · ${signText().heart}` : `+${run.gained}`);
    setTimeout(() => { if (job === run && run.phase === "good") goOnTask(); }, 1050);
  } else document.getElementById("sgNext").focus({ preventScroll: true });
}

function goOnTask() {
  const run = job;
  if (run.lives && run.at + 1 < run.list.length) return nextTask(run.at + 1);
  run.phase = "done";
  run.stars = run.lives; // three lives left: three stars
  if (run.stars) {
    run.record = run.score > (signBest()[run.i] || 0);
    record("signStars", run.i, run.stars);
    record("signs", run.i, run.score);
    signSound.end();
  }
  renderSignGame();
  window.scrollTo(0, 0);
  document.getElementById("sgDone").focus({ preventScroll: true });
}

function leaveJob() {
  const busy = job && job.phase !== "done";
  if (busy) {
    pauseSigns(true);
    if (!confirm(signText().exitConfirm)) return;
  }
  stopClock();
  job = null;
  signPage = "start";
  renderSignGame();
  window.scrollTo(0, 0);
}

/* ---------- The clock. The bar is an animation, so it moves smoothly without work for the phone ---------- */

let clock = null; // left: seconds left at the moment `from`, from: null while it stands still
const secondsLeft = () => Math.max(0, clock.left - (clock.from === null ? 0 : (performance.now() - clock.from) / 1000));
const clockLeft = () => clock ? secondsLeft() / clock.seconds : 0;
function startClock(seconds) {
  clock = { seconds, left: seconds, from: null, shown: 4 };
  runClock(true);
  clock.timer = setInterval(() => {
    if (clock.from === null) return;
    const left = Math.ceil(secondsLeft());
    document.getElementById("sgTime").classList.toggle("low", left <= 3);
    if (!left) return answerTask(null);
    if (left < clock.shown) { clock.shown = left; signSound.tick(); }
  }, 100);
}
function runClock(on) {
  if (!clock || on === (clock.from !== null)) return;
  clock.left = secondsLeft();
  clock.from = on ? performance.now() : null;
  const bar = document.querySelector("#sgTime i"), at = `scaleX(${clockLeft()})`;
  clock.bar?.cancel();
  bar.style.transform = at;
  clock.bar = on ? bar.animate([{ transform: at }, { transform: "scaleX(0)" }], { duration: clock.left * 1000, fill: "forwards" }) : null;
}
function stopClock() {
  if (!clock) return;
  runClock(false); // the bar shows how much time was left
  clearInterval(clock.timer);
  clock = null;
}

function pauseSigns(on) {
  if (job?.phase !== "ask" || job.paused === on) return;
  job.paused = on;
  runClock(!on);
  renderTask();
  document.getElementById(on ? "sgResume" : "sgOrder")?.focus({ preventScroll: true });
}

/* ---------- Movement ---------- */

const faceOf = name => document.querySelector(`#${name} .sg-face`);

// Drives to the next post. The old post leaves with its sign, the new one arrives.
function driveOn(task) {
  const scene = document.getElementById("sgScene"), a = document.getElementById("sgPostA"), b = document.getElementById("sgPostB");
  const distance = .9, from = job.pos, first = job.at === 0;
  const time = { duration: calmMotion() ? 0 : first ? 900 : 720, easing: "cubic-bezier(.45,.05,.25,1)" };
  job.pos = (from + distance) % 1;
  for (const [name, speed] of [["far", .12], ["mid", .4], ["ground", 1]]) {
    const el = scene.querySelector(`.sg-strip.${name}`), key = "x" + name, start = job[key] ?? 0, end = start + distance * speed;
    const at = x => `translateX(${(-x * 100 / 3).toFixed(3)}%)`;
    el.style.transform = at(end % 1);
    if (time.duration) el.animate([{ transform: at(start) }, { transform: at(end) }], time);
    job[key] = end % 1;
  }
  const px = distance * scene.clientHeight * TILE / 300;
  a.innerHTML = b.innerHTML;
  a.hidden = first;
  const face = faceOf("sgPostB");
  face.className = "sg-face";
  face.innerHTML = task.type === "read" || task.type === "check" ? signImage(task.id, looks(task.id, currentLang())) : `<span class="sg-empty">?</span>`;
  if (!time.duration) { a.hidden = true; return; }
  const move = (el, x1, x2) => el.animate([{ transform: `translateX(${x1}px)` }, { transform: `translateX(${x2}px)` }], { ...time, fill: "none" });
  move(a, 0, -px).onfinish = () => { a.hidden = true; };
  move(b, px, 0);
  scene.classList.add("driving");
  setTimeout(() => scene.classList.remove("driving"), time.duration);
}

function showAnswer(task, right, button) {
  const scene = document.getElementById("sgScene"), face = faceOf("sgPostB"), lang = currentLang();
  scene.classList.toggle("hot", job.streak >= 5);
  const land = () => {
    face.innerHTML = signImage(task.id, meaning(task.id, lang)) + (right ? `<span class="sg-check">${icon("good")}</span>` : "");
    face.classList.add(right ? "yes" : "fixed");
    if (right) { burst(face); scene.classList.add("cheer"); setTimeout(() => scene.classList.remove("cheer"), 850); }
  };
  const from = button?.querySelector("img")?.getBoundingClientRect(), to = face.getBoundingClientRect();
  if (!from || calmMotion()) return land();
  // The chosen sign flies from the rack to the post. A wrong one drops off again.
  const fly = document.createElement("div");
  fly.className = "sg-fly";
  fly.innerHTML = signImage(task.chosen);
  Object.assign(fly.style, { left: `${to.left}px`, top: `${to.top}px`, width: `${to.width}px`, height: `${to.height}px` });
  signBox.append(fly);
  const dx = from.left + from.width / 2 - to.left - to.width / 2, dy = from.top + from.height / 2 - to.top - to.height / 2, s = from.width / to.width;
  const way = [{ transform: `translate(${dx}px,${dy}px) scale(${s})` }, { transform: `translate(${dx * .35}px,${dy * .3 - 26}px) scale(1.12) rotate(-7deg)`, offset: .65 }, { transform: "none" }];
  fly.animate(way, { duration: 330, easing: "cubic-bezier(.3,.6,.4,1)" }).onfinish = () => {
    if (right) { fly.remove(); return land(); }
    fly.animate([{ transform: "none", opacity: 1 }, { transform: "translateY(6px) rotate(16deg)", opacity: 1, offset: .3 }, { transform: `translate(24px,${to.height * 1.3}px) rotate(75deg)`, opacity: 0 }], { duration: 480, easing: "ease-in" }).onfinish = () => { fly.remove(); land(); };
  };
}

function burst(face) {
  if (calmMotion()) return;
  const n = job.streak >= 5 ? 12 : 8;
  for (let k = 0; k < n; k++) {
    const bit = document.createElement("i"), a = k / n * Math.PI * 2, far = 62 + k % 2 * 18;
    bit.className = "sg-bit";
    bit.style.background = ["#ffd23f", "#ff7a1a", "#fff"][k % 3];
    face.append(bit);
    bit.animate([{ transform: "scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px,${Math.sin(a) * far}px) scale(.3)`, opacity: 0 }], { duration: 560, easing: "ease-out" }).onfinish = () => bit.remove();
  }
}

function floatText(text) {
  const el = document.createElement("span");
  el.className = "sg-float";
  el.dir = "auto";
  el.textContent = text;
  document.getElementById("sgScene").append(el);
  setTimeout(() => el.remove(), 1000);
}

/* ---------- Screens ---------- */

const signSoundButton = () => toolButton("sgSound", signSaved.sound ? "on" : "off", signText()[signSaved.sound ? "soundOff" : "soundOn"]);
function bindSignSound() {
  document.getElementById("sgSound")?.addEventListener("click", () => {
    signSaved.sound = !signSaved.sound;
    saveSigns();
    signSound.good(1);
    if (job && job.phase !== "done") renderHud(); else renderSignGame();
    document.getElementById("sgSound").focus({ preventScroll: true });
  });
}
const signBack = () => `<button class="link sg-back" id="sgGames">${icon("arrow")} ${signText().games}</button>`;
const knownSigns = level => EVERY.filter(id => signSaved.skill[id] >= level).length;

function renderSignGame() {
  if (signPage === "book") renderSignBook();
  else if (!job) renderSignStart();
  else if (job.phase === "done") renderSignResult();
  else renderSignPlay();
}

function renderSignStart() {
  const txt = signText(), lang = currentLang(), best = signBest(), stars = signStars();
  // The first level that is not finished yet stands out.
  const now = SIGN_LEVELS.findIndex((_, i) => signOpen(i) && !stars[i]);
  signBox.innerHTML = `
    ${signBack()}
    <div class="sg-stage sg-hero">
      ${sceneMarkup({ look: document.documentElement.dataset.theme === "dark" ? "night" : "day", place: "polder" })}
      <div class="g-hud"><span class="g-tools">${signSoundButton()}</span></div>
    </div>
    <div class="sg-board"><h1>${txt.title}</h1><p>${txt.sub}</p></div>
    <div class="sg-tools">
      <button class="card sg-tool" id="sgBook"><span class="sg-pile">${["J21", "B1", "D1"].map(id => signImage(id)).join("")}</span><span><strong>${txt.book}</strong><span class="small">${txt.known}: <bdi dir="ltr">${knownSigns(1)} / ${EVERY.length}</bdi></span></span></button>
      <label class="card sg-tool"><input type="checkbox" id="sgCalm" role="switch" ${signSaved.calm ? "checked" : ""}><span><strong>${txt.calm}</strong><span class="small">${txt.calmLine}</span></span></label>
    </div>
    <ol class="sg-levels">${SIGN_LEVELS.map((l, i) => {
      const open = signOpen(i);
      return `
      <li><button class="card sg-level ${i === now ? "now" : ""}" data-job="${i}" ${open ? "" : "disabled"}>
        <span class="sg-number"><span>${open ? i + 1 : icon("lock")}</span></span>
        <span class="g-info"><strong>${l.name[lang]}</strong>
        <span class="small">${open ? `${txt.tasks}: ${l.tasks} · ${signSaved.calm ? txt.noTime : `${txt.time}: ${l.time} ${txt.sec}`}` : txt.locked}</span>
        ${best[i] ? `<span class="small">${txt.best}: <strong>${best[i]}</strong></span>` : ""}</span>
        ${starRow(stars[i] || 0)}
      </button></li>`;
    }).join("")}</ol>`;
  faceOf("sgPostB").innerHTML = signImage("D1");
  document.getElementById("sgPostA").hidden = true;
  bindSignSound();
  document.getElementById("sgGames").addEventListener("click", () => goTo("games"));
  document.getElementById("sgBook").addEventListener("click", () => { signPage = "book"; renderSignGame(); window.scrollTo(0, 0); });
  document.getElementById("sgCalm").addEventListener("change", e => {
    signSaved.calm = e.target.checked;
    saveSigns();
    renderSignGame();
    document.getElementById("sgCalm").focus({ preventScroll: true });
  });
  signBox.querySelectorAll("[data-job]").forEach(b => b.addEventListener("click", () => startJob(Number(b.dataset.job))));
}

// The scene stays the same during a level; only the lives and score on top and the task below it are drawn again.
function renderSignPlay() {
  signBox.innerHTML = `<div class="sg-play"><div class="sg-stage">${sceneMarkup(job.level)}<div class="g-hud" id="sgHud"></div></div><div class="sg-panel" id="sgPanel"></div></div>`;
  document.getElementById("sgPostA").hidden = true;
  renderHud();
  renderTask();
}

function renderHud() {
  const txt = signText();
  document.getElementById("sgHud").innerHTML = `
    <span class="g-hearts" role="img" aria-label="${txt.lives}: ${job.lives}">${[1, 2, 3].map(k => heart(k <= job.lives)).join("")}</span>
    <span class="g-score" aria-label="${txt.score}: ${job.score}">${job.score}</span>
    ${job.streak > 1 ? `<span class="g-score sg-streak ${job.streak >= 5 ? "hot" : ""}" aria-label="${job.streak} ${txt.streak}">${icon("flame")}${job.streak}</span>` : ""}
    <span class="g-tools">${signSoundButton()}${toolButton("sgPause", "pause", txt.pause)}${toolButton("sgExit", "exit", txt.exit)}</span>`;
  bindSignSound();
  document.getElementById("sgPause").addEventListener("click", () => pauseSigns(!job.paused));
  document.getElementById("sgExit").addEventListener("click", leaveJob);
}

function renderTask() {
  const txt = signText(), lang = currentLang(), task = job.list[job.at], { phase } = job, last = !job.lives || job.at + 1 === job.list.length;
  const panel = document.getElementById("sgPanel");
  // The bar of a running clock stays: it is moved along to the new content.
  const bar = document.getElementById("sgTime");
  const kindQ = SIGN_EXAM[task.kind ?? 0], says = task.type === "kind" ? kindQ.o[lang][kindQ.c] : task.type === "read" ? "" : meaning(task.says || task.id, lang);
  const rightText = task.type === "kind" ? says : meaning(task.id, lang), rule = task.type === "kind" ? kindQ.e[lang] : SIGNS[task.id].e[lang];
  const done = phase === "good" || phase === "told";
  let body;
  if (job.paused) body = `<div class="sg-pause"><h2>${txt.paused}</h2><button class="btn accent" id="sgResume">${txt.resume}</button></div>`;
  else if (phase === "drive") body = `<p class="sg-wait">${txt.drive}</p>`;
  else if (phase === "told") body = `
      <div class="sg-told" role="status">
        <h2>${icon("bad")} ${task.chosen === null ? txt.late : txt.wrong}</h2>
        <p class="sg-answer">${signImage(task.id)}<span><span class="small">${txt.right}</span><strong>${rightText}</strong></span></p>
        ${typeof task.chosen === "string" ? `<p class="sg-answer other">${signImage(task.chosen)}<span><span class="small">${txt.chose}</span>${meaning(task.chosen, lang)}</span></p>` : ""}
        <p class="explain">${icon("bulb")} ${rule}${job.returns ? `<br><span class="small">${txt.again}</span>` : ""}</p>
      </div>
      <button class="btn accent" id="sgNext">${last ? txt.finish : txt.next}</button>`;
  else {
    const state = k => !done ? "" : k === task.id || task.type === "check" && k === task.chosen ? "correct" : "off";
    body = `
      <h2 class="sg-order" id="sgOrder" tabindex="-1">${says ? `<span class="small">${txt[task.type]}</span><strong>${says}</strong>` : `<strong>${txt[task.type]}</strong>`}</h2>
      ${task.type === "place" || task.type === "kind"
        ? `<div class="sg-rack ${task.options.length === 4 ? "four" : ""}">${task.options.map((id, n) => `<button class="sg-pick ${state(id)}" data-pick="${id}" ${done ? "disabled" : ""}>${signImage(id, looks(id, lang))}<kbd>${n + 1}</kbd></button>`).join("")}</div>`
        : task.type === "read"
          ? task.options.map((id, n) => `<button class="option g-option ${state(id)}" data-pick="${id}" ${done ? "disabled" : ""}><kbd>${n + 1}</kbd><span>${meaning(id, lang)}</span></button>`).join("")
          : `<div class="sg-yesno">${task.options.map(v => `<button class="option sg-say ${state(v)}" data-pick="${v}" ${done ? "disabled" : ""}>${icon(v ? "good" : "bad")}<span>${txt[v ? "yes" : "no"]}</span></button>`).join("")}</div>`}
      ${phase === "good" ? `<p class="sr-only" role="status">${txt.good[0]} ${rightText}</p>` : ""}`;
  }
  panel.innerHTML = `
    <div class="sg-line"><span class="small">${txt.level} ${job.i + 1}</span><span class="sg-dots" role="img" aria-label="${txt.tasks}: ${job.at + 1} / ${job.list.length}">${job.list.map((x, k) =>
      `<i class="${k < job.at || k === job.at && done ? (job.missed.includes(x) ? "no" : "yes") : k === job.at ? "now" : ""}"></i>`).join("")}</span></div>
    <div class="sg-time" id="sgTime" role="img" aria-label="${txt.left}"><i></i></div>${body}`;
  if (bar && phase !== "drive") document.getElementById("sgTime").replaceWith(bar);
  document.getElementById("sgTime").hidden = job.calm;
  panel.querySelectorAll("[data-pick]").forEach(b => b.addEventListener("click", () => {
    const v = b.dataset.pick;
    answerTask(v === "true" ? true : v === "false" ? false : v, b);
  }));
  document.getElementById("sgNext")?.addEventListener("click", goOnTask);
  document.getElementById("sgResume")?.addEventListener("click", () => pauseSigns(false));
}

const signCard = (id, lang) => `<details class="card sg-card"><summary>${signImage(id, looks(id, lang))}<strong>${meaning(id, lang)}</strong></summary><p>${SIGNS[id].e[lang]}</p></details>`;

function renderSignResult() {
  const txt = signText(), lang = currentLang(), next = job.i + 1, more = job.stars && SIGN_LEVELS[next];
  // Orders for a kind of sign show the rule of that kind.
  const missed = [...new Set(job.missed.filter(x => x.type !== "kind").map(x => x.id))], kinds = [...new Set(job.missed.filter(x => x.type === "kind").map(x => x.kind))];
  signBox.innerHTML = `
    <div class="sg-result ${job.stars ? "won" : ""}">
      <p class="small">${txt.level} ${next} · ${job.level.name[lang]}</p>
      <h1 id="sgDone" tabindex="-1">${job.stars ? txt.done : txt.over}</h1>
      ${starRow(job.stars)}
      <p class="score">${job.score}</p>
      ${job.record ? `<p class="g-chip">${icon("cup")} ${txt.record}</p>` : signBest()[job.i] ? `<p>${txt.best}: <strong>${signBest()[job.i]}</strong></p>` : ""}
      <p>${txt.correct}: <bdi dir="ltr">${job.correct} / ${job.list.length}</bdi> · ${txt.longest}: ${job.longest}</p>
      ${job.stars ? "" : `<p>${txt.overSub}</p>`}
      <div class="sg-buttons">${more ? `<button class="btn accent" id="sgUp">${txt.nextLevel}</button>` : ""}
      <button class="btn ${more ? "ghost" : "accent"}" id="sgAgain">${txt.retry}</button>
      <button class="btn ghost" id="sgLevels">${txt.levels}</button></div>
    </div>
    ${job.missed.length ? `<h2>${txt.review}</h2>${missed.map(id => signCard(id, lang).replace("<details", "<details open")).join("")}${kinds.map(k =>
      `<details class="card sg-card" open><summary>${signImage(SIGN_KINDS[k][0])}<strong>${SIGN_EXAM[k].o[lang][SIGN_EXAM[k].c]}</strong></summary><p>${SIGN_EXAM[k].e[lang]}</p></details>`).join("")}` : ""}`;
  document.getElementById("sgUp")?.addEventListener("click", () => startJob(next));
  document.getElementById("sgAgain").addEventListener("click", () => startJob(job.i));
  document.getElementById("sgLevels").addEventListener("click", leaveJob);
}

function renderSignBook() {
  const txt = signText(), lang = currentLang();
  signBox.innerHTML = `
    <button class="link sg-back" id="sgStart">${icon("arrow")} ${txt.back}</button>
    <h1>${txt.book}</h1><p>${txt.bookLine}</p>
    <p class="sg-count">${txt.known}: <strong><bdi dir="ltr">${knownSigns(1)} / ${EVERY.length}</bdi></strong> · ${txt.gold}: <strong>${knownSigns(3)}</strong></p>
    <div class="sg-book">${EVERY.map(id => {
      const n = signSaved.skill[id] || 0;
      return `<button class="sg-sticker ${n >= 3 ? "gold" : n ? "" : "new"}" data-sign="${id}" aria-expanded="false">${signImage(id, looks(id, lang))}</button>`;
    }).join("")}</div>
    <div class="sg-sheet card" id="sgSheet" role="status" hidden></div>`;
  document.getElementById("sgStart").addEventListener("click", () => { signPage = "start"; renderSignGame(); window.scrollTo(0, 0); });
  const sheet = document.getElementById("sgSheet"), stickers = signBox.querySelectorAll("[data-sign]");
  const show = (id, from) => {
    stickers.forEach(b => b.setAttribute("aria-expanded", String(b.dataset.sign === id)));
    sheet.hidden = !id;
    if (!id) return from?.focus({ preventScroll: true });
    sheet.innerHTML = `${signImage(id)}<div><strong>${meaning(id, lang)}</strong><p>${SIGNS[id].e[lang]}</p></div><button class="g-tool" id="sgClose" aria-label="${txt.close}">${icon("close")}</button>`;
    document.getElementById("sgClose").addEventListener("click", () => show(null, from));
  };
  stickers.forEach(b => b.addEventListener("click", () => show(b.getAttribute("aria-expanded") === "true" ? null : b.dataset.sign, b)));
}

/* ---------- Everything around it ---------- */

const watchSigns = () => { if (signBox.hidden || document.hidden) pauseSigns(true); };
new MutationObserver(watchSigns).observe(signBox, { attributes: true, attributeFilter: ["hidden"] });
document.addEventListener("visibilitychange", watchSigns);

document.addEventListener("keydown", e => {
  if (signBox.hidden || !job || e.ctrlKey || e.altKey || e.metaKey || e.target.closest("nav")) return;
  if (/^[1-6]$/.test(e.key)) signBox.querySelectorAll("[data-pick]")[e.key - 1]?.click();
  if (e.key === "Escape" || e.key.toLowerCase() === "p") pauseSigns(!job.paused);
});
document.addEventListener("langchange", () => {
  if (!job || job.phase === "done" || signPage !== "play") return renderSignGame();
  renderHud(); // a level goes on where it was
  renderTask();
});
document.addEventListener("progress", () => { if (!job && signPage === "start") renderSignGame(); });
