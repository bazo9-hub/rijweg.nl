// legal.js
// The pages in the footer: privacy, terms of use and copyright.
// Update the privacy page when the site starts to use a form, statistics, advertising or cookies.
// {email} becomes the address of the site (contact.js).
const LEGAL_DATE = { ar: "آخر تحديث: 2 يناير 2027", nl: "Laatst bijgewerkt: 2 januari 2027" };

const LEGAL = {
  privacy: {
    ar: {
      title: "سياسة الخصوصية",
      text: [
        "يمكنك استعمال الموقع كاملاً بدون حساب. لا إعلانات ولا ملفات تعريف ارتباط (cookies).",
        "نستعمل Umami، وهي أداة إحصاءات تحترم الخصوصية وتعمل بدون ملفات تعريف ارتباط (cookies)، لعدّ الزيارات بشكل مجهول (الصفحة والبلد ونوع الجهاز). لا تحتوي الإحصاءات على بيانات شخصية ولا عناوين IP.",
        "على جهازك نحفظ: اختيار اللغة، وأنك رأيت الجولة القصيرة وتلميح اللغة، والوضع النهاري أو الليلي، واختيار الصوت، ونقاطك وتقدمك (أجزاء الدروس التي قرأتها، وأفضل نتائجك في الامتحانات واللعبة، والنجوم). بدون حساب تبقى النقاط على جهازك فقط. إجاباتك في الامتحانات لا تُحفظ وتختفي عند إغلاق الصفحة. نحفظ فقط الأسئلة التي أخطأت فيها: على جهازك، وإذا سجّلت الدخول، في حسابك الخاص. ومن لعبة فريق علامات المرور نحفظ على جهازك أيضاً دفتر العلامات (العلامات التي تعرفها) واختيار الوضع الهادئ. نحفظ تقدمك في التحدي اليومي على جهازك، وإذا سجّلت الدخول، في حسابك الخاص. وينطبق هذا أيضاً على تقدمك في بطاقات الكلمات، وتاريخ امتحانك، والأسئلة التي أجبت عنها بشكل صحيح، وأوسمتك، والأسئلة وأجزاء الدروس التي حفظتها بالنجمة، والمواقف التي عرفتها في «من يمر أولاً؟»، وشكل سيارتك ولونها.",
        "إذا أنشأت حساباً نحفظ أيضاً: بريدك الإلكتروني لتسجيل الدخول، واسمك المستعار، ونقاطك وتقدمك، وتقييمك للموقع بالنجوم إن أعطيته. كلمة السر تعالجها Google، ولا نستطيع رؤيتها. إذا بلّغت عن خطأ، نحفظ بلاغك مع معرّف المستخدم الخاص بك.",
        "الاسم المستعار والنقاط معلومات عامة: يراها كل زائر في لوحة المتصدرين. يُحفظ تقييمك (عدد النجوم فقط) مع معرّف المستخدم الخاص بك. يعرض الموقع المتوسط فقط، لكن من لديه معرفة تقنية يستطيع قراءة التقييمات منفردة. أما بريدك الإلكتروني وتقدمك فلا يراهما الزوار الآخرون.",
        "نحفظ بيانات الحساب لدى Google Firebase. بيانات تسجيل الدخول (البريد الإلكتروني وكلمة السر) تُعالج في الولايات المتحدة. الاسم المستعار والنقاط والتقدم محفوظة في قاعدة بيانات Cloud Firestore على خوادم Google في أوروبا (المنطقة eur3). عند تحميل لوحة المتصدرين أو صفحة الحساب يتصل متصفحك بـ Google، فيصل إليها عنوان IP الخاص بك. التفاصيل: <a href=\"https://firebase.google.com/support/privacy\" target=\"_blank\" rel=\"noopener\">خصوصية Firebase</a>.",
        "لحذف حسابك: افتح «حسابي»، اضغط «احذف حسابي»، واكتب كلمة السر. نحذف فوراً اسمك المستعار ونقاطك وتقدمك وتقييمك وحسابك مع بريدك الإلكتروني. قد تبقى نسخ احتياطية من بيانات تسجيل الدخول لدى Google حتى 180 يوماً. نحفظ بياناتك إلى أن تحذف حسابك.",
        "الموقع مستضاف على GitHub Pages. تعالج GitHub عنوان IP الخاص بك لعرض الموقع وحمايته.",
        "لديك حقوق حسب قانون الخصوصية (AVG)، ويمكنك تقديم شكوى إلى Autoriteit Persoonsgegevens.",
        "هل لديك سؤال عن خصوصيتك أو بياناتك؟ راسلنا على {email}."
      ]
    },
    nl: {
      title: "Privacybeleid",
      text: [
        "Je kunt de hele website zonder account gebruiken. Er zijn geen advertenties en geen cookies.",
        "We gebruiken Umami, een privacyvriendelijk statistiekprogramma zonder cookies, om anonieme bezoeken te tellen (pagina, land, soort apparaat). In de statistieken staan geen persoonsgegevens en geen IP-adressen.",
        "Op je apparaat bewaren we: je taalkeuze, dat je de korte uitleg en de taaltip hebt gezien, dag- of nachtmodus, je geluidskeuze, en je punten en voortgang (gelezen delen van lessen, je beste resultaten van examens en spel, en je sterren). Zonder account blijven je punten alleen op je apparaat. Je examenantwoorden bewaren we niet; ze verdwijnen als je de pagina sluit. Alleen de vragen die je fout had, bewaren we wel: op je apparaat en, als je bent ingelogd, in je eigen privéaccount. Van het spel Bordenploeg bewaren we op je apparaat ook je bordenboek (welke borden je kent) en of je rustig speelt. Je voortgang in de dagelijkse uitdaging bewaren we op je apparaat en, als je bent ingelogd, in je eigen privéaccount. Dat geldt ook voor je voortgang met de woordkaarten, je examendatum, welke vragen je goed had, je badges, de vragen en lesonderdelen die je met de ster bewaart, de situaties die je goed had bij ‘Wie gaat eerst?’ en het model en de kleur van je auto.",
        "Maak je een account, dan bewaren we ook: je e-mailadres om in te loggen, je bijnaam, je punten, je voortgang en, als je die geeft, je sterren voor de website. Je wachtwoord wordt verwerkt door Google; wij kunnen het niet zien. Meld je een fout, dan bewaren we je melding met je gebruikers-ID.",
        "Je bijnaam en punten zijn openbaar: elke bezoeker ziet ze op de ranglijst. Je beoordeling (alleen het aantal sterren) bewaren we met je gebruikers-ID. De website toont alleen het gemiddelde, maar iemand met technische kennis kan losse beoordelingen lezen. Je e-mailadres en je voortgang zijn niet zichtbaar voor andere bezoekers.",
        "De accountgegevens staan bij Google Firebase. De inloggegevens (e-mailadres en wachtwoord) worden verwerkt in de Verenigde Staten. Je bijnaam, punten en voortgang staan in een Cloud Firestore-database op servers van Google in Europa (regio eur3). Als de ranglijst of de accountpagina laadt, maakt je browser verbinding met Google en krijgt Google je IP-adres. Meer uitleg: <a href=\"https://firebase.google.com/support/privacy\" target=\"_blank\" rel=\"noopener\">privacy bij Firebase</a>.",
        "Je account verwijderen: open Account, kies Verwijder mijn account en vul je wachtwoord in. We verwijderen dan meteen je bijnaam, punten, voortgang, beoordeling en je account met je e-mailadres. Reservekopieën van inloggegevens kunnen bij Google nog tot 180 dagen blijven bestaan. We bewaren je gegevens tot je je account verwijdert.",
        "De website staat op GitHub Pages. GitHub verwerkt je IP-adres om de website te tonen en te beveiligen.",
        "Je hebt rechten volgens de privacywet (AVG) en kunt een klacht indienen bij de Autoriteit Persoonsgegevens.",
        "Heb je een vraag over je privacy of je gegevens? Mail naar {email}."
      ]
    }
  },
  terms: {
    ar: {
      title: "شروط الاستخدام",
      text: [
        "RijWegTheorie.nl موقع مجاني للتدريب الشخصي. ليس تابعاً لـ CBR، وأسئلتنا ليست أسئلة الامتحان الرسمي.",
        "نكتب المحتوى بعناية، لكن قد توجد أخطاء. القانون والعلامات على الطريق هي المرجع دائماً.",
        "أنت مسؤول عن قيادتك. ضمن ما يسمح به القانون، لسنا مسؤولين عن أضرار ناتجة عن استعمال الموقع. ينطبق القانون الهولندي."
      ]
    },
    nl: {
      title: "Gebruiksvoorwaarden",
      text: [
        "RijWegTheorie.nl is een gratis website om zelf te oefenen. We horen niet bij het CBR en onze vragen zijn geen echte examenvragen.",
        "We maken de inhoud met zorg, maar er kunnen fouten in staan. De wet en de borden op de weg gaan altijd voor.",
        "Je bent zelf verantwoordelijk voor hoe je rijdt. Voor zover de wet dat toestaat, zijn we niet aansprakelijk voor schade door het gebruik van de website. Het Nederlandse recht is van toepassing."
      ]
    }
  },
  copyright: {
    ar: {
      title: "حقوق النشر",
      text: [
        "© {year} RijWegTheorie.nl. لا تنسخ الدروس أو الأسئلة أو الشروحات بدون إذن.",
        "علامات المرور من Wikimedia Commons وهي ملكية عامة. حقوق الصور لأصحابها، ونستعملها حسب <a href=\"https://www.pexels.com/license/\" target=\"_blank\" rel=\"noopener\">رخصة Pexels</a> أو الرخصة المذكورة بجانب الصورة. صغّرنا الصور فقط.",
        "الخط Readex Pro من مشروع Readex Pro، مجاني حسب <a href=\"fonts/OFL.txt\">رخصة SIL Open Font</a>."
      ],
      credits: "أصحاب الصور"
    },
    nl: {
      title: "Auteursrecht",
      text: [
        "© {year} RijWegTheorie.nl. Neem de lessen, vragen en uitleg niet over zonder toestemming.",
        "De verkeersborden komen van Wikimedia Commons en zijn publiek domein. De rechten op de foto's liggen bij de makers. We gebruiken ze volgens de <a href=\"https://www.pexels.com/license/\" target=\"_blank\" rel=\"noopener\">Pexels-licentie</a> of de licentie die bij de foto staat. We hebben ze alleen verkleind.",
        "Het lettertype is Readex Pro van The Readex Pro Project Authors, gratis onder de <a href=\"fonts/OFL.txt\">SIL Open Font License</a>."
      ],
      credits: "Makers van de foto's"
    }
  }
};

