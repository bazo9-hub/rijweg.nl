// party.js
// A short party when an exam is passed: a message and 2.5 seconds of confetti. With "Reduce Motion" only the message.

const PARTY_TEXT = {
  ar: { title: "مبروك!", line: "وصلت إلى درجة النجاح في هذا الامتحان التدريبي. أحسنت!" },
  nl: { title: "Gefeliciteerd!", line: "Je bent geslaagd voor dit oefenexamen. Goed gedaan!" }
};

function showParty() {
  const exam = EXAMS[current.index], score = exam.questions.filter((q, n) => current.answers[n] === q.c).length;
  if (score < Math.ceil(exam.questions.length * 0.88)) return;
  const txt = PARTY_TEXT[currentLang()], box = document.createElement("div");
  box.className = "p-party";
  box.setAttribute("role", "status");
  document.getElementById("resultMore").before(box);
  // A screen reader reads a status when its text comes in, not when it is there at once.
  setTimeout(() => { box.innerHTML = `${icon("cup")}<div><h2>${txt.title}</h2><p>${txt.line}</p></div>`; }, 50);
  if (current.party) return; // only once, not again when the language changes
  current.party = true;
  if (!lessMotion.matches) confetti();
}

function confetti(time = 2500) {
  document.getElementById("confetti")?.remove();
  const canvas = Object.assign(document.createElement("canvas"), { id: "confetti", width: innerWidth, height: innerHeight }), ctx = canvas.getContext("2d");
  if (!ctx) return;
  canvas.setAttribute("aria-hidden", "true");
  document.body.append(canvas);
  const { width, height } = canvas, colors = ["#ff7a1a", "#1d5fd0", "#ffb020", "#2f9e5b", "#fff", "#d43a34"], random = (a, b) => a + Math.random() * (b - a);
  // From both lower corners up to the middle. All speeds are in pixels per second.
  const pieces = Array.from({ length: Math.min(140, Math.round(width / 5)) }, (_, k) => {
    const left = k % 2 === 0;
    return { x: left ? 0 : width, y: height * .75, vx: random(.1, .9) * Math.min(width, 900) * (left ? 1 : -1), vy: -random(.7, 1.35) * height, size: random(6, 12), turn: random(0, 6), spin: random(-9, 9), color: colors[k % colors.length] };
  });
  const begin = performance.now();
  let last = begin;
  const step = now => {
    const past = now - begin, dt = Math.min(.05, (now - last) / 1000);
    last = now;
    if (past > time || !canvas.isConnected) return canvas.remove();
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = Math.min(1, (time - past) / 500);
    for (const p of pieces) {
      p.vy += height * 1.5 * dt;
      p.vx *= 1 - .9 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.turn += p.spin * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.turn);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4 * Math.cos(p.turn * 2), p.size, p.size / 2 * Math.cos(p.turn * 2) || 1);
      ctx.restore();
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
  setTimeout(() => canvas.remove(), time + 1500); // also when the page is in the background
}
document.addEventListener("examresult", showParty);
