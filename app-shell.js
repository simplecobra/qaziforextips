/* QFT app shell (v2): makes the whole site one installable app "Qazi Forex Tips".
   - adds the app manifest + theme colour, registers /sw.js (push alerts + offline page)
   - keeps Chrome's install prompt (window.__qftInstall) for the Install buttons
   - INSIDE the installed app (or with ?app=1 for testing):
       * bottom tab bar on every page: Home, Markets, Chart, News, Learn, Portal (app screens qft-app*.html)
       * on normal website pages: the website header/footer are hidden and an app top bar is shown
         (back button, page title, light/dark button), so every screen looks like the app
   Install bar on other pages: SHOW_BAR (on since the app launch, Qazi 14 Dec 2026).
   Also loads /qft-notify.js (notification bell, inbox, banner) on every page. */
(function () {
  if (window.__qftShell >= 2 || window.top !== window.self) return;
  window.__qftShell = 2;
  var d = document, H = d.head, root = d.documentElement, path = location.pathname.replace(/^\/+/, "") || "index.html";
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  function meta(n, c) { if (!d.querySelector('meta[name="' + n + '"]')) { var m = d.createElement("meta"); m.name = n; m.content = c; H.appendChild(m); } }

  var man = d.querySelector('link[rel="manifest"]');
  if (!man) { man = d.createElement("link"); man.rel = "manifest"; H.appendChild(man); }
  if (man.getAttribute("href") !== "/app.webmanifest") man.setAttribute("href", "/app.webmanifest");
  meta("theme-color", "#7a1426"); meta("mobile-web-app-capable", "yes"); meta("apple-mobile-web-app-capable", "yes");
  meta("apple-mobile-web-app-title", "Qazi Forex Tips"); meta("apple-mobile-web-app-status-bar-style", "black-translucent");
  if (!d.querySelector('link[rel="apple-touch-icon"]')) { var ai = d.createElement("link"); ai.rel = "apple-touch-icon"; ai.href = "/apple-touch-icon.png"; H.appendChild(ai); }
  if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(function () {});

  var q = new URLSearchParams(location.search);
  function ls0(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  if (q.get("src") === "pwa" || q.get("app") === "1") { try { sessionStorage.setItem("qft-app", "1"); } catch (e) {} }
  var inApp = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (inApp || q.get("src") === "pwa") ls0("qft-installed", "1");
  try { inApp = inApp || sessionStorage.getItem("qft-app") === "1"; } catch (e) {}
  var isAppScreen = /^qft-app/.test(path);
  if (inApp) nativeFeel();
  var phone = matchMedia("(max-width: 900px)").matches, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);

  /* remember the last lesson / guide for "Continue learning" */
  if (/^(lesson-|smc-|guide-|course-|qa-)/.test(path)) {
    var h1 = d.querySelector("h1"); var t = (h1 && h1.textContent || d.title).replace(/\s+/g, " ").trim().slice(0, 90);
    ls.set("qft-last-learn", JSON.stringify({ u: "/" + path, t: t }));
  }

  var css = d.createElement("style");
  css.textContent =
    "#qftTab{position:fixed;left:0;right:0;bottom:0;z-index:2147483000;display:flex;background:rgba(255,255,255,.94);border-top:1px solid rgba(0,0,0,.07);padding:7px 6px calc(7px + env(safe-area-inset-bottom));backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);font:600 11px/1.15 'Source S','Source Sans 3',system-ui,sans-serif;box-shadow:0 -6px 24px rgba(0,0,0,.06)}" +
    "#qftTab a{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;color:#7b7882;text-decoration:none;padding:3px 0;position:relative}" +
    "#qftTab .ti{width:46px;height:28px;border-radius:14px;display:grid;place-items:center;transition:background .2s}" +
    "#qftTab svg{width:22px;height:22px}" +
    "#qftTab a.on{color:#7a1426}#qftTab a.on .ti{background:rgba(122,20,38,.1)}#qftTab a.on svg{stroke-width:2.2}" +
    "html[data-theme=dark] #qftTab{background:rgba(16,19,26,.94);border-color:rgba(255,255,255,.06);box-shadow:0 -6px 24px rgba(0,0,0,.4)}" +
    "html[data-theme=dark] #qftTab a{color:#8d93a0}html[data-theme=dark] #qftTab a.on{color:#f3d27a}html[data-theme=dark] #qftTab a.on .ti{background:rgba(231,185,79,.14)}" +
    "body.qft-in-app{padding-bottom:calc(70px + env(safe-area-inset-bottom))!important}" +
    "body.qft-in-app #waFloat{bottom:calc(84px + env(safe-area-inset-bottom))!important}" +
    /* website pages inside the app */
    "body.qft-site header.top,body.qft-site footer.qf,body.qft-site #ann{display:none!important}" +
    "#qftBar{position:sticky;top:0;z-index:2147482000;display:flex;align-items:center;gap:8px;padding:calc(8px + env(safe-area-inset-top)) 10px 8px;background:rgba(244,241,236,.9);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-bottom:1px solid rgba(0,0,0,.06);font-family:'Source S','Source Sans 3',system-ui,sans-serif}" +
    "html[data-theme=dark] #qftBar{background:rgba(11,13,18,.9);border-color:rgba(255,255,255,.06);color:#eef0f4}" +
    "#qftBar b{flex:1;min-width:0;font:700 17px/1.2 'Saira C','Saira Condensed','Arial Narrow',sans-serif;letter-spacing:.2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    "#qftBar button,#qftBar a{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;border:1px solid rgba(0,0,0,.08);background:#fff;color:inherit;cursor:pointer;padding:0}" +
    "html[data-theme=dark] #qftBar button,html[data-theme=dark] #qftBar a{background:#151922;border-color:#252b37}" +
    "#qftBar svg{width:19px;height:19px}#qftBar .sun{display:none}html[data-theme=dark] #qftBar .sun{display:block}html[data-theme=dark] #qftBar .moon{display:none}" +
    "#qftBar img{width:30px;height:30px;border-radius:50%;box-shadow:0 0 0 2px #f1cf77}" +
    /* live chart inside the app: full screen like the TradingView app (only the bottom tabs stay) */
    "body.qft-chart{padding-bottom:0!important;overflow:hidden!important}" +
    "body.qft-chart #qlc{position:fixed!important;left:0;right:0;top:env(safe-area-inset-top);bottom:calc(64px + env(safe-area-inset-bottom));height:auto!important;z-index:5}" +
    "body.qft-chart #qlc .qlc-body{flex:1!important;min-height:0!important;height:auto!important}" +
    "body.qft-chart #qlc .qlc-chart,body.qft-chart #qlc .qlc-tv{flex:1!important;min-height:0!important;height:auto!important}" +
    "body.qft-chart .qlc-sync,body.qft-chart .qlc-tip{display:none!important}" +
    "body.qft-chart .qlc-pm{position:fixed!important;left:8px!important;right:8px!important;width:auto!important;max-width:520px;top:var(--qpm-top,60px)!important;z-index:10050!important}body.qft-chart #qlc :is(.qlc-tfm,.qlc-langm,.qlc-acm,.qlc-ctm,.qlc-tplm){position:fixed!important;top:var(--qpm-top,60px)!important;left:auto!important;right:8px!important;bottom:auto!important;max-width:calc(100vw - 16px)!important;max-height:calc(100dvh - var(--qpm-top,60px) - 90px)!important;overflow-y:auto!important;z-index:10050!important}" +
    "body.qft-chart .qlc-list{max-height:calc(100vh - var(--qpm-top,60px) - 140px)!important;max-height:calc(100dvh - var(--qpm-top,60px) - 140px)!important}" +
    "body.qft-chart .qlc-top{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;gap:4px!important;padding:5px 6px!important}body.qft-chart .qlc-top::-webkit-scrollbar{display:none}" +
    "@media (max-width:760px){body.qft-chart .qlc-pick{flex:none!important}body.qft-chart .qlc-symb{width:auto!important}body.qft-chart .qlc-bbar{display:none!important}body.qft-chart .qlc-tools{flex-direction:row;overflow-x:auto}}" +
    /* chart full screen (all buttons hidden, Back / Esc / the small button exits) */
    "body.qft-imm{overflow:hidden!important}" +
    "body.qft-imm #qftTab,body.qft-imm #qftBar,body.qft-imm #waFloat{display:none!important}" +
    /* phone: zen full screen, every chart button hidden; desktop/tablet: TradingView-style full screen, toolbars stay */
    "body.qft-zen .qlc-top,body.qft-zen .qlc-tools,body.qft-zen .qlc-rstrip,body.qft-zen .qlc-bbar,body.qft-zen .qlc-sync,body.qft-zen .qlc-quote,body.qft-zen .qlc-navb,body.qft-zen .qlc-wl,body.qft-zen .qlc-tip,body.qft-zen #qlc [data-sa],body.qft-zen #qlc [data-ia],body.qft-zen .qlc-legc{display:none!important}" +
    "body.qft-imm #qlc{position:fixed!important;inset:0!important;top:0!important;bottom:0!important;height:auto!important;z-index:2147483100!important;border:0!important;border-radius:0!important}" +
    "body.qft-imm #qlc .qlc-body{flex:1!important;min-height:0!important;height:auto!important}body.qft-imm #qlc .qlc-chart,body.qft-imm #qlc .qlc-tv{flex:1!important;min-height:0!important;height:auto!important}" +
    "#qftExit{position:fixed;z-index:2147483200;top:calc(10px + env(safe-area-inset-top));right:62px;width:40px;height:40px;border-radius:50%;display:none;place-items:center;background:rgba(20,22,28,.55);color:#fff;border:0;cursor:pointer;backdrop-filter:blur(6px);transition:opacity .3s}" +
    "#qftExit svg{width:20px;height:20px}body.qft-zen #qftExit{display:grid}#qftExit.dim{opacity:.25}" +
    "#qftFs{flex:none;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;border:1px solid var(--line,#ddd);background:transparent;color:inherit;cursor:pointer;padding:0}#qftFs svg{width:18px;height:18px}" +
    "#qftTh{flex:none;width:34px;height:34px;border-radius:9px;display:grid;place-items:center;border:1px solid var(--line,#ddd);background:transparent;color:inherit;cursor:pointer;padding:0}#qftTh svg{width:18px;height:18px}#qftTh .sun{display:none}html[data-theme=dark] #qftTh .sun{display:block}html[data-theme=dark] #qftTh .moon{display:none}" +
    "#qftInst{position:fixed;left:10px;right:10px;bottom:calc(10px + env(safe-area-inset-bottom));z-index:2147483000;display:flex;align-items:center;gap:8px;background:#7a1426;color:#fff;border-radius:14px;padding:7px 8px 7px 10px;box-shadow:0 8px 24px rgba(0,0,0,.28);font:12px/1.3 system-ui,sans-serif;animation:qftUp .35s ease-out}" +
    "@keyframes qftUp{from{transform:translateY(120%);opacity:0}to{transform:none;opacity:1}}" +
    "body:has(#qftInst) #waFloat,body:has(#qftInst) .wa-float{bottom:calc(92px + env(safe-area-inset-bottom))!important}" +
    "#qftInst img{width:34px;height:34px;border-radius:50%;box-shadow:0 0 0 2px #f3d27a;flex:none}#qftInst p{flex:1;margin:0}#qftInst b{display:block;font-size:13px}#qftInst b.k{display:inline;font-size:12px;color:#f3d27a}" +
    "#qftInst .ur{display:block;font:12px/1.45 'Noto Nastaliq Urdu','Jameel Noori Nastaleeq',serif;opacity:.95;margin-top:1px}" +
    "#qftInst button{border:0;border-radius:10px;font:800 13px system-ui,sans-serif;cursor:pointer}#qftInst .go{background:#f3d27a;color:#2a1a02;padding:8px 12px;flex:none}#qftInst .x{background:transparent;color:#fff;opacity:.8;font-size:20px;line-height:1;padding:2px 4px;align-self:flex-start}";
  H.appendChild(css);

  /* inside the installed app: behave like a native app, not a web page (Qazi 15 Dec 2026) */
  function nativeFeel() {
    var R = d.documentElement; R.classList.add("qft-app");
    var st = d.createElement("style"); st.id = "qftNative";
    st.textContent =
      /* no blue tap flash, no pull-to-refresh / rubber band, no double-tap zoom delay, no long-press link/image menu */
      "html.qft-app{-webkit-tap-highlight-color:transparent;overscroll-behavior:none;-webkit-text-size-adjust:100%;text-size-adjust:100%}" +
      "html.qft-app body{overscroll-behavior:none}:where(html.qft-app) :where(a,button,input,select,label,summary,[role=button]){touch-action:manipulation}" + /* zero weight: chart parts keep their own touch rules */
      "html.qft-app a,html.qft-app img,html.qft-app button{-webkit-touch-callout:none}html.qft-app img{-webkit-user-drag:none}" +
      /* app controls are not selectable text (lesson text still is, for copying) */
      "html.qft-app :is(button,nav,#qftTab,#qftBar,.btn,[role=button],label,summary,.qlc-top,.qlc-tools,.qlc-favb){-webkit-user-select:none;user-select:none}" +
      "html.qft-app ::-webkit-scrollbar{width:0;height:0}" +
      /* website-only bits are not shown in the app (the app has its own back button and tabs) */
      "html.qft-app nav[aria-label=Breadcrumb],html.qft-app .crumbs,html.qft-app .crumb,html.qft-app .bc{display:none!important}" +
      /* smooth page change like an app screen (Chrome 126+) */
      "::view-transition-old(root){animation:qftOut .16s ease both}::view-transition-new(root){animation:qftIn .2s ease both}" +
      "@keyframes qftOut{to{opacity:0;transform:translateX(-12px)}}@keyframes qftIn{from{opacity:0;transform:translateX(16px)}}" +
      /* thin loading line while the next screen opens */
      "#qftLoad{position:fixed;left:0;top:0;height:3px;width:0;z-index:2147483647;background:linear-gradient(90deg,#f3d27a,#e0a92f);box-shadow:0 0 8px rgba(243,210,122,.7);transition:width 1.2s cubic-bezier(.1,.7,.2,1),opacity .2s;pointer-events:none}" +
      "@media (prefers-reduced-motion:reduce){::view-transition-old(root),::view-transition-new(root){animation:none}}";
    H.appendChild(st);
    /* open the next screen instantly: fetch a page as soon as a finger touches its link */
    try { if (HTMLScriptElement.supports && HTMLScriptElement.supports("speculationrules")) { var sr = d.createElement("script"); sr.type = "speculationrules";
      sr.textContent = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/*\\?*" } }, { not: { selector_matches: "[download],[target=_blank]" } }] }, eagerness: "moderate" }] }); H.appendChild(sr); } } catch (e) {}
    /* long-press on a link or picture: no browser menu */
    d.addEventListener("contextmenu", function (e) { var t = e.target; if (t && t.closest && t.closest("a,img") && !t.closest("#qlc")) e.preventDefault(); }, true);
    /* loading line on internal links */
    d.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (!a || e.defaultPrevented || a.target === "_blank" || a.hasAttribute("download")) return;
      var u; try { u = new URL(a.href, location.href); } catch (x) { return; } if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash)) return;
      var b = d.getElementById("qftLoad"); if (!b) { b = d.createElement("div"); b.id = "qftLoad"; d.body.appendChild(b); } b.style.opacity = "1"; b.style.width = "0"; requestAnimationFrame(function () { b.style.width = "85%"; }); });
    window.addEventListener("pageshow", function () { var b = d.getElementById("qftLoad"); if (b) { b.style.opacity = "0"; b.style.width = "0"; } });
  }

  var SV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">';
  var I = {
    home: '<path d="M3.5 10.5L12 4l8.5 6.5"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5h4v5"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-5M12 16V8M16 16v-7"/>',
    news: '<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3v4M15.5 3v4"/><path d="M8 14h3M8 17h6"/>',
    learn: '<path d="M2.5 9L12 4.5 21.5 9 12 13.5z"/><path d="M6.5 11v4.5c3 2.2 8 2.2 11 0V11"/><path d="M21.5 9v5"/>',
    portal: '<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.9-3.8 3.9-5.8 7.5-5.8s6.6 2 7.5 5.8"/>',
    markets: '<path d="M3.5 17l5-5.5 4 3.5 7.5-8.5"/><path d="M15 6.5h5v5"/>'
  };
  var TABS = [["qft-app.html", "Home", "home"], ["qft-app-markets.html", "Markets", "markets"], ["chart.html", "Chart", "chart"], ["qft-app-news.html", "News", "news"], ["qft-app-learn.html", "Learn", "learn"], ["qft-app-portal.html", "Portal", "portal"]];
  var GROUP = { home: /^(qft-app\.html|index\.html|app\.html)$/, markets: /qft-app-(markets|alerts|setups)/, chart: /chart/, news: /calendar|news|qft-app-news/, learn: /course|lesson|guide|smc-|qa-|group-qa|qft-app-learn|calculator|tools/, portal: /^academy|qft-app-portal|verify/ };

  function tabBar() {
    var old = d.getElementById("qftTab"); if (old) old.remove();
    var nav = d.createElement("nav"); nav.id = "qftTab"; nav.setAttribute("aria-label", "App menu");
    var active = ""; for (var g in GROUP) if (GROUP[g].test(path)) { active = g; break; }
    nav.innerHTML = TABS.map(function (t) {
      return '<a href="/' + t[0] + '"' + (t[2] === active ? ' class="on" aria-current="page"' : "") + '><span class="ti">' + SV + I[t[2]] + "</svg></span>" + t[1] + "</a>";
    }).join("");
    d.body.appendChild(nav); d.body.classList.add("qft-in-app");
  }

  var MOON = '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  function flipTheme() { var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n); ls.set("qft-theme", n); }

  /* chart full screen: on desktop/tablet the toolbars stay (TradingView style); on phones every button hides and Back, Esc or the round button brings them back */
  var FS_IN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
  var FS_OUT = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
  var imm = false, immPushed = false, dimT = 0;
  function immDim() { var x = d.getElementById("qftExit"); if (!x) return; x.classList.remove("dim"); clearTimeout(dimT); dimT = setTimeout(function () { x.classList.add("dim"); }, 2500); }
  function immEnter() {
    if (imm) return; imm = true; d.body.classList.add("qft-imm");
    if (window.matchMedia && matchMedia("(max-width:820px), (pointer:coarse) and (max-height:500px)").matches) d.body.classList.add("qft-zen");
    var x = d.getElementById("qftExit");
    if (!x) { x = d.createElement("button"); x.id = "qftExit"; x.type = "button"; x.setAttribute("aria-label", "Exit full screen"); x.innerHTML = FS_OUT; x.onclick = function () { immExit(true); }; d.body.appendChild(x); }
    immDim();
    try { history.pushState({ qftImm: 1 }, ""); immPushed = true; } catch (e) {}
    var el = d.documentElement; if (el.requestFullscreen && !d.fullscreenElement) el.requestFullscreen().catch(function () {});
    setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 80);
  }
  function immExit(fromUi) {
    if (!imm) return; imm = false; d.body.classList.remove("qft-imm", "qft-zen");
    if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen().catch(function () {});
    if (fromUi && immPushed) { immPushed = false; history.back(); } else immPushed = false;
    setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 80);
  }
  function chartFullScreen() {
    d.addEventListener("click", function (e) {
      var b = e.target.closest('#qlc [data-act="full"], #qlc [data-rs="full"], #qftFs');
      if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); imm ? immExit(true) : immEnter();
    }, true);
    window.addEventListener("popstate", function () { if (imm) { immPushed = false; immExit(false); } });
    d.addEventListener("fullscreenchange", function () { if (!d.fullscreenElement && imm) immExit(true); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && imm) immExit(true); });
    d.addEventListener("pointerdown", function () { if (imm) immDim(); }, true);
  }
  function chartMode() {
    d.body.classList.add("qft-chart");
    /* symbol search popup: place it just under the toolbar so the scrolling toolbar can't clip it */
    function pmTop() { var top = d.querySelector("#qlc .qlc-top"); if (top) { top.scrollTop = 0; d.body.style.setProperty("--qpm-top", Math.max(8, Math.round(top.getBoundingClientRect().bottom + 4)) + "px"); } }
    d.addEventListener("pointerdown", function (e) { if (e.target.closest && e.target.closest("#qlc")) pmTop(); }, true);
    d.addEventListener("focusin", function (e) { if (e.target.classList && e.target.classList.contains("qlc-q")) setTimeout(pmTop, 0); });
    window.addEventListener("resize", pmTop);
    var tries = 0, t = setInterval(function () {
      var top = d.querySelector("#qlc .qlc-top"); tries++;
      /* add our own theme / full-screen buttons only if the chart has none (21 Dec 2026: the chart now has both, so they showed twice) */
      if (top && !d.getElementById("qftTh") && !top.querySelector('[data-act="theme"]')) { var b = d.createElement("button"); b.id = "qftTh"; b.type = "button"; b.setAttribute("aria-label", "Light or dark theme"); b.innerHTML = MOON; b.onclick = flipTheme; top.appendChild(b); }
      if (top && !d.getElementById("qftFs") && !top.querySelector('[data-act="full"]')) { var f = d.createElement("button"); f.id = "qftFs"; f.type = "button"; f.setAttribute("aria-label", "Full screen"); f.title = "Full screen"; f.innerHTML = FS_IN; top.appendChild(f); }
      if (top || tries > 60) { clearInterval(t); window.dispatchEvent(new Event("resize")); }
    }, 250);
  }
  function topBar() {
    if (isAppScreen || d.getElementById("qftBar")) return;
    if (/^chart\.html$/.test(path)) { chartMode(); return; }
    var h1 = d.querySelector("main h1, h1"), title = (h1 && h1.textContent || d.title.split(/[|–]/)[0]).replace(/\s+/g, " ").trim();
    if (/chart/.test(path)) title = "Live Chart";
    var bar = d.createElement("div"); bar.id = "qftBar";
    var home = path === "index.html";
    bar.innerHTML = (home ? '<img src="/logo-128.webp" alt="">' : '<button type="button" data-q="back" aria-label="Back">' + SV + '<path d="M15 5l-7 7 7 7"/></svg></button>') +
      "<b></b>" +
      '<button type="button" data-q="theme" aria-label="Light or dark theme"><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>' +
      '<a href="/qft-app.html" aria-label="Home">' + SV + I.home + "</svg></a>";
    bar.querySelector("b").textContent = title;
    bar.addEventListener("click", function (e) {
      var b = e.target.closest("[data-q]"); if (!b) return;
      if (b.getAttribute("data-q") === "back") { if (history.length > 1 && d.referrer.indexOf(location.host) > -1) history.back(); else location.href = "/qft-app.html"; }
      if (b.getAttribute("data-q") === "theme") { var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n); ls.set("qft-theme", n); }
    });
    d.body.insertBefore(bar, d.body.firstChild); d.body.classList.add("qft-site");
  }

  var SHOW_BAR = true;
  /* install popup: shows right away on phones when the app is not installed (Qazi 14 Dec 2026).
     Chrome only allows its own install dialog after a tap + ~30 s on the site, so until then the button shows the 2-tap steps. */
  function instHow(b) { var p = b.querySelector("p"), how = ios ? 'Tap <b class="k">Share \u2191</b> at the bottom, then <b class="k">Add to Home Screen</b>.' : 'Tap <b class="k">\u22ee</b> (top right of Chrome), then <b class="k">Install app</b> or <b class="k">Add to Home screen</b>.';
    p.innerHTML = '<b>Install in 2 taps</b>' + how; b.querySelector(".go").textContent = "OK"; b.querySelector(".go").onclick = function () { b.remove(); }; }
  function installBar() {
    if (!SHOW_BAR || inApp || !phone || isAppScreen || path === "forex-app.html" || d.getElementById("qftInst")) return;
    if (+(ls.get("qft-inst-hide") || 0) > Date.now()) return;
    var b = d.createElement("div"); b.id = "qftInst"; b.setAttribute("role", "dialog"); b.setAttribute("aria-label", "Install the Qazi Forex Tips app");
    b.innerHTML = '<img src="/img/pwa-192.png" alt="" width="34" height="34"><p><b>Qazi Forex Tips app (free)</b>Live chart, gold rate &amp; news.<span class="ur" dir="rtl" lang="ur">\u0641\u0631\u06cc \u0627\u06cc\u067e: \u0644\u0627\u0626\u06cc\u0648 \u0686\u0627\u0631\u0679 \u0627\u0648\u0631 \u06af\u0648\u0644\u0688 \u0631\u06cc\u0679</span></p><button class="go" type="button">Install</button><button class="x" type="button" aria-label="Close">&times;</button>';
    b.querySelector(".go").onclick = function () { var pr = window.__qftInstall;
      if (pr) { pr.prompt(); pr.userChoice.then(function (c) { if (c && c.outcome === "accepted") ls.set("qft-installed", "1"); b.remove(); window.__qftInstall = null; }); }
      else instHow(b); };
    b.querySelector(".x").onclick = function () { ls.set("qft-inst-hide", String(Date.now() + 3 * 864e5)); b.remove(); };
    d.body.appendChild(b);
  }
  function maybeInstall() { /* is the app already on this phone? Chrome can tell (getInstalledRelatedApps); otherwise our own note */
    if (!SHOW_BAR || inApp || !phone || isAppScreen || path === "forex-app.html") return;
    var show = function (installed) { if (installed) { ls.set("qft-installed", "1"); return; } setTimeout(installBar, 300); };
    if (navigator.getInstalledRelatedApps) { var done = false, t = setTimeout(function () { if (!done) { done = true; show(ls.get("qft-installed") === "1"); } }, 1200);
      navigator.getInstalledRelatedApps().then(function (a) { if (done) return; done = true; clearTimeout(t); if (!a || !a.length) ls.set("qft-installed", ""); show(!!(a && a.length)); }).catch(function () { if (!done) { done = true; clearTimeout(t); show(ls.get("qft-installed") === "1"); } }); }
    else show(ls.get("qft-installed") === "1");
  }
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); window.__qftInstall = e; ls.set("qft-installed", ""); window.dispatchEvent(new Event("qft-installable"));
    var b = d.getElementById("qftInst"); if (b && b.querySelector(".go").textContent === "OK") { b.remove(); installBar(); } /* steps were showing: the real Install works now */
  });
  window.addEventListener("appinstalled", function () { ls.set("qft-installed", "1"); var b = d.getElementById("qftInst"); if (b) b.remove(); });

  function ready() {
    if (/^chart\.html$/.test(path)) chartFullScreen();
    if (inApp || isAppScreen) tabBar();
    if (inApp) topBar();
    maybeInstall();
    /* QFT Notifications: bell, inbox, banner and opt-in on every page (17 Dec 2026) */
    if (!d.getElementById("qftnJs")) { var nj = d.createElement("script"); nj.id = "qftnJs"; nj.src = "/qft-notify.js?v=7"; nj.defer = true; d.body.appendChild(nj); }
    /* QFT own ads (20 Dec 2026): small promo cards set in qft-ads-admin.html; loaded when the page is idle so speed is not affected */
    window.__qftInApp = inApp;
    var adGo = function () { if (!d.getElementById("qadJs")) { var aj = d.createElement("script"); aj.id = "qadJs"; aj.src = "/qft-ads.js?v=2"; aj.async = true; d.body.appendChild(aj); } };
    if (window.requestIdleCallback) requestIdleCallback(adGo, { timeout: 4000 }); else setTimeout(adGo, 2500);
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ready); else ready();
})();
