// mycar.js
// "My car": a small car next to the welcome and on the account page. Colours and styles open at the levels of the points.
// Kept with ownData(): on this device, or in the private account of a signed-in user. The games do not use it.

const CAR_STYLES = [["city", 1], ["family", 3], ["suv", 5], ["cabrio", 7], ["sport", 9]]; // [style, from level]
const CAR_COLORS = [["orange", 1, "#ff7a1a"], ["blue", 1, "#2f7de1"], ["green", 2, "#2f9e5b"], ["white", 3, "#f1f4f9"], ["red", 4, "#d43a34"], ["purple", 6, "#7a4fd0"], ["black", 8, "#2b3344"], ["gold", 10, "#e0ab22"]];

const MYCAR_TEXT = {
  ar: {
    title: "سيارتي", line: "كلما ارتفع مستواك، فُتحت لك أشكال وألوان جديدة. تظهر سيارتك هنا وبجانب الترحيب.", style: "الشكل", color: "اللون", from: n => `من المستوى ${n}`,
    styles: { city: "سيارة صغيرة", family: "سيارة عائلية", suv: "سيارة عالية", cabrio: "سيارة مكشوفة", sport: "سيارة رياضية" },
    colors: { orange: "برتقالي", blue: "أزرق", green: "أخضر", white: "أبيض", red: "أحمر", purple: "بنفسجي", black: "أسود", gold: "ذهبي" }
  },
  nl: {
    title: "Mijn auto", line: "Hoe hoger je niveau, hoe meer modellen en kleuren je kunt kiezen. Je auto staat hier en naast de begroeting.", style: "Model", color: "Kleur", from: n => `Vanaf niveau ${n}`,
    styles: { city: "Stadsauto", family: "Gezinsauto", suv: "SUV", cabrio: "Cabrio", sport: "Sportauto" },
    colors: { orange: "Oranje", blue: "Blauw", green: "Groen", white: "Wit", red: "Rood", purple: "Paars", black: "Zwart", gold: "Goud" }
  }
};

// { style, color, t }: t is the time of the choice, the newest choice wins. {} means nothing chosen yet.
const carData = ownData("car", (...list) => list.filter(c => c && Number.isFinite(c.t) && CAR_STYLES.some(([id]) => id === c.style) && CAR_COLORS.some(([id]) => id === c.color))
  .sort((a, b) => b.t - a.t).map(({ style, color, t }) => ({ style, color, t }))[0] || {});

const carLevel = () => levelOf(pointsOf(activeProgress())).level;
// What is shown: a choice that is not open at this level (for example without the account) becomes the first one.
function myCar() {
  const level = carLevel(), pick = (list, id) => (list.find(([name, from]) => name === id && from <= level) || list[0])[0];
  return { style: pick(CAR_STYLES, carData.value.style), color: pick(CAR_COLORS, carData.value.color) };
}

/* ---------- Drawing: 120 x 52, the car drives to the right ---------- */

