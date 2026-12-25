// legal.js
// The pages in the footer: privacy, terms of use and copyright.
// Update the privacy page when the site starts to use a form, statistics, advertising or cookies.
const LEGAL_DATE = { ar: "آخر تحديث: 25 ديسمبر 2026", nl: "Laatst bijgewerkt: 25 december 2026" };

const LEGAL = {
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      text: [
        "لا نجمع بيانات شخصية: لا حساب ولا إعلانات ولا إحصاءات ولا ملفات تعريف ارتباط (cookies).",
        "يحفظ متصفحك فقط اختيارك للوضع النهاري أو الليلي، ونتائجك ونجومك واختيار الصوت في اللعبة. هذه البيانات تبقى على جهازك. إجاباتك في الامتحانات تبقى على جهازك وتختفي عند إغلاق الصفحة.",
        "الموقع مستضاف على GitHub Pages. تعالج GitHub عنوان IP الخاص بك لعرض الموقع وحمايته.",
        "لديك حقوق حسب قانون الخصوصية (AVG)، ويمكنك تقديم شكوى إلى Autoriteit Persoonsgegevens."
      ]
    },
    nl: {
      title: "Privacybeleid",
      text: [
        "We verzamelen geen persoonsgegevens: geen account, geen advertenties, geen statistieken en geen cookies.",
        "Je browser bewaart alleen je keuze voor dag- of nachtmodus en, van het spel, je beste scores, sterren en geluidskeuze. Die gegevens blijven op je apparaat. Je examenantwoorden blijven op je apparaat en verdwijnen als je de pagina sluit.",
        "De website staat op GitHub Pages. GitHub verwerkt je IP-adres om de website te tonen en te beveiligen.",
        "Je hebt rechten volgens de privacywet (AVG) en kunt een klacht indienen bij de Autoriteit Persoonsgegevens."
      ]
    }
  },
  terms: {
    ar: {
      title: "شروط الاستخدام",
      text: [
        "RijWeg NL موقع مجاني للتدريب الشخصي. ليس تابعاً لـ CBR، وأسئلتنا ليست أسئلة الامتحان الرسمي.",
        "نكتب المحتوى بعناية، لكن قد توجد أخطاء. القانون والعلامات على الطريق هي المرجع دائماً.",
        "أنت مسؤول عن قيادتك. ضمن ما يسمح به القانون، لسنا مسؤولين عن أضرار ناتجة عن استعمال الموقع. ينطبق القانون الهولندي."
      ]
    },
    nl: {
      title: "Gebruiksvoorwaarden",
      text: [
        "RijWeg NL is een gratis website om zelf te oefenen. We horen niet bij het CBR en onze vragen zijn geen echte examenvragen.",
        "We maken de inhoud met zorg, maar er kunnen fouten in staan. De wet en de borden op de weg gaan altijd voor.",
        "Je bent zelf verantwoordelijk voor hoe je rijdt. Voor zover de wet dat toestaat, zijn we niet aansprakelijk voor schade door het gebruik van de website. Het Nederlandse recht is van toepassing."
      ]
    }
  },
  copyright: {
    ar: {
      title: "حقوق النشر",
      text: [
        "© 2026 RijWeg NL. لا تنسخ الدروس أو الأسئلة أو الشروحات بدون إذن.",
        "علامات المرور من Wikimedia Commons وهي ملكية عامة. حقوق الصور لأصحابها، ونستعملها حسب <a href=\"https://www.pexels.com/license/\" target=\"_blank\" rel=\"noopener\">رخصة Pexels</a> أو الرخصة المذكورة بجانب الصورة. صغّرنا الصور فقط.",
        "الخط Readex Pro من مشروع Readex Pro، مجاني حسب <a href=\"fonts/OFL.txt\">رخصة SIL Open Font</a>."
      ],
      credits: "أصحاب الصور"
    },
    nl: {
      title: "Auteursrecht",
      text: [
        "© 2026 RijWeg NL. Neem de lessen, vragen en uitleg niet over zonder toestemming.",
        "De verkeersborden komen van Wikimedia Commons en zijn publiek domein. De rechten op de foto's liggen bij de makers. We gebruiken ze volgens de <a href=\"https://www.pexels.com/license/\" target=\"_blank\" rel=\"noopener\">Pexels-licentie</a> of de licentie die bij de foto staat. We hebben ze alleen verkleind.",
        "Het lettertype is Readex Pro van The Readex Pro Project Authors, gratis onder de <a href=\"fonts/OFL.txt\">SIL Open Font License</a>."
      ],
      credits: "Makers van de foto's"
    }
  }
};

function renderLegal() {
  const lang = currentLang();
  for (const [name, page] of Object.entries(LEGAL)) {
    const { title, text, credits } = page[lang];
    // The list of photographers is made from exam-photos.js, so it is always complete.
    const list = credits ? `
      <details class="card">
        <summary>${credits}</summary>
        <ul class="credits">${Object.entries(PHOTOS).map(([photo, p]) =>
          `<li>${lang === "ar" ? p[2] : p[3]}: ${photoCredit(photo)}</li>`).join("")}</ul>
      </details>` : "";
    document.getElementById("v-" + name).innerHTML = `
      <h1>${title}</h1>
      ${text.map(p => `<p>${p}</p>`).join("")}
      ${list}
      <p class="small">${LEGAL_DATE[lang]}</p>`;
  }
}

document.addEventListener("langchange", renderLegal);
