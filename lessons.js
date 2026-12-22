// lessons.js
// One lesson per exam. exam: id of the exam. cover: photo in the list.
// Each part: S(Arabic title, Dutch title, Arabic points, Dutch points, options), with these options:
//   photo: name from exam-photos.js, signs: traffic signs from the images folder,
//   ex: numbers of questions in the same exam that are shown as examples.
//   Update these numbers when you add, move or replace a question in the exam.
const S = (ta, tn, pa, pn, more = {}) => ({ title: { ar: ta, nl: tn }, points: { ar: pa, nl: pn }, ...more });

const LESSONS = [
  {
    exam: "voorrang", cover: "crossing",
    title: { ar: "الأولوية في الطريق", nl: "Voorrang" },
    intro: {
      ar: "من يمر أولاً؟ ابدأ دائماً بالنظر: هل يوجد شرطي أو إشارة ضوئية أو علامة؟ إذا لم يوجد شيء، تنطبق القواعد العامة.",
      nl: "Wie mag eerst? Kijk altijd eerst of er een agent, een verkeerslicht of een bord is. Is er niets, dan gelden de algemene regels."
    },
    parts: [
      S("الأولوية لمن يأتي من اليمين", "Rechts gaat voor",
        ["في تقاطع بدون علامات ولا إشارات، تعطي الأولوية للسائقين القادمين من يمينك.",
         "راكب الدراجة سائق أيضاً، فالقاعدة تشمله.",
         "القاعدة نفسها تنطبق في منطقة 30، إلا إذا قالت العلامات غير ذلك."],
        ["Op een kruispunt zonder borden of lichten verleen je voorrang aan bestuurders van rechts.",
         "Een fietser is ook een bestuurder, dus de regel geldt ook voor hem.",
         "In een 30-zone geldt dezelfde regel, tenzij borden iets anders aangeven."],
        { photo: "oldtown", ex: [1, 5] }),
      S("العلامات وأسنان القرش", "Borden en haaientanden",
        ["المعين الأصفر: أنت على طريق ذي أولوية. إذا كان عليه خط أسود فقد انتهت الأولوية.",
         "المثلث المقلوب أو أسنان القرش (haaientanden) على الأرض: أعطِ الأولوية. تتوقف فقط إذا كان ذلك ضرورياً.",
         "علامة قف (stop): توقف تماماً دائماً، حتى لو كان الطريق خالياً."],
        ["Gele ruit: je rijdt op een voorrangsweg. Met een zwarte streep erdoor eindigt die voorrang.",
         "Omgekeerde driehoek of haaientanden op de weg: verleen voorrang. Stoppen hoeft alleen als het nodig is.",
         "Stopbord: altijd helemaal stoppen, ook als de weg leeg is."],
        { signs: ["B1.svg", "B2.svg", "B6.svg"], ex: [3, 24, 22] }),
      S("الترام وسيارات الطوارئ", "Tram en hulpdiensten",
        ["في تقاطع متساوٍ يمر الترام أولاً، سواء جاء من اليمين أو من اليسار.",
         "سيارة الإسعاف أو الإطفاء أو الشرطة مع الضوء الأزرق والصفارة تمر أولاً دائماً.",
         "أفسح الطريق بهدوء ولا تتوقف في وسط التقاطع."],
        ["Op een gelijkwaardig kruispunt gaat de tram voor, van links en van rechts.",
         "Ambulance, brandweer of politie met blauw zwaailicht en sirene gaat altijd voor.",
         "Maak rustig ruimte en stop niet midden op het kruispunt."],
        { photo: "ambulance", ex: [6, 29] }),
      S("عند الانعطاف", "Bij het afslaan",
        ["من ينعطف ينتظر من يسير مستقيماً على نفس الطريق: القادم من الأمام وراكب الدراجة بجانبك.",
         "إذا انعطفتما إلى نفس الطريق، يمر من ينعطف يميناً قبل من ينعطف يساراً.",
         "الضوء الأخضر للجميع لا يغيّر هذه القاعدة."],
        ["Wie afslaat, wacht op verkeer dat op dezelfde weg rechtdoor gaat: tegenliggers en de fietser naast je.",
         "Slaan jullie af naar dezelfde weg, dan gaat rechtsaf vóór linksaf.",
         "Groen licht voor allebei verandert daar niets aan."],
        { photo: "bikelane", ex: [8, 13, 14] }),
      S("الحركات الخاصة", "Bijzondere manoeuvres",
        ["الخروج من موقف أو من حي سكني (erf)، والاندماج، والرجوع للخلف، والالتفاف: كلها حركات خاصة.",
         "في الحركة الخاصة تترك كل المرور الآخر يمر أولاً.",
         "تشغيل الإشارة لا يعطيك الأولوية."],
        ["Wegrijden van een parkeerplaats of uit een erf, invoegen, achteruitrijden en keren zijn bijzondere manoeuvres.",
         "Bij een bijzondere manoeuvre laat je al het andere verkeer voorgaan.",
         "Richting aangeven geeft je geen voorrang."],
        { photo: "parking", ex: [11, 12, 21] }),
      S("المشاة", "Voetgangers",
        ["عند ممر المشاة تترك من يعبر أو من يريد العبور بوضوح.",
         "خفف السرعة مبكراً، ولا تتجاوز أبداً قرب ممر المشاة.",
         "إذا انعطفت، تترك المشاة الذين يعبرون الشارع الذي تدخله."],
        ["Bij een zebrapad laat je iedereen voorgaan die oversteekt of duidelijk wil oversteken.",
         "Minder op tijd vaart en haal nooit in bij een zebrapad.",
         "Sla je af, dan gaan voetgangers voor die de zijstraat oversteken."],
        { photo: "zebra", ex: [16, 42, 38] }),
      S("الدوار", "De rotonde",
        ["إذا كانت هناك أسنان قرش قبل الدوار، تعطي الأولوية لمن هو داخله.",
         "شغّل الإشارة لليمين عند الخروج من الدوار.",
         "انتبه للدراجات وأنت تخرج."],
        ["Staan er haaientanden voor de rotonde, dan gaat het verkeer op de rotonde voor.",
         "Geef rechts richting aan als je de rotonde verlaat.",
         "Let bij het verlaten op fietsers."],
        { photo: "roundabout", ex: [7, 32] }),
      S("الشرطي والإشارة الضوئية", "Agent en verkeerslicht",
        ["الترتيب: الشرطي أو منظم المرور أولاً، ثم الإشارة الضوئية، ثم العلامات، ثم القواعد العامة.",
         "إذا كان التقاطع ممتلئاً، انتظر حتى مع الضوء الأخضر.",
         "ضوء أحمر يومض عند سكة القطار يعني: توقف."],
        ["De volgorde: eerst de agent of verkeersregelaar, dan verkeerslichten, dan borden, dan de algemene regels.",
         "Staat het kruispunt vol, dan wacht je, ook bij groen.",
         "Rood knipperlicht bij een overweg betekent: stoppen."],
        { photo: "light", ex: [9, 28, 37] })
    ]
  },
  {
    exam: "borden", cover: "works",
    title: { ar: "إشارات المرور", nl: "Verkeersborden" },
    intro: {
      ar: "لا تحفظ كل علامة وحدها. الشكل واللون يخبرانك بنوع العلامة، والرمز يخبرك بالموضوع.",
      nl: "Leer niet elk bord los uit je hoofd. Vorm en kleur vertellen het soort bord, het symbool vertelt waar het over gaat."
    },
    parts: [
      S("الشكل واللون", "Vorm en kleur",
        ["مثلث بإطار أحمر: تحذير من خطر.",
         "دائرة بإطار أحمر: منع أو حد. دائرة زرقاء: إلزام.",
         "مربع أو مستطيل أزرق: معلومات. علامة قف وحدها لها ثمانية أضلاع."],
        ["Driehoek met rode rand: waarschuwing voor gevaar.",
         "Rond met rode rand: verbod of beperking. Rond en blauw: gebod.",
         "Vierkant of rechthoekig en blauw: informatie. Alleen het stopbord heeft acht hoeken."],
        { signs: ["J2.svg", "F1.svg", "D5.svg", "E4.svg"], ex: [1, 2, 3] }),
      S("علامات التحذير", "Waarschuwingsborden",
        ["خفف السرعة وانتبه: الخطر قريب.",
         "الرمز يبين الخطر: أطفال، طريق زلق، منعطف، أعمال، قطار أو حيوانات."],
        ["Minder vaart en let op: het gevaar is dichtbij.",
         "Het symbool laat het gevaar zien: kinderen, gladheid, een bocht, werk, een trein of dieren."],
        { signs: ["J21.svg", "J20.svg", "J16.svg", "J11.svg", "J27.svg", "J17.svg"], ex: [27, 28] }),
      S("علامات المنع", "Verbodsborden",
        ["دائرة حمراء مع خط أبيض: ممنوع الدخول من هذه الجهة.",
         "دائرة بيضاء فارغة بإطار أحمر: الطريق مغلق من الجهتين لكل المركبات.",
         "الرمز داخل الإطار الأحمر يبين لمن المنع، مثل الشاحنات أو الدراجات."],
        ["Rood met een witte balk: hier niet inrijden.",
         "Leeg wit bord met rode rand: in beide richtingen dicht voor alle voertuigen.",
         "Het symbool in de rode rand laat zien voor wie het verbod geldt, zoals vrachtwagens of fietsers."],
        { signs: ["C2.svg", "C1.svg", "C7.svg", "C14.svg", "F1.svg", "F7.svg"], ex: [21, 41] }),
      S("علامات الإلزام", "Gebodsborden",
        ["دائرة زرقاء: يجب أن تفعل ما تبينه العلامة.",
         "سهم أبيض يحدد اتجاهك، ودراجة بيضاء تعني مسار دراجات إلزامياً.",
         "قارن: الدراجة على الأزرق إلزام، والدراجة داخل إطار أحمر منع."],
        ["Rond en blauw: je moet doen wat het bord aangeeft.",
         "Een witte pijl bepaalt je richting, een witte fiets is een verplicht fietspad.",
         "Vergelijk: een fiets op blauw is een gebod, een fiets in een rode rand is een verbod."],
        { signs: ["D1.svg", "D5.svg", "G11.svg"], ex: [20, 19] }),
      S("الوقوف والركن", "Parkeren en stilstaan",
        ["خط أحمر واحد: ممنوع الركن. التوقف القصير لنزول راكب أو للتحميل مسموح.",
         "خطان متقاطعان: ممنوع التوقف أيضاً.",
         "حرف P يعني موقفاً. مع كرسي متحرك: فقط لمن لديه بطاقة موقف للمعاقين."],
        ["Eén rode streep: niet parkeren. Kort stoppen om iemand uit te laten of te laden mag wel.",
         "Een rood kruis: ook niet stilstaan.",
         "P is een parkeerplaats. Met een rolstoel: alleen met een gehandicaptenparkeerkaart."],
        { signs: ["E1.svg", "E2.svg", "E4.svg"], ex: [42] }),
      S("السرعة", "Snelheid",
        ["رقم داخل إطار أحمر: أقصى سرعة مسموحة.",
         "ZONE تعني أن الحد يسري في كل المنطقة حتى علامة نهاية المنطقة.",
         "رقم على مربع أزرق: سرعة منصوح بها. خطوط سوداء مائلة على أبيض: نهاية كل الممنوعات."],
        ["Getal in een rode rand: de maximumsnelheid.",
         "ZONE: de limiet geldt in het hele gebied, tot het bord einde zone.",
         "Getal op een blauw vierkant: adviessnelheid. Zwarte strepen op wit: einde van alle verboden."],
        { signs: ["A1.svg", "A1-zone.svg", "F8.svg"], ex: [50] }),
      S("المكان ونوع الطريق", "Plaats en soort weg",
        ["علامة زرقاء باسم المكان: بداية المدينة أو البلدة (bebouwde kom)، والسرعة 50. الخط الأحمر يعني نهايتها.",
         "هناك علامات لبداية الطريق السريع وللطريق باتجاه واحد ولممر المشاة."],
        ["Blauw bord met plaatsnaam: begin van de bebouwde kom, dus 50 km/u. Met een rode streep: het einde.",
         "Er zijn ook borden voor het begin van de autosnelweg, eenrichtingsverkeer en een zebrapad."],
        { signs: ["H1.svg", "H2.svg", "G1.svg"], ex: [22, 48] }),
      S("ماذا يتغلب على العلامة؟", "Wat gaat boven een bord?",
        ["العلامات الصفراء المؤقتة عند الأعمال تتغلب على العلامات الثابتة.",
         "إشارات الشرطي تتغلب على كل العلامات والإشارات الضوئية.",
         "كلمة uitgezonderd على لوحة صغيرة تعني «ما عدا»."],
        ["Gele tijdelijke borden bij werk gaan boven de vaste borden.",
         "Aanwijzingen van een agent gaan boven alle borden en verkeerslichten.",
         "Uitgezonderd op een onderbord betekent «behalve»."],
        { photo: "works", ex: [47, 46, 38] })
    ]
  },
  {
    exam: "snelheid", cover: "motorway3",
    title: { ar: "السرعة ومسافة الأمان", nl: "Snelheid en afstand" },
    intro: {
      ar: "الحد الأقصى ليس هدفاً. القاعدة الأهم: يجب أن تستطيع التوقف ضمن المسافة التي تراها خالية أمامك.",
      nl: "De maximumsnelheid is geen doel. De belangrijkste regel: je moet kunnen stoppen binnen de afstand die je kunt overzien en die vrij is."
    },
    parts: [
      S("السرعات القصوى", "De maximumsnelheden",
        ["داخل المدينة أو البلدة (bebouwde kom): 50 كم/س. خارجها: 80 كم/س.",
         "على autoweg: 100 كم/س.",
         "على الطريق السريع (autosnelweg): الحد القانوني 130 كم/س، لكن في أغلب الأماكن الحد 100 في النهار. اتبع العلامات.",
         "العلامة التي تحدد سرعة أخرى تتغلب دائماً على هذه الأرقام."],
        ["Binnen de bebouwde kom: 50 km/u. Daarbuiten: 80 km/u.",
         "Op een autoweg: 100 km/u.",
         "Op een autosnelweg: wettelijk 130 km/u, maar overdag geldt op de meeste plaatsen 100. Volg de borden.",
         "Een bord met een andere snelheid gaat altijd voor."],
        { photo: "country", ex: [1, 2, 3] }),
      S("الحي السكني ومنطقة 30", "Erf en 30-zone",
        ["في الحي السكني (erf) لا تتجاوز 15 كم/س. المشاة يستعملون كل عرض الطريق.",
         "في منطقة 30 يسري الحد حتى علامة نهاية المنطقة.",
         "خفف السرعة قبل العلامة، لا بعدها."],
        ["Op een erf rijd je maximaal 15 km/u. Voetgangers mogen de hele breedte van de weg gebruiken.",
         "In een 30-zone geldt de limiet tot het bord einde zone.",
         "Minder vaart vóór het bord, niet erna."],
        { photo: "street", ex: [4, 5, 29] }),
      S("مسافة التوقف", "De stopafstand",
        ["مسافة التوقف = مسافة رد الفعل + مسافة الفرملة.",
         "ضعف السرعة يعني أربعة أضعاف مسافة الفرملة تقريباً.",
         "التعب والكحول يطيلان رد الفعل. الطريق المبلل والحمولة الثقيلة يطيلان الفرملة."],
        ["Stopafstand = reactieafstand + remafstand.",
         "Twee keer zo snel betekent ongeveer vier keer zo veel remafstand.",
         "Vermoeidheid en alcohol maken je reactie langer. Een nat wegdek en zware lading maken het remmen langer."],
        { photo: "night", ex: [7, 8, 49] }),
      S("المسافة خلف سيارة أخرى", "Afstand houden",
        ["اترك ثانيتين على الأقل. اختر نقطة ثابتة وعدّ الوقت بين مرور السيارة التي أمامك ومرورك.",
         "زد المسافة عند المطر أو الضباب أو الجليد، وخلف الشاحنات.",
         "إذا التصق بك أحد من الخلف، ابقَ هادئاً ولا تفرمل فجأة."],
        ["Houd minstens twee seconden afstand. Kies een vast punt en tel de tijd tussen je voorligger en jezelf.",
         "Houd meer afstand bij regen, mist of gladheid en achter vrachtwagens.",
         "Zit iemand dicht achter je, blijf dan rustig en rem niet plotseling."],
        { photo: "motorway3", ex: [6, 24, 42] }),
      S("المطر والضباب والثلج", "Regen, mist en sneeuw",
        ["كلما قل التماسك أو الرؤية، قلل السرعة وزد المسافة.",
         "ضوء الضباب الخلفي فقط عند ضباب أو ثلج مع رؤية أقل من 50 متراً. ليس عند المطر.",
         "إذا طفت السيارة على الماء، ارفع قدمك عن البنزين ولا تفرمل بقوة."],
        ["Minder grip of minder zicht betekent: langzamer rijden en meer afstand.",
         "Mistachterlicht mag alleen bij mist of sneeuw met minder dan 50 meter zicht. Niet bij regen.",
         "Bij aquaplaning laat je het gas los en rem je niet hard."],
        { photo: "fog", ex: [10, 11, 19] }),
      S("المنعطفات والليل والنفق", "Bochten, nacht en tunnel",
        ["فرمل قبل المنعطف، لا داخله.",
         "في الليل يجب أن تستطيع التوقف ضمن المسافة التي تضيئها أضواؤك.",
         "في النفق شغّل الضوء المنخفض واترك مسافة."],
        ["Rem vóór de bocht, niet erin.",
         "In het donker moet je kunnen stoppen binnen het bereik van je lichten.",
         "In een tunnel zet je je dimlicht aan en houd je afstand."],
        { photo: "forest", ex: [36, 40, 25] }),
      S("الأطفال وراكبو الدراجات", "Kinderen en fietsers",
        ["قرب المدارس والأطفال خفف كثيراً وكن مستعداً للتوقف.",
         "عند تجاوز دراجة اترك حوالي متر ونصف على الجانب.",
         "اقترب من ممر المشاة بسرعة تسمح لك بالتوقف."],
        ["Rijd bij scholen en kinderen veel langzamer en wees klaar om te stoppen.",
         "Haal je een fietser in, houd dan ongeveer anderhalve meter ruimte opzij.",
         "Nader een zebrapad zo dat je kunt stoppen."],
        { photo: "cyclist", ex: [17, 27, 44] }),
      S("الفرملة الطارئة والإطارات", "Noodstop en banden",
        ["مع ABS اضغط الفرملة بقوة وابقَ ضاغطاً. تستطيع أن توجه السيارة أثناء ذلك.",
         "الإطارات المهترئة تصرف الماء بشكل سيئ، فتزيد مسافة الفرملة.",
         "في النزول الطويل استعمل سرعة ناقل أقل حتى لا تسخن الفرامل."],
        ["Met ABS trap je de rem hard in en houd je hem ingetrapt. Je kunt dan blijven sturen.",
         "Versleten banden voeren water slecht af, dus de remafstand wordt langer.",
         "Rijd een lange helling af in een lagere versnelling, zodat je remmen niet te heet worden."],
        { photo: "tyre", ex: [33, 46, 18] })
    ]
  },
  {
    exam: "manoeuvres", cover: "motorway",
    title: { ar: "المناورات والوقوف", nl: "Manoeuvres en parkeren" },
    intro: {
      ar: "لكل مناورة نفس الترتيب: انظر، شغّل الإشارة، انظر مرة أخرى، ثم تحرك.",
      nl: "Voor elke manoeuvre geldt dezelfde volgorde: kijken, richting aangeven, nog eens kijken en dan pas rijden."
    },
    parts: [
      S("تغيير المسار والنقطة العمياء", "Van rijstrook wisselen en de dode hoek",
        ["انظر في المرايا، ثم فوق كتفك إلى النقطة العمياء.",
         "شغّل الإشارة قبل الحركة، لا أثناءها.",
         "إذا كانت هناك سيارة بجانبك، انتظر."],
        ["Kijk in je spiegels en daarna over je schouder in de dode hoek.",
         "Geef richting aan vóór je beweegt, niet tijdens.",
         "Rijdt er een auto naast je, dan wacht je."],
        { photo: "mirror", ex: [3, 35, 44] }),
      S("التجاوز", "Inhalen",
        ["تتجاوز عادة من اليسار.",
         "لا تتجاوز فوق خط متصل بين الاتجاهين، ولا قبل منعطف لا ترى ما بعده، ولا قرب ممر المشاة.",
         "ارجع إلى اليمين عندما ترى السيارة في المرآة وتوجد مساحة كافية."],
        ["Je haalt normaal links in.",
         "Haal niet in over een doorgetrokken streep tussen de rijrichtingen, vlak voor een onoverzichtelijke bocht of bij een zebrapad.",
         "Ga terug naar rechts als je de auto in je spiegel ziet en er genoeg ruimte is."],
        { photo: "country", signs: ["F1.svg"], ex: [5, 6, 9] }),
      S("الدخول إلى الطريق السريع والخروج منه", "Invoegen en uitvoegen",
        ["اجعل سرعتك على مسار الدخول قريبة من سرعة المرور وابحث عن فراغ. لا تتوقف.",
         "المرور على الطريق السريع له الأولوية.",
         "عند الخروج شغّل الإشارة مبكراً. إذا فاتك المخرج، أكمل إلى المخرج التالي."],
        ["Breng op de invoegstrook je snelheid op die van het verkeer en zoek een gat. Stop niet.",
         "Het verkeer op de doorgaande rijbaan gaat voor.",
         "Geef bij het uitvoegen op tijd richting aan. Mis je de afrit, rijd dan door naar de volgende."],
        { photo: "motorway2", ex: [12, 13, 43] }),
      S("الازدحام والعطل", "File en pech",
        ["عندما يندمج مساران، استعملهما حتى النهاية ثم ادخلوا بالتناوب (ritsen).",
         "كتف الطريق فقط للطوارئ، مثل العطل. شغّل أضواء التحذير وانتظر خلف الحاجز.",
         "علامة X حمراء فوق المسار تعني أنه مغلق."],
        ["Worden twee rijstroken één, gebruik ze dan tot het einde en voeg om en om in (ritsen).",
         "De vluchtstrook is alleen voor noodgevallen, zoals pech. Zet je alarmlichten aan en wacht achter de vangrail.",
         "Een rood kruis boven een rijstrook betekent: dicht."],
        { photo: "jam", ex: [15, 26, 28] }),
      S("الانعطاف", "Afslaan",
        ["لليمين: اقترب من يمين الطريق. لليسار: اقترب من الوسط.",
         "اترك القادمين من الأمام والمشاة الذين يعبرون يمرون أولاً.",
         "لا تتجاوز شاحنة تنعطف، فهي تحتاج مساحة كبيرة."],
        ["Rechtsaf: rijd zoveel mogelijk rechts. Linksaf: ga naar het midden.",
         "Laat tegenliggers en overstekende voetgangers voorgaan.",
         "Haal een vrachtwagen die afslaat niet in, want hij heeft veel ruimte nodig."],
        { photo: "crossing", ex: [21, 22, 39] }),
      S("الرجوع للخلف والالتفاف", "Achteruitrijden en keren",
        ["كلتاهما حركة خاصة: كل المرور الآخر يمر أولاً.",
         "ارجع ببطء وانظر من الزجاج الخلفي والجانبي. إذا كانت الرؤية سيئة، انزل وانظر.",
         "على الطريق السريع الرجوع والالتفاف ممنوعان دائماً."],
        ["Allebei zijn het bijzondere manoeuvres: al het andere verkeer gaat voor.",
         "Rijd langzaam achteruit en kijk door de achter- en zijruiten. Zie je slecht, stap dan uit om te kijken.",
         "Op de autosnelweg zijn achteruitrijden en keren altijd verboden."],
        { photo: "oldtown", ex: [1, 23, 25] }),
      S("أين لا تركن؟", "Waar mag je niet parkeren?",
        ["ليس ضمن 5 أمتار من تقاطع، ولا على ممر المشاة أو ضمن 5 أمتار منه.",
         "ليس أمام مدخل، ولا على الرصيف إلا في الأماكن المخصصة.",
         "في الحي السكني (erf) فقط في الأماكن المحددة."],
        ["Niet binnen 5 meter van een kruispunt en niet op of binnen 5 meter van een zebrapad.",
         "Niet voor een inrit en niet op het trottoir, behalve waar dat is aangegeven.",
         "Op een erf alleen op aangegeven plaatsen."],
        { photo: "parked", signs: ["E1.svg", "E2.svg"], ex: [30, 16, 47] }),
      S("النزول من السيارة", "Uitstappen",
        ["أطفئ المحرك وارفع فرامل اليد.",
         "انظر خلفك قبل فتح الباب، فقد يمر راكب دراجة.",
         "افتح الباب باليد الأبعد عنه، فتلتفت تلقائياً."],
        ["Zet de motor uit en trek de handrem aan.",
         "Kijk achterom voor je de deur opent, want er kan een fietser langskomen.",
         "Open de deur met de hand die er het verst vanaf is, dan kijk je vanzelf achterom."],
        { photo: "door", ex: [19, 50] })
    ]
  },
  {
    exam: "risico", cover: "parked",
    title: { ar: "إدراك المخاطر", nl: "Gevaarherkenning en risico" },
    intro: {
      ar: "اسأل نفسك دائماً: ماذا يمكن أن يحدث الآن؟ من يرى الخطر مبكراً يكفيه غالباً أن يرفع قدمه عن البنزين.",
      nl: "Vraag je steeds af: wat kan hier gebeuren? Wie gevaar vroeg ziet, hoeft vaak alleen het gas los te laten."
    },
    parts: [
      S("أفرمل أم أرفع قدمي أم لا شيء؟", "Remmen, gas loslaten of niets?",
        ["فرمل: الخطر قريب ومباشر.",
         "ارفع قدمك عن البنزين: قد يحدث شيء، لكن لديك وقت.",
         "لا شيء: الطريق خالٍ وسرعتك مناسبة. الفرملة بلا سبب تفاجئ من خلفك."],
        ["Remmen: het gevaar is dichtbij en direct.",
         "Gas loslaten: er kan iets gebeuren, maar je hebt nog tijd.",
         "Niets: de weg is vrij en je snelheid past. Remmen zonder reden verrast het verkeer achter je."],
        { photo: "country", ex: [1, 3, 2] }),
      S("انظر بعيداً", "Kijk ver vooruit",
        ["انظر بعيداً ثم قريباً، وانظر بانتظام في المرايا.",
         "أضواء فرامل كثيرة بعيدة تعني ازدحاماً أو حادثاً. خفف مبكراً.",
         "إذا كنت الأخير في ازدحام مفاجئ، شغّل أضواء التحذير وانظر في المرآة."],
        ["Kijk ver vooruit, dan dichtbij, en regelmatig in je spiegels.",
         "Veel remlichten in de verte wijzen op een file of ongeval. Minder vroeg vaart.",
         "Ben je de laatste in een plotselinge file, zet dan je alarmlichten aan en kijk in je spiegel."],
        { photo: "motorway", ex: [33, 34, 35] }),
      S("الخطر الذي لا تراه", "Gevaar dat je niet ziet",
        ["قد يخرج طفل من بين السيارات المتوقفة.",
         "قد يعبر ركاب فجأة أمام الحافلة أو خلفها.",
         "أضواء فرامل في سيارة متوقفة: قد تتحرك أو يُفتح الباب."],
        ["Tussen geparkeerde auto's kan een kind vandaan komen.",
         "Voor of achter een bus kunnen passagiers ineens oversteken.",
         "Remlichten bij een geparkeerde auto: hij kan wegrijden of het portier gaat open."],
        { photo: "parked", ex: [5, 7, 6] }),
      S("من يحتاج إلى صبرك", "Mensen die extra ruimte nodig hebben",
        ["شخص بعصا بيضاء فيها خطوط حمراء، أو شخص يمشي بصعوبة: اتركه يمر أولاً. هذا واجب قانوني.",
         "الأطفال على الدراجات يتمايلون. ابقَ خلفهم حتى توجد مساحة كافية.",
         "قرب الحصان مرّ ببطء واترك مساحة كبيرة."],
        ["Iemand met een witte stok met rode ringen of iemand die moeilijk loopt laat je voorgaan. Dat is verplicht.",
         "Kinderen op de fiets slingeren. Blijf erachter tot er genoeg ruimte is.",
         "Een paard passeer je langzaam en met veel ruimte."],
        { photo: "cane", ex: [11, 12, 42] }),
      S("الشاحنات والنقطة العمياء", "Vrachtwagens en de dode hoek",
        ["لا تقف أبداً على يمين شاحنة تريد الانعطاف يميناً.",
         "إذا لم ترَ وجه السائق في مرآته، فهو لا يراك.",
         "الدراجة النارية ضيقة وتختفي بسهولة. انظر مرتين."],
        ["Ga nooit rechts naast een vrachtwagen staan die rechtsaf wil.",
         "Zie je het gezicht van de chauffeur niet in zijn spiegel, dan ziet hij jou niet.",
         "Een motor is smal en verdwijnt makkelijk uit beeld. Kijk twee keer."],
        { photo: "truck", ex: [22, 23, 41] }),
      S("الضوء والجو", "Licht en weer",
        ["شمس منخفضة أمامك: خفف واستعمل حاجب الشمس وزد المسافة.",
         "في الليل حوّل إلى الضوء المنخفض عندما يأتي أحد من الأمام.",
         "حول درجة التجمد يصبح الجسر زلقاً قبل باقي الطريق."],
        ["Laagstaande zon voor je: minder vaart, gebruik de zonneklep en houd meer afstand.",
         "Schakel 's nachts over op dimlicht als er een tegenligger komt.",
         "Rond het vriespunt wordt het op bruggen het eerst glad."],
        { photo: "sun", ex: [14, 17, 18] }),
      S("الهاتف والملاحة", "Telefoon en navigatie",
        ["لا تمسك هاتفك أثناء القيادة. ثانيتان من النظر إليه بسرعة 50 تعني 28 متراً بلا رؤية.",
         "المكالمة بدون استعمال اليدين تشتت انتباهك أيضاً.",
         "اضبط الملاحة قبل الانطلاق. إذا خالفت علامة، اتبع العلامة."],
        ["Houd je telefoon niet vast tijdens het rijden. Twee seconden kijken bij 50 km/u is 28 meter blind rijden.",
         "Ook handsfree bellen leidt je af.",
         "Stel je navigatie in voor je vertrekt. Zegt een bord iets anders, volg dan het bord."],
        { photo: "phone", ex: [24, 25, 27] }),
      S("التعب والكحول والغضب", "Moe, alcohol en boosheid",
        ["إذا شعرت بالنعاس، توقف ونم قليلاً. الهواء والموسيقى لا يكفيان.",
         "قد يبقى الكحول في دمك في الصباح التالي. القهوة لا تزيله.",
         "لا تدع سائقاً آخر أو أصدقاءك أو الوقت يدفعونك إلى المخاطرة."],
        ["Word je slaperig, stop dan en doe een kort slaapje. Frisse lucht en muziek helpen niet genoeg.",
         "De ochtend na het drinken kan er nog alcohol in je bloed zitten. Koffie haalt die niet weg.",
         "Laat je niet opjagen door een andere bestuurder, je vrienden of de tijd."],
        { photo: "night", ex: [28, 29, 30] })
    ]
  }
];

