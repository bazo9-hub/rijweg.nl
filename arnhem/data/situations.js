// situations.js
// Every situation of the ride, as data. A new one needs no new code: give it a type, places from POINTS and PATHS in
// roads.js, other road users, and the checks that decide if the driver did it right.
//
//   type       kind of situation
//   location   name of the street. real: false means that a sign, marking or timing was added to practise the rule
//   rule       article of the RVV 1990 and what it says
//   correct    the right action
//   explain    why, in a few words. Shown after a mistake
//   from, to   [point, metres]: where the situation begins and ends. Negative metres are before the point
//   actors     others: kind (car, cyclist, walker), path, speed in m/s
//              when: [point, metres] starts it at that place of the ride, or "engine" when the engine starts
//              meet: [point, seconds]: it comes to this point when you would, plus these seconds. back: starts so many metres before the point
//   lights     steps of a traffic light: { light, set, at: [point, metres] | after: seconds | stopped: seconds }
//   checks     giveWay { to, at, gap }   you may not enter the point while the other is less than gap seconds away
//              light   { light, line }   you may not pass the line at red
//              signal  { side, at }      the indicator has to be on at this point
//              speed   { max }           not faster, in km/h
//              gear    { low, high }     a fitting gear while driving steadily
//   A check with minor: true costs fewer points.

