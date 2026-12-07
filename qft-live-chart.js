/* QFT Live Market chart (qaziforextips.com)
   Charts: TradingView Lightweight Charts(TM) v5 (Apache-2.0, attribution logo kept on the chart).
   Data: Binance public market data (no key). History = REST klines, live = aggTrade WebSocket (every trade, real time).
   Gold: PAXG/USDT candles aligned to the Kitco XAU spot price (same method as the home page chart). */
(function () {
  "use strict";
  var LC = window.LightweightCharts, root = document.getElementById("qlc");
  if (!LC || !root) return;

  var SYMS = [
    { id: "XAUUSD", name: "Gold · XAU/USD", bin: "PAXGUSDT", gold: true, dp: 2 },
    { id: "BTCUSD", name: "Bitcoin · BTC/USD", bin: "BTCUSDT", dp: 2 },
    { id: "ETHUSD", name: "Ethereum · ETH/USD", bin: "ETHUSDT", dp: 2 },
    { id: "SOLUSD", name: "Solana · SOL/USD", bin: "SOLUSDT", dp: 2 },
    { id: "BNBUSD", name: "BNB · BNB/USD", bin: "BNBUSDT", dp: 2 },
    { id: "XRPUSD", name: "XRP · XRP/USD", bin: "XRPUSDT", dp: 4 },
    { id: "DOGEUSD", name: "Dogecoin · DOGE/USD", bin: "DOGEUSDT", dp: 5 }
  ];
  var NAMES = { BTC: "Bitcoin", ETH: "Ethereum", SOL: "Solana", BNB: "BNB", XRP: "XRP", DOGE: "Dogecoin", ADA: "Cardano", TRX: "TRON", LINK: "Chainlink", AVAX: "Avalanche", DOT: "Polkadot", LTC: "Litecoin", BCH: "Bitcoin Cash", SHIB: "Shiba Inu", PEPE: "Pepe", TON: "Toncoin", SUI: "Sui", NEAR: "NEAR", UNI: "Uniswap", XLM: "Stellar", ATOM: "Cosmos", APT: "Aptos", ARB: "Arbitrum", OP: "Optimism", FIL: "Filecoin", ICP: "Internet Computer", ETC: "Ethereum Classic", HBAR: "Hedera", AAVE: "Aave", INJ: "Injective", TAO: "Bittensor", WLD: "Worldcoin", FET: "Fetch.ai", RENDER: "Render", HYPE: "Hyperliquid", ZEC: "Zcash", TRUMP: "Official Trump", ENA: "Ethena", SEI: "Sei", TIA: "Celestia", BONK: "Bonk", FLOKI: "Floki", WIF: "dogwifhat", ALGO: "Algorand", VET: "VeChain", SAND: "The Sandbox", MANA: "Decentraland", AXS: "Axie Infinity", GALA: "Gala", DASH: "Dash", NEO: "NEO", XTZ: "Tezos", EGLD: "MultiversX", KSM: "Kusama", QNT: "Quant", CAKE: "PancakeSwap", CRV: "Curve", LDO: "Lido DAO", MKR: "Maker", ONDO: "Ondo", JUP: "Jupiter", PENDLE: "Pendle", STX: "Stacks", IMX: "Immutable", GRT: "The Graph", RUNE: "THORChain", POL: "Polygon", CHZ: "Chiliz", ENS: "ENS", COMP: "Compound", SNX: "Synthetix", YFI: "yearn.finance", "1INCH": "1inch", LUNC: "Terra Classic", LUNA: "Terra" };
  function mk(b, dp) { return { id: b + "USD", name: (NAMES[b] || b) + " · " + b + "/USD", bin: b + "USDT", dp: dp == null ? 4 : dp, base: b }; }
  var listLoaded = false;
  /* Forex, metals, indices and energy: shown with TradingView's free licensed Advanced Chart widget
     (free crypto/gold data sources cannot be shown publicly for these markets). [id, TradingView symbol, name, group] */
  var TVSYMS = [
    ["EURUSD", "OANDA:EURUSD", "Euro / US Dollar", "fx"], ["GBPUSD", "OANDA:GBPUSD", "British Pound / US Dollar", "fx"], ["USDJPY", "OANDA:USDJPY", "US Dollar / Japanese Yen", "fx"],
    ["USDCHF", "OANDA:USDCHF", "US Dollar / Swiss Franc", "fx"], ["AUDUSD", "OANDA:AUDUSD", "Australian Dollar / US Dollar", "fx"], ["USDCAD", "OANDA:USDCAD", "US Dollar / Canadian Dollar", "fx"],
    ["NZDUSD", "OANDA:NZDUSD", "New Zealand Dollar / US Dollar", "fx"], ["EURJPY", "OANDA:EURJPY", "Euro / Japanese Yen", "fx"], ["GBPJPY", "OANDA:GBPJPY", "British Pound / Japanese Yen", "fx"],
    ["EURGBP", "OANDA:EURGBP", "Euro / British Pound", "fx"], ["AUDJPY", "OANDA:AUDJPY", "Australian Dollar / Japanese Yen", "fx"], ["EURAUD", "OANDA:EURAUD", "Euro / Australian Dollar", "fx"],
    ["EURCHF", "OANDA:EURCHF", "Euro / Swiss Franc", "fx"], ["EURCAD", "OANDA:EURCAD", "Euro / Canadian Dollar", "fx"], ["EURNZD", "OANDA:EURNZD", "Euro / New Zealand Dollar", "fx"],
    ["GBPAUD", "OANDA:GBPAUD", "British Pound / Australian Dollar", "fx"], ["GBPCAD", "OANDA:GBPCAD", "British Pound / Canadian Dollar", "fx"], ["GBPCHF", "OANDA:GBPCHF", "British Pound / Swiss Franc", "fx"],
    ["GBPNZD", "OANDA:GBPNZD", "British Pound / New Zealand Dollar", "fx"], ["AUDCAD", "OANDA:AUDCAD", "Australian Dollar / Canadian Dollar", "fx"], ["AUDNZD", "OANDA:AUDNZD", "Australian Dollar / New Zealand Dollar", "fx"],
    ["AUDCHF", "OANDA:AUDCHF", "Australian Dollar / Swiss Franc", "fx"], ["CADJPY", "OANDA:CADJPY", "Canadian Dollar / Japanese Yen", "fx"], ["CHFJPY", "OANDA:CHFJPY", "Swiss Franc / Japanese Yen", "fx"],
    ["NZDJPY", "OANDA:NZDJPY", "New Zealand Dollar / Japanese Yen", "fx"], ["CADCHF", "OANDA:CADCHF", "Canadian Dollar / Swiss Franc", "fx"], ["USDTRY", "OANDA:USDTRY", "US Dollar / Turkish Lira", "fx"],
    ["USDPKR", "FX_IDC:USDPKR", "US Dollar / Pakistani Rupee", "fx"], ["USDINR", "FX_IDC:USDINR", "US Dollar / Indian Rupee", "fx"],
    ["XAUUSDSPOT", "OANDA:XAUUSD", "Gold spot (broker feed)", "metal"], ["XAGUSD", "OANDA:XAGUSD", "Silver / US Dollar", "metal"], ["XPTUSD", "OANDA:XPTUSD", "Platinum / US Dollar", "metal"],
    ["USOIL", "TVC:USOIL", "WTI Crude Oil", "energy"], ["UKOIL", "TVC:UKOIL", "Brent Crude Oil", "energy"],
    ["DXY", "CAPITALCOM:DXY", "US Dollar Index", "index"], ["US30", "OANDA:US30USD", "Dow Jones 30", "index"], ["NAS100", "OANDA:NAS100USD", "Nasdaq 100", "index"],
    ["SPX500", "OANDA:SPX500USD", "S&P 500", "index"], ["GER40", "OANDA:DE30EUR", "Germany 40 (DAX)", "index"], ["UK100", "OANDA:UK100GBP", "UK 100 (FTSE)", "index"], ["JPN225", "OANDA:JP225USD", "Japan 225 (Nikkei)", "index"]
  ].map(function (x) { return { id: x[0], tv: x[1], name: x[2] + " · " + x[0], grp: x[3] }; });
  /* [id, nominal seconds, label, Binance interval, months per bar (0 = fixed length), name, group] */
  var TFS = [
    ["1m", 60, "1m", "1m", 0, "1 minute", "min"], ["3m", 180, "3m", "3m", 0, "3 minutes", "min"], ["5m", 300, "5m", "5m", 0, "5 minutes", "min"],
    ["15m", 900, "15m", "15m", 0, "15 minutes", "min"], ["30m", 1800, "30m", "30m", 0, "30 minutes", "min"],
    ["1h", 3600, "1H", "1h", 0, "1 hour", "hr"], ["2h", 7200, "2H", "2h", 0, "2 hours", "hr"], ["4h", 14400, "4H", "4h", 0, "4 hours", "hr"],
    ["6h", 21600, "6H", "6h", 0, "6 hours", "hr"], ["8h", 28800, "8H", "8h", 0, "8 hours", "hr"], ["12h", 43200, "12H", "12h", 0, "12 hours", "hr"],
    ["1d", 86400, "1D", "1d", 0, "1 day", "day"], ["3d", 259200, "3D", "3d", 0, "3 days", "day"], ["1w", 604800, "1W", "1w", 0, "1 week", "day"],
    ["1M", 2629800, "1M", "1M", 1, "1 month", "mon"], ["3M", 7889400, "3M", "1M", 3, "3 months", "mon"], ["6M", 15778800, "6M", "1M", 6, "6 months", "mon"],
    ["1Y", 31557600, "1Y", "1M", 12, "1 year", "mon"]
  ];
  var QUICK = ["1m", "5m", "15m", "1h", "4h"];
  /* candle start for a time (seconds), matching Binance: weeks start Monday, 3-day bars are offset by one day, months are calendar months */
  function bucket(sec) {
    if (tf[4]) { var d = new Date(sec * 1000), m = d.getUTCMonth(); return Date.UTC(d.getUTCFullYear(), m - (m % tf[4]), 1) / 1000; }
    if (tf[0] === "1w") return Math.floor((sec - 345600) / 604800) * 604800 + 345600;
    if (tf[0] === "3d") return Math.floor((sec - 86400) / 259200) * 259200 + 86400;
    return Math.floor(sec / tf[1]) * tf[1];
  }
  function nextB(t) { if (tf[4]) { var d = new Date(t * 1000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + tf[4], 1) / 1000; } return t + tf[1]; }
  function aggregate(bars) { /* 1M bars -> 3M / 6M / 1Y bars */
    if (tf[4] <= 1) return bars; var out = [];
    bars.forEach(function (b) { var k = bucket(b.time), o = out[out.length - 1];
      if (o && o.time === k) { o.high = Math.max(o.high, b.high); o.low = Math.min(o.low, b.low); o.close = b.close; o.vol += b.vol; }
      else out.push({ time: k, open: b.open, high: b.high, low: b.low, close: b.close, vol: b.vol }); });
    return out;
  }
  function rowsToBars(rows) { return aggregate(rows.map(function (x) { return { time: x[0] / 1000, open: +x[1], high: +x[2], low: +x[3], close: +x[4], vol: +x[5] }; })); }
  var REST = ["https://data-api.binance.vision", "https://api.binance.com"];
  var WSS = ["wss://data-stream.binance.vision/ws/", "wss://stream.binance.com:9443/ws/"];

  /* ---------- language (tooltips + labels) ---------- */
  var L = {
    en: { cursor: "Cursor", trend: "Trend line", hline: "Horizontal line", rect: "Rectangle", fib: "Fib retracement", long: "Long position", short: "Short position", ray: "Ray (extended trend line)", hray: "Horizontal ray", vline: "Vertical line", measure: "Price range / measure", del: "Delete selected (Del)", clear: "Clear all drawings", ind: "Indicators", shot: "Save chart picture", full: "Full screen", live: "LIVE", recon: "Reconnecting…", closed: "Gold closed (weekend)", load: "Loading…", ch24: "24h", tip: "Pick a tool on the left, then click on the chart. Drag a drawing to move it." },
    ur: { cursor: "کرسر", trend: "ٹرینڈ لائن", hline: "ہوریزونٹل لائن", rect: "ریکٹینگل باکس", fib: "فبوناچی ریٹریسمنٹ", long: "لانگ (بائے) پوزیشن", short: "شارٹ (سیل) پوزیشن", ray: "رے (آگے تک جانے والی ٹرینڈ لائن)", hray: "ہوریزونٹل رے", vline: "ورٹیکل لائن", measure: "پرائس رینج ناپیں", del: "منتخب ڈرائنگ ڈیلیٹ کریں", clear: "تمام ڈرائنگ صاف کریں", ind: "انڈیکیٹرز", shot: "چارٹ کی تصویر محفوظ کریں", full: "فل سکرین", live: "لائیو", recon: "دوبارہ کنیکٹ ہو رہا ہے…", closed: "گولڈ مارکیٹ بند (ویک اینڈ)", load: "لوڈ ہو رہا ہے…", ch24: "24 گھنٹے", tip: "بائیں طرف سے ٹول چنیں، پھر چارٹ پر کلک کریں۔ ڈرائنگ کو کھینچ کر ہلا سکتے ہیں۔" },
    hi: { cursor: "कर्सर", trend: "ट्रेंड लाइन", hline: "हॉरिज़ॉन्टल लाइन", rect: "रेक्टेंगल", fib: "फिबोनाची रिट्रेसमेंट", long: "लॉन्ग (बाय) पोज़िशन", short: "शॉर्ट (सेल) पोज़िशन", ray: "रे (आगे बढ़ती ट्रेंड लाइन)", hray: "हॉरिज़ॉन्टल रे", vline: "वर्टिकल लाइन", measure: "प्राइस रेंज मापें", del: "चुनी ड्रॉइंग डिलीट करें", clear: "सारी ड्रॉइंग हटाएँ", ind: "इंडिकेटर", shot: "चार्ट की फोटो सेव करें", full: "फुल स्क्रीन", live: "लाइव", recon: "फिर से कनेक्ट हो रहा है…", closed: "गोल्ड मार्केट बंद (वीकेंड)", load: "लोड हो रहा है…", ch24: "24 घंटे", tip: "बाईं ओर से टूल चुनें, फिर चार्ट पर क्लिक करें। ड्रॉइंग को खींचकर हिला सकते हैं।" }
  };
  var lang = store("qlc-lang") || "en"; if (!L[lang]) lang = "en";
  function t(k) { return (L[lang] && L[lang][k]) || L.en[k]; }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- state ---------- */
  var qs = new URLSearchParams(location.search);
  var want = String(qs.get("symbol") || store("qlc-sym") || root.getAttribute("data-symbol") || "XAUUSD").toUpperCase().replace(/[^A-Z0-9]/g, "");
  function findSym(id) { return SYMS.concat(TVSYMS).filter(function (s) { return s.id === id; })[0]; }
  var sym = findSym(want) || SYMS[0];
  function findTf(id) { return TFS.filter(function (x) { return x[0] === id; })[0]; }
  var tf = findTf(qs.get("tf") || store("qlc-tf") || "15m") || findTf("15m");
  var ind = { ema20: true, ema50: true, ema200: false, vol: true, rsi: false, bb: false, vwap: false, macd: false, pdhl: false };
  try { var si = JSON.parse(store("qlc-ind") || "null"); if (si) for (var k in ind) if (k in si) ind[k] = !!si[k]; } catch (e) {}
  var raw = [], off = 0, ws = null, wsTry = 0, gen = 0, dirty = false, lastMsg = 0, hiddenAt = 0;
  var tool = "cursor", drawings = [], sel = -1, temp = null, drag = null;

  /* ---------- DOM ---------- */
  var ICON = {
    cursor: '<path d="M5 3l14 7-6 2-2 6z"/>',
    trend: '<path d="M4 19L20 5"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="5" r="2"/>',
    hline: '<path d="M3 12h18"/><circle cx="12" cy="12" r="2"/>',
    rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
    fib: '<path d="M3 5h18M3 9h18M3 13h18M3 19h18"/>',
    long: '<rect x="4" y="4" width="16" height="8" fill="currentColor" opacity=".25"/><rect x="4" y="12" width="16" height="8"/><path d="M4 12h16"/>',
    short: '<rect x="4" y="4" width="16" height="8"/><rect x="4" y="12" width="16" height="8" fill="currentColor" opacity=".25"/><path d="M4 12h16"/>',
    ray: '<path d="M4 19L21 6"/><circle cx="4" cy="19" r="2"/><circle cx="11" cy="13.7" r="2"/>',
    hray: '<path d="M8 12h13"/><circle cx="6" cy="12" r="2"/>',
    vline: '<path d="M12 3v18"/><circle cx="12" cy="12" r="2"/>',
    measure: '<path d="M6 4v16M18 4v16M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3"/>',
    del: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>',
    clear: '<path d="M4 20h16M7 16l9-9 3 3-9 9H7z"/>',
    shot: '<rect x="3" y="7" width="18" height="13" rx="2"/><circle cx="12" cy="13.5" r="3.5"/><path d="M9 7l1.5-3h3L15 7"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + "</svg>"; }
  root.innerHTML =
    '<div class="qlc-top">' +
      '<div class="qlc-pick"><button type="button" class="qlc-symb" aria-haspopup="listbox" aria-expanded="false"><b></b> ▾</button><div class="qlc-pm" hidden><input type="search" class="qlc-q" placeholder="Search: BTC, PEPE, Gold…" aria-label="Search symbol" autocomplete="off"><div class="qlc-list" role="listbox"></div></div></div>' +
      '<div class="qlc-tfs" role="group" aria-label="Timeframe">' + TFS.filter(function (x) { return QUICK.indexOf(x[0]) >= 0; }).map(function (x) { return '<button type="button" data-tf="' + x[0] + '" title="' + x[5] + '">' + x[2] + "</button>"; }).join("") +
        '<div class="qlc-tfw"><button type="button" class="qlc-tfb" aria-expanded="false" title="All timeframes"><span>More</span> ▾</button><div class="qlc-tfm" hidden>' +
        [["min", "Minutes"], ["hr", "Hours"], ["day", "Days & weeks"], ["mon", "Months & years"]].map(function (g) {
          return "<p>" + g[1] + "</p><div>" + TFS.filter(function (x) { return x[6] === g[0]; }).map(function (x) { return '<button type="button" data-tf="' + x[0] + '" title="' + x[5] + '">' + x[2] + "</button>"; }).join("") + "</div>"; }).join("") +
        "</div></div></div>" +
      '<div class="qlc-indw"><button type="button" class="qlc-indb" aria-expanded="false"><span data-l="ind"></span> ▾</button><div class="qlc-indm" hidden>' +
        [["ema20", "EMA 20"], ["ema50", "EMA 50"], ["ema200", "EMA 200"], ["bb", "Bollinger Bands (20, 2)"], ["vwap", "VWAP (daily)"], ["pdhl", "Previous day high / low"], ["vol", "Volume"], ["rsi", "RSI 14"], ["macd", "MACD (12, 26, 9)"]].map(function (x) { return '<label><input type="checkbox" data-ind="' + x[0] + '"> ' + x[1] + "</label>"; }).join("") +
      "</div></div>" +
      '<div class="qlc-lang" role="group" aria-label="Language"><button type="button" data-lang="en">EN</button><button type="button" data-lang="ur">اردو</button><button type="button" data-lang="hi">हिंदी</button></div>' +
      '<div class="qlc-act"><button type="button" data-act="shot" data-t="shot">' + svg("shot") + '</button><button type="button" data-act="full" data-t="full">' + svg("full") + "</button></div>" +
    "</div>" +
    '<div class="qlc-quote"><b class="qlc-name"></b><span class="qlc-px">—</span><span class="qlc-ch"></span><span class="qlc-st"><i></i><em></em></span></div>' +
    '<div class="qlc-body">' +
      '<div class="qlc-tools" role="toolbar" aria-label="Drawing tools">' +
        ["cursor", "trend", "ray", "hline", "hray", "vline", "rect", "fib", "measure", "long", "short"].map(function (n) { return '<button type="button" data-tool="' + n + '" data-t="' + n + '">' + svg(n) + "</button>"; }).join("") +
        '<span class="qlc-sep"></span><button type="button" data-act="del" data-t="del">' + svg("del") + '</button><button type="button" data-act="clear" data-t="clear">' + svg("clear") + "</button>" +
      "</div>" +
      '<div class="qlc-chart"><div class="qlc-legend"></div><canvas class="qlc-ov"></canvas><div class="qlc-cd" hidden></div><canvas class="qlc-mag" hidden></canvas><div class="qlc-note" hidden></div></div>' +
      '<div class="qlc-tv" hidden></div>' +
    "</div>" +
    '<p class="qlc-tip"></p>';
  if (!document.getElementById("qlc-x-css")) { var st0 = document.createElement("style"); st0.id = "qlc-x-css";
    st0.textContent = ".qlc-cd{position:absolute;z-index:5;right:0;font:600 11px/1 'IBM Plex Mono',monospace;color:#fff;padding:3px 4px;border-radius:2px;pointer-events:none;text-align:center;white-space:nowrap}" +
      ".qlc-mag{position:absolute;z-index:6;width:150px;height:150px;border-radius:50%;border:3px solid var(--gold,#c4911f);box-shadow:0 6px 22px rgba(0,0,0,.35);pointer-events:none;background:#fff}" +
      ".qlc-tools{overflow-y:auto}";
    document.head.appendChild(st0); }
  var $ = function (s) { return root.querySelector(s); };
  var box = $(".qlc-chart"), ov = $(".qlc-ov"), cx = ov.getContext("2d"), legend = $(".qlc-legend"), note = $(".qlc-note");

  /* ---------- theme ---------- */
  function dark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
  function pal() {
    return dark()
      ? { bg: "#0d1220", text: "#9aa4ba", grid: "rgba(154,164,186,.08)", border: "#26304a", up: "#26a69a", down: "#ef5350", gold: "#e7b94f", ink: "#eef1f7", sel: "#e7b94f" }
      : { bg: "#ffffff", text: "#5e5457", grid: "rgba(26,18,20,.06)", border: "#eadfd3", up: "#089981", down: "#f23645", gold: "#b8860b", ink: "#1a1214", sel: "#8e1b2e" };
  }
  var P = pal();

  /* ---------- chart ---------- */
  var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  function fmtT(ts, o) { return new Date(ts * 1000).toLocaleString("en-GB", Object.assign({ timeZone: tf[1] >= 86400 ? "UTC" : tz }, o)); } /* daily+ candles are UTC dates */
  var chart = LC.createChart(box, {
    autoSize: true,
    layout: { background: { type: "solid", color: P.bg }, textColor: P.text, fontFamily: "'Source Sans 3',Arial,sans-serif", attributionLogo: true, panes: { separatorColor: P.border } },
    grid: { vertLines: { color: P.grid }, horzLines: { color: P.grid } },
    rightPriceScale: { borderColor: P.border, scaleMargins: { top: 0.08, bottom: 0.08 } },
    timeScale: { borderColor: P.border, timeVisible: true, secondsVisible: false, rightOffset: 12, barSpacing: 8,
      tickMarkFormatter: function (ts, type) { return type < 2 ? fmtT(ts, type === 0 ? { year: "numeric" } : { month: "short" }) : type === 2 ? fmtT(ts, { day: "numeric", month: "short" }) : fmtT(ts, { hour: "2-digit", minute: "2-digit" }); } },
    localization: { timeFormatter: function (ts) {
      if (tf[4] >= 12) return new Date(ts * 1000).getUTCFullYear() + "";
      if (tf[4]) return new Date(ts * 1000).toLocaleString("en-GB", { timeZone: "UTC", month: "short", year: "numeric" });
      if (tf[1] >= 86400) return new Date(ts * 1000).toLocaleString("en-GB", { timeZone: "UTC", weekday: "short", day: "2-digit", month: "short", year: "2-digit" });
      return fmtT(ts, { day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" }); } },
    crosshair: { mode: LC.CrosshairMode.Normal }
  });
  var cs = chart.addSeries(LC.CandlestickSeries, { upColor: P.up, downColor: P.down, borderVisible: false, wickUpColor: P.up, wickDownColor: P.down });
  var vs = chart.addSeries(LC.HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
  chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
  var EMA = { ema20: [20, "#2962ff"], ema50: [50, "#f59e0b"], ema200: [200, "#9c27b0"] }, es = {};
  Object.keys(EMA).forEach(function (k) { es[k] = chart.addSeries(LC.LineSeries, { color: EMA[k][1], lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }); });
  var bbS = { u: chart.addSeries(LC.LineSeries, { color: "rgba(33,150,243,.85)", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }),
              m: chart.addSeries(LC.LineSeries, { color: "rgba(255,152,0,.8)", lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }),
              l: chart.addSeries(LC.LineSeries, { color: "rgba(33,150,243,.85)", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }) };
  var vwS = chart.addSeries(LC.LineSeries, { color: "#e91e63", lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
  var pdL = [], pdhl = null;
  var rs = null, rsiArr = [], mc = null;
  var wm = LC.createTextWatermark ? LC.createTextWatermark(chart.panes()[0], { horzAlign: "center", vertAlign: "center", lines: [] }) : null;

  function applyTheme() {
    P = pal();
    chart.applyOptions({ layout: { background: { type: "solid", color: P.bg }, textColor: P.text, panes: { separatorColor: P.border } }, grid: { vertLines: { color: P.grid }, horzLines: { color: P.grid } }, rightPriceScale: { borderColor: P.border }, timeScale: { borderColor: P.border } });
    cs.applyOptions({ upColor: P.up, downColor: P.down, wickUpColor: P.up, wickDownColor: P.down });
    setWatermark(); fullData(); if (sym.tv) tvEmbed();
  }
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  function setWatermark() {
    if (wm) wm.applyOptions({ lines: [{ text: sym.id + " · " + tf[2], color: dark() ? "rgba(231,185,79,.07)" : "rgba(122,20,38,.06)", fontSize: 54, fontStyle: "bold" }, { text: "qaziforextips.com", color: dark() ? "rgba(238,241,247,.06)" : "rgba(26,18,20,.05)", fontSize: 18 }] });
  }

  /* ---------- maths ---------- */
  function disp(b) { return { time: b.time, open: b.open + off, high: b.high + off, low: b.low + off, close: b.close + off }; }
  function volBar(b) { return { time: b.time, value: b.vol, color: b.close >= b.open ? (dark() ? "rgba(38,166,154,.35)" : "rgba(8,153,129,.3)") : (dark() ? "rgba(239,83,80,.35)" : "rgba(242,54,69,.28)") }; }
  var emaArr = {};
  function emaAll(k) { var n = EMA[k][0], a = 2 / (n + 1), out = [], e = null; raw.forEach(function (b, i) { var c = b.close + off; e = e === null ? c : (c - e) * a + e; out.push(e); }); emaArr[k] = out; return out; }
  function emaLast(k) { var n = EMA[k][0], a = 2 / (n + 1), arr = emaArr[k], i = raw.length - 1; if (!arr) return; var prev = i > 0 ? arr[i - 1] : null, c = raw[i].close + off; arr[i] = prev === null ? c : (c - prev) * a + prev; return arr[i]; }
  var rsiState = [];
  function rsiAll() {
    var n = 14, g = 0, l = 0; rsiArr = []; rsiState = [];
    for (var i = 0; i < raw.length; i++) {
      if (i === 0) { rsiState.push([0, 0]); rsiArr.push(null); continue; }
      var d = raw[i].close - raw[i - 1].close, up = Math.max(d, 0), dn = Math.max(-d, 0);
      if (i <= n) { g += up; l += dn; if (i === n) { g /= n; l /= n; } rsiState.push([g, l]); rsiArr.push(i === n ? 100 - 100 / (1 + (l === 0 ? 100 : g / l)) : null); continue; }
      var pg = rsiState[i - 1][0], pl = rsiState[i - 1][1]; g = (pg * (n - 1) + up) / n; l = (pl * (n - 1) + dn) / n;
      rsiState.push([g, l]); rsiArr.push(100 - 100 / (1 + (l === 0 ? 100 : g / l)));
    }
  }
  function rsiLast() {
    var n = 14, i = raw.length - 1; if (i <= n || !rsiState[i - 1]) return null;
    var d = raw[i].close - raw[i - 1].close, pg = rsiState[i - 1][0], pl = rsiState[i - 1][1];
    var g = (pg * (n - 1) + Math.max(d, 0)) / n, l = (pl * (n - 1) + Math.max(-d, 0)) / n;
    rsiState[i] = [g, l]; return (rsiArr[i] = 100 - 100 / (1 + (l === 0 ? 100 : g / l)));
  }

  function bbAt(i) { var n = 20; if (i < n - 1) return null; var sm = 0, sq = 0; for (var j = i - n + 1; j <= i; j++) { var c = raw[j].close + off; sm += c; sq += c * c; } var m = sm / n, sd = Math.sqrt(Math.max(0, sq / n - m * m)); return [m + 2 * sd, m, m - 2 * sd]; }
  function dayOf(t) { return Math.floor(t / 86400); }
  var vwCum = [];
  function vwapAll() { var out = [], pv = 0, v = 0, d = null; vwCum = []; raw.forEach(function (b, i) { var dd = dayOf(b.time); if (dd !== d) { d = dd; pv = 0; v = 0; } vwCum.push([pv, v, dd]); var tp = (b.high + b.low + b.close) / 3 + off; pv += tp * (b.vol || 0); v += (b.vol || 0); out.push(v ? pv / v : tp); }); return out; }
  function vwapLast() { var i = raw.length - 1, b = raw[i], c = vwCum[i]; if (!c) return null; var tp = (b.high + b.low + b.close) / 3 + off, pv = c[0] + tp * (b.vol || 0), v = c[1] + (b.vol || 0); return v ? pv / v : tp; }
  var mcSt = [];
  function macdAll() { var a12 = 2 / 13, a26 = 2 / 27, a9 = 2 / 10, e12 = null, e26 = null, sg = null, out = []; mcSt = [];
    raw.forEach(function (b, i) { var c = b.close + off; e12 = e12 === null ? c : (c - e12) * a12 + e12; e26 = e26 === null ? c : (c - e26) * a26 + e26; var m = e12 - e26; sg = sg === null ? m : (m - sg) * a9 + sg; mcSt.push([e12, e26, sg]); out.push([m, sg, m - sg]); }); return out; }
  function macdLast() { var i = raw.length - 1, pr = mcSt[i - 1]; if (!pr) return null; var c = raw[i].close + off, e12 = (c - pr[0]) * 2 / 13 + pr[0], e26 = (c - pr[1]) * 2 / 27 + pr[1], m = e12 - e26, sg = (m - pr[2]) * 2 / 10 + pr[2]; mcSt[i] = [e12, e26, sg]; return [m, sg, m - sg]; }
  function histC(h, prev) { return h >= 0 ? (prev !== null && h < prev ? "rgba(38,166,154,.45)" : "#26a69a") : (prev !== null && h > prev ? "rgba(239,83,80,.45)" : "#ef5350"); }
  var paneKey = "";
  function setPanes() {
    var k = (ind.rsi ? "r" : "") + (ind.macd ? "m" : ""); if (k === paneKey) return; paneKey = k;
    if (rs) { chart.removeSeries(rs); rs = null; }
    if (mc) { chart.removeSeries(mc.h); chart.removeSeries(mc.m); chart.removeSeries(mc.s); mc = null; }
    try { while (chart.panes().length > 1) chart.removePane(chart.panes().length - 1); } catch (e) {}
    var pi = 1;
    if (ind.rsi) {
      rs = chart.addSeries(LC.LineSeries, { color: "#7e57c2", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: true, priceFormat: { type: "price", precision: 1, minMove: 0.1 } }, pi);
      rs.createPriceLine({ price: 70, color: P.down, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      rs.createPriceLine({ price: 30, color: P.up, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      pi++;
    }
    if (ind.macd) {
      var pf = { type: "price", precision: Math.max(2, sym.dp), minMove: Math.pow(10, -Math.max(2, sym.dp)) };
      mc = { h: chart.addSeries(LC.HistogramSeries, { priceLineVisible: false, lastValueVisible: false, priceFormat: pf }, pi),
             m: chart.addSeries(LC.LineSeries, { color: "#2962ff", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, priceFormat: pf }, pi),
             s: chart.addSeries(LC.LineSeries, { color: "#ff6d00", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, priceFormat: pf }, pi) };
    }
    function hts() { var ps = chart.panes(), h = Math.max(90, Math.round(box.clientHeight * 0.18)); for (var i = 1; i < ps.length; i++) ps[i].setHeight(h); }
    hts(); setTimeout(hts, 50);
  }
  function setPdhl() {
    pdL.forEach(function (l) { try { cs.removePriceLine(l); } catch (e) {} }); pdL = [];
    if (!ind.pdhl || !pdhl || tf[1] >= 86400) return;
    pdL.push(cs.createPriceLine({ price: pdhl[0] + off, color: "#00897b", lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: "PDH" }));
    pdL.push(cs.createPriceLine({ price: pdhl[1] + off, color: "#c62828", lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: "PDL" }));
  }
  function loadPdhl(my) {
    pdhl = null; if (sym.tv) return;
    rest("/api/v3/klines?symbol=" + sym.bin + "&interval=1d&limit=2").then(function (r) { if (my !== gen || !r || r.length < 2) return; pdhl = [+r[0][2], +r[0][3]]; setPdhl(); }).catch(function () {});
  }
  function setRsiPane() {
    if (ind.rsi && !rs) {
      rs = chart.addSeries(LC.LineSeries, { color: "#7e57c2", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: true, priceFormat: { type: "price", precision: 1, minMove: 0.1 } }, 1);
      rs.createPriceLine({ price: 70, color: P.down, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      rs.createPriceLine({ price: 30, color: P.up, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      var p = chart.panes(); if (p[1]) p[1].setHeight(110);
    } else if (!ind.rsi && rs) { chart.removeSeries(rs); rs = null; try { if (chart.panes().length > 1) chart.removePane(1); } catch (e) {} }
  }
  function fullData() {
    if (!raw.length) return;
    cs.applyOptions({ priceFormat: { type: "price", precision: sym.dp, minMove: Math.pow(10, -sym.dp) } });
    cs.setData(raw.map(disp));
    vs.setData(ind.vol ? raw.map(volBar) : []);
    Object.keys(EMA).forEach(function (k) { if (ind[k] && raw.length > EMA[k][0]) { var a = emaAll(k); es[k].setData(raw.map(function (b, i) { return { time: b.time, value: a[i] }; }).slice(Math.min(EMA[k][0], raw.length - 1))); } else { emaArr[k] = null; es[k].setData([]); } });
    if (ind.bb) { var bu = [], bm = [], bl = []; raw.forEach(function (b, i) { var v = bbAt(i); if (v) { bu.push({ time: b.time, value: v[0] }); bm.push({ time: b.time, value: v[1] }); bl.push({ time: b.time, value: v[2] }); } }); bbS.u.setData(bu); bbS.m.setData(bm); bbS.l.setData(bl); }
    else { bbS.u.setData([]); bbS.m.setData([]); bbS.l.setData([]); }
    if (ind.vwap && tf[1] < 86400) { var vw = vwapAll(); vwS.setData(raw.map(function (b, i) { return { time: b.time, value: vw[i] }; })); } else { vwCum = []; vwS.setData([]); }
    setPanes(); setPdhl();
    if (mc) { var md = macdAll(), hd = [], ml = [], sl = []; md.forEach(function (v, i) { var t0 = raw[i].time; hd.push({ time: t0, value: v[2], color: histC(v[2], i ? md[i - 1][2] : null) }); ml.push({ time: t0, value: v[0] }); sl.push({ time: t0, value: v[1] }); }); mc.h.setData(hd); mc.m.setData(ml); mc.s.setData(sl); }
    if (rs) { rsiAll(); rs.setData(raw.map(function (b, i) { return rsiArr[i] === null ? { time: b.time } : { time: b.time, value: rsiArr[i] }; })); }
    showLegend(); dirty = true;
  }
  function lastUpdate() {
    var b = raw[raw.length - 1]; if (!b) return;
    cs.update(disp(b)); if (ind.vol) vs.update(volBar(b));
    Object.keys(EMA).forEach(function (k) { if (ind[k] && emaArr[k]) es[k].update({ time: b.time, value: emaLast(k) }); });
    if (rs) { var r = rsiLast(); if (r !== null) rs.update({ time: b.time, value: r }); }
    if (ind.bb) { var bv = bbAt(raw.length - 1); if (bv) { bbS.u.update({ time: b.time, value: bv[0] }); bbS.m.update({ time: b.time, value: bv[1] }); bbS.l.update({ time: b.time, value: bv[2] }); } }
    if (ind.vwap && vwCum.length) { var w = vwapLast(); if (w !== null) vwS.update({ time: b.time, value: w }); }
    if (mc && mcSt.length) { var mv = macdLast(); if (mv) { var ph = mcSt.length > 1 ? null : null; mc.h.update({ time: b.time, value: mv[2], color: mv[2] >= 0 ? "#26a69a" : "#ef5350" }); mc.m.update({ time: b.time, value: mv[0] }); mc.s.update({ time: b.time, value: mv[1] }); } }
  }

  /* ---------- quote, legend, status ---------- */
  var ch24 = null;
  function fmt(p) { return (+p).toLocaleString("en-US", { minimumFractionDigits: sym.dp, maximumFractionDigits: sym.dp }); }
  /* browser tab title like TradingView: "XAUUSD 2,650.12 ▲ +0.42% | Qazi Forex Tips" (crawlers keep the page's own SEO title) */
  var BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent || ""), lastTitle = "";
  function tabTitle(px) {
    if (BOT) return;
    var id = sym.id.replace("SPOT", ""), tt;
    if (px == null) tt = id + " Live Chart · " + sym.name.split(" · ")[0] + " | Qazi Forex Tips";
    else tt = id + " " + fmt(px) + (ch24 !== null ? " " + (ch24 >= 0 ? "▲ +" : "▼ ") + ch24.toFixed(2) + "%" : "") + " | Qazi Forex Tips";
    if (tt !== lastTitle) { lastTitle = tt; document.title = tt; }
  }
  function quote() {
    var b = raw[raw.length - 1]; if (!b) return;
    var px = b.close + off, el = $(".qlc-px"), prev = +el.getAttribute("data-v") || px;
    tabTitle(px);
    el.textContent = fmt(px); el.setAttribute("data-v", px);
    el.className = "qlc-px" + (px > prev ? " up" : px < prev ? " dn" : "");
    if (ch24 !== null) { var c = $(".qlc-ch"); c.textContent = (ch24 >= 0 ? "+" : "") + ch24.toFixed(2) + "% " + t("ch24"); c.className = "qlc-ch " + (ch24 >= 0 ? "up" : "dn"); }
  }
  function showLegend(p) {
    var b = p || raw[raw.length - 1]; if (!b) return;
    var o = b.open + (p ? 0 : off), h = b.high + (p ? 0 : off), l = b.low + (p ? 0 : off), c = b.close + (p ? 0 : off), d = c - o;
    legend.innerHTML = "<b>" + sym.id + " · " + tf[2] + "</b> O <i>" + fmt(o) + "</i> H <i>" + fmt(h) + "</i> L <i>" + fmt(l) + "</i> C <i class=\"" + (d >= 0 ? "up" : "dn") + "\">" + fmt(c) + "</i> <i class=\"" + (d >= 0 ? "up" : "dn") + "\">" + (d >= 0 ? "+" : "") + fmt(d) + " (" + (o ? (d / o * 100).toFixed(2) : "0.00") + "%)</i>";
  }
  var hover = false;
  chart.subscribeCrosshairMove(function (pr) { var d = pr && pr.seriesData && pr.seriesData.get(cs); hover = !!(d && d.open !== undefined); showLegend(hover ? d : null); dirty = true; });
  var curSt = "load";
  function status(s) { curSt = s; if (sym.tv) return; var st = $(".qlc-st"); st.className = "qlc-st " + s; st.querySelector("em").textContent = s === "live" ? t("live") : s === "closed" ? t("closed") : s === "load" ? t("load") : t("recon"); }

  /* ---------- gold helpers ---------- */
  function goldClosed() { /* COMEX/spot gold: Friday 17:00 to Sunday 18:00 New York time (handles US daylight saving) */
    try { var p = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", hour12: false }).formatToParts(new Date()), wd = "", h = 0;
      p.forEach(function (x) { if (x.type === "weekday") wd = x.value; if (x.type === "hour") h = +x.value % 24; });
      return wd === "Sat" || (wd === "Sun" && h < 18) || (wd === "Fri" && h >= 17); } catch (e) { var n = new Date(), d = n.getUTCDay(), u = n.getUTCHours(); return d === 6 || (d === 0 && u < 22) || (d === 5 && u >= 21); } }
  function spot() {
    return fetch("https://proxy.kitco.com/getPM?symbol=AU&currency=USD", { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.text(); })
      .then(function (x) { var v = +x.trim().split(",")[5]; if (!(v > 0)) throw 0; return v; })
      .catch(function () { return getJ("https://api.gold-api.com/price/XAU").then(function (j) { return +j.price; }); }).catch(function () { return 0; });
  }
  function align() {
    if (!sym.gold || !raw.length) return Promise.resolve();
    if (goldClosed()) { var was = off; off = 0; note.hidden = false; note.textContent = lang === "ur" ? "ویک اینڈ: گولڈ (XAU/USD) مارکیٹ بند ہے۔ چارٹ PAXG کی 24/7 قیمت دکھا رہا ہے، جو بروکر کی قیمت سے کچھ ڈالر مختلف ہو سکتی ہے۔" : lang === "hi" ? "वीकेंड: गोल्ड (XAU/USD) मार्केट बंद है। चार्ट PAXG की 24/7 कीमत दिखा रहा है, जो ब्रोकर से कुछ डॉलर अलग हो सकती है।" : "Weekend: the gold (XAU/USD) market is closed. The chart shows the 24/7 PAXG gold-token price, which can differ from your broker by a few dollars."; if (was !== 0) fullData(); return Promise.resolve(); }
    note.hidden = true;
    return spot().then(function (px) {
      var last = raw[raw.length - 1].close;
      var nOff = px && Math.abs(px - last) < last * 0.02 ? px - last : 0;
      if (Math.abs(nOff - off) > 0.05) { off = nOff; fullData(); }
    });
  }

  /* ---------- data ---------- */
  /* new symbol / timeframe: turn auto-scale back on, otherwise a price range zoomed on the old symbol
     (e.g. gold 3,500) would hide the new candles (e.g. PEPE 0.0000034) until the scale is double-clicked */
  function resetScales() {
    try { chart.priceScale("right").applyOptions({ autoScale: true }); } catch (e) {}
    try { if (rs) rs.priceScale().applyOptions({ autoScale: true }); } catch (e) {}
    try { chart.priceScale("vol").applyOptions({ autoScale: true }); } catch (e) {}
  }
  function getJ(u) { return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function rest(path) { return getJ(REST[0] + path).catch(function () { return getJ(REST[1] + path); }); }
  var tvBox = $(".qlc-tv");
  function tvInterval() { var m = { "1m": "1", "3m": "3", "5m": "5", "15m": "15", "30m": "30", "1h": "60", "2h": "120", "4h": "240", "6h": "240", "8h": "240", "12h": "240", "1d": "D", "3d": "D", "1w": "W", "1M": "M", "3M": "M", "6M": "M", "1Y": "M" }; return m[tf[0]] || "15"; }
  function tvEmbed() {
    box.hidden = true; tvBox.hidden = false; tvBox.innerHTML = "";
    $(".qlc-px").textContent = ""; $(".qlc-ch").textContent = ""; legend.textContent = "";
    var st = $(".qlc-st"); st.className = "qlc-st live"; st.querySelector("em").textContent = t("live") + " · TradingView";
    var w = document.createElement("div"); w.className = "tradingview-widget-container"; w.style.height = "100%"; w.style.width = "100%";
    var inner = document.createElement("div"); inner.className = "tradingview-widget-container__widget"; inner.style.height = "calc(100% - 24px)"; inner.style.width = "100%";
    var cr = document.createElement("div"); cr.className = "tradingview-widget-copyright";
    cr.innerHTML = '<a href="https://www.tradingview.com/symbols/' + sym.tv.replace(":", "-") + '/" rel="noopener nofollow" target="_blank"><span>' + sym.id.replace("SPOT", "") + ' chart</span></a><span> by TradingView</span>';
    var sc = document.createElement("script"); sc.type = "text/javascript"; sc.async = true; sc.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    var zone = /^(Asia\/Karachi|Asia\/Kolkata|Asia\/Dubai|Asia\/Riyadh|Europe\/London|America\/New_York|Asia\/Tokyo|Asia\/Singapore|Australia\/Sydney)$/.test(tz) ? tz : "Etc/UTC";
    sc.text = JSON.stringify({ autosize: true, symbol: sym.tv, interval: tvInterval(), timezone: zone, theme: dark() ? "dark" : "light", style: "1", locale: "en",
      backgroundColor: dark() ? "#0d1220" : "#ffffff", gridColor: dark() ? "rgba(154,164,186,0.08)" : "rgba(26,18,20,0.06)", hide_side_toolbar: false, allow_symbol_change: false,
      withdateranges: true, save_image: true, calendar: false, details: false, hotlist: false, support_host: "https://www.tradingview.com" });
    w.appendChild(inner); w.appendChild(cr); w.appendChild(sc); tvBox.appendChild(w);
  }
  function load() {
    var my = ++gen; status("load"); closeWs(); raw = []; off = 0; ch24 = null;
    $(".qlc-name").textContent = sym.name; setWatermark(); loadDrawings();
    tabTitle(null);
    root.querySelectorAll("[data-tf]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tf") === tf[0]); });
    var quick = QUICK.indexOf(tf[0]) >= 0; $(".qlc-tfb span").textContent = quick ? "More" : tf[2]; $(".qlc-tfb").classList.toggle("on", !quick);
    $(".qlc-symb b").textContent = sym.id;
    try { var u = new URL(location.href); if (sym.id === "XAUUSD") u.searchParams.delete("symbol"); else u.searchParams.set("symbol", sym.id); history.replaceState(null, "", u); } catch (e) {}
    root.classList.toggle("tvmode", !!sym.tv);
    if (sym.tv) { tvEmbed(); return Promise.resolve(); }
    tvBox.hidden = true; tvBox.innerHTML = ""; box.hidden = false;
    return rest("/api/v3/klines?symbol=" + sym.bin + "&interval=" + tf[3] + "&limit=1000").then(function (rows) {
      if (my !== gen) return;
      raw = rowsToBars(rows);
      resetScales(); fullData(); chart.timeScale().applyOptions({ rightOffset: raw.length < 160 ? Math.max(1, Math.round(raw.length * 0.08)) : 12 });
      if (raw.length < 160) chart.timeScale().fitContent(); else chart.timeScale().scrollToRealTime(); quote();
      return align();
    }).then(function () { if (my !== gen) return; openWs(my); tick24(); loadPdhl(my); }).catch(function () { if (my === gen) { status("recon"); setTimeout(function () { if (my === gen) load(); }, 4000); } });
  }
  function catchUp() { /* after sleep / reconnect: refresh the last bars so no gap is left */
    if (!raw.length) return Promise.resolve();
    var my = gen, ftf = tf, start = tf[4] > 1 ? "" : "&startTime=" + raw[raw.length - 1].time * 1000;
    return rest("/api/v3/klines?symbol=" + sym.bin + "&interval=" + tf[3] + "&limit=1000" + start).then(function (rows) {
      if (my !== gen || ftf !== tf) return;
      var bars = rowsToBars(rows);
      if (!start) raw = bars;
      else bars.forEach(function (b) { var last = raw[raw.length - 1]; if (b.time === last.time) raw[raw.length - 1] = b; else if (b.time > last.time) raw.push(b); });
      if (raw.length > 1500) raw = raw.slice(-1200);
      fullData(); quote();
    });
  }
  function tick24() { rest("/api/v3/ticker/24hr?symbol=" + sym.bin).then(function (j) { ch24 = +j.priceChangePercent; quote(); }).catch(function () {}); }
  function closeWs() { if (ws) { ws.onclose = null; ws.onmessage = null; try { ws.close(); } catch (e) {} ws = null; } }
  function openWs(my) {
    closeWs();
    var url = WSS[wsTry % 2] + sym.bin.toLowerCase() + "@aggTrade";
    try { ws = new WebSocket(url); } catch (e) { return retry(my); }
    ws.onopen = function () { if (my !== gen) return; wsTry = 0; status(sym.gold && goldClosed() ? "closed" : "live"); };
    ws.onmessage = function (e) {
      if (my !== gen) return;
      var d = JSON.parse(e.data), p = +d.p, q = +d.q, ts = bucket(d.T / 1000), last = raw[raw.length - 1];
      lastMsg = Date.now(); if (!last) return;
      if (ts === last.time) { last.high = Math.max(last.high, p); last.low = Math.min(last.low, p); last.close = p; last.vol += q; }
      else if (ts > last.time) { /* keep one bar per interval (drawings use bar spacing) */
        for (var g = nextB(last.time); g < ts; g = nextB(g)) raw.push({ time: g, open: last.close, high: last.close, low: last.close, close: last.close, vol: 0 });
        raw.push({ time: ts, open: p, high: p, low: p, close: p, vol: q }); if ((raw.length - 1 > 0 && raw[raw.length - 2].time !== last.time) || ind.vwap || ind.macd) fullNeeded = true; }
      else return;
      pending = true;
      if (document.hidden) { var nw = Date.now(); if (nw - bgT > 1000) { bgT = nw; tabTitle(p + off); } }
    };
    ws.onclose = function () { if (my === gen) retry(my); };
    ws.onerror = function () { try { ws.close(); } catch (e) {} };
  }
  function retry(my) { status("recon"); wsTry++; setTimeout(function () { if (my === gen) catchUp().catch(function () {}).then(function () { openWs(my); }); }, Math.min(15000, 1000 * wsTry)); }
  var pending = false, fullNeeded = false, bgT = 0;
  setInterval(function () { if (sym.tv) return; if (sym.gold && !document.hidden) align(); if (!document.hidden) tick24(); }, 60000);
  setInterval(function () { if (ws && ws.readyState === 1 && lastMsg && Date.now() - lastMsg > 120000) { closeWs(); retry(gen); } }, 30000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!sym.tv && hiddenAt && Date.now() - hiddenAt > 20000) catchUp().then(align).catch(function () {});
    if (!sym.tv && (!ws || ws.readyState > 1)) openWs(gen);
  });

  /* ---------- drawings ---------- */
  function dkey() { return "qlc-draw-" + sym.id; }
  function loadDrawings() { sel = -1; temp = null; drag = null; try { drawings = JSON.parse(store(dkey()) || "[]") || []; } catch (e) { drawings = []; } }
  function saveDrawings() { store(dkey(), JSON.stringify(drawings)); }
  function t2l(tm) { /* time -> bar position (fraction allowed; extrapolates before/after the data) */
    var n = raw.length; if (!n) return null;
    if (tm <= raw[0].time) return (tm - raw[0].time) / tf[1];
    if (tm >= raw[n - 1].time) return n - 1 + (tm - raw[n - 1].time) / tf[1];
    var lo = 0, hi = n - 1; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (raw[mid].time <= tm) lo = mid; else hi = mid; }
    return lo + (tm - raw[lo].time) / (raw[hi].time - raw[lo].time);
  }
  function l2t(lg) {
    var n = raw.length; if (!n) return null;
    if (lg <= 0) return raw[0].time + lg * tf[1];
    if (lg >= n - 1) return raw[n - 1].time + (lg - (n - 1)) * tf[1];
    var i = Math.floor(lg); return raw[i].time + (lg - i) * (raw[i + 1].time - raw[i].time);
  }
  function t2x(tm) { var lg = t2l(tm); return lg === null ? null : chart.timeScale().logicalToCoordinate(lg); }
  function x2t(x) { var lg = chart.timeScale().coordinateToLogical(x); if (lg === null || !raw.length) return null; return l2t(Math.round(lg * 1000) / 1000); }
  function p2y(p) { return cs.priceToCoordinate(p); }
  function y2p(y) { return cs.coordinateToPrice(y); }
  function paneH() { var s = chart.paneSize(0); return s ? s.height : box.clientHeight; }
  function paneW() { var s = chart.paneSize(0); return s ? s.width : box.clientWidth; }
  var FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];

  function render() {
    var dpr = window.devicePixelRatio || 1, W = box.clientWidth, H = box.clientHeight;
    if (ov.width !== Math.round(W * dpr) || ov.height !== Math.round(H * dpr)) { ov.width = Math.round(W * dpr); ov.height = Math.round(H * dpr); ov.style.width = W + "px"; ov.style.height = H + "px"; }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    var pw = paneW(), ph = paneH();
    cx.save(); cx.beginPath(); cx.rect(0, 0, pw, ph); cx.clip();
    drawings.forEach(function (d, i) { paint(d, i === sel); });
    if (temp) paint(temp, true);
    cx.restore();
  }
  function lbl(text, x, y, bg, fg) { cx.font = "600 11px 'IBM Plex Mono',monospace"; var w = cx.measureText(text).width + 10; x = Math.max(2, Math.min(x, paneW() - w - 2)); cx.fillStyle = bg; cx.fillRect(x, y - 9, w, 18); cx.fillStyle = fg; cx.fillText(text, x + 5, y + 4); }
  function handle(x, y) { cx.fillStyle = P.bg; cx.strokeStyle = P.sel; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, 4.5, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
  function paint(d, on) {
    var col = d.color || (dark() ? "#e7b94f" : "#2962ff"), x1 = t2x(d.t1), y1 = p2y(d.p1), x2 = d.t2 !== undefined ? t2x(d.t2) : null, y2 = d.p2 !== undefined ? p2y(d.p2) : null, pw = paneW();
    if (x1 === null || y1 === null) return;
    cx.lineWidth = on ? 2 : 1.5; cx.strokeStyle = col; cx.setLineDash([]);
    if (d.type === "hline") {
      cx.beginPath(); cx.moveTo(0, y1); cx.lineTo(pw, y1); cx.stroke();
      lbl(fmt(d.p1), pw - 84, y1, col, dark() ? "#1c1405" : "#fff"); if (on) handle(x1, y1); return;
    }
    if (d.type === "hray") {
      cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(pw, y1); cx.stroke();
      lbl(fmt(d.p1), pw - 84, y1, col, dark() ? "#1c1405" : "#fff"); if (on) handle(x1, y1); return;
    }
    if (d.type === "vline") {
      cx.beginPath(); cx.moveTo(x1, 0); cx.lineTo(x1, paneH()); cx.stroke(); if (on) handle(x1, y1); return;
    }
    if (x2 === null) return;
    if (y2 === null && d.type !== "long" && d.type !== "short") return;
    if (d.type === "trend") { cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); if (on) { handle(x1, y1); handle(x2, y2); } return; }
    if (d.type === "ray") { var re = rayEnd(x1, y1, x2, y2); cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(re[0], re[1]); cx.stroke(); if (on) { handle(x1, y1); handle(x2, y2); } return; }
    if (d.type === "measure") {
      var upm = d.p2 >= d.p1, cm = upm ? "rgba(41,98,255," : "rgba(242,54,69,", bars = Math.round(Math.abs(t2l(d.t2) - t2l(d.t1))), dpm = d.p2 - d.p1;
      cx.fillStyle = cm + ".16)"; cx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
      cx.strokeStyle = cm + ".9)"; cx.beginPath(); var mx = (x1 + x2) / 2; cx.moveTo(mx, y1); cx.lineTo(mx, y2); cx.moveTo(x1, (y1 + y2) / 2); cx.lineTo(x2, (y1 + y2) / 2); cx.stroke();
      lbl((dpm >= 0 ? "+" : "") + fmt(dpm) + "  (" + (dpm / d.p1 * 100).toFixed(2) + "%)  " + bars + " bars", Math.min(x1, x2), upm ? Math.min(y1, y2) - 14 : Math.max(y1, y2) + 14, cm + ".95)", "#fff");
      if (on) { handle(x1, y1); handle(x2, y2); } return;
    }
    if (d.type === "rect") { cx.fillStyle = hexA(col, 0.14); cx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); cx.strokeRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1)); if (on) { handle(x1, y1); handle(x2, y2); handle(x1, y2); handle(x2, y1); } return; }
    if (d.type === "fib") {
      var lx = Math.min(x1, x2), rx = Math.max(x1, x2), cols = ["#787b86", "#f23645", "#ff9800", "#4caf50", "#089981", "#00bcd4", "#787b86"];
      FIB.forEach(function (f, i) { var p = d.p2 + (d.p1 - d.p2) * f, y = p2y(p); if (y === null) return; cx.strokeStyle = cols[i]; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(lx, y); cx.lineTo(rx, y); cx.stroke();
        if (i < FIB.length - 1) { var yn = p2y(d.p2 + (d.p1 - d.p2) * FIB[i + 1]); cx.fillStyle = hexA(cols[i + 1], 0.08); cx.fillRect(lx, Math.min(y, yn), rx - lx, Math.abs(yn - y)); }
        cx.font = "600 11px 'IBM Plex Mono',monospace"; cx.fillStyle = cols[i]; cx.fillText(f + " (" + fmt(p) + ")", lx + 4, y - 4); });
      cx.strokeStyle = hexA(col, 0.6); cx.setLineDash([4, 4]); cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(x2, y2); cx.stroke(); cx.setLineDash([]);
      if (on) { handle(x1, y1); handle(x2, y2); } return;
    }
    if (d.type === "long" || d.type === "short") {
      var ye = p2y(d.p1), yt = p2y(d.tp), ys = p2y(d.sl), lx2 = Math.min(x1, x2), w = Math.abs(x2 - x1);
      if (yt === null || ys === null) return;
      cx.fillStyle = "rgba(8,153,129,.18)"; cx.fillRect(lx2, Math.min(ye, yt), w, Math.abs(yt - ye));
      cx.fillStyle = "rgba(242,54,69,.18)"; cx.fillRect(lx2, Math.min(ye, ys), w, Math.abs(ys - ye));
      cx.strokeStyle = dark() ? "#eef1f7" : "#1a1214"; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(lx2, ye); cx.lineTo(lx2 + w, ye); cx.stroke();
      var risk = Math.abs(d.p1 - d.sl), rew = Math.abs(d.tp - d.p1), rr = risk ? rew / risk : 0;
      lbl("TP " + fmt(d.tp) + "  (+" + (rew / d.p1 * 100).toFixed(2) + "%)", lx2 + 4, yt + (d.tp > d.p1 ? 12 : -12), "#089981", "#fff");
      lbl("SL " + fmt(d.sl) + "  (-" + (risk / d.p1 * 100).toFixed(2) + "%)", lx2 + 4, ys + (d.sl < d.p1 ? -12 : 12), "#f23645", "#fff");
      lbl((d.type === "long" ? "BUY " : "SELL ") + fmt(d.p1) + "  R:R 1:" + rr.toFixed(2), lx2 + 4, ye + (d.type === "long" ? 12 : -12), dark() ? "#26304a" : "#1a1214", "#fff");
      if (on) { handle(lx2 + w, ye); handle(lx2, ye); handle(lx2 + w / 2, yt); handle(lx2 + w / 2, ys); }
    }
  }
  function rayEnd(x1, y1, x2, y2) { var pw = paneW(); if (Math.abs(x2 - x1) < 0.5) return [x2, y2]; var X = x2 >= x1 ? pw : 0; return [X, y1 + (y2 - y1) * (X - x1) / (x2 - x1)]; }
  function hexA(h, a) { if (h.charAt(0) !== "#") return h; var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function segDist(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - u * dx, py - ay - u * dy); }
  /* returns {i, part} part: 'p1','p2','c12','c21','body','tp','sl','edge' */
  function hit(x, y) {
    for (var i = drawings.length - 1; i >= 0; i--) {
      var d = drawings[i], x1 = t2x(d.t1), y1 = p2y(d.p1), x2 = d.t2 !== undefined ? t2x(d.t2) : null, y2 = d.p2 !== undefined ? p2y(d.p2) : null, R = 7;
      if (x1 === null || y1 === null) continue;
      if (d.type === "hline") { if (Math.abs(y - y1) < R) return { i: i, part: "body" }; continue; }
      if (d.type === "hray") { if (x >= x1 - R && Math.abs(y - y1) < R) return { i: i, part: "body" }; continue; }
      if (d.type === "vline") { if (Math.abs(x - x1) < R) return { i: i, part: "body" }; continue; }
      if (x2 === null) continue;
      if (d.type === "long" || d.type === "short") {
        var lx = Math.min(x1, x2), w = Math.abs(x2 - x1), yt = p2y(d.tp), ys = p2y(d.sl);
        if (x >= lx - R && x <= lx + w + R) {
          if (Math.abs(y - yt) < R) return { i: i, part: "tp" };
          if (Math.abs(y - ys) < R) return { i: i, part: "sl" };
          if (Math.abs(x - (lx + w)) < R && Math.abs(y - y1) < R) return { i: i, part: "edge" };
          if (y >= Math.min(yt, ys) && y <= Math.max(yt, ys)) return { i: i, part: "body" };
        }
        continue;
      }
      if (y2 === null) continue;
      if (Math.hypot(x - x1, y - y1) < R) return { i: i, part: "p1" };
      if (Math.hypot(x - x2, y - y2) < R) return { i: i, part: "p2" };
      if (d.type === "ray") { var re2 = rayEnd(x1, y1, x2, y2); if (segDist(x, y, x1, y1, re2[0], re2[1]) < R) return { i: i, part: "body" }; continue; }
      if (d.type === "measure") { if (x >= Math.min(x1, x2) - R && x <= Math.max(x1, x2) + R && y >= Math.min(y1, y2) - R && y <= Math.max(y1, y2) + R) return { i: i, part: "body" }; continue; }
      if (d.type === "rect") { if (Math.hypot(x - x1, y - y2) < R) return { i: i, part: "c12" }; if (Math.hypot(x - x2, y - y1) < R) return { i: i, part: "c21" };
        if (x >= Math.min(x1, x2) - R && x <= Math.max(x1, x2) + R && y >= Math.min(y1, y2) - R && y <= Math.max(y1, y2) + R) return { i: i, part: "body" }; continue; }
      if (d.type === "fib") { if (x >= Math.min(x1, x2) && x <= Math.max(x1, x2) && y >= Math.min(y1, y2) - R && y <= Math.max(y1, y2) + R) return { i: i, part: "body" }; continue; }
      if (segDist(x, y, x1, y1, x2, y2) < R) return { i: i, part: "body" };
    }
    return null;
  }
  function pos(e) { var r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function newShape(type, tm, p) {
    if (type === "hline" || type === "hray" || type === "vline") return { type: type, t1: tm, p1: p };
    if (type === "long" || type === "short") {
      var span = raw.slice(-50), hi = Math.max.apply(null, span.map(function (b) { return b.high; })), lo = Math.min.apply(null, span.map(function (b) { return b.low; })), r = Math.max((hi - lo) * 0.25, p * 0.002), s = type === "long" ? 1 : -1;
      return { type: type, t1: tm, t2: tm + 16 * tf[1], p1: p, tp: p + s * 2 * r, sl: p - s * r };
    }
    return { type: type, t1: tm, p1: p, t2: tm, p2: p };
  }
  function lockChart(on) { chart.applyOptions({ handleScroll: !on, handleScale: !on }); }
  box.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    var q = pos(e); if (q.x > paneW() || q.y > paneH()) return;
    var tm = x2t(q.x), p = y2p(q.y); if (tm === null || p === null) return;
    if (tool !== "cursor") {
      e.preventDefault(); e.stopPropagation();
      if (temp) { delete temp._x; delete temp._y; temp.t2 = tm; temp.p2 = p; drawings.push(temp); sel = drawings.length - 1; temp = null; saveDrawings(); setTool("cursor"); lockChart(false); dirty = true; return; }
      var s = newShape(tool, tm, p);
      if (tool === "hline" || tool === "hray" || tool === "vline" || tool === "long" || tool === "short") { drawings.push(s); sel = drawings.length - 1; saveDrawings(); setTool("cursor"); }
      else { temp = s; temp._x = q.x; temp._y = q.y; lockChart(true); if (e.pointerType === "touch") { try { box.setPointerCapture(e.pointerId); } catch (x) {} magStart(); lastQ = q; magDraw(q); } }
      dirty = true; return;
    }
    var h = hit(q.x, q.y);
    if (h) { e.preventDefault(); e.stopPropagation(); sel = h.i; drag = { part: h.part, t: tm, p: p, o: JSON.parse(JSON.stringify(drawings[h.i])) }; lockChart(true); box.setPointerCapture(e.pointerId); if (e.pointerType === "touch") { magStart(); lastQ = q; magDraw(q); } }
    else sel = -1;
    dirty = true;
  }, true);
  box.addEventListener("pointermove", function (e) {
    var q = pos(e), tm = x2t(q.x), p = y2p(q.y); if (tm === null || p === null) return;
    if (magOn) lastQ = q;
    if (temp) { temp.t2 = tm; temp.p2 = p; dirty = true; return; }
    if (drag) {
      var d = drawings[sel], o = drag.o, dt = tm - drag.t, dp = p - drag.p;
      if (drag.part === "body") { ["t1", "t2"].forEach(function (k) { if (o[k] !== undefined) d[k] = o[k] + dt; }); ["p1", "p2", "tp", "sl"].forEach(function (k) { if (o[k] !== undefined) d[k] = o[k] + dp; }); }
      else if (drag.part === "p1") { d.t1 = tm; d.p1 = p; } else if (drag.part === "p2") { d.t2 = tm; d.p2 = p; }
      else if (drag.part === "c12") { d.t1 = tm; d.p2 = p; } else if (drag.part === "c21") { d.t2 = tm; d.p1 = p; }
      else if (drag.part === "tp") { d.tp = p; } else if (drag.part === "sl") { d.sl = p; } else if (drag.part === "edge") { d.t2 = Math.max(tm, d.t1 + tf[1]); }
      dirty = true; return;
    }
    if (tool === "cursor") box.style.cursor = hit(q.x, q.y) ? "move" : "";
  }, true);
  function endDrag(e) {
    if (temp && e && e.pointerType === "touch" && temp._x !== undefined) { /* touch: drag to draw, lift the finger to finish */
      var q = pos(e); if (Math.hypot(q.x - temp._x, q.y - temp._y) > 12) { delete temp._x; delete temp._y; drawings.push(temp); sel = drawings.length - 1; temp = null; saveDrawings(); setTool("cursor"); lockChart(false); dirty = true; }
    }
    magEnd(); lastQ = null;
    if (drag) { drag = null; saveDrawings(); lockChart(false); }
  }
  box.addEventListener("pointerup", endDrag, true); box.addEventListener("pointercancel", endDrag, true);
  document.addEventListener("keydown", function (e) {
    if (e.target && /input|select|textarea/i.test(e.target.tagName)) return;
    if ((e.key === "Delete" || e.key === "Backspace") && sel >= 0) { drawings.splice(sel, 1); sel = -1; saveDrawings(); dirty = true; e.preventDefault(); }
    if (e.key === "Escape") { temp = null; sel = -1; setTool("cursor"); lockChart(false); dirty = true; }
  });

  /* ---------- toolbar ---------- */
  function setTool(n) { tool = n; temp = null; root.querySelectorAll("[data-tool]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tool") === n); }); box.classList.toggle("drawing", n !== "cursor"); }
  function setLang(l) {
    lang = l; store("qlc-lang", l);
    root.querySelectorAll("[data-t]").forEach(function (b) { b.title = t(b.getAttribute("data-t")); b.setAttribute("aria-label", t(b.getAttribute("data-t"))); });
    root.querySelectorAll("[data-l]").forEach(function (b) { b.textContent = t(b.getAttribute("data-l")); });
    root.querySelectorAll("[data-lang]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-lang") === l); });
    var tip = $(".qlc-tip"); tip.textContent = t("tip"); tip.dir = l === "ur" ? "rtl" : "ltr"; tip.classList.toggle("ur", l === "ur");
    quote(); if (root.querySelector(".qlc-st")) status(curSt); if (sym.tv && root.querySelector(".qlc-st em")) $(".qlc-st em").textContent = t("live") + " · TradingView"; if (sym.gold) align();
  }
  root.querySelectorAll("[data-tool]").forEach(function (b) { b.addEventListener("click", function () { setTool(b.getAttribute("data-tool")); }); });
  root.querySelectorAll("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); }); });
  var tfb = $(".qlc-tfb"), tfm = $(".qlc-tfm");
  function tfMenu(o) { tfm.hidden = !o; tfb.setAttribute("aria-expanded", o); }
  tfb.addEventListener("click", function (e) { e.stopPropagation(); tfMenu(tfm.hidden); });
  document.addEventListener("click", function (e) { if (!tfm.hidden && !tfm.contains(e.target)) tfMenu(false); });
  root.querySelectorAll("[data-tf]").forEach(function (b) { b.addEventListener("click", function () { tf = TFS.filter(function (x) { return x[0] === b.getAttribute("data-tf"); })[0]; store("qlc-tf", tf[0]); tfMenu(false); load(); }); });
  /* symbol picker: gold + every Binance crypto/USDT pair (list file is ~4 KB, loaded once) */
  var symb = $(".qlc-symb"), pm = $(".qlc-pm"), q = $(".qlc-q"), list = $(".qlc-list");
  function fmtVolRank(i) { return "#" + i; }
  function row(s, tag) { return '<button type="button" role="option" data-s="' + s.id + '"' + (s.id === sym.id ? ' class="on" aria-selected="true"' : "") + "><b>" + s.id.replace(/SPOT$/, "") + "</b><span>" + s.name.split(" · ")[0] + "</span><i>" + tag + "</i></button>"; }
  function renderList() {
    var t = q.value.trim().toUpperCase().replace(/[^A-Z0-9 ]/g, ""), n = 0;
    function ok(s) { return !t || s.id.indexOf(t) >= 0 || s.name.toUpperCase().indexOf(t) >= 0; }
    var gold = SYMS.filter(function (s) { return s.gold && ok(s); }).map(function (s) { return row(s, "Live"); }).join("");
    var tvh = TVSYMS.filter(ok).map(function (s) { return row(s, { fx: "Forex", metal: "Metal", energy: "Oil", index: "Index" }[s.grp]); }).join("");
    var cr = SYMS.map(function (s, i) { if (s.gold || !ok(s) || n++ > 400) return ""; return row(s, "#" + i); }).join("");
    var html = (gold ? '<p class="qlc-sec">Gold · live chart with our tools</p>' + gold : "") +
      (tvh ? '<p class="qlc-sec">Forex · Metals · Indices · Oil (TradingView)</p>' + tvh : "") +
      (cr ? '<p class="qlc-sec">Crypto · ' + (SYMS.length - 1) + " coins</p>" + cr : "");
    list.innerHTML = html || '<p class="qlc-none">No match</p>';
  }
  function openPick(o) { pm.hidden = !o; symb.setAttribute("aria-expanded", o); if (o) { q.value = ""; renderList(); setTimeout(function () { q.focus(); }, 0); } }
  function choose(id) { var s2 = findSym(id); if (!s2) return; sym = s2; store("qlc-sym", sym.id); openPick(false); load(); }
  symb.addEventListener("click", function (e) { e.stopPropagation(); openPick(pm.hidden); });
  q.addEventListener("input", renderList);
  q.addEventListener("keydown", function (e) { if (e.key === "Enter") { var b = list.querySelector("[data-s]"); if (b) choose(b.getAttribute("data-s")); } if (e.key === "Escape") openPick(false); });
  list.addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (b) choose(b.getAttribute("data-s")); });
  document.addEventListener("click", function (e) { if (!pm.hidden && !pm.contains(e.target) && e.target !== symb) openPick(false); });
  function loadList() {
    return fetch("data/crypto-pairs.json?v=" + new Date().toISOString().slice(0, 10)).then(function (r) { return r.json(); }).then(function (j) {
      var have = {}; SYMS.forEach(function (s) { have[s.id] = 1; });
      var top = [SYMS[0]], seen = {};
      j.pairs.forEach(function (p) { var s2 = findSym(p[0] + "USD") || mk(p[0], p[1]); if (have[s2.id]) s2.dp = p[1]; if (!seen[s2.id]) { seen[s2.id] = 1; top.push(s2); } });
      SYMS.forEach(function (s2) { if (!seen[s2.id] && !s2.gold) top.push(s2); });
      SYMS = top; listLoaded = true; if (!pm.hidden) renderList();
    }).catch(function () {});
  }
  var indb = $(".qlc-indb"), indm = $(".qlc-indm");
  indb.addEventListener("click", function (e) { e.stopPropagation(); indm.hidden = !indm.hidden; indb.setAttribute("aria-expanded", !indm.hidden); });
  document.addEventListener("click", function (e) { if (!indm.hidden && !indm.contains(e.target)) { indm.hidden = true; indb.setAttribute("aria-expanded", "false"); } });
  root.querySelectorAll("[data-ind]").forEach(function (c) { var k = c.getAttribute("data-ind"); c.checked = ind[k]; c.addEventListener("change", function () { ind[k] = c.checked; store("qlc-ind", JSON.stringify(ind)); fullData(); }); });
  root.querySelectorAll("[data-act]").forEach(function (b) {
    b.addEventListener("click", function () {
      var a = b.getAttribute("data-act");
      if (a === "del") { if (sel >= 0) { drawings.splice(sel, 1); sel = -1; saveDrawings(); dirty = true; } }
      else if (a === "clear") { drawings = []; sel = -1; saveDrawings(); dirty = true; }
      else if (a === "full") { var el = root; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); }
      else if (a === "shot") { shot(); }
    });
  });
  function shot() {
    sel = -1; render();
    var c = chart.takeScreenshot(true, false), g = c.getContext("2d"), s = c.width / box.clientWidth;
    g.drawImage(ov, 0, 0, ov.width, ov.height, 0, 0, box.clientWidth * s, box.clientHeight * s);
    g.font = "700 " + Math.round(14 * s) + "px 'Source Sans 3',Arial"; g.fillStyle = dark() ? "rgba(231,185,79,.9)" : "rgba(122,20,38,.9)";
    g.fillText(sym.id + " " + tf[2] + " · " + new Date().toLocaleString("en-GB", { timeZone: tz }) + " · qaziforextips.com", 10 * s, (paneH() - 10) * s);
    var a = document.createElement("a"); a.download = "qft-" + sym.id + "-" + tf[0] + "-" + Date.now() + ".png"; a.href = c.toDataURL("image/png"); a.click();
  }

  /* ---------- candle countdown ---------- */
  var cd = $(".qlc-cd");
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function countdown() {
    var b = raw[raw.length - 1];
    if (sym.tv || !b || (sym.gold && goldClosed())) { cd.hidden = true; return; }
    var left = Math.max(0, Math.round(nextB(b.time) - Date.now() / 1000)), y = p2y(b.close + off), pw = paneW();
    if (y === null || y < 0 || y > paneH() - 30) { cd.hidden = true; return; }
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), sc = left % 60;
    cd.textContent = d ? d + "d " + two(h) + "h" : h ? two(h) + ":" + two(m) + ":" + two(sc) : two(m) + ":" + two(sc);
    cd.style.background = b.close >= b.open ? P.up : P.down;
    cd.style.left = pw + "px"; cd.style.right = "auto"; cd.style.width = Math.max(40, box.clientWidth - pw) + "px"; cd.style.top = (y + 11) + "px";
    cd.hidden = false;
  }
  setInterval(function () { if (!document.hidden) countdown(); }, 1000);

  /* ---------- magnifier for touch drawing (zoomed view of the area under the finger) ---------- */
  var mag = $(".qlc-mag"), mg = mag.getContext("2d"), magBase = null, magOn = false;
  function magStart() { try { magBase = chart.takeScreenshot(); } catch (e) { magBase = null; } magOn = !!magBase; }
  function magDraw(q) {
    if (!magOn) return;
    var dpr = window.devicePixelRatio || 1, S = 150, Z = 2.4, r = S / 2 / Z, s = magBase.width / box.clientWidth, so = ov.width / box.clientWidth;
    if (mag.width !== S * dpr) { mag.width = S * dpr; mag.height = S * dpr; }
    mg.setTransform(dpr, 0, 0, dpr, 0, 0); mg.clearRect(0, 0, S, S);
    mg.save(); mg.beginPath(); mg.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); mg.clip();
    mg.fillStyle = P.bg; mg.fillRect(0, 0, S, S);
    mg.drawImage(magBase, (q.x - r) * s, (q.y - r) * s, 2 * r * s, 2 * r * s, 0, 0, S, S);
    mg.drawImage(ov, (q.x - r) * so, (q.y - r) * so, 2 * r * so, 2 * r * so, 0, 0, S, S);
    mg.strokeStyle = P.sel; mg.lineWidth = 1; mg.beginPath(); mg.moveTo(S / 2, 0); mg.lineTo(S / 2, S); mg.moveTo(0, S / 2); mg.lineTo(S, S / 2); mg.stroke();
    mg.restore();
    var W = paneW(), H = paneH(); /* keep the loupe away from the finger: opposite side, opposite half */
    mag.style.left = (q.x < W / 2 ? Math.max(8, W - S - 8) : 8) + "px"; mag.style.top = (q.y < H / 2 ? Math.max(8, H - S - 8) : 34) + "px"; mag.hidden = false;
  }
  function magEnd() { magOn = false; magBase = null; mag.hidden = true; }

  /* ---------- frame loop ---------- */
  var cdT = 0, lastQ = null;
  (function frame() {
    if (pending) { pending = false; if (fullNeeded) { fullNeeded = false; fullData(); } else lastUpdate(); quote(); if (!hover) showLegend(); dirty = true; }
    var ta = (tool !== "cursor" || sel >= 0) ? "none" : ""; if (box.style.touchAction !== ta) box.style.touchAction = ta; /* touch: no page scroll while drawing or moving a selected drawing */
    if (dirty || drawings.length || temp) { dirty = false; render(); if (lastQ && magOn) magDraw(lastQ); }
    if (pending === false && raw.length) { var nowS = Date.now(); if (nowS - cdT > 250) { cdT = nowS; countdown(); } }
    requestAnimationFrame(frame);
  })();

  setTool("cursor"); setLang(lang);
  if (findSym(want)) { load(); loadList(); }
  else loadList().then(function () { sym = findSym(want) || SYMS[0]; load(); });
})();
