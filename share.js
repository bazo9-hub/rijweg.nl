// share.js
// A picture of the result of an exam, to share or to save. It is drawn on this device and only leaves it when the visitor
// shares it. In the picture: the result, the exam and the name of the site. The nickname only if the visitor ticks the box.
// It never has an email address or anything else about the visitor.

const SHARE_TEXT = {
  ar: {
    title: "شارك نتيجتك", text: "نصنع لك صورة فيها نتيجتك واسم الامتحان واسم الموقع.", make: "اصنع الصورة", name: n => `أظهر اسمي المستعار (${n}) في الصورة`,
    send: "مشاركة", save: "تنزيل الصورة", hint: "لإرسال الصورة في واتساب من هذا المتصفح: نزّلها أولاً ثم أرفقها. زر واتساب يرسل نصاً ورابطاً فقط.",
    failed: "تعذّر صنع الصورة. حاول مرة أخرى.", exam: "امتحان تدريبي", pass: "نجحت!", fail: "سأحاول مرة أخرى", by: "الاسم المستعار",
    alt: (s, n, e) => `صورة النتيجة: ${s} من ${n} في امتحان ${e}`, line: (s, n, e) => `حصلت على ${s} من ${n} في امتحان «${e}» التدريبي على RijWegTheorie.nl.`, foot: "تدرّب مجاناً على نظرية القيادة الهولندية", file: "rijweg-natija"
  },
  nl: {
    title: "Deel je resultaat", text: "We maken een afbeelding met je resultaat, de naam van het examen en de naam van de site.", make: "Maak de afbeelding", name: n => `Zet mijn bijnaam (${n}) op de afbeelding`,
    send: "Delen", save: "Afbeelding downloaden", hint: "De afbeelding via WhatsApp sturen vanuit deze browser? Download hem eerst en voeg hem dan toe. De WhatsApp-knop stuurt alleen tekst en een link.",
    failed: "De afbeelding maken is niet gelukt. Probeer het opnieuw.", exam: "Oefenexamen", pass: "Geslaagd!", fail: "Ik probeer het opnieuw", by: "Bijnaam",
    alt: (s, n, e) => `Afbeelding van het resultaat: ${s} van ${n} bij ${e}`, line: (s, n, e) => `Ik had ${s} van de ${n} goed bij het oefenexamen ‘${e}’ op RijWegTheorie.nl.`, foot: "Oefen gratis voor je theorie-examen", file: "rijweg-resultaat"
  }
};
const SITE_ADDRESS = new URL("./", location.href).href; // where the site is open now, without ?… and #…

/* ---------- Drawing: also used for other pictures ---------- */