const LESSON_TEXT = {
  ar: {
    title: "الدروس", sub: "درس واحد لكل امتحان. اقرأ الدرس، جرّب الأمثلة، ثم ابدأ الامتحان.",
    lesson: "الدرس", parts: "أجزاء", open: "ابدأ الدرس", back: "رجوع إلى الدروس",
    examples: "أمثلة من الامتحان", hint: "فكّر في الجواب ثم اضغط على السؤال.",
    exam: "ابدأ امتحان هذا الموضوع", next: "الدرس التالي"
  },
  nl: {
    title: "Lessen", sub: "Eén les per examen. Lees de les, probeer de voorbeelden en start dan het examen.",
    lesson: "Les", parts: "onderdelen", open: "Start de les", back: "Terug naar de lessen",
    examples: "Voorbeelden uit het examen", hint: "Bedenk eerst je antwoord en tik dan op de vraag.",
    exam: "Start het examen over dit onderwerp", next: "Volgende les"
  }
};

function currentLang() {
  return document.documentElement.lang === "nl" ? "nl" : "ar";
}

// Number of the open lesson, or null when the list is shown.
let currentLesson = null;

function openLesson(i) {
  currentLesson = i;
  renderLessons();
  window.scrollTo(0, 0);
}

function renderLessons() {
  if (currentLesson === null) renderLessonList();
  else renderLesson();
}

