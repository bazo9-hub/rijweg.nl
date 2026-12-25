// icons.js
// The icons of this site, drawn on a 24 x 24 grid. The first path takes the colour of the text,
// the second one (the detail) is orange. Use icon("name") in a script or <span data-icon="name"> in the page.
const ICONS_SITE = {
  home: ["M3.5 11 12 4l8.5 7M6 9.5V20h12V9.5", "M12 20v-5.5"],
  lessons: ["M12 6.5C9.5 4.8 6.5 4.5 3 5v13.5c3.5-.5 6.5-.2 9 1.5 2.5-1.7 5.5-2 9-1.5V5c-3.5-.5-6.5-.2-9 1.5z", "M12 9.5v1.5M12 14v1.5"],
  exams: ["M6 3h8.5L19 7.5V21H6zM9.5 17.5h6", "M9.5 11.5l2 2 4-4"],
  game: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3.5 10.5c5-2 12-2 17 0M12 15.5V21", "M12 11.7a1.3 1.3 0 1 0 0 2.6 1.3 1.3 0 0 0 0-2.6z"],
  important: ["M12 3.5 21.5 20h-19z", "M10.2 11.3a1.9 1.9 0 1 1 2.5 1.8c-.5.2-.7.5-.7 1.1M12 17v.1"],
  words: ["M3 4h11v8H8.5l-3 3v-3H3z", "M17.5 9H21v8h-2v3l-3-3h-6"],
  contact: ["M3 6h18v12H3z", "M3.5 6.5 12 13l8.5-6.5"],
  sun: ["M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4", "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"],
  moon: ["M19.5 14.5A8 8 0 1 1 9.5 4.5a6.5 6.5 0 0 0 10 10z", "M17.5 5v3M16 6.5h3"],
  sunset: ["M3 17h18M7.5 20.5h9M12 8V5M5.5 11 4 9.5M18.5 11 20 9.5", "M7.5 17a4.5 4.5 0 0 1 9 0"],
  city: ["M4 21V9h6M10 21V4h6v17M16 12h4v9M2.5 21h19", "M13 8v.1M13 12v.1M13 16v.1M7 13v.1M7 17v.1"],
  rain: ["M7 15a4 4 0 0 1 0-8 5.5 5.5 0 0 1 10.5 1.5A3.3 3.3 0 0 1 17 15z", "M8 18l-1 2.5M12.5 18l-1 2.5M17 18l-1 2.5"],
  lock: ["M5.5 11h13v9.5h-13zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11", "M12 14.8v2"],
  cup: ["M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H4c0 3 1 4.5 3.5 5M17 5.5h3c0 3-1 4.5-3.5 5M12 14v3.5", "M8.5 20.5h7"],
  flame: ["M12 3c1 4 5.5 5.5 5.5 11a5.5 5.5 0 0 1-11 0c0-2.5 1.5-4 2.5-5 .3 1.5 1 2 1.5 2C11 8.5 10.5 6 12 3z", "M12 15.5V17"],
  bulb: ["M9 17.5c0-2-3-3.5-3-7.5a6 6 0 0 1 12 0c0 4-3 5.5-3 7.5z", "M10 21h4"],
  check: ["M5.5 12.5l4.2 4.2L18.5 8", ""],
  search: ["M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.3 15.3 20.5 20.5", "M7.6 10.5a2.9 2.9 0 0 1 2.9-2.9"],
  sound: ["M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z", "M15 9a4.2 4.2 0 0 1 0 6M17.8 6.5a8 8 0 0 1 0 11"],
  calendar: ["M4 6.5h16V20H4zM4 10.5h16M8 4v4M16 4v4", "M9 15.2l2.2 2.2 4-4.2"],
  cards: ["M8.5 6.5h10a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 7 19V8a1.5 1.5 0 0 1 1.5-1.5zM4 16V5a1.5 1.5 0 0 1 1.5-1.5H15", "M10.8 13.6l2 2 3.6-4"],
  sign: ["M12 2.5 21.5 12 12 21.5 2.5 12z", "M12 7.5v5.5M12 16.2v.1"],
  good: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12.3l2.8 2.8L16 9.5", ""],
  bad: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9 9l6 6M15 9l-6 6", ""],
  menu: ["M4 7h16M4 12h16M4 17h16", ""],
  mistakes: ["M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9M19.5 4v5h-5", "M9 12l2.2 2.2 4-4.4"],
  account: ["M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM4 20.5c.6-4 3.8-6 8-6s7.4 2 8 6", "M9.5 18.5h5"],
  close: ["M6 6l12 12M18 6 6 18", ""],
  arrow: ["M5 12h14M13 6l6 6-6 6", ""],
  play: ["M8 5.5v13l10.5-6.5z", ""]
};

const icon = name => `<svg class="icon icon-${name}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="${ICONS_SITE[name][0]}"/><path class="detail" d="${ICONS_SITE[name][1]}"/></svg>`;

document.querySelectorAll("[data-icon]").forEach(el => el.innerHTML = icon(el.dataset.icon));
