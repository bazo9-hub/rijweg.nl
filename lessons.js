// lessons.js
const LESSONS = [
  {
    id: "voorrang",
    title: { ar: "الأولوية في الطريق", nl: "Voorrang" },
    points: {
      ar: [
        "عند تقاطع بدون إشارات ولا علامات، تعطي الأولوية لمن يأتي من يمينك.",
        "مثلث مقلوب أبيض بإطار أحمر، أو أسنان القرش على الأرض، معناه: أعطِ الأولوية.",
        "علامة قف الحمراء: توقف تماماً حتى لو الطريق فاضي، ثم أعطِ الأولوية.",
        "المعين الأصفر بإطار أبيض يعني أنك على طريق ذي أولوية. وعند علامة نهاية الطريق ذي الأولوية ترجع القاعدة العامة.",
        "أعطِ الطريق دائماً للإسعاف والإطفاء والشرطة عندما تسمع صفارتها وترى أضواءها."
      ],
      nl: [
        "Bij een kruising zonder borden of markeringen geef je voorrang aan verkeer van rechts.",
        "Een omgekeerde witte driehoek met rode rand, of haaientanden op het wegdek, betekent: voorrang verlenen.",
        "Bij een stopbord moet je altijd volledig stoppen, ook als er niemand komt, en daarna voorrang verlenen.",
        "Een gele ruit met witte rand betekent dat je op een voorrangsweg rijdt. Na het bord einde voorrangsweg geldt weer de regel van rechts.",
        "Voertuigen met sirene en zwaailicht, zoals ambulance, brandweer en politie, geef je altijd ruim baan."
      ]
    }
  }
];

function currentLang() {
  return document.documentElement.lang === "nl" ? "nl" : "ar";
}

function renderLessons() {
  const lang = currentLang();
  document.getElementById("v-lessons").innerHTML = LESSONS.map(l => `
    <article class="card">
      <h2>${l.title[lang]}</h2>
      <ol>${l.points[lang].map(p => `<li>${p}</li>`).join("")}</ol>
    </article>
  `).join("");
}

document.addEventListener("langchange", renderLessons);
