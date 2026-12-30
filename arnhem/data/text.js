// text.js
// All words of the game, in the two languages of the site. Texts about a rule are in situations.js.
export const TEXT = {
  nl: {
    title: "Rijden in Arnhem", place: "Waar rijd je?", arnhem: "Arnhem", wijk: "Oefenwijk", les: "Rijles", sub: { les: "Leer rijden van het begin af aan: stoel, spiegels, koppeling, wegrijden, schakelen, achteruit en parkeren. De instructeur kijkt mee en zegt wat er misging en waarom.", arnhem: "Stap in een auto met versnellingspook en rij twee rondes door het echte stratenplan van Arnhem. Het spel kijkt naar wat je doet.", wijk: "Oefen in een wijk met een winkelstraat, een rotonde, een school en een wegversmalling. Deze wijk is bedacht om te oefenen en bestaat niet echt." },
    start: "Start de rit", loading: "De straten laden…", failed: "Het spel kon niet laden. Controleer je internet.", retry: "Probeer opnieuw", noGl: "Deze browser kan geen 3D-beeld tonen. Probeer een nieuwere browser.",
    how: "Zo rijd je", howList: { easy: ["De auto schakelt zelf en slaat niet af.", "Zet je richting naar links aan en kijk of de weg vrij is.", "Geef rustig gas en stuur met de pijlen.", "Laat een pijl los en het stuur gaat vanzelf terug."], manual: ["Trap de koppeling in en start de motor.", "Zet de auto in de eerste versnelling.", "Geef een beetje gas en laat de koppeling rustig opkomen.", "Laat je de koppeling te snel los, dan slaat de motor af."] },
    mode: "Rijden", easy: "Automaat", manual: "Schakelauto", modeNote: { easy: "De koppeling en de versnellingen gaan vanzelf. De regels en de punten zijn hetzelfde.", manual: "Je bedient zelf de koppeling en de versnellingspook. De motor kan afslaan." }, rotate: "Draai je telefoon", reverse: "Vooruit of achteruit", steerLeft: "Naar links sturen", steerRight: "Naar rechts sturen",
    teach: { title: "Zo rijd je", go: "Begrepen",
      easy: { touch: [["◀ ▶", "Ingedrukt houden om te sturen"], ["Gas · Rem", "Rechts, ingedrukt houden"], ["⬅ ➡", "Kleine pijlen: richting aangeven"]], keys: [["← →", "Sturen"], ["↑ ↓", "Gas en rem"], ["Z X", "Richting links en rechts"], ["Q E", "Achteruit en vooruit"]] },
      manual: { touch: [["◀ ▶", "Ingedrukt houden om te sturen"], ["Koppeling", "Ingedrukt houden en een versnelling kiezen"], ["Gas · Rem", "Rechts, ingedrukt houden"], ["⬅ ➡", "Kleine pijlen: richting aangeven"]], keys: [["Shift", "Koppeling, vasthouden"], ["Enter", "Motor starten"], ["E Q", "Versnelling omhoog en omlaag"], ["↑ ↓", "Gas en rem"], ["← →", "Sturen"], ["Z X", "Richting links en rechts"], ["1–5 R N", "Meteen een versnelling kiezen"], ["F", "Voet stilhouden op de koppeling"]] } },
    keys: "Toetsen", keyList: { easy: [["↑", "Gas"], ["↓", "Rem"], ["← →", "Sturen"], ["E / Q", "Vooruit / achteruit"], ["N / 0", "Hendel in N / P"], ["Spatie", "Handrem"], ["Z / X", "Richting links / rechts"], ["A / D", "Naar links / rechts kijken"], ["V", "Camera"], ["P", "Pauze"]], manual: [["↑", "Gas"], ["↓", "Rem"], ["← →", "Sturen"], ["Shift / C", "Koppeling"], ["F", "Voet stilhouden op de koppeling"], ["1–5, R, N", "Versnelling kiezen"], ["E / Q", "Versnelling omhoog / omlaag"], ["Spatie", "Handrem"], ["Enter", "Motor starten"], ["Z / X", "Richting links / rechts"], ["A / D", "Naar links / rechts kijken"], ["V", "Camera"], ["P", "Pauze"]] },
    touch: "Op een telefoon speel je dwars, met de knoppen op het scherm.",
    clock: "Tijd", cycle: "Loopt door", day: "Dag", evening: "Avond", night: "Nacht", weather: "Weer", change: "Wisselend", sun: "Zon", clouds: "Bewolkt", rain: "Regen", camera: "Camera: binnen of achter de auto",
    quality: "Beeld", auto: "Automatisch", low: "Laag", medium: "Gemiddeld", high: "Hoog", sound: "Geluid", on: "Aan", off: "Uit",
    gas: "Gas", brake: "Rem", clutch: "Koppeling", engine: "Start motor", gear: "Versnelling", speed: "Snelheid", rpm: "Toeren", left: "Richting links", right: "Richting rechts", steer: "Sturen", limit: "Maximaal",
    situation: "Situatie", of: "van", pause: "Pauze", resume: "Verder rijden", restart: "Opnieuw beginnen", exit: "Stoppen", good: "Goed gedaan", points: "punten",
    wrong: "Dat ging niet goed", happened: "Wat ging er mis", rule: "De regel", correct: "Zo doe je het goed", why: "Waarom", practice: "Oefenopstelling: dit is in de echte straat anders.",
    exit: ["", "1e afslag", "2e afslag", "3e afslag"],
    turn: { round: "Rotonde", right: "Rechtsaf", left: "Linksaf", finish: "Einde van de rit" }, metres: "m",
    tip: { go: "Kijk goed, geef richting aan en rijd weg", reverse: "Je rijdt achteruit", engine: "Koppeling in en start de motor", first: "Koppeling in en kies de eerste versnelling", bite: "Beetje gas, koppeling rustig laten opkomen", up: "Schakel op", down: "Schakel terug", clutch: "Trap eerst de koppeling in", stopFirst: "Sta eerst stil en verzet dan de hendel", stalled: "De motor is afgeslagen. Koppeling in en opnieuw starten" },
    mistake: {
      giveWay: "Je ging door terwijl een ander voorrang had.", light: "Je reed door rood.", signal: "Je gaf geen richting aan.", speed: max => `Je reed te hard. Hier mag je hooguit ${max} km/h.`,
      gear: "Je versnelling paste niet bij je snelheid.", crash: v => `Je raakte iets of iemand${v ? ` met ${v} km/h` : ""}.`, road: "Je verliet de rijbaan of nam een andere weg.", stall: "De motor sloeg af."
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
    credits: "Bronnen en licenties", about: { les: "De instructeur is een programma dat je pedalen, versnelling en toerental volgt. Je oefent op een bedachte weg. Dit helpt je om te begrijpen wat je doet, maar vervangt geen rijles.", arnhem: "De plattegrond, de gebouwhoogtes en de dakvormen zijn echt. De gevels zijn nagemaakt en lijken daarom niet precies op de echte huizen. Dit spel helpt bij het oefenen en vervangt geen rijles.", wijk: "De straten, huizen en winkels van de oefenwijk zijn bedacht. De verkeersregels zijn echt. Dit spel helpt bij het oefenen en vervangt geen rijles." },
    device: "Je score blijft nu alleen op dit apparaat."
  },
  ar: {
    title: "القيادة في آرنهيم", place: "أين تقود؟", arnhem: "آرنهيم", wijk: "حي التدريب", les: "درس القيادة", sub: { les: "تعلّم القيادة من البداية: المقعد والمرايا والقابض والانطلاق وتبديل الغيار والرجوع والركن. المدرّب يراقبك ويقول لك ما الخطأ ولماذا حدث.", arnhem: "اركب سيارة بناقل حركة يدوي وقُد جولتين في شوارع آرنهيم الحقيقية. اللعبة تراقب ما تفعله فعلاً.", wijk: "تدرّب في حي فيه شارع محلات ودوّار ومدرسة وتضييق للطريق. هذا الحي مصنوع للتدريب وليس مكاناً حقيقياً." },
    start: "ابدأ الرحلة", loading: "جارٍ تحميل الشوارع…", failed: "تعذّر تحميل اللعبة. تحقق من الإنترنت.", retry: "حاول مرة أخرى", noGl: "هذا المتصفح لا يستطيع عرض صور ثلاثية الأبعاد. جرّب متصفحاً أحدث.",
    how: "طريقة القيادة", howList: { easy: ["السيارة تبدّل الغيارات بنفسها ولا ينطفئ المحرك.", "شغّل الغمّاز الأيسر وتأكد أن الطريق خالٍ.", "أعطِ الوقود بهدوء ووجّه السيارة بالأسهم.", "اترك السهم فيعود المقود إلى الوسط وحده."], manual: ["اضغط القابض (الكلتش) وشغّل المحرك.", "ضع الغيار الأول.", "أعطِ القليل من الوقود واترك القابض يرتفع ببطء.", "إذا تركت القابض بسرعة ينطفئ المحرك."] },
    mode: "القيادة", easy: "أوتوماتيك", manual: "غيار يدوي", modeNote: { easy: "القابض والغيارات تعمل وحدها. القواعد والنقاط هي نفسها.", manual: "تتحكم بنفسك بالقابض والغيارات. يمكن أن ينطفئ المحرك." }, rotate: "أدِر هاتفك", reverse: "إلى الأمام أو إلى الخلف", steerLeft: "التوجيه يساراً", steerRight: "التوجيه يميناً",
    teach: { title: "طريقة القيادة", go: "فهمت",
      easy: { touch: [["◀ ▶", "اضغط باستمرار للتوجيه"], ["وقود · فرامل", "على اليمين، اضغط باستمرار"], ["⬅ ➡", "الأسهم الصغيرة: الغمّاز"]], keys: [["← →", "التوجيه"], ["↑ ↓", "الوقود والفرامل"], ["Z X", "غمّاز يسار ويمين"], ["Q E", "إلى الخلف وإلى الأمام"]] },
      manual: { touch: [["◀ ▶", "اضغط باستمرار للتوجيه"], ["قابض", "اضغط باستمرار واختر الغيار"], ["وقود · فرامل", "على اليمين، اضغط باستمرار"], ["⬅ ➡", "الأسهم الصغيرة: الغمّاز"]], keys: [["Shift", "القابض، اضغط باستمرار"], ["Enter", "تشغيل المحرك"], ["E Q", "غيار أعلى وأدنى"], ["↑ ↓", "الوقود والفرامل"], ["← →", "التوجيه"], ["Z X", "غمّاز يسار ويمين"], ["1–5 R N", "اختيار الغيار مباشرة"], ["F", "تثبيت القدم على القابض"]] } },
    keys: "المفاتيح", keyList: { easy: [["↑", "الوقود"], ["↓", "الفرامل"], ["← →", "التوجيه"], ["E / Q", "إلى الأمام / إلى الخلف"], ["N / 0", "العصا على N / P"], ["Space", "فرملة اليد"], ["Z / X", "غمّاز يسار / يمين"], ["A / D", "النظر يساراً / يميناً"], ["V", "الكاميرا"], ["P", "إيقاف مؤقت"]], manual: [["↑", "الوقود"], ["↓", "الفرامل"], ["← →", "التوجيه"], ["Shift / C", "القابض"], ["F", "تثبيت القدم على القابض"], ["1–5, R, N", "اختيار الغيار"], ["E / Q", "غيار أعلى / أدنى"], ["Space", "فرملة اليد"], ["Enter", "تشغيل المحرك"], ["Z / X", "غمّاز يسار / يمين"], ["A / D", "النظر يساراً / يميناً"], ["V", "الكاميرا"], ["P", "إيقاف مؤقت"]] },
    touch: "على الهاتف تلعب والهاتف بالعرض، بالأزرار على الشاشة.",
    clock: "الوقت", cycle: "يتغيّر", day: "نهار", evening: "غروب", night: "ليل", weather: "الطقس", change: "متقلّب", sun: "مشمس", clouds: "غائم", rain: "ممطر", camera: "الكاميرا: من الداخل أو من خلف السيارة",
    quality: "الصورة", auto: "تلقائي", low: "منخفضة", medium: "متوسطة", high: "عالية", sound: "الصوت", on: "مفعّل", off: "متوقف",
    gas: "وقود", brake: "فرامل", clutch: "قابض", engine: "شغّل المحرك", gear: "الغيار", speed: "السرعة", rpm: "دورات المحرك", left: "غمّاز يسار", right: "غمّاز يمين", steer: "التوجيه", limit: "الحد الأقصى",
    situation: "الموقف", of: "من", pause: "إيقاف مؤقت", resume: "أكمل القيادة", restart: "ابدأ من جديد", exit: "خروج", good: "أحسنت", points: "نقطة",
    wrong: "لم يكن ذلك صحيحاً", happened: "ما الخطأ", rule: "القاعدة", correct: "التصرف الصحيح", why: "السبب", practice: "وضع تدريبي: الشارع الحقيقي مختلف هنا.",
    exit: ["", "المخرج 1", "المخرج 2", "المخرج 3"],
    turn: { round: "الدوّار", right: "انعطف يميناً", left: "انعطف يساراً", finish: "نهاية الرحلة" }, metres: "م",
    tip: { go: "تأكد أن الطريق خالٍ وشغّل الغمّاز ثم انطلق", reverse: "أنت ترجع إلى الخلف", engine: "اضغط القابض وشغّل المحرك", first: "اضغط القابض واختر الغيار الأول", bite: "قليل من الوقود واترك القابض ببطء", up: "انتقل إلى غيار أعلى", down: "انتقل إلى غيار أدنى", clutch: "اضغط القابض أولاً", stopFirst: "توقف أولاً ثم حرّك العصا", stalled: "انطفأ المحرك. اضغط القابض وشغّله من جديد" },
    mistake: {
      giveWay: "أكملت السير بينما كانت الأولوية لغيرك.", light: "تجاوزت الإشارة الحمراء.", signal: "لم تستعمل الغمّاز.", speed: max => `كنت مسرعاً. الحد الأقصى هنا ${max} كم/س.`,
      gear: "الغيار لا يناسب سرعتك.", crash: v => `اصطدمت بشيء أو بشخص${v ? ` بسرعة ${v} كم/س` : ""}.`, road: "خرجت عن الطريق أو سلكت طريقاً آخر.", stall: "انطفأ المحرك."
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
    credits: "المصادر والتراخيص", about: { les: "المدرّب برنامج يتابع دواساتك والغيار ودورات المحرك. الطريق من تصميم اللعبة. هذا يساعدك على فهم ما تفعله، لكنه لا يغني عن دروس القيادة.", arnhem: "خريطة الشوارع وارتفاعات المباني وأشكال الأسطح حقيقية. الواجهات مصنوعة للعبة، لذلك لا تشبه البيوت الحقيقية تماماً. هذه اللعبة للتدريب ولا تغني عن دروس القيادة.", wijk: "شوارع حي التدريب وبيوته ومحلاته من تصميم اللعبة. قواعد المرور حقيقية. هذه اللعبة للتدريب ولا تغني عن دروس القيادة." },
    device: "تُحفظ نتيجتك الآن على هذا الجهاز فقط."
  }
};
