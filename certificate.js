// certificate.js
// When all lessons are read and all exams are passed, the visitor can make a practice certificate as a picture. It is
// drawn on this device. On it: the date and, for a signed-in user who wants it, the nickname. Never a real name or an
// email address. It says clearly that it is not an official document.

const CERT_TEXT = {
  ar: {
    title: "شهادة التدريب", text: "قرأت كل الدروس ونجحت في كل الامتحانات. اصنع شهادة تدريب كصورة لتنزيلها.", todo: "اقرأ كل الدروس وانجح في كل الامتحانات، وستتمكن من تنزيل شهادة تدريب.", lessons: "الدروس", exams: "الامتحانات",
    notOfficial: "هذه شهادة تدريب من RijWeg NL، وليست وثيقة رسمية.", make: "اصنع الشهادة", name: n => `أظهر اسمي المستعار (${n}) على الشهادة`, guest: "تريد اسمك المستعار على الشهادة؟ سجّل الدخول أولاً.",
    head: "شهادة تدريب", to: "تُمنح إلى", done: "قرأ كل الدروس ونجح في كل الامتحانات التدريبية", doneName: "بعد قراءة كل الدروس والنجاح في كل الامتحانات التدريبية", on: "التاريخ", foot: ["هذه شهادة تدريب من RijWeg NL.", "ليست وثيقة رسمية ولا تُثبت النجاح في امتحان النظري."],
    line: "أكملت كل الدروس والامتحانات التدريبية على RijWeg NL.", file: "rijweg-shahada", failed: "تعذّر صنع الشهادة. حاول مرة أخرى."
  },
  nl: {
    title: "Oefencertificaat", text: "Je hebt alle lessen gelezen en bent geslaagd voor alle examens. Maak je oefencertificaat als afbeelding om te downloaden.", todo: "Lees alle lessen en slaag voor alle examens. Dan kun je een oefencertificaat downloaden.", lessons: "Lessen", exams: "Examens",
    notOfficial: "Dit is een oefencertificaat van RijWeg NL, geen officieel document.", make: "Maak het certificaat", name: n => `Zet mijn bijnaam (${n}) op het certificaat`, guest: "Wil je je bijnaam erop? Log dan eerst in.",
    head: "Oefencertificaat", to: "voor", done: "Alle lessen gelezen en geslaagd voor alle oefenexamens", doneName: "Alle lessen gelezen en geslaagd voor alle oefenexamens", on: "Datum", foot: ["Dit is een oefencertificaat van RijWeg NL.", "Het is geen officieel document en geen bewijs dat je bent geslaagd voor het theorie-examen."],
    line: "Ik heb alle lessen en oefenexamens van RijWeg NL afgerond.", file: "rijweg-oefencertificaat", failed: "Het certificaat maken is niet gelukt. Probeer het opnieuw."
  }
};
CERT_TEXT.ar.done = CERT_TEXT.ar.doneName;

const certReady = () => lessonsRead() === LESSONS.length && EXAMS.every(examPassed);
// The day on which the last of the two was finished, as kept with the badges.
function certDay() {
  const days = [badgeData.value.alllessons, badgeData.value.allexams].filter(d => /^\d{4}-\d\d-\d\d$/.test(d)).sort();
  return days.length === 2 ? days[1] : dutchDay();
}

function drawCertificate(nickname) {
  const lang = currentLang(), txt = CERT_TEXT[lang];
  const day = new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "nl", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(certDay() + "T12:00:00Z"));
  return drawPicture(1600, 1130, (ctx, write) => {
    ctx.fillStyle = "#1a4f9e"; ctx.fillRect(0, 0, 1600, 1130);
    ctx.fillStyle = "#fff"; roundBox(ctx, 40, 40, 1520, 1050, 40); ctx.fill();
    ctx.strokeStyle = "#ff7a1a"; ctx.lineWidth = 8; roundBox(ctx, 66, 66, 1468, 998, 26); ctx.stroke();
    ctx.fillStyle = "#1a4f9e"; roundBox(ctx, 560, 112, 480, 116, 26); ctx.fill();
    drawLogo(ctx, 640, 170, 36);
    write("RijWeg NL", 700, 188, 50, { align: "left", dir: "ltr", max: 320 });
    const blue = { color: "#0b2a5b", max: 1340 }, grey = { color: "#3d4a63", weight: 400, max: 1340 };
    write(txt.head, 800, 380, 104, blue);
    if (nickname) {
      write(txt.to, 800, 468, 36, grey);
      write(nickname, 800, 570, 84, { ...blue, color: "#b34a00", dir: nameDir(nickname) });
    }
    write(txt.done, 800, nickname ? 668 : 530, 44, blue);
    const y = nickname ? 760 : 660;
    write(`${txt.lessons}: ${LESSONS.length}   ·   ${txt.exams}: ${EXAMS.length}`, 800, y, 38, grey);
    write(`${txt.on}: ${day}`, 800, y + 70, 38, grey);
    ctx.fillStyle = "#ffe9d6"; roundBox(ctx, 130, 892, 1340, 128, 22); ctx.fill();
    write(txt.foot[0], 800, 946, 36, { color: "#5a2a00", max: 1280 });
    write(txt.foot[1], 800, 994, 30, { color: "#5a2a00", weight: 400, max: 1280 });
  });
}

let certNickname = true; // can be switched off

// A card on the account page (also when it is not ready yet) and after the exam that makes it complete.
function certificateCard(place) {
  const txt = CERT_TEXT[currentLang()], ready = certReady(), name = account?.nickname, count = (a, b) => `<bdi dir="ltr">${a} / ${b}</bdi>`;
  place.innerHTML = `
    <h2>${txt.title}</h2><p>${ready ? txt.text : txt.todo}</p>
    ${ready ? `
      ${name ? `<label class="a-check"><input type="checkbox"${certNickname ? " checked" : ""}> <span>${safe(txt.name(name))}</span></label>` : `<p class="small">${txt.guest}</p>`}
      <button class="btn accent" data-cert>${icon("cup")} ${txt.make}</button>` : `<p>${txt.lessons}: ${count(lessonsRead(), LESSONS.length)} · ${txt.exams}: ${count(EXAMS.filter(examPassed).length, EXAMS.length)}</p>`}
    <p class="small">${txt.notOfficial}</p>
    <div class="c-out" aria-live="polite"></div>`;
  const out = place.querySelector(".c-out");
  const make = async () => {
    try {
      const file = await pictureFile(await drawCertificate(certNickname ? account?.nickname : ""), txt.file);
      if (out.isConnected) showPicture(out, { file, alt: `${txt.title}. ${txt.done}. ${txt.foot.join(" ")}`, line: txt.line });
    } catch { out.innerHTML = `<p class="open-note" role="alert">${txt.failed}</p>`; }
  };
  place.querySelector("[data-cert]")?.addEventListener("click", make);
  place.querySelector("input")?.addEventListener("change", e => {
    certNickname = e.target.checked;
    if (out.querySelector("img")) make();
  });
}
function renderCertificate() {
  const box = document.getElementById("certificate");
  if (box) certificateCard(box);
}
// Drawn again only when something in it changes, so a finished picture stays on the page.
let certState = "";
document.addEventListener("progress", () => {
  const now = `${lessonsRead()} ${EXAMS.filter(examPassed).length}`;
  if (now !== certState) renderCertificate();
  certState = now;
});
document.addEventListener("examresult", () => {
  if (!certReady()) return;
  const box = document.createElement("div");
  box.className = "card h-share";
  document.getElementById("resultMore").prepend(box);
  certificateCard(box);
});
