/* QFT own ads (20 Dec 2026): small, closable promo cards (YouTube subscribe, FB group, WhatsApp, admission ...).
   Every option is set in qft-ads-admin.html and read from Supabase rpc qft_ads_live (cached 30 min per browser, shared by all tabs; hidden tabs do not ask).
   Loaded by app-shell.js after the page is idle. Never in iframes or admin pages, never while the user is drawing or dragging.
   window.QFTAD.card(ad) is also used by the admin page for the live preview. */
(function () {
  "use strict";
  var W = window, d = document;
  var SB = "https://ndnusskcokveqemgtlml.supabase.co/rest/v1/rpc/", KEY = "sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F";
  var path = location.pathname.replace(/^\/+/, "") || "index.html";
  var ADMIN = /(admin|qft-stats)/.test(path);
  var I = {
    yt: '<svg viewBox="0 0 24 24"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#ff0033"/><path d="M10 8.7v6.6l5.6-3.3z" fill="#fff"/></svg>',
    fb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1877f2"/><path d="M13.3 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3a16 16 0 0 0-1.8-.1c-1.8 0-3 1.1-3 3.1v1.8h-2v2.4h2v6z" fill="#fff"/></svg>',
    wa: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#25d366"/><path d="M12 5.6a6.4 6.4 0 0 0-5.5 9.7L5.7 18l2.8-.8A6.4 6.4 0 1 0 12 5.6zm3.7 9c-.2.4-.9.8-1.3.9-.3 0-.8.1-1.2-.1a8 8 0 0 1-4-3.4c-.3-.4-.7-1.1-.7-2s.5-1.4.7-1.6c.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4v.3l-.2.3-.3.3c-.1.1-.2.2-.1.4.1.2.5.9 1.1 1.4.8.7 1.4.9 1.6 1h.4l.6-.7c.1-.2.3-.1.4-.1l1.3.6c.2.1.3.1.3.2.1.1.1.5-.1 1z" fill="#fff"/></svg>',
    tg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#29a9eb"/><path d="M5.6 11.7l10.9-4.2c.5-.2 1 .1.8.9l-1.8 8.7c-.1.6-.5.8-1 .5l-2.8-2.1-1.4 1.3c-.1.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1l-6.6 4.1-2.8-.9c-.6-.2-.6-.6.1-.8z" fill="#fff"/></svg>',
    bell: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#f3b72a"/><path d="M12 6.2a3.6 3.6 0 0 0-3.6 3.6v2.6l-1.2 2h9.6l-1.2-2V9.8A3.6 3.6 0 0 0 12 6.2zm-1.5 9.4a1.5 1.5 0 0 0 3 0z" fill="#3a2600"/></svg>',
    gift: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#7a1426"/><path d="M7 10.5h10V13H7zm.8 2.5h8.4v4.5H7.8zM12 10.5v7M12 10.5c-1.6 0-3-.6-3-1.6s1.4-1.2 3 1.6c1.6-2.8 3-2.6 3-1.6s-1.4 1.6-3 1.6z" fill="none" stroke="#f3d27a" stroke-width="1.4"/></svg>',
    logo: '<img src="/logo-128.webp" alt="" width="44" height="44">'
  };
  /* white icons for the coloured side of the split banner (c = side colour) */
  function sideIc(n, c, url) {
    if (url) return '<img src="' + esc(url) + '" alt="" width="40" height="40">';
    var W = {
      yt: '<svg viewBox="0 0 24 24"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#fff"/><path d="M10 8.7v6.6l5.6-3.3z" fill="' + c + '"/></svg>',
      fb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M13.3 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3a16 16 0 0 0-1.8-.1c-1.8 0-3 1.1-3 3.1v1.8h-2v2.4h2v6z" fill="' + c + '"/></svg>',
      wa: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M12 5.6a6.4 6.4 0 0 0-5.5 9.7L5.7 18l2.8-.8A6.4 6.4 0 1 0 12 5.6zm3.7 9c-.2.4-.9.8-1.3.9-.3 0-.8.1-1.2-.1a8 8 0 0 1-4-3.4c-.3-.4-.7-1.1-.7-2s.5-1.4.7-1.6c.2-.2.4-.2.5-.2h.4c.1 0 .3 0 .4.3l.6 1.4v.3l-.2.3-.3.3c-.1.1-.2.2-.1.4.1.2.5.9 1.1 1.4.8.7 1.4.9 1.6 1h.4l.6-.7c.1-.2.3-.1.4-.1l1.3.6c.2.1.3.1.3.2.1.1.1.5-.1 1z" fill="' + c + '"/></svg>',
      tg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M5.6 11.7l10.9-4.2c.5-.2 1 .1.8.9l-1.8 8.7c-.1.6-.5.8-1 .5l-2.8-2.1-1.4 1.3c-.1.2-.3.3-.6.3l.2-2.9 5.3-4.8c.2-.2 0-.3-.3-.1l-6.6 4.1-2.8-.9c-.6-.2-.6-.6.1-.8z" fill="' + c + '"/></svg>',
      bell: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M12 6.2a3.6 3.6 0 0 0-3.6 3.6v2.6l-1.2 2h9.6l-1.2-2V9.8A3.6 3.6 0 0 0 12 6.2zm-1.5 9.4a1.5 1.5 0 0 0 3 0z" fill="' + c + '"/></svg>',
      gift: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M7 10.5h10V13H7zm.8 2.5h8.4v4.5H7.8zM12 10.5v7M12 10.5c-1.6 0-3-.6-3-1.6s1.4-1.2 3 1.6c1.6-2.8 3-2.6 3-1.6s-1.4 1.6-3 1.6z" fill="none" stroke="' + c + '" stroke-width="1.4"/></svg>',
      logo: '<img src="/logo-128.webp" alt="" width="40" height="40">'
    };
    return W[n] || "";
  }
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var safeUrl = function (u) { u = String(u || "").trim(); return /^(https?:\/\/|\/|mailto:|tel:)/i.test(u) && !/^\/\//.test(u) ? u : (u ? "https://" + u.replace(/^[a-z]+:/i, "") : "#"); };
  var isMob = function () { return matchMedia("(max-width: 820px)").matches || matchMedia("(pointer: coarse) and (max-width: 1100px)").matches; };

  var CSS = ".qad{position:fixed;z-index:2147483000;box-sizing:border-box;font:14px/1.3 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;border-radius:14px;box-shadow:0 14px 38px rgba(0,0,0,.32),0 0 0 1px rgba(255,255,255,.06) inset;overflow:visible;transition:opacity .28s ease,transform .32s cubic-bezier(.2,.9,.3,1.2);-webkit-tap-highlight-color:transparent}" +
    ".qad *{box-sizing:border-box}.qad.hid{opacity:0;transform:translateY(18px) scale(.97);pointer-events:none}.qad.fade.hid{transform:none}" +
    ".qad-in{display:flex;align-items:center;gap:11px;width:100%;padding:11px 12px 11px 11px;border-radius:14px;overflow:hidden;cursor:pointer;text-decoration:none;color:inherit;position:relative}" +
    ".qad-ic{flex:none;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;overflow:hidden}.qad-ic svg,.qad-ic img{width:44px;height:44px;display:block;object-fit:cover;border-radius:12px}" +
    ".qad-tx{flex:1;min-width:0}.qad-tx b{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;font-weight:800;line-height:1.25}.qad-tx span{display:-webkit-box;-webkit-line-clamp:2;line-height:1.3;-webkit-box-orient:vertical;overflow:hidden;font-size:12.5px;opacity:.86;margin-top:2px}" +
    ".qad-bt{flex:none;padding:8px 12px;border-radius:10px;font-weight:800;font-size:13px;white-space:nowrap;box-shadow:0 3px 10px rgba(0,0,0,.18)}" +
    ".qad-img{display:block;padding:0;line-height:0}.qad-img img{display:block;width:100%;height:auto;object-fit:cover;border-radius:14px}" +
    ".qad-tag{position:absolute;left:8px;top:-9px;z-index:2;font:700 10px/1 system-ui,sans-serif;letter-spacing:.4px;padding:3px 6px;border-radius:6px;background:#111827;color:#fff;opacity:.9;pointer-events:none}" +
    ".qad-x{position:absolute;right:-9px;top:-11px;z-index:3;width:26px;height:26px;border-radius:50%;border:0;display:grid;place-items:center;cursor:pointer;background:#1f2937;color:#fff;box-shadow:0 3px 10px rgba(0,0,0,.35);padding:0}" +
    ".qad-x svg{width:13px;height:13px}.qad-x:hover{background:#000}.qad-x:focus-visible,.qad-in:focus-visible{outline:2px solid #f3b72a;outline-offset:2px}" +
    ".qad-tm{position:absolute;left:0;bottom:0;height:3px;background:currentColor;opacity:.35;border-radius:0 3px 0 14px;transition:width linear}" +
    ".qad-sp{display:flex;align-items:stretch;padding:0;min-height:112px;background:#fff;color:#1a1d24}" +
    ".qad-sl{position:relative;flex:none;width:132px;display:grid;place-items:center;text-align:center;color:#fff;z-index:0}.qad-sl::after{content:'';position:absolute;right:-18px;top:0;bottom:0;width:36px;background:inherit;transform:skewX(-12deg);z-index:-1}" +
    ".qad-sl .qad-si{display:block;width:40px;height:40px;margin:0 auto 5px}.qad-sl .qad-si svg,.qad-sl .qad-si img{width:40px;height:40px;display:block;border-radius:50%}.qad-sl b{display:block;font:900 15px/1.05 system-ui,-apple-system,'Segoe UI',sans-serif;letter-spacing:.5px;white-space:pre-line;text-transform:uppercase;padding:0 6px}" +
    ".qad-sr{flex:1;min-width:0;padding:12px 16px 12px 30px;display:flex;flex-direction:column;justify-content:center}.qad-sr .qad-t{font-weight:900;font-size:15px;line-height:1.2;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.qad-sr .qad-d{font-size:12.5px;color:#5b616e;margin-top:3px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".qad-sr .qad-b{display:flex;align-items:center;gap:10px;margin-top:8px;min-width:0}.qad-sr .qad-c{flex:none;padding:7px 15px;border-radius:999px;font-weight:800;font-size:12.5px;color:#fff;box-shadow:0 3px 10px rgba(0,0,0,.15)}.qad-sr small{font-size:11.5px;color:#7a808c;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".qad-sp:hover .qad-c{filter:brightness(1.08)}@media (max-width:420px){.qad-sl{width:108px}.qad-sl b{font-size:13px}.qad-sp{min-height:100px}.qad-sr{padding:10px 12px 10px 26px}.qad-sr .qad-t{font-size:14px}}" +
    ".qad-th{display:flex;align-items:stretch;gap:12px;padding:10px;background:linear-gradient(135deg,#161b27,#1f2533);color:#e9ecf2;border:1px solid rgba(255,255,255,.08)}" +
    ".qad-tv{position:relative;flex:none;width:168px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#000;align-self:center;box-shadow:0 6px 18px rgba(0,0,0,.45)}.qad-tv img{width:100%;height:100%;object-fit:cover;display:block;transition:transform .5s ease}.qad-th:hover .qad-tv img{transform:scale(1.06)}" +
    ".qad-pl{position:absolute;left:50%;top:50%;width:42px;height:30px;margin:-15px 0 0 -21px;border-radius:9px;background:#ff0033;display:grid;place-items:center;box-shadow:0 4px 14px rgba(255,0,51,.55);animation:qadPulse 1.8s ease-in-out infinite}.qad-pl::after{content:'';border-left:12px solid #fff;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:3px}" +
    "@keyframes qadPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.12)}}.qad-du{position:absolute;right:5px;bottom:5px;padding:2px 5px;border-radius:4px;background:rgba(0,0,0,.82);color:#fff;font:700 10.5px/1.2 system-ui,sans-serif}" +
    ".qad-tr{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;padding-right:6px}.qad-pi{align-self:flex-start;padding:3px 8px;border-radius:999px;font:800 10px/1.2 system-ui,sans-serif;letter-spacing:.6px;text-transform:uppercase;color:#fff;margin-bottom:5px}" +
    ".qad-tr .qad-t{font-weight:900;font-size:14.5px;line-height:1.22;color:#fff;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.qad-tr .qad-d{font-size:12px;color:#aab1c0;margin-top:3px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}" +
    ".qad-tr .qad-c{align-self:flex-start;margin-top:8px;padding:6px 13px;border-radius:999px;font-weight:800;font-size:12.5px}.qad-th:hover .qad-c{filter:brightness(1.1)}" +
    "@media (max-width:420px){.qad-tv{width:128px}.qad-tr .qad-t{font-size:13.5px}.qad-th{gap:10px;padding:9px}}" +
    ".qad-in.qad-gw{overflow:visible}.qad-gw{position:relative;display:flex;align-items:center;gap:12px;padding:10px 12px 10px 10px;background:#fff;color:#14171f;border-radius:14px;isolation:isolate}" +
    ".qad-gw::before{content:'';position:absolute;inset:-2.5px;border-radius:16.5px;z-index:-2;background:conic-gradient(from var(--qa,0deg),#f3b72a,#ff3d57,#7a1426,#f3b72a);animation:qadSpin 4s linear infinite}.qad-gw::after{content:'';position:absolute;inset:0;border-radius:14px;background:#fff;z-index:-1}" +
    "@property --qa{syntax:'<angle>';inherits:false;initial-value:0deg}@keyframes qadSpin{to{--qa:360deg}}" +
    ".qad-gv{position:relative;flex:none;width:150px;aspect-ratio:16/9;border-radius:10px;overflow:hidden;background:#111}.qad-gv img{width:100%;height:100%;object-fit:cover;display:block}" +
    ".qad-gv .qad-du{position:absolute;right:5px;bottom:5px;padding:2px 5px;border-radius:4px;background:rgba(0,0,0,.82);color:#fff;font:700 10.5px/1.2 system-ui,sans-serif}" +
    ".qad-rb{position:absolute;left:6px;top:6px;padding:3px 7px;border-radius:5px;font:900 9.5px/1.2 system-ui,sans-serif;letter-spacing:.6px;color:#fff;text-transform:uppercase;box-shadow:0 2px 8px rgba(0,0,0,.35)}" +
    ".qad-gr{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center}.qad-gr .qad-ch{display:flex;align-items:center;gap:6px;font:600 11px/1.2 system-ui,sans-serif;color:#6b7280;margin-bottom:4px}.qad-gr .qad-ch img{width:16px;height:16px;border-radius:50%}" +
    ".qad-gr .qad-t{font-weight:900;font-size:14.5px;line-height:1.22;color:#111827;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.qad-gr .qad-d{font-size:12px;color:#4b5563;margin-top:3px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical;overflow:hidden}" +
    ".qad-gr .qad-c{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;margin-top:8px;padding:6px 14px;border-radius:8px;font-weight:800;font-size:12.5px;color:#fff;transition:gap .2s}.qad-gw:hover .qad-c{gap:10px}.qad-gr .qad-c::after{content:'\\2192'}" +
    "@media (max-width:420px){.qad-gv{width:120px}.qad-gr .qad-t{font-size:13.5px}}@media (prefers-reduced-motion:reduce){.qad-gw::before{animation:none}}" +
    ".qad-st{position:relative;display:flex;align-items:center;gap:11px;padding:8px 10px 8px 8px;background:linear-gradient(100deg,#0b1a33,#152d52 60%,#0b1a33);color:#fff;border:1px solid rgba(243,210,122,.35);overflow:hidden}" +
    ".qad-st::after{content:'';position:absolute;top:0;bottom:0;left:-40%;width:35%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.12),transparent);transform:skewX(-20deg);animation:qadShine 3.2s ease-in-out infinite;pointer-events:none}@keyframes qadShine{0%{left:-40%}60%,100%{left:120%}}" +
    ".qad-sv{position:relative;flex:none;width:96px;aspect-ratio:16/9;border-radius:8px;overflow:hidden;background:#000;box-shadow:0 0 0 1px rgba(243,210,122,.45)}.qad-sv img{width:100%;height:100%;object-fit:cover;display:block}" +
    ".qad-sm{flex:1;min-width:0;text-align:left}.qad-sk{display:block;white-space:nowrap;overflow:visible;font:800 10px/1.2 system-ui,sans-serif;letter-spacing:.7px;text-transform:uppercase;margin-bottom:3px}.qad-sm .qad-t{display:block;font-weight:900;font-size:14px;line-height:1.25;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.qad-sm .qad-d{display:block;font-size:11.5px;color:#b9c3d6;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".qad-sb{flex:none;display:flex;flex-direction:column;align-items:center;gap:3px;font:800 10.5px/1 system-ui,sans-serif;color:#f3d27a}.qad-sb i{width:38px;height:38px;border-radius:50%;background:#f3d27a;display:grid;place-items:center;box-shadow:0 0 0 0 rgba(243,210,122,.6);animation:qadRing 2s ease-out infinite}.qad-sb i::after{content:'';border-left:11px solid #1a1200;border-top:7px solid transparent;border-bottom:7px solid transparent;margin-left:3px}" +
    "@keyframes qadRing{0%{box-shadow:0 0 0 0 rgba(243,210,122,.6)}80%,100%{box-shadow:0 0 0 10px rgba(243,210,122,0)}}@media (max-width:420px){.qad-sv{width:84px}}@media (prefers-reduced-motion:reduce){.qad-st::after,.qad-sb i{animation:none}}" +
    "@media (prefers-reduced-motion:reduce){.qad{transition:opacity .2s}.qad.hid{transform:none}}";

  /* the card itself (also used by the admin preview) */
  function card(a, mob) {
    a = a || {};
    var bg = a.bg || "#7a1426", fg = a.fg || "#ffffff", bb = a.btnBg || "#f3d27a", bf = a.btnFg || "#2a1a02";
    var tag = a.tag === "" ? "" : (a.tag || "Ad");
    var ic = a.iconUrl ? '<img src="' + esc(a.iconUrl) + '" alt="" width="44" height="44" loading="lazy">' : (I[a.icon] || "");
    var inner;
    if (a.kind === "image" && (a.img || a.imgM)) {
      var src = mob && a.imgM ? a.imgM : a.img;
      inner = '<a class="qad-in qad-img" href="' + esc(safeUrl(a.link)) + '" rel="noopener"' + (a.newTab !== false ? ' target="_blank"' : "") + ' aria-label="' + esc(a.title || a.alt || "Advertisement") + '"><img src="' + esc(src) + '" alt="' + esc(a.alt || a.title || "") + '" style="max-height:' + (mob ? (a.hM || 96) : (a.hD || 120)) + 'px"></a>';
    } else if (a.design === "strip") {
      /* strip (31 Dec 2026): slim navy bar, gold edge, light sweep, small thumbnail, label + one-line title, ringing gold play button */
      var sm = String(a.link || "").match(/(?:youtu\.be\/|v=|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/), sth = a.thumb || (sm ? "https://i.ytimg.com/vi/" + sm[1] + "/mqdefault.jpg" : (a.img || ""));
      var lab = [a.side ? String(a.side).replace(/\|/g, " ") : "", a.dur || ""].filter(Boolean).join(" \u00b7 ");
      inner = '<a class="qad-in qad-st" href="' + esc(safeUrl(a.link)) + '" rel="noopener"' + (a.newTab !== false ? ' target="_blank"' : "") + ">" +
        '<span class="qad-sv">' + (sth ? '<img src="' + esc(sth) + '" alt="" loading="lazy" width="320" height="180">' : "") + "</span>" +
        '<span class="qad-sm">' + (lab ? '<span class="qad-sk" style="color:' + esc(a.sideBg || "#f3d27a") + '">' + esc(lab) + "</span>" : "") +
        '<span class="qad-t">' + esc(a.title || "") + "</span>" + (a.body ? '<span class="qad-d">' + esc(a.body) + "</span>" : "") + "</span>" +
        '<span class="qad-sb"><i></i>' + esc(a.btn || "Watch") + "</span>" +
        '<span class="qad-tm" style="width:0;color:#f3d27a"></span></a>';
    } else if (a.design === "glow") {
      /* glow card (30 Dec 2026): light card, spinning brand-colour border, thumbnail with corner ribbon, channel line, arrow button */
      var gm = String(a.link || "").match(/(?:youtu\.be\/|v=|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/), gt = a.thumb || (gm ? "https://i.ytimg.com/vi/" + gm[1] + "/mqdefault.jpg" : (a.img || ""));
      var gc = a.sideBg || "#7a1426";
      inner = '<a class="qad-in qad-gw" href="' + esc(safeUrl(a.link)) + '" rel="noopener"' + (a.newTab !== false ? ' target="_blank"' : "") + ">" +
        '<span class="qad-gv">' + (gt ? '<img src="' + esc(gt) + '" alt="" loading="lazy" width="320" height="180">' : "") + (a.side ? '<span class="qad-rb" style="background:' + esc(gc) + '">' + esc(String(a.side).replace(/\|/g, " ")) + "</span>" : "") + (a.dur ? '<span class="qad-du">' + esc(a.dur) + "</span>" : "") + "</span>" +
        '<span class="qad-gr"><span class="qad-ch"><img src="/logo-128.webp" alt="" width="16" height="16">' + esc(a.note || "Qazi Forex Tips") + "</span>" +
        '<span class="qad-t">' + esc(a.title || "") + "</span>" + (a.body ? '<span class="qad-d">' + esc(a.body) + "</span>" : "") +
        (a.btn ? '<span class="qad-c" style="background:' + esc(gc) + '">' + esc(a.btn) + "</span>" : "") + "</span>" +
        '<span class="qad-tm" style="width:0;color:' + esc(gc) + '"></span></a>';
    } else if (a.design === "thumb") {
      /* video thumbnail card (29 Dec 2026): real YouTube thumbnail + pulsing play, duration, pill, title, button */
      var vm = String(a.link || "").match(/(?:youtu\.be\/|v=|\/shorts\/|\/live\/)([A-Za-z0-9_-]{11})/), th = a.thumb || (vm ? "https://i.ytimg.com/vi/" + vm[1] + "/mqdefault.jpg" : (a.img || ""));
      var pc = a.sideBg || "#ff0033";
      inner = '<a class="qad-in qad-th" href="' + esc(safeUrl(a.link)) + '" rel="noopener"' + (a.newTab !== false ? ' target="_blank"' : "") + ">" +
        '<span class="qad-tv">' + (th ? '<img src="' + esc(th) + '" alt="" loading="lazy" width="320" height="180">' : "") + '<span class="qad-pl"></span>' + (a.dur ? '<span class="qad-du">' + esc(a.dur) + "</span>" : "") + "</span>" +
        '<span class="qad-tr">' + (a.side ? '<span class="qad-pi" style="background:' + esc(pc) + '">' + esc(String(a.side).replace(/\|/g, " ")) + "</span>" : "") +
        '<span class="qad-t">' + esc(a.title || "") + "</span>" + (a.body ? '<span class="qad-d">' + esc(a.body) + "</span>" : "") +
        (a.btn ? '<span class="qad-c" style="background:' + esc(a.btnBg || "#f3d27a") + ";color:" + esc(a.btnFg || "#1a1200") + '">' + esc(a.btn) + "</span>" : "") + "</span>" +
        '<span class="qad-tm" style="width:0;color:' + esc(pc) + '"></span></a>';
    } else if ((a.design || "split") === "split") {
      var sc = a.sideBg || a.btnBg || "#7a1426", side = a.side || "FREE";
      inner = '<a class="qad-in qad-sp" href="' + esc(safeUrl(a.link)) + '" rel="noopener"' + (a.newTab !== false ? ' target="_blank"' : "") + ">" +
        '<span class="qad-sl" style="background:' + esc(sc) + '"><span><span class="qad-si">' + sideIc(a.icon, esc(sc), a.iconUrl) + "</span><b>" + esc(side).replace(/\\n|\|/g, "\n") + "</b></span></span>" +
        '<span class="qad-sr"><span class="qad-t">' + esc(a.title || "") + "</span>" + (a.body ? '<span class="qad-d">' + esc(a.body) + "</span>" : "") +
        '<span class="qad-b">' + (a.btn ? '<span class="qad-c" style="background:' + esc(a.btnBg || sc) + ";color:" + esc(a.btnFg || "#fff") + '">' + esc(a.btn) + "</span>" : "") + (a.note ? "<small>" + esc(a.note) + "</small>" : "") + "</span></span>" +
        '<span class="qad-tm" style="width:0;color:' + esc(sc) + '"></span></a>';
    } else {
      inner = '<a class="qad-in" href="' + esc(safeUrl(a.link)) + '" rel="noopener"' + (a.newTab !== false ? ' target="_blank"' : "") + ' style="background:' + esc(bg) + ";color:" + esc(fg) + '">' +
        (ic ? '<span class="qad-ic">' + ic + "</span>" : "") +
        '<span class="qad-tx"><b>' + esc(a.title || "") + "</b>" + (a.body ? "<span>" + esc(a.body) + "</span>" : "") + "</span>" +
        (a.btn ? '<span class="qad-bt" style="background:' + esc(bb) + ";color:" + esc(bf) + '">' + esc(a.btn) + "</span>" : "") +
        '<span class="qad-tm" style="width:0"></span></a>';
    }
    return (tag ? '<span class="qad-tag">' + esc(tag) + "</span>" : "") + inner +
      '<button class="qad-x" type="button" aria-label="Close ad"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  }
  function css() { if (!d.getElementById("qadCss")) { var s = d.createElement("style"); s.id = "qadCss"; s.textContent = CSS; d.head.appendChild(s); } }
  W.QFTAD = { card: card, css: css };
  if (ADMIN || W.top !== W) return;

  /* ---------- where am I ---------- */
  var inApp = !!W.__qftInApp || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  var page = /^chart\.html$/.test(path) ? "chart" : /^qft-app/.test(path) ? "app" : /^(index\.html)?$/.test(path) ? "home" : "site";
  function signedIn() { try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (/^sb-.*-auth-token$/.test(k) && localStorage.getItem(k)) return true; } } catch (e) {} return false; }
  function pathMatch(list) {
    return String(list || "").split(/[\s,]+/).some(function (p) { p = p.replace(/^\/+/, ""); if (!p) return false; if (p.indexOf("*") >= 0) return new RegExp("^" + p.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$").test(path); return p === path; });
  }
  function fits(a) {
    var wh = a.where || { chart: true, app: true };
    if (pathMatch(a.skip)) return false;
    var ok = !!wh[page] || (inApp && wh.app && page !== "chart") || pathMatch(a.paths);
    if (!ok) return false;
    var who = a.who || "all", si = signedIn();
    if ((who === "guest" && si) || (who === "user" && !si)) return false;
    var dev = a.dev || "all", m = isMob();
    if ((dev === "mobile" && !m) || (dev === "desktop" && m)) return false;
    if (a.kind === "image" && !(a.img || a.imgM)) return false;
    return true;
  }

  /* ---------- counters (tab session + today) ---------- */
  var ss = { get: function (k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var lsx = { get: function (k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
  var today = function () { var t = new Date(); return t.getFullYear() + "-" + (t.getMonth() + 1) + "-" + t.getDate(); };
  var S = ss.get("qad-s") || { t0: Date.now(), last: 0, n: 0, per: {} };
  ss.set("qad-s", S);
  var D = lsx.get("qad-d") || {}; if (D.day !== today()) D = { day: today(), n: 0, per: {}, clk: D.clk || {}, cls: D.cls || {} };
  function save() { ss.set("qad-s", S); lsx.set("qad-d", D); }

  function hit(id, k) {
    if (!id) return;
    try { fetch(SB + "qft_ad_hit", { method: "POST", keepalive: true, headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_id: id, p_kind: k }) }); } catch (e) {}
  }

  /* ---------- is the user busy? (drawing, dragging, typing, a dialog open) ---------- */
  var down = false, lastAct = 0;
  ["pointerdown", "touchstart"].forEach(function (e) { d.addEventListener(e, function () { down = true; lastAct = Date.now(); }, { passive: true, capture: true }); });
  ["pointerup", "pointercancel", "touchend"].forEach(function (e) { d.addEventListener(e, function () { down = false; lastAct = Date.now(); }, { passive: true, capture: true }); });
  d.addEventListener("pointermove", function (e) { if (e.buttons) lastAct = Date.now(); }, { passive: true, capture: true });
  d.addEventListener("wheel", function () { lastAct = Date.now(); }, { passive: true, capture: true });
  function vis(el) { if (!el) return false; var r = el.getBoundingClientRect(), cs = getComputedStyle(el); return r.width > 0 && r.height > 0 && cs.visibility !== "hidden" && cs.display !== "none"; }
  function busy() {
    if (d.hidden || down || Date.now() - lastAct < 3000) return true;
    var ae = d.activeElement; if (ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) || (ae && ae.isContentEditable)) return true;
    var m = d.querySelector('[aria-modal="true"], dialog[open], .qlc-wel, .qlc-pf, #qftnSheet, #qftInstHelp');
    if (m && vis(m)) return true;
    return false;
  }

  /* ---------- show / hide ---------- */
  var box = null, timer = 0;
  function place(el, a, mob) {
    /* sit above our own bottom bars (app tabs, install bar, notification banner) */
    var tabH = 0, vh = innerHeight;
    ["qftTab", "qftInst", "qftnBan", "qftnAsk"].forEach(function (id) { var e = d.getElementById(id); if (vis(e)) { var r = e.getBoundingClientRect(); if (r.bottom > vh - 40 && r.top > vh / 2) tabH = Math.max(tabH, vh - r.top); } });
    var dy = +a.dy || 0;
    if (mob) {
      var base = Math.max(tabH ? tabH + 10 : 0, page === "chart" ? 58 : 12);
      el.style.left = "10px"; el.style.right = "10px"; el.style.width = "auto"; el.style.maxWidth = "460px"; el.style.margin = "0 auto";
      if (a.mpos === "top") { el.style.top = "calc(env(safe-area-inset-top,0px) + " + (60 + dy) + "px)"; el.style.bottom = "auto"; }
      else { el.style.bottom = "calc(env(safe-area-inset-bottom,0px) + " + (base + dy) + "px)"; el.style.top = "auto"; }
    } else {
      var sp = a.kind !== "image" && ((a.design || "split") === "split" || a.design === "thumb" || a.design === "glow" || a.design === "strip"), w = a.kind === "image" ? (+a.wD || 330) : sp ? (a.size === "l" ? 480 : a.size === "s" ? 380 : 420) : (a.size === "l" ? 400 : a.size === "s" ? 300 : 350);
      el.style.width = w + "px";
      var side = page === "chart" ? 58 : 18, bot = Math.max(page === "chart" ? 66 : 20, tabH ? tabH + 12 : 0) + dy, p = a.pos || "bl";
      el.style.bottom = bot + "px"; el.style.top = "auto";
      if (p === "br") { el.style.right = (page === "chart" ? 74 : 18) + "px"; el.style.left = "auto"; }
      else if (p === "bc") { el.style.left = "50%"; el.style.marginLeft = (-w / 2) + "px"; el.style.right = "auto"; }
      else { el.style.left = side + "px"; el.style.right = "auto"; }
    }
  }
  function close(how) {
    if (!box) return;
    var b = box, id = +b.dataset.id; box = null; clearTimeout(timer);
    b.classList.add("hid"); setTimeout(function () { b.remove(); }, 400);
    d.removeEventListener("keydown", onKey);
    if (how === "x") { hit(id, "close"); D.cls[id] = Date.now(); save(); }
  }
  function onKey(e) { if (e.key === "Escape") close("x"); }
  function show(item, test) {
    var a = item.ad || {}, mob = isMob();
    css();
    var el = d.createElement("aside"); el.className = "qad hid" + (a.anim === "fade" ? " fade" : ""); el.dataset.id = item.id || 0;
    el.setAttribute("aria-label", "Advertisement"); el.setAttribute("role", "complementary");
    el.innerHTML = card(a, mob); place(el, a, mob); d.body.appendChild(el); box = el;
    el.querySelector(".qad-x").addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); close("x"); });
    el.querySelector(".qad-in").addEventListener("click", function () { if (!test) { hit(item.id, "click"); D.clk[item.id] = Date.now(); save(); } setTimeout(function () { close("click"); }, 60); });
    d.addEventListener("keydown", onKey);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.remove("hid"); }); });
    var ac = +a.autoClose || 0;
    if (ac > 0) {
      var tm = el.querySelector(".qad-tm"); if (tm) { tm.style.transitionDuration = ac + "s"; requestAnimationFrame(function () { tm.style.width = "100%"; }); }
      timer = setTimeout(function () { close("auto"); }, ac * 1000);
    }
    if (!test) {
      hit(item.id, "view");
      var now = Date.now(), p = S.per[item.id] || { n: 0, last: 0 };
      p.n++; p.last = now; S.per[item.id] = p; S.n++; S.last = now; D.n++; D.per[item.id] = (D.per[item.id] || 0) + 1; save();
    }
  }

  /* ---------- the loop ---------- */
  var LIVE = null;
  function load() {
    var c = lsx.get("qad-live"), age = c ? Date.now() - c.t : -1;
    if (c && c.v && age >= 0 && age < 1800000) { LIVE = c.v; return Promise.resolve(); }
    if (document.hidden) { if (c && c.v && !LIVE) LIVE = c.v; return Promise.resolve(); }
    return fetch(SB + "qft_ads_live", { method: "POST", headers: { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: "{}" })
      .then(function (r) { return r.ok ? r.json() : null; }).then(function (v) { if (v) { LIVE = v; lsx.set("qad-live", { t: Date.now(), v: v }); } }).catch(function () {});
  }
  function pick() {
    if (!LIVE || !LIVE.ads || !LIVE.ads.length) return null;
    var g = LIVE.settings || {}, now = Date.now();
    if (g.on === false) return null;
    if (g.maxSession > 0 && S.n >= g.maxSession) return null;
    if (g.maxDay > 0 && D.n >= g.maxDay) return null;
    if (S.last && now - S.last < (+g.gap || 0) * 60000) return null;
    var ok = LIVE.ads.filter(function (it) {
      var a = it.ad || {}, p = S.per[it.id] || { n: 0, last: 0 };
      if (!fits(a)) return false;
      if (now - S.t0 < (a.first == null ? 60 : +a.first) * 1000) return false;
      var ms = a.maxSession == null ? 3 : +a.maxSession; if (ms > 0 && p.n >= ms) return false;
      var md = +a.maxDay || 0; if (md > 0 && (D.per[it.id] || 0) >= md) return false;
      if (p.last && now - p.last < (a.every == null ? 5 : +a.every) * 60000) return false;
      var cd = a.clickDays == null ? 7 : +a.clickDays; if (cd > 0 && D.clk[it.id] && now - D.clk[it.id] < cd * 86400000) return false;
      var xd = +a.closeHours || 0; if (xd > 0 && D.cls[it.id] && now - D.cls[it.id] < xd * 3600000) return false;
      return true;
    });
    if (!ok.length) return null;
    var tot = ok.reduce(function (s, it) { return s + (+it.w || 1); }, 0), r = Math.random() * tot;
    for (var i = 0; i < ok.length; i++) { r -= (+ok[i].w || 1); if (r <= 0) return ok[i]; }
    return ok[0];
  }
  function tick() {
    if (!box && !busy()) { var it = pick(); if (it) show(it); }
    setTimeout(tick, 5000);
  }

  /* test from the admin panel: /chart.html?qadtest=1 shows the ad saved in localStorage qad-test after 2 s */
  if (/[?&]qadtest=1/.test(location.search)) {
    var t = lsx.get("qad-test"); if (t) setTimeout(function () { show({ id: 0, ad: t }, true); }, 2000);
    return;
  }
  load().then(function () { setTimeout(tick, 3000); });
  setInterval(load, 300000); /* only looks at the cache unless it is 30 min old */
  document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
})();
