/* QFT Notifications (17 Dec 2026): one notice from Dr. Qazi reaches every screen.
   - bell with unread count: website header, app screens, app top bar, live chart toolbar
   - inbox sheet (last 30 notices) + "turn on notifications" + category choice
   - small banner for a fresh notice (last 48 h), once per notice; hidden in chart full screen
   - soft opt-in card: the browser permission is asked only after the visitor taps "Turn on"
   Guests can subscribe (no login). Loaded by /app-shell.js on every page. Data: Supabase RPC qft_notices_feed. */
(function () {
  if (window.QFTN || window.top !== window.self) return;
  var SB = "https://ndnusskcokveqemgtlml.supabase.co", KEY = "sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F";
  var d = document, root = d.documentElement, path = location.pathname.replace(/^\/+/, "") || "index.html";
  var ls = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  var UR = ls.get("qft-app-lang") === "ur" || /^ur/.test(root.lang || "");
  var T = UR ? {
    title: "\u0627\u0637\u0644\u0627\u0639\u0627\u062a", empty: "\u0627\u0628\u06be\u06cc \u06a9\u0648\u0626\u06cc \u0627\u0637\u0644\u0627\u0639 \u0646\u06c1\u06cc\u06ba\u06d4",
    on: "\u0627\u0637\u0644\u0627\u0639\u0627\u062a \u0622\u0646 \u06a9\u0631\u06cc\u06ba", onNow: "\u0627\u0633 \u0688\u06cc\u0648\u0627\u0626\u0633 \u067e\u0631 \u0627\u0637\u0644\u0627\u0639\u0627\u062a \u0622\u0646 \u06c1\u06cc\u06ba",
    off: "\u0628\u0646\u062f \u06a9\u0631\u06cc\u06ba", cats: "\u06a9\u0646 \u0686\u06cc\u0632\u0648\u06ba \u06a9\u06cc \u0627\u0637\u0644\u0627\u0639 \u0686\u0627\u06c1\u06cc\u06d2\u061f",
    pitch: "\u0646\u0626\u06cc \u0648\u06cc\u0688\u06cc\u0648\u060c \u0646\u06cc\u0627 \u0679\u0648\u0644 \u0627\u0648\u0631 \u0628\u06cc\u0686 \u0627\u06cc\u0688\u0645\u06cc\u0634\u0646 \u06a9\u06cc \u0627\u0637\u0644\u0627\u0639 \u0633\u06cc\u062f\u06be\u06cc \u0622\u067e \u06a9\u06d2 \u0641\u0648\u0646 \u067e\u0631\u06d4",
    yes: "\u062c\u06cc \u06c1\u0627\u06ba\u060c \u0622\u0646 \u06a9\u0631\u06cc\u06ba", later: "\u0628\u0639\u062f \u0645\u06cc\u06ba",
    blocked: "\u0628\u0631\u0627\u0624\u0632\u0631 \u0645\u06cc\u06ba \u0627\u0637\u0644\u0627\u0639\u0627\u062a \u0628\u0644\u0627\u06a9 \u06c1\u06cc\u06ba\u06d4 \u0633\u0627\u0626\u0679 \u06a9\u06cc \u0633\u06cc\u0679\u0646\u06af (\ud83d\udd12) \u0645\u06cc\u06ba Notifications \u06a9\u0648 Allow \u06a9\u0631\u06cc\u06ba\u06d4",
    ios: "\u0622\u0626\u06cc \u0641\u0648\u0646 \u067e\u0631 \u0627\u0637\u0644\u0627\u0639\u0627\u062a \u06a9\u06d2 \u0644\u06cc\u06d2 \u067e\u06c1\u0644\u06d2 \u0627\u06cc\u067e \u0627\u0646\u0633\u0679\u0627\u0644 \u06a9\u0631\u06cc\u06ba: Share \u2191 \u067e\u06be\u0631 Add to Home Screen\u060c \u067e\u06be\u0631 \u0627\u06cc\u067e \u0633\u06d2 \u06cc\u06c1 \u0628\u0679\u0646 \u062f\u0628\u0627\u0626\u06cc\u06ba\u06d4",
    nosup: "\u06cc\u06c1 \u0628\u0631\u0627\u0624\u0632\u0631 \u0627\u0637\u0644\u0627\u0639\u0627\u062a \u0646\u06c1\u06cc\u06ba \u0644\u06cc\u062a\u0627\u06d4 Chrome \u06cc\u0627 \u06c1\u0645\u0627\u0631\u06cc \u0627\u06cc\u067e \u0627\u0633\u062a\u0639\u0645\u0627\u0644 \u06a9\u0631\u06cc\u06ba\u06d4",
    err: "\u0622\u0646 \u0646\u06c1\u06cc\u06ba \u06c1\u0648 \u0633\u06a9\u0627\u060c \u062f\u0648\u0628\u0627\u0631\u06c1 \u06a9\u0648\u0634\u0634 \u06a9\u0631\u06cc\u06ba\u06d4", open: "\u062f\u06cc\u06a9\u06be\u06cc\u06ba", close: "\u0628\u0646\u062f", ok: "\u0679\u06be\u06cc\u06a9 \u06c1\u06d2", saved: "\u0645\u062d\u0641\u0648\u0638 \u06c1\u0648 \u06af\u06cc\u0627 \u2713", again: "\u062f\u0648\u0628\u0627\u0631\u06c1 \u06a9\u0648\u0634\u0634 \u06a9\u0631\u06cc\u06ba"
  } : {
    title: "Notifications", empty: "No notices yet.",
    on: "Turn on notifications", onNow: "Notifications are on for this device",
    off: "Turn off", cats: "What do you want to hear about?",
    pitch: "Get new videos, new tools and batch admissions straight on your phone.",
    yes: "Yes, turn on", later: "Later",
    blocked: "Notifications are blocked in this browser. Open the site settings (\ud83d\udd12 next to the address) and allow Notifications.",
    ios: "On iPhone, first install the app: tap Share \u2191, then Add to Home Screen. Then open the app and tap this button.",
    nosup: "This browser does not take notifications. Please use Chrome or our app.",
    err: "Could not turn on. Please try again.", open: "Open", close: "Close", ok: "OK", saved: "Saved \u2713", again: "Try again"
  };
  var CATS = [
    ["video", "\ud83c\udfac", "New video", "\u0646\u0626\u06cc \u0648\u06cc\u0688\u06cc\u0648", 1], ["tool", "\ud83d\udee0\ufe0f", "New tool / feature", "\u0646\u06cc\u0627 \u0679\u0648\u0644 / \u0641\u06cc\u0686\u0631", 1],
    ["lesson", "\ud83d\udcd8", "New lesson / article", "\u0646\u06cc\u0627 \u0644\u06cc\u0633\u0646 / \u0622\u0631\u0679\u06cc\u06a9\u0644", 1], ["batch", "\ud83c\udf93", "Batch admission", "\u0628\u06cc\u0686 \u0627\u06cc\u0688\u0645\u06cc\u0634\u0646", 1],
    ["offer", "\ud83c\udf81", "Free offer / giveaway", "\u0641\u0631\u06cc \u0622\u0641\u0631", 1], ["update", "\ud83d\udce2", "Important notice / app update", "\u0636\u0631\u0648\u0631\u06cc \u0627\u0639\u0644\u0627\u0646 / \u0627\u06cc\u067e \u0627\u067e \u0688\u06cc\u0679", 1],
    ["live", "\ud83d\udd34", "Live class / session", "\u0644\u0627\u0626\u06cc\u0648 \u06a9\u0644\u0627\u0633", 0], ["outlook", "\ud83d\udcca", "Weekly market outlook", "\u06c1\u0641\u062a\u06c1 \u0648\u0627\u0631 \u0645\u0627\u0631\u06a9\u06cc\u0679 \u0622\u0624\u0679 \u0644\u06a9", 0],
    ["news", "\ud83d\udcf0", "High-impact news reminder", "\u0628\u0691\u06cc \u0646\u06cc\u0648\u0632 \u06a9\u06cc \u06cc\u0627\u062f \u062f\u06c1\u0627\u0646\u06cc", 0], ["gold", "\ud83e\udd47", "Big gold move", "\u06af\u0648\u0644\u0688 \u06a9\u06cc \u0628\u0691\u06cc \u0645\u0648\u0648\u0645\u0646\u0679", 0]
  ];
  var ICON = {}; CATS.forEach(function (c) { ICON[c[0]] = c[1]; });
  function myTopics() { var t = ls.get("qftn-topics"); if (t) try { return JSON.parse(t); } catch (e) {} return CATS.filter(function (c) { return c[4]; }).map(function (c) { return c[0]; }); }

  function token() { /* signed-in visitor: their Supabase session, so a member's device stays linked to them */
    try { var s = JSON.parse(ls.get("sb-ndnusskcokveqemgtlml-auth-token") || "null"); if (s && s.access_token && (!s.expires_at || s.expires_at * 1000 > Date.now() + 30000)) return s.access_token; } catch (e) {}
    return null;
  }
  function rpc(fn, args, auth) {
    var h = { apikey: KEY, "content-type": "application/json" }, t = auth && token(); if (t) h.authorization = "Bearer " + t;
    return fetch(SB + "/rest/v1/rpc/" + fn, { method: "POST", headers: h, body: JSON.stringify(args || {}) }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error((j && (j.message || j.hint)) || ("HTTP " + r.status)); return j; });
    });
  }

  /* ---------- feed ---------- */
  var items = [];
  function cached() { try { var c = JSON.parse(ls.get("qftn-feed") || "null"); if (c && c.items) return c; } catch (e) {} return null; }
  function load(force) {
    var c = cached();
    if (c) { items = c.items; paint(); }
    if (!force && c && Date.now() - c.t < 10 * 60000) return Promise.resolve(items);
    return rpc("qft_notices_feed").then(function (j) { items = Array.isArray(j) ? j : []; ls.set("qftn-feed", JSON.stringify({ t: Date.now(), items: items })); paint(); return items; }).catch(function () { return items; });
  }
  function seen() { return +(ls.get("qftn-seen") || 0); }
  function unread() { var s = seen(); return items.filter(function (n) { return n.id > s; }).length; }
  function markSeen() { var m = items.reduce(function (a, n) { return Math.max(a, n.id); }, 0); if (m > seen()) ls.set("qftn-seen", String(m)); paint(); }
  function ago(t) { var s = (Date.now() - new Date(t).getTime()) / 1000; if (s < 90) return UR ? "\u0627\u0628\u06be\u06cc" : "just now"; var m = s / 60, h = m / 60, dd = h / 24;
    if (m < 60) return Math.round(m) + (UR ? " \u0645\u0646\u0679 \u067e\u06c1\u0644\u06d2" : " min ago"); if (h < 24) return Math.round(h) + (UR ? " \u06af\u06be\u0646\u0679\u06d2 \u067e\u06c1\u0644\u06d2" : " h ago");
    if (dd < 30) return Math.round(dd) + (UR ? " \u062f\u0646 \u067e\u06c1\u0644\u06d2" : " d ago"); return new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short" }); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function safeUrl(u) { u = String(u || "/"); return /^(\/[^/]|\/$|https:\/\/(www\.)?qaziforextips\.com|https:\/\/(www\.|m\.)?youtube\.com\/|https:\/\/youtu\.be\/)/.test(u) ? u : "/"; }

  /* ---------- styles ---------- */
  var css = d.createElement("style"); css.id = "qftnCss";
  css.textContent =
    ".qftn-bell{position:relative}.qftn-bell svg{width:20px;height:20px}.qftn-bell i{position:absolute;top:-4px;right:-4px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:#d4252f;color:#fff;font:800 10px/17px system-ui,sans-serif;font-style:normal;text-align:center;box-shadow:0 0 0 2px var(--bg,#fff);pointer-events:none}" +
    ".qftn-bell i:empty{display:none}.qftn-bell.ring svg{animation:qftnRing 1s ease 2}@keyframes qftnRing{0%,100%{transform:rotate(0)}20%{transform:rotate(16deg)}40%{transform:rotate(-14deg)}60%{transform:rotate(8deg)}80%{transform:rotate(-4deg)}}" +
    "#qftnBellC{flex:none;width:30px;height:30px;border-radius:7px;display:grid;place-items:center;border:0;background:transparent;color:inherit;cursor:pointer;padding:0}" +
    "#qftnSheet{position:fixed;inset:0;z-index:2147483300;display:flex;justify-content:flex-end;background:rgba(10,12,16,.45);animation:qftnFade .18s ease}" +
    "@keyframes qftnFade{from{opacity:0}}@keyframes qftnIn{from{transform:translateX(30px);opacity:0}}@keyframes qftnUp{from{transform:translateY(40px);opacity:0}}" +
    "#qftnSheet .p{width:min(420px,100%);height:100%;overflow-y:auto;background:#fbfaf7;color:#1a1a1f;box-shadow:-10px 0 40px rgba(0,0,0,.25);animation:qftnIn .22s ease;font:15px/1.45 'Source S','Source Sans 3',system-ui,sans-serif;padding-bottom:calc(20px + env(safe-area-inset-bottom))}" +
    "html[data-theme=dark] #qftnSheet .p{background:#12151c;color:#eef0f4}" +
    "#qftnSheet .h{position:sticky;top:0;display:flex;align-items:center;gap:10px;padding:calc(14px + env(safe-area-inset-top)) 16px 12px;background:inherit;border-bottom:1px solid rgba(127,127,127,.18);z-index:1}" +
    "#qftnSheet .h b{flex:1;font:700 19px/1.2 'Saira C','Saira Condensed',system-ui,sans-serif}" +
    "#qftnSheet .x{width:36px;height:36px;border-radius:10px;border:1px solid rgba(127,127,127,.25);background:transparent;color:inherit;font-size:20px;cursor:pointer}" +
    "#qftnSheet .st{margin:12px 14px;padding:12px;border-radius:14px;background:rgba(122,20,38,.07);border:1px solid rgba(122,20,38,.15)}" +
    "html[data-theme=dark] #qftnSheet .st{background:rgba(243,210,122,.07);border-color:rgba(243,210,122,.2)}" +
    "#qftnSheet .st p{margin:0 0 9px;font-size:14px}#qftnSheet .st .ok{color:#1f7a3f;font-weight:700}html[data-theme=dark] #qftnSheet .st .ok{color:#6fd08f}" +
    ".qftn-btn{border:0;border-radius:11px;padding:10px 14px;font:800 14px system-ui,sans-serif;cursor:pointer;background:#7a1426;color:#fff}.qftn-btn.g{background:#f3d27a;color:#2a1a02}.qftn-btn.l{background:transparent;color:inherit;border:1px solid rgba(127,127,127,.35)}" +
    "#qftnSheet .st,#qftnSheet .st *,#qftnSheet .ls,#qftnSheet .lh{box-sizing:border-box}#qftnSheet .st{display:block;width:auto;height:auto;place-items:initial;font-size:inherit;color:inherit}" +
    "#qftnSheet .st .ok{display:flex;align-items:center;gap:8px;font-size:14.5px}#qftnSheet .st .ok i{width:9px;height:9px;border-radius:50%;background:#1f9d55;box-shadow:0 0 0 4px rgba(31,157,85,.15);flex:none}" +
    "#qftnSheet .st .cq{margin:12px 0 4px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;opacity:.6}" +
    "#qftnSheet .cats{display:block;margin:6px -12px 0;background:#fff;border-top:1px solid rgba(127,127,127,.14);border-bottom:1px solid rgba(127,127,127,.14)}html[data-theme=dark] #qftnSheet .cats{background:#181c25}" +
    "#qftnSheet .cats label{display:flex;align-items:center;gap:12px;min-height:54px;padding:8px 14px;font-size:15px;font-weight:600;cursor:pointer;border-top:1px solid rgba(127,127,127,.12);margin:0}#qftnSheet .cats label:first-child{border-top:0}" +
    "#qftnSheet .cats .ci{flex:none;width:34px;height:34px;border-radius:10px;display:grid;place-items:center;font-size:17px;background:rgba(122,20,38,.08)}html[data-theme=dark] #qftnSheet .cats .ci{background:rgba(243,210,122,.1)}" +
    "#qftnSheet .cats .ct{flex:1;min-width:0;line-height:1.3}" +
    "#qftnSheet .cats input.sw{-webkit-appearance:none;appearance:none;flex:none;position:relative;width:46px;height:28px;margin:0;border-radius:999px;background:rgba(127,127,127,.35);transition:background .2s;cursor:pointer;outline:0}" +
    "#qftnSheet .cats input.sw::after{content:'';position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3);transition:transform .2s}" +
    "#qftnSheet .cats input.sw:checked{background:#1f9d55}#qftnSheet .cats input.sw:checked::after{transform:translateX(18px)}#qftnSheet[dir=rtl] .cats input.sw:checked::after,#qftnSheet .p[dir=rtl] .cats input.sw:checked::after{transform:translateX(18px)}" +
    "#qftnSheet .bt{display:flex;gap:10px;margin-top:14px}#qftnSheet .bt .qftn-btn{flex:1;padding:13px 14px;border-radius:12px;font-size:15px}" +
    "#qftnSheet .lh{margin:18px 16px 2px;font:800 12px/1.2 system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;opacity:.6}" +
    "#qftnSheet .ls{list-style:none;margin:0;padding:4px 8px}#qftnSheet .ls a{display:flex;gap:11px;padding:11px 8px;border-radius:12px;color:inherit;text-decoration:none;border-bottom:1px solid rgba(127,127,127,.12)}" +
    "#qftnSheet .ls a:hover{background:rgba(127,127,127,.08)}#qftnSheet .ls .e{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:rgba(127,127,127,.1)}" +
    "#qftnSheet .ls .n{flex:1;min-width:0}#qftnSheet .ls b{display:block;font-size:15px;line-height:1.3}#qftnSheet .ls span{display:block;font-size:13.5px;opacity:.8;margin-top:2px}#qftnSheet .ls small{display:block;font-size:12px;opacity:.6;margin-top:3px}" +
    "#qftnSheet .ls img{flex:none;width:86px;height:48px;object-fit:cover;border-radius:8px;align-self:center}" +
    "#qftnSheet .ls .new b::after{content:'';display:inline-block;width:8px;height:8px;border-radius:50%;background:#d4252f;margin-left:6px;vertical-align:middle}" +
    "#qftnSheet .em{padding:30px 16px;text-align:center;opacity:.7}" +
    "#qftnBan{position:fixed;right:18px;top:calc(62px + env(safe-area-inset-top));width:370px;max-width:calc(100vw - 20px);z-index:2147483050;display:flex;gap:12px;padding:14px 14px 16px;border-radius:14px;background:rgba(30,34,45,.86);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.08);box-shadow:0 18px 40px rgba(0,0,0,.45);color:#e8eaf0;font:14px/1.35 Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden;animation:qftnIn .32s cubic-bezier(.2,.9,.3,1.15)}" +
    "#qftnBan.out{opacity:0;transform:translateX(24px);transition:.28s}@keyframes qftnIn{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}" +
    "#qftnBan .ic{flex:none;width:38px;height:38px;border-radius:10px;overflow:hidden;display:grid;place-items:center;background:#7a1426;font-size:20px}#qftnBan .ic img{width:38px;height:38px;display:block}" +
    "#qftnBan .m{flex:1;min-width:0;padding-right:14px}#qftnBan .h{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#8b90a0;margin-bottom:3px}#qftnBan .h i{width:4px;height:4px;border-radius:50%;background:#555b6b}" +
    "#qftnBan .tt{display:block;font-weight:700;font-size:14.5px;color:#fff;line-height:1.3}#qftnBan .bd{display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;font-size:13px;color:#b5bac7;margin-top:3px;line-height:1.4}" +
    "#qftnBan .bt{display:flex;gap:8px;margin-top:10px}#qftnBan .bt button{border:0;cursor:pointer;padding:7px 13px;border-radius:8px;font:700 12.5px Inter,system-ui,sans-serif}#qftnBan .bt .g{background:#2962ff;color:#fff}#qftnBan .bt .g:hover{background:#1e53e5}#qftnBan .bt .l{background:rgba(255,255,255,.08);color:#d1d4dc}#qftnBan .bt .l:hover{background:rgba(255,255,255,.14)}" +
    "#qftnBan .x{position:absolute;right:8px;top:6px;background:none;border:0;color:#8b90a0;font-size:19px;line-height:1;cursor:pointer;padding:4px}#qftnBan .x:hover{color:#fff}" +
    "#qftnBan .bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:linear-gradient(90deg,#2962ff,#7aa2ff);transform-origin:left;animation:qftnBar 12s linear forwards}#qftnBan:hover .bar{animation-play-state:paused}@keyframes qftnBar{to{transform:scaleX(0)}}" +
    "@media(max-width:600px){#qftnBan{left:10px;right:10px;width:auto;margin:0 auto;top:calc(54px + env(safe-area-inset-top))}}body.qft-imm #qftnBan{display:none!important}" +
    "#qftnAsk{position:fixed;left:10px;right:10px;margin:0 auto;max-width:480px;bottom:calc(14px + env(safe-area-inset-bottom));z-index:2147483050;display:flex;align-items:center;gap:10px;padding:10px 10px 10px 12px;border-radius:16px;background:#7a1426;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.3);font:14px/1.35 'Source S','Source Sans 3',system-ui,sans-serif;animation:qftnUp .3s ease-out}" +
    "body.qft-in-app #qftnAsk{bottom:calc(78px + env(safe-area-inset-bottom))}body.qft-imm #qftnAsk,body:has(#qftInst) #qftnAsk{display:none!important}" +
    "#qftnAsk .e{font-size:22px;flex:none}#qftnAsk p{flex:1;margin:0;min-width:0}" +
    "#qftnAsk .x{background:transparent;border:0;color:#fff;font-size:20px;line-height:1;opacity:.8;cursor:pointer;padding:2px 4px;align-self:flex-start}" +
    "#qftnAsk{flex-wrap:wrap}#qftnAsk .r{display:flex;gap:8px;width:100%;justify-content:flex-end}#qftnAsk .qftn-btn.l{color:#fff;border-color:rgba(255,255,255,.4)}" +
    "[dir=rtl] #qftnSheet .p,.qftn-ur{font-family:'Noto Nastaliq Urdu','Jameel Noori Nastaleeq',serif;line-height:1.9}";
  d.head.appendChild(css);

  var BELL = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>';
  function mkBell(cls, id) { var b = d.createElement("button"); b.type = "button"; b.className = "qftn-bell " + (cls || ""); if (id) b.id = id; b.setAttribute("aria-label", T.title); b.innerHTML = BELL + "<i></i>"; b.onclick = function (e) { e.preventDefault(); e.stopPropagation(); openSheet(); }; return b; }

  /* ---------- bells in every header we know ---------- */
  function placeBells() {
    var top = d.querySelector("header.top #themeBtn, header.top .theme-btn");
    if (top && !d.getElementById("qftnBellS")) top.parentNode.insertBefore(mkBell("theme-btn", "qftnBellS"), top);
    var ab = d.querySelector("header.ab [data-act=theme]");
    if (ab && !d.getElementById("qftnBellA")) ab.parentNode.insertBefore(mkBell("ib", "qftnBellA"), ab);
    var bar = d.querySelector('#qftBar [data-q="theme"]');
    if (bar && !d.getElementById("qftnBellB")) bar.parentNode.insertBefore(mkBell("", "qftnBellB"), bar);
    var ch = d.querySelector("#qlc .qlc-act") || d.querySelector("#qlc .qlc-top");
    if (ch && !d.getElementById("qftnBellC")) { var b = mkBell("", "qftnBellC"); var th = ch.querySelector(".qlc-thb") || d.getElementById("qftTh"); th && th.parentNode === ch ? ch.insertBefore(b, th) : ch.appendChild(b); }
    paint();
  }
  function paint() {
    var n = unread(), bs = d.querySelectorAll(".qftn-bell i");
    for (var i = 0; i < bs.length; i++) { bs[i].textContent = n ? (n > 9 ? "9+" : String(n)) : ""; bs[i].parentNode.classList.toggle("ring", n > 0); }
  }

  /* ---------- push subscription ---------- */
  function ios() { return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  function standalone() { return matchMedia("(display-mode: standalone)").matches || navigator.standalone === true; }
  function canPush() { return "serviceWorker" in navigator && "PushManager" in window && "Notification" in window; }
  function b64(s) { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; var r = atob(s), a = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) a[i] = r.charCodeAt(i); return a; }
  function curSub() { if (!canPush()) return Promise.resolve(null); return navigator.serviceWorker.getRegistration("/").then(function (r) { return r ? r.pushManager.getSubscription() : null; }).catch(function () { return null; }); }
  function subscribe(src) {
    if (!canPush()) return Promise.reject(new Error(ios() && !standalone() ? T.ios : T.nosup));
    return Notification.requestPermission().then(function (p) {
      if (p !== "granted") throw new Error(T.blocked);
      return navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(function () { return navigator.serviceWorker.ready; });
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        if (s) return s;
        return rpc("get_push_key").then(function (k) { return reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(String(k)) }); });
      });
    }).then(function (s) {
      var j = s.toJSON();
      return rpc("save_guest_sub", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_topics: myTopics(), p_lang: UR ? "ur" : "en", p_src: src || (standalone() ? "app" : "web") }, true)
        .then(function () { ls.set("qftn-on", "1"); return s; });
    });
  }
  function unsubscribe() {
    return curSub().then(function (s) { if (!s) return; var ep = s.endpoint; return s.unsubscribe().catch(function () {}).then(function () { return rpc("del_guest_sub", { p_endpoint: ep }); }); })
      .then(function () { ls.set("qftn-on", "0"); });
  }
  function saveTopics(t) { ls.set("qftn-topics", JSON.stringify(t)); return curSub().then(function (s) { if (s) return rpc("set_sub_topics", { p_endpoint: s.endpoint, p_topics: t }); }); }

  /* ---------- inbox sheet ---------- */
  function openSheet() {
    closeSheet(); var w = d.createElement("div"); w.id = "qftnSheet"; w.setAttribute("role", "dialog"); w.setAttribute("aria-modal", "true"); w.setAttribute("aria-label", T.title);
    var s = seen();
    w.innerHTML = '<div class="p"' + (UR ? ' dir="rtl"' : "") + '><div class="h"><b>' + esc(T.title) + '</b><button class="x" type="button" aria-label="' + esc(T.close) + '">&times;</button></div><div class="st"></div><h3 class="lh">' + esc(UR ? "\u062d\u0627\u0644\u06cc\u06c1 \u0627\u0637\u0644\u0627\u0639\u0627\u062a" : "Recent notices") + '</h3><ul class="ls"></ul></div>';
    w.onclick = function (e) { if (e.target === w || e.target.closest(".x")) closeSheet(); };
    d.body.appendChild(w); d.addEventListener("keydown", escClose);
    var ul = w.querySelector(".ls");
    function list() {
      ul.innerHTML = items.length ? items.map(function (n) {
        return '<li><a href="' + esc(safeUrl(n.url)) + '" data-id="' + n.id + '"' + (/^https:\/\/(www\.|m\.)?youtu/.test(n.url) ? ' target="_blank" rel="noopener"' : "") + ' class="' + (n.id > s ? "new" : "") + '"><span class="e">' + (ICON[n.cat] || "\ud83d\udce2") + '</span><span class="n"><b>' + esc(n.title) + "</b>" + (n.body ? "<span>" + esc(n.body) + "</span>" : "") + "<small>" + ago(n.t) + "</small></span>" + (n.image ? '<img src="' + esc(n.image) + '" alt="" loading="lazy">' : "") + "</a></li>";
      }).join("") : '<li class="em">' + esc(T.empty) + "</li>";
    }
    list(); load(true).then(function () { list(); markSeen(); });
    markSeen(); status(w.querySelector(".st"));
  }
  function escClose(e) { if (e.key === "Escape") closeSheet(); }
  function closeSheet() { var w = d.getElementById("qftnSheet"); if (w) w.remove(); d.removeEventListener("keydown", escClose); }
  function status(box) {
    function cats() {
      var mine = myTopics();
      return '<div class="cats">' + CATS.map(function (c) { return '<label><span class="ci">' + c[1] + '</span><span class="ct">' + esc(UR ? c[3] : c[2]) + '</span><input type="checkbox" class="sw" value="' + c[0] + '"' + (mine.indexOf(c[0]) > -1 ? " checked" : "") + "></label>"; }).join("") + "</div>";
    }
    function draw(sub) {
      if (!canPush()) { box.innerHTML = "<p>" + esc(ios() && !standalone() ? T.ios : T.nosup) + "</p>"; return; }
      if (Notification.permission === "denied") { box.innerHTML = "<p>" + esc(T.blocked) + "</p>"; return; }
      if (sub && Notification.permission === "granted") {
        box.innerHTML = '<p class="ok"><i></i>' + esc(T.onNow) + '</p><p class="cq">' + esc(T.cats) + "</p>" + cats() + '<div class="bt"><button class="qftn-btn l" type="button" data-a="off">' + esc(T.off) + '</button><button class="qftn-btn" type="button" data-a="ok">' + esc(T.ok) + "</button></div>";
        box.querySelectorAll("input").forEach(function (i) { i.onchange = function () { var t = [].map.call(box.querySelectorAll("input:checked"), function (x) { return x.value; }); saveTopics(t).catch(function () {}); }; });
        box.querySelector('[data-a="off"]').onclick = function () { unsubscribe().then(function () { draw(null); }); };
        box.querySelector('[data-a="ok"]').onclick = function () { var b = this; b.disabled = true;
          var t = [].map.call(box.querySelectorAll("input:checked"), function (x) { return x.value; });
          saveTopics(t).then(function () { b.textContent = T.saved; setTimeout(closeSheet, 700); }).catch(function () { b.disabled = false; b.textContent = T.again; }); };
      } else {
        box.innerHTML = "<p>" + esc(T.pitch) + '</p><button class="qftn-btn" type="button" data-a="on">\ud83d\udd14 ' + esc(T.on) + "</button>";
        box.querySelector('[data-a="on"]').onclick = function () { var b = this; b.disabled = true;
          subscribe().then(function (s) { draw(s); }).catch(function (e) { b.disabled = false; var p = d.createElement("p"); p.style.margin = "8px 0 0"; p.textContent = e.message || T.err; box.appendChild(p); }); };
      }
    }
    curSub().then(draw);
  }

  /* ---------- banner for a fresh notice ---------- */
  function banner() {
    if (d.getElementById("qftnBan") || d.getElementById("qftnAsk") || d.getElementById("qftnSheet")) return;
    var b = ls.get("qftn-ban") || 0, n = items.filter(function (x) { return x.banner !== false && x.id > +b && x.id > seen() && Date.now() - new Date(x.t).getTime() < 48 * 3600e3; })[0];
    if (!n) return;
    /* Sample A (20 Dec 2026): dark glass card, top right; auto-hides after 12 s (pauses on hover) */
    var ago = function (t) { var m = Math.round((Date.now() - new Date(t).getTime()) / 60000); return m < 2 ? (UR ? "\u0627\u0628\u06be\u06cc" : "just now") : m < 60 ? m + " min" : Math.round(m / 60) + " h"; };
    var el = d.createElement("div"); el.id = "qftnBan"; el.setAttribute("role", "status"); el.setAttribute("aria-live", "polite");
    el.innerHTML = '<span class="ic"><img src="/logo-128.webp" alt="" width="38" height="38"></span><div class="m"><div class="h">Qazi Forex Tips <i></i> <span class="ag"></span></div><b class="tt"></b><span class="bd"></span>' +
      '<div class="bt"><button class="g" type="button">' + esc(T.open) + '</button><button class="l" type="button">' + esc(T.later || T.close) + '</button></div></div><button class="x" type="button" aria-label="' + esc(T.close) + '">&times;</button><span class="bar"></span>';
    el.querySelector(".ag").textContent = (ICON[n.cat] ? ICON[n.cat] + " " : "") + ago(n.t);
    el.querySelector(".tt").textContent = n.title; el.querySelector(".bd").textContent = n.body || ""; if (!n.body) el.querySelector(".bd").remove();
    ls.set("qftn-ban", String(n.id));
    var gone = false, off = function () { if (gone) return; gone = true; el.classList.add("out"); setTimeout(function () { el.remove(); }, 300); };
    el.querySelector(".x").onclick = off; el.querySelector(".l").onclick = off;
    el.querySelector(".bar").addEventListener("animationend", off);
    el.querySelector(".g").onclick = function () { off(); var u = safeUrl(n.url); if (/^https:\/\/(www\.|m\.)?youtu/.test(u)) window.open(u, "_blank", "noopener"); else location.href = u; };
    d.body.appendChild(el);
  }

  /* ---------- soft opt-in card (permission only after "Yes") ---------- */
  function ask() {
    if (!canPush() || Notification.permission !== "default" || ls.get("qftn-on") === "1") return;
    if (+(ls.get("qftn-ask-hide") || 0) > Date.now() || /chart|admin|academy-|qft-notify/.test(path)) return;
    var views = +(ls.get("qftn-views") || 0) + 1; ls.set("qftn-views", String(views)); if (views < 2) return;
    setTimeout(function () {
      if (d.getElementById("qftnBan") || d.getElementById("qftnAsk") || d.getElementById("qftInst") || d.getElementById("qftnSheet") || Notification.permission !== "default") return;
      var el = d.createElement("div"); el.id = "qftnAsk"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", T.on);
      el.innerHTML = '<span class="e">\ud83d\udd14</span><p' + (UR ? ' class="qftn-ur" dir="rtl"' : "") + ">" + esc(T.pitch) + '</p><button class="x" type="button" aria-label="' + esc(T.close) + '">&times;</button><div class="r"><button class="qftn-btn l" type="button" data-a="no">' + esc(T.later) + '</button><button class="qftn-btn g" type="button" data-a="yes">' + esc(T.yes) + "</button></div>";
      var later = function () { ls.set("qftn-ask-hide", String(Date.now() + 14 * 864e5)); el.remove(); };
      el.querySelector(".x").onclick = later; el.querySelector('[data-a="no"]').onclick = later;
      el.querySelector('[data-a="yes"]').onclick = function () { el.remove(); subscribe().then(function () { ls.set("qftn-ask-hide", String(Date.now() + 365 * 864e5)); }).catch(function () { ls.set("qftn-ask-hide", String(Date.now() + 30 * 864e5)); }); };
      d.body.appendChild(el);
    }, 12000);
  }

  /* keep this device's member link fresh: if notifications are on and the visitor is signed in, re-save once a day */
  function refreshLink() {
    if (!token() || +(ls.get("qftn-link") || 0) > Date.now()) return;
    curSub().then(function (s) { if (!s || Notification.permission !== "granted") return; var j = s.toJSON();
      rpc("save_guest_sub", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_topics: null }, true).then(function () { ls.set("qftn-link", String(Date.now() + 864e5)); ls.set("qftn-on", "1"); }).catch(function () {}); });
  }

  /* SMC setup alerts: once a day tell the server this device's choice again, so a renewed push address does not silently stop them */
  function refreshSetups() {
    var v; try { v = JSON.parse(ls.get("qft-setups") || "null"); } catch (e) {} if (!v || !v.on || +(ls.get("qftn-setups") || 0) > Date.now()) return;
    curSub().then(function (s) { if (!s || Notification.permission !== "granted") return; var j = s.toJSON();
      rpc("save_guest_sub", { p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth, p_topics: null }, true)
        .then(function () { return rpc("qft_setup_save", { p_endpoint: j.endpoint, p_syms: v.syms, p_tfs: v.tfs, p_kinds: v.kinds, p_cap: v.cap }); })
        .then(function () { ls.set("qftn-setups", String(Date.now() + 864e5)); }).catch(function () {}); });
  }

  /* one topic on/off from anywhere (19 Dec 2026: news alerts button on the app Home and News tab); subscribes this device if needed */
  function hasTopic(t) { return ls.get("qftn-on") === "1" && "Notification" in window && Notification.permission === "granted" && myTopics().indexOf(t) >= 0; }
  function topic(t, on) {
    var a = myTopics().filter(function (x) { return x !== t; }); if (on) a.push(t);
    ls.set("qftn-topics", JSON.stringify(a));
    return curSub().then(function (s) {
      if (s && ls.get("qftn-on") === "1") return rpc("set_sub_topics", { p_endpoint: s.endpoint, p_topics: a });
      if (on) return subscribe("news");
    });
  }
  window.QFTN = { open: openSheet, subscribe: subscribe, unsubscribe: unsubscribe, current: curSub, reload: function () { return load(true); }, hasTopic: hasTopic, topic: topic };
  function start() {
    var tries = 0, t = setInterval(function () { tries++; placeBells(); if (tries > 40) clearInterval(t); }, 300); /* headers, app bar and chart toolbar appear at different times */
    placeBells();
    if (ls.get("qftn-seen") === null) { /* first visit: older notices are not "new" */ ls.set("qftn-seen", "0"); ls.set("qftn-first", String(Date.now())); }
    load(false).then(function () {
      var first = +(ls.get("qftn-first") || 0);
      if (first && Date.now() - first < 5000) { var old = items.filter(function (n) { return Date.now() - new Date(n.t).getTime() > 3 * 864e5; }).reduce(function (a, n) { return Math.max(a, n.id); }, 0); ls.set("qftn-seen", String(old)); paint(); }
      setTimeout(banner, 1500);
    });
    ask(); refreshLink(); refreshSetups();
    if ("serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", function (e) { if (e.data && e.data.qftn) load(true); });
  }
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", start); else start();
})();
