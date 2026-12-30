// places.js: where you can drive. Each place has its streets, its situations and its surroundings (env/index.js).
// real: false means that the streets were made up for practice. best: the name of the score that is kept on this device.
export const PLACES = {
  arnhem: { environment: "arnhem-static", real: true, best: "best", load: async () => ({ roads: await import("./roads.js"), situations: (await import("./situations.js")).SITUATIONS }) },
  wijk: { environment: "oefenwijk", real: false, best: "bestWijk", load: async () => ({ roads: await import("./wijk-roads.js"), situations: (await import("./wijk-situations.js")).SITUATIONS }) },
  les: { environment: "oefenwijk", real: false, lesson: true, best: "bestLes", load: async () => ({ roads: await import("./les-roads.js"), situations: [], ...await import("../engine/lesson.js"), ...await import("./les-text.js") }) }
};
