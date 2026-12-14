/* QFT app shell: makes the whole site one installable app "Qazi Forex Tips".
   - adds the app manifest + theme colour to every page that loads it (wa-menu.js loads it site-wide)
   - registers /sw.js (push alerts + offline page)
   - Android/desktop Chrome: keeps the install prompt and shows a small "Install app" bar on phones (dismiss = hidden 14 days)
   - inside the installed app: shows a bottom tab bar (Home, Chart, News, Learn, Portal) like a native app
   Test the app look in a normal browser with ?app=1 */
(function () {
  if (window.__qftShell || window.top !== window.self) return;
  window.__qftShell = 1;
  var d = document, H = d.head, path = location.pathname.replace(/^\/+/, "") || "index.html";
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  function meta(n, c) { if (!d.querySelector('meta[name="' + n + '"]')) { var m = d.createElement("meta"); m.name = n; m.content = c; H.appendChild(m); } }

  /* one app for the whole site */
  var man = d.querySelector('link[rel="manifest"]');
  if (!man) { man = d.createElement("link"); man.rel = "manifest"; H.appendChild(man); }
  if (man.getAttribute("href") !== "/app.webmanifest") man.setAttribute("href", "/app.webmanifest");
  meta("theme-color", "#7a1426"); meta("mobile-web-app-capable", "yes"); meta("apple-mobile-web-app-capable", "yes");
  meta("apple-mobile-web-app-title", "Qazi Forex Tips"); meta("apple-mobile-web-app-status-bar-style", "black-translucent");
  if (!d.querySelector('link[rel="apple-touch-icon"]')) { var ai = d.createElement("link"); ai.rel = "apple-touch-icon"; ai.href = "/apple-touch-icon.png"; H.appendChild(ai); }

  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(function () {});

  var q = new URLSearchParams(location.search);
  if (q.get("src") === "pwa" || q.get("app") === "1") { try { sessionStorage.setItem("qft-app", "1"); } catch (e) {} }
  var inApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  try { inApp = inApp || sessionStorage.getItem("qft-app") === "1"; } catch (e) {}
  var phone = matchMedia("(max-width: 900px)").matches;
  var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

  var css = d.createElement("style");
  css.textContent =
    "#qftTab{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;background:rgba(255,255,255,.97);border-top:1px solid #e6e1da;padding:6px 4px calc(6px + env(safe-area-inset-bottom));backdrop-filter:blur(8px);font:600 11px/1.2 Inter,system-ui,sans-serif}" +
    "#qftTab a{flex:1;text-align:center;color:#6b6b73;text-decoration:none;padding:4px 0}" +
    "#qftTab svg{width:24px;height:24px;display:block;margin:0 auto 3px}" +
    "#qftTab a.on{color:#7a1426}#qftTab a.on svg{stroke-width:2.2}" +
    "html[data-theme=dark] #qftTab,.dark #qftTab{background:rgba(20,22,27,.97);border-color:#2a2e36}html[data-theme=dark] #qftTab a.on{color:#f3d27a}" +
    "@media (prefers-color-scheme:dark){html:not([data-theme=light]) #qftTab{background:rgba(20,22,27,.97);border-color:#2a2e36}}" +
    "body.qft-in-app{padding-bottom:calc(64px + env(safe-area-inset-bottom))!important}" +
    "body.qft-in-app #waFloat{bottom:calc(76px + env(safe-area-inset-bottom))!important}" +
    "@media (max-width:760px){body.qft-in-app .qlc-top{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:4px!important;padding:5px 6px!important}body.qft-in-app .qlc-top::-webkit-scrollbar{display:none}body.qft-in-app .qlc-pick{flex:none!important}body.qft-in-app .qlc-symb{width:auto!important}body.qft-in-app #qlc .qlc-chart{min-height:calc(100dvh - 250px)!important}}" +
    "#qftInst{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:10px;background:#7a1426;color:#fff;border-radius:14px;padding:10px 12px;box-shadow:0 10px 30px rgba(0,0,0,.25);font:13px/1.35 Inter,system-ui,sans-serif}" +
    "#qftInst img{width:36px;height:36px;border-radius:50%;box-shadow:0 0 0 2px #f3d27a}#qftInst p{flex:1;margin:0}#qftInst b{display:block;font-size:14px}" +
    "#qftInst button{border:0;border-radius:9px;font:800 13px Inter,system-ui,sans-serif;cursor:pointer}" +
    "#qftInst .go{background:#f3d27a;color:#2a1a02;padding:8px 12px}#qftInst .x{background:transparent;color:#fff;opacity:.75;font-size:18px;padding:4px 6px}";
  H.appendChild(css);

  var I = {
    home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    chart: '<path d="M4 19V5M4 19h16"/><path d="M8 15v-4M12 15V8M16 15v-6"/>',
    news: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 9h16M8 3v4M16 3v4"/>',
    learn: '<path d="M4 5h7v14H4zM13 5h7v14h-7z"/>',
    portal: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'
  };
  var TABS = [["qft-app.html", "Home", "home"], ["chart.html", "Chart", "chart"], ["forex-calendar.html", "News", "news"], ["forex-basics-course.html", "Learn", "learn"], ["academy.html", "Portal", "portal"]];
  var GROUP = { chart: /chart|live-chart/, news: /calendar|news/, learn: /course|lesson|guide|smc-|qa-|group-qa/, portal: /^academy/ };

  function tabBar() {
    if (d.getElementById("qftTab")) return;
    var nav = d.createElement("nav"); nav.id = "qftTab"; nav.setAttribute("aria-label", "App menu");
    var active = path === "qft-app.html" || path === "index.html" ? "home" : "";
    if (!active) for (var g in GROUP) if (GROUP[g].test(path)) { active = g; break; }
    nav.innerHTML = TABS.map(function (t) {
      return '<a href="/' + t[0] + '"' + (t[2] === active ? ' class="on" aria-current="page"' : "") + '><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + I[t[2]] + "</svg>" + t[1] + "</a>";
    }).join("");
    d.body.appendChild(nav); d.body.classList.add("qft-in-app");
  }

  var SHOW_BAR = false; /* install bar on other pages: off for now (Qazi, 14 Dec 2026); qft-app.html keeps its own Install button */
  function installBar(onGo) {
    if (!SHOW_BAR) return;
    if (inApp || !phone || path === "qft-app.html" || d.getElementById("qftInst")) return;
    var until = +(ls.get("qft-inst-hide") || 0); if (until > Date.now()) return;
    var b = d.createElement("div"); b.id = "qftInst"; b.setAttribute("role", "dialog");
    b.innerHTML = '<img src="/img/pwa-192.png" alt=""><p><b>Qazi Forex Tips app</b>Live chart, gold rate and alerts, one tap from your home screen.</p><button class="go" type="button">Install</button><button class="x" type="button" aria-label="Close">&times;</button>';
    b.querySelector(".go").onclick = onGo;
    b.querySelector(".x").onclick = function () { ls.set("qft-inst-hide", String(Date.now() + 14 * 864e5)); b.remove(); };
    d.body.appendChild(b);
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); window.__qftInstall = e;
    window.dispatchEvent(new Event("qft-installable"));
    setTimeout(function () {
      installBar(function () {
        var p = window.__qftInstall; if (!p) return;
        p.prompt(); p.userChoice.then(function () { var b = d.getElementById("qftInst"); if (b) b.remove(); window.__qftInstall = null; });
      });
    }, 8000);
  });
  window.addEventListener("appinstalled", function () { var b = d.getElementById("qftInst"); if (b) b.remove(); ls.set("qft-installed", "1"); });

  function ready() {
    if (inApp) tabBar();
    else if (ios && path !== "qft-app.html" && !ls.get("qft-installed")) setTimeout(function () { installBar(function () { location.href = "/qft-app.html"; }); }, 8000);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ready); else ready();
})();
