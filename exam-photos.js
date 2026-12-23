// exam-photos.js
// Photos that show the situation of a question. A photo must never give away the answer.
// Photos from Pexels are free to use under the Pexels licence (https://www.pexels.com/license/).
// Photos with a licence at the end come from Wikimedia Commons; their author and licence must stay visible. They are made smaller.
// Each entry: [Pexels photo number or Commons page number, photographer, Arabic alt text, Dutch alt text, Commons licence].
// File: images/photos/<name>.jpg
const PHOTOS = {
  ambulance: [71587565, "Ties Salden", "سيارة إسعاف", "Ambulance", "CC0"],
  autumn: [29052827, "Luke Miller", "طريق مبلل في الخريف", "Natte weg in de herfst"],
  bikelane: [33891993, "Mario Johnson", "مسار دراجات بجانب الطريق", "Fietsstrook langs de weg"],
  bus: [37626437, "Alfenaar", "حافلة في محطة الحافلات", "Bus op een busstation", "CC BY-SA 2.0"],
  cane: [4971098, "Gustavo Fring", "شخص يحمل عصا بيضاء", "Iemand met een witte stok"],
  country: [57148785, "Jan dijkstra", "طريق خارج المدينة", "Weg buiten de stad", "CC BY-SA 4.0"],
  crossing: [18800455, "Matheus Bertelli", "تقاطع مزدحم في المدينة", "Druk kruispunt in de stad"],
  cyclist: [16202344, "Jakub Pabis", "راكبة دراجة في شارع", "Fietser in een straat"],
  door: [14541142, "Alan Quirván", "يد على باب سيارة", "Hand aan een autoportier"],
  elderly: [19890785, "Rollz International", "امرأة مسنة مع مشاية", "Oudere vrouw met een rollator"],
  firetruck: [88146013, "Guillaume Vachey", "سيارة إطفاء", "Brandweerwagen", "CC0"],
  fog: [15576547, "Denitsa Kireva", "طريق فيه ضباب", "Weg in de mist"],
  forest: [18342470, "Arthur Graham", "طريق في الغابة", "Weg door het bos"],
  headlights: [11914217, "Ricardo Martínez González", "أضواء سيارة قادمة في الليل", "Koplampen van een tegenligger in het donker"],
  jam: [1445653, "Aayush Srivastava", "سيارات متقاربة في الزحام", "Auto's dicht op elkaar in druk verkeer"],
  light: [51838543, "Hänsel und Gretel", "إشارة ضوئية حمراء", "Rood verkeerslicht", "CC BY-SA 3.0"],
  mirror: [19157331, "Parveen Singh", "مرآة جانبية لسيارة", "Buitenspiegel van een auto"],
  motorcycle: [4993451, "Vlad Fonsark", "دراجة نارية بين السيارات", "Motor tussen auto's"],
  motorway: [221284, "Pixabay", "طريق سريع", "Snelweg"],
  motorway2: [20296571, "Aleksander Dumała", "طريق سريع من الأعلى", "Snelweg van bovenaf"],
  motorway3: [31390896, "Muhammed Hanefi", "سيارات على الطريق السريع", "Auto's op de snelweg"],
  navigation: [9182457, "Sami Aksu", "نظام ملاحة في السيارة", "Navigatie in de auto"],
  night: [17716287, "Erik Mclean", "سيارة على الطريق في الليل", "Auto op de weg in het donker"],
  oldtown: [2784384, "Daan Rink", "شارع في المدينة", "Straat in de stad"],
  parked: [5933956, "Victor de Dompablo", "شارع فيه سيارات متوقفة", "Straat met geparkeerde auto's"],
  parking: [17051849, "Tony Wu", "موقف سيارات", "Parkeerterrein"],
  phone: [1028742, "Acharaporn Kamornboonyarush", "هاتف في السيارة", "Telefoon in de auto"],
  rain: [3796234, "Lucas Pezeta", "مطر على الزجاج الأمامي", "Regen op de voorruit"],
  roundabout: [40818809, "Grasmat", "دوار", "Rotonde", "CC BY-SA 4.0"],
  snow: [6829926, "Ilya", "طريق في الثلج", "Weg in de sneeuw"],
  street: [5215031, "Gotta Be Worth It", "شارع سكني هادئ", "Rustige woonstraat"],
  sun: [9476491, "Milada Vigerova", "شمس منخفضة أثناء القيادة", "Laagstaande zon tijdens het rijden"],
  tractor: [771146, "Andrea Piacquadio", "جرار زراعي على الطريق", "Tractor op de weg"],
  tram: [38439868, "Martijn Stoof", "ترام في أمستردام", "Tram in Amsterdam"],
  truck: [90836493, "Rab Lawrence", "شاحنة على الطريق السريع", "Vrachtwagen op de snelweg", "CC BY 2.0"],
  tunnel: [40442683, "Tim Scheir", "نفق", "Tunnel", "CC BY-SA 4.0"],
  tyre: [16685597, "Erik Mclean", "إطار سيارة", "Autoband"],
  works: [41663715, "FaceMePLS", "أعمال على الطريق", "Wegwerkzaamheden", "CC BY 2.0"],
  zebra: [55812377, "G.Lanting", "ممر مشاة", "Zebrapad", "CC BY-SA 4.0"]
};

