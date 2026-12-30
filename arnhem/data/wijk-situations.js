// wijk-situations.js: the ten situations of the practice district. The same kind of data as situations.js.
const at = (nl, ar) => ({ nl, ar });
export const SITUATIONS = [
  {
    id: "wijk-wegrijden", type: "moving-off", location: at("Winkelstraat", "شارع المحلات"), real: true,
    name: at("Wegrijden tussen winkels", "الانطلاق بين المحلات"),
    rule: { code: "RVV 1990, art. 54 en 55", ...at("Wie wegrijdt, laat al het andere verkeer voorgaan en geeft richting aan.", "من ينطلق من مكان الوقوف يعطي الأولوية لكل حركة المرور الأخرى ويستعمل الغمّاز.") },
    correct: at("Richting aangeven naar links, in de spiegel kijken, de auto's voor laten gaan en dan over de fietsstrook wegrijden.", "شغّل الغمّاز الأيسر، انظر في المرآة، دع السيارات تمر، ثم انطلق عبر مسار الدراجات."),
    explain: at("Je kruist eerst de fietsstrook. Fietsers en auto's hoeven niet voor jou te remmen.", "تعبر أولاً مسار الدراجات. راكبو الدراجات والسيارات ليسوا مجبرين على الفرملة من أجلك."),
    from: ["moveOff", -12], to: ["moveOff", 16],
    actors: [{ id: "a", kind: "car", path: "shopCar", speed: 6.6, when: "engine", back: 40, at: "moveOff" }, { id: "b", kind: "car", path: "shopCar", speed: 6.6, when: "engine", back: 56, at: "moveOff" }],
    checks: [{ do: "giveWay", to: ["a", "b"], at: "moveOff", gap: 5, moving: true }, { do: "signal", side: "left", at: "moveOff", minor: true }]
  },
  {
    id: "wijk-zebra", type: "zebra-crossing", location: at("Winkelstraat", "شارع المحلات"), real: true,
    name: at("Zebrapad bij de winkels", "ممر المشاة عند المحلات"),
    rule: { code: "RVV 1990, art. 49", ...at("Voetgangers die op een zebrapad oversteken of dat duidelijk gaan doen, laat je voorgaan.", "أعطِ الأولوية للمشاة الذين يعبرون ممر المشاة أو يبدو بوضوح أنهم سيعبرونه.") },
    correct: at("Gas los, op tijd remmen en wachten tot de voetganger voorbij is.", "ارفع قدمك عن الوقود، افرمل في الوقت المناسب، وانتظر حتى يعبر الشخص."),
    explain: at("In een winkelstraat steken veel mensen over. Kijk ook tussen de geparkeerde auto's.", "في شارع المحلات يعبر كثير من الناس. انظر أيضاً بين السيارات المتوقفة."),
    from: ["zebraLine", -32], to: ["zebra", 7],
    actors: [{ id: "a", kind: "walker", path: "zebraWalk", speed: 1.3, when: ["zebra", -30], meet: ["zebra", -.6] }],
    checks: [{ do: "giveWay", to: ["a"], at: "zebra", gap: 3.4 }]
  },
  {
    id: "wijk-rotonde-op", type: "roundabout", location: at("Rotonde", "الدوّار"), real: true,
    name: at("De rotonde op", "الدخول إلى الدوّار"),
    rule: { code: "RVV 1990, art. 80 en bord B6", ...at("Haaientanden: verleen voorrang aan de bestuurders op de kruisende weg. Dat zijn hier de fietsers op het fietspad en de auto's op de rotonde.", "أسنان القرش: أعطِ الأولوية للسائقين على الطريق المتقاطع، وهم هنا راكبو الدراجات على مسارهم والسيارات في الدوّار.") },
    correct: at("Eerst de fietser voor laten gaan, daarna naar links kijken en pas oprijden als er ruimte is.", "دع راكب الدراجة يمر أولاً، ثم انظر إلى اليسار ولا تدخل إلا عندما يوجد مكان."),
    explain: at("Voor de rotonde staan twee keer haaientanden: een keer voor het fietspad en een keer voor de rotonde.", "قبل الدوّار توجد أسنان القرش مرتين: مرة قبل مسار الدراجات ومرة قبل الدوّار نفسه."),
    from: ["ringLine", -28], to: ["ringIn", 7],
    actors: [{ id: "a", kind: "cyclist", path: "ringBikeWest", speed: 4.4, when: ["ringLine", -26], meet: ["ringBike", .4] }, { id: "b", kind: "car", path: "ringCar", speed: 5.4, when: ["ringLine", -26], meet: ["ringIn", 3.4] }],
    checks: [{ do: "giveWay", to: ["a"], at: "ringBike", gap: 2.4 }, { do: "giveWay", to: ["b"], at: "ringIn", gap: 2 }]
  },
  {
    id: "wijk-rotonde-af", type: "roundabout-exit", location: at("Rotonde – Schoolstraat", "الدوّار – شارع المدرسة"), real: true,
    name: at("De rotonde af", "الخروج من الدوّار"),
    rule: { code: "RVV 1990, art. 17, 18 en 80", ...at("Wie de rotonde verlaat, slaat af: geef richting aan naar rechts en laat fietsers op het fietspad voorgaan.", "الخروج من الدوّار هو انعطاف: شغّل الغمّاز الأيمن وأعطِ الأولوية لراكبي الدراجات على مسارهم.") },
    correct: at("Na de tweede afslag richting naar rechts aangeven, over je schouder kijken en stoppen voor de fietser.", "بعد المخرج الثاني شغّل الغمّاز الأيمن، انظر من فوق كتفك، وتوقف لراكب الدراجة."),
    explain: at("De fietser rijdt met jou mee rond en zit dan vlak naast je. Ook hier liggen haaientanden.", "راكب الدراجة يدور معك ويكون بجانبك تماماً. توجد هنا أيضاً أسنان القرش."),
    from: ["ringOut", -16], to: ["outBike", 8],
    actors: [{ id: "a", kind: "cyclist", path: "ringBikeNorth", speed: 4.4, when: ["ringOut", -15], meet: ["outBike", .5] }],
    checks: [{ do: "giveWay", to: ["a"], at: "outBike", gap: 2.4 }, { do: "signal", side: "right", at: "ringOut", minor: true }]
  },
  {
    id: "wijk-school", type: "speed-zone", location: at("Schoolstraat", "شارع المدرسة"), real: true,
    name: at("Langs de school", "بجانب المدرسة"),
    rule: { code: "RVV 1990, art. 62 en bord A1 (zone)", ...at("In een zone 30 rijd je niet harder dan 30 km/h. Bord J21 waarschuwt voor kinderen.", "في منطقة 30 لا تتجاوز سرعتك 30 كم في الساعة. لوحة J21 تحذّر من وجود أطفال.") },
    correct: at("Hooguit 30 km/h rijden, in de tweede of derde versnelling, met je voet klaar bij de rem.", "القيادة بسرعة لا تزيد على 30 كم/س، بالغيار الثاني أو الثالث، وقدمك جاهزة عند الفرامل."),
    explain: at("Kinderen kunnen onverwacht de straat op komen. Bij 30 sta je veel sneller stil dan bij 50.", "قد يخرج الأطفال إلى الشارع فجأة. عند سرعة 30 تتوقف أسرع بكثير من سرعة 50."),
    from: ["schoolStart", 0], to: ["schoolEnd", 0], actors: [],
    checks: [{ do: "speed", max: 30 }, { do: "gear", low: 2, high: 3, minor: true }]
  },
  {
    id: "wijk-voorrangsweg", type: "shark-teeth", location: at("Schoolstraat – Molenweg", "شارع المدرسة – شارع الطاحونة"), real: true,
    name: at("Een voorrangsweg op", "الدخول إلى طريق ذي أولوية"),
    rule: { code: "RVV 1990, art. 80 en bord B6", ...at("Haaientanden: verleen voorrang aan de bestuurders op de kruisende weg.", "أسنان القرش: أعطِ الأولوية للسائقين على الطريق المتقاطع.") },
    correct: at("Stoppen voor de haaientanden, links kijken en pas rechtsaf slaan als de auto's voorbij zijn.", "توقف قبل أسنان القرش، انظر إلى اليسار، ولا تنعطف يميناً إلا بعد مرور السيارات."),
    explain: at("Op de Molenweg mag je 50 rijden. Een auto die ver weg lijkt, is dus snel bij je.", "السرعة المسموحة في شارع الطاحونة 50. السيارة التي تبدو بعيدة تصل إليك بسرعة."),
    from: ["teeth", -24], to: ["merge", 7],
    actors: [{ id: "a", kind: "car", path: "molenCar", speed: 11, when: ["teeth", -22], meet: ["merge", -.4] }, { id: "b", kind: "car", path: "molenCar", speed: 11, when: ["teeth", -22], meet: ["merge", 1.6] }],
    checks: [{ do: "giveWay", to: ["a", "b"], at: "merge", gap: 3.2 }, { do: "signal", side: "right", at: "teeth", minor: true }]
  },
  {
    id: "wijk-rechtsaf", type: "turning-right", location: at("Molenweg – Parklaan", "شارع الطاحونة – شارع الحديقة"), real: true,
    name: at("Rechtsaf langs de fietsstrook", "الانعطاف يميناً عبر مسار الدراجات"),
    rule: { code: "RVV 1990, art. 18 lid 1", ...at("Wie afslaat, laat het verkeer op dezelfde weg dat rechtdoor gaat voorgaan. Ook een fietser naast je.", "من ينعطف يعطي الأولوية لمن يسير إلى الأمام على الطريق نفسه، ومنهم راكب الدراجة بجانبك.") },
    correct: at("Richting aangeven, in de rechterspiegel en over je schouder kijken en de fietser voor laten gaan.", "شغّل الغمّاز، انظر في المرآة اليمنى ومن فوق كتفك، ودع راكب الدراجة يمر."),
    explain: at("De fietser op de fietsstrook gaat rechtdoor en zit makkelijk in je dode hoek.", "راكب الدراجة على مساره يسير إلى الأمام وقد يكون في زاويتك الميتة."),
    from: ["parkLine", -34], to: ["parkBike", 9],
    actors: [{ id: "a", kind: "cyclist", path: "molenBike", speed: 4.8, when: ["parkLine", -32], meet: ["parkBike", .4] }],
    checks: [{ do: "giveWay", to: ["a"], at: "parkBike", gap: 2.2 }, { do: "signal", side: "right", at: "parkLine", minor: true }]
  },
  {
    id: "wijk-versmalling", type: "narrowing", location: at("Parklaan", "شارع الحديقة"), real: true,
    name: at("Wegversmalling", "تضييق الطريق"),
    rule: { code: "RVV 1990, bord F5", ...at("Bord F5: je mag niet doorgaan als er verkeer uit de andere richting nadert.", "لوحة F5: لا يجوز أن تكمل السير إذا كان هناك مرور قادم من الجهة المقابلة.") },
    correct: at("Voor de versmalling stoppen, de tegenligger eerst laten gaan en dan rustig doorrijden.", "توقف قبل التضييق، دع السيارة القادمة تمر أولاً، ثم أكمل بهدوء."),
    explain: at("De rode pijl op het bord is jouw richting. De tegenligger ziet bord F6 en mag eerst.", "السهم الأحمر على اللوحة هو اتجاهك. السائق المقابل يرى لوحة F6 ويحق له المرور أولاً."),
    from: ["narrowLine", -16], to: ["narrowEnd", 4],
    actors: [{ id: "a", kind: "car", path: "narrowCar", speed: 6.4, when: ["narrowLine", -14], meet: ["narrow", 1.6] }],
    checks: [{ do: "giveWay", to: ["a"], at: "narrow", gap: 3.6 }]
  },
  {
    id: "wijk-rechts", type: "equal-junction", location: at("Stationsweg – Eikenlaan", "شارع المحطة – شارع البلوط"), real: true,
    name: at("Rechts heeft voorrang", "الأولوية لليمين"),
    rule: { code: "RVV 1990, art. 15 lid 1", ...at("Op een kruispunt zonder borden hebben bestuurders van rechts voorrang.", "في تقاطع بلا لوحات تكون الأولوية للسائقين القادمين من اليمين.") },
    correct: at("Gas los, naar rechts kijken, stoppen voor de auto en daarna verder rijden.", "ارفع قدمك عن الوقود، انظر إلى اليمين، توقف للسيارة، ثم أكمل."),
    explain: at("Er staan hier geen borden en geen haaientanden. De auto uit de Eikenlaan gaat dus voor, ook al is jouw straat breder.", "لا توجد هنا لوحات ولا أسنان قرش. لذلك تمر السيارة القادمة من شارع البلوط أولاً، حتى لو كان شارعك أوسع."),
    from: ["eikLine", -22], to: ["eik", 9],
    actors: [{ id: "a", kind: "car", path: "eikCar", speed: 5.2, when: ["eikLine", -20], meet: ["eik", .2] }],
    checks: [{ do: "giveWay", to: ["a"], at: "eik", gap: 2.4 }]
  },
  {
    id: "wijk-rotonde-rechtdoor", type: "roundabout", location: at("Rotonde – Winkelstraat", "الدوّار – شارع المحلات"), real: true,
    name: at("Rechtdoor over de rotonde", "إلى الأمام عبر الدوّار"),
    rule: { code: "RVV 1990, art. 17 en 80", ...at("Geef voorrang aan fietsers en aan auto's op de rotonde. Geef richting aan naar rechts als je de rotonde verlaat.", "أعطِ الأولوية لراكبي الدراجات وللسيارات في الدوّار. شغّل الغمّاز الأيمن عندما تخرج.") },
    correct: at("Wachten voor de fietser en de auto, oprijden, en na de eerste afslag richting naar rechts aangeven.", "انتظر راكب الدراجة والسيارة، ثم ادخل، وبعد المخرج الأول شغّل الغمّاز الأيمن."),
    explain: at("Je gaat rechtdoor, dus bij het oprijden geef je geen richting aan. Bij het verlaten wel.", "أنت تسير إلى الأمام، لذلك لا تستعمل الغمّاز عند الدخول، بل عند الخروج."),
    from: ["ring2Line", -20], to: ["out2Bike", 4],
    actors: [{ id: "a", kind: "cyclist", path: "ring2Bike", speed: 4.4, when: ["ring2Line", -18], meet: ["ring2Bike", .3] }, { id: "b", kind: "car", path: "ring2Car", speed: 5.4, when: ["ring2Line", -18], meet: ["ring2In", 3.2] }],
    checks: [{ do: "giveWay", to: ["a"], at: "ring2Bike", gap: 2.4 }, { do: "giveWay", to: ["b"], at: "ring2In", gap: 2 }, { do: "signal", side: "right", at: "ring2Out", minor: true }]
  }
];
