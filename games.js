// games.js
// The page with all games. A new game gets a line in GAMES: its page, texts, picture and the scores it saves.

const GAMES_TEXT = {
  ar: { title: "الألعاب", sub: "تعلّم نظرية القيادة وأنت تلعب. تجمع النقاط في كل لعبة.", play: "العب", best: "أفضل نتيجة", none: "لم تلعبها بعد", stars: "نجوم", levels: "مستويات",
    game: "تقترب سيارتك من موقف على الطريق، والوقت يمر. ماذا تفعل؟", signs: "أنت في فريق الطريق. اقرأ المهمة وعلّق العلامة الصحيحة على العمود." },
  nl: { title: "Spelletjes", sub: "Leer de rijtheorie terwijl je speelt. In elk spel verdien je punten.", play: "Speel", best: "Beste score", none: "Nog niet gespeeld", stars: "sterren", levels: "levels",
    game: "Je rijdt op een situatie af en de klok loopt. Wat doe jij?", signs: "Je zit in de wegploeg. Lees de klus en hang het goede bord aan de paal." }
};

// The road of the driving game, seen from behind the car.
const drivePicture = () => {
  const put = (x, y, s, drawing) => `<g transform="translate(${x} ${y}) scale(${s})">${drawing}</g>`;
  return `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <circle cx="410" cy="112" r="34" fill="#fff" opacity=".55"/><path d="M0,170V146Q80,120 170,142T350,134T600,146V170Z" fill="var(--c-hills)"/><path d="M0,166H600V300H0Z" fill="var(--c-grass)"/>
    ${[[212, 170, .2], [168, 180, .3], [96, 200, .5]].map(([x, y, s], k) => put(x, y, s, DRAW.poplar({ k }))).join("")}${[[390, 170, .2], [436, 180, .3]].map(([x, y, s], k) => put(x, y, s, DRAW.poplar({ k }))).join("")}
    <path d="M288,166H312L520,300H80Z" fill="var(--c-road)"/><path d="M287,166 72,300h12L289,166ZM311,166 516,300h12L313,166Z" fill="#fff" opacity=".85"/>
    <path d="M299.300,172h1.400l.8,12h-3ZM298,192h4l1.600,20h-7.200ZM295.500,224h9l3,32h-15ZM291,270h18l3,30h-24Z" fill="#fff" opacity=".9"/>
    <g transform="translate(532 262) scale(1.25)"><path d="M-3,0V-96H3V0Z" fill="#8794a8"/><image href="images/D1.svg" x="-34" y="-146" width="68" height="68"/></g>
    ${put(262, 192, .2, DRAW.carFront({ c: "#d9534f" }))}${put(372, 286, .82, DRAW.carRear({ c: "#1d5fd0" }))}</svg>`;
};

const GAMES = [
  { view: "game", name: lang => GAME_TEXT[lang].title, picture: drivePicture, levels: LEVELS.length, best: p => p.best, stars: p => p.stars },
  { view: "signs", name: lang => SIGN_TEXT[lang].title, picture: () => signPicture(), levels: SIGN_LEVELS.length, best: p => p.signs, stars: p => p.signStars }
];

// The lorry of the sign game on a quiet road.
const signPicture = () => `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
    <g transform="translate(-40 0)">${STRIP_FAR.polder}${STRIP_MID.polder}${STRIP_GROUND}</g>
    <path d="M437,120h7V300h-7Z" fill="#8794a8"/><image href="images/J21.svg" x="382" y="66" width="116" height="104"/>
    <svg x="86" y="54" width="258" height="233" viewBox="0 -62 290 262">${LORRY.replace(/^<svg[^>]*>|<\/svg>$/g, "")}</svg></svg>`;

const gamesBox = document.getElementById("v-games");
function renderGames() {
  const lang = currentLang(), txt = GAMES_TEXT[lang], progress = activeProgress();
  gamesBox.innerHTML = `
    <header class="games-top"><div class="games-sign"><h1>${txt.title}</h1><p>${txt.sub}</p></div></header>
    <div class="games-list">${GAMES.map(g => {
      const best = Math.max(0, ...Object.values(g.best(progress))), stars = Object.values(g.stars(progress)).reduce((a, b) => a + b, 0);
      return `
      <article class="game-card">
        <div class="game-art game-art-${g.view}">${g.picture()}</div>
        <div class="game-body">
          <h2>${g.name(lang)}</h2>
          <p>${txt[g.view]}</p>
          <dl class="game-facts">
            <div><dt>${icon("cup")} ${txt.best}</dt><dd>${best || `<span class="small">${txt.none}</span>`}</dd></div>
            <div><dt><svg class="game-star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z"/></svg> ${txt.stars}</dt><dd dir="ltr">${stars} / ${g.levels * 3}</dd></div>
          </dl>
          <button class="btn accent" data-play="${g.view}" aria-label="${txt.play}: ${g.name(lang)}">${icon("play")} ${txt.play}</button>
        </div>
      </article>`;
    }).join("")}</div>`;
  gamesBox.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => goTo(b.dataset.play)));
}
document.addEventListener("langchange", renderGames);
document.addEventListener("progress", renderGames);