const CAR_BODY = {
  city: ["M12 41V27q0-4 4-5l6-13q1.500-3 5-3h34q4 0 6.500 3l12 13 21 3q7 1 7 8v8z", "M27 21l5-10h13v10zM50 21V11h10q2 0 3.500 1.500L71 21z"],
  family: ["M5 41V28q0-5 6-6l14-2 12-11q3-3 7-3h24q4 0 7 3l12 12 20 3q8 1 8 8v9z", "M34 20l8-7.500q1.500-1.500 4-1.500h8v9zM59 20v-9h8q2 0 4 2l7 7z"],
  suv: ["M7 40V10q0-5 5-5h54q4 0 6 3l10 13 24 3q8 1 8 8v8z", "M14 20v-9h17v9zM36 20v-9h16v9zM57 20v-9h7q2 0 3 1.500l5 7.500z"],
  cabrio: ["M5 41V29q0-5 6-5h50l0 0h20l24 3q10 1 10 8v6z", ""],
  sport: ["M4 41v-9q0-5 6-6l18-3 14-8q4-2 8-2h12q5 0 9 3l14 8 22 4q8 2 8 9v4z", "M36 23l9-5q2-1 5-1h7v6zM62 23v-6q3 0 6 2l7 4z"]
};
const CAR_MORE = {
  city: "", family: "", suv: '<path d="M14 3.500h48" stroke="#5d6b84" stroke-width="3" stroke-linecap="round"/>',
  cabrio: '<path d="M70 24 60 11" stroke="#5d6b84" stroke-width="3" stroke-linecap="round"/><path d="M33 24v-8q0-3 3-3t3 3v8zM47 24v-8q0-3 3-3t3 3v8z" fill="#5a3a28"/>',
  sport: '<path d="M6 26V16h14" fill="none" stroke="#2b3344" stroke-width="4" stroke-linejoin="round"/>'
};
function carPicture({ style, color }, name = "") {
  const [body, glass] = CAR_BODY[style], paint = CAR_COLORS.find(([id]) => id === color)[2];
  return `<svg class="my-car" viewBox="0 0 120 52" ${name ? `role="img" aria-label="${name}"` : 'aria-hidden="true"'}>
    ${CAR_MORE[style]}<path d="${body}" fill="${paint}" stroke="#14213d" stroke-opacity=".45" stroke-width="1.500" stroke-linejoin="round"/>
    ${glass ? `<path d="${glass}" fill="#cfe6fb" stroke="#14213d" stroke-opacity=".5"/>` : ""}
    <path d="M14 34h92" stroke="#14213d" stroke-opacity=".2" stroke-width="2"/><path d="M102 30h4" stroke="#fff3c4" stroke-width="4" stroke-linecap="round"/><path d="M14 31h2" stroke="#e0483f" stroke-width="4" stroke-linecap="round"/>
    ${[29, 91].map(x => `<circle cx="${x}" cy="41" r="10" fill="#1a2233"/><circle cx="${x}" cy="41" r="5" fill="#c9d2e0"/>`).join("")}</svg>`;
}

/* ---------- The choice on the account page ---------- */

function renderMyCar() {
  const box = document.getElementById("myCar");
  if (!box) return;
  const txt = MYCAR_TEXT[currentLang()], level = carLevel(), car = myCar();
  // A closed choice stays readable for a screen reader, with the level that opens it.
  const choice = (kind, [id, from], inside) => {
    const name = txt[kind + "s"][id], open = from <= level;
    return `<label class="mc-choice${open ? "" : " closed"}"><input type="radio" name="car-${kind}" value="${id}"${car[kind] === id ? " checked" : ""}${open ? "" : " disabled"}>
      ${inside}<span>${name}</span>${open ? "" : `<span class="mc-from">${icon("lock")} ${txt.from(from)}</span>`}</label>`;
  };
  box.innerHTML = `
    <h2>${txt.title}</h2><p>${txt.line}</p>
    <div class="mc-stage">${carPicture(car, `${txt.styles[car.style]}, ${txt.colors[car.color]}`)}</div>
    <fieldset><legend>${txt.style}</legend><div class="mc-choices">${CAR_STYLES.map(s => choice("style", s, carPicture({ style: s[0], color: car.color }))).join("")}</div></fieldset>
    <fieldset><legend>${txt.color}</legend><div class="mc-choices mc-colors">${CAR_COLORS.map(c => choice("color", c, `<i style="background:${c[2]}"></i>`)).join("")}</div></fieldset>`;
  box.querySelectorAll("input").forEach(input => input.addEventListener("change", () => {
    const kind = input.name.slice(4);
    carData.value = { ...myCar(), [kind]: input.value, t: Date.now() }; // draws everything again through the event "own"
    document.querySelector(`#myCar input[name="${input.name}"][value="${input.value}"]`)?.focus({ preventScroll: true });
  }));
}
for (const event of ["own", "progress"]) document.addEventListener(event, () => { renderMyCar(); renderHello(); });