function renderLessonList() {
  const lang = currentLang();
  const txt = LESSON_TEXT[lang];
  const box = document.getElementById("v-lessons");
  box.innerHTML = `<h1>${txt.title}</h1><p>${txt.sub}</p><div class="grid">` + LESSONS.map((l, i) => `
    <article class="card lesson-card">
      <img src="images/photos/${l.cover}.jpg" alt="" loading="lazy">
      <p class="small">${txt.lesson} ${i + 1} · ${l.parts.length} ${txt.parts}</p>
      <h2>${l.title[lang]}</h2>
      <button class="btn accent" data-lesson="${i}">${txt.open}</button>
    </article>`).join("") + "</div>";
  box.querySelectorAll("[data-lesson]").forEach(b =>
    b.addEventListener("click", () => openLesson(Number(b.dataset.lesson))));
}

// The caption under a sign is the right answer of the question about that sign in the exam about signs.
function renderSigns(signs, lang) {
  const all = EXAMS.find(e => e.id === "borden").questions;
  return `<div class="signs">` + signs.map(file => {
    const q = all.find(x => x.img === file);
    return `
        <figure><img class="sign" src="images/${file}" alt="${q.q[lang]}"><figcaption>${q.o[lang][q.c]}</figcaption></figure>`;
  }).join("") + "</div>";
}

