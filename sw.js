// sw.js
// Makes the site work without internet. There is no version number to change by hand: the version is the time of the last
// deploy, which GitHub Pages sends with every file (Last-Modified).
//  - Online the network always goes first, so everybody gets the newest files at once.
//  - After loading, the page (pwa.js) sends its list of files. They are saved in a cache of that version: "rijweg-<time>".
//    Only when that cache is complete the caches of older versions are removed.
//  - Offline, or when the network does not answer, the files come from the last complete cache.
// Only GET requests for files of this site are handled. Firebase and the leaderboard are on other addresses: never touched.
// Paths are relative to the folder of this file, so it works in a sub-folder and on an own domain.

const SCOPE = self.registration.scope;
const PREFIX = "rijweg-";                 // other sites on the same domain have their own caches: leave those alone
const READY = SCOPE + "__complete";       // only in a cache that has every file
const WAIT = 4000;                        // milliseconds before a saved file is used instead of a slow network

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

const timeOf = response => Date.parse(response.headers.get("Last-Modified")) || 0;
const siteCaches = async () => (await caches.keys()).filter(name => /^rijweg-\d+$/.test(name)).sort((a, b) => b.slice(PREFIX.length) - a.slice(PREFIX.length));

async function savedFile(url) {
  for (const name of await siteCaches()) {
    const cache = await caches.open(name);
    if (await cache.match(READY)) return cache.match(url);
  }
}

/* ---------- Answering requests ---------- */

const savedPages = new Set(); // pages that came from the cache: their files do not wait for the network either

self.addEventListener("fetch", e => {
  const { request } = e, url = new URL(request.url), page = request.mode === "navigate";
  if (request.method !== "GET" || !url.href.startsWith(SCOPE) || request.headers.has("range")) return;
  const path = (url.origin + url.pathname).slice(SCOPE.length);
  if (path === "sw.js" || page && path !== "" && path !== "index.html") return;
  e.respondWith(answer(e, page ? SCOPE : SCOPE + path, page));
});

// The browser may use a file from its memory for ten minutes (Cache-Control of GitHub Pages) without asking here.
// Right after a deploy that would mix old and new files, so it has to ask every time.
function askAgain(response) {
  if (response.type === "opaqueredirect" || response.redirected) return response;
  const headers = new Headers(response.headers);
  headers.set("Cache-Control", "no-cache");
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}
const answer = async (...args) => askAgain(await findAnswer(...args));

async function findAnswer(e, url, page) {
  // "manual": when the site moves to an own domain, the browser itself follows the redirect to it.
  const load = () => fetch(e.request.url, { cache: "no-cache", redirect: page ? "manual" : "follow" });
  const saved = await savedFile(url).catch(() => null);
  if (!saved) return load();
  if (!page && savedPages.has(e.clientId)) return saved;
  const network = load().then(r => r.status < 500 ? r : null, () => null);
  const response = await Promise.race([network, new Promise(done => setTimeout(done, WAIT, null))]);
  if (response) return response;
  if (page) savedPages.add(e.resultingClientId);
  return saved;
}

/* ---------- Saving the site ---------- */

const liveVersion = async () => timeOf(await fetch(SCOPE, { method: "HEAD", cache: "no-store" }));
let saving = Promise.resolve();

self.addEventListener("message", e => {
  if (e.data?.type !== "save" || !Array.isArray(e.data.files)) return;
  saving = saving.then(() => saveSite(e.data.version, e.data.files)).catch(() => {}); // the next visit tries again
  e.waitUntil(saving);
});

async function saveSite(pageVersion, files) {
  const version = await liveVersion();
  // The page is from before the last deploy: its list can be old. The version of a page is in local time, so in the hour
  // when summer time ends it can be exactly one hour off.
  if (!version || (version - pageVersion) % 36e5) return;
  const cache = await caches.open(PREFIX + version);
  const todo = [];
  for (const file of ["./", ...files]) {
    const url = new URL(file, SCOPE).href, old = url.startsWith(SCOPE) && await cache.match(url);
    // The files of one deploy differ a few seconds. A file that is clearly older may be from the deploy before: ask again.
    if (url.startsWith(SCOPE) && (!old || Math.abs(timeOf(old) - version) > 6e4)) todo.push(url);
  }
  const work = async () => {
    for (let url; url = todo.pop();) {
      const response = await fetch(url, { cache: "no-cache" });
      if (!response.ok || response.redirected) throw new Error(url);
      await cache.put(url, response);
    }
  };
  await Promise.all([work(), work(), work(), work(), work(), work()]);
  if (await liveVersion() !== version) return; // a new deploy in the meantime
  await cache.put(READY, new Response("ok"));
  for (const name of await siteCaches()) if (name !== PREFIX + version) await caches.delete(name);
}