// Every sign of signs-more.js with its maker and its page on Wikimedia Commons.
const signCredits = lang => `
      <details class="card">
        <summary>${lang === "ar" ? "أصحاب صور العلامات" : translated("Makers van de verkeersborden", lang)}</summary>
        <ul class="credits">${Object.entries(SIGN_CREDITS).map(([id, [file, maker]]) =>
          `<li><bdi dir="ltr">${id}</bdi> ${guideName(id, lang)}: <a href="https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file)}" target="_blank" rel="noopener"><bdi>${maker} / Wikimedia Commons</bdi></a> (${lang === "ar" ? "ملكية عامة" : translated("publiek domein", lang)})</li>`).join("")}</ul>
      </details>`;

function renderLegal() {
  const lang = currentLang();
  for (const [name, page] of Object.entries(LEGAL)) {
    const { title, text, credits } = page[lang];
    // The list of photographers is made from exam-photos.js, so it is always complete.
    const list = credits ? `
      <details class="card">
        <summary>${credits}</summary>
        <ul class="credits">${Object.entries(PHOTOS).map(([photo, p]) =>
          `<li>${lang === "ar" ? p[2] : translated(p[3], lang)}: ${photoCredit(photo)}</li>`).join("")}</ul>
      </details>` : "";
    document.getElementById("v-" + name).innerHTML = `
      <h1>${title}</h1>
      ${text.map(p => `<p>${p.replace("{year}", new Date().getFullYear()).replace("{email}", `<bdi dir="ltr">${contactAddress()}</bdi>`)}</p>`).join("")}
      ${list}
      ${credits ? signCredits(lang) : ""}
      <p class="small">${LEGAL_DATE[lang]}</p>`;
  }
}

document.addEventListener("langchange", renderLegal);
