// legal.js
// The pages in the footer: privacy policy, terms of use and copyright.
// Update the privacy page when the site starts to use a form, statistics, advertising or cookies.
const LEGAL_DATE = { ar: "آخر تحديث: 22 ديسمبر 2026", nl: "Laatst bijgewerkt: 22 december 2026" };

const LEGAL = {
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      parts: [
        ["باختصار", "يمكنك استعمال RijWeg NL بدون حساب. لا نطلب اسمك ولا بريدك، ولا نستعمل إعلانات ولا برامج إحصاء ولا ملفات تعريف الارتباط (cookies)."],
        ["ما يُحفظ في متصفحك", "عندما تختار الوضع النهاري أو الليلي، يُحفظ هذا الاختيار في متصفحك فقط (localStorage). لا يُرسل إلينا، ويمكنك حذفه من إعدادات المتصفح."],
        ["إجابات الامتحانات", "تبقى إجاباتك ونتيجتك في الصفحة المفتوحة فقط. تختفي عندما تغلق الصفحة أو تعيد تحميلها، ولا نراها."],
        ["الاستضافة", "لكي تصلك الصفحة، تعالج الشركة التي تستضيف الموقع بيانات تقنية مثل عنوان IP. قد تحفظها مؤقتاً لأسباب أمنية."],
        ["روابط إلى مواقع أخرى", "تحت الصور روابط إلى Pexels وWikimedia Commons وCreative Commons. إذا فتحتها، تنطبق سياسة الخصوصية لتلك المواقع."],
        ["حقوقك", "يعطيك قانون الخصوصية الأوروبي (AVG) الحق في الاطلاع على بياناتك وتصحيحها وحذفها. لديك أيضاً الحق في تقديم شكوى إلى هيئة حماية البيانات الهولندية (Autoriteit Persoonsgegevens)."]
      ]
    },
    nl: {
      title: "Privacybeleid",
      parts: [
        ["In het kort", "Je gebruikt RijWeg NL zonder account. We vragen niet om je naam of e-mailadres en gebruiken geen advertenties, geen statistiekprogramma's en geen cookies."],
        ["Wat je browser bewaart", "Kies je de dag- of nachtmodus, dan wordt die keuze alleen in je eigen browser bewaard (localStorage). Ze wordt niet naar ons gestuurd en je kunt haar wissen in je browserinstellingen."],
        ["Antwoorden in de examens", "Je antwoorden en score staan alleen in de geopende pagina. Ze verdwijnen als je de pagina sluit of opnieuw laadt. Wij zien ze niet."],
        ["Hosting", "Om de pagina te kunnen tonen, verwerkt het bedrijf dat de website host technische gegevens, zoals je IP-adres. Die kunnen tijdelijk worden bewaard voor de beveiliging."],
        ["Links naar andere websites", "Onder de foto's staan links naar Pexels, Wikimedia Commons en Creative Commons. Open je die, dan geldt het privacybeleid van die websites."],
        ["Je rechten", "De privacywet (AVG) geeft je het recht om je gegevens in te zien, te verbeteren en te laten verwijderen. Je kunt ook een klacht indienen bij de Autoriteit Persoonsgegevens."]
      ]
    }
  },
  terms: {
    ar: {
      title: "شروط الاستخدام",
      parts: [
        ["الغرض من الموقع", "يساعدك RijWeg NL على التدرب لامتحان النظري للرخصة B. الموقع مجاني."],
        ["ليس موقعاً رسمياً", "الموقع ليس تابعاً لـ CBR. أسئلتنا أسئلة تدريب وليست أسئلة الامتحان الرسمي. النجاح هنا لا يضمن النجاح في CBR."],
        ["صحة المعلومات", "نكتب المحتوى بعناية، لكن قد توجد أخطاء وقد تتغير القوانين. القانون الهولندي والعلامات على الطريق هي المرجع دائماً."],
        ["مسؤوليتك", "أنت مسؤول عن قيادتك في الطريق. لا تستعمل الموقع أثناء القيادة. ضمن ما يسمح به القانون، لسنا مسؤولين عن أضرار ناتجة عن استعمال الموقع."],
        ["الاستعمال المسموح", "يمكنك استعمال الموقع للتعلم الشخصي. لا تعطل الموقع ولا تنسخ محتواه إلى موقع أو تطبيق آخر بدون إذن."],
        ["التغييرات والقانون", "يمكننا تعديل الموقع وهذه الشروط. التاريخ أعلاه يبين آخر تعديل. ينطبق القانون الهولندي."]
      ]
    },
    nl: {
      title: "Gebruiksvoorwaarden",
      parts: [
        ["Waar de website voor is", "RijWeg NL helpt je oefenen voor het theorie-examen B. De website is gratis."],
        ["Geen officiële website", "Deze website hoort niet bij het CBR. Onze vragen zijn oefenvragen en geen echte examenvragen. Slagen op deze website garandeert niet dat je bij het CBR slaagt."],
        ["Juistheid van de informatie", "We maken de inhoud met zorg, maar er kunnen fouten in staan en regels kunnen veranderen. De wet en de borden op de weg gaan altijd voor."],
        ["Je eigen verantwoordelijkheid", "Je bent zelf verantwoordelijk voor hoe je rijdt. Gebruik de website niet tijdens het rijden. Voor zover de wet dat toestaat, zijn we niet aansprakelijk voor schade door het gebruik van de website."],
        ["Wat je mag doen", "Je mag de website gebruiken om zelf te leren. Verstoor de website niet en neem de inhoud niet zonder toestemming over in een andere website of app."],
        ["Wijzigingen en recht", "We kunnen de website en deze voorwaarden aanpassen. De datum hierboven laat de laatste wijziging zien. Het Nederlandse recht is van toepassing."]
      ]
    }
  },
  copyright: {
    ar: {
      title: "حقوق النشر",
      parts: [
        ["نصوص الموقع", "© 2026 RijWeg NL. الدروس والأسئلة والشروحات وتصميم الموقع محمية بحقوق النشر. لا تنسخها أو تنشرها بدون إذن. الاقتباس القصير مع ذكر المصدر مسموح ضمن القانون."],
        ["علامات المرور", "صور العلامات من Wikimedia Commons وهي في الملكية العامة. يمكن لأي شخص استعمالها."],
        ["الصور", "الصور ليست ملكنا، وحقوقها لأصحابها. صور Pexels مستعملة حسب <a href=\"https://www.pexels.com/license/\" target=\"_blank\" rel=\"noopener\">رخصة Pexels</a>، وصور Wikimedia Commons حسب الرخصة المذكورة بجانب كل صورة. صغّرنا حجم الصور فقط."],
        ["هل ترى خطأ؟", "إذا كنت صاحب صورة أو نص وتعتقد أننا نستعمله بشكل غير صحيح، أخبرنا عبر صفحة «تواصل معنا»، وسنصحح ذلك أو نحذفه."]
      ],
      credits: "أصحاب الصور"
    },
    nl: {
      title: "Auteursrecht",
      parts: [
        ["Teksten van de website", "© 2026 RijWeg NL. De lessen, vragen, uitleg en vormgeving zijn beschermd door het auteursrecht. Neem ze niet zonder toestemming over. Kort citeren met bronvermelding mag binnen de wet."],
        ["Verkeersborden", "De afbeeldingen van de borden komen van Wikimedia Commons en zijn publiek domein. Iedereen mag ze gebruiken."],
        ["Foto's", "De foto's zijn niet van ons; de rechten liggen bij de makers. Foto's van Pexels gebruiken we volgens de <a href=\"https://www.pexels.com/license/\" target=\"_blank\" rel=\"noopener\">Pexels-licentie</a> en foto's van Wikimedia Commons volgens de licentie die erbij staat. We hebben de foto's alleen verkleind."],
        ["Klopt er iets niet?", "Ben je de maker van een foto of tekst en denk je dat we die niet goed gebruiken? Laat het weten via de pagina Contact. Dan passen we het aan of halen we het weg."]
      ],
      credits: "Makers van de foto's"
    }
  }
};

function renderLegal() {
  const lang = currentLang();
  for (const [name, page] of Object.entries(LEGAL)) {
    const { title, parts, credits } = page[lang];
    // The list of photographers is made from exam-photos.js, so it is always complete.
    const list = credits ? `<h2>${credits}</h2><ul class="credits">` + Object.entries(PHOTOS).map(([photo, p]) =>
      `<li>${lang === "ar" ? p[2] : p[3]}: ${photoCredit(photo)}</li>`).join("") + "</ul>" : "";
    document.getElementById("v-" + name).innerHTML = `
      <h1>${title}</h1>
      <p class="small">${LEGAL_DATE[lang]}</p>
      ${parts.map(([head, text]) => `<h2>${head}</h2><p>${text}</p>`).join("")}
      ${list}`;
  }
}

document.addEventListener("langchange", renderLegal);