export const SITUATIONS = [
  {
    id: "wegrijden", type: "moving-off", location: { nl: "Rijnkade", ar: "شارع Rijnkade" }, real: false,
    name: { nl: "Wegrijden", ar: "الانطلاق من الموقف" },
    rule: { code: "RVV 1990, art. 54 en 55", nl: "Wie wegrijdt, laat al het andere verkeer voorgaan en geeft richting aan.", ar: "من ينطلق من مكان الوقوف يعطي الأولوية لكل حركة المرور الأخرى ويستعمل الغمّاز." },
    correct: { nl: "Richting aangeven naar links, in de spiegel kijken, de auto's voor laten gaan en dan rustig wegrijden.", ar: "شغّل الغمّاز الأيسر، انظر في المرآة، دع السيارات تمر، ثم انطلق بهدوء." },
    explain: { nl: "Wegrijden is een bijzondere manoeuvre. Het verkeer op de rijbaan hoeft niet voor jou te remmen.", ar: "الانطلاق مناورة خاصة. السيارات التي تسير على الطريق ليست مجبرة على الفرملة من أجلك." },
    from: ["moveOff", -20], to: ["moveOff", 16],
    actors: [
      { id: "a", kind: "car", path: "quayTraffic", speed: 7.5, when: "engine", back: 44, at: "moveOff" },
      { id: "b", kind: "car", path: "quayTraffic", speed: 7.5, when: "engine", back: 62, at: "moveOff" }
    ],
    checks: [{ do: "giveWay", to: ["a", "b"], at: "moveOff", gap: 5, moving: true }, { do: "signal", side: "left", at: "moveOff", minor: true }]
  },
  {
    id: "fietser-van-rechts", type: "priority-right", location: { nl: "Rijnkade – Vossenstraat", ar: "Rijnkade – Vossenstraat" }, real: true,
    name: { nl: "Kruispunt zonder borden", ar: "تقاطع بلا لوحات" },
    rule: { code: "RVV 1990, art. 15 lid 1", nl: "Op een kruispunt zonder borden hebben alle bestuurders van rechts voorrang. Een fietser is ook een bestuurder.", ar: "في تقاطع بلا لوحات تكون الأولوية لكل سائق يأتي من اليمين. راكب الدراجة سائق أيضاً." },
    correct: { nl: "Snelheid minderen, naar rechts kijken en de fietser voor laten gaan.", ar: "خفّف السرعة، انظر إلى اليمين، ودع راكب الدراجة يمر." },
    explain: { nl: "Uit de Vossenstraat komen auto's en fietsers van rechts. Er staan geen borden of haaientanden, dus zij gaan voor.", ar: "من شارع Vossenstraat تأتي السيارات والدراجات من اليمين. لا توجد لوحات ولا أسنان قرش، فالأولوية لها." },
    from: ["quay", -20], to: ["quayCross", 10],
    actors: [{ id: "a", kind: "cyclist", path: "quayCyclist", speed: 4.4, when: ["quay", -20], meet: ["quayCross", .1] }],
    checks: [{ do: "giveWay", to: ["a"], at: "quayCross", gap: 2.6 }]
  },
  {
    id: "zone30", type: "speed-zone", location: { nl: "Rijnkade", ar: "شارع Rijnkade" }, real: true,
    name: { nl: "Zone 30", ar: "منطقة 30" },
    rule: { code: "RVV 1990, art. 62 en bord A1 (zone)", nl: "In een zone 30 rijd je niet harder dan 30 km/h.", ar: "في منطقة 30 لا تتجاوز سرعتك 30 كم في الساعة." },
    correct: { nl: "Hooguit 30 km/h rijden, in de tweede of derde versnelling.", ar: "القيادة بسرعة لا تزيد على 30 كم/س، بالغيار الثاني أو الثالث." },
    explain: { nl: "Het bord geldt voor het hele gebied, tot het bord einde zone. Hier lopen en fietsen veel mensen.", ar: "تسري اللوحة على المنطقة كلها حتى لوحة نهاية المنطقة. هنا يمشي كثير من الناس ويركبون الدراجات." },
    from: ["zoneStart", 0], to: ["zoneEnd", 0], actors: [],
    checks: [{ do: "speed", max: 30 }, { do: "gear", low: 2, high: 3, minor: true }]
  },
  {
    id: "zebra", type: "zebra-crossing", location: { nl: "Roermondsplein", ar: "ساحة Roermondsplein" }, real: false,
    name: { nl: "Zebrapad", ar: "ممر المشاة" },
    rule: { code: "RVV 1990, art. 49", nl: "Voetgangers die op een zebrapad oversteken of dat duidelijk gaan doen, laat je voorgaan.", ar: "أعطِ الأولوية للمشاة الذين يعبرون ممر المشاة أو يبدو بوضوح أنهم سيعبرونه." },
    correct: { nl: "Op tijd remmen, voor het zebrapad stoppen en wachten tot de voetganger voorbij is.", ar: "الفرملة في الوقت المناسب والتوقف قبل الممر والانتظار حتى يعبر الشخص." },
    explain: { nl: "De voetganger mag erop rekenen dat jij stopt, ook als die nog op de stoep staat en duidelijk wil oversteken.", ar: "يحق للماشي أن يتوقع توقفك، حتى لو كان ما زال على الرصيف ويريد العبور بوضوح." },
    from: ["zebraLine", -34], to: ["zebra", 7],
    actors: [{ id: "a", kind: "walker", path: "zebraWalk", speed: 1.3, when: ["zebra", -30], meet: ["zebra", -.6] }],
    checks: [{ do: "giveWay", to: ["a"], at: "zebra", gap: 3.4 }]
  },
  {
    id: "haaientanden", type: "shark-teeth", location: { nl: "Roermondsplein – Weerdjesstraat", ar: "Roermondsplein – Weerdjesstraat" }, real: false,
    name: { nl: "Haaientanden", ar: "أسنان القرش" },
    rule: { code: "RVV 1990, art. 80 en bord B6", nl: "Haaientanden: verleen voorrang aan de bestuurders op de kruisende weg.", ar: "أسنان القرش: أعطِ الأولوية للسائقين على الطريق المتقاطع." },
    correct: { nl: "Afremmen, links kijken en pas invoegen als de Weerdjesstraat vrij is.", ar: "خفّف السرعة، انظر إلى اليسار، ولا تدخل إلا عندما يكون Weerdjesstraat خالياً." },
    explain: { nl: "Het verkeerslicht knippert geel: het regelt nu niets. Dan gelden de borden en de haaientanden.", ar: "الإشارة تومض باللون الأصفر، أي أنها لا تنظّم المرور الآن. عندها تسري اللوحات وأسنان القرش." },
    from: ["teeth", -26], to: ["merge", 7],
    actors: [
      { id: "a", kind: "car", path: "mainTraffic", speed: 10.5, when: ["teeth", -24], meet: ["merge", -.4] },
      { id: "b", kind: "car", path: "mainTraffic", speed: 10.5, when: ["teeth", -24], meet: ["merge", 1.5] }
    ],
    lights: [{ light: "square", set: "blink", at: ["teeth", -60] }],
    checks: [{ do: "giveWay", to: ["a", "b"], at: "merge", gap: 2.8 }, { do: "signal", side: "right", at: "teeth", minor: true }]
  },
  {
    id: "rechtsaf-fietser", type: "turning-right", location: { nl: "Weerdjesstraat – Vossenstraat", ar: "Weerdjesstraat – Vossenstraat" }, real: true,
    name: { nl: "Rechtsaf slaan", ar: "الانعطاف إلى اليمين" },
    rule: { code: "RVV 1990, art. 18 lid 1", nl: "Wie afslaat, laat het verkeer dat rechtdoor gaat op dezelfde weg voorgaan.", ar: "من ينعطف يعطي الأولوية لمن يسير إلى الأمام على الطريق نفسه." },
    correct: { nl: "Richting aangeven, in de spiegel en over je schouder kijken, en de fietser eerst laten gaan.", ar: "شغّل الغمّاز، انظر في المرآة ومن فوق كتفك، ودع راكب الدراجة يمر أولاً." },
    explain: { nl: "De fietser naast je gaat rechtdoor. Ook met groen licht moet jij wachten.", ar: "راكب الدراجة بجانبك يسير إلى الأمام. عليك الانتظار حتى لو كانت الإشارة خضراء." },
    from: ["mainLine", -46], to: ["cycleCross", 9],
    actors: [{ id: "a", kind: "cyclist", path: "cycleSouth", speed: 4.8, when: ["mainLine", -44], meet: ["cycleCross", .2] }],
    lights: [{ light: "main", set: "green", at: ["mainLine", -80] }],
    checks: [{ do: "giveWay", to: ["a"], at: "cycleCross", gap: 2.6 }, { do: "signal", side: "right", at: "mainLine", minor: true }, { do: "light", light: "main", line: "mainLine" }]
  },
  {
    id: "afslaan-voetganger", type: "turning-pedestrian", location: { nl: "Roermondsplein – Weerdjesstraat", ar: "Roermondsplein – Weerdjesstraat" }, real: true,
    name: { nl: "Afslaan bij een oversteekplaats", ar: "الانعطاف عند مكان عبور" },
    rule: { code: "RVV 1990, art. 18 lid 1", nl: "Sla je af, dan laat je ook voetgangers voorgaan die rechtdoor gaan op dezelfde weg.", ar: "عندما تنعطف تعطي الأولوية أيضاً للمشاة الذين يسيرون إلى الأمام على الطريق نفسه." },
    correct: { nl: "Langzaam de bocht in, stoppen voor de voetganger en daarna doorrijden.", ar: "ادخل المنعطف ببطء، توقف للماشي، ثم أكمل." },
    explain: { nl: "De voetganger loopt rechtdoor en heeft ook groen. Jij slaat af, dus jij wacht.", ar: "الماشي يسير إلى الأمام وإشارته خضراء أيضاً. أنت من ينعطف، فأنت من ينتظر." },
    from: ["walkLine", -26], to: ["walkCross", 8],
    actors: [{ id: "a", kind: "walker", path: "walkAlong", speed: 1.35, when: ["walkLine", -26], meet: ["walkCross", .2] }],
    lights: [{ light: "square", set: "green", at: ["walkLine", -70] }],
    checks: [{ do: "giveWay", to: ["a"], at: "walkCross", gap: 2.4 }, { do: "signal", side: "right", at: "walkLine", minor: true }, { do: "light", light: "square", line: "walkLine" }]
  },
  {
    id: "verkeerslicht", type: "traffic-light", location: { nl: "Weerdjesstraat – Vossenstraat", ar: "Weerdjesstraat – Vossenstraat" }, real: true,
    name: { nl: "Verkeerslicht", ar: "إشارة المرور" },
    rule: { code: "RVV 1990, art. 68", nl: "Geel: stop. Alleen als je niet meer veilig kunt stoppen, mag je doorrijden. Rood: stop.", ar: "الأصفر: توقف، ولا تكمل إلا إذا لم يعد التوقف الآمن ممكناً. الأحمر: توقف." },
    correct: { nl: "Op tijd remmen, koppeling in, en voor de stopstreep stilstaan tot het groen is.", ar: "افرمل في الوقت المناسب، اضغط القابض، وتوقف قبل خط التوقف حتى تصبح الإشارة خضراء." },
    explain: { nl: "Het licht wordt geel als je nog ver genoeg weg bent om rustig te stoppen.", ar: "تصبح الإشارة صفراء وأنت ما زلت بعيداً بما يكفي للتوقف بهدوء." },
    from: ["mainLine2", -64], to: ["mainLine2", .5], actors: [],
    lights: [{ light: "main", set: "green", at: ["mainLine2", -110] }, { light: "main", set: "yellow", at: ["mainLine2", -56] }, { light: "main", set: "red", after: 3 }, { light: "main", set: "green", stopped: 4 }],
    checks: [{ do: "light", light: "main", line: "mainLine2" }]
  },
  {
    id: "linksaf-tegemoet", type: "turning-left", location: { nl: "Weerdjesstraat – Vossenstraat", ar: "Weerdjesstraat – Vossenstraat" }, real: true,
    name: { nl: "Linksaf slaan", ar: "الانعطاف إلى اليسار" },
    rule: { code: "RVV 1990, art. 18 lid 1", nl: "Sla je linksaf, dan laat je tegemoetkomend verkeer dat rechtdoor gaat voorgaan.", ar: "عندما تنعطف إلى اليسار تعطي الأولوية لمن يأتي من الجهة المقابلة ويسير إلى الأمام." },
    correct: { nl: "Richting aangeven, het kruispunt op, wachten op de fietser die tegemoetkomt en dan linksaf.", ar: "شغّل الغمّاز، ادخل التقاطع، انتظر راكب الدراجة القادم من الجهة المقابلة، ثم انعطف." },
    explain: { nl: "Auto's komen hier niet tegemoet, maar het fietspad links loopt gewoon door.", ar: "لا تأتي سيارات من الجهة المقابلة هنا، لكن طريق الدراجات على اليسار يستمر." },
    from: ["mainLine2", .6], to: ["onComing", 9],
    actors: [
      { id: "a", kind: "cyclist", path: "cycleNorth", speed: 4.8, when: ["mainLine2", 1], meet: ["onComing", .6] },
      { id: "b", kind: "cyclist", path: "cycleNorth", speed: 4.8, when: ["mainLine2", 1], meet: ["onComing", 1.8] }
    ],
    checks: [{ do: "giveWay", to: ["a", "b"], at: "onComing", gap: 2.6 }, { do: "signal", side: "left", at: "midJunction", minor: true }]
  },
  {
    id: "auto-van-rechts", type: "equal-junction", location: { nl: "Vossenstraat – Langstraat", ar: "Vossenstraat – Langstraat" }, real: true,
    name: { nl: "Gelijkwaardig kruispunt", ar: "تقاطع متساوي الأولوية" },
    rule: { code: "RVV 1990, art. 15 lid 1", nl: "Op een gelijkwaardig kruispunt gaan bestuurders van rechts voor.", ar: "في التقاطع المتساوي الأولوية يمر السائق القادم من اليمين أولاً." },
    correct: { nl: "Gas los, naar rechts kijken, stoppen voor de auto en daarna verder rijden.", ar: "ارفع قدمك عن الوقود، انظر إلى اليمين، توقف للسيارة، ثم أكمل." },
    explain: { nl: "Er staan geen borden of haaientanden. Dan geldt altijd: rechts gaat voor, ook als jij rechtdoor gaat.", ar: "لا توجد لوحات ولا أسنان قرش. القاعدة إذن دائماً: اليمين أولاً، حتى لو كنت تسير إلى الأمام." },
    from: ["langstraat", -20], to: ["langCross", 9],
    actors: [{ id: "a", kind: "car", path: "langstraatCar", speed: 5.6, when: ["langstraat", -18], meet: ["langCross", .1] }],
    checks: [{ do: "giveWay", to: ["a"], at: "langCross", gap: 2.6 }]
  }
];