// Per exam: question number (as shown on the page) -> photo name.
// The numbers follow the order of the questions: update them when you add, move or replace a question.
const EXAM_PHOTOS = {
  voorrang: {
    1: "oldtown", 5: "cyclist", 6: "tram", 7: "roundabout", 8: "bikelane", 9: "light", 10: "ambulance",
    11: "parking", 12: "motorway2", 13: "crossing", 14: "crossing", 15: "bus", 16: "zebra", 17: "street",
    18: "bikelane", 21: "street", 25: "oldtown", 26: "crossing", 27: "country", 28: "crossing", 29: "firetruck",
    30: "bikelane", 31: "motorcycle", 32: "roundabout", 36: "crossing", 38: "crossing", 39: "headlights",
    41: "street", 42: "zebra", 43: "zebra", 45: "oldtown", 46: "motorcycle", 47: "works", 50: "country"
  },
  snelheid: {
    1: "oldtown", 2: "country", 4: "street", 6: "motorway3", 9: "rain", 10: "fog", 13: "night", 17: "street",
    19: "rain", 20: "snow", 21: "country", 23: "motorway3", 24: "truck", 25: "tunnel", 26: "zebra",
    27: "cyclist", 30: "motorway", 31: "country", 32: "motorway3", 34: "crossing", 36: "forest", 37: "fog",
    38: "rain", 39: "snow", 40: "night", 41: "motorway3", 42: "mirror", 43: "jam", 45: "country", 46: "tyre"
  },
  manoeuvres: {
    1: "parking", 2: "oldtown", 3: "motorway", 6: "forest", 7: "zebra", 9: "motorway", 10: "motorway3",
    11: "cyclist", 12: "motorway2", 13: "motorway2", 14: "motorway", 15: "jam", 16: "zebra", 17: "parked",
    18: "parked", 19: "door", 20: "parking", 22: "crossing", 23: "parking", 24: "motorway", 25: "motorway2",
    26: "motorway", 27: "motorway3", 30: "crossing", 31: "street", 32: "crossing", 33: "roundabout", 34: "country",
    36: "motorway2", 40: "parking", 41: "parking", 42: "jam", 43: "motorway2", 44: "motorway3", 45: "zebra",
    46: "mirror", 47: "street", 48: "oldtown", 50: "parked"
  },
  risico: {
    1: "oldtown", 2: "country", 4: "jam", 5: "parked", 6: "oldtown", 7: "bus", 8: "cyclist", 9: "bikelane",
    10: "elderly", 11: "cane", 13: "crossing", 14: "sun", 16: "headlights", 17: "headlights", 19: "snow",
    20: "autumn", 21: "truck", 23: "truck", 24: "phone", 26: "navigation", 27: "navigation", 28: "night",
    30: "motorway3", 33: "country", 34: "jam", 35: "jam", 36: "motorway", 37: "oldtown", 38: "crossing",
    40: "bikelane", 41: "motorcycle", 43: "forest", 44: "tractor", 45: "works", 46: "oldtown",
    47: "motorway3", 50: "jam"
  },
  lichten: {
    2: "crossing", 6: "oldtown", 14: "tram", 15: "ambulance", 17: "roundabout", 22: "roundabout",
    25: "zebra", 28: "roundabout", 29: "firetruck"
  }
};