function renderExample(q, lang) {
  return `
        <details class="example">
          <summary>${questionText(q, lang)}${q.img ? `<img class="sign" src="images/${q.img}" alt="${q.q[lang]}">` : ""}</summary>
          <p>✅ <strong>${q.o[lang][q.c]}</strong></p>
          <p>💡 ${q.e[lang]}</p>
        </details>`;
}

function renderLesson() {
  const lang = currentLang();
  const txt = LESSON_TEXT[lang];
  const i = currentLesson;
  const lesson = LESSONS[i];
  const examIndex = EXAMS.findIndex(e => e.id === lesson.exam);
  const questions = EXAMS[examIndex].questions;
  const box = document.getElementById("v-lessons");
  box.innerHTML = `
    <button class="link" data-lesson-back>${txt.back}</button>
    <p class="small">${txt.lesson} ${i + 1}</p>
    <h1>${lesson.title[lang]}</h1>
    <p>${lesson.intro[lang]}</p>
    ${lesson.parts.map((p, k) => `
    <article class="card">
      <h2>${k + 1}. ${p.title[lang]}</h2>
      ${p.photo ? renderPhoto(p.photo, lang) : ""}
      ${p.signs ? renderSigns(p.signs, lang) : ""}
      <ul>${p.points[lang].map(x => `<li>${x}</li>`).join("")}</ul>
      <h3>${txt.examples}</h3>
      <p class="small">${txt.hint}</p>
      ${p.ex.map(n => renderExample(questions[n - 1], lang)).join("")}
    </article>`).join("")}
    <button class="btn accent" id="lessonExam">${txt.exam}</button>
    ${LESSONS[i + 1] ? `<button class="btn ghost" id="lessonNext">${txt.next}: ${LESSONS[i + 1].title[lang]}</button>` : ""}
    <button class="btn ghost" data-lesson-back>${txt.back}</button>`;
  box.querySelectorAll("[data-lesson-back]").forEach(b => b.addEventListener("click", () => openLesson(null)));
  document.getElementById("lessonNext")?.addEventListener("click", () => openLesson(i + 1));
  document.getElementById("lessonExam").addEventListener("click", () => {
    // An exam that is still busy is only replaced after a confirmation.
    const busy = current && !current.submitted && current.answers.some(a => a !== null);
    if (busy && !confirm(EXAM_TEXT[lang].exitConfirm)) return;
    startExam(examIndex);
    goTo("exams");
  });
}

document.addEventListener("langchange", renderLessons);
