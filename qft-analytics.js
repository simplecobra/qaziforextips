/* QFT Analytics: Google Analytics 4 + Microsoft Clarity (dono free).
   Yeh file qft-bot.js ke zariye har page par load hoti hai.
   GA4: analytics.google.com (account "Qazi Forex Tips")
   Clarity: clarity.microsoft.com (project "Qazi Forex Tips") */
(function () {
  if (window.__qftAnalytics) return;
  window.__qftAnalytics = true;
  if (/^(localhost|127\.|192\.168\.)/.test(location.hostname)) return;

  var GA_ID = "G-NZRYDEN9JM";
  var CLARITY_ID = "zhjlwnp031";

  // Google Analytics 4
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  // Installed app (PWA / home-screen) ya website? Har report mein "qft_mode" se alag dikhe ga.
  var isApp = false;
  try { isApp = (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) || window.navigator.standalone === true || /[?&]src=pwa/.test(location.search); } catch (e) {}
  window.gtag("set", "user_properties", { qft_mode: isApp ? "app" : "web" });
  window.gtag("config", GA_ID, { qft_mode: isApp ? "app" : "web" });
  var appOpenNow = false; if (isApp) { try { if (!sessionStorage.getItem("qftAppOpen")) { sessionStorage.setItem("qftAppOpen", "1"); appOpenNow = true; } } catch (e) { appOpenNow = true; } if (appOpenNow) window.gtag("event", "app_open", { page: location.pathname }); }
  // Apna counter (Supabase): downloads aur app opens "QFT Stats" page par dikhte hain (ad-blocker bhi isay nahi rokta)
  function qftLog(name, item, mode) { try { fetch("https://ndnusskcokveqemgtlml.supabase.co/rest/v1/rpc/qft_log", { method: "POST", keepalive: true, headers: { "content-type": "application/json", apikey: "sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F", authorization: "Bearer sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F" }, body: JSON.stringify({ p_name: name, p_item: item || null, p_mode: mode || null }) }).catch(function () {}); } catch (e) {} }
  window.qftLog = qftLog;
  if (appOpenNow) qftLog("app_open", location.pathname.replace(/^\//, ""), "app");
  // Doosre scripts ke liye: qftTrack("sign_up", {...})
  window.qftTrack = function (name, params) { try { window.gtag("event", name, params || {}); } catch (e) {} };

  // Microsoft Clarity (heatmaps + recordings)
  window.clarity = window.clarity || function () {
    (window.clarity.q = window.clarity.q || []).push(arguments);
  };

  // Speed: dono scripts page load hone ke BAAD (ya pehle scroll/click par) load hon,
  // taa ke website ki speed (Google PageSpeed score) par asar na pare. Events tab tak queue mein rehte hain.
  var started = false;
  function startTracking() {
    if (started) return;
    started = true;
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(g);
    var c = document.createElement("script");
    c.async = true;
    c.src = "https://www.clarity.ms/tag/" + CLARITY_ID;
    document.head.appendChild(c);
  }
  ["scroll", "click", "touchstart", "keydown", "mousemove"].forEach(function (ev) {
    window.addEventListener(ev, startTracking, { once: true, passive: true });
  });
  function afterLoad() { setTimeout(startTracking, 2500); }
  if (document.readyState === "complete") afterLoad();
  else window.addEventListener("load", afterLoad, { once: true });

  // WhatsApp aur download clicks ko "lead" / "download" event ke taur par count karo
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[href]") : null;
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/wa\.me|whatsapp/i.test(href)) {
      window.gtag("event", "generate_lead", { method: "whatsapp", link_url: a.href });
      // qualify_lead pehle se GA4 mein "key event" hai, is liye WhatsApp leads Conversions mein foran dikhenge
      window.gtag("event", "qualify_lead", { method: "whatsapp", link_url: a.href });
    } else if (/\.(zip|ex5|ex4|mq5|mq4|exe|pdf)(\?|$)/i.test(href)) {
      var fn = (href.split("?")[0].split("/").pop() || "").replace(/\.[a-z0-9]+$/i, "");
      window.gtag("event", "file_download_click", { link_url: a.href, file_name: fn, qft_mode: isApp ? "app" : "web" }); qftLog("download", fn, isApp ? "app" : "web");
    }
  }, true);
})();
