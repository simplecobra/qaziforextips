/* Qazi Forex Tips service worker (whole site, scope "/").
   - push: QFT Academy results/streaks, live-chart price / indicator alerts and QFT Notifications (notices, new videos)
   - offline: if a page cannot load (no internet), show /offline.html instead of the browser error
   Pages are always loaded fresh from the network, so site updates show at once. Only the two heavy chart files are kept, checked by hash (see BIG below). */
var CACHE = "qft-shell-v15", LAST = "qft-last-v1"; /* LAST = last good copy of the app tabs and their data, for offline use */
var SHELL = ["/offline.html", "/logo.png", "/img/pwa-192.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("qft-shell-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
/* App tabs (Home, News, Learn, Portal) and the data they show: always try the network first (updates show at once),
   keep the last good copy, and use it when there is no internet, so the app opens with the last prices / news instead of an error page. */
var KEEP = /^\/(qft-app(-news|-learn|-portal|-markets|-alerts|-setups)?\.html|qft-app\.(css|js)|app-shell\.js|data\/(rates|calendar|forex-basics|calendar-lessons-(en|ur))\.json|logo-128\.webp)$/;
/* The two heavy chart files: kept on the device, so they are not downloaded again after every automatic site update.
   Safe by design: the page's address carries the file's SHA-256 (?h=, written by .github/scripts/stamp-chart.py) and a copy is kept
   only when its content really matches. New version = new hash = new address, so it loads at once. Any problem = normal download.
   To switch this off: set BIG_ON to false. */
var BIG_ON = true, BIGC = "qft-big-v1", BIG = /^\/(qft-live-chart\.min|lightweight-charts-[0-9.]+)\.js$/;
function big(e, u) {
  if (!BIG_ON) { e.waitUntil(caches.delete(BIGC).catch(function () {})); return fetch(e.request); }
  return caches.open(BIGC).then(function (c) { return c.match(e.request.url); }).catch(function () {}).then(function (m) {
    if (m) return m;
    return fetch(e.request).then(function (r) {
      if (r && r.status === 200 && r.type === "basic") { var k = r.clone(); e.waitUntil(keepBig(k, u, e.request.url).catch(function () {})); }
      return r;
    });
  });
}
function keepBig(r, u, url) {
  return r.arrayBuffer().then(function (b) { return crypto.subtle.digest("SHA-256", b).then(function (d) {
    var h = Array.prototype.map.call(new Uint8Array(d), function (x) { return ("0" + x.toString(16)).slice(-2); }).join("").slice(0, 16);
    if (h !== u.searchParams.get("h")) return; /* not the file this page asked for: never keep it */
    return caches.open(BIGC).then(function (c) {
      return c.put(url, new Response(b, { headers: { "content-type": "application/javascript; charset=utf-8" } })).then(function () { return c.keys(); }).then(function (ks) {
        return Promise.all(ks.filter(function (q) { return new URL(q.url).pathname === u.pathname && q.url !== url; }).map(function (q) { return c.delete(q); })); });
    });
  }); });
}
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method === "GET" && u.origin === self.location.origin && KEEP.test(u.pathname)) {
    var key = u.origin + u.pathname;
    e.respondWith(fetch(e.request.mode === "navigate" ? new Request(e.request, { cache: "no-cache" }) : e.request).then(function (r) {
      if (r && r.ok) { var c = r.clone(); caches.open(LAST).then(function (ca) { ca.put(key, c); }); }
      return r;
    }).catch(function () { return caches.open(LAST).then(function (ca) { return ca.match(key); }).then(function (m) { return m || (e.request.mode === "navigate" ? caches.match("/offline.html") : Response.error()); }); }));
    return;
  }
  if (e.request.method === "GET" && u.origin === self.location.origin && BIG.test(u.pathname) && /^[0-9a-f]{16}$/.test(u.searchParams.get("h") || "")) { e.respondWith(big(e, u)); return; }
  if (e.request.mode !== "navigate") return;
  e.respondWith(fetch(e.request.mode === "navigate" ? new Request(e.request, { cache: "no-cache" }) : e.request).catch(function () { return caches.match("/offline.html"); }));
});
self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: "Qazi Forex Tips", body: e.data ? e.data.text() : "" }; }
  var notice = /^qft-n/.test(d.tag || "");
  var opt = { body: d.body || "", icon: "/img/pwa-192.png", badge: "/img/qft-badge-96.png", tag: d.tag || "qa", renotify: true, requireInteraction: !notice, vibrate: [200, 100, 200],
    data: { url: d.url || (notice ? "/" : "/academy-dashboard.html") } };
  if (d.image && /^https:\/\//.test(d.image)) opt.image = d.image;
  e.waitUntil(self.registration.showNotification(d.title || "Qazi Forex Tips", opt).then(function () {
    if (!notice) return; /* bell count: tell open pages to refresh their notice list */
    return self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (l) { l.forEach(function (c) { c.postMessage({ qftn: 1 }); }); });
  }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = (e.notification.data && e.notification.data.url) || "/academy-dashboard.html";
  if (/^https?:\/\//.test(url) && url.indexOf(self.location.origin) !== 0) return e.waitUntil(self.clients.openWindow(url)); /* e.g. a YouTube video */
  var page = url.split("?")[0];
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if (list[i].url.indexOf(page) > -1 && "focus" in list[i]) { list[i].navigate(url); return list[i].focus(); } }
    return self.clients.openWindow(url);
  }));
});
