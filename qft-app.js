/* Shared code for the app screens (qft-app*.html): theme, language, Pakistan-time helpers, install button. */
(function () {
  var root = document.documentElement;
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var APP = window.QAPP = {
    ls: ls,
    lang: ls.get("qft-app-lang") === "ur" ? "ur" : "en",
    ur: window.QFT_UR || {},
    pk: function (d, o) { return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: "Asia/Karachi" }, o)).format(d); },
    pkDay: function (d) { return APP.pk(d, { year: "numeric", month: "2-digit", day: "2-digit" }); },
    pkTime: function (d) { return new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit" }).format(d); },
    t: function (k, en) { return APP.lang === "ur" && APP.ur[k] ? APP.ur[k] : en; },
    esc: function (s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); },
    onLang: []
  };

  function applyLang() {
    var ur = APP.lang === "ur";
    document.querySelectorAll("[data-t]").forEach(function (el) {
      if (!el.hasAttribute("data-en")) el.setAttribute("data-en", el.innerHTML);
      var k = el.getAttribute("data-t"), has = ur && APP.ur[k];
      el.innerHTML = has ? APP.ur[k] : el.getAttribute("data-en");
      el.classList.toggle("ur", !!has);
    });
    document.querySelectorAll("[data-act=lang]").forEach(function (b) { b.textContent = ur ? "EN" : "اردو"; b.classList.toggle("ur", !ur); });
    APP.onLang.forEach(function (f) { try { f(); } catch (e) {} });
  }
  APP.applyLang = applyLang;

  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    var a = b.getAttribute("data-act");
    if (a === "theme") { var n = root.getAttribute("data-theme") === "dark" ? "light" : "dark"; root.setAttribute("data-theme", n); ls.set("qft-theme", n);
      var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = n === "dark" ? "#0b0d12" : "#7a1426"; }
    if (a === "lang") { APP.lang = APP.lang === "ur" ? "en" : "ur"; ls.set("qft-app-lang", APP.lang); applyLang(); }
    if (a === "install") {
      var p = window.__qftInstall;
      if (p) { window.__qftInstall = null; try { p.prompt(); p.userChoice.then(function (c) { if (c && c.outcome === "accepted") ls.set("qft-installed", "1"); refreshInstall(); }); } catch (x) { refreshInstall(); } }
      else openSheet();
    }
    if (a === "close-sheet") closeSheet();
  });
  /* install help sheet: right text for iPhone / Android, closes with X, OK, tap outside or the phone Back button */
  function openSheet() {
    var s = document.getElementById("iosSheet"); if (!s) return;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    s.querySelectorAll("[data-os]").forEach(function (el) { el.hidden = (el.getAttribute("data-os") === "ios") !== ios; });
    s.classList.add("show");
    try { history.pushState({ qftSheet: 1 }, ""); } catch (e) {}
  }
  function closeSheet(fromBack) {
    var s = document.getElementById("iosSheet"); if (!s || !s.classList.contains("show")) return;
    s.classList.remove("show");
    if (!fromBack && history.state && history.state.qftSheet) { try { history.back(); } catch (e) {} }
  }
  document.addEventListener("click", function (e) { if (e.target && e.target.id === "iosSheet") closeSheet(); });
  window.addEventListener("popstate", function () { closeSheet(true); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

  var installChecked = false;
  function refreshInstall() {
    var standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
    var done = standalone; try { done = done || sessionStorage.getItem("qft-app") === "1" || localStorage.getItem("qft-installed") === "1"; } catch (e) {}
    if (standalone) ls.set("qft-installed", "1");
    /* show the Install card only when the phone can really install now (Chrome's prompt is ready) or on iPhone Safari; never inside the app */
    document.querySelectorAll("[data-install]").forEach(function (el) { el.hidden = done || !(window.__qftInstall || ios); el.style.display = el.hidden ? "none" : ""; });
    if (done) closeSheet();
    if (!done && !installChecked && navigator.getInstalledRelatedApps) { installChecked = true;
      navigator.getInstalledRelatedApps().then(function (a) { if (a && a.length) { try { localStorage.setItem("qft-installed", "1"); } catch (e) {} refreshInstall(); } }).catch(function () {}); }
  }
  window.addEventListener("qft-installable", refreshInstall);
  window.addEventListener("appinstalled", function () { try { localStorage.setItem("qft-installed", "1"); } catch (e) {} refreshInstall(); });
  var m0 = document.querySelector('meta[name="theme-color"]'); if (m0 && root.getAttribute("data-theme") === "dark") m0.content = "#0b0d12";
  try { matchMedia("(display-mode: standalone)").addEventListener("change", refreshInstall); } catch (e) {}
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { applyLang(); refreshInstall(); }); else { applyLang(); refreshInstall(); }
  /* no internet: a small note that the last saved prices / news are shown (the service worker keeps them) */
  var offEl = null;
  function netNote() { if (navigator.onLine) { if (offEl) { offEl.remove(); offEl = null; } return; }
    if (offEl) return; offEl = document.createElement("div"); offEl.className = "qft-off"; offEl.setAttribute("role", "status");
    offEl.textContent = APP.lang === "ur" ? "انٹرنیٹ نہیں: آخری محفوظ ریٹس اور نیوز دکھائی جا رہی ہیں" : "No internet: showing the last saved rates and news"; document.body.appendChild(offEl); }
  window.addEventListener("online", netNote); window.addEventListener("offline", netNote);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", netNote); else netNote();
})();
