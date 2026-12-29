// text.js
// All words of the game, in the two languages of the site. Texts about a rule are in situations.js.
export const TEXT = {
  nl: {
    title: "Rijden in Arnhem", sub: "Stap in een auto met versnellingspook en rij twee rondes door het echte stratenplan van Arnhem. Het spel kijkt naar wat je doet.",
    start: "Start de rit", loading: "Arnhem laden…", failed: "Het spel kon niet laden. Controleer je internet.", retry: "Probeer opnieuw", noGl: "Deze browser kan geen 3D-beeld tonen. Probeer een nieuwere browser.",
    how: "Zo rijd je", howList: ["Trap de koppeling in en start de motor.", "Zet de auto in de eerste versnelling.", "Geef een beetje gas en laat de koppeling rustig opkomen.", "Laat je de koppeling te snel los, dan slaat de motor af."],
    keys: "Toetsen", keyList: [["↑", "Gas"], ["↓", "Rem"], ["← →", "Sturen"], ["Shift / C", "Koppeling"], ["E / Q", "Versnelling omhoog / omlaag"], ["Enter", "Motor starten"], ["Z / X", "Richting links / rechts"], ["A / D", "Naar links / rechts kijken"], ["P", "Pauze"]],
    touch: "Op een telefoon gebruik je de knoppen op het scherm. Het speelt het fijnst als je de telefoon dwars houdt.",
    quality: "Beeld", auto: "Automatisch", low: "Laag", medium: "Gemiddeld", high: "Hoog", sound: "Geluid", on: "Aan", off: "Uit",
    gas: "Gas", brake: "Rem", clutch: "Koppeling", engine: "Start motor", gear: "Versnelling", speed: "Snelheid", rpm: "Toeren", left: "Richting links", right: "Richting rechts", steer: "Sturen", limit: "Maximaal",
    situation: "Situatie", of: "van", pause: "Pauze", resume: "Verder rijden", restart: "Opnieuw beginnen", exit: "Stoppen", good: "Goed gedaan", points: "punten",
    wrong: "Dat ging niet goed", happened: "Wat ging er mis", rule: "De regel", correct: "Zo doe je het goed", why: "Waarom", practice: "Oefenopstelling: dit is in de echte straat anders.",
    turn: { right: "Rechtsaf", left: "Linksaf", finish: "Einde van de rit" }, metres: "m",
    tip: { engine: "Koppeling in en start de motor", first: "Koppeling in en kies de eerste versnelling", bite: "Beetje gas, koppeling rustig laten opkomen", up: "Schakel op", down: "Schakel terug", clutch: "Trap eerst de koppeling in", stalled: "De motor is afgeslagen. Koppeling in en opnieuw starten" },
    mistake: {
      giveWay: "Je ging door terwijl een ander voorrang had.", light: "Je reed door rood.", signal: "Je gaf geen richting aan.", speed: max => `Je reed te hard. Hier mag je hooguit ${max} km/h.`,
      gear: "Je versnelling paste niet bij je snelheid.", crash: "Je raakte iets of iemand.", road: "Je verliet de rijbaan of nam een andere weg.", stall: "De motor sloeg af."
    },
    // The rule after a mistake that can happen everywhere. The other rules are in situations.js.
    general: {
      signal: { code: "RVV 1990, art. 17 en 55", text: "Geef richting aan voordat je afslaat, wegrijdt of van rijstrook wisselt.", fix: "Zet de richtingaanwijzer ruim voor de bocht aan." },
      speed: { code: "RVV 1990, art. 20 en 62", text: "Houd je aan de maximumsnelheid.", fix: "Laat het gas los en rem rustig af." },
      road: { code: "RVV 1990, art. 3 en 10", text: "Rijd op de rijbaan en zo veel mogelijk rechts.", fix: "Volg de aanwijzingen boven in beeld. We zetten je terug op de weg." },
      crash: { code: "RVV 1990, art. 19", text: "Je moet kunnen stoppen binnen de afstand die je kunt overzien en die vrij is.", fix: "Kijk ver vooruit en rem op tijd. We zetten je terug op de weg." },
      gear: { code: "Rijtechniek", text: "Een passende versnelling geeft je controle over de auto.", fix: "Tot ongeveer 15 km/h de eerste, daarna de tweede en vanaf ongeveer 25 km/h de derde versnelling." }
    },
    result: "Je resultaat", score: "Totale score", mistakes: "Fouten", summary: "Zo reed je", time: "Rijtijd", stalls: "Afgeslagen", topSpeed: "Hoogste snelheid", hard: "Hard geremd", best: "Beste score", record: "Nieuw record", replay: "Opnieuw rijden", back: "Naar de spelletjes",
    grade: ["Nog even oefenen", "Goed op weg", "Heel goed gereden"], times: n => `${n} keer`,
    credits: "Bronnen en licenties", about: "De plattegrond, de gebouwhoogtes en de dakvormen zijn echt. De gevels zijn nagemaakt en lijken daarom niet precies op de echte huizen. Dit spel helpt bij het oefenen en vervangt geen rijles.",
    device: "Je score blijft nu alleen op dit apparaat."
  },
  ar: {
    title: "القيادة في آرنهيم", sub: "اركب سيارة بناقل حركة يدوي وقُد جولتين في شوارع آرنهيم الحقيقية. اللعبة تراقب ما تفعله فعلاً.",
    start: "ابدأ الرحلة", loading: "جارٍ تحميل آرنهيم…", failed: "تعذّر تحميل اللعبة. تحقق من الإنترنت.", retry: "حاول مرة أخرى", noGl: "هذا المتصفح لا يستطيع عرض صور ثلاثية الأبعاد. جرّب متصفحاً أحدث.",
    how: "طريقة القيادة", howList: ["اضغط القابض (الكلتش) وشغّل المحرك.", "ضع الغيار الأول.", "أعطِ القليل من الوقود واترك القابض يرتفع ببطء.", "إذا تركت القابض بسرعة ينطفئ المحرك."],
    keys: "المفاتيح", keyList: [["↑", "الوقود"], ["↓", "الفرامل"], ["← →", "التوجيه"], ["Shift / C", "القابض"], ["E / Q", "غيار أعلى / أدنى"], ["Enter", "تشغيل المحرك"], ["Z / X", "غمّاز يسار / يمين"], ["A / D", "النظر يساراً / يميناً"], ["P", "إيقاف مؤقت"]],
    touch: "على الهاتف استعمل الأزرار على الشاشة. الأفضل أن تمسك الهاتف بالعرض.",
    quality: "الصورة", auto: "تلقائي", low: "منخفضة", medium: "متوسطة", high: "عالية", sound: "الصوت", on: "مفعّل", off: "متوقف",
    gas: "وقود", brake: "فرامل", clutch: "قابض", engine: "شغّل المحرك", gear: "الغيار", speed: "السرعة", rpm: "دورات المحرك", left: "غمّاز يسار", right: "غمّاز يمين", steer: "التوجيه", limit: "الحد الأقصى",
    situation: "الموقف", of: "من", pause: "إيقاف مؤقت", resume: "أكمل القيادة", restart: "ابدأ من جديد", exit: "خروج", good: "أحسنت", points: "نقطة",
    wrong: "لم يكن ذلك صحيحاً", happened: "ما الخطأ", rule: "القاعدة", correct: "التصرف الصحيح", why: "السبب", practice: "وضع تدريبي: الشارع الحقيقي مختلف هنا.",
    turn: { right: "انعطف يميناً", left: "انعطف يساراً", finish: "نهاية الرحلة" }, metres: "م",
    tip: { engine: "اضغط القابض وشغّل المحرك", first: "اضغط القابض واختر الغيار الأول", bite: "قليل من الوقود واترك القابض ببطء", up: "انتقل إلى غيار أعلى", down: "انتقل إلى غيار أدنى", clutch: "اضغط القابض أولاً", stalled: "انطفأ المحرك. اضغط القابض وشغّله من جديد" },
    mistake: {
      giveWay: "أكملت السير بينما كانت الأولوية لغيرك.", light: "تجاوزت الإشارة الحمراء.", signal: "لم تستعمل الغمّاز.", speed: max => `كنت مسرعاً. الحد الأقصى هنا ${max} كم/س.`,
      gear: "الغيار لا يناسب سرعتك.", crash: "اصطدمت بشيء أو بشخص.", road: "خرجت عن الطريق أو سلكت طريقاً آخر.", stall: "انطفأ المحرك."
    },
    general: {
      signal: { code: "RVV 1990, art. 17, 55", text: "استعمل الغمّاز قبل أن تنعطف أو تنطلق أو تغيّر المسار.", fix: "شغّل الغمّاز قبل المنعطف بوقت كافٍ." },
      speed: { code: "RVV 1990, art. 20, 62", text: "التزم بالسرعة القصوى.", fix: "ارفع قدمك عن الوقود وخفّف السرعة بهدوء." },
      road: { code: "RVV 1990, art. 3, 10", text: "قُد على مسار السيارات والتزم اليمين قدر الإمكان.", fix: "اتبع الإرشادات في أعلى الشاشة. سنعيدك إلى الطريق." },
      crash: { code: "RVV 1990, art. 19", text: "يجب أن تستطيع التوقف ضمن المسافة التي تراها أمامك وتكون خالية.", fix: "انظر بعيداً إلى الأمام وافرمل في الوقت المناسب. سنعيدك إلى الطريق." },
      gear: { code: "تقنية القيادة", text: "الغيار المناسب يمنحك السيطرة على السيارة.", fix: "الغيار الأول حتى نحو 15 كم/س، ثم الثاني، ومن نحو 25 كم/س الثالث." }
    },
    result: "نتيجتك", score: "المجموع", mistakes: "الأخطاء", summary: "ملخص قيادتك", time: "مدة القيادة", stalls: "انطفاء المحرك", topSpeed: "أعلى سرعة", hard: "فرملة قوية", best: "أفضل نتيجة", record: "رقم قياسي جديد", replay: "قُد مرة أخرى", back: "إلى الألعاب",
    grade: ["تحتاج إلى مزيد من التدريب", "أنت على الطريق الصحيح", "قيادة ممتازة"], times: n => `العدد: ${n}`,
    credits: "المصادر والتراخيص", about: "خريطة الشوارع وارتفاعات المباني وأشكال الأسطح حقيقية. الواجهات مصنوعة للعبة، لذلك لا تشبه البيوت الحقيقية تماماً. هذه اللعبة للتدريب ولا تغني عن دروس القيادة.",
    device: "تُحفظ نتيجتك الآن على هذا الجهاز فقط."
  }
};