// Gives a canvas with ready fonts and the direction of the language. draw(ctx, write) makes the picture.
// write(text, x, y, size, options): one line that becomes smaller when it is wider than `max`.
async function drawPicture(width, height, draw) {
  const { font, dir: siteDir } = LANGUAGES[currentLang()], fonts = `${font ? `"${font}", ` : ""}"Readex Pro"`;
  try { await Promise.all([400, 700].map(w => document.fonts.load(`${w} 40px ${fonts}`, "aعжڕ"))); } catch {}
  const canvas = Object.assign(document.createElement("canvas"), { width, height }), ctx = canvas.getContext("2d");
  const write = (text, x, y, size, { color = "#fff", weight = 700, align = "center", max = width - 220, dir = siteDir } = {}) => {
    Object.assign(ctx, { fillStyle: color, textAlign: align, textBaseline: "alphabetic", direction: dir });
    do ctx.font = `${weight} ${size}px ${fonts}, system-ui, sans-serif`; while (ctx.measureText(text).width > max && (size -= 2) > 16);
    ctx.fillText(text, x, y);
  };
  draw(ctx, write);
  return canvas;
}
// A nickname keeps its own direction, also in a text in the other language.
const nameDir = name => /^[^\p{L}]*[\u0590-\u08ff]/u.test(name) ? "rtl" : "ltr";
function roundBox(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
// The wheel of the logo.
function drawLogo(ctx, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = "#fff";
  ctx.lineWidth = r * .28;
  ctx.beginPath(); ctx.arc(0, 0, r * .86, 0, 7); ctx.stroke();
  for (let k = 0; k < 4; k++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, r * .8); ctx.stroke(); }
  ctx.fillStyle = "#ff7a1a";
  ctx.beginPath(); ctx.arc(0, 0, r * .3, 0, 7); ctx.fill();
  ctx.restore();
}
const pictureFile = (canvas, name) => new Promise((done, stop) => canvas.toBlob(b => b ? done(new File([b], `${name}.png`, { type: "image/png" })) : stop(new Error("no picture")), "image/png"));
function savePicture(file) {
  const url = URL.createObjectURL(file), a = Object.assign(document.createElement("a"), { href: url, download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
const canShareFile = file => { try { return !!navigator.canShare?.({ files: [file] }); } catch { return false; } };

// The picture itself with its buttons. what: { file, alt, line (text next to the picture) }
function showPicture(box, { file, alt, line }) {
  const txt = SHARE_TEXT[currentLang()], url = URL.createObjectURL(file), direct = canShareFile(file);
  box.innerHTML = `
    <img class="h-picture" src="${url}" alt="${safe(alt)}">
    <div class="u-buttons">
      ${direct ? `<button class="btn accent" data-h="send">${icon("share")} ${txt.send}</button>` : ""}
      <button class="btn ${direct ? "ghost" : "accent"}" data-h="save">${icon("download")} ${txt.save}</button>
      <a class="btn ghost" href="https://wa.me/?text=${encodeURIComponent(`${line} ${SITE_ADDRESS}`)}" target="_blank" rel="noopener noreferrer">${icon("contact")} WhatsApp</a>
    </div>
    ${direct ? "" : `<p class="small">${txt.hint}</p>`}`;
  box.querySelector("img").addEventListener("load", () => URL.revokeObjectURL(url), { once: true });
  box.querySelector('[data-h="save"]').addEventListener("click", () => savePicture(file));
  box.querySelector('[data-h="send"]')?.addEventListener("click", () =>
    navigator.share({ files: [file], text: `${line} ${SITE_ADDRESS}` }).catch(e => { if (e?.name !== "AbortError") savePicture(file); }));
}

/* ---------- The card of an exam ---------- */

function drawResult({ title, score, total, need, nickname }) {
  const txt = SHARE_TEXT[currentLang()], ok = score >= need;
  return drawPicture(1080, 1080, (ctx, write) => {
    // Like a Dutch signpost: blue, with a white line along the edge.
    ctx.fillStyle = "#0b2a5b"; ctx.fillRect(0, 0, 1080, 1080);
    ctx.fillStyle = "#1a4f9e"; roundBox(ctx, 36, 36, 1008, 1008, 64); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 8; roundBox(ctx, 58, 58, 964, 964, 46); ctx.stroke();
    drawLogo(ctx, 298, 154, 36);
    write("RijWegTheorie.nl", 352, 172, 52, { align: "left", dir: "ltr", max: 480 });
    write(txt.exam, 540, 282, 36, { weight: 400, color: "#cfe0ff" });
    write(title, 540, 356, 60);
    write(`${score} / ${total}`, 540, 582, 190, { dir: "ltr" });
    // The road to the end: the car stands at the score, the line is the pass mark.
    const x = 140, w = 800, y = 700, at = n => x + w * n / total;
    ctx.fillStyle = "#2b3446"; roundBox(ctx, x - 20, y - 44, w + 40, 88, 26); ctx.fill();
    ctx.fillStyle = "#fff";
    for (let k = 0; k < 14; k++) ctx.fillRect(x + 10 + k * 57, y - 3, 30, 6);
    ctx.fillRect(at(need) - 5, y - 44, 10, 88);
    ctx.save();
    ctx.translate(Math.min(x + w - 34, Math.max(x + 34, at(score))), y);
    ctx.fillStyle = "#ff7a1a"; roundBox(ctx, -52, -25, 104, 50, 17); ctx.fill();
    ctx.fillStyle = "#22314a"; roundBox(ctx, 6, -19, 18, 38, 6); ctx.fill(); roundBox(ctx, -36, -18, 12, 36, 5); ctx.fill();
    ctx.fillStyle = "#fff6d6"; ctx.fillRect(46, -20, 6, 11); ctx.fillRect(46, 9, 6, 11);
    ctx.restore();
    const width = nickname ? 460 : 560;
    ctx.fillStyle = ok ? "#1f7a45" : "#0b2a5b"; roundBox(ctx, 540 - width / 2, 784, width, 84, 42); ctx.fill();
    write(ok ? txt.pass : txt.fail, 540, 841, 44, { max: width - 50 });
    if (nickname) write(nickname, 540, 916, 42, { dir: nameDir(nickname) });
    write(txt.foot, 540, nickname ? 954 : 936, 28, { weight: 400, color: "#cfe0ff" });
    write(SITE_ADDRESS.replace(/^https?:\/\/|\/$/g, ""), 540, nickname ? 988 : 980, 28, { dir: "ltr" });
  });
}

let shareNickname = false; // never on by itself

function renderShare() {
  const lang = currentLang(), txt = SHARE_TEXT[lang], exam = EXAMS[current.index], total = exam.questions.length;
  const score = exam.questions.filter((q, n) => current.answers[n] === q.c).length, name = account?.nickname;
  const box = document.createElement("div");
  box.className = "card h-share";
  box.innerHTML = `
    <h2>${txt.title}</h2><p>${txt.text}</p>
    ${name ? `<label class="a-check"><input type="checkbox" id="hName"${shareNickname ? " checked" : ""}> <span>${safe(txt.name(name))}</span></label>` : ""}
    <button class="btn accent" id="hMake">${icon("picture")} ${txt.make}</button>
    <div id="hOut" aria-live="polite"></div>`;
  document.getElementById("resultMore").append(box);
  const make = async () => {
    const out = document.getElementById("hOut");
    try {
      const canvas = await drawResult({ title: exam.title[lang], score, total, need: Math.ceil(total * 0.88), nickname: shareNickname ? account?.nickname : "" });
      const file = await pictureFile(canvas, txt.file);
      if (out.isConnected) showPicture(out, { file, alt: txt.alt(score, total, exam.title[lang]), line: txt.line(score, total, exam.title[lang]) });
    } catch { out.innerHTML = `<p class="open-note" role="alert">${txt.failed}</p>`; }
  };
  document.getElementById("hMake").addEventListener("click", make);
  document.getElementById("hName")?.addEventListener("change", e => {
    shareNickname = e.target.checked;
    if (document.querySelector("#hOut img")) make();
  });
}
document.addEventListener("examresult", renderShare);
