// words.js
const WORDS = [
  { nl: "voorrang", ar: "أولوية" },
  { nl: "kruispunt", ar: "تقاطع" },
  { nl: "rotonde", ar: "دوّار" },
  { nl: "voorrangsweg", ar: "طريق ذو أولوية" },
  { nl: "bebouwde kom", ar: "المدينة أو البلدة" },
  { nl: "autosnelweg", ar: "طريق سريع" },
  { nl: "autoweg", ar: "طريق للسيارات" },
  { nl: "inhalen", ar: "تجاوز" },
  { nl: "afstand houden", ar: "إبقاء مسافة الأمان" },
  { nl: "verkeerslicht", ar: "إشارة ضوئية" },
  { nl: "voetganger", ar: "مشاة" },
  { nl: "fietser", ar: "سائق دراجة" },
  { nl: "zebrapad", ar: "ممر مشاة" },
  { nl: "invoegen", ar: "الاندماج بالطريق" },
  { nl: "uitvoegen", ar: "الخروج من الطريق" },
  { nl: "gevarendriehoek", ar: "مثلث التحذير" },
  { nl: "rijbewijs", ar: "رخصة القيادة" },
  { nl: "gordel", ar: "حزام الأمان" },
  { nl: "remmen", ar: "الفرملة" },
  { nl: "stopafstand", ar: "مسافة التوقف" },
  { nl: "parkeren", ar: "ركن السيارة" },
  { nl: "tegenligger", ar: "مركبة قادمة من الاتجاه المعاكس" },
  { nl: "dode hoek", ar: "النقطة العمياء" },
  { nl: "bandenspanning", ar: "ضغط الإطارات" },
  { nl: "snelheid", ar: "السرعة" },
  { nl: "maximumsnelheid", ar: "السرعة القصوى" },
  { nl: "snelheidsmeter", ar: "عداد السرعة" },
  { nl: "kilometerteller", ar: "عداد المسافة" },
  { nl: "verkeersbord", ar: "علامة مرور" },
  { nl: "verbodsbord", ar: "علامة منع" },
  { nl: "gebodsbord", ar: "علامة إلزام" },
  { nl: "waarschuwingsbord", ar: "علامة تحذير" },
  { nl: "rood licht", ar: "ضوء أحمر" },
  { nl: "groen licht", ar: "ضوء أخضر" },
  { nl: "oranje licht", ar: "ضوء برتقالي" },
  { nl: "knipperlicht", ar: "ضوء وامض" },
  { nl: "richtingaanwijzer", ar: "إشارة الانعطاف" },
  { nl: "dimlicht", ar: "ضوء قصير" },
  { nl: "grootlicht", ar: "ضوء طويل" },
  { nl: "mistlicht", ar: "ضوء الضباب" },
  { nl: "alarmlichten", ar: "أضواء الطوارئ" },
  { nl: "claxon", ar: "منبّه" },
  { nl: "voorrangsbord", ar: "علامة الأولوية" },
  { nl: "haaientanden", ar: "أسنان القرش" },
  { nl: "stopbord", ar: "علامة قف" },
  { nl: "rijstrook", ar: "مسار" },
  { nl: "vluchtstrook", ar: "مسار الطوارئ" },
  { nl: "middenberm", ar: "الفاصل الأوسط" },
  { nl: "fietspad", ar: "مسار الدراجات" },
  { nl: "trottoir", ar: "رصيف" },
  { nl: "bromfiets", ar: "دراجة بمحرك صغير" },
  { nl: "motor", ar: "دراجة نارية" },
  { nl: "vrachtwagen", ar: "شاحنة" },
  { nl: "bus", ar: "حافلة" },
  { nl: "tram", ar: "ترام" },
  { nl: "aanhanger", ar: "مقطورة" },
  { nl: "caravan", ar: "كرافان" },
  { nl: "spoedvoertuig", ar: "مركبة طوارئ" },
  { nl: "ambulance", ar: "سيارة إسعاف" },
  { nl: "brandweer", ar: "إطفاء" },
  { nl: "politie", ar: "شرطة" },
  { nl: "ongeval", ar: "حادث" },
  { nl: "pech", ar: "عطل" },
  { nl: "eerste hulp", ar: "إسعافات أولية" },
  { nl: "verbandtrommel", ar: "صندوق الإسعافات" },
  { nl: "brandblusser", ar: "طفاية حريق" },
  { nl: "kenteken", ar: "لوحة السيارة" },
  { nl: "verzekering", ar: "تأمين" },
  { nl: "boete", ar: "غرامة" },
  { nl: "alcohol", ar: "كحول" },
  { nl: "drugs", ar: "مخدرات" },
  { nl: "vermoeidheid", ar: "تعب" },
  { nl: "concentratie", ar: "تركيز" },
  { nl: "afleiding", ar: "تشتّت" },
  { nl: "mobiele telefoon", ar: "هاتف محمول" },
  { nl: "zicht", ar: "الرؤية" },
  { nl: "mist", ar: "ضباب" },
  { nl: "regen", ar: "مطر" },
  { nl: "gladheid", ar: "انزلاق الطريق" },
  { nl: "sneeuw", ar: "ثلج" },
  { nl: "ijs", ar: "جليد" },
  { nl: "wegdek", ar: "سطح الطريق" },
  { nl: "bocht", ar: "منعطف" },
  { nl: "helling", ar: "منحدر" },
  { nl: "spiegel", ar: "مرآة" },
  { nl: "achteruitrijden", ar: "الرجوع للخلف" },
  { nl: "keren", ar: "الاستدارة" },
  { nl: "afslaan", ar: "الانعطاف" },
  { nl: "rechtdoor", ar: "مباشرة" },
  { nl: "linksaf", ar: "يسار" },
  { nl: "rechtsaf", ar: "يمين" },
  { nl: "oversteken", ar: "العبور" },
  { nl: "stoppen", ar: "التوقف" },
  { nl: "starten", ar: "الانطلاق" },
  { nl: "versnellen", ar: "التسارع" },
  { nl: "vertragen", ar: "التباطؤ" },
  { nl: "doorgaand verkeer", ar: "حركة العبور" },
  { nl: "bestemmingsverkeer", ar: "حركة الوجهة" },
  { nl: "eenrichtingsverkeer", ar: "اتجاه واحد" },
  { nl: "inhaalverbod", ar: "منع التجاوز" }
];

function renderWords() {
  const lang = currentLang() === "ar" ? "ar" : "nl";
  const title = lang === "ar" ? "الكلمات المهمة" : "Belangrijke woorden";
  const head = lang === "ar" ? ["هولندي", "عربي"] : ["Nederlands", "Arabisch"];
  document.getElementById("v-words").innerHTML = `
    <h1>${title}</h1>
    <div class="card">
      <table style="width:100%; border-collapse:collapse">
        <tr><th>${head[0]}</th><th>${head[1]}</th></tr>
        ${WORDS.map(w => `
          <tr>
            <td dir="ltr" style="padding:6px 0">${w.nl}</td>
            <td dir="rtl">${w.ar}</td>
          </tr>`).join("")}
      </table>
    </div>`;
}

document.addEventListener("langchange", renderWords);
