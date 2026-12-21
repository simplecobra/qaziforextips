/* QFT Live Market chart (qaziforextips.com)
   Charts: TradingView Lightweight Charts(TM) v5 (Apache-2.0, attribution logo kept on the chart).
   Data: Binance public market data (no key). History = REST klines, live = aggTrade WebSocket (every trade, real time).
   Gold: PAXG/USDT candles aligned to the Kitco XAU spot price (same method as the home page chart). */
(function () {
  "use strict";
  var LC = window.LightweightCharts, root = document.getElementById("qlc");
  if (!LC || !root) return;

  var SYMS = [
    { id: "XAUUSD", name: "Gold 24/7 · XAU/USD (Binance, weekends too)", bin: "PAXGUSDT", gold: true, dp: 2 },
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
  /* Forex, metals and indices on OUR chart (unlimited drawings + indicators) from Deriv's free public market-data
     websocket (no login; prices match OANDA). Symbols Deriv does not have stay on the TradingView widget. If the feed
     cannot be reached, the symbol falls back to the widget automatically. */
  var DER = {};
  "AUDCAD AUDCHF AUDJPY AUDNZD AUDUSD EURAUD EURCAD EURCHF EURGBP EURJPY EURNZD EURUSD GBPAUD GBPCAD GBPCHF GBPJPY GBPNZD GBPUSD NZDJPY NZDUSD USDCAD USDCHF USDJPY".split(" ").forEach(function (k) { DER[k] = "frx" + k; });
  DER.XAUUSDSPOT = "frxXAUUSD"; DER.XAGUSD = "frxXAGUSD"; DER.XPTUSD = "frxXPTUSD";
  DER.US30 = "OTC_DJI"; DER.NAS100 = "OTC_NDX"; DER.SPX500 = "OTC_SPC"; DER.GER40 = "OTC_GDAXI"; DER.UK100 = "OTC_FTSE"; DER.JPN225 = "OTC_N225";
  function derDp(id) { return /JPY$/.test(id) ? 3 : id === "XAGUSD" ? 4 : /^X(AU|PT)/.test(id) ? 2 : /^(US30|NAS100|SPX500|GER40|UK100|JPN225)$/.test(id) ? 1 : 5; }
  var FUTB_ID = { USOIL: "CLUSDT", UKOIL: "BZUSDT" };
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
    ["XAUUSDSPOT", "OANDA:XAUUSD", "Gold (XAUUSD)", "metal"], ["XAGUSD", "OANDA:XAGUSD", "Silver / US Dollar", "metal"], ["XPTUSD", "OANDA:XPTUSD", "Platinum / US Dollar", "metal"],
    ["USOIL", "TVC:USOIL", "WTI Crude Oil", "energy"], ["UKOIL", "TVC:UKOIL", "Brent Crude Oil", "energy"],
    ["DXY", "CAPITALCOM:DXY", "US Dollar Index", "index"], ["US30", "OANDA:US30USD", "Dow Jones 30", "index"], ["NAS100", "OANDA:NAS100USD", "Nasdaq 100", "index"],
    ["SPX500", "OANDA:SPX500USD", "S&P 500", "index"], ["GER40", "OANDA:DE30EUR", "Germany 40 (DAX)", "index"], ["UK100", "OANDA:UK100GBP", "UK 100 (FTSE)", "index"], ["JPN225", "OANDA:JP225USD", "Japan 225 (Nikkei)", "index"],
    /* more FP Markets (cTrader) symbols, 14 Dec 2026 */
    ["USDNOK", "OANDA:USDNOK", "US Dollar / Norwegian Krone", "fx"], ["USDMXN", "OANDA:USDMXN", "US Dollar / Mexican Peso", "fx"], ["USDSGD", "OANDA:USDSGD", "US Dollar / Singapore Dollar", "fx"],
    ["USDSEK", "OANDA:USDSEK", "US Dollar / Swedish Krona", "fx"], ["NZDCAD", "OANDA:NZDCAD", "New Zealand Dollar / Canadian Dollar", "fx"], ["EURSEK", "OANDA:EURSEK", "Euro / Swedish Krona", "fx"],
    ["GBPSGD", "OANDA:GBPSGD", "British Pound / Singapore Dollar", "fx"], ["EURNOK", "OANDA:EURNOK", "Euro / Norwegian Krone", "fx"], ["EURHUF", "OANDA:EURHUF", "Euro / Hungarian Forint", "fx"],
    ["USDPLN", "OANDA:USDPLN", "US Dollar / Polish Zloty", "fx"], ["USDDKK", "OANDA:USDDKK", "US Dollar / Danish Krone", "fx"], ["GBPNOK", "OANDA:GBPNOK", "British Pound / Norwegian Krone", "fx"],
    ["NZDCHF", "OANDA:NZDCHF", "New Zealand Dollar / Swiss Franc", "fx"], ["EURZAR", "OANDA:EURZAR", "Euro / South African Rand", "fx"], ["USDZAR", "OANDA:USDZAR", "US Dollar / South African Rand", "fx"],
    ["EURMXN", "OANDA:EURMXN", "Euro / Mexican Peso", "fx"], ["EURPLN", "OANDA:EURPLN", "Euro / Polish Zloty", "fx"], ["NZDSGD", "OANDA:NZDSGD", "New Zealand Dollar / Singapore Dollar", "fx"],
    ["USDHUF", "OANDA:USDHUF", "US Dollar / Hungarian Forint", "fx"], ["EURCZK", "OANDA:EURCZK", "Euro / Czech Koruna", "fx"], ["USDCZK", "OANDA:USDCZK", "US Dollar / Czech Koruna", "fx"],
    ["EURDKK", "OANDA:EURDKK", "Euro / Danish Krone", "fx"], ["USDCNH", "OANDA:USDCNH", "US Dollar / Chinese Yuan (offshore)", "fx"], ["GBPSEK", "OANDA:GBPSEK", "British Pound / Swedish Krona", "fx"],
    ["GBPPLN", "OANDA:GBPPLN", "British Pound / Polish Zloty", "fx"], ["AUDSGD", "OANDA:AUDSGD", "Australian Dollar / Singapore Dollar", "fx"], ["CHFSGD", "OANDA:CHFSGD", "Swiss Franc / Singapore Dollar", "fx"],
    ["EURSGD", "OANDA:EURSGD", "Euro / Singapore Dollar", "fx"], ["GBPDKK", "OANDA:GBPDKK", "British Pound / Danish Krone", "fx"], ["USDTHB", "FX_IDC:USDTHB", "US Dollar / Thai Baht", "fx"],
    ["USDBRL", "FX_IDC:USDBRL", "US Dollar / Brazilian Real", "fx"], ["XAUEUR", "OANDA:XAUEUR", "Gold / Euro", "metal"], ["XAUGBP", "OANDA:XAUGBP", "Gold / British Pound", "metal"],
    ["XAUAUD", "OANDA:XAUAUD", "Gold / Australian Dollar", "metal"], ["XAUSGD", "OANDA:XAUSGD", "Gold / Singapore Dollar", "metal"], ["XAUCNH", "FX_IDC:XAUCNH", "Gold / Chinese Yuan", "metal"],
    ["XAGEUR", "OANDA:XAGEUR", "Silver / Euro", "metal"], ["XAGAUD", "OANDA:XAGAUD", "Silver / Australian Dollar", "metal"], ["XAGSGD", "OANDA:XAGSGD", "Silver / Singapore Dollar", "metal"],
    ["XPDUSD", "OANDA:XPDUSD", "Palladium / US Dollar", "metal"], ["XCUUSD", "OANDA:XCUUSD", "Copper / US Dollar", "metal"], ["XALUSD", "TVC:ALUMINUM", "Aluminium / US Dollar", "metal"],
    ["XNIUSD", "TVC:NICKEL", "Nickel / US Dollar", "metal"], ["XZNUSD", "TVC:ZINC", "Zinc / US Dollar", "metal"], ["XPBUSD", "TVC:LEAD", "Lead / US Dollar", "metal"],
    ["AUS200", "OANDA:AU200AUD", "Australia 200 (ASX)", "index"], ["HK50", "OANDA:HK33HKD", "Hong Kong 50 (Hang Seng)", "index"], ["CHINA50", "OANDA:CN50USD", "China A50", "index"],
    ["EURO50", "OANDA:EU50EUR", "Euro Stoxx 50", "index"], ["FRA40", "OANDA:FR40EUR", "France 40 (CAC)", "index"], ["SPA35", "OANDA:ESPIXEUR", "Spain 35 (IBEX)", "index"],
    ["VIX", "TVC:VIX", "Volatility Index (VIX)", "index"], ["NATGAS", "OANDA:NATGASUSD", "Natural Gas", "energy"], ["COFFEE", "ICEUS:KC1!", "Coffee", "agri"],
    ["COCOA", "ICEUS:CC1!", "Cocoa", "agri"], ["SUGAR", "ICEUS:SB1!", "Sugar", "agri"], ["COTTON", "ICEUS:CT1!", "Cotton", "agri"],
    ["WHEAT", "OANDA:WHEATUSD", "Wheat", "agri"], ["CORN", "OANDA:CORNUSD", "Corn", "agri"], ["US10YR", "TVC:US10Y", "US 10-Year Treasury Note", "bond"]
  ].map(function (x) { var d = DER[x[0]], fb = FUTB_ID[x[0]], cal = x[0] === "DXY";
    return { id: x[0], tv: d || fb || cal ? null : x[1], tvAlt: x[1], der: d || null, bin: fb || undefined, fut: !!fb, calc: cal ? "dxy" : null, dp: d ? derDp(x[0]) : cal ? 3 : 2, name: x[0] === "XAUUSDSPOT" ? x[2] : (cal ? x[2] + " (calculated)" : x[2]) + " · " + x[0], grp: x[3] }; });
  /* Oil: Binance USDT-margined WTI (CLUSDT) and Brent (BZUSDT) perpetuals; DXY: calculated live from the Deriv forex feed (ICE formula) */
  var FUTB = { XAUUSDT: 1 }; Object.keys(FUTB_ID).forEach(function (k) { FUTB[FUTB_ID[k]] = 1; });
  /* Broker feed: FP Markets prices through our own cTrader Open API relay (QFT Feed). When it has a symbol, that symbol is drawn
     from broker candles + live broker ticks; if the relay can't be reached, the symbol quietly goes back to Deriv / TradingView. */
  var FEED = "", CTN = 0; try { FEED = String(window.QFT_FEED || root.getAttribute("data-feed") || (function(){var v=localStorage.getItem("qlc-feed");if(v&&/(qft-feed\.qazi-basit1\.workers\.dev\/?$|sslip\.io)/.test(v)){localStorage.removeItem("qlc-feed");v=null}return v})() || "https://feed.qaziforextips.com").replace(/\/+$/, ""); } catch (e) {}
  /* backup broker feed (IC Markets cTrader) on the same relay under /b: used only when the main feed stops answering */
  var FEED0 = FEED, FEEDB = "https://qft-feed.qazi-basit1.workers.dev/b" /* main feed: Oracle server; backup: Cloudflare (IC Markets) */, bkMap = null, bkWatch = 0;
  function useBackup(cb) { if (!FEEDB || FEED === FEEDB) return cb(false);
    var go = function () { if (!bkMap || !sym || !bkMap[sym.id]) return cb(false); FEED = FEEDB;
      if (!bkWatch) bkWatch = setInterval(function () { /* every 5 minutes: go back to the main feed once it answers again */
        getJ(FEED0 + "/status").then(function (j) { if (!j || !j.connected || !j.upstream || FEED === FEED0) return; FEED = FEED0; clearInterval(bkWatch); bkWatch = 0; if (sym && sym.ct) { sym._bktry = 0; load(); } }).catch(function () {}); }, 300000);
      cb(true); };
    if (bkMap) go(); else getJ(FEEDB + "/sym").then(function (j) { bkMap = j && j.map; go(); }).catch(function () { cb(false); }); }
  function ctApply(map) { if (!map) return; TVSYMS.forEach(function (s) { var m = map[s.id];
      if (m && !s._ctfail) { if (!s._orig) s._orig = { tv: s.tv, calc: s.calc, fut: s.fut, bin: s.bin, dp: s.dp, name: s.name }; s.ct = m.id; s.ct0 = m.id; s.ctd = m.d; s.name = s._orig.name.replace(" (calculated)", ""); s.dp = m.d; s.tv = null; s.calc = null; s.fut = false; } }); }
  function ctAct() { return !!(sym && sym.ct && !sym._ctfail && tf[1] >= 60); }
  var CTMAP0 = {"XAUUSDSPOT":{"id":41,"d":2},"XAGUSD":{"id":42,"d":3},"XPTUSD":{"id":97,"d":2},"US30":{"id":978,"d":2},"NAS100":{"id":977,"d":2},"SPX500":{"id":979,"d":2},"GER40":{"id":552,"d":2},"UK100":{"id":965,"d":2},"JPN225":{"id":653,"d":2},"USOIL":{"id":1059,"d":3},"UKOIL":{"id":100,"d":3},"DXY":{"id":981,"d":3},"AUDCAD":{"id":18,"d":5},"AUDCHF":{"id":23,"d":5},"AUDJPY":{"id":11,"d":3},"AUDNZD":{"id":20,"d":5},"AUDUSD":{"id":5,"d":5},"CADCHF":{"id":27,"d":5},"CADJPY":{"id":15,"d":3},"CHFJPY":{"id":13,"d":3},"EURAUD":{"id":14,"d":5},"EURCAD":{"id":17,"d":5},"EURCHF":{"id":10,"d":5},"EURGBP":{"id":9,"d":5},"EURJPY":{"id":3,"d":3},"EURNZD":{"id":26,"d":5},"EURUSD":{"id":1,"d":5},"GBPAUD":{"id":16,"d":5},"GBPCAD":{"id":19,"d":5},"GBPCHF":{"id":40,"d":5},"GBPJPY":{"id":7,"d":3},"GBPNZD":{"id":25,"d":5},"GBPUSD":{"id":2,"d":5},"NZDJPY":{"id":21,"d":3},"NZDUSD":{"id":12,"d":5},"USDCAD":{"id":8,"d":5},"USDCHF":{"id":6,"d":5},"USDJPY":{"id":4,"d":3},"USDNOK":{"id":22,"d":5},"USDMXN":{"id":24,"d":5},"USDSGD":{"id":28,"d":5},"USDSEK":{"id":29,"d":5},"NZDCAD":{"id":30,"d":5},"EURSEK":{"id":31,"d":5},"GBPSGD":{"id":32,"d":5},"EURNOK":{"id":33,"d":5},"EURHUF":{"id":34,"d":3},"USDPLN":{"id":35,"d":5},"USDDKK":{"id":36,"d":5},"GBPNOK":{"id":37,"d":5},"NZDCHF":{"id":39,"d":5},"EURZAR":{"id":46,"d":5},"USDZAR":{"id":49,"d":5},"EURMXN":{"id":50,"d":5},"EURPLN":{"id":51,"d":5},"NZDSGD":{"id":53,"d":5},"USDHUF":{"id":54,"d":3},"EURCZK":{"id":55,"d":5},"USDCZK":{"id":56,"d":5},"EURDKK":{"id":57,"d":5},"USDCNH":{"id":60,"d":4},"GBPSEK":{"id":61,"d":5},"GBPPLN":{"id":62,"d":5},"AUDSGD":{"id":64,"d":5},"CHFSGD":{"id":75,"d":5},"EURSGD":{"id":82,"d":5},"GBPDKK":{"id":83,"d":5},"USDTHB":{"id":91,"d":5},"XAUEUR":{"id":93,"d":2},"XAUGBP":{"id":1176,"d":2},"XAUAUD":{"id":1184,"d":2},"XAUSGD":{"id":1177,"d":2},"XAUCNH":{"id":1183,"d":2},"XAGEUR":{"id":92,"d":3},"XAGAUD":{"id":1185,"d":3},"XAGSGD":{"id":1178,"d":3},"XPDUSD":{"id":95,"d":2},"XCUUSD":{"id":1175,"d":2},"XALUSD":{"id":1174,"d":2},"XNIUSD":{"id":1173,"d":2},"XZNUSD":{"id":1172,"d":2},"XPBUSD":{"id":1171,"d":2},"AUS200":{"id":292,"d":2},"HK50":{"id":590,"d":2},"CHINA50":{"id":373,"d":2},"EURO50":{"id":510,"d":2},"FRA40":{"id":538,"d":2},"SPA35":{"id":896,"d":2},"VIX":{"id":1000,"d":2},"COFFEE":{"id":1163,"d":2},"COCOA":{"id":1166,"d":2},"SUGAR":{"id":1170,"d":2},"COTTON":{"id":1169,"d":2},"WHEAT":{"id":1164,"d":2},"CORN":{"id":1167,"d":2},"NATGAS":{"id":1160,"d":3},"US10YR":{"id":1162,"d":2}}; /* FP Markets symbols at build time, so the very first visit needs no extra round trip */
  try { var ctc = JSON.parse(localStorage.getItem("qlc-ctmap") || "null"); if (FEED) { ctApply(CTMAP0); if (ctc && Date.now() - ctc.t < 7 * 86400000) ctApply(ctc.map); } } catch (e) { if (FEED) ctApply(CTMAP0); }
  if (FEED) setTimeout(function () { getJ(FEED + "/sym").then(function (j) { if (!j || !j.map) return; var had = sym && sym.ct; try { localStorage.setItem("qlc-ctmap", JSON.stringify({ t: Date.now(), map: j.map })); } catch (e) {}
      ctApply(j.map); if (sym && sym.ct && !had && typeof load === "function") load(); try { if (wlOpen) wlStart(); } catch (x) {} }).catch(function () {}); }, 0);
  /* [id, nominal seconds, label, Binance interval, months per bar (0 = fixed length), name, group] */
  var TFS = [
    ["1s", 1, "1s", "1s", 0, "1 second", "sec"], ["5s", 5, "5s", "1s", 0, "5 seconds", "sec", true], ["15s", 15, "15s", "1s", 0, "15 seconds", "sec", true], ["30s", 30, "30s", "1s", 0, "30 seconds", "sec", true],
    ["1m", 60, "1m", "1m", 0, "1 minute", "min"], ["3m", 180, "3m", "3m", 0, "3 minutes", "min"], ["5m", 300, "5m", "5m", 0, "5 minutes", "min"],
    ["15m", 900, "15m", "15m", 0, "15 minutes", "min"], ["30m", 1800, "30m", "30m", 0, "30 minutes", "min"],
    ["1h", 3600, "1H", "1h", 0, "1 hour", "hr"], ["2h", 7200, "2H", "2h", 0, "2 hours", "hr"], ["4h", 14400, "4H", "4h", 0, "4 hours", "hr"],
    ["6h", 21600, "6H", "6h", 0, "6 hours", "hr"], ["8h", 28800, "8H", "8h", 0, "8 hours", "hr"], ["12h", 43200, "12H", "12h", 0, "12 hours", "hr"],
    ["1d", 86400, "1D", "1d", 0, "1 day", "day"], ["3d", 259200, "3D", "3d", 0, "3 days", "day"], ["1w", 604800, "1W", "1w", 0, "1 week", "day"],
    ["1M", 2629800, "1M", "1M", 1, "1 month", "mon"], ["3M", 7889400, "3M", "1M", 3, "3 months", "mon"], ["6M", 15778800, "6M", "1M", 6, "6 months", "mon"],
    ["1Y", 31557600, "1Y", "1M", 12, "1 year", "mon"]
  ];
  var QUICK = ["1m", "5m", "15m", "1h", "4h"];
  /* custom intervals (TradingView paid feature): built by joining smaller candles; [.., group "cust", custom = true] */
  var BIV = [["1s", 1], ["1m", 60], ["3m", 180], ["5m", 300], ["15m", 900], ["30m", 1800], ["1h", 3600], ["2h", 7200], ["4h", 14400], ["6h", 21600], ["8h", 28800], ["12h", 43200], ["1d", 86400]];
  function ctfMake(n, u) { var secs = n * (u === "m" ? 60 : u === "h" ? 3600 : 86400), id = n + u; if (TFS.some(function (x) { return x[0] === id || (x[1] === secs && !x[4]); })) return null;
    var base = BIV.filter(function (b) { return secs % b[1] === 0 && b[1] < secs; }).pop(); if (!base || secs > 30 * 86400) return null;
    return [id, secs, n + (u === "m" ? "m" : u === "h" ? "H" : "D"), base[0], 0, n + " " + (u === "m" ? "minutes" : u === "h" ? "hours" : "days"), "cust", true]; }
  var CTF = []; try { CTF = JSON.parse(localStorage.getItem("qlc-ctf") || "[]") || []; } catch (e) { CTF = []; }
  CTF = CTF.filter(function (c) { var x = ctfMake(+c.n, c.u); if (x) TFS.push(x); return !!x; });
  /* candle start for a time (seconds), matching Binance: weeks start Monday, 3-day bars are offset by one day, months are calendar months */
  function bucket(sec) {
    if (tf[4]) { var d = new Date(sec * 1000), m = d.getUTCMonth(); return Date.UTC(d.getUTCFullYear(), m - (m % tf[4]), 1) / 1000; }
    if (tf[0] === "1w") return Math.floor((sec - 345600) / 604800) * 604800 + 345600;
    if (tf[0] === "3d") return Math.floor((sec - 86400) / 259200) * 259200 + 86400;
    return Math.floor(sec / tf[1]) * tf[1];
  }
  function nextB(t) { if (tf[4]) { var d = new Date(t * 1000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + tf[4], 1) / 1000; } return t + tf[1]; }
  function aggregate(bars) { /* 1M bars -> 3M / 6M / 1Y bars */
    if (tf[4] <= 1 && !tf[7]) return bars; var out = [];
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
    en: { cursor: "Cursor", trend: "Trend line", hline: "Horizontal line", rect: "Rectangle", fib: "Fib retracement", long: "Long position", short: "Short position", ray: "Ray (extended trend line)", hray: "Horizontal ray", vline: "Vertical line", measure: "Price range / measure", del: "Delete selected (Del)", clear: "Clear all drawings", ind: "Indicators", alerts: "Alerts (price and indicator)", shot: "Save chart picture", full: "Full screen", exitfull: "Exit full screen", live: "LIVE", recon: "Reconnecting…", closed: "Gold closed (weekend)", load: "Loading…", ch24: "24h", tip: "Pick a tool on the left, then click on the chart. Drag a drawing to move it. Right-click the chart for more options.", set: "Chart settings", ctype: "Chart type", undo: "Undo (Ctrl+Z)", redo: "Redo (Ctrl+Y)", magnet: "Magnet: snap to candle open / high / low / close", lockall: "Lock all drawings", hideall: "Hide all drawings" },
    ur: { cursor: "کرسر", trend: "ٹرینڈ لائن", hline: "ہوریزونٹل لائن", rect: "ریکٹینگل باکس", fib: "فبوناچی ریٹریسمنٹ", long: "لانگ (بائے) پوزیشن", short: "شارٹ (سیل) پوزیشن", ray: "رے (آگے تک جانے والی ٹرینڈ لائن)", hray: "ہوریزونٹل رے", vline: "ورٹیکل لائن", measure: "پرائس رینج ناپیں", del: "منتخب ڈرائنگ ڈیلیٹ کریں", clear: "تمام ڈرائنگ صاف کریں", ind: "انڈیکیٹرز", alerts: "الرٹس (پرائس اور انڈیکیٹر)", shot: "چارٹ کی تصویر محفوظ کریں", full: "فل سکرین", exitfull: "فل سکرین بند کریں", live: "لائیو", recon: "دوبارہ کنیکٹ ہو رہا ہے…", closed: "گولڈ مارکیٹ بند (ویک اینڈ)", load: "لوڈ ہو رہا ہے…", ch24: "24 گھنٹے", tip: "بائیں طرف سے ٹول چنیں، پھر چارٹ پر کلک کریں۔ ڈرائنگ کو کھینچ کر ہلا سکتے ہیں۔" , set: "چارٹ سیٹنگز", ctype: "چارٹ ٹائپ", undo: "واپس (Ctrl+Z)", redo: "دوبارہ (Ctrl+Y)", magnet: "میگنیٹ: کینڈل کے اوپن، ہائی، لو، کلوز پر چپکائیں", lockall: "ساری ڈرائنگ لاک کریں", hideall: "ساری ڈرائنگ چھپائیں" },
    hi: { cursor: "कर्सर", trend: "ट्रेंड लाइन", hline: "हॉरिज़ॉन्टल लाइन", rect: "रेक्टेंगल", fib: "फिबोनाची रिट्रेसमेंट", long: "लॉन्ग (बाय) पोज़िशन", short: "शॉर्ट (सेल) पोज़िशन", ray: "रे (आगे बढ़ती ट्रेंड लाइन)", hray: "हॉरिज़ॉन्टल रे", vline: "वर्टिकल लाइन", measure: "प्राइस रेंज मापें", del: "चुनी ड्रॉइंग डिलीट करें", clear: "सारी ड्रॉइंग हटाएँ", ind: "इंडिकेटर", alerts: "अलर्ट (प्राइस और इंडिकेटर)", shot: "चार्ट की फोटो सेव करें", full: "फुल स्क्रीन", exitfull: "फुल स्क्रीन बंद करें", live: "लाइव", recon: "फिर से कनेक्ट हो रहा है…", closed: "गोल्ड मार्केट बंद (वीकेंड)", load: "लोड हो रहा है…", ch24: "24 घंटे", tip: "बाईं ओर से टूल चुनें, फिर चार्ट पर क्लिक करें। ड्रॉइंग को खींचकर हिला सकते हैं।" }
  };
  var lang = store("qlc-lang") || "en"; if (!L[lang]) lang = "en";
  function t(k) { return (L[lang] && L[lang][k]) || L.en[k]; }
  var SLOT; /* multi-chart cell number (live-chart-embed.html?slot=N): each cell keeps its own symbol, timeframe and indicators */
  function slotK(k) { if (SLOT === undefined) { try { SLOT = new URLSearchParams(location.search).get("slot") || ""; } catch (e) { SLOT = ""; } if (!/^[1-8]$/.test(SLOT)) SLOT = ""; }
    return SLOT && /^qlc-(sym|tf|ind|std|is|mig1|wlopen|legc|cmp)$/.test(k) ? k + "-s" + SLOT : k; }
  function BS0() { var v = +store("qlc-bs"); return v >= 2 && v <= 60 ? v : 12; } /* candle width: TradingView-like default, then the user's own zoom is remembered */
  function store(k, v) { k = slotK(k); try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }

  /* ---------- state ---------- */
  var qs = new URLSearchParams(location.search);
  var want = String(qs.get("symbol") || store("qlc-sym") || root.getAttribute("data-symbol") || "XAUUSD").toUpperCase().replace(/[^A-Z0-9]/g, "");
  function symLbl(id) { return id === "XAUUSD" ? "XAUUSD 24/7" : String(id).replace(/SPOT$/, ""); }
  /* plain "XAUUSD" is the normal broker-hours gold chart; the Binance feed is "XAUUSD 24/7". Visitors who never picked a gold chart themselves move to the normal one once, with their drawings */
  if (want === "XAUUSD" && !qs.get("symbol") && store("qlc-gold2") !== "1") { want = "XAUUSDSPOT"; store("qlc-sym", want); try { if (!store("qlc-draw-XAUUSDSPOT") && store("qlc-draw-XAUUSD")) store("qlc-draw-XAUUSDSPOT", store("qlc-draw-XAUUSD")); } catch (e) {} }
  store("qlc-gold2", "1");
  function findSym(id) { return SYMS.concat(TVSYMS).filter(function (s) { return s.id === id; })[0]; }
  var sym = findSym(want) || SYMS[0];
  function findTf(id) { return TFS.filter(function (x) { return x[0] === id; })[0]; }
  var tf = findTf(qs.get("tf") || store("qlc-tf") || "15m") || findTf("15m");
  if (qs.get("tf") && findTf(qs.get("tf"))) store("qlc-tf", tf[0]); /* a link's timeframe becomes the user's choice; the URL keeps no tf, so a refresh shows the last timeframe picked */
  /* timeframe bar like TradingView: every timeframe the user picks joins the bar (saved); the star in "More" adds or removes it */
  try { var qq = JSON.parse(store("qlc-qtf") || "null"); if (Array.isArray(qq) && qq.length) QUICK = qq.filter(function (x) { return typeof x === "string"; }).slice(0, 12); } catch (e) {}
  function quickHTML() { return QUICK.map(findTf).filter(Boolean).sort(function (a, b) { return a[1] - b[1]; }).map(function (x) { return '<button type="button" data-tf="' + x[0] + '" title="' + x[5] + '">' + x[2] + "</button>"; }).join(""); }
  function tfStar(id) { return '<span class="qlc-tst' + (QUICK.indexOf(id) >= 0 ? " on" : "") + '" data-tfstar="' + id + '" role="button" aria-label="Show on the toolbar" title="On the toolbar (click again to remove)">★</span>'; }
  var ind = { ema20: true, ema50: true, ema200: false, vol: true, rsi: false, bb: false, vwap: false, macd: false, pdhl: false };
  try { var si = JSON.parse(store("qlc-ind") || "null"); if (si) for (var k in ind) if (k in si) ind[k] = !!si[k]; } catch (e) {}
  /* per-indicator settings (like TradingView's indicator Inputs / Style tabs) */
  var IDEF = { ema20: { len: 20, color: "#2962ff", w: 1.5 }, ema50: { len: 50, color: "#f59e0b", w: 1.5 }, ema200: { len: 200, color: "#9c27b0", w: 1.5 },
    bb: { len: 20, mult: 2, up: "#2196f3", mid: "#ff9800", lo: "#2196f3", w: 1 }, vwap: { color: "#e91e63", w: 2 }, pdhl: { hi: "#00897b", lo: "#c62828" },
    vol: { up: "#089981", dn: "#f23645", op: 30 }, rsi: { len: 14, ob: 70, os: 30, color: "#7e57c2", w: 1.5 }, macd: { fast: 12, slow: 26, sig: 9, mcol: "#2962ff", scol: "#ff6d00", hup: "#26a69a", hdn: "#ef5350" } };
  var IS = JSON.parse(JSON.stringify(IDEF));
  try { var si2 = JSON.parse(store("qlc-is") || "null"); if (si2) for (var k3 in IS) if (si2[k3]) for (var k4 in IS[k3]) if (k4 in si2[k3]) IS[k3][k4] = si2[k3][k4]; if (si2) for (var k5 in IS) if (si2[k5] && si2[k5].hid) IS[k5].hid = true; } catch (e) {}
  function saveIS() { store("qlc-is", JSON.stringify(IS)); }
  function eLen(k) { return Math.max(1, Math.round(+IS[k].len || 1)); }
  try { GSEL = JSON.parse(store("qlc-gsel") || "{}") || {}; } catch (e) { GSEL = {}; }
  var raw = [], off = 0, ws = null, wsTry = 0, gen = 0, dirty = false, lastMsg = 0, hiddenAt = 0;
  var tool = "cursor", drawings = [], sel = -1, temp = null, drag = null, mq = null;
  /* chart settings (like TradingView's Chart settings dialog); "" = follow the site's light / dark theme */
  var DEF = { tcur: true, dwI: true, dwX: true, dwV: true, evs: "H", evH: true, evM: false, evL: false, evC: "sym", ctype: "candles", upC: "", dnC: "", body: true, border: true, wick: true, bUp: "", bDn: "", wUp: "", wDn: "", prevClr: false, prec: "auto", tz: "local", h12: "0",
    slTitle: true, slOhlc: true, slChg: true, slVol: false,
    lastLbl: true, pLine: true, cd: true, hilo: false, pdc: false, mode: "0", inv: false, scalePos: "right",
    bg: "", txtC: "", fs: "12", gridV: true, gridH: true, gridC: "", gridA: 7, xhC: "", xhSt: "3", xhMode: "0", wmark: true, rOff: 12, mTop: 8, mBot: 8 };
  var SET = Object.assign({}, DEF);
  try { var ss = JSON.parse(store("qlc-set") || "null"); if (ss) for (var k2 in DEF) if (k2 in ss) SET[k2] = ss[k2]; if (ss) ["bg2", "bgT", "scLC", "sesBC"].forEach(function (k3) { if (k3 in ss) SET[k3] = ss[k3]; }); if (ss && ss.evs !== undefined && ss.evH === undefined) { var e0 = String(ss.evs); SET.evH = e0.indexOf("H") >= 0; SET.evM = e0.indexOf("M") >= 0; SET.evL = false; } } catch (e) {}
  function saveSet() { store("qlc-set", JSON.stringify(SET)); try { if (thCur) { TSL[thCur] = thPick(); store("qlc-setT", JSON.stringify(TSL)); store("qlc-setTh", thCur); } } catch (e) {} }
  /* Qazi 18 Dec 2026: chart colours are kept per theme. A light template (white background) never shows in dark mode, and the light colours come back when you switch back to light. */
  var THK = ["upC", "dnC", "bUp", "bDn", "wUp", "wDn", "bg", "bg2", "bgT", "txtC", "gridC", "gridA", "xhC", "scLC", "sesBC"];
  var THD = { upC: "", dnC: "", bUp: "", bDn: "", wUp: "", wDn: "", bg: "", bg2: "", bgT: "solid", txtC: "", gridC: "", gridA: 7, xhC: "", scLC: "", sesBC: "" };
  var TSL = {}, thCur = "";
  try { TSL = JSON.parse(store("qlc-setT") || "{}") || {}; thCur = store("qlc-setTh") || ""; } catch (e) { TSL = {}; }
  function thNow() { return document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"; }
  function bgLight(c) { var m = /^#([0-9a-f]{6})$/i.exec(String(c || "")); if (!m) return null; var n = parseInt(m[1], 16); return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255 > 0.5; }
  function thPick() { var o = {}; THK.forEach(function (k) { if (k in SET) o[k] = SET[k]; }); return o; }
  function thSwitch(to) {
    if (thCur === to) return;
    if (thCur) TSL[thCur] = thPick();
    var sl = TSL[to];
    if (sl) THK.forEach(function (k) { SET[k] = k in sl ? sl[k] : THD[k]; });
    else if (SET.bg && bgLight(SET.bg) === (to === "dark")) { if (!thCur) TSL[to === "dark" ? "light" : "dark"] = thPick(); THK.forEach(function (k) { SET[k] = THD[k]; }); }
    thCur = to; saveSet();
  }
  thSwitch(thNow());
  var magnet = +(store("qlc-mag") || 0) || 0, magLast = magnet || 1, stay = store("qlc-stay") !== null ? store("qlc-stay") === "1" : !!(window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches), /* stay in drawing mode: on by default with a mouse (right-click on the chart ends it), off on touch screens */ cmode = store("qlc-cm") || "cross", GSEL = {}, lockAll = false, hideAll = false, undoS = [], redoS = [];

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
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    set: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
    candles: '<path d="M7 3v4M7 16v5M17 3v6M17 15v6"/><rect x="5" y="7" width="4" height="9" fill="currentColor"/><rect x="15" y="9" width="4" height="6"/>',
    hollow: '<path d="M7 3v4M7 16v5M17 3v6M17 15v6"/><rect x="5" y="7" width="4" height="9"/><rect x="15" y="9" width="4" height="6" fill="currentColor"/>',
    bars: '<path d="M7 3v18M4 7h3M7 16h3M17 5v14M14 9h3M17 14h3"/>',
    vcandles: '<path d="M6 3v4M6 17v4M16 2v4M16 18v4"/><rect x="4.5" y="7" width="3" height="10" fill="currentColor"/><rect x="12" y="6" width="8" height="12"/>',
    hlcarea: '<path d="M3 9l5-4 5 3 8-5"/><path d="M3 13l5-3 5 2 8-4" opacity=".6"/><path d="M3 18l5-3 5 2 8-4"/><path d="M3 9l5-4 5 3 8-5v5l-8 4-5-2-5 3z" fill="currentColor" opacity=".2" stroke="none"/>',
    ha: '<path d="M6 4v16M12 2v18M18 6v14"/><rect x="4" y="8" width="4" height="7" fill="currentColor"/><rect x="10" y="5" width="4" height="8" fill="currentColor"/><rect x="16" y="9" width="4" height="7"/>',
    line: '<path d="M3 17l5-6 4 3 5-8 4 4"/>',
    area: '<path d="M3 17l5-6 4 3 5-8 4 4v10H3z" fill="currentColor" opacity=".25"/><path d="M3 17l5-6 4 3 5-8 4 4"/>',
    baseline: '<path d="M3 12h18" stroke-dasharray="2 2"/><path d="M3 15l4-6 4 2 4-7 3 9 3-2"/>',
    magnet: '<path d="M6 3v8a6 6 0 0012 0V3M6 7h4M14 7h4"/>',
    lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h11a5 5 0 010 10h-3"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9a5 5 0 000 10h3"/>',
    clone: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
    cross: '<path d="M12 3v18M3 12h18"/>',
    dot: '<circle cx="12" cy="12" r="3" fill="currentColor"/>',
    arrowc: '<path d="M6 3l13 7.5-5.5 1.6L11 18z"/>',
    eraser: '<path d="M4 16l9-9 6 6-6 6H8z"/><path d="M8 19h12M9.5 10.5l6 6"/>',
    info: '<path d="M4 19L18 7"/><circle cx="4" cy="19" r="2"/><circle cx="18" cy="7" r="2"/><rect x="12" y="13" width="9" height="7" rx="1"/>',
    extline: '<path d="M2 21L22 3"/><circle cx="8" cy="15.6" r="2"/><circle cx="16" cy="8.4" r="2"/>',
    arrow: '<path d="M4 20L19 5"/><path d="M11 5h8v8"/>',
    crossline: '<path d="M12 2v20M2 12h20"/><circle cx="12" cy="12" r="2"/>',
    channel: '<path d="M3 15L15 3M9 21L21 9"/><path d="M6 18L18 6" stroke-dasharray="2 2"/>',
    fibext: '<path d="M3 6h18M3 11h18M3 15h18M3 19h18"/><path d="M4 19l5-11 5 7" stroke-dasharray="2 2"/>',
    fibtz: '<path d="M4 3v18M7 3v18M10 3v18M14 3v18M20 3v18"/>',
    pitchfork: '<path d="M3 20L12 11"/><path d="M12 11L21 2M8 7l13 1M16 15l5-7" />',
    xabcd: '<path d="M2 18L7 6l4 8 5-10 6 14"/>',
    abcd: '<path d="M3 18L9 6l5 8 7-11"/>',
    hs: '<path d="M2 18l4-7 3 4 4-11 3 11 3-4 3 7"/><path d="M5 15h15" stroke-dasharray="2 2"/>',
    elliott: '<path d="M2 20l4-7 3 3 5-12 3 6 5-6"/>',
    eabc: '<path d="M3 5l6 12 5-6 7 9"/>',
    pricerange: '<path d="M4 4h16M4 20h16M12 6v12M9 9l3-3 3 3M9 15l3 3 3-3"/>',
    daterange: '<path d="M4 4v16M20 4v16M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3"/>',
    brush: '<path d="M3 17c3-1 4-7 7-7s3 6 6 5 3-6 5-7"/>',
    circle: '<circle cx="12" cy="12" r="8"/>',
    ellipse: '<ellipse cx="12" cy="12" rx="9" ry="6"/>',
    triangle: '<path d="M12 4l9 16H3z"/>',
    text: '<path d="M5 5h14M12 5v15M9 20h6"/>',
    pricelabel: '<path d="M4 6h12l4 6-4 6H4z"/><path d="M8 12h5"/>',
    arrowup: '<path d="M12 4l7 9h-4v7H9v-7H5z"/>',
    arrowdown: '<path d="M12 20l7-9h-4V4H9v7H5z"/>',
    flag: '<path d="M6 21V4M6 4h11l-3 4 3 4H6"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>',
    stay: '<path d="M6 21l3-9 9-9 3 3-9 9z"/><path d="M15 6l3 3"/><path d="M3 21h6" />',
    magnet2: '<path d="M6 3v8a6 6 0 0012 0V3M6 7h4M14 7h4"/><path d="M12 15v6" />'
  };

  Object.assign(ICON, {
    demo: '<path d="M6 3l12 7-5 1.5L11 17z"/><circle cx="16" cy="17" r="4" fill="currentColor" opacity=".3"/>',
    trendangle: '<path d="M4 18L18 6M4 18h16"/><path d="M11 18a7 7 0 00-1.6-4.5"/>',
    regression: '<path d="M3 11L21 3M3 21L21 13"/><path d="M3 16L21 8" stroke-dasharray="2 2"/>',
    flattop: '<path d="M3 6h18M3 20L21 11"/>',
    disjoint: '<path d="M3 5l18 5M3 20l18-6"/>',
    schiff: '<path d="M3 16L12 11"/><path d="M12 11L21 4M7 6l14 3M15 17l6-8"/><circle cx="3" cy="16" r="1.6" fill="currentColor"/>',
    mschiff: '<path d="M5 13L12 11"/><path d="M12 11L21 4M7 6l14 3M15 17l6-8"/><path d="M3 20L7 6" stroke-dasharray="2 2"/>',
    inside: '<path d="M3 20L12 11"/><path d="M12 11L21 4M8 8l13 1M15 17l6-8"/><path d="M12 7l9 0M13 15l8-4" stroke-dasharray="2 2"/>',
    fibchannel: '<path d="M3 15L15 3M5 19L19 5M9 21L21 9"/>',
    fibfan: '<path d="M3 20L21 4M3 20L21 9M3 20L21 14M3 20h18"/>',
    fibtbtime: '<path d="M5 3v18M9 3v18M15 3v18M21 3v18"/><path d="M3 17l4-8 4 5" stroke-dasharray="2 2"/>',
    fibcircles: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="9.5"/>',
    fibspiral: '<path d="M12 12a2 2 0 012 2 4 4 0 01-4 4 6 6 0 01-6-6 8 8 0 018-8 9 9 0 019 9"/>',
    fibarcs: '<path d="M4 20a16 16 0 0116-16M8 20a12 12 0 0112-12M13 20a7 7 0 017-7"/>',
    fibwedge: '<path d="M3 20L21 6M3 20h18M10 20a7 7 0 00-1.4-4.3M16 20a13 13 0 00-2.6-8"/>',
    pitchfan: '<path d="M3 20L21 3M3 20L21 9M3 20L21 15M21 3v12"/>',
    gannbox: '<rect x="3" y="4" width="18" height="16"/><path d="M3 9h18M3 15h18M8 4v16M16 4v16" opacity=".6"/>',
    gannsqfixed: '<rect x="4" y="4" width="16" height="16"/><path d="M4 20L20 4M4 4l16 16"/>',
    gannsq: '<rect x="3" y="5" width="18" height="14"/><path d="M3 19L21 5M3 5l18 14M12 5v14"/>',
    gannfan: '<path d="M3 21L9 3M3 21L15 3M3 21L21 3M3 21l18-6M3 21l18-12"/>',
    cypher: '<path d="M2 17L7 5l4 9 4-7 7 13"/>',
    tripattern: '<path d="M3 5l5 13 5-9 5 6"/><path d="M3 5l15 8M8 18l10-5" stroke-dasharray="2 2"/>',
    threedrives: '<path d="M2 20l3-6 2 2 4-8 2 2 4-8 2 2"/>',
    etriangle: '<path d="M2 6l4 12 4-9 4 7 4-5 4 4"/>',
    edouble: '<path d="M3 20l6-13 4 6 8-10"/>',
    etriple: '<path d="M2 20l4-10 3 4 4-8 3 4 6-8"/>',
    cyclic: '<path d="M4 3v18M10 3v18M16 3v18M22 3v18"/>',
    timecycles: '<path d="M2 17a5 5 0 0110 0 5 5 0 0110 0"/><path d="M2 17h20"/>',
    sine: '<path d="M2 12c3-8 5-8 7 0s4 8 7 0 4-8 6 0"/>',
    forecast: '<path d="M3 17l7-7 4 4"/><path d="M14 14l7-7" stroke-dasharray="2 2"/><circle cx="21" cy="7" r="1.6"/>',
    barspattern: '<path d="M6 4v16M18 4v16" stroke-dasharray="2 2"/><rect x="9" y="7" width="3" height="8"/><rect x="13" y="10" width="3" height="7" fill="currentColor" opacity=".4"/>',
    ghostfeed: '<rect x="4" y="9" width="3" height="7"/><rect x="10" y="6" width="3" height="7" opacity=".5"/><rect x="16" y="4" width="3" height="7" opacity=".35"/><path d="M5.5 6v3M11.5 3v3M5.5 16v3M11.5 13v3"/>',
    projection: '<path d="M3 19l6-12 4 6"/><rect x="13" y="5" width="8" height="8" stroke-dasharray="2 2"/>',
    avwap: '<path d="M4 4v16"/><path d="M4 15c4-1 6-6 9-6s5 3 8 2"/><circle cx="4" cy="15" r="2" fill="currentColor"/>',
    fixedvp: '<path d="M4 3v18M20 3v18"/><path d="M4 6h8M4 10h12M4 14h6M4 18h9" stroke-width="2.5"/>',
    anchoredvp: '<path d="M4 3v18"/><path d="M4 6h8M4 10h13M4 14h6M4 18h9" stroke-width="2.5"/>',
    highlighter: '<path d="M4 17c3-1 4-7 7-7s3 6 6 5 3-6 5-7" stroke-width="5" opacity=".45"/>',
    arrowmarker: '<path d="M3 17l10-10-2-2h8v8l-2-2L7 21z"/>',
    rotrect: '<path d="M4 15l9-11 7 6-9 11z"/>',
    path: '<path d="M3 18l5-9 5 6 6-10"/><path d="M15 5h4v4"/>',
    polyline: '<path d="M3 17l4-12 9 3 5 10-11 3z"/>',
    arc: '<path d="M3 19a10 10 0 0118 0"/>',
    curve: '<path d="M3 19Q6 3 21 7"/>',
    dcurve: '<path d="M3 18C7 0 11 24 21 5"/>',
    anchoredtext: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 8h8M12 8v9"/>',
    note: '<path d="M4 4h16v12l-4 4H4z"/><path d="M16 20v-4h4M8 9h8M8 13h5"/>',
    pricenote: '<path d="M4 20L13 11"/><circle cx="4" cy="20" r="1.6" fill="currentColor"/><path d="M12 5h9v6h-9l-2-3z"/>',
    pin: '<path d="M12 21s-6-6.5-6-11a6 6 0 0112 0c0 4.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
    table: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 10h18M3 14.5h18M9 5v14M15 5v14"/>',
    callout: '<rect x="8" y="3" width="13" height="9" rx="1"/><path d="M11 12l-7 8"/><circle cx="4" cy="20" r="1.3" fill="currentColor"/>',
    comment: '<path d="M12 4c5 0 9 3 9 7s-4 7-9 7c-1 0-2 0-3-.4L4 20l1.5-4C4 14.7 3 13 3 11c0-4 4-7 9-7z"/>',
    signpost: '<path d="M12 21V4"/><path d="M5 5h12l3 3-3 3H5z"/>',
    tree: '<path d="M4 5h6M4 12h6M4 19h6M14 5h6M14 12h6M14 19h6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'
  });
  Object.assign(ICON, {
    linem: '<path d="M3 17l5-6 5 3 8-8"/><circle cx="3" cy="17" r="1.6" fill="currentColor"/><circle cx="8" cy="11" r="1.6" fill="currentColor"/><circle cx="13" cy="14" r="1.6" fill="currentColor"/><circle cx="21" cy="6" r="1.6" fill="currentColor"/>',
    step: '<path d="M3 18h5v-6h5v3h4V7h4"/>',
    columns: '<path d="M5 20V11M10 20V7M15 20v-9M20 20V5" stroke-width="3"/>',
    hilo: '<path d="M6 5v11M12 8v12M18 4v9" stroke-width="3"/>',
    cross: '<path d="M12 3v7.5M12 13.5V21M3 12h7.5M13.5 12H21"/>',
    trend: '<path d="M6.3 17.7L17.7 6.3"/><circle cx="5" cy="19" r="1.8"/><circle cx="19" cy="5" r="1.8"/>',
    fib: '<path d="M3 4.5h18M3 9.5h18M3 14.5h18M3 19.5h18"/><circle cx="5.5" cy="19.5" r="1.6"/><circle cx="18.5" cy="4.5" r="1.6"/>',
    xabcd: '<path d="M5 17.4l3.3-8.8M10 8.4l3.2 5.8M15 13.8l4-7.6"/><circle cx="4.4" cy="19" r="1.6"/><circle cx="9" cy="7" r="1.6"/><circle cx="14.1" cy="15.6" r="1.6"/><circle cx="19.8" cy="4.8" r="1.6"/>',
    long: '<rect x="4.5" y="3.5" width="15" height="9" rx="1"/><path d="M4.5 16.5h15M4.5 20.5h15" opacity=".55"/><path d="M10.5 5.8v4.6h3.6" stroke-width="1.25"/>',
    short: '<path d="M4.5 3.5h15M4.5 7.5h15" opacity=".55"/><rect x="4.5" y="11.5" width="15" height="9" rx="1"/><path d="M13.9 14.4c-.4-.6-1.1-.9-1.9-.9-1 0-1.8.6-1.8 1.4 0 1.9 3.8 1.1 3.8 3.1 0 .8-.8 1.4-1.9 1.4-.8 0-1.6-.4-2-1" stroke-width="1.2"/>',
    rect: '<path d="M7.5 5.5h9M7.5 18.5h9M5.5 7.5v9M18.5 7.5v9"/><rect x="3.5" y="3.5" width="4" height="4"/><rect x="16.5" y="3.5" width="4" height="4"/><rect x="3.5" y="16.5" width="4" height="4"/><rect x="16.5" y="16.5" width="4" height="4"/>',
    text: '<path d="M5.5 6.5V4.5h13v2M12 4.5v15M9.5 19.5h5"/>',
    heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.7A4.1 4.1 0 0112 7.6a4.1 4.1 0 017.5 2.2c0 5.3-7.5 9.7-7.5 9.7z"/>',
    measure: '<path d="M3.5 16.5l13-13 4 4-13 13z"/><path d="M7.5 12.5l1.8 1.8M10 10l1.2 1.2M12.5 7.5l1.8 1.8M15 5l1.2 1.2"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.3 15.3L21 21M10.5 7.8v5.4M7.8 10.5h5.4"/>',
    magnet: '<path d="M6 4v8a6 6 0 0012 0V4M9.5 4v8a2.5 2.5 0 005 0V4M6 4h3.5M14.5 4H18M6 8h3.5M14.5 8H18"/>',
    magnet2: '<path d="M6 4v8a6 6 0 0012 0V4M9.5 4v8a2.5 2.5 0 005 0V4" /><path d="M6 4h3.5v4H6zM14.5 4H18v4h-3.5z" fill="currentColor"/>',
    stay: '<path d="M4 20l1-4.2L14.5 6.3l3.2 3.2L8.2 19z"/><path d="M12.6 8.2l3.2 3.2"/><rect x="15.5" y="15.5" width="5.5" height="5" rx="1"/><path d="M16.8 15.5v-1.3a1.5 1.5 0 013 0v1.3"/>',
    lock: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V7.5a4 4 0 018 0V11"/>',
    lockopen: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V7.5a4 4 0 017.7-1.6"/>',
    eye: '<path d="M2.5 12s3.8-6.5 9.5-6.5 9.5 6.5 9.5 6.5-3.8 6.5-9.5 6.5S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    del: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6.5 6.5l1 14h9l1-14M10 10.5v6.5M14 10.5v6.5"/>',
    tpl: '<rect x="4" y="4" width="6.5" height="6.5" rx="1"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1"/><path d="M16.8 13.5v6.5M13.5 16.8h6.5"/>',
    pen: '<path d="M5 16.5L15.2 6.3l2.5 2.5L7.5 19H5z"/><path d="M13.6 7.9l2.5 2.5"/>',
    bucket: '<path d="M6 10l6.5-6.5 6 6L12 16z"/><path d="M6 10h12.5M19.5 12.5s1.5 2 1.5 3a1.5 1.5 0 01-3 0c0-1 1.5-3 1.5-3z"/>',
    tcol: '<path d="M6.5 7V5h11v2M12 5v12M9.5 17h5"/>',
    hexset: '<path d="M12 3l7.8 4.5v9L12 21l-7.8-4.5v-9z"/><circle cx="12" cy="12" r="2.8"/>',
    alarm: '<circle cx="11" cy="13" r="6.5"/><path d="M11 9.5V13l2.2 1.6M4.5 5.5L7 3.5M17.5 5.5L15 3.5M18.5 16.5h4M20.5 14.5v4"/>',
    dots: '<circle cx="5.5" cy="12" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="18.5" cy="12" r="1.3" fill="currentColor"/>'
  });
  var ICH = ["😀", "😂", "😎", "🤔", "😱", "🚀", "🔥", "💰", "💎", "📈", "📉", "🎯", "⭐", "❤️", "👍", "👎", "✅", "❌", "⚠️", "⏰", "🔔", "📌", "🐂", "🐻",
    /* forex & trading (added 14 Dec 2026; new ones only at the end, so saved charts keep their icons) */
    "💵", "💶", "💷", "💴", "🪙", "🥇", "🛢️", "🏦", "💹", "📊", "🔺", "🔻", "⬆️", "⬇️", "↗️", "↘️", "🛑", "⚡", "📰", "⏳", "🌍", "🐋", "🧠", "💡", "🔒", "🏁", "🤑", "😭", "💪", "🙏", "👀", "🎉"];
  ICH.forEach(function (c, i) { ICON["ic" + i] = ""; });
  /* Qazi Forex Tips stickers: the round logo and trading labels in brand colours */
  var QS = [["logo", "Qazi Forex Tips logo"], ["QFT", "Qazi Forex Tips", "#7a1426", "#f3d27a"], ["BUY", "Buy", "#089981", "#fff"], ["SELL", "Sell", "#f23645", "#fff"], ["ENTRY", "Entry", "#2962ff", "#fff"],
    ["TP", "Take profit", "#089981", "#fff"], ["SL", "Stop loss", "#f23645", "#fff"], ["BE", "Break even", "#787b86", "#fff"], ["BOS", "Break of structure", "#7a1426", "#fff"], ["CHoCH", "Change of character", "#7a1426", "#fff"],
    ["FVG", "Fair value gap", "#b8860b", "#fff"], ["OB", "Order block", "#5d4037", "#fff"], ["LIQ", "Liquidity", "#6a1b9a", "#fff"], ["NEWS", "News time", "#ff6d00", "#fff"]];
  QS.forEach(function (q, i) { ICON["qs" + i] = ""; });
  var QSLOGO = null; function qsLogo() { if (!QSLOGO) { QSLOGO = new Image(); QSLOGO.onload = function () { dirty = true; }; QSLOGO.src = "/img/pwa-192.png"; } return QSLOGO; }
  function qsHTML(i) { var q = QS[i]; return q[0] === "logo" ? '<img src="/img/pwa-192.png" alt="" style="width:26px;height:26px;border-radius:50%">' : '<span style="display:inline-block;background:' + q[2] + ";color:" + q[3] + ';border-radius:5px;padding:2px 5px;font:700 11px/1.3 system-ui,sans-serif;white-space:nowrap">' + (q[0] === "QFT" ? "QFT" : q[0]) + "</span>"; }
  /* drawing tools in TradingView-style groups: [group, [[tool, name, shortcut], ...]] */
  var GROUPS = [
    ["cursor", [["cross", "Cross"], ["dot", "Dot"], ["arrowc", "Arrow"], ["demo", "Demonstration"], ["eraser", "Eraser"]]],
    ["lines", [["#", "Lines"], ["trend", "Trend line", "Alt+T"], ["ray", "Ray"], ["info", "Info line"], ["extline", "Extended line"], ["trendangle", "Trend angle"], ["hline", "Horizontal line", "Alt+H"], ["hray", "Horizontal ray", "Alt+J"], ["vline", "Vertical line", "Alt+V"], ["crossline", "Cross line", "Alt+C"],
      ["#", "Channels"], ["channel", "Parallel channel"], ["regression", "Regression trend"], ["flattop", "Flat top/bottom"], ["disjoint", "Disjoint channel"],
      ["#", "Pitchforks"], ["pitchfork", "Pitchfork"], ["schiff", "Schiff pitchfork"], ["mschiff", "Modified Schiff pitchfork"], ["inside", "Inside pitchfork"]]],
    ["fibs", [["#", "Fibonacci"], ["fib", "Fib retracement", "Alt+F"], ["fibext", "Trend-based fib extension"], ["fibchannel", "Fib channel"], ["fibtz", "Fib time zone"], ["fibfan", "Fib speed resistance fan"], ["fibtbtime", "Trend-based fib time"], ["fibcircles", "Fib circles"], ["fibspiral", "Fib spiral"], ["fibarcs", "Fib speed resistance arcs"], ["fibwedge", "Fib wedge"], ["pitchfan", "Pitchfan"],
      ["#", "Gann"], ["gannbox", "Gann box"], ["gannsqfixed", "Gann square fixed"], ["gannsq", "Gann square"], ["gannfan", "Gann fan"]]],
    ["patterns", [["#", "Chart patterns"], ["xabcd", "XABCD pattern"], ["cypher", "Cypher pattern"], ["hs", "Head and shoulders"], ["abcd", "ABCD pattern"], ["tripattern", "Triangle pattern"], ["threedrives", "Three drives pattern"],
      ["#", "Elliott waves"], ["elliott", "Elliott impulse wave (12345)"], ["eabc", "Elliott correction wave (ABC)"], ["etriangle", "Elliott triangle wave (ABCDE)"], ["edouble", "Elliott double combo wave (WXY)"], ["etriple", "Elliott triple combo wave (WXYXZ)"],
      ["#", "Cycles"], ["cyclic", "Cyclic lines"], ["timecycles", "Time cycles"], ["sine", "Sine line"]]],
    ["predict", [["#", "Forecasting"], ["long", "Long position"], ["short", "Short position"], ["forecast", "Forecast"], ["barspattern", "Bars pattern"], ["ghostfeed", "Ghost feed"], ["projection", "Projection"],
      ["#", "Volume-based"], ["avwap", "Anchored VWAP"], ["fixedvp", "Fixed range volume profile"], ["anchoredvp", "Anchored volume profile"],
      ["#", "Measurers"], ["pricerange", "Price range"], ["daterange", "Date range"], ["measure", "Date and price range"]]],
    ["shapes", [["#", "Brushes"], ["brush", "Brush"], ["highlighter", "Highlighter"],
      ["#", "Arrows"], ["arrowmarker", "Arrow marker"], ["arrow", "Arrow"], ["arrowup", "Arrow mark up"], ["arrowdown", "Arrow mark down"],
      ["#", "Shapes"], ["rect", "Rectangle"], ["rotrect", "Rotated rectangle"], ["path", "Path"], ["circle", "Circle"], ["ellipse", "Ellipse"], ["polyline", "Polyline"], ["triangle", "Triangle"], ["arc", "Arc"], ["curve", "Curve"], ["dcurve", "Double curve"]]],
    ["notes", [["#", "Text and notes"], ["text", "Text"], ["anchoredtext", "Anchored text"], ["note", "Note"], ["pricenote", "Price note"], ["pin", "Pin"], ["table", "Table"], ["callout", "Callout"], ["comment", "Comment"], ["pricelabel", "Price label"], ["signpost", "Signpost"], ["flag", "Flag mark"]]],
    ["icons", ICH.map(function (c, i) { return ["ic" + i, "Icon " + c]; }).concat(QS.map(function (q, i) { return ["qs" + i, q[1]]; }))]
  ];
  var TNAME = {}, TSC = {}, TGRP = {};
  GROUPS.forEach(function (g) { g[1].forEach(function (x) { if (x[0] === "#") return; TNAME[x[0]] = x[1]; if (x[2]) TSC[x[0]] = x[2]; TGRP[x[0]] = g[0]; }); });
  var NPTS = { trendangle: 2, regression: 2, flattop: 3, disjoint: 3, schiff: 3, mschiff: 3, inside: 3, fibchannel: 3, fibfan: 2, fibtbtime: 3, fibcircles: 2, fibspiral: 2, fibarcs: 2, fibwedge: 3, pitchfan: 3, gannbox: 2, gannsqfixed: 2, gannsq: 2, gannfan: 2, cypher: 5, tripattern: 4, threedrives: 7, etriangle: 6, edouble: 4, etriple: 6, cyclic: 2, timecycles: 2, sine: 2, forecast: 2, barspattern: 2, ghostfeed: 60, projection: 3, fixedvp: 2, arrowmarker: 2, rotrect: 3, path: 60, polyline: 60, arc: 3, curve: 3, dcurve: 4, pricenote: 2, callout: 2, channel: 3, fibext: 3, pitchfork: 3, triangle: 3, abcd: 4, xabcd: 5, hs: 7, elliott: 6, eabc: 4 };
  var SINGLE = { avwap: 1, anchoredvp: 1, anchoredtext: 1, note: 1, pin: 1, table: 1, comment: 1, signpost: 1, emoji: 1, hline: 1, hray: 1, vline: 1, crossline: 1, pricelabel: 1, arrowup: 1, arrowdown: 1, flag: 1 };
  var EXTRA = { extline: 1, info: 1, arrow: 1, circle: 1, ellipse: 1, fibtz: 1, pricerange: 1, daterange: 1, zoom: 1, crossline: 1, pricelabel: 1, arrowup: 1, arrowdown: 1, flag: 1, text: 1 };
  var NEWT = {}, MULTI = { ghostfeed: 1, path: 1, polyline: 1 }, TXT = { anchoredtext: 1, note: 1, pin: 1, table: 1, comment: 1, signpost: 1, callout: 1 };
  "trendangle regression flattop disjoint schiff mschiff inside fibchannel fibfan fibtbtime fibcircles fibspiral fibarcs fibwedge pitchfan gannbox gannsqfixed gannsq gannfan cypher cyclic timecycles sine forecast barspattern ghostfeed projection avwap fixedvp anchoredvp highlighter arrowmarker rotrect path polyline arc curve dcurve anchoredtext note pricenote pin table callout comment signpost emoji".split(" ").forEach(function (k) { NEWT[k] = 1; EXTRA[k] = 1; });
  ICH.forEach(function (c, i) { SINGLE["ic" + i] = 1; }); QS.forEach(function (q, i) { SINGLE["qs" + i] = 1; });
  var CTYPES = [["candles", "Candles"], ["hollow", "Hollow candles"], ["bars", "Bars (OHLC)"], ["ha", "Heikin Ashi"], ["line", "Line"], ["linem", "Line with markers"], ["step", "Step line"], ["area", "Area"], ["baseline", "Baseline"], ["columns", "Columns"], ["hilo", "High-low"], ["vcandles", "Volume candles"], ["hlcarea", "HLC area"]];
  ICON.brk_renko = '<path d="M3 19h5v-5H3zM8 14h5V9H8zM13 9h5V4h-5zM18 14h3v5h-3z"/>'; ICON.brk_range = '<path d="M6 4v16M4 8h2M6 15h2M12 6v13M10 9h2M12 16h2M18 3v15M16 6h2M18 13h2"/>';
  ICON.brk_lbreak = '<path d="M3 16h4v4H3zM7 11h4v5H7zM11 6h4v5h-4zM15 10h4v6h-4z"/>'; ICON.brk_kagi = '<path d="M3 18h4V8h5v7h4V4h5"/>'; ICON.brk_pnf = '<path d="M4 4l4 4M8 4l-4 4M4 10l4 4M8 10l-4 4"/><circle cx="16" cy="9" r="2"/><circle cx="16" cy="15" r="2"/><path d="M20 15l2 2"/>';
  function svg(n) { if (/^ic\d+$/.test(n)) return '<span class="qlc-emo">' + ICH[+n.slice(2)] + "</span>"; if (/^qs\d+$/.test(n)) return qsHTML(+n.slice(2)); return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + ICON[n] + "</svg>"; }
  root.innerHTML =
    '<div class="qlc-top">' + (root.getAttribute("data-home") ? '<a class="qlc-home" href="' + root.getAttribute("data-home") + '" title="Qazi Forex Tips home" aria-label="Qazi Forex Tips home"><img src="/logo-128.webp" alt="Qazi Forex Tips" width="30" height="30"></a>' : "") +
      '<div class="qlc-pick"><button type="button" class="qlc-symb" aria-haspopup="listbox" aria-expanded="false"><b></b> ▾</button><div class="qlc-pm" hidden><input type="search" class="qlc-q" placeholder="Search: BTC, PEPE, Gold…" aria-label="Search symbol" autocomplete="off"><div class="qlc-list" role="listbox"></div></div></div>' +
      '<div class="qlc-tfs" role="group" aria-label="Timeframe">' + quickHTML() +
        '<div class="qlc-tfw"><button type="button" class="qlc-tfb" aria-expanded="false" title="Chart interval" aria-label="Chart interval"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button><div class="qlc-tfm" hidden><h4 class="qlc-tfh">Chart interval</h4>' +
        [["sec", "Seconds"], ["min", "Minutes"], ["hr", "Hours"], ["day", "Days & weeks"], ["mon", "Months & years"]].map(function (g) {
          return "<p>" + g[1] + "</p><div>" + TFS.filter(function (x) { return x[6] === g[0]; }).map(function (x) { return '<button type="button" data-tf="' + x[0] + '" title="' + x[5] + '">' + x[2] + tfStar(x[0]) + "</button>"; }).join("") + "</div>"; }).join("") +
        '<div class="qlc-ctfbox"></div></div></div></div>' +
      '<div class="qlc-indw"><button type="button" class="qlc-indb" aria-expanded="false"><i class="qlc-fx">ƒx</i> <span data-l="ind"></span></button><div class="qlc-indm" hidden>' +
        ["ema20", "ema50", "ema200", "bb", "vwap", "pdhl", "vol", "rsi", "macd"].map(function (x) { return '<div class="qlc-ir"><label><input type="checkbox" data-ind="' + x + '"> <span data-iname="' + x + '"></span></label><button type="button" data-iset="' + x + '" title="Settings" aria-label="Indicator settings">⚙</button></div>'; }).join("") +
      "</div></div>" +
      '<div class="qlc-ctw"><button type="button" class="qlc-ctb" data-t="ctype" aria-expanded="false"></button><div class="qlc-ctm" hidden>' +
        CTYPES.map(function (c) { return '<button type="button" data-ct="' + c[0] + '">' + svg(c[0]) + "<span>" + c[1] + "</span></button>"; }).join("") + '<p class="qlc-ctsep">Price-only charts (free here)</p>' +
        [["renko", "Renko"], ["range", "Range bars"], ["lbreak", "Line break"], ["kagi", "Kagi"], ["pnf", "Point & Figure"]].map(function (c) { return '<button type="button" data-brk="' + c[0] + '">' + svg("brk_" + c[0]) + "<span>" + c[1] + "</span></button>"; }).join("") + "</div></div>" +
      '<div class="qlc-lang"><button type="button" class="qlc-langb" aria-haspopup="menu" aria-expanded="false" title="Language" aria-label="Language"><span>EN</span><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button>' +
        '<div class="qlc-langm" role="menu" hidden><button type="button" role="menuitem" data-lang="en">English</button><button type="button" role="menuitem" data-lang="ur">اردو</button><button type="button" role="menuitem" data-lang="hi">हिंदी</button></div></div>' +
      '<div class="qlc-act"><button type="button" data-act="undo" data-t="undo">' + svg("undo") + '</button><button type="button" data-act="redo" data-t="redo">' + svg("redo") + '</button><button type="button" data-act="set" data-t="set">' + svg("set") + '</button><button type="button" data-act="alerts" data-t="alerts">' + svg("alarm") + '</button>' + (window.self === window.top ? '<button type="button" data-act="theme" class="qlc-thb" title="Dark / light theme" aria-label="Dark / light theme"></button>' : "") + '<button type="button" data-act="shot" data-t="shot">' + svg("shot") + '</button><button type="button" data-act="full" data-t="full" class="qlc-fsb"><span class="qlc-fst"></span></button></div>' +
    "</div>" +
    '<div class="qlc-quote"><b class="qlc-name"></b><span class="qlc-px">—</span><span class="qlc-ch"></span><span class="qlc-st"><i></i><em></em></span></div>' +
    '<div class="qlc-body">' +
      '<div class="qlc-tools" role="toolbar" aria-label="Drawing tools">' +
        GROUPS.map(function (g) { return '<div class="qlc-g"><button type="button" class="qlc-gb" data-gb="' + g[0] + '"></button><button type="button" class="qlc-ga" data-ga="' + g[0] + '" aria-label="More tools" title="More tools">›</button></div>'; }).join("") +
        '<button type="button" class="qlc-gb1" data-tool1="measure" title="Measure (date and price range)" aria-label="Measure">' + svg("measure") + '</button><button type="button" class="qlc-gb1" data-tool1="zoom" title="Zoom in: drag a box over the chart" aria-label="Zoom in">' + svg("zoom") + "</button>" +
        '<button type="button" class="qlc-gb1 qlc-tfull" data-act="full" title="Full screen" aria-label="Full screen">' + svg("full") + "</button>" +
        '<span class="qlc-sep"></span>' +
        '<div class="qlc-g"><button type="button" class="qlc-gb" data-act="magnet" aria-label="Magnet mode"></button><button type="button" class="qlc-ga" data-ga="magnet" aria-label="Magnet options" title="Magnet options">›</button></div>' +
        '<button type="button" data-act="stay" title="Stay in drawing mode" aria-label="Stay in drawing mode">' + svg("stay") + "</button>" +
        '<button type="button" data-act="lockall" data-t="lockall">' + svg("lockopen") + "</button>" +
        '<div class="qlc-g"><button type="button" class="qlc-gb" data-act="hideall" data-t="hideall">' + svg("eye") + '</button><button type="button" class="qlc-ga" data-ga="hide" aria-label="Hide options" title="Hide options">›</button></div>' +
        '<div class="qlc-g"><button type="button" class="qlc-gb" data-act="rmd" title="Remove drawings / indicators" aria-label="Remove drawings or indicators">' + svg("del") + '</button><button type="button" class="qlc-ga" data-ga="rm" aria-label="Remove options" title="Remove options">›</button></div>' +
        '<span class="qlc-tfill"></span><button type="button" data-act="favtog" class="qlc-favtog" title="Favourite drawing tools" aria-label="Show favourite drawing tools"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg></button>' +
      "</div>" +
      '<div class="qlc-chart"><div class="qlc-lw"><div class="qlc-legend"></div><div class="qlc-ileg"></div></div><canvas class="qlc-ov"></canvas><div class="qlc-cd" hidden></div><div class="qlc-xp" hidden></div><canvas class="qlc-mag" hidden></canvas><div class="qlc-note" hidden></div><div class="qlc-ftb" hidden></div><div class="qlc-favb" hidden role="toolbar" aria-label="Favorite drawing tools"></div><div class="qlc-cm" hidden role="menu"></div></div>' +
      '<div class="qlc-tv" hidden></div><div class="qlc-fly" hidden role="menu"></div>' +
    "</div>" +
    '<p class="qlc-tip"></p><div class="qlc-dlg" hidden role="dialog" aria-modal="true" aria-label="Chart settings"></div><div class="qlc-dlg qlc-idlg" hidden role="dialog" aria-modal="true" aria-label="Indicator settings"></div><div class="qlc-dlg qlc-odlg" hidden role="dialog" aria-modal="true" aria-label="Object tree"></div>';
  if (!document.getElementById("qlc-x-css")) { var st0 = document.createElement("style"); st0.id = "qlc-x-css";
    st0.textContent = ".qlc-favb{position:absolute;z-index:8;left:50%;top:44px;transform:translateX(-50%);display:flex;align-items:center;gap:2px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:3px;box-shadow:0 6px 18px rgba(0,0,0,.18)}.qlc-favb[hidden]{display:none}.qlc-favb button{width:36px;height:36px;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--ink);cursor:pointer;padding:0}.qlc-favb button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}.qlc-favb button.on{color:var(--gold-t,var(--gold));background:color-mix(in srgb,var(--gold) 18%,transparent)}.qlc-favb svg{width:24px;height:24px}.qlc-grip{cursor:grab;color:color-mix(in srgb,var(--muted) 55%,transparent);font:700 11px/1 var(--f-mono);padding:0 3px;letter-spacing:-2px;user-select:none;touch-action:none}.qlc-favb,.qlc-favb *,.qlc-ftb,.qlc-ftb *{touch-action:none!important}.qlc-dragging{opacity:.88;cursor:grabbing!important;box-shadow:0 10px 28px rgba(0,0,0,.28)!important;transform:scale(1.04)!important;transition:transform .12s}@media (pointer:coarse){.qlc-grip{padding:8px 8px;margin:-6px -2px -6px -4px;font-size:14px}}" +
      ".qlc-fly .qlc-star{display:grid;place-items:center;width:20px;height:20px;margin-left:6px;opacity:0;color:var(--muted);font-style:normal}.qlc-fly button:hover .qlc-star{opacity:.7}.qlc-fly .qlc-star:hover{opacity:1;color:#f5a623}.qlc-fly .qlc-star.on{opacity:1;color:#f5a623}.qlc-fly .qlc-star.on svg{fill:#f5a623}#qlc .qlc-fly .qlc-star svg{width:15px;height:15px}" +
      ".qlc-icg{display:grid;grid-template-columns:repeat(6,38px);gap:2px;padding:2px 4px 6px}.qlc-fly .qlc-stg{grid-template-columns:repeat(4,auto);justify-content:start;gap:4px}.qlc-fly .qlc-stg button{padding:4px 3px!important;min-width:38px;font:inherit!important}.qlc-fly .qlc-icg button{justify-content:center;padding:4px;font:22px/1.2 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif}.qlc-emo{font:18px/1 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif;display:block}" +
      ".qlc-sbox{width:min(780px,100%);height:min(86vh,600px);grid-template-rows:auto auto 1fr}.qlc-ssearch{display:flex;align-items:center;gap:8px;padding:10px 16px;border-bottom:1px solid var(--line)}.qlc-ssearch svg{width:18px;height:18px;color:var(--muted);flex:none}.qlc-ssearch input{flex:1;border:0;background:transparent;color:var(--ink);font:400 15px var(--f-body);outline:0;padding:4px 0}" +
      ".qlc-smain{display:grid;grid-template-columns:190px 1fr;min-height:0}.qlc-snav{border-right:1px solid var(--line);padding:8px;overflow-y:auto;display:grid;align-content:start;gap:1px}.qlc-snav p{margin:10px 8px 4px;font:600 10.5px/1 var(--f-mono);letter-spacing:1px;text-transform:uppercase;color:var(--muted)}" +
      ".qlc-snav button{display:flex;align-items:center;gap:8px;text-align:left;font:400 14px/1 var(--f-body);color:var(--ink);background:none;border:0;border-radius:7px;padding:9px 10px;cursor:pointer}.qlc-snav button:hover{background:color-mix(in srgb,var(--gold) 10%,transparent)}.qlc-snav button.on{background:color-mix(in srgb,var(--gold) 20%,transparent);font-weight:600}.qlc-snav svg{width:16px;height:16px}.qlc-snav button span{flex:1}" +
      ".qlc-slist{display:grid;grid-template-rows:auto 1fr;min-height:0}.qlc-shead{padding:8px 16px 6px 46px;font:600 10.5px/1 var(--f-mono);letter-spacing:1px;text-transform:uppercase;color:var(--muted);border-bottom:1px solid var(--line)}.qlc-srows{overflow-y:auto;padding:4px 6px}" +
      ".qlc-srow{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:7px;cursor:pointer;font:400 14px/1.2 var(--f-body);color:var(--ink)}.qlc-srow:hover,.qlc-srow:focus{background:color-mix(in srgb,var(--gold) 12%,transparent);outline:0}.qlc-srow span{flex:1}.qlc-srow small{display:block;margin-top:2px;font:400 12px/1.3 var(--f-body);color:var(--muted)}.qlc-topi{color:#f5b301;font-size:14px;width:16px;text-align:center;font-style:normal}.qlc-srow b{font:600 11px var(--f-mono);color:var(--gold-t,var(--gold));border:1px solid var(--gold);border-radius:9px;padding:1px 7px}.qlc-srow.added{background:color-mix(in srgb,#089981 22%,transparent)}" +
      ".qlc-sstar{display:grid;place-items:center;width:20px;height:20px;color:var(--muted);opacity:.35;font-style:normal}.qlc-srow:hover .qlc-sstar{opacity:.8}.qlc-sstar.on{opacity:1;color:#f5a623}.qlc-sstar.on svg{fill:#f5a623}.qlc-sstar svg{width:16px;height:16px}.qlc-snone{padding:18px;color:var(--muted);font-size:14px}" +
      ".qlc-ebox{width:min(460px,100%);grid-template-rows:auto auto 1fr auto}.qlc-htabs{display:flex;gap:4px;padding:0 16px;border-bottom:1px solid var(--line)}.qlc-htabs button{font:500 14px var(--f-body);color:var(--muted);background:none;border:0;border-bottom:2px solid transparent;padding:11px 10px;cursor:pointer}.qlc-htabs button.on{color:var(--ink);border-bottom-color:var(--ink)}.qlc-ebox .qlc-dpane{min-height:0;padding-bottom:28px}.qlc-dlg .qlc-cset .qlc-dpane,.qlc-dlg .qlc-sbox .qlc-dpane{padding-bottom:28px}" +
      ".qlc-plegs{position:absolute;left:0;top:0;width:0;height:0;z-index:4}.qlc-pl{position:absolute;left:10px;white-space:nowrap}.qlc-sleg{margin-top:1px}.qlc-ileg .r button[data-sa=more]{font-size:15px}" +
      "@media(max-width:600px){.qlc-smain{grid-template-columns:1fr}.qlc-snav{grid-auto-flow:column;overflow-x:auto;border-right:0;border-bottom:1px solid var(--line)}.qlc-snav p{display:none}.qlc-snav button{white-space:nowrap}}" +
      ".qlc-dlg .qlc-sbox{grid-template-rows:auto auto minmax(0,1fr)!important;align-content:stretch}.qlc-sbox .qlc-ssearch{min-height:0;height:auto}" +
      "#qlc .qlc-tools .qlc-emo{font-size:22px}#qlc .qlc-tools button.on{color:#2962ff;background:color-mix(in srgb,#2962ff 12%,transparent)}" +
      "#qlc .qlc-ftb{gap:2px;padding:3px 4px;border-radius:8px;align-items:center}#qlc .qlc-ftb .qlc-fgrip{cursor:grab;color:var(--muted);display:grid;place-items:center;width:16px;touch-action:none}#qlc .qlc-ftb .qlc-fgrip svg{width:16px;height:20px}" +
      "#qlc .qlc-ftb button{position:relative;min-width:32px;height:32px;display:grid;place-items:center;border:0!important;border-radius:6px;background:transparent;color:var(--ink);cursor:pointer;padding:0 5px}#qlc .qlc-ftb button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}#qlc .qlc-ftb button.on{color:#2962ff;background:color-mix(in srgb,#2962ff 12%,transparent)}#qlc .qlc-ftb button[disabled]{opacity:.35;cursor:default}" +
      "#qlc .qlc-ftb button svg{width:20px;height:20px;stroke-width:1.15}#qlc .qlc-ftb button u{position:absolute;left:7px;right:7px;bottom:3px;height:3px;border-radius:2px;text-decoration:none}#qlc .qlc-ftb .qlc-fw{display:flex;gap:4px;font:400 12px var(--f-body)}#qlc .qlc-ftb .qlc-fw svg.ln{width:18px}" +
      ".qlc-ftp{position:absolute;z-index:12;background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:8px}.qlc-ftp[hidden]{display:none}.qlc-ftp.pal .r{display:flex;gap:3px;margin-bottom:3px}.qlc-ftp.pal .r.gap{margin-top:6px}.qlc-ftp .sw{width:20px;height:20px;border-radius:3px;border:1px solid rgba(0,0,0,.12);cursor:pointer;padding:0}.qlc-ftp .sw.on{outline:2px solid #2962ff;outline-offset:1px}" +
      ".qlc-ftp .cus{display:flex;align-items:center;gap:8px;margin-top:8px;font:400 12px var(--f-body);color:var(--muted)}.qlc-ftp .cus label{display:flex;align-items:center;gap:4px;cursor:pointer;color:var(--ink)}.qlc-ftp .cus input[type=color]{width:26px;height:22px;border:0;padding:0;background:none}.qlc-ftp .cus input[type=range]{flex:1}" +
      ".qlc-ftp.list{display:grid;min-width:170px;padding:4px}.qlc-ftp .row{display:flex;align-items:center;gap:10px;border:0;background:none;color:var(--ink);font:400 13px var(--f-body);padding:8px 10px;border-radius:6px;cursor:pointer;text-align:left}.qlc-ftp .row:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}.qlc-ftp .row.on{background:color-mix(in srgb,#2962ff 12%,transparent)}.qlc-ftp .row svg{width:28px;height:14px}.qlc-ftp .row[disabled]{opacity:.4}" +
      ".qlc-alstk{position:absolute;z-index:14;right:14px;top:10px;width:360px;max-width:calc(100% - 24px);display:grid;gap:10px;pointer-events:none}.qlc-alc{pointer-events:auto;position:relative;display:flex;gap:12px;padding:14px 14px 16px;border-radius:14px;background:rgba(30,34,45,.88);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.08);box-shadow:0 18px 40px rgba(0,0,0,.45);color:#e8eaf0;font:14px/1.35 var(--f-body);overflow:hidden;animation:qlcAlIn .32s cubic-bezier(.2,.9,.3,1.15)}" +
      ".qlc-alc.out{opacity:0;transform:translateX(24px);transition:.28s}@keyframes qlcAlIn{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:none}}.qlc-alc .ic{flex:none;width:38px;height:38px;border-radius:10px;background:#f5b72a;color:#1a1200;display:grid;place-items:center}.qlc-alc .ic svg{width:20px;height:20px}" +
      ".qlc-alc .m{flex:1;min-width:0;padding-right:14px}.qlc-alc .h{display:flex;align-items:center;gap:6px;font-size:11.5px;color:#8b90a0;margin-bottom:3px}.qlc-alc .h i{width:4px;height:4px;border-radius:50%;background:#555b6b}.qlc-alc .tt{display:block;font-weight:700;font-size:14.5px;color:#fff;line-height:1.3}.qlc-alc .bd{display:block;font-size:13px;color:#b5bac7;margin-top:3px;line-height:1.4;overflow-wrap:anywhere}" +
      ".qlc-alc .bt{display:flex;gap:8px;margin-top:10px}.qlc-alc .bt button{border:0;cursor:pointer;padding:7px 13px;border-radius:8px;font:700 12.5px var(--f-body)}.qlc-alc .bt .g{background:#f5b72a;color:#1a1200}.qlc-alc .bt .l{background:rgba(255,255,255,.08);color:#d1d4dc}.qlc-alc .x{position:absolute;right:8px;top:6px;background:none;border:0;color:#8b90a0;font-size:19px;line-height:1;cursor:pointer;padding:4px}.qlc-alc .x:hover{color:#fff}" +
      ".qlc-alc .bar{position:absolute;left:0;bottom:0;height:3px;width:100%;background:linear-gradient(90deg,#f5b72a,#ffd76a);transform-origin:left;animation:qlcAlBar 15s linear forwards}.qlc-alc:hover .bar{animation-play-state:paused}@keyframes qlcAlBar{to{transform:scaleX(0)}}" +
      ".qlc-toast{position:absolute;z-index:13;left:50%;bottom:44px;transform:translateX(-50%);background:#131722;color:#fff;font:400 13px var(--f-body);padding:10px 14px;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:90%}.qlc-toast[hidden]{display:none}" +
      ".qlc-edlg textarea{width:100%;box-sizing:border-box;margin-top:10px;font:400 14px var(--f-body);color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:7px;padding:8px}" +
      "#qlc .qlc-tfb{padding:4px 6px!important;min-width:30px}#qlc .qlc-tfb[aria-expanded=true] svg{transform:rotate(180deg)}#qlc .qlc-tfh{margin:2px 0 4px;font:600 15px var(--f-body);color:var(--ink)}#qlc .qlc-tfm{width:290px!important}#qlc .qlc-tfm div button{position:relative;border:1px solid var(--line)!important;border-radius:8px!important;font-weight:400!important}#qlc .qlc-tfm div button.on{background:var(--ink)!important;color:var(--bg)!important;border-color:var(--ink)!important}#qlc .qlc-tst{position:absolute;top:0;right:2px;font-size:10px;line-height:1.2;color:var(--muted);opacity:0;cursor:pointer;padding:1px}#qlc .qlc-tfm button:hover .qlc-tst{opacity:.7}#qlc .qlc-tst.on{opacity:1!important;color:#f5a623}@media (hover:none){#qlc .qlc-tst{opacity:.45}}#qlc{position:relative;--f-body:-apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif}#qlc .qlc-favb{z-index:20}#qlc .qlc-act .qlc-fsb{width:auto!important;padding:0 10px!important;font:500 12.5px/1 var(--f-body);white-space:nowrap}" +
      ".qlc-sync{margin:0;padding:0 10px 8px;font:400 11.5px/1.4 var(--f-body);color:var(--muted)}.qlc-sync[hidden]{display:none}.qlc-sync a{color:var(--gold-t,var(--gold));text-decoration:underline}.qlc-sync.ok{color:#089981}" +
      "#qlc .qlc-bbar{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:3px 8px;border-top:1px solid var(--line);font:400 12.5px var(--f-body);flex-wrap:wrap}#qlc .qlc-bbar[hidden]{display:none}#qlc .qlc-bbar>div{display:flex;align-items:center;gap:2px;flex-wrap:wrap}#qlc .qlc-bbar i{width:1px;height:18px;background:var(--line);margin:0 4px}" +
      "#qlc .qlc-bbar button{border:0;background:none;color:var(--ink);font:400 12.5px var(--f-body);padding:5px 8px;border-radius:5px;cursor:pointer;display:grid;place-items:center}#qlc .qlc-bbar button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}#qlc .qlc-bbar button.on{color:#2962ff;background:color-mix(in srgb,#2962ff 12%,transparent)}#qlc .qlc-bbar svg{width:18px;height:18px}#qlc .qlc-clock{font-variant-numeric:tabular-nums}" +
      "#qlc .qlc-goto{position:absolute;z-index:30;display:grid;gap:8px;padding:12px;min-width:230px}#qlc .qlc-goto label{display:flex;justify-content:space-between;gap:10px;align-items:center;font:400 13px var(--f-body)}#qlc .qlc-goto input{font:400 13px var(--f-body);padding:4px 6px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}#qlc .qlc-goto .btns{display:flex;justify-content:flex-end;gap:6px}#qlc .qlc-goto .btns button{border:1px solid var(--line);background:none;color:var(--ink);border-radius:6px;padding:6px 12px;cursor:pointer;font:500 13px var(--f-body)}#qlc .qlc-goto .btns .ok{background:var(--ink);color:var(--surface);border-color:var(--ink)}" +
      "#qlc .qlc-legc{display:block;margin:2px 0 0;border:1px solid var(--line);background:var(--surface);color:var(--ink);border-radius:5px;font:600 11px/1 var(--f-mono);padding:3px 7px;cursor:pointer;pointer-events:auto}#qlc .qlc-legc[hidden]{display:none}#qlc .qlc-lw.lcoll .qlc-ileg .r,#qlc .qlc-lw.lcoll .qlc-sleg .r{display:none}" +
      "#qlc .qlc-wl{width:var(--wlw,268px);flex:none;border-left:1px solid var(--line);display:flex;flex-direction:column;min-height:0;background:var(--surface);font:400 13px var(--f-body)}#qlc .qlc-wl[hidden]{display:none}" +
      "#qlc .qlc-wlh{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-bottom:1px solid var(--line)}#qlc .qlc-wlh b{font-size:14px}#qlc .qlc-wlh button{border:0;background:none;color:var(--ink);font-size:18px;width:28px;height:28px;border-radius:6px;cursor:pointer}#qlc .qlc-wlh button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}" +
      "#qlc .qlc-wlc,#qlc .qlc-wlr{display:grid;grid-template-columns:var(--wlg,12px 1fr 76px 58px 14px);gap:4px;align-items:center;padding:6px 10px}#qlc .qlc-wlc{font:600 11px var(--f-mono);color:var(--muted);padding-top:6px;padding-bottom:4px}#qlc .qlc-wlc span:nth-child(n+3){text-align:right}#qlc .qlc-wll{overflow-y:auto;flex:1;min-height:0}" +
      "#qlc .qlc-wlr{cursor:pointer;font-variant-numeric:tabular-nums}#qlc .qlc-wlr:hover{background:color-mix(in srgb,var(--ink) 6%,transparent)}#qlc .qlc-wlr.on{background:color-mix(in srgb,#2962ff 10%,transparent)}#qlc .qlc-wlr .s{font-weight:700}#qlc .qlc-wlr small{font:500 10px var(--f-mono);color:var(--muted);margin-left:4px}#qlc .qlc-wlr .p,#qlc .qlc-wlr .c{text-align:right}#qlc .up{color:#089981}#qlc .dn{color:#f23645}" +
      "#qlc .qlc-wlr button{border:0;background:none;color:var(--muted);opacity:0;cursor:pointer;padding:0;font-size:13px}#qlc .qlc-wlr:hover button{opacity:1}" +
      "#qlc .qlc-wl{position:relative;max-width:min(520px,60vw)}#qlc .qlc-wlh .qlc-wln{width:auto;max-width:170px;font:700 14px var(--f-body);display:flex;align-items:center;gap:6px;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#qlc .qlc-wln span{font-size:10px;color:var(--muted)}" +
      "#qlc .qlc-wl i.fl{display:inline-block;width:8px;height:8px;border-radius:2px;flex:none}#qlc .qlc-wlr i.fl{width:10px;height:10px;border-radius:2px;cursor:pointer;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink) 18%,transparent);opacity:.35}#qlc .qlc-wlr i.fl[style*=background]{opacity:1;box-shadow:none}#qlc .qlc-wlr:hover i.fl{opacity:1}" +
      "#qlc .qlc-wlsec{display:flex;align-items:center;gap:6px;padding:7px 10px 3px;font:700 11px var(--f-mono);letter-spacing:.04em;text-transform:uppercase;color:var(--muted);cursor:pointer;user-select:none}#qlc .qlc-wlsec b{flex:1}#qlc .qlc-wlsec.cl span{transform:rotate(-90deg)}#qlc .qlc-wlsec button{border:0;background:none;color:var(--muted);opacity:0;cursor:pointer}#qlc .qlc-wlsec:hover button{opacity:1}" +
      "#qlc .qlc-wl .dov{box-shadow:inset 0 2px 0 #2962ff}#qlc .qlc-wl .drag{opacity:.4}#qlc .qlc-wle0{padding:14px 12px;color:var(--muted);font-size:12.5px;margin:0}" +
      "#qlc .qlc-wle{display:flex;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line)}#qlc .qlc-wle input{flex:1;min-width:0;font:inherit;padding:5px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg,transparent);color:var(--ink)}#qlc .qlc-wle button{font:600 12px var(--f-body);padding:5px 10px;border-radius:6px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}#qlc .qlc-wle button[type=submit]{background:#2962ff;border-color:#2962ff;color:#fff}" +
      "#qlc .qlc-wlm{position:absolute;z-index:30;min-width:210px;max-height:70%;overflow:auto;background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 28px rgba(0,0,0,.28);padding:4px 0}#qlc .qlc-wlm p{margin:0;padding:6px 12px 3px;font:600 11px var(--f-mono);color:var(--muted);text-transform:uppercase}#qlc .qlc-wlm hr{border:0;border-top:1px solid var(--line);margin:4px 0}" +
      "#qlc .qlc-wlm button{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;color:var(--ink);font:400 13px var(--f-body);padding:6px 12px;cursor:pointer;text-align:left}#qlc .qlc-wlm button:hover{background:color-mix(in srgb,var(--ink) 7%,transparent)}#qlc .qlc-wlm .ck{width:12px;font-style:normal;color:#2962ff}#qlc .qlc-wlm i.fl{width:12px;height:12px}#qlc .qlc-wlm small{color:var(--muted);margin-left:auto}" +
      "#qlc .qlc-wld{border-top:1px solid var(--line);padding:10px 12px;display:grid;gap:2px}#qlc .qlc-wld small{color:var(--muted)}#qlc .qlc-wld .big{font:700 24px var(--f-mono);margin-top:4px}#qlc .qlc-wld .st{font-size:12px;color:var(--muted)}" +
      "@media(max-width:820px){#qlc .qlc-wl{width:100%!important;max-width:none!important;border-left:0;border-top:1px solid var(--line);max-height:46vh;min-height:220px}#qlc .qlc-wl .qlc-wld{display:none}#qlc .qlc-wl .qlc-wll{flex:1;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}#qlc .qlc-wlr{min-height:40px}#qlc .qlc-bbar{font-size:12px}}" +
      "#qlc .qlc-ctfbox{border-top:1px solid var(--line);margin-top:6px;padding-top:2px}#qlc .qlc-ctfbox>div{display:flex;flex-wrap:wrap;gap:2px}#qlc .qlc-ctf{display:inline-flex;align-items:center}#qlc .qlc-ctf [data-ctfrm]{border:0;background:none;color:var(--muted);cursor:pointer;padding:0 4px;font-size:13px}" +
      "#qlc .qlc-ctfadd{display:flex;gap:4px;align-items:center;padding:6px 4px}#qlc .qlc-ctfadd input{width:54px;font:400 13px var(--f-body);padding:4px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}#qlc .qlc-ctfadd select{font:400 13px var(--f-body);padding:4px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}#qlc .qlc-ctfadd button{border:1px solid var(--gold);background:none;color:var(--ink);border-radius:6px;padding:4px 8px;cursor:pointer;font:500 12.5px var(--f-body)}" +
      "#qlc .qlc-lpop{position:absolute;z-index:30;display:grid;gap:6px;padding:12px;width:min(320px,92%);max-height:70vh;overflow-y:auto}#qlc .qlc-lpop b{font:600 11px var(--f-mono);letter-spacing:.8px;text-transform:uppercase;color:var(--muted);margin-top:4px}" +
      "#qlc .qlc-lrow{display:flex;gap:6px}#qlc .qlc-lrow input{flex:1;min-width:0;font:400 13px var(--f-body);padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--ink)}#qlc .qlc-lrow .ok{border:0;border-radius:6px;padding:6px 12px;background:var(--ink);color:var(--surface);font:500 13px var(--f-body);cursor:pointer}" +
      "#qlc .qlc-litem{display:flex;align-items:center}#qlc .qlc-litem>button:first-child{flex:1;display:grid;text-align:left;gap:2px;border:0;background:none;color:var(--ink);padding:7px 8px;border-radius:6px;cursor:pointer;font:500 13px var(--f-body)}#qlc .qlc-litem>button:first-child:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}#qlc .qlc-litem small{font:400 11.5px var(--f-body);color:var(--muted)}#qlc .qlc-litem [data-ldel],#qlc .qlc-litem [data-tdel]{border:0;background:none;color:var(--muted);cursor:pointer;font-size:15px;padding:4px 8px}" +
      "#qlc .qlc-grids{display:flex;gap:4px}#qlc .qlc-grids button{border:1px solid var(--line);background:none;color:var(--ink);border-radius:6px;width:40px;height:34px;display:grid;place-items:center;cursor:pointer}#qlc .qlc-grids button.on{border-color:#2962ff;color:#2962ff}#qlc .qlc-grids svg{width:22px;height:22px}#qlc [data-act=lay] svg,#qlc .qlc-itplb svg{width:20px;height:20px}" +
      "#qlc .qlc-itplb{display:grid;place-items:center;width:34px;height:32px;border:1px solid var(--line);border-radius:7px;background:none;color:var(--ink);cursor:pointer;margin-left:-2px}#qlc .qlc-itplb:hover{border-color:var(--gold)}" +
      ".qlc-grid{border:1px solid var(--line);border-radius:14px;background:var(--surface);overflow:hidden;box-shadow:0 18px 50px rgba(0,0,0,.12);display:flex;flex-direction:column}.qlc-grid:fullscreen{border-radius:0;height:100vh}" +
      ".qlc-gbar{display:flex;align-items:center;gap:10px;padding:6px 10px;border-bottom:1px solid var(--line);flex-wrap:wrap;font:400 13px var(--f-body);color:var(--ink)}.qlc-gbar b{font-weight:700}.qlc-gsel{display:flex;gap:4px}.qlc-gsel button,.qlc-gbar [data-gfs]{border:1px solid var(--line);background:none;color:var(--ink);border-radius:6px;height:32px;min-width:38px;display:grid;place-items:center;cursor:pointer;font:500 12.5px var(--f-body);padding:0 8px}.qlc-gsel button.on{border-color:#2962ff;color:#2962ff}.qlc-gsel svg{width:20px;height:20px}.qlc-gtip{color:var(--muted);font-size:12px;flex:1}" +
      ".qlc-gcells{display:grid;gap:2px;background:var(--line);height:min(88vh,920px)}.qlc-grid:fullscreen .qlc-gcells{flex:1;height:auto}.qlc-grid.g2 .qlc-gcells{grid-template-columns:1fr 1fr}.qlc-grid.g2v .qlc-gcells{grid-template-rows:1fr 1fr}.qlc-grid.g3 .qlc-gcells{grid-template-columns:1.3fr 1fr;grid-template-rows:1fr 1fr}.qlc-grid.g3 .qlc-gcell:first-child{grid-row:span 2}.qlc-grid.g4 .qlc-gcells{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}.qlc-grid.g6 .qlc-gcells{grid-template-columns:repeat(3,minmax(0,1fr));grid-template-rows:1fr 1fr}.qlc-grid.g8 .qlc-gcells{grid-template-columns:repeat(4,minmax(0,1fr));grid-template-rows:1fr 1fr}" +
      "#qlc .qlc-tools .qlc-tfull{display:none}@media(max-width:820px){#qlc .qlc-tools [data-tool1=measure]{display:none!important}#qlc:not(.qlc-slot) .qlc-tools .qlc-tfull{display:grid}}" + ".qlc-gcell{background:var(--surface);min-height:0;min-width:0;position:relative}.qlc-gcell.on::after{content:\"\";position:absolute;inset:0;border:2px solid var(--gold);pointer-events:none;z-index:2}.qlc-gcell iframe{width:100%;height:100%;border:0;display:block}" +
      "@media(max-width:820px){.qlc-gcells{height:calc(100dvh - 120px);grid-template-columns:1fr!important;grid-template-rows:repeat(var(--gn,2),minmax(0,1fr))!important}.qlc-grid.g4 .qlc-gcells{grid-template-columns:1fr 1fr!important;grid-template-rows:1fr 1fr!important}.qlc-grid.g6 .qlc-gcells{grid-template-columns:1fr 1fr!important;grid-template-rows:repeat(3,minmax(0,1fr))!important}.qlc-grid.g8 .qlc-gcells{grid-template-columns:1fr 1fr!important;grid-template-rows:repeat(4,minmax(0,1fr))!important}.qlc-gcell{height:auto;grid-row:auto!important}.qlc-gtip{display:none}.qlc-gbar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding:5px 6px;gap:6px}.qlc-gbar::-webkit-scrollbar{display:none}.qlc-gbar>*{flex:none}}" +
      /* Qazi 16 Dec 2026: in the app the chart screen does not scroll, so on phones every chart of the grid fits on the screen (MT5 / TradingView app style) */
      "body.qft-chart .qlc-grid{position:fixed;left:0;right:0;top:env(safe-area-inset-top);bottom:calc(64px + env(safe-area-inset-bottom));z-index:5;border:0;border-radius:0;box-shadow:none}body.qft-chart .qlc-grid .qlc-gcells{flex:1;height:auto;min-height:0}" +
      "#qlc.qlc-slot .qlc-lang,#qlc.qlc-slot [data-act=wl],#qlc.qlc-slot .qlc-tip,#qlc.qlc-slot .qlc-sync,#qlc.qlc-slot .qlc-wl{display:none!important}#qlc.qlc-slot .qlc-top{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin;gap:4px;padding:4px 6px}#qlc.qlc-slot .qlc-top>*{flex:none}" +
      "#qlc.qlc-slot .qlc-body{flex-direction:row!important;flex:1;min-height:0}#qlc.qlc-slot .qlc-tools{flex-direction:column!important;overflow-y:auto!important;overflow-x:hidden!important;border-right:1px solid var(--line)!important;border-bottom:0!important;padding:2px!important}#qlc.qlc-slot .qlc-tools button{width:30px!important;height:30px!important}#qlc.qlc-slot .qlc-tools svg{width:21px!important;height:21px!important}#qlc.qlc-slot .qlc-bbar{padding:1px 4px}#qlc.qlc-slot .qlc-bbar button{padding:3px 5px}" +
      "#qlc .qlc-pick{display:flex;align-items:center;gap:3px}#qlc .qlc-pick>.qlc-symb{flex:1;min-width:0}" +
      "@media (min-width:761px){#qlc .qlc-pick{flex:none}#qlc .qlc-pick>.qlc-symb{flex:none;width:auto}#qlc .qlc-top{flex-wrap:nowrap;gap:3px;padding:4px 6px}#qlc .qlc-top>*{flex:none}#qlc .qlc-top button{border-color:transparent;background:none}#qlc .qlc-top button:hover,#qlc .qlc-top button.on,#qlc .qlc-top button[aria-pressed=true]{border-color:var(--line)}#qlc .qlc-symb{min-width:0;border-color:var(--line)!important}}" +
      "@media (min-width:761px) and (max-width:1180px){#qlc .qlc-top{flex-wrap:wrap}}" +
      "#qlc .qlc-cmpb{display:inline-grid;place-items:center;width:32px;height:32px;border:1px solid var(--line);border-radius:7px;background:none;color:var(--ink);cursor:pointer;margin-left:-2px}#qlc .qlc-cmpb:hover{border-color:var(--gold)}#qlc .qlc-cmpb svg{width:20px;height:20px}" +
      "#qlc .qlc-cmpl .r{display:flex;align-items:center;gap:8px;font:500 12px var(--f-mono);pointer-events:auto;width:max-content;padding:1px 4px;border-radius:4px}#qlc .qlc-cmpl .r:hover{background:color-mix(in srgb,var(--surface) 85%,transparent)}#qlc .qlc-cmpl i{display:inline-block;width:10px;height:3px;border-radius:2px;margin-right:6px;vertical-align:middle}#qlc .qlc-cmpl button{border:0;background:none;color:var(--muted);cursor:pointer;opacity:0;font-size:12px}#qlc .qlc-cmpl .r:hover button{opacity:1}" +
      ".qlc-tmp{position:absolute;left:8px;bottom:34px;z-index:7;width:min(330px,calc(100% - 90px));max-height:min(64%,540px);display:flex;flex-direction:column;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:10px;box-shadow:0 8px 28px rgba(0,0,0,.18);font:400 12.5px/1.5 var(--f-body);overflow:hidden}.qlc-tmp[hidden]{display:none}" +
      ".qlc-tmp .hd{display:flex;align-items:center;gap:6px;padding:7px 8px 7px 10px;border-bottom:1px solid var(--line)}.qlc-tmp .tt{flex:1;font-weight:600;font-size:13px}.qlc-tmp button{font:inherit;font-size:11.5px;cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:6px;padding:2px 7px;line-height:1.5}.qlc-tmp .lg{display:flex;gap:3px}" +
      ".qlc-tmp .lg button.on,.qlc-tmp .tabs button.on{background:var(--ink);color:var(--surface);border-color:var(--ink)}.qlc-tmp .tabs{display:flex;flex-wrap:wrap;gap:4px;padding:7px 8px;border-bottom:1px solid var(--line)}.qlc-tmp .tr{padding:6px 10px 0;font-size:12px}" +
      ".qlc-tmp .ls{padding:6px 12px 12px;overflow-y:auto}.qlc-tmp .ls p{margin:4px 0 6px}.qlc-tmp h4{margin:4px 0 6px;font-size:14px;font-weight:600}.qlc-tmp ol,.qlc-tmp ul{margin:2px 0 8px;padding-left:18px}.qlc-tmp li{margin:1px 0}.qlc-tmp .mu{opacity:.7;font-size:11.5px}.qlc-tmp a{color:#2962ff}" +
      ".qlc-tmp .oc{background:rgba(255,109,0,.09);border-left:3px solid #ff6d00;padding:6px 8px;border-radius:4px;margin:6px 0 8px}.qlc-tmp .ok{color:#089981}.qlc-tmp .no{color:#f23645}" +
      "#qlc .qlc-sbtn{font:inherit;font-size:12px;cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:6px;padding:2px 10px}#qlc .qlc-edlg .qlc-row.qlc-psub{display:flex;flex-wrap:wrap;gap:10px;padding:3px 0 3px 26px}#qlc .qlc-edlg .qlc-psub .c2{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.qlc-prow{border-bottom:1px solid var(--line);padding:4px 0 6px}.qlc-prow .qlc-row{margin:2px 0}.qlc-psub{gap:10px;flex-wrap:wrap;justify-content:flex-start;padding-left:22px;font-size:12px}.qlc-psub label{display:inline-flex;gap:4px;align-items:center}.qlc-psub select{font-size:12px}.qlc-opv{font-style:normal;font-size:11px;opacity:.7;min-width:32px}.qlc-prow input[type=range]{width:80px}" +
      ".qlc-navb{position:absolute;z-index:6;transform:translateX(-50%);display:flex;gap:6px;align-items:center;opacity:0;pointer-events:none;transition:opacity .25s}.qlc-navb.on,.qlc-navb:focus-within{opacity:1;pointer-events:auto}.qlc-navb[data-m=always]{opacity:1;pointer-events:auto}.qlc-navb[data-m=never]{display:none!important}.qlc-navb i{width:10px}" +
      ".qlc-navb button{width:30px;height:30px;display:grid;place-items:center;border:0;border-radius:6px;cursor:pointer;background:var(--surface,#fff);color:var(--ink,#131722);box-shadow:0 1px 4px rgba(0,0,0,.18)}.qlc-navb button:hover{background:var(--line,#f0f3fa)}.qlc-navb svg{width:16px;height:16px}@media (hover:none){.qlc-navb:not([data-m=always]){display:none}}" +
      ".qlc-brk{position:absolute;inset:0;z-index:9;display:flex;flex-direction:column;background:var(--surface)}.qlc-brk[hidden]{display:none}.qlc-brk .bh{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 8px;border-bottom:1px solid var(--line);font:400 12px var(--f-body);color:var(--ink)}" +
      ".qlc-brk .bh button{font:inherit;cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:6px;padding:3px 8px}.qlc-brk .bh button.on{background:var(--ink);color:var(--surface);border-color:var(--ink)}.qlc-brk .bh .x{border-color:#f23645;color:#f23645}.qlc-brk .bh input{width:76px;font:inherit;padding:2px 5px;border:1px solid var(--line);border-radius:5px;background:var(--surface);color:var(--ink)}.qlc-brk .bh .mu{opacity:.7}.qlc-brk .bh .sp{flex:1}" +
      ".qlc-brk .bh .sep{width:1px;height:18px;background:var(--line);margin:0 2px}.qlc-brk .bc{position:relative;flex:1;min-height:0}.qlc-brk .bc>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:3}.qlc-ctsep{margin:6px 10px 2px;font:700 10px/1.4 var(--f-mono);letter-spacing:.04em;text-transform:uppercase;opacity:.6}" +
      ".qlc-alog{max-height:220px;overflow:auto}.qlc-alog small{color:var(--muted,#787b86);margin-right:6px}.qlc-lclr{font:inherit;font-size:11px;padding:1px 8px;margin-left:8px;border:1px solid var(--line);border-radius:4px;background:transparent;color:inherit;cursor:pointer}.qlc-alf [hidden]{display:none!important}" +
      ".qlc-albox{width:min(640px,100%)}.qlc-alf{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;align-items:end}.qlc-alf input,.qlc-alf select{min-width:0;width:100%;box-sizing:border-box}.qlc-alf>button{justify-self:start}.qlc-alf input[type=checkbox]{width:auto;margin-right:6px;vertical-align:middle}.qlc-alf>button{font:600 12.5px var(--f-body);padding:7px 14px;border-radius:6px;border:1px solid var(--line);background:transparent;color:var(--ink);cursor:pointer}.qlc-alf>button.ok{background:#2962ff;border-color:#2962ff;color:#fff}.qlc-alf label>span.ck{display:flex;align-items:center;font-weight:600;font-size:12.5px;padding-bottom:6px}.qlc-alf label{display:flex;flex-direction:column;gap:3px;font-size:12px}.qlc-alf .wd{grid-column:1/-1}.qlc-alf select,.qlc-alf input{font:inherit;font-size:12.5px;padding:5px 6px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);min-width:0}" +
      ".qlc-alnote{font-size:11.5px;opacity:.75;margin:8px 0}.qlc-alr{display:flex;gap:6px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);font-size:12.5px}.qlc-alr span{flex:1}.qlc-alr.off span{opacity:.5}.qlc-alr small{opacity:.7}.qlc-alr button{font:inherit;font-size:11.5px;cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:6px;padding:2px 8px}" +
      "@media(max-width:560px){.qlc-alf{grid-template-columns:1fr 1fr}.qlc-alf .wd{grid-column:1/-1}}" +
      ".qlc-tmp .hd{cursor:move;touch-action:none;user-select:none}.qlc-tmp.drag{opacity:.92;box-shadow:0 12px 34px rgba(0,0,0,.28)}.qlc-tmp .hd .mu{font-size:11px;opacity:.85}" +
      ".qlc-tmi{left:auto;right:72px;top:auto;bottom:34px;width:min(285px,calc(100% - 90px));max-height:min(60%,460px)}.qlc-tmi.min .ls{display:none}.qlc-tmi .ls{padding:8px 10px 10px}" +
      ".qlc-tmi .ia{cursor:pointer;border-radius:8px;margin:0 0 8px}.qlc-tmi .ia:hover,.qlc-tmi .ia:focus-visible{outline:2px solid #ff6d00;outline-offset:1px}.qlc-tmi .ia.ck{border:1px solid var(--line);padding:7px 9px;font-size:12px;line-height:1.55}" +
      ".qlc-tmp .idc{border:1px solid var(--line);border-left:4px solid #089981;border-radius:8px;padding:7px 9px;font-size:12px}.qlc-tmp .idc.s{border-left-color:#f23645}.qlc-tmp .idc.now{background:rgba(8,153,129,.08)}.qlc-tmp .idc.s.now{background:rgba(242,54,69,.08)}" +
      ".qlc-tmp .idc .ih{display:flex;justify-content:space-between;gap:6px;align-items:baseline}.qlc-tmp .idc.b .ih b{color:#089981}.qlc-tmp .idc.s .ih b{color:#f23645}.qlc-tmp .idc .sc{font-weight:700;white-space:nowrap}.qlc-tmp .idc .ir{margin-top:3px}.qlc-tmp .idc .rk{color:#f23645;font-weight:600}.qlc-tmp .idc .tip{opacity:.8;font-size:11.5px}" +
      ".qlc-tmi .ro{border:1px solid var(--line);border-left:4px solid #089981;padding:6px 9px;font-size:12px}.qlc-tmi .ro.s{border-left-color:#f23645}.qlc-tmi .ro.now{background:rgba(8,153,129,.09)}.qlc-tmi .ro.s.now{background:rgba(242,54,69,.09)}.qlc-tmi .ro .ih{display:flex;justify-content:space-between;gap:6px}.qlc-tmi .ro.b .ih b{color:#089981}.qlc-tmi .ro.s .ih b{color:#f23645}.qlc-tmi .ro .sc{font-weight:700}.qlc-tmi .hd button.on{background:#ff9800;border-color:#ff9800;color:#fff}" +
      ".qlc-tmp .fb{display:flex;gap:6px;flex-wrap:wrap;margin:7px 10px 0}" +
      ".qlc-tmp table.tmh{border-collapse:collapse;width:100%;font-size:12px;margin:4px 0}.qlc-tmp table.tmh td,.qlc-tmp table.tmh th{padding:2px 4px;text-align:left;border-bottom:1px solid var(--line)}.qlc-tmp table.tmh th[colspan]{padding-top:6px;font-weight:700;opacity:.8}" +
      ".qlc-tmp .ckh{margin:2px 0 4px}.qlc-tmp .wt{color:#ff9800}@media(max-width:640px){.qlc-tmi{right:auto;left:8px;bottom:94px;width:calc(100% - 90px)}}" +
      ".qlc-tmp .fo{margin:7px 10px 0;background:#ff6d00!important;color:#fff!important;border-color:#ff6d00!important;font-weight:600}.qlc-tmp.min .tabs,.qlc-tmp.min .tr,.qlc-tmp.min .ls,.qlc-tmp.min .fo{display:none}" +
      ".qlc-xp{position:absolute;z-index:6;pointer-events:none;text-align:center;white-space:nowrap;font-family:inherit;font-variant-numeric:tabular-nums;font-weight:600;border-radius:2px}" +
      ".qlc-cd{position:absolute;z-index:5;right:0;font:600 11px/1 'IBM Plex Mono',monospace;color:#fff;padding:3px 4px;border-radius:2px;pointer-events:none;text-align:center;white-space:nowrap}" +
      ".qlc-cd.jn{padding:0;font-family:inherit;font-variant-numeric:tabular-nums;box-shadow:0 1px 2px rgba(0,0,0,.18)}.qlc-cd.jn b{display:block;font-weight:600}.qlc-cd.jn i{display:block;font-style:normal;font-weight:500;color:var(--cdsub,rgba(255,255,255,.74))}" +
      ".qlc-tcg{position:absolute;z-index:12;left:50%;top:44px;transform:translateX(-50%);width:min(300px,86%);background:var(--surface,#fff);color:var(--ink,#131722);border:1px solid var(--line,#e0e3eb);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.25);padding:12px 14px 12px;font:13px/1.5 var(--f-body,system-ui)}.qlc-tcg b{display:block;font-size:14.5px;margin:6px 0 2px}.qlc-tcg ol{margin:4px 0 10px;padding-inline-start:20px}.qlc-tcg li{margin:2px 0}.qlc-tcg button{width:100%;padding:8px;border:0;border-radius:8px;background:#2962ff;color:#fff;font:600 13.5px var(--f-body,system-ui);cursor:pointer}" +
      ".qlc-tcg .dm{position:relative;height:84px;border-radius:8px;background:color-mix(in srgb,var(--ink,#131722) 5%,transparent);overflow:hidden}.qlc-tcg .dm i{position:absolute;display:block}.qlc-tcg .fg{width:26px;height:26px;border-radius:50%;background:rgba(242,54,69,.25);border:2px solid rgba(242,54,69,.7);left:30px;top:50px;animation:qtcF 3.2s ease-in-out infinite}.qlc-tcg .rg{width:16px;height:16px;border-radius:50%;border:2px solid #2962ff;background:rgba(41,98,255,.15);left:35px;top:14px;animation:qtcR 3.2s ease-in-out infinite}.qlc-tcg .rc{left:43px;top:22px;width:0;height:0;border:1.5px solid #2962ff;background:rgba(41,98,255,.12);animation:qtcB 3.2s ease-in-out infinite}" +
      "@keyframes qtcF{0%,15%{transform:translate(0,0)}55%,80%{transform:translate(150px,22px)}100%{transform:translate(0,0)}}@keyframes qtcR{0%,15%{transform:translate(0,0)}55%,80%{transform:translate(150px,22px)}100%{transform:translate(0,0)}}@keyframes qtcB{0%,15%{width:0;height:0;opacity:0}20%{opacity:1}55%,80%{width:150px;height:22px;opacity:1}100%{width:0;height:0;opacity:0}}@media (prefers-reduced-motion:reduce){.qlc-tcg .dm i{animation:none}}" +
      ".qlc-mag{position:absolute;z-index:6;width:150px;height:150px;border-radius:50%;border:3px solid var(--gold,#c4911f);box-shadow:0 6px 22px rgba(0,0,0,.35);pointer-events:none;background:#fff}" +
      ".qlc-tools{overflow-y:auto}" +
      ".qlc-ctw{position:relative}.qlc-ctb svg,.qlc-act svg{width:18px;height:18px;display:block}.qlc-ctb{padding:6px 8px!important}" +
      ".qlc-ctm{position:absolute;z-index:25;top:40px;left:0;min-width:190px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:6px;box-shadow:0 14px 40px rgba(0,0,0,.25);display:grid;gap:2px}.qlc-ctm[hidden]{display:none}" +
      ".qlc-ctm button{display:flex!important;align-items:center;gap:10px;border:0!important;text-align:left;font-weight:500!important}.qlc-ctm button svg{width:18px;height:18px}" +
      ".qlc-ctm button.on{background:color-mix(in srgb,var(--gold) 18%,transparent)!important;color:var(--ink)!important}" +
      ".qlc-tools button.on2{color:var(--gold-t,var(--gold));border-color:var(--gold)}" +
      ".qlc-ftb{position:absolute;z-index:7;top:34px;left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:3px;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:4px 6px;box-shadow:0 8px 24px rgba(0,0,0,.2);max-width:calc(100% - 16px);overflow-x:auto}.qlc-ftb[hidden]{display:none}" +
      ".qlc-ftb button{min-width:28px;height:28px;display:grid;place-items:center;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--ink);cursor:pointer;font:600 12px/1 var(--f-mono);padding:0 4px}.qlc-ftb button:hover{border-color:var(--line)}.qlc-ftb button.on{border-color:var(--gold);background:color-mix(in srgb,var(--gold) 16%,transparent)}" +
      ".qlc-ftb svg{width:16px;height:16px}.qlc-ftb .sw{width:20px;min-width:20px;height:20px;border-radius:50%;padding:0;border:2px solid var(--surface);box-shadow:0 0 0 1px var(--line)}.qlc-ftb .sw.on{box-shadow:0 0 0 2px var(--ink)}.qlc-ftb i{width:1px;height:20px;background:var(--line);margin:0 3px}.qlc-ftb input[type=color]{width:26px;height:26px;border:0;padding:0;background:none;cursor:pointer}" +
      ".qlc-cm{position:absolute;z-index:9;min-width:300px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:6px 0;box-shadow:0 2px 4px rgba(0,0,0,.08),0 8px 28px rgba(0,0,0,.16);display:grid}.qlc-cm[hidden]{display:none}" +
      ".qlc-cm button{display:flex;justify-content:space-between;gap:16px;text-align:left;font:400 14px/1 var(--f-body);color:var(--ink);background:transparent;border:0;border-radius:6px;padding:9px 10px;cursor:pointer}.qlc-cm button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}.qlc-cm kbd{font:500 11px var(--f-mono);color:var(--muted)}.qlc-cm hr{border:0;border-top:1px solid var(--line);margin:4px 0}" +
      "#qlc .qlc-cm button{display:grid!important;grid-template-columns:24px 1fr auto;align-items:center;gap:10px;font:400 14px/1.2 var(--f-body)!important;padding:8px 16px 8px 12px!important;border-radius:0!important;min-height:36px}#qlc .qlc-cm button:hover{background:color-mix(in srgb,var(--ink) 7%,transparent)!important}" +
      "#qlc .qlc-cm .ci{display:grid;place-items:center;width:24px;height:24px;font-style:normal;color:var(--ink)}#qlc .qlc-cm .ci svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.2;stroke-linecap:round;stroke-linejoin:round}#qlc .qlc-cm kbd{font:400 12px var(--f-body)!important;color:var(--muted);padding-left:24px;white-space:nowrap}#qlc .qlc-cm p.h{margin:6px 16px 4px}" +
      "#qlc{font-family:var(--f-body)}:where(#qlc) :where(button,input,select,textarea){font-family:inherit}#qlc .qlc-cm button,#qlc .qlc-fly button,#qlc .qlc-ftp button,#qlc .qlc-lay button,#qlc .qlc-lpop button,#qlc .qlc-dlg .qlc-dnav button,#qlc .qlc-dlg .qlc-snav button,#qlc .qlc-dlg .qlc-htabs button{font-family:var(--f-body)!important;font-size:12.5px!important;font-weight:400!important;letter-spacing:0!important}#qlc .qlc-dlg .qlc-dnav button.on,#qlc .qlc-dlg .qlc-snav button.on,#qlc .qlc-dlg .qlc-htabs button.on{font-weight:500!important}#qlc .qlc-dlg .qlc-row,#qlc .qlc-dlg label,#qlc .qlc-dlg select,#qlc .qlc-dlg input{font-size:13px;font-weight:400}#qlc .qlc-dhd span{font-size:17px!important;font-weight:500!important}#qlc .qlc-cm{min-width:0!important;width:max-content;max-width:340px;padding:4px 0!important}#qlc .qlc-cm button{grid-template-columns:18px 1fr auto!important;gap:8px!important;padding:5px 12px 5px 10px!important;min-height:28px!important;line-height:1.2!important;white-space:nowrap}#qlc .qlc-cm .ci{width:18px!important;height:18px!important}#qlc .qlc-cm .ci svg{width:16px!important;height:16px!important;stroke-width:1.15!important}#qlc .qlc-cm kbd{font-size:10.5px!important;padding-left:16px!important;color:var(--muted)!important;opacity:.75}#qlc .qlc-cm hr{margin:3px 0!important}#qlc .qlc-cm,#qlc .qlc-fly,#qlc .qlc-ftp,#qlc .qlc-tfm{border-color:color-mix(in srgb,var(--ink) 12%,transparent)!important}#qlc .qlc-cm hr,#qlc .qlc-fly hr{border-top-color:color-mix(in srgb,var(--ink) 10%,transparent)!important}#qlc .qlc-dlg h4,#qlc .qlc-tfm p,#qlc .qlc-fly p.h,#qlc .qlc-cm p.h{font-family:var(--f-body)!important;font-weight:500!important;letter-spacing:.4px!important}#qlc .qlc-fly{min-width:200px!important}#qlc .qlc-fly button{padding:6px 10px!important}#qlc .qlc-ftp button{padding:6px 10px!important}" +
      "#qlc :is(.qlc-favb,.qlc-fly,.qlc-ftb,.qlc-ftp,.qlc-cm,.qlc-top,.qlc-act,.qlc-lpop,.qlc-tfm,.qlc-dlg,.qlc-wl,.qlc-bbar,.qlc-ileg,.qlc-legend) svg{stroke-width:1.1!important}#qlc .qlc-tools svg{stroke-width:1!important}#qlc .qlc-fly button:hover,#qlc .qlc-fly button.on,#qlc .qlc-ftp button:hover,#qlc .qlc-ftp button.on,#qlc .qlc-lpop button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)!important;color:var(--ink)!important}#qlc .qlc-fly,#qlc .qlc-ftp,#qlc .qlc-lpop{box-shadow:0 2px 4px rgba(0,0,0,.08),0 8px 24px rgba(0,0,0,.14)!important}#qlc .qlc-favb{padding:2px!important;gap:0!important;box-shadow:0 1px 3px rgba(0,0,0,.1),0 4px 12px rgba(0,0,0,.08)!important;border-color:color-mix(in srgb,var(--ink) 12%,transparent)!important}#qlc .qlc-favb{padding:3px 4px!important;gap:2px!important}#qlc .qlc-favb button{width:30px!important;height:30px!important}#qlc .qlc-favb svg{width:20px!important;height:20px!important;stroke-width:1!important}#qlc .qlc-favb{padding:2px 3px!important}#qlc .qlc-favb button.on{background:color-mix(in srgb,var(--ink) 10%,transparent)!important;color:var(--ink)!important}" +
      "#qlc .qlc-tools{overflow-x:hidden!important;scrollbar-width:none}#qlc .qlc-tools::-webkit-scrollbar{display:none}#qlc .qlc-tools>button,#qlc .qlc-tools .qlc-gb{width:34px!important;height:34px!important}#qlc .qlc-tools>button svg,#qlc .qlc-tools .qlc-gb svg{width:22px!important;height:22px!important}#qlc .qlc-tools .qlc-tfill{flex:1 1 auto;min-height:8px}#qlc .qlc-favtog.on{background:var(--ink)!important;color:var(--surface)!important;border-radius:6px}#qlc .qlc-favtog svg{width:20px!important;height:20px!important}#qlc .qlc-favtog.on svg path{fill:currentColor}" +
      "#qlc .qlc-cps{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:2px 0 12px}#qlc .qlc-cpb{display:flex;align-items:center;gap:10px;width:100%;min-width:0;min-height:44px;padding:6px 10px;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);font:500 13px/1.2 var(--f-body);cursor:pointer;text-align:left}#qlc .qlc-cpb:hover{border-color:var(--muted)}#qlc .qlc-cpb.on{border-color:#2962ff;box-shadow:inset 0 0 0 1px #2962ff}#qlc .qlc-cpi{flex:none;width:30px;height:30px;border-radius:6px;display:grid;place-items:center;box-shadow:inset 0 0 0 1px rgba(128,128,128,.25)}#qlc .qlc-cpi svg{width:22px;height:22px}#qlc .qlc-cpm{position:relative;display:block}#qlc .qlc-cpm .qlc-cpb{padding-right:26px}#qlc .qlc-cpx{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:20px;height:20px;border:0;border-radius:50%;background:none;color:var(--muted);font:600 15px/1 var(--f-body);cursor:pointer}#qlc .qlc-cpx:hover{background:rgba(242,54,69,.15);color:#f23645}#qlc .qlc-cpadd{justify-content:center;color:var(--muted)}#qlc .qlc-cpsv{display:flex;gap:6px;align-items:center;grid-column:span 2}#qlc .qlc-cpsv input{flex:1;min-width:0;height:40px;padding:0 10px;border:1px solid #2962ff;border-radius:8px;background:none;color:var(--ink);font:400 13px var(--f-body)}#qlc .qlc-cpsv button{height:40px;padding:0 12px;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);cursor:pointer;font:600 13px var(--f-body)}#qlc .qlc-cpsv button.ok{background:#2962ff;border-color:#2962ff;color:#fff}@media(max-width:600px){#qlc .qlc-cps{grid-template-columns:repeat(2,minmax(0,1fr))}#qlc .qlc-cpsv{grid-column:span 2}}" +
      "#qlc .qlc-tpls{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:2px 0 10px}#qlc .qlc-tpls button{display:grid;gap:5px;justify-items:center;padding:6px;border:1px solid var(--line);border-radius:8px;background:none;color:var(--ink);font:400 12px/1.2 var(--f-body);cursor:pointer;text-align:center}#qlc .qlc-tpls button:hover{border-color:var(--muted)}#qlc .qlc-tpls button.on{border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink)}#qlc .qlc-tpls svg{width:100%;max-width:96px;height:auto;display:block}@media(max-width:600px){#qlc .qlc-tpls{grid-template-columns:repeat(2,1fr)}}" +
      "#qlc .qlc-cm{min-width:300px!important;padding:6px 0!important}#qlc .qlc-cset{width:min(680px,100%);height:auto;max-height:min(84vh,640px);grid-template-rows:auto minmax(0,1fr) auto}#qlc .qlc-tin{position:absolute;z-index:6;transform-origin:0 0;margin:0;padding:2px 3px;border:1px dashed var(--ink);border-radius:3px;background:transparent;outline:none;resize:none;overflow:hidden;white-space:pre;box-sizing:content-box;caret-color:currentColor}#qlc .qlc-ebox{height:auto;max-height:min(84vh,640px);grid-template-rows:auto auto minmax(0,1fr) auto;overflow:visible}#qlc .qlc-ebox>.qlc-dhd{border-radius:14px 14px 0 0}#qlc .qlc-ebox>.qlc-dft{border-radius:0 0 14px 14px}" +
      "#qlc .qlc-edlg .qlc-ebox{width:min(340px,100%)}#qlc .qlc-dlg .qlc-dhd{padding:11px 14px}#qlc .qlc-dlg .qlc-dhd span{font-size:15.5px!important;font-weight:600!important}#qlc .qlc-dlg .qlc-dhd>button{font-size:20px}#qlc .qlc-dlg .qlc-htabs{padding:0 10px;gap:2px}#qlc .qlc-dlg .qlc-htabs button{font-size:13px!important;padding:8px 7px!important;font-weight:500!important}#qlc .qlc-dlg .qlc-htabs button.on{font-weight:600!important}#qlc .qlc-dlg .qlc-dpane{padding:8px 14px 20px}#qlc .qlc-dlg .qlc-dft{padding:10px 14px}#qlc .qlc-dlg .qlc-dft button{font-size:13px;padding:6px 12px;border-radius:7px}#qlc .qlc-dlg .qlc-row,#qlc .qlc-dlg label,#qlc .qlc-dlg select,#qlc .qlc-dlg input,#qlc .qlc-dlg textarea{font-size:12.5px}#qlc .qlc-dlg select,#qlc .qlc-dlg input[type=number],#qlc .qlc-dlg input[type=text],#qlc .qlc-dlg input[type=time]{height:30px;padding:0 6px;border-radius:6px}#qlc .qlc-dlg input[type=color],#qlc .qlc-dlg .qlc-tg{width:30px;height:30px;padding:2px;border-radius:6px}#qlc .qlc-dlg .qlc-tg{padding:0;font-size:13px}#qlc .qlc-dlg input[type=checkbox]{width:14px;height:14px}#qlc .qlc-dlg.qlc-edlg .qlc-row{grid-template-columns:96px 1fr;gap:8px;padding:5px 0}#qlc .qlc-dlg.qlc-edlg .qlc-row .c2{gap:6px}#qlc .qlc-edlg textarea{margin-top:6px;padding:6px 8px}#qlc .qlc-xbt{min-width:140px;height:30px;font-size:12.5px}#qlc .qlc-xpop label{font-size:12.5px;padding:6px 10px}.qlc-vrow{grid-template-columns:84px 50px 1fr 50px!important;gap:8px!important;padding:5px 0!important;font-size:12.5px!important}.qlc-vrow input[type=number]{height:30px!important}#qlc .qlc-edlg .qlc-row{display:grid;grid-template-columns:128px 1fr;justify-content:start;gap:12px;padding:7px 0}#qlc .qlc-edlg .qlc-row>label,#qlc .qlc-edlg .qlc-row>span:first-child{white-space:nowrap}#qlc .qlc-edlg .qlc-row .c2{justify-content:flex-start;flex-wrap:wrap}#qlc .qlc-edlg .qlc-crow .c2 input{width:110px}" +
      "#qlc .qlc-dlg input[type=checkbox]{accent-color:var(--ink);width:16px;height:16px;margin:0}#qlc .qlc-dlg select,#qlc .qlc-dlg input[type=number],#qlc .qlc-dlg input[type=text]{height:34px;border-radius:6px}#qlc .qlc-dlg input[type=color]{width:34px;height:34px;border-radius:6px;padding:3px;flex:none;border:1px solid var(--line);background:var(--bg);cursor:pointer}#qlc .qlc-dlg input[type=color]::-webkit-color-swatch-wrapper{padding:0}#qlc .qlc-dlg input[type=color]::-webkit-color-swatch{border:0;border-radius:4px}#qlc .qlc-dlg input[type=color]::-moz-color-swatch{border:0;border-radius:4px}#qlc .qlc-dlg label input[type=checkbox]{flex:none}#qlc .qlc-dlg .qlc-dft .ok{background:var(--ink);border-color:var(--ink);color:var(--surface)}" +
      ".qlc-fgrid{display:grid;grid-template-columns:1fr 1fr;gap:8px 18px;margin:8px 0 12px}.qlc-fl{display:flex;align-items:center;gap:8px;min-width:0}.qlc-fl input[type=number]{flex:1;min-width:0;width:auto!important;max-width:none!important;font:400 13px var(--f-body);color:var(--ink);background:var(--bg);border:1px solid var(--line);padding:6px 8px}.qlc-fl input[type=color]{flex:none}.qlc-fl.off input[type=number],.qlc-fl.off input[type=color]{opacity:.45}" +
      ".qlc-tg{width:34px;height:34px;border:1px solid var(--line);border-radius:6px;background:transparent;color:var(--ink);cursor:pointer;font-size:14px}.qlc-tg.on{background:var(--ink);color:var(--surface);border-color:var(--ink)}" +
      ".qlc-dtt{display:flex;align-items:center;gap:6px;min-width:0}.qlc-dtt input{font:500 16px var(--f-body);color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:4px 8px;width:260px}#qlc .qlc-dhd .qlc-ren{width:26px;height:26px;padding:3px;border-radius:6px;opacity:.75}#qlc .qlc-dhd .qlc-ren:hover{opacity:1;background:rgba(120,123,134,.14)}.qlc-ren svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.2}" +
      ".qlc-tplw{position:relative;display:inline-flex}.qlc-tplw>button{display:inline-flex;align-items:center;gap:4px}.qlc-tplw>button svg{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.3}.qlc-tplm{position:absolute;left:0;bottom:calc(100% + 6px);min-width:190px;display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.18);padding:4px 0;z-index:3}.qlc-tplm[hidden]{display:none}#qlc .qlc-tplm button{border:0;border-radius:0;text-align:left;padding:8px 14px;font-size:13px;background:none}#qlc .qlc-tplm button:hover{background:rgba(120,123,134,.12)}.qlc-tplm{min-width:240px!important;max-height:min(60vh,420px);overflow:auto}.qlc-tsv{display:flex;gap:6px;padding:6px 10px 8px}.qlc-tsv input{flex:1;min-width:0;padding:6px 8px;border:1px solid var(--line);border-radius:6px;background:var(--surface);color:var(--ink);font-size:13px}#qlc .qlc-tsv button{border:1px solid var(--line)!important;border-radius:6px!important;padding:6px 10px!important;font-weight:600}.qlc-tlh{padding:6px 14px 4px;font:600 10.5px/1.2 var(--f-mono);letter-spacing:.5px;text-transform:uppercase;color:var(--muted)}.qlc-tli{display:flex;align-items:center}.qlc-tli button:first-child{flex:1}#qlc .qlc-tli button:last-child{padding:6px 12px!important;color:var(--muted);font-size:16px!important}.qlc-tsep{height:1px;background:var(--line);margin:4px 0}" +
      ".qlc-vrow{display:grid;grid-template-columns:96px 52px 1fr 52px;align-items:center;gap:10px;padding:7px 0;font-size:13px}.qlc-vrow label{display:flex;align-items:center;gap:8px;cursor:pointer;white-space:nowrap}.qlc-vrow input[type=number]{width:100%;font:400 13px var(--f-body);color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:4px 6px;height:32px;box-sizing:border-box;text-align:center}.qlc-vrow.off input[type=number],.qlc-vrow.off .qlc-dual{opacity:.4}" +
      ".qlc-dual{position:relative;height:20px;--a:0%;--b:100%}.qlc-dual:before{content:'';position:absolute;left:0;right:0;top:9px;height:2px;border-radius:1px;background:var(--line)}.qlc-dual:after{content:'';position:absolute;left:var(--a);right:calc(100% - var(--b));top:8px;height:4px;border-radius:2px;background:var(--ink)}" +
      ".qlc-dual input{position:absolute;left:0;top:0;width:100%;height:20px;margin:0;background:none;-webkit-appearance:none;appearance:none;pointer-events:none;z-index:1}.qlc-dual input::-webkit-slider-runnable-track{background:none;height:20px}.qlc-dual input::-moz-range-track{background:none}" +
      ".qlc-dual input::-webkit-slider-thumb{-webkit-appearance:none;pointer-events:auto;width:14px;height:14px;margin-top:3px;border-radius:50%;background:var(--surface);border:2px solid var(--ink);cursor:pointer}.qlc-dual input::-moz-range-thumb{pointer-events:auto;width:11px;height:11px;border-radius:50%;background:var(--surface);border:2px solid var(--ink);cursor:pointer}" +
      ".qlc-dlg{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:grid;place-items:start center;padding:max(12px,9vh) 12px 12px}.qlc-dlg[hidden]{display:none}" +
      ".qlc-dbox{width:min(620px,100%);max-height:min(84vh,640px);display:grid;grid-template-rows:auto 1fr auto;background:var(--surface);color:var(--ink);border:1px solid var(--line);border-radius:14px;box-shadow:0 24px 70px rgba(0,0,0,.4);overflow:hidden}" +
      ".qlc-dhd{display:flex;justify-content:space-between;align-items:center;padding:14px 16px;border-bottom:1px solid var(--line);font:600 17px/1 var(--f-body)}.qlc-dhd button{border:0;background:none;color:var(--ink);font-size:22px;cursor:pointer;line-height:1}" +
      ".qlc-dmain{display:grid;grid-template-columns:150px 1fr;min-height:0}.qlc-dnav{display:grid;align-content:start;gap:2px;padding:10px 8px;border-right:1px solid var(--line)}" +
      ".qlc-dnav button{text-align:left;font:500 14px/1 var(--f-body);color:var(--ink);background:none;border:0;border-radius:8px;padding:10px;cursor:pointer}.qlc-dnav button.on{background:color-mix(in srgb,var(--gold) 18%,transparent)}" +
      ".qlc-dpane{overflow-y:auto;padding:12px 16px}.qlc-dpane h4{margin:12px 0 6px;font:700 11px/1 var(--f-mono);letter-spacing:1px;text-transform:uppercase;color:var(--muted)}.qlc-dpane h4:first-child{margin-top:2px}" +
      ".qlc-xdd{position:relative}.qlc-xbt{display:inline-flex;align-items:center;justify-content:space-between;gap:10px;min-width:170px;height:32px;padding:0 10px;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}.qlc-xbt:hover{border-color:#2962ff}.qlc-xbt[aria-expanded=true] svg{transform:rotate(180deg)}.qlc-xpop{position:absolute;left:0;top:calc(100% + 4px);z-index:5;min-width:100%;padding:6px 0;border-radius:6px;background:var(--surface);border:1px solid var(--line);box-shadow:0 6px 20px rgba(0,0,0,.18)}.qlc-xpop[hidden]{display:none}.qlc-xpop label{display:flex;align-items:center;gap:8px;padding:7px 12px;white-space:nowrap;cursor:pointer;font-size:13px}.qlc-xpop label:hover{background:rgba(41,98,255,.08)}" +
      ".qlc-row{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:6px 0;font-size:14px}.qlc-row label{display:flex;align-items:center;gap:8px;cursor:pointer}.qlc-row .c2{display:flex;gap:8px;align-items:center}" +
      ".qlc-row select,.qlc-row input[type=number]{font:400 14px var(--f-body);color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:7px;padding:6px 8px;max-width:180px}.qlc-row input[type=number]{width:80px}" +
      ".qlc-row input[type=color]{width:34px;height:28px;border:1px solid var(--line);border-radius:6px;padding:1px;background:var(--bg);cursor:pointer}" +
      ".qlc-dft{display:flex;justify-content:space-between;gap:8px;padding:12px 16px;border-top:1px solid var(--line)}.qlc-dft button{font:500 14px var(--f-body);border-radius:8px;padding:9px 16px;cursor:pointer;border:1px solid var(--line);background:transparent;color:var(--ink)}.qlc-dft .ok{background:var(--gold);border-color:var(--gold);color:var(--gold-ink)}" +
      "@media(max-width:600px){.qlc-dmain{grid-template-columns:1fr}.qlc-dnav{grid-auto-flow:column;overflow-x:auto;border-right:0;border-bottom:1px solid var(--line)}}" +
      ".qlc-lw{position:absolute;z-index:4;top:8px;left:10px;pointer-events:none;max-width:calc(100% - 90px)}.qlc-lw .qlc-legend{position:static;max-width:none}" +
      ".qlc-ileg{display:grid;gap:1px;margin-top:3px;justify-items:start}.qlc-ileg .r{pointer-events:auto;display:flex;align-items:center;gap:6px;font:500 12px/1.3 var(--f-mono);color:var(--muted);background:color-mix(in srgb,var(--surface) 80%,transparent);padding:1px 6px;border-radius:5px}" +
      ".qlc-ileg .r.off{opacity:.45}.qlc-ileg .r i{font-style:normal}.qlc-ileg .r button{border:0;background:none;color:var(--muted);cursor:pointer;padding:0 2px;font-size:13px;line-height:1;opacity:.55}@media (pointer:coarse){.qlc-ileg .r button{position:relative}.qlc-ileg .r button::after{content:'';position:absolute;inset:-9px -5px}.qlc-legc{position:relative}.qlc-legc::after{content:'';position:absolute;inset:-8px}}.qlc-ileg .r:hover button{opacity:1}.qlc-ileg .r button:hover{color:var(--ink)}" +
      ".qlc-ileg .r svg{width:14px;height:14px;display:block}" +
      ".qlc-indm .qlc-ir{display:flex;align-items:center;justify-content:space-between;gap:10px}.qlc-indm .qlc-ir button{border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:6px;cursor:pointer;width:26px;height:26px;padding:0;min-height:0;font-size:14px}" +
      ".qlc-body{position:relative}.qlc-g{position:relative}.qlc-tools .qlc-ga{position:absolute;right:-4px;bottom:-2px;width:13px!important;height:16px!important;font:600 11px/1 var(--f-body);color:var(--muted);opacity:.55;padding:0;border:0!important;background:none!important;transform:rotate(45deg)}.qlc-tools .qlc-ga:hover{opacity:1;color:var(--ink)}" +
      ".qlc-tools button.on2,.qlc-tools .qlc-gb.on2{color:var(--gold-t,var(--gold));border-color:var(--gold)}" +
      ".qlc-fly{position:absolute;z-index:30;min-width:240px;max-height:min(70vh,520px);overflow-y:auto;background:var(--surface);border:1px solid var(--line);border-radius:10px;padding:5px;box-shadow:0 14px 40px rgba(0,0,0,.28);display:grid}.qlc-fly[hidden]{display:none}" +
      ".qlc-fly button{display:flex;align-items:center;gap:10px;text-align:left;font:400 14px/1 var(--f-body);color:var(--ink);background:transparent;border:0;border-radius:6px;padding:8px 10px;cursor:pointer}.qlc-fly button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}" +
      ".qlc-fly button.on{background:color-mix(in srgb,var(--gold) 22%,transparent)}.qlc-fly svg{width:20px;height:20px;flex:none}.qlc-fly span{flex:1}.qlc-fly kbd{font:500 11px var(--f-mono);color:var(--muted)}.qlc-fly p{margin:6px 10px 4px;font:600 10.5px/1 var(--f-mono);letter-spacing:1px;text-transform:uppercase;color:var(--muted)}" +
      ".qlc-txt{position:absolute;z-index:8;width:190px;font:500 14px var(--f-body);padding:4px 8px;border:2px solid var(--gold);border-radius:6px;background:var(--surface);color:var(--ink)}" +
      ".qlc-cm p.h{margin:6px 10px 3px;font:600 10.5px/1 var(--f-mono);letter-spacing:1px;text-transform:uppercase;color:var(--muted)}.qlc-cm .ck{display:inline-block;width:16px;font-style:normal;color:var(--gold-t,var(--gold))}" +
      ".qlc-odlg .qlc-row button{font:500 12px var(--f-body);border:1px solid var(--line);background:transparent;color:var(--ink);border-radius:6px;padding:4px 8px;cursor:pointer}" +
      "#qlc .qlc-top{padding:6px 8px;gap:5px}#qlc .qlc-top button{font-size:12.5px;padding:5px 8px;min-height:28px;border-radius:6px}#qlc .qlc-symb{min-width:104px}#qlc .qlc-symb b{font-size:13px}" +
      "#qlc .qlc-act button,#qlc .qlc-ctb{padding:4px 6px!important}#qlc .qlc-act svg,#qlc .qlc-ctb svg{width:16px;height:16px}#qlc .qlc-tfs,#qlc .qlc-lang,#qlc .qlc-act{gap:3px}" +
      "#qlc .qlc-quote{padding:6px 10px 2px;gap:3px 10px}#qlc .qlc-name{font-size:14px}#qlc .qlc-px{font-size:19px}#qlc .qlc-ch{font-size:12px}#qlc .qlc-st{font-size:10.5px}" +
      "#qlc .qlc-tools{padding:4px 3px;gap:1px}#qlc .qlc-tools button{width:38px;height:38px;border-radius:6px}#qlc .qlc-tools svg{width:26px;height:26px;stroke-width:1.05}#qlc .qlc-tools .qlc-ga{width:11px!important;height:13px!important;right:-3px;font-size:10px}#qlc .qlc-tools .qlc-ga{font-size:0!important;opacity:1!important;transform:none!important;width:15px!important;height:15px!important;right:-3px!important;bottom:-2px!important;color:#000!important;cursor:pointer}#qlc .qlc-tools .qlc-ga::before{content:'';position:absolute;right:2px;bottom:2px;width:0;height:0;border-left:7px solid transparent;border-bottom:7px solid currentColor;transition:transform .12s}#qlc .qlc-tools .qlc-ga:hover::before{transform:scale(1.25);transform-origin:100% 100%}html[data-theme=dark] #qlc .qlc-tools .qlc-ga{color:#fff!important}@media (hover:hover){#qlc .qlc-tools .qlc-ga::before{opacity:0;transition:opacity .12s,transform .12s}#qlc .qlc-tools .qlc-g:hover .qlc-ga::before,#qlc .qlc-tools .qlc-ga:focus-visible::before,#qlc .qlc-tools .qlc-ga[aria-expanded=true]::before{opacity:1}}#qlc .qlc-sep{margin:3px 2px}" +
      "#qlc .qlc-legend,#qlc .qlc-ileg .r{font-size:11px}#qlc .qlc-tip{font-size:12px;padding:6px 10px 8px}" +
      "#qlc .qlc-fly button,#qlc .qlc-cm button{font-size:13px;padding:6px 9px}#qlc .qlc-fly svg{width:17px;height:17px}#qlc .qlc-fly{min-width:220px}#qlc .qlc-cm{min-width:250px;max-height:min(80vh,620px);overflow-y:auto}" +
      "#qlc .qlc-ftb button{min-width:24px;height:24px}#qlc .qlc-ftb .sw{width:17px;min-width:17px;height:17px}" +
      "#qlc.tvmode .qlc-ctw,#qlc.tvmode [data-act=set],#qlc.tvmode [data-act=undo],#qlc.tvmode [data-act=redo]{display:none}";
    document.head.appendChild(st0); }
  var $ = function (s) { return root.querySelector(s); };
  var box = $(".qlc-chart"), ov = $(".qlc-ov"), cx = ov.getContext("2d"), legend = $(".qlc-legend"), note = $(".qlc-note");
  (function () { /* compact top bar on desktop, about TradingView's height (38px); phones keep their bigger touch targets */
    var st = document.createElement("style"); st.textContent = "@media (min-width:761px){#qlc .qlc-top{padding-top:3px!important;padding-bottom:3px!important;min-height:0!important}" +
      "#qlc .qlc-top :is(.qlc-symb,.qlc-tfs button,.qlc-tfb,.qlc-indb,.qlc-ctb,.qlc-act button,.qlc-langb,.qlc-lang button,button[data-act]){min-height:0!important;height:30px!important;padding-top:0!important;padding-bottom:0!important;font-weight:500!important}" +
      "#qlc .qlc-top .qlc-symb{font-weight:700!important}#qlc .qlc-top svg{max-width:20px;max-height:20px}#qlc .qlc-home img{width:26px!important;height:26px!important}#qlc .qlc-home{height:30px!important;display:flex!important;align-items:center}#qlc .qlc-top .qlc-cmpb{height:30px!important;width:30px!important;padding:0!important}#qlc .qlc-top .qlc-pick,#qlc .qlc-top .qlc-ctw{height:30px!important;display:flex;align-items:center}#qlc .qlc-top .qlc-ctw>button{height:30px!important;padding-top:0!important;padding-bottom:0!important}}";
    document.head.appendChild(st); })();
  (function () { /* TradingView style: symbol, price and O/H/L/C on ONE line (the quote row); indicator lines stay on the chart */
    var q = $(".qlc-quote"); if (!q || !legend) return; q.insertBefore(legend, q.querySelector(".qlc-st")); legend.classList.add("qlc-inq");
    var st = document.createElement("style"); st.textContent = "#qlc .qlc-quote{flex-wrap:nowrap!important;overflow-x:auto;overflow-y:hidden;white-space:nowrap;scrollbar-width:none;align-items:baseline}#qlc .qlc-quote::-webkit-scrollbar{display:none}#qlc .qlc-quote>*{flex:none}" +
      "#qlc .qlc-quote .qlc-legend{position:static!important;background:none!important;padding:0!important;max-width:none!important;border-radius:0;font-size:12px!important;white-space:nowrap;pointer-events:auto}#qlc .qlc-quote .qlc-legend b{margin-right:8px;color:var(--muted);font-weight:600}#qlc .qlc-quote .qlc-st{margin-left:auto;padding-left:10px}@media (max-width:600px){#qlc .qlc-quote{flex-wrap:wrap!important;overflow:visible!important;row-gap:1px!important}#qlc .qlc-quote>.qlc-name{max-width:none!important;overflow:visible!important}#qlc .qlc-quote .qlc-st{order:4}#qlc .qlc-quote .qlc-legend{order:5;flex:1 1 100%!important;min-width:0;overflow-x:auto;scrollbar-width:none;font-size:10.5px!important;letter-spacing:-.1px}#qlc .qlc-quote .qlc-legend::-webkit-scrollbar{display:none}#qlc .qlc-quote .qlc-legend b{margin-right:5px}}" +
      "@media (max-width:760px){#qlc .qlc-quote>.qlc-name{flex:0 1 auto;min-width:70px;max-width:42vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}";
    document.head.appendChild(st); })();
  (function () { /* Qazi 18 Dec 2026: colour pass for both themes. The selected timeframe was invisible in dark mode (dark text on the dark bar). Active = gold tint + gold text, like TradingView's blue tint but in our brand gold. */
    var st = document.createElement("style"); st.textContent =
      "#qlc .qlc-top button.on,#qlc .qlc-top button[aria-pressed=true],#qlc .qlc-top .qlc-tfs button.on{background:color-mix(in srgb,var(--gold) 18%,transparent)!important;border-color:color-mix(in srgb,var(--gold) 60%,transparent)!important;color:var(--gold-t,var(--gold))!important;font-weight:700!important}" +
      "#qlc .qlc-top button.on:hover{background:color-mix(in srgb,var(--gold) 28%,transparent)!important}" +
      "#qlc .qlc-tfm div button.on{background:color-mix(in srgb,var(--gold) 18%,transparent)!important;color:var(--gold-t,var(--gold))!important;border-color:var(--gold)!important;font-weight:700!important}" +
      "[data-theme=dark] #qlc .qlc-tools button.on,[data-theme=dark] #qlc .qlc-bbar button.on{color:#7aa2ff!important;background:color-mix(in srgb,#2962ff 22%,transparent)!important}" +
      "#qlc .qlc-ileg .r{background:color-mix(in srgb,var(--qlc-cbg,var(--surface)) 82%,transparent)!important;color:var(--qlc-cmu,var(--muted))!important}" +
      "#qlc .qlc-logo span{color:var(--qlc-cfg,var(--ink))!important;text-shadow:0 0 3px var(--qlc-cbg,var(--surface)),0 0 6px var(--qlc-cbg,var(--surface)),0 0 10px var(--qlc-cbg,var(--surface))!important}";
    document.head.appendChild(st); })();
  (function () { /* our logo in the bottom-left corner (TradingView's logo is off; its credit line is under the chart) */
    var a = document.createElement("a"); a.className = "qlc-logo"; a.href = "https://qaziforextips.com/"; a.target = "_blank"; a.rel = "noopener"; a.title = "Qazi Forex Tips";
    a.innerHTML = '<img src="/logo-128.webp" alt="" width="34" height="34"><span>Qazi Forex Tips</span>'; a.setAttribute("aria-label", "Qazi Forex Tips");
    var st = document.createElement("style"); /* logo + name like TradingView's corner mark: readable on light and dark, never blocks the chart for long */
    st.textContent = "#qlc .qlc-logo{position:absolute;left:10px;bottom:38px;z-index:5;display:flex;align-items:center;gap:7px;text-decoration:none;opacity:.92;line-height:1}#qlc .qlc-logo:hover{opacity:1}" +
      "#qlc .qlc-logo img{width:34px;height:34px;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,.25)}" +
      "#qlc .qlc-logo span{font:700 15px/1 'Saira Condensed','Saira FB','Arial Narrow',sans-serif;letter-spacing:.2px;color:var(--ink);text-shadow:0 0 3px var(--surface),0 0 6px var(--surface),0 0 10px var(--surface);white-space:nowrap}" +
      "@media (max-width:600px){#qlc .qlc-logo{gap:5px}#qlc .qlc-logo img{width:28px;height:28px}#qlc .qlc-logo span{font-size:12.5px}}";
    document.head.appendChild(st); box.appendChild(a);
  })();

  /* ---------- theme ---------- */
  function dark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
  var TH_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/></svg>', TH_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>';
  function themeIcon() { var b = document.querySelector("#qlc .qlc-thb"); if (b) { b.innerHTML = dark() ? TH_SUN : TH_MOON; b.title = dark() ? "Light theme" : "Dark theme"; b.setAttribute("aria-label", b.title); } }
  function themeToggle() { var nt = dark() ? "light" : "dark"; document.documentElement.setAttribute("data-theme", nt); try { localStorage.setItem("qft-theme", nt); } catch (e) {} themeIcon(); if (window.qftTrack) window.qftTrack("chart_theme", { theme: nt }); }
  function pal() {
    return dark()
      ? { bg: "#0d1220", text: "#9aa4ba", grid: "rgba(154,164,186,.08)", border: "#26304a", up: "#26a69a", down: "#ef5350", gold: "#e7b94f", ink: "#eef1f7", sel: "#e7b94f" }
      : { bg: "#ffffff", text: "#5e5457", grid: "rgba(26,18,20,.06)", border: "#eadfd3", up: "#089981", down: "#f23645", gold: "#b8860b", ink: "#1a1214", sel: "#8e1b2e" };
  }
  var P = pal();

  /* ---------- chart ---------- */
  var tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  function TZ() { return SET.tz === "local" ? tz : SET.tz; }
  function fmtT(ts, o) { return new Date(ts * 1000).toLocaleString("en-GB", Object.assign({ timeZone: tf[1] >= 86400 ? "UTC" : TZ(), hourCycle: SET.h12 === "1" ? "h12" : "h23" }, o)); } /* daily+ candles are UTC dates */
  var chart = LC.createChart(box, {
    autoSize: true,
    layout: { background: { type: "solid", color: P.bg }, textColor: P.text, fontFamily: "'Source Sans 3',Arial,sans-serif", attributionLogo: false, panes: { separatorColor: P.border } },
    grid: { vertLines: { color: P.grid }, horzLines: { color: P.grid } },
    rightPriceScale: { borderColor: P.border, scaleMargins: { top: 0.08, bottom: 0.08 } },
    timeScale: { borderColor: P.border, timeVisible: true, secondsVisible: false, rightOffset: 12, barSpacing: BS0(),
      tickMarkFormatter: function (ts, type) { return type < 2 ? fmtT(ts, type === 0 ? { year: "numeric" } : { month: "short" }) : type === 2 ? fmtT(ts, { day: "numeric", month: "short" }) : fmtT(ts, { hour: "2-digit", minute: "2-digit" }); } },
    localization: { timeFormatter: function (ts) {
      if (tf[4] >= 12) return new Date(ts * 1000).getUTCFullYear() + "";
      if (tf[4]) return new Date(ts * 1000).toLocaleString("en-GB", { timeZone: "UTC", month: "short", year: "numeric" });
      if (tf[1] >= 86400) return new Date(ts * 1000).toLocaleString("en-GB", { timeZone: "UTC", weekday: "short", day: "2-digit", month: "short", year: "2-digit" });
      if (tf[1] < 60) return fmtT(ts, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
      return fmtT(ts, { day: "2-digit", month: "short", year: "2-digit", hour: "2-digit", minute: "2-digit" }); } },
    crosshair: { mode: LC.CrosshairMode.Normal }
  });
  /* ---------- future time axis (like TradingView) ----------
     Empty "whitespace" points after the last candle, kept on their own empty series, so the crosshair
     date/time label, the vertical crosshair line and the axis dates also work in the empty space on the
     right. The candle series itself is untouched, so live updates, auto-scroll and indicators work as before.
     Hours when the market had no candles (forex weekend, daily breaks) are skipped, learned from the chart's
     own recent candles; with too little history, forex/metals/indices skip Fri 17:00 to Sun 17:00 New York. */
  var futS = chart.addSeries(LC.LineSeries, { color: "rgba(0,0,0,0)", lineVisible: false, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, pointMarkersVisible: false, priceScaleId: "qlc-fut" }, 0), fut = [], futK = "";
  var nyF = null; try { nyF = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "numeric", hourCycle: "h23" }); } catch (e) {}
  function nyClosed(t) { /* forex week: closed from Friday 17:00 to Sunday 17:00 New York time */
    var d, h; if (nyF) { var p = nyF.formatToParts(new Date(t * 1000)), o = {}; p.forEach(function (x) { o[x.type] = x.value; }); d = o.weekday; h = +o.hour % 24; }
    else { var u = new Date((t - 5 * 3600) * 1000); d = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][u.getUTCDay()]; h = u.getUTCHours(); }
    return d === "Sat" || (d === "Fri" && h >= 17) || (d === "Sun" && h < 17); }
  function futOpen() { /* -> function(barTime) telling if the market normally has a candle then */
    var n = raw.length, s = tf[1], last = raw[n - 1].time, W = 604800, i;
    if (tf[4] || s >= W || s % 86400 === 0 && s > 86400) return function () { return true; };
    if (s === 86400) { var days = {}, c = 0; for (i = n - 1; i >= 0 && c < 60; i--, c++) days[new Date(raw[i].time * 1000).getUTCDay()] = 1;
      if (c < 15) { if (!sym.der) return function () { return true; }; days = { 1: 1, 2: 1, 3: 1, 4: 1, 5: 1 }; }
      return function (t) { return !!days[new Date(t * 1000).getUTCDay()]; }; }
    if (W % s === 0 && last - raw[0].time >= 14 * 86400) { /* learn the open hours of the week from the last 4 weeks */
      var seen = {}; for (i = n - 1; i >= 0 && raw[i].time > last - 28 * 86400; i--) seen[((raw[i].time % W) + W) % W] = 1;
      return function (t) { return !!seen[((t % W) + W) % W]; }; }
    var wkEnd = false; for (i = n - 1; i >= 0 && i > n - 3000; i--) { var g = new Date(raw[i].time * 1000).getUTCDay(); if (g === 6) { wkEnd = true; break; } }
    if (wkEnd || (!sym.der && !sym.calc)) return function () { return true; };
    return function (t) { return !nyClosed(t) || !nyClosed(t + s - 1); }; }
  function futNext(t) { if (tf[4]) { var d = new Date(t * 1000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + tf[4], 1) / 1000; } return t + tf[1]; }
  function futMake() {
    var n = raw.length; fut = []; if (!n || sym.tv) { futK = ""; try { futS.setData([]); } catch (e) {} return; }
    var last = raw[n - 1].time, N = tf[4] ? Math.max(24, Math.ceil(120 / tf[4])) : tf[1] >= 86400 ? 400 : 1200, ok = futOpen(), t = last, guard = 0;
    while (fut.length < N && guard++ < N * 8) { t = futNext(t); if (ok(t)) fut.push(t); }
    futK = sym.id + "|" + tf[0] + "|" + last;
    try { futS.setData(fut.map(function (x) { return { time: x }; })); } catch (e) { fut = []; }
  }
  function futChk() { var n = raw.length; if (n && futK !== sym.id + "|" + tf[0] + "|" + raw[n - 1].time) futMake(); }
  function fitC() { /* fitContent() without the empty future part */
    var ts = chart.timeScale(), n = raw.length; if (!n) return ts.fitContent();
    var ro = ts.options().rightOffset || 0; ts.setVisibleLogicalRange({ from: -0.5, to: n - 0.5 + ro }); }
  var cs = null, hlL = [], hlKey = "";
  function upc() { return SET.upC || P.up; }
  function dnc() { return SET.dnC || P.down; }
  function SID() { return SET.scalePos === "left" ? "left" : "right"; }
  function XO() { try { return SET.scalePos === "left" ? chart.priceScale("left").width() : 0; } catch (e) { return 0; } }
  function DP() { return SET.prec === "auto" ? sym.dp : +SET.prec; }
  /* Volume candles (width follows volume) and HLC area (high / low / close lines with fills), drawn as LightweightCharts custom series like TradingView */
  function qcView(kind) { var D = null, O = {};
    function drawV(ctx, pc, hr, vr) { var b = D.bars, r = D.visibleRange; if (!r) return; var i0 = Math.max(0, r.from - 1), i1 = Math.min(b.length - 1, r.to + 1), mx = 0, i;
      for (i = i0; i <= i1; i++) mx = Math.max(mx, +b[i].originalData.vol || 0);
      var bs = D.barSpacing * hr, N = "rgba(0,0,0,0)";
      for (i = i0; i <= i1; i++) { var o = b[i].originalData; if (o.close === undefined) continue; var up = o.close >= o.open, x = Math.round(b[i].x * hr), rel = mx > 0 && o.vol > 0 ? o.vol / mx : 1, w = Math.max(Math.round(hr), Math.round(bs * 0.94 * Math.max(0.08, rel)));
        var yo = pc(o.open), yc = pc(o.close), yh = pc(o.high), yl = pc(o.low); if (yo == null || yc == null) continue;
        yo *= vr; yc *= vr; yh *= vr; yl *= vr; var top = Math.round(Math.min(yo, yc)), bot = Math.round(Math.max(yo, yc)); if (bot - top < Math.round(vr)) bot = top + Math.round(vr);
        var fc = o.color || (O.body ? (up ? O.up : O.dn) : N), bc = o.borderColor || (up ? O.bUp : O.bDn), wc = o.wickColor || (up ? O.wUp : O.wDn), lw = Math.max(1, Math.round(hr)), xl = x - Math.floor(w / 2);
        if (O.wick && yh != null && yl != null) { ctx.fillStyle = wc; ctx.fillRect(x - Math.floor(lw / 2), Math.round(yh), lw, top - Math.round(yh)); ctx.fillRect(x - Math.floor(lw / 2), bot, lw, Math.round(yl) - bot); }
        if (fc !== N) { ctx.fillStyle = fc; ctx.fillRect(xl, top, w, bot - top); }
        if (O.border && w > 2 * lw) { ctx.strokeStyle = bc; ctx.lineWidth = lw; ctx.strokeRect(xl + lw / 2, top + lw / 2, w - lw, Math.max(0, bot - top - lw)); } } }
    function drawH(ctx, pc, hr, vr) { var b = D.bars, r = D.visibleRange; if (!r) return; var P = [], i;
      for (i = Math.max(0, r.from - 1); i <= Math.min(b.length - 1, r.to + 1); i++) { var o = b[i].originalData; if (o.close === undefined) continue; var h = pc(o.high), l = pc(o.low), c = pc(o.close); if (h == null || l == null || c == null) continue; P.push([b[i].x * hr, h * vr, l * vr, c * vr]); }
      if (P.length < 2) return; var k = function (j) { ctx.beginPath(); P.forEach(function (p, n) { ctx[n ? "lineTo" : "moveTo"](p[0], p[j]); }); };
      var band = function (a, z, col) { ctx.beginPath(); P.forEach(function (p, n) { ctx[n ? "lineTo" : "moveTo"](p[0], p[a]); }); for (var n = P.length - 1; n >= 0; n--) ctx.lineTo(P[n][0], P[n][z]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
      band(1, 3, hexA(O.up, 0.2)); band(3, 2, hexA(O.dn, 0.2)); ctx.lineJoin = "round";
      ctx.lineWidth = Math.max(1, hr); k(1); ctx.strokeStyle = O.up; ctx.stroke(); k(2); ctx.strokeStyle = O.dn; ctx.stroke();
      ctx.lineWidth = 2 * hr; k(3); ctx.strokeStyle = O.cl; ctx.stroke(); }
    return { renderer: function () { return { draw: function (t, pc) { if (!D) return; t.useBitmapCoordinateSpace(function (sc) { var ctx = sc.context; ctx.save(); try { (kind === "hlcarea" ? drawH : drawV)(ctx, pc, sc.horizontalPixelRatio, sc.verticalPixelRatio); } catch (e) {} ctx.restore(); }); } }; },
      update: function (d, o) { D = d; O = o; }, priceValueBuilder: function (d) { return d.close === undefined ? [NaN] : [d.low, d.high, d.close]; },
      isWhitespace: function (d) { return d.close === undefined; }, defaultOptions: function () { return { up: "#089981", dn: "#f23645", cl: "#787b86", body: true, border: true, wick: true, bUp: "#089981", bDn: "#f23645", wUp: "#089981", wDn: "#f23645" }; }, destroy: function () {} }; }
  function pfmt() { var d = DP(); return { type: "price", precision: d, minMove: Math.pow(10, -d) }; }
  function mkMain() { /* (re)build the main price series for the chosen chart type */
    if (cs) { try { chart.removeSeries(cs); } catch (e) {} pdL = []; hlL = []; hlKey = ""; }
    var T = SET.ctype, up = upc(), dn = dnc(), N = "rgba(0,0,0,0)", base = { priceLineVisible: !!SET.pLine, lastValueVisible: !!SET.lastLbl, priceFormat: pfmt(), priceScaleId: SID() }, lc = SET.upC || "#2962ff";
    if (T === "bars") cs = chart.addSeries(LC.BarSeries, Object.assign({ upColor: up, downColor: dn, thinBars: false, openVisible: true }, base), 0);
    else if (T === "line") cs = chart.addSeries(LC.LineSeries, Object.assign({ color: lc, lineWidth: 2 }, base), 0);
    else if (T === "linem") cs = chart.addSeries(LC.LineSeries, Object.assign({ color: lc, lineWidth: 2, pointMarkersVisible: true, pointMarkersRadius: 2.5 }, base), 0);
    else if (T === "step") cs = chart.addSeries(LC.LineSeries, Object.assign({ color: lc, lineWidth: 2, lineType: 1 }, base), 0);
    else if (T === "columns") { cs = chart.addSeries(LC.HistogramSeries, Object.assign({ color: up, base: 0 }, base), 0); colBase(); }
    else if (T === "hilo") cs = chart.addSeries(LC.CandlestickSeries, Object.assign({ upColor: lc, downColor: lc, borderVisible: true, borderUpColor: lc, borderDownColor: lc, wickVisible: false }, base), 0);
    else if (T === "area") cs = chart.addSeries(LC.AreaSeries, Object.assign({ lineColor: lc, topColor: hexA(lc, .28), bottomColor: hexA(lc, .02), lineWidth: 2 }, base), 0);
    else if (T === "vcandles" && chart.addCustomSeries) cs = chart.addCustomSeries(qcView("vcandles"), Object.assign({ color: up, up: up, dn: dn, body: !!SET.body, border: !!SET.border, wick: !!SET.wick, bUp: SET.bUp || up, bDn: SET.bDn || dn, wUp: SET.wUp || up, wDn: SET.wDn || dn }, base), 0);
    else if (T === "hlcarea" && chart.addCustomSeries) cs = chart.addCustomSeries(qcView("hlcarea"), Object.assign({ color: SET.upC ? lc : "#787b86", up: up, dn: dn, cl: SET.upC ? lc : (dark() ? "#b2b5be" : "#787b86") }, base), 0);
    else if (T === "baseline") cs = chart.addSeries(LC.BaselineSeries, Object.assign({ baseValue: { type: "price", price: 0 }, topLineColor: up, topFillColor1: hexA(up, .28), topFillColor2: hexA(up, .04), bottomLineColor: dn, bottomFillColor1: hexA(dn, .04), bottomFillColor2: hexA(dn, .28), lineWidth: 2 }, base), 0);
    else cs = chart.addSeries(LC.CandlestickSeries, Object.assign({ upColor: T === "hollow" || !SET.body ? N : up, downColor: SET.body ? dn : N, borderVisible: !!SET.border || T === "hollow" || !SET.body,
      borderUpColor: SET.bUp || up, borderDownColor: SET.bDn || dn, wickVisible: !!SET.wick, wickUpColor: SET.wUp || up, wickDownColor: SET.wDn || dn }, base), 0);
    try { cs.setSeriesOrder(0); } catch (e) {}
  }
  var haArr = [];
  function colBase() { /* Columns: start the columns just under the lowest visible close, like TradingView, instead of at zero */
    if (SET.ctype !== "columns" || !cs || !raw.length) return; var vr = chart.timeScale().getVisibleLogicalRange(), i0 = Math.max(0, Math.floor(vr ? vr.from : raw.length - 150)), i1 = Math.min(raw.length - 1, Math.ceil(vr ? vr.to : raw.length - 1)), lo = Infinity, hi = -Infinity;
    for (var i = i0; i <= i1; i++) { lo = Math.min(lo, raw[i].close); hi = Math.max(hi, raw[i].close); } if (!isFinite(lo)) return; try { cs.applyOptions({ base: lo + off - (hi - lo) * 0.08 }); } catch (e) {} }
  setTimeout(function () { try { chart.timeScale().subscribeVisibleLogicalRangeChange(function () { if (SET.ctype === "columns") colBase(); }); } catch (e) {} }, 0);
  function wkOff(t) { if (!sym.gold || sym.der || tf[1] >= 604800) return false; var d = new Date(nyT(t + Math.min(tf[1], 3600) - 1) * 1000), wd = d.getUTCDay(), h = d.getUTCHours(); return wd === 6 || (wd === 0 && h < 18) || (wd === 5 && h >= 17); }
  var WKU = "#b39ddb", WKD = "#7e57c2";
  function mainPt(i) { var p0 = mainPt0(i), b0 = raw[i]; if (p0 && p0.open !== undefined && wkOff(b0.time)) { var wu = b0.close >= b0.open, wc = wu ? WKU : WKD; p0.color = SET.ctype === "hollow" && wu ? "rgba(0,0,0,0)" : wc; p0.borderColor = wc; p0.wickColor = wc; } return p0; }
  function mainPt0(i) {
    var b = raw[i], T = SET.ctype;
    if (T === "line" || T === "area" || T === "baseline" || T === "linem" || T === "step") return { time: b.time, value: b.close + off };
    if (T === "columns") return { time: b.time, value: b.close + off, color: hexA(i > 0 && b.close < raw[i - 1].close ? dnc() : upc(), 0.75) };
    if (T === "hlcarea") return { time: b.time, high: b.high + off, low: b.low + off, close: b.close + off };
    if (T === "hilo") return { time: b.time, open: b.high + off, high: b.high + off, low: b.low + off, close: b.low + off };
    if (T === "ha") { var c = (b.open + b.high + b.low + b.close) / 4 + off, pr = haArr[i - 1], o = pr ? (pr[0] + pr[3]) / 2 : (b.open + b.close) / 2 + off, r = [o, Math.max(b.high + off, o, c), Math.min(b.low + off, o, c), c]; haArr[i] = r; return { time: b.time, open: r[0], high: r[1], low: r[2], close: r[3] }; }
    var d = disp(b); if (T === "vcandles") d.vol = b.vol || 0;
    if (SET.prevClr && i > 0 && T !== "hollow") { var u = b.close >= raw[i - 1].close, col = u ? upc() : dnc();
      if (T === "bars") d.color = col; else { d.color = SET.body ? col : "rgba(0,0,0,0)"; d.borderColor = u ? (SET.bUp || col) : (SET.bDn || col); d.wickColor = u ? (SET.wUp || col) : (SET.wDn || col); } }
    return d;
  }
  function mainData() { haArr = []; return raw.map(function (b, i) { return mainPt(i); }); }
  mkMain();
  var vs = chart.addSeries(LC.HistogramSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false });
  var vmS = chart.addSeries(LC.LineSeries, { priceScaleId: "vol", priceFormat: { type: "volume" }, lastValueVisible: false, priceLineVisible: false, lineWidth: 1.5, crosshairMarkerVisible: false, color: "#2962ff" });
  function volMA() { var L = +IS.vol.ma || 0; if (!ind.vol || L < 1) return []; var out = [], sm = 0; raw.forEach(function (b, i) { sm += b.vol || 0; if (i >= L) sm -= raw[i - L].vol || 0; out.push(i >= L - 1 ? { time: b.time, value: sm / L } : { time: b.time }); }); return out; }
  chart.priceScale("vol").applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
  var EMA = { ema20: [20, "#2962ff"], ema50: [50, "#f59e0b"], ema200: [200, "#9c27b0"] }, es = {};
  Object.keys(EMA).forEach(function (k) { es[k] = chart.addSeries(LC.LineSeries, { color: IS[k].color, lineWidth: IS[k].w, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }); });
  var bbS = { u: chart.addSeries(LC.LineSeries, { color: "rgba(33,150,243,.85)", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }),
              m: chart.addSeries(LC.LineSeries, { color: "rgba(255,152,0,.8)", lineWidth: 1, lineStyle: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }),
              l: chart.addSeries(LC.LineSeries, { color: "rgba(33,150,243,.85)", lineWidth: 1, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false }) };
  var vwS = chart.addSeries(LC.LineSeries, { color: "#e91e63", lineWidth: 2, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
  var pdL = [], pdhl = null;
  var rs = null, rsiArr = [], mc = null;
  var wm = LC.createTextWatermark ? LC.createTextWatermark(chart.panes()[0], { horzAlign: "center", vertAlign: "center", lines: [] }) : null;

  function applyTheme() {
    thSwitch(thNow()); P = pal();
    chart.applyOptions({ layout: { background: { type: "solid", color: P.bg }, textColor: P.text, panes: { separatorColor: P.border } }, grid: { vertLines: { color: P.grid }, horzLines: { color: P.grid } }, rightPriceScale: { borderColor: P.border }, timeScale: { borderColor: P.border } });
    applySettings(); setWatermark(); fullData(); if (sym.tv) tvEmbed();
  }
  function scO() { return { borderColor: SET.scLC || P.border, mode: typeof CMP !== "undefined" && CMP && CMP.length && !sym.tv ? 2 : +SET.mode, invertScale: !!SET.inv, scaleMargins: { top: (+SET.mTop || 0) / 100, bottom: (+SET.mBot || 0) / 100 } }; }
  function applyInd(noData) { /* push indicator colours, widths, visibility and price-scale side to the series */
    if (!es.ema20) return;
    Object.keys(EMA).forEach(function (k) { es[k].applyOptions({ color: IS[k].color, lineWidth: +IS[k].w, visible: !IS[k].hid, priceScaleId: SID(), crosshairMarkerVisible: IS[k].mk !== false }); });
    ["u", "m", "l"].forEach(function (q) { bbS[q].applyOptions({ crosshairMarkerVisible: IS.bb.mk === true }); }); vwS.applyOptions({ crosshairMarkerVisible: IS.vwap.mk === true });
    vmS.applyOptions({ color: IS.vol.mac || "#2962ff", visible: !IS.vol.hid && +IS.vol.ma > 0 }); vs.applyOptions({ lastValueVisible: !!IS.vol.lbl });
    bbS.u.applyOptions({ color: IS.bb.up, lineWidth: +IS.bb.w, visible: !IS.bb.hid, priceScaleId: SID() }); bbS.m.applyOptions({ color: IS.bb.mid, lineWidth: +IS.bb.w, visible: !IS.bb.hid, priceScaleId: SID() }); bbS.l.applyOptions({ color: IS.bb.lo, lineWidth: +IS.bb.w, visible: !IS.bb.hid, priceScaleId: SID() });
    vwS.applyOptions({ color: IS.vwap.color, lineWidth: +IS.vwap.w, visible: !IS.vwap.hid, priceScaleId: SID() }); vs.applyOptions({ visible: !IS.vol.hid });
    paneKey = ""; ilegKey = ""; inames();
    if (!noData) fullData();
  }
  function applySettings() {
    var gc = hexA(SET.gridC || (dark() ? "#9aa4ba" : "#1a1214"), Math.max(0, Math.min(100, +SET.gridA)) / 100), xc = SET.xhC || (dark() ? "#758696" : "#9598a1");
    chart.applyOptions({ layout: { background: SET.bgT === "grad" ? { type: "gradient", topColor: SET.bg || P.bg, bottomColor: SET.bg2 || (dark() ? "#1b2440" : "#eef1f8") } : { type: "solid", color: SET.bg || P.bg }, textColor: SET.txtC || P.text, fontSize: +SET.fs || 12 },
      grid: { vertLines: { visible: !!SET.gridV, color: gc }, horzLines: { visible: !!SET.gridH, color: gc } },
      crosshair: { mode: +SET.xhMode, vertLine: { color: xc, style: +SET.xhSt }, horzLine: { color: xc, style: +SET.xhSt } },
      rightPriceScale: Object.assign({ visible: SID() === "right" }, scO()), leftPriceScale: Object.assign({ visible: SID() === "left" }, scO()),
      timeScale: { rightOffset: +SET.rOff, borderColor: SET.scLC || P.border } }); navVis();
    var cbg = SET.bg || P.bg, clt = bgLight(cbg); root.style.setProperty("--qlc-cbg", clt === null ? "" : cbg); root.style.setProperty("--qlc-cfg", clt === null ? "" : clt ? "#1a1214" : "#eef1f7"); root.style.setProperty("--qlc-cmu", clt === null ? "" : clt ? "#5e5457" : "#a7b0c4");
    mkMain(); applyInd(true); setWatermark();
  }
  new MutationObserver(function () { applyTheme(); themeIcon(); }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); themeIcon();
  function setWatermark() {
    if (wm) wm.applyOptions({ lines: !SET.wmark ? [] : [{ text: symLbl(sym.id) + " · " + tf[2], color: dark() ? "rgba(231,185,79,.07)" : "rgba(122,20,38,.06)", fontSize: 54, fontStyle: "bold" }, { text: "qaziforextips.com", color: dark() ? "rgba(238,241,247,.06)" : "rgba(26,18,20,.05)", fontSize: 18 }] });
  }

  /* ---------- maths ---------- */
  function disp(b) { return { time: b.time, open: b.open + off, high: b.high + off, low: b.low + off, close: b.close + off }; }
  function volBar(b, i) { var a = Math.max(5, Math.min(100, +IS.vol.op || 30)) / 100, j = i === undefined ? raw.indexOf(b) : i, up = IS.vol.prev && j > 0 ? b.close >= raw[j - 1].close : b.close >= b.open; return { time: b.time, value: b.vol, color: hexA(up ? IS.vol.up : IS.vol.dn, a) }; }
  var emaArr = {};
  function emaAll(k) { var n = eLen(k), a = 2 / (n + 1), out = [], e = null; raw.forEach(function (b, i) { var c = b.close + off; e = e === null ? c : (c - e) * a + e; out.push(e); }); emaArr[k] = out; return out; }
  function emaLast(k) { var n = eLen(k), a = 2 / (n + 1), arr = emaArr[k], i = raw.length - 1; if (!arr) return; var prev = i > 0 ? arr[i - 1] : null, c = raw[i].close + off; arr[i] = prev === null ? c : (c - prev) * a + prev; return arr[i]; }
  var rsiState = [];
  function rsiAll() {
    var n = eLen("rsi"), g = 0, l = 0; rsiArr = []; rsiState = [];
    for (var i = 0; i < raw.length; i++) {
      if (i === 0) { rsiState.push([0, 0]); rsiArr.push(null); continue; }
      var d = raw[i].close - raw[i - 1].close, up = Math.max(d, 0), dn = Math.max(-d, 0);
      if (i <= n) { g += up; l += dn; if (i === n) { g /= n; l /= n; } rsiState.push([g, l]); rsiArr.push(i === n ? 100 - 100 / (1 + (l === 0 ? 100 : g / l)) : null); continue; }
      var pg = rsiState[i - 1][0], pl = rsiState[i - 1][1]; g = (pg * (n - 1) + up) / n; l = (pl * (n - 1) + dn) / n;
      rsiState.push([g, l]); rsiArr.push(100 - 100 / (1 + (l === 0 ? 100 : g / l)));
    }
  }
  function rsiLast() {
    var n = eLen("rsi"), i = raw.length - 1; if (i <= n || !rsiState[i - 1]) return null;
    var d = raw[i].close - raw[i - 1].close, pg = rsiState[i - 1][0], pl = rsiState[i - 1][1];
    var g = (pg * (n - 1) + Math.max(d, 0)) / n, l = (pl * (n - 1) + Math.max(-d, 0)) / n;
    rsiState[i] = [g, l]; return (rsiArr[i] = 100 - 100 / (1 + (l === 0 ? 100 : g / l)));
  }

  function bbAt(i) { var n = eLen("bb"), K = +IS.bb.mult || 2; if (i < n - 1) return null; var sm = 0, sq = 0; for (var j = i - n + 1; j <= i; j++) { var c = raw[j].close + off; sm += c; sq += c * c; } var m = sm / n, sd = Math.sqrt(Math.max(0, sq / n - m * m)); return [m + K * sd, m, m - K * sd]; }
  function dayOf(t) { return Math.floor(t / 86400); }
  var vwCum = [], vwArr = [], mdArr = [];
  function vwapAll() { var out = [], pv = 0, v = 0, d = null; vwCum = []; raw.forEach(function (b, i) { var dd = dayOf(b.time); if (dd !== d) { d = dd; pv = 0; v = 0; } vwCum.push([pv, v, dd]); var tp = (b.high + b.low + b.close) / 3 + off; pv += tp * (b.vol || 0); v += (b.vol || 0); out.push(v ? pv / v : tp); }); return out; }
  function vwapLast() { var i = raw.length - 1, b = raw[i], c = vwCum[i]; if (!c) return null; var tp = (b.high + b.low + b.close) / 3 + off, pv = c[0] + tp * (b.vol || 0), v = c[1] + (b.vol || 0); return v ? pv / v : tp; }
  var mcSt = [];
  function macdAll() { var M = IS.macd, a12 = 2 / (+M.fast + 1), a26 = 2 / (+M.slow + 1), a9 = 2 / (+M.sig + 1), e12 = null, e26 = null, sg = null, out = []; mcSt = [];
    raw.forEach(function (b, i) { var c = b.close + off; e12 = e12 === null ? c : (c - e12) * a12 + e12; e26 = e26 === null ? c : (c - e26) * a26 + e26; var m = e12 - e26; sg = sg === null ? m : (m - sg) * a9 + sg; mcSt.push([e12, e26, sg]); out.push([m, sg, m - sg]); }); return out; }
  function macdLast() { var i = raw.length - 1, pr = mcSt[i - 1]; if (!pr) return null; var c = raw[i].close + off, M = IS.macd, e12 = (c - pr[0]) * 2 / (+M.fast + 1) + pr[0], e26 = (c - pr[1]) * 2 / (+M.slow + 1) + pr[1], m = e12 - e26, sg = (m - pr[2]) * 2 / (+M.sig + 1) + pr[2]; mcSt[i] = [e12, e26, sg]; return [m, sg, m - sg]; }
  function histC(h, prev) { var M = IS.macd; return h >= 0 ? (prev !== null && h < prev ? hexA(M.hup, .45) : M.hup) : (prev !== null && h > prev ? hexA(M.hdn, .45) : M.hdn); }
  var paneKey = "";
  function setPanes() {
    var k = (ind.rsi ? "r" : "") + (ind.macd ? "m" : "") + JSON.stringify([IS.rsi, IS.macd, SID()]) + stPaneKey(); if (k === paneKey) return; paneKey = k;
    stDropSeries(true);
    if (rs) { chart.removeSeries(rs); rs = null; }
    if (mc) { chart.removeSeries(mc.h); chart.removeSeries(mc.m); chart.removeSeries(mc.s); mc = null; }
    try { while (chart.panes().length > 1) chart.removePane(chart.panes().length - 1); } catch (e) {}
    var pi = 1;
    if (ind.rsi) {
      rs = chart.addSeries(LC.LineSeries, { color: IS.rsi.color, lineWidth: IS.rsi.w, visible: !IS.rsi.hid, priceScaleId: SID(), priceLineVisible: false, lastValueVisible: true, priceFormat: { type: "price", precision: 1, minMove: 0.1 } }, pi);
      rs.createPriceLine({ price: +IS.rsi.ob, color: P.down, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      rs.createPriceLine({ price: +IS.rsi.os, color: P.up, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      pi++;
    }
    if (ind.macd) {
      var pf = { type: "price", precision: Math.max(2, sym.dp), minMove: Math.pow(10, -Math.max(2, sym.dp)) };
      var mv0 = { visible: !IS.macd.hid, priceScaleId: SID(), priceLineVisible: false, lastValueVisible: false, priceFormat: pf };
      mc = { h: chart.addSeries(LC.HistogramSeries, mv0, pi),
             m: chart.addSeries(LC.LineSeries, Object.assign({ color: IS.macd.mcol, lineWidth: 1.5, crosshairMarkerVisible: false }, mv0), pi),
             s: chart.addSeries(LC.LineSeries, Object.assign({ color: IS.macd.scol, lineWidth: 1.5, crosshairMarkerVisible: false }, mv0), pi) };
      pi++;
    }
    pi = stMakePanes(pi);
    function hts() { var ps = chart.panes(), n = ps.length - 1; if (!n) return; try { ps[0].setStretchFactor(Math.max(1.5, (1 - 0.2 * n) / 0.2)); for (var i = 1; i < ps.length; i++) ps[i].setStretchFactor(1); } catch (e) { var h = Math.max(90, Math.round(box.clientHeight * 0.18)); for (var j = 1; j < ps.length; j++) ps[j].setHeight(h); } }
    hts(); setTimeout(hts, 50); setTimeout(hts, 400);
  }
  function setPdhl() {
    pdL.forEach(function (l) { try { cs.removePriceLine(l); } catch (e) {} }); pdL = [];
    if (!pdhl || tf[1] >= 86400) return;
    if (ind.pdhl && !IS.pdhl.hid) { pdL.push(cs.createPriceLine({ price: pdhl[0] + off, color: IS.pdhl.hi, lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: "PDH" }));
      pdL.push(cs.createPriceLine({ price: pdhl[1] + off, color: IS.pdhl.lo, lineStyle: 2, lineWidth: 1, axisLabelVisible: true, title: "PDL" })); }
    if (SET.pdc && pdhl[2]) pdL.push(cs.createPriceLine({ price: pdhl[2] + off, color: P.text, lineStyle: 1, lineWidth: 1, axisLabelVisible: true, title: "Prev close" }));
  }
  function loadPdhl(my) {
    pdhl = null; if (sym.tv) return; if (ctAct()) { ctDay(my); return; } if (sym.der || sym.calc) { derPdhl(); return; }
    rest("/api/v3/klines?symbol=" + sym.bin + "&interval=1d&limit=2").then(function (r) { if (my !== gen || !r || r.length < 2) return; pdhl = [+r[0][2], +r[0][3], +r[0][4]]; setPdhl(); }).catch(function () {});
  }
  function setRsiPane() {
    if (ind.rsi && !rs) {
      rs = chart.addSeries(LC.LineSeries, { color: "#7e57c2", lineWidth: 1.5, priceLineVisible: false, lastValueVisible: true, priceFormat: { type: "price", precision: 1, minMove: 0.1 } }, 1);
      rs.createPriceLine({ price: 70, color: P.down, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      rs.createPriceLine({ price: 30, color: P.up, lineStyle: 2, lineWidth: 1, axisLabelVisible: false });
      var p = chart.panes(); if (p[1]) p[1].setHeight(110);
    } else if (!ind.rsi && rs) { chart.removeSeries(rs); rs = null; try { if (chart.panes().length > 1) chart.removePane(1); } catch (e) {} }
  }
  /* keep the view on the same CANDLES (by time) when data is reloaded or new candles arrive while the tab was hidden,
     like TradingView: at the live edge it stays live; scrolled back, it stays exactly where it was, so drawings don't move */
  var shownRaw = null, shownKey = "";
  function oldT(arr, lg) { var n = arr.length; if (!n) return null; if (lg <= 0) return arr[0].time + lg * tf[1]; if (lg >= n - 1) return arr[n - 1].time + (lg - n + 1) * tf[1]; var i = Math.floor(lg); return arr[i].time + (lg - i) * (arr[i + 1].time - arr[i].time); }
  function rawClean() { /* safety net: candles must be in time order with no repeats, or every line on the chart jumps back in time */
    for (var i = 1; i < raw.length; i++) if (!(raw[i].time > raw[i - 1].time)) break; if (i >= raw.length) return;
    var m = {}; raw.forEach(function (b) { m[b.time] = b; }); raw = Object.keys(m).map(Number).sort(function (a, b) { return a - b; }).map(function (t) { return m[t]; }); }
  function fullData() {
    if (!raw.length) return; rawClean();
    var ts0 = chart.timeScale(), vk = sym.id + "|" + tf[0], lr0 = null, sp0 = 0, tFrom = null;
    if (shownRaw && shownRaw.length && shownKey === vk) { try { lr0 = ts0.getVisibleLogicalRange(); sp0 = ts0.scrollPosition(); if (lr0) tFrom = oldT(shownRaw, lr0.from); } catch (e) { lr0 = null; } }
    cs.applyOptions({ priceFormat: pfmt() });
    if (SET.ctype === "baseline") { var bs = raw.slice(-200), av = bs.reduce(function (a, b) { return a + b.close; }, 0) / bs.length + off; cs.applyOptions({ baseValue: { type: "price", price: av } }); }
    cs.setData(mainData()); hlKey = "";
    if (lr0 && tFrom !== null) { try { if (sp0 > -1.5) ts0.scrollToPosition(sp0, false); else { var nf = t2l(tFrom); if (nf !== null) ts0.setVisibleLogicalRange({ from: nf, to: nf + (lr0.to - lr0.from) }); } } catch (e) {} }
    shownRaw = raw; shownKey = vk;
    vs.setData(ind.vol ? raw.map(function (b, i) { return volBar(b, i); }) : []); vmS.setData(volMA());
    Object.keys(EMA).forEach(function (k) { if (ind[k] && raw.length > eLen(k)) { var a = emaAll(k); es[k].setData(raw.map(function (b, i) { return { time: b.time, value: a[i] }; }).slice(Math.min(eLen(k), raw.length - 1))); } else { emaArr[k] = null; es[k].setData([]); } });
    if (ind.bb) { var bu = [], bm = [], bl = []; raw.forEach(function (b, i) { var v = bbAt(i); if (v) { bu.push({ time: b.time, value: v[0] }); bm.push({ time: b.time, value: v[1] }); bl.push({ time: b.time, value: v[2] }); } }); bbS.u.setData(bu); bbS.m.setData(bm); bbS.l.setData(bl); }
    else { bbS.u.setData([]); bbS.m.setData([]); bbS.l.setData([]); }
    if (ind.vwap && tf[1] < 86400) { var vw = vwapAll(); vwArr = vw; vwS.setData(raw.map(function (b, i) { return { time: b.time, value: vw[i] }; })); } else { vwCum = []; vwS.setData([]); }
    setPanes(); setPdhl();
    if (mc) { var md = macdAll(); mdArr = md; var hd = [], ml = [], sl = []; md.forEach(function (v, i) { var t0 = raw[i].time; hd.push({ time: t0, value: v[2], color: histC(v[2], i ? md[i - 1][2] : null) }); ml.push({ time: t0, value: v[0] }); sl.push({ time: t0, value: v[1] }); }); mc.h.setData(hd); mc.m.setData(ml); mc.s.setData(sl); }
    if (rs) { rsiAll(); rs.setData(raw.map(function (b, i) { return rsiArr[i] === null ? { time: b.time } : { time: b.time, value: rsiArr[i] }; })); }
    stData(); futMake(); showLegend(); dirty = true; if (pendRange) setTimeout(rangeApply, 0);
  }
  function lastUpdate() {
    var b = raw[raw.length - 1]; if (!b) return;
    cs.update(mainPt(raw.length - 1)); if (ind.vol) { vs.update(volBar(b, raw.length - 1)); var vmL = +IS.vol.ma || 0; if (vmL > 0 && raw.length >= vmL) { var sv = 0; for (var q = raw.length - vmL; q < raw.length; q++) sv += raw[q].vol || 0; try { vmS.update({ time: b.time, value: sv / vmL }); } catch (e) {} } }
    Object.keys(EMA).forEach(function (k) { if (ind[k] && emaArr[k]) es[k].update({ time: b.time, value: emaLast(k) }); });
    if (rs) { var r = rsiLast(); if (r !== null) rs.update({ time: b.time, value: r }); }
    if (ind.bb) { var bv = bbAt(raw.length - 1); if (bv) { bbS.u.update({ time: b.time, value: bv[0] }); bbS.m.update({ time: b.time, value: bv[1] }); bbS.l.update({ time: b.time, value: bv[2] }); } }
    if (ind.vwap && vwCum.length) { var w = vwapLast(); if (w !== null) { vwS.update({ time: b.time, value: w }); vwArr[raw.length - 1] = w; } }
    if (mc && mcSt.length) { var mv = macdLast(); if (mv) { var ph = mcSt.length > 1 ? null : null; mc.h.update({ time: b.time, value: mv[2], color: histC(mv[2], mdArr[raw.length - 2] ? mdArr[raw.length - 2][2] : null) }); mdArr[raw.length - 1] = mv; mc.m.update({ time: b.time, value: mv[0] }); mc.s.update({ time: b.time, value: mv[1] }); } }
    stTick(); alertCheck(); ialCheck(); futChk();
  }

  /* ---------- quote, legend, status ---------- */
  var ch24 = null;
  function fmt(p) { return (+p).toLocaleString("en-US", { minimumFractionDigits: DP(), maximumFractionDigits: DP() }); }
  /* browser tab title like TradingView: "XAUUSD 2,650.12 ▲ +0.42% | Qazi Forex Tips" (crawlers keep the page's own SEO title) */
  var BOT = /bot|crawl|spider|slurp|lighthouse|headless|preview/i.test(navigator.userAgent || ""), lastTitle = "";
  function tabTitle(px) {
    if (BOT) return;
    var id = symLbl(sym.id), tt;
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
  function fmtV(v) { return v >= 1e9 ? (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? (v / 1e3).toFixed(2) + "K" : (+v).toFixed(2); }
  function showLegend(p, rb) {
    var b = p || raw[raw.length - 1], vb = rb || raw[raw.length - 1]; if (!b) return;
    var o = b.open + (p ? 0 : off), h = b.high + (p ? 0 : off), l = b.low + (p ? 0 : off), c = b.close + (p ? 0 : off), d = c - o, cl = d >= 0 ? "up" : "dn";
    var html = (SET.slTitle ? "<b>" + (legend.classList.contains("qlc-inq") ? "· " + tf[2] : symLbl(sym.id) + " · " + tf[2]) + "</b> " : "") +
      (SET.slOhlc ? "O <i>" + fmt(o) + "</i> H <i>" + fmt(h) + "</i> L <i>" + fmt(l) + "</i> C <i class=\"" + cl + "\">" + fmt(c) + "</i> " : "") +
      (SET.slChg ? "<i class=\"" + cl + "\">" + (d >= 0 ? "+" : "") + fmt(d) + " (" + (o ? (d / o * 100).toFixed(2) : "0.00") + "%)</i> " : "") +
      (SET.slVol && vb ? "Vol <i>" + fmtV(vb.vol || 0) + "</i>" : "");
    legend.innerHTML = html; legend.hidden = !html; var li0 = rb ? raw.indexOf(rb) : raw.length - 1; ilegUpd(li0); stLeg(li0);
  }

  var hover = false;
  chart.subscribeCrosshairMove(function (pr) { XY = pr && pr.point ? pr.point.y : null; cdVis(); var i = pr && pr.point && pr.time !== undefined && pr.logical != null ? Math.round(pr.logical) : -1, b = i >= 0 && i < raw.length ? raw[i] : null; hover = !!b; showLegend(b ? disp(b) : null, b); dirty = true; });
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
    if (!sym.gold) { note.hidden = true; return Promise.resolve(); } /* the gold weekend note belongs to gold only */
    if (!raw.length) return Promise.resolve();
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
    try { chart.priceScale(SID()).applyOptions({ autoScale: true }); } catch (e) {}
    try { if (rs) rs.priceScale().applyOptions({ autoScale: true }); } catch (e) {}
    try { chart.priceScale("vol").applyOptions({ autoScale: true }); } catch (e) {}
  }
  function klinesN(bin, iv, pages) { var all = [];
    function page(end, left) { return rest("/api/v3/klines?symbol=" + bin + "&interval=" + iv + "&limit=1000" + (end ? "&endTime=" + end : "")).then(function (rows) { all = rows.concat(all); if (left > 1 && rows.length === 1000) return page(rows[0][0] - 1, left - 1); return all; }); }
    return page(0, pages || 1); }
  function getJ(u) { var pre = window.__qftPre; if (pre && pre.u === u) { window.__qftPre = null; if (Date.now() - pre.t < 15000) return pre.p; } /* history started early by the page head */
    return fetch(u, { cache: "no-store" }).then(function (r) { if (!r.ok) throw 0; return r.json(); }); }
  function rest(path) { var m = path.match(/symbol=([A-Z0-9]+)/); if (m && FUTB[m[1]]) return getJ("https://fapi.binance.com" + path.replace("/api/v3/", "/fapi/v1/"));
    return getJ(REST[0] + path).catch(function () { return getJ(REST[1] + path); }); }
  var tvBox = $(".qlc-tv");
  function tvInterval() { var m = { "1m": "1", "3m": "3", "5m": "5", "15m": "15", "30m": "30", "1h": "60", "2h": "120", "4h": "240", "6h": "240", "8h": "240", "12h": "240", "1d": "D", "3d": "D", "1w": "W", "1M": "M", "3M": "M", "6M": "M", "1Y": "M" }; return m[tf[0]] || "15"; }
  function tvEmbed() {
    box.hidden = true; tvBox.hidden = false; tvBox.innerHTML = "";
    $(".qlc-px").textContent = ""; $(".qlc-ch").textContent = ""; legend.textContent = "";
    var st = $(".qlc-st"); st.className = "qlc-st live"; st.querySelector("em").textContent = t("live") + " · TradingView";
    var w = document.createElement("div"); w.className = "tradingview-widget-container"; w.style.height = "100%"; w.style.width = "100%";
    var inner = document.createElement("div"); inner.className = "tradingview-widget-container__widget"; inner.style.height = "calc(100% - 24px)"; inner.style.width = "100%";
    var cr = document.createElement("div"); cr.className = "tradingview-widget-copyright";
    cr.innerHTML = '<a href="https://www.tradingview.com/symbols/' + sym.tv.replace(":", "-") + '/" rel="noopener nofollow" target="_blank"><span>' + symLbl(sym.id) + ' chart</span></a><span> by TradingView</span>';
    var sc = document.createElement("script"); sc.type = "text/javascript"; sc.async = true; sc.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    var zone = /^(Asia\/Karachi|Asia\/Kolkata|Asia\/Dubai|Asia\/Riyadh|Europe\/London|America\/New_York|Asia\/Tokyo|Asia\/Singapore|Australia\/Sydney)$/.test(tz) ? tz : "Etc/UTC";
    sc.text = JSON.stringify({ autosize: true, symbol: sym.tv, interval: tvInterval(), timezone: zone, theme: dark() ? "dark" : "light", style: "1", locale: "en",
      backgroundColor: dark() ? "#0d1220" : "#ffffff", gridColor: dark() ? "rgba(154,164,186,0.08)" : "rgba(26,18,20,0.06)", hide_side_toolbar: false, allow_symbol_change: false,
      withdateranges: true, save_image: true, calendar: false, details: false, hotlist: false, support_host: "https://www.tradingview.com" });
    w.appendChild(inner); w.appendChild(cr); w.appendChild(sc); tvBox.appendChild(w);
  }
  /* candle cache: the last 400 bars of each symbol/timeframe are kept in this browser, so a returning visitor sees the chart at once while fresh data loads */
  var cacheKey = null;
  function cSave() { try { if (!cacheKey || raw.length < 20 || (curSt !== "live" && curSt !== "closed")) return; localStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), off: off, b: raw.slice(-400) }));
      var ix = JSON.parse(localStorage.getItem("qlc-cidx") || "[]").filter(function (k) { return k !== cacheKey; }); ix.push(cacheKey); while (ix.length > 12) localStorage.removeItem(ix.shift()); localStorage.setItem("qlc-cidx", JSON.stringify(ix)); } catch (e) {} }
  function cLoad() { try { var c = JSON.parse(localStorage.getItem(cacheKey) || "null"); if (!c || !c.b || c.b.length < 20 || Date.now() - c.t > 5 * 86400000) return;
      raw = c.b; off = c.off || 0; resetScales(); fullData(); chart.timeScale().applyOptions({ rightOffset: +SET.rOff }); chart.timeScale().scrollToRealTime(); quote(); } catch (e) { raw = []; off = 0; } }
  window.addEventListener("pagehide", cSave); document.addEventListener("visibilitychange", function () { if (document.hidden) cSave(); });
  function load() { if (!sym.gold) note.hidden = true; if (SLOT) gsSend({ k: "st", sym: sym.id, tf: tf[0] });
    cSave(); cacheKey = null;
    var my = ++gen; status("load"); closeWs(); raw = []; off = 0; ch24 = null;
    $(".qlc-name").textContent = sym.name; setWatermark(); loadDrawings();
    tabTitle(null);
    if (QUICK.indexOf(tf[0]) < 0) quickAdd(tf[0], true); else renderQuick();
    
    $(".qlc-symb b").textContent = symLbl(sym.id); store("qlc-sym", sym.id); /* a refresh reopens the same symbol, also when it came from a link */
    try { var u = new URL(location.href); if (sym.id === "XAUUSDSPOT") u.searchParams.delete("symbol"); else u.searchParams.set("symbol", sym.id); u.searchParams.delete("tf"); history.replaceState(null, "", u); } catch (e) {}
    if (tf[1] < 60 && sym.gold && !sym.der) { var sp = findSym("XAUUSDSPOT"); if (sp && sp.der) { sym = sp; store("qlc-sym", sym.id); toastMsg("Gold seconds charts use the XAUUSD spot feed (the PAXG gold feed has too few trades per second)."); return load(); } }
    if (tf[1] < 60 && (sym.tv || sym.fut || sym.calc || (sym.ct && !sym.der && !sym._ctfail))) { tf = findTf("1m"); store("qlc-tf", "1m"); toastMsg("Seconds charts are not available for this symbol, so 1 minute is shown."); return load(); }
    try { chart.timeScale().applyOptions({ secondsVisible: tf[1] < 60 }); } catch (e) {}
    root.classList.toggle("tvmode", !!sym.tv);
    if (typeof CMP !== "undefined" && CMP) setTimeout(cmpLoad, 0);
    if (sym.tv) { tvEmbed(); return Promise.resolve(); }
    tvBox.hidden = true; tvBox.innerHTML = ""; box.hidden = false;
    if (tf[1] >= 60 && !sym.calc) { cacheKey = "qlc-c:" + sym.id + ":" + tf[0] + (sym.gold && !sym.der ? ":" + (tf[1] < 86400 ? "f" : "p") : ""); cLoad(); }
    if (ctAct()) { ctLoad(my); return Promise.resolve(); }
    if (sym.der) { derLoad(my); return Promise.resolve(); }
    if (sym.calc) { dxyLoad(my); return Promise.resolve(); }
    /* gold: intraday on Binance XAUUSDT perpetual (about 40 trades a second, so the price moves like TradingView); daily and up on PAXG (longer history) */
    if (sym.gold && !sym.der) { var gfut = tf[1] < 86400; sym.bin = gfut ? "XAUUSDT" : "PAXGUSDT"; sym.fut = gfut; }
    if (sym.fut && !sym.gold && !FUTN) { FUTN = 1; toastMsg(sym.id + ": live price from the Binance " + (sym.id === "UKOIL" ? "Brent" : "WTI") + " perpetual. It can differ a little from your broker's oil price."); }
    var bsec = (BIV.filter(function (b) { return b[0] === tf[3]; })[0] || [0, tf[1]])[1];
    return klinesN(sym.bin, tf[3], tf[1] < 60 ? ({ 1: 3, 5: 4, 15: 6, 30: 6 }[tf[1]] || 4) : tf[7] ? Math.min(6, Math.ceil(tf[1] / bsec * 600 / 1000)) : 1).then(function (rows) {
      if (my !== gen) return;
      raw = rowsToBars(rows);
      resetScales(); fullData(); chart.timeScale().applyOptions({ rightOffset: +SET.rOff });
      chart.timeScale().applyOptions({ barSpacing: BS0() }); chart.timeScale().scrollToRealTime(); quote();
      return align();
    }).then(function () { if (my !== gen) return; openWs(my); tick24(); loadPdhl(my); }).catch(function () { if (my === gen) { status("recon"); setTimeout(function () { if (my === gen) load(); }, 4000); } });
  }
  /* ---------- Deriv public feed (forex, metals, indices) ---------- */
  var DWS = "wss://api.derivws.com/trading/v1/options/ws/public", GRAN = [60, 120, 180, 300, 600, 900, 1800, 3600, 7200, 14400, 28800, 86400], dBase = [];
  /* the page opens a Deriv socket in <head> (window.__qlcDW) while the scripts download; the first Deriv chart reuses it, which saves the 1-2 s connect time */
  function dws() { var w = window.__qlcDW; window.__qlcDW = null; if (w && w.readyState <= 1) { if (w.readyState === 1) setTimeout(function () { if (w.onopen) w.onopen(); }, 0); return w; } return new WebSocket(DWS); }
  setTimeout(function () { var w = window.__qlcDW; if (w) { window.__qlcDW = null; try { w.close(); } catch (e) {} } }, 20000);
  function derGran() { if (tf[4] || tf[1] > 86400) return 86400; for (var i = GRAN.length - 1; i >= 0; i--) if (GRAN[i] <= tf[1] && tf[1] % GRAN[i] === 0) return GRAN[i]; return 60; }
  function derAgg(list) {
    var out = [];
    list.forEach(function (b) { var k = bucket(b.time), o = out[out.length - 1];
      if (o && o.time === k) { o.high = Math.max(o.high, b.high); o.low = Math.min(o.low, b.low); o.close = b.close; }
      else out.push({ time: k, open: b.open, high: b.high, low: b.low, close: b.close, vol: 0 }); });
    return out;
  }
  function derFresh() { var b = dBase[dBase.length - 1]; return b && Date.now() / 1000 - b.time < 1800 + derGran(); }
  function derTicks(my) { /* seconds charts on the Deriv feed: build 1s/5s/15s/30s candles from ticks (history pages + live ticks) */
    closeWs(); dBase = []; var sock, got = false, ticks = [], pages = 0, maxPages = { 1: 2, 5: 3, 15: 4, 30: 5 }[tf[1]] || 3;
    try { sock = ws = dws(); } catch (e) { return derFail(my); }
    var guard = setTimeout(function () { if (!got && my === gen) derFail(my); }, 12000);
    function hist(end) { sock.send(JSON.stringify({ ticks_history: sym.der, style: "ticks", count: 5000, end: end || "latest", req_id: 10 + pages })); }
    function build() { var out = [];
      ticks.forEach(function (x) { var k = bucket(x[0]), o = out[out.length - 1];
        if (o && o.time === k) { o.high = Math.max(o.high, x[1]); o.low = Math.min(o.low, x[1]); o.close = x[1]; }
        else { if (o && k - o.time > tf[1] && k - o.time <= tf[1] * 120) for (var g = o.time + tf[1]; g < k; g += tf[1]) out.push({ time: g, open: o.close, high: o.close, low: o.close, close: o.close, vol: 0 }); out.push({ time: k, open: x[1], high: x[1], low: x[1], close: x[1], vol: 0 }); } });
      return out; }
    function start() { raw = build(); if (!raw.length) return derFail(my); var first = true; resetScales(); fullData();
      chart.timeScale().applyOptions({ rightOffset: +SET.rOff }); chart.timeScale().applyOptions({ barSpacing: BS0() }); chart.timeScale().scrollToRealTime();
      quote(); status(Date.now() / 1000 - ticks[ticks.length - 1][0] < 600 ? "live" : "closed");
      sock.send(JSON.stringify({ ticks: sym.der, subscribe: 1, req_id: 2 }));
      sock.send(JSON.stringify({ ticks_history: sym.der, style: "candles", granularity: 86400, count: 3, end: "latest", req_id: 3 })); }
    sock.onopen = function () { hist(); };
    sock.onmessage = function (e) {
      if (my !== gen) return; var d = JSON.parse(e.data); lastMsg = Date.now();
      if (d.error) { if (!got) { if (ticks.length) { got = true; clearTimeout(guard); start(); } else { clearTimeout(guard); derFail(my); } } return; }
      if (d.msg_type === "history" && d.history) { var h = d.history, part = (h.times || []).map(function (t2, i) { return [+t2, +h.prices[i]]; }); ticks = part.concat(ticks.filter(function (x) { return !part.length || x[0] > part[part.length - 1][0]; })); pages++;
        if (!got && pages < maxPages && part.length >= 1000) { hist(part[0][0] - 1); return; } if (!got) { got = true; clearTimeout(guard); start(); } return; }
      if (d.msg_type === "candles" && d.req_id === 3 && d.candles && d.candles.length > 1) { var c = d.candles, pc = +c[c.length - 2].close; ch24 = raw.length ? (raw[raw.length - 1].close / pc - 1) * 100 : null; pdhl = [+c[c.length - 2].high, +c[c.length - 2].low, pc]; try { setPdhl(); } catch (x) {} quote(); return; }
      if (d.msg_type === "tick" && d.tick && raw.length) { var p = +d.tick.quote, k = bucket(+d.tick.epoch), last = raw[raw.length - 1]; ticks.push([+d.tick.epoch, p]); if (ticks.length > 30000) ticks = ticks.slice(-20000);
        if (k === last.time) { last.high = Math.max(last.high, p); last.low = Math.min(last.low, p); last.close = p; }
        else if (k > last.time) { var n = 0; for (var g = last.time + tf[1]; g < k && n < 300; g += tf[1], n++) raw.push({ time: g, open: last.close, high: last.close, low: last.close, close: last.close, vol: 0 }); raw.push({ time: k, open: p, high: p, low: p, close: p, vol: 0 }); fullNeeded = true; if (raw.length > 6000) raw = raw.slice(-4000); }
        else return;
        if (curSt !== "live") status("live"); pending = true;
        if (document.hidden) { var nw = Date.now(); if (nw - bgT > 1000) { bgT = nw; tabTitle(p); } } }
    };
    sock.onclose = function () { if (my === gen && ws === sock) { if (!got) derFail(my); else retry(my); } };
    sock.onerror = function () { try { sock.close(); } catch (e) {} };
  }
  function derLoad(my) {
    if (tf[1] < 60) return derTicks(my);
    closeWs();
    var g = derGran(), cnt = Math.min(5000, Math.ceil(1100 * (tf[4] ? 31 * tf[4] : tf[1] / g))), got = false, sock;
    try { sock = ws = dws(); } catch (e) { return derFail(my); }
    var guard = setTimeout(function () { if (!got && my === gen) derFail(my); }, 12000);
    /* two steps: about 300 bars first so the chart shows fast, then the full history with the live subscription */
    var quickN = Math.min(cnt, Math.ceil(300 * (tf[4] ? 31 * tf[4] : tf[1] / g)));
    function full() { sock.send(JSON.stringify({ ticks_history: sym.der, style: "candles", granularity: g, count: cnt, end: "latest", adjust_start_time: 1, subscribe: 1, req_id: 1 })); }
    sock.onopen = function () { if (quickN < cnt) sock.send(JSON.stringify({ ticks_history: sym.der, style: "candles", granularity: g, count: quickN, end: "latest", adjust_start_time: 1, req_id: 0 })); else full(); };
    sock.onmessage = function (e) {
      if (my !== gen) return; var d = JSON.parse(e.data); lastMsg = Date.now();
      if (d.error) { if (!got) { clearTimeout(guard); derFail(my); } return; }
      if (d.msg_type === "candles") {
        got = true; clearTimeout(guard);
        dBase = (d.candles || []).map(function (c) { return { time: +c.epoch, open: +c.open, high: +c.high, low: +c.low, close: +c.close }; });
        var first = !raw.length; raw = derAgg(dBase); if (!raw.length) return derFail(my);
        if (first) resetScales(); fullData();
        if (d.req_id === 0) full();
        if (first) { chart.timeScale().applyOptions({ rightOffset: +SET.rOff }); chart.timeScale().applyOptions({ barSpacing: BS0() }); chart.timeScale().scrollToRealTime(); }
        quote(); if (d.req_id !== 0) { derCh24(); derPdhl(); } status(derFresh() ? "live" : "closed");
      } else if (d.msg_type === "ohlc" && d.ohlc && raw.length) {
        var o = d.ohlc, bt = +o.open_time, nb = { time: bt, open: +o.open, high: +o.high, low: +o.low, close: +o.close }, lb = dBase[dBase.length - 1];
        if (lb && lb.time === bt) dBase[dBase.length - 1] = nb; else if (!lb || bt > lb.time) dBase.push(nb); else return;
        var k = bucket(bt), last = raw[raw.length - 1];
        var part = []; for (var i = dBase.length - 1; i >= 0 && bucket(dBase[i].time) === k; i--) part.unshift(dBase[i]);
        var agg = derAgg(part)[0];
        if (last && last.time === k) { raw[raw.length - 1] = agg; } else if (!last || k > last.time) { raw.push(agg); fullNeeded = true; } else return;
        if (dBase.length > 6000) dBase = dBase.slice(-5000);
        if (curSt !== "live") status("live");
        pending = true;
        if (document.hidden) { var nw = Date.now(); if (nw - bgT > 1000) { bgT = nw; tabTitle(nb.close); } }
      }
    };
    sock.onclose = function () { if (my === gen && ws === sock) { if (!got) derFail(my); else retry(my); } };
    sock.onerror = function () { try { sock.close(); } catch (e) {} };
  }
  /* DXY calculated live: 50.14348112 × EURUSD^-0.576 × USDJPY^0.136 × GBPUSD^-0.119 × USDCAD^0.091 × USDSEK^0.042 × USDCHF^0.036.
     Deriv has no USDSEK, so USDSEK = EURSEK (daily ECB rate) / EURUSD. */
  var DXYW = [["frxEURUSD", -0.576], ["frxUSDJPY", 0.136], ["frxGBPUSD", -0.119], ["frxUSDCAD", 0.091], ["frxUSDCHF", 0.036]], EURSEK = null, FUTN = 0, DXYN = 0;
  function sekRate() { if (EURSEK) return Promise.resolve(EURSEK); return getJ("https://api.frankfurter.dev/v1/latest?base=EUR&symbols=SEK").then(function (j) { return +(j && j.rates && j.rates.SEK); })
      .catch(function () { return getJ("https://open.er-api.com/v6/latest/EUR").then(function (j) { return +(j && j.rates && j.rates.SEK); }); }).catch(function () { return 0; })
      .then(function (v) { EURSEK = v > 5 && v < 20 ? v : 11.2; return EURSEK; }); }
  function dxyOf(px) { var v = 50.14348112 * Math.pow((EURSEK || 11) / px.frxEURUSD, 0.042); for (var i = 0; i < DXYW.length; i++) { var p = px[DXYW[i][0]]; if (!p) return null; v *= Math.pow(p, DXYW[i][1]); } return v; }
  function dxyLoad(my) {
    closeWs(); dBase = []; if (!DXYN) { DXYN = 1; toastMsg("DXY is calculated live from EURUSD, USDJPY, GBPUSD, USDCAD, USDCHF and USDSEK (official ICE weights). It can differ slightly from your broker's DXY."); }
    var g = 60; if (tf[4] || tf[1] >= 604800) g = 86400; else for (var j = GRAN.length - 1; j >= 0; j--) if (GRAN[j] * 5 <= tf[1] && tf[1] % GRAN[j] === 0) { g = GRAN[j]; break; }
    var H = {}, got = 0, done = false, last = {}, sock;
    try { sock = ws = dws(); } catch (e) { return dxyFail(my); }
    var guard = setTimeout(function () { if (!done && my === gen) dxyFail(my); }, 15000);
    sock.onopen = function () { sekRate().then(function () { if (my !== gen) return; DXYW.forEach(function (w, i) { sock.send(JSON.stringify({ ticks_history: w[0], style: "candles", granularity: g, count: 5000, end: "latest", req_id: i + 1 })); }); }); };
    function build() { var t = {}; DXYW.forEach(function (w) { (H[w[0]] || []).forEach(function (c) { (t[c.epoch] = t[c.epoch] || {})[w[0]] = c; }); });
      var out = []; Object.keys(t).map(Number).sort(function (a, b) { return a - b; }).forEach(function (ep) { var r = t[ep]; if (Object.keys(r).length < DXYW.length) return; var po = {}, pc = {};
        DXYW.forEach(function (w) { po[w[0]] = +r[w[0]].open; pc[w[0]] = +r[w[0]].close; last[w[0]] = +r[w[0]].close; }); var o = dxyOf(po), c = dxyOf(pc); if (o === null || c === null) return;
        out.push({ time: ep, open: o, high: Math.max(o, c), low: Math.min(o, c), close: c }); }); return out; }
    sock.onmessage = function (e) {
      if (my !== gen) return; var d = JSON.parse(e.data); lastMsg = Date.now();
      if (d.error) { if (!done) { clearTimeout(guard); dxyFail(my); } return; }
      if (d.msg_type === "candles") { H[d.echo_req.ticks_history] = d.candles || []; if (++got < DXYW.length) return;
        done = true; clearTimeout(guard); dBase = build(); raw = derAgg(dBase); if (!raw.length) return dxyFail(my);
        resetScales(); fullData(); chart.timeScale().applyOptions({ rightOffset: +SET.rOff }); chart.timeScale().applyOptions({ barSpacing: BS0() }); chart.timeScale().scrollToRealTime();
        quote(); derCh24(); derPdhl(); status(derFresh() ? "live" : "closed");
        DXYW.forEach(function (w, i) { sock.send(JSON.stringify({ ticks: w[0], subscribe: 1, req_id: 20 + i })); }); return; }
      if (d.msg_type === "tick" && d.tick && raw.length) { last[d.tick.symbol] = +d.tick.quote; var p = dxyOf(last); if (p === null) return;
        var k = bucket(+d.tick.epoch), lb = raw[raw.length - 1];
        if (k === lb.time) { lb.high = Math.max(lb.high, p); lb.low = Math.min(lb.low, p); lb.close = p; }
        else if (k > lb.time) { raw.push({ time: k, open: lb.close, high: Math.max(lb.close, p), low: Math.min(lb.close, p), close: p, vol: 0 }); fullNeeded = true; } else return;
        if (curSt !== "live") status("live"); pending = true;
        if (document.hidden) { var nw = Date.now(); if (nw - bgT > 1000) { bgT = nw; tabTitle(p); } } }
    };
    sock.onclose = function () { if (my === gen && ws === sock) { if (!done) dxyFail(my); else retry(my); } };
    sock.onerror = function () { try { sock.close(); } catch (e) {} };
  }
  function dxyFail(my) { if (my !== gen || !sym.calc) return; closeWs(); sym.tv = sym.tvAlt; sym.calc = null; load(); }
  /* ---------- broker feed (FP Markets via QFT Feed / cTrader Open API) ---------- */
  var CTP = [[60, 1], [120, 2], [180, 3], [240, 4], [300, 5], [600, 6], [900, 7], [1800, 8], [3600, 9], [14400, 10], [43200, 11], [86400, 12]], ctShift = 0;
  function ctBase() { /* cTrader period for this timeframe: exact when it exists, otherwise a smaller one that is joined into bigger candles */
    if (tf[4]) return [14, 2678400, tf[4] === 1]; if (tf[1] >= 86400) return [12, 86400, tf[1] === 86400];
    for (var i = CTP.length - 1; i >= 0; i--) if (CTP[i][0] <= tf[1] && tf[1] % CTP[i][0] === 0) return [CTP[i][1], CTP[i][0], CTP[i][0] === tf[1]]; return [1, 60, tf[1] === 60]; }
  function ctDayLbl(t) { var r = ((t % 86400) + 86400) % 86400; return r === 0 ? t : r >= 43200 ? t + 86400 - r : t - r; } /* broker days start in the evening (UTC); label them by trading date like TradingView */
  function ctFail(my) { if (my !== gen || !sym.ct) return;
    if (!sym._bktry && FEEDB && FEED !== FEEDB) { sym._bktry = 1; closeWs(); useBackup(function (ok) { if (my !== gen) return; if (ok) { sym._ctre = 0; ctLoad(my); } else ctFail0(my); }); return; }
    ctFail0(my); }
  function ctFail0(my) { if (my !== gen || !sym.ct) return; closeWs(); var o = sym._orig || {}, fs = sym; sym._ctfail = 1;
    setTimeout(function () { /* try the broker feed again later; switch back quietly if this symbol is still open */ fs._ctfail = 0; fs._ctre = 0; var m = {}; m[fs.id] = { id: fs.ct0, d: fs.ctd }; if (fs.ct0) { ctApply(m); if (sym === fs) load(); } }, 120000); sym.ct = null; sym.tv = o.tv; sym.calc = o.calc; sym.fut = o.fut; sym.bin = o.bin; if (o.dp) sym.dp = o.dp; if (o.name) sym.name = o.name; load(); }
  function ctLoad(my) {
    closeWs(); dBase = []; var B = ctBase(), exact = B[2], n = exact ? 1500 : Math.min(5000, Math.ceil(1200 * (tf[4] ? tf[4] : tf[1] / B[1]))), done = false, had = raw.length > 0 && shownKey === sym.id + "|" + tf[0];
    var bad = function () { if (my !== gen) return; if (!had && (sym._ctre || 0) < 3) { sym._ctre = (sym._ctre || 0) + 1; setTimeout(function () { if (my === gen) ctLoad(my); }, 1200 * sym._ctre); return; } if (had && wsTry >= 3 && !sym._bktry && FEEDB && FEED !== FEEDB) { sym._bktry = 1; useBackup(function (ok) { if (my !== gen) return; wsTry = 0; ctLoad(my); }); return; }
      if (had) { status("recon"); wsTry++; setTimeout(function () { if (my === gen) ctLoad(my); }, Math.min(15000, 2000 * wsTry)); } else ctFail(my); };
    var guard = setTimeout(function () { if (!done && my === gen) { done = true; bad(); } }, 12000);
    getJ(FEED + "/h?s=" + encodeURIComponent(sym.id) + "&p=" + B[0] + "&n=" + n).then(function (j) {
      if (my !== gen) return; done = true; clearTimeout(guard);
      if (!j || !j.bars || !j.bars.length) return bad(); sym._ctre = 0;
      var big = B[1] >= 86400; if (big) { var lt = j.bars[j.bars.length - 1][0]; ctShift = ctDayLbl(lt) - lt; }
      dBase = j.bars.map(function (b) { return { time: big ? ctDayLbl(b[0]) : b[0], open: b[1], high: b[2], low: b[3], close: b[4], vol: b[5] }; });
      if (exact) raw = dBase.map(function (b) { return { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, vol: b.vol }; });
      else { raw = []; dBase.forEach(function (b) { var k = bucket(b.time), o = raw[raw.length - 1];
        if (o && o.time === k) { o.high = Math.max(o.high, b.high); o.low = Math.min(o.low, b.low); o.close = b.close; o.vol += b.vol; }
        else raw.push({ time: k, open: b.open, high: b.high, low: b.low, close: b.close, vol: b.vol }); }); }
      if (!had) { resetScales(); fullData(); chart.timeScale().applyOptions({ rightOffset: +SET.rOff }); chart.timeScale().applyOptions({ barSpacing: BS0() }); chart.timeScale().scrollToRealTime(); }
      else fullData();
      quote(); status(Date.now() / 1000 - j.bars[j.bars.length - 1][0] < 1800 + Math.min(B[1], 86400) ? "live" : "closed");
      CTN = 1; /* no "live broker prices" toast: visitors do not need it */
      ctDay(my); ctLive(my, B, exact);
    }).catch(function () { if (my === gen && !done) { done = true; clearTimeout(guard); bad(); } });
  }
  function ctLive(my, B, exact) {
    /* live broker prices as a Server-Sent Events stream (plain HTTPS); the wrapper looks like a socket to the rest of the chart */
    var es, sock = { readyState: 0, onclose: null, onmessage: null, close: function () { sock.readyState = 3; try { es.close(); } catch (x) {} } };
    try { es = new EventSource(FEED + "/sse?s=" + encodeURIComponent(sym.id)); } catch (e) { return retry(my); }
    ws = sock;
    es.onopen = function () { if (my !== gen) return; sock.readyState = 1; wsTry = 0; lastMsg = Date.now(); };
    es.onerror = function () { if (my !== gen || ws !== sock) { try { es.close(); } catch (x) {} return; } if (es.readyState === 2 || sock.readyState === 1) { sock.close(); retry(my); } };
    es.onmessage = function (e) { if (sock.onmessage) sock.onmessage(e); };
    sock.onmessage = function (e) {
      if (my !== gen) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d.s !== sym.id || !raw.length) return; lastMsg = Date.now();
      var p = +d.b, t = Math.floor(d.t / 1000), last = raw[raw.length - 1], k;
      if (B[1] >= 86400) { var dl = Math.floor((t + ctShift) / 86400) * 86400; k = exact && !tf[4] ? dl : bucket(dl); }
      else if (exact) k = t >= last.time ? last.time + Math.floor((t - last.time) / B[1]) * B[1] : last.time - 1;
      else k = bucket(t);
      if (k === last.time) { last.high = Math.max(last.high, p); last.low = Math.min(last.low, p); last.close = p; last.vol += 1; }
      else if (k > last.time) { raw.push({ time: k, open: p, high: p, low: p, close: p, vol: 1 }); fullNeeded = true; if (raw.length > 6000) raw = raw.slice(-4000); }
      else return;
      if (FP.ct && FP.key) fpCtTick(k, p, +d.t);
      if (curSt !== "live") status("live"); pending = true;
      if (document.hidden) { var nw = Date.now(); if (nw - bgT > 1000) { bgT = nw; tabTitle(p); } }
    };
    /* closed candles: the relay re-reads every candle from the broker a few seconds after it closes and pushes any correction here ("fx" event);
       a light check every 5 minutes stays as a safety net */
    /* corrections arrive oldest first: find each candle by binary search (the old walk only moved backwards, so after the first
       candle every later one was inserted again as a copy, out of time order: moving averages then showed a second line "jumping back") */
    var mergeFix = function (o) { if (!raw.length) return; var lt = raw[raw.length - 1].time, ch = false;
      o.forEach(function (b) { if (b.time >= lt) return; var lo = 0, hi = raw.length - 1; while (lo < hi) { var m = (lo + hi + 1) >> 1; if (raw[m].time <= b.time) lo = m; else hi = m - 1; } var r = raw[lo];
        if (r.time === b.time) { if (r.open !== b.open || r.high !== b.high || r.low !== b.low || r.close !== b.close) { r.open = b.open; r.high = b.high; r.low = b.low; r.close = b.close; if (b.vol) r.vol = b.vol; ch = true; } }
        else if (r.time < b.time) { raw.splice(lo + 1, 0, { time: b.time, open: b.open, high: b.high, low: b.low, close: b.close, vol: b.vol }); ch = true; } });
      if (ch) { fullNeeded = true; pending = true; } };
    var rsBusy = 0, rsync = function () { if (my !== gen || ws !== sock || !raw.length || B[1] >= 86400 || Date.now() - rsBusy < 15000) return; rsBusy = Date.now();
      getJ(FEED + "/h?s=" + encodeURIComponent(sym.id) + "&p=" + B[0] + "&n=" + (exact ? 30 : Math.min(1500, Math.ceil(30 * tf[1] / B[1])))).then(function (j) {
        if (my !== gen || ws !== sock || !j || !j.bars || j.bars.length < 2) return; var o = ctBuild(j, B, exact).bars; if (!exact) o = o.slice(1); mergeFix(o); }).catch(function () {}); };
    try { es.addEventListener("fx", function (e) { if (my !== gen || ws !== sock) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; }
      if (!d || d.s !== sym.id || d.p !== B[0] || !d.bars || !d.bars.length) return;
      if (exact && B[1] < 86400) mergeFix(d.bars.map(function (b) { return { time: b[0], open: b[1], high: b[2], low: b[3], close: b[4], vol: b[5] }; })); else rsync(); }); } catch (x) {}
    if (B[1] < 86400) { var rs = setInterval(function () { if (my !== gen || ws !== sock) { clearInterval(rs); return; } if (!document.hidden) rsync(); }, 300000); }
  }
  function ctOn(s) { return !!(s && s.ct && !s._ctfail && FEED); }
  function ctBuild(j, B, exact) { /* broker bars -> chart bars for the current timeframe (same rules as the main chart) */
    var big = B[1] >= 86400, sh = 0; if (big) { var lt = j.bars[j.bars.length - 1][0]; sh = ctDayLbl(lt) - lt; }
    var base = j.bars.map(function (b) { return { time: big ? ctDayLbl(b[0]) : b[0], open: b[1], high: b[2], low: b[3], close: b[4], vol: b[5] }; }), out = [];
    if (exact) out = base; else base.forEach(function (b) { var k = bucket(b.time), o = out[out.length - 1];
      if (o && o.time === k) { o.high = Math.max(o.high, b.high); o.low = Math.min(o.low, b.low); o.close = b.close; o.vol += b.vol; } else out.push({ time: k, open: b.open, high: b.high, low: b.low, close: b.close, vol: b.vol }); });
    return { bars: out, shift: sh }; }
  function ctKey(t, last, B, exact, sh) { if (B[1] >= 86400) { var dl = Math.floor((t + sh) / 86400) * 86400; return exact && !tf[4] ? dl : bucket(dl); }
    if (exact) return t >= last.time ? last.time + Math.floor((t - last.time) / B[1]) * B[1] : last.time - 1; return bucket(t); }
  function ctStream(ids, onTick) { /* one SSE stream for several symbols; returns a socket-like object (close / onclose) */
    var es, o = { readyState: 0, onclose: null, close: function () { o.readyState = 3; try { es.close(); } catch (x) {} } };
    try { es = new EventSource(FEED + "/sse?s=" + encodeURIComponent(ids.join(","))); } catch (e) { return null; }
    es.onopen = function () { o.readyState = 1; };
    es.onmessage = function (e) { if (o.readyState === 3) return; var d; try { d = JSON.parse(e.data); } catch (x) { return; } if (d && d.s) onTick(d); };
    es.onerror = function () { if (es.readyState === 2 && o.readyState !== 3) { o.readyState = 3; if (o.onclose) o.onclose(); } };
    return o; }
  var CTD = null; /* previous-day data per symbol: changes once a day, so it is fetched at most every 30 minutes */
  function ctDay(my) { /* previous trading day high / low / close and the daily change, from broker daily candles */
    if (CTD && CTD.id === sym.id && Date.now() - CTD.t < 1800000) { pdhl = CTD.pd.slice(); try { setPdhl(); } catch (x) {} if (raw.length) { ch24 = (raw[raw.length - 1].close / CTD.pd[2] - 1) * 100; quote(); } return; }
    getJ(FEED + "/h?s=" + encodeURIComponent(sym.id) + "&p=12&n=3").then(function (j) { if (my !== gen || !j || !j.bars || j.bars.length < 2) return;
      var pv = j.bars[j.bars.length - 2]; pdhl = [pv[2], pv[3], pv[4]]; CTD = { id: sym.id, t: Date.now(), pd: pdhl.slice() }; try { setPdhl(); } catch (x) {}
      var lc = raw.length ? raw[raw.length - 1].close : j.bars[j.bars.length - 1][4]; ch24 = (lc / pv[4] - 1) * 100; quote(); }).catch(function () {});
  }
  function derFail(my) { /* feed blocked or down: show the TradingView widget for this symbol instead */
    if (my !== gen || !sym.der) return; closeWs();
    /* try the broker feed once more, then show our own chart on the Binance gold feed (lined up with spot gold) instead of the TradingView widget */
    if (!sym._dtry) { sym._dtry = 1; setTimeout(function () { if (my === gen) load(); }, 1500); return; }
    if (sym.id === "XAUUSDSPOT") { var g = findSym("XAUUSD"); if (g) { sym = g; toastMsg("The broker gold feed is not reachable right now, so XAUUSD 24/7 (Binance gold, lined up with spot) is shown. Your choice is kept for next time."); load(); return; } }
    sym.tv = sym.tvAlt; sym.der = null; load();
  }
  function derCh24() { if (tf[1] < 60) return;
    var last = raw[raw.length - 1]; if (!last || !dBase.length) return; var t0 = dBase[dBase.length - 1].time - 86400, ref = null;
    for (var i = dBase.length - 1; i >= 0; i--) if (dBase[i].time <= t0) { ref = dBase[i].close; break; }
    ch24 = ref ? (last.close / ref - 1) * 100 : null; quote();
  }
  function derPdhl() { /* previous trading day's high / low / close (UTC days) */
    pdhl = null; if (!dBase.length) return; var today = Math.floor(dBase[dBase.length - 1].time / 86400), day = -1, h = -Infinity, l = Infinity, c = null;
    for (var i = dBase.length - 1; i >= 0; i--) { var dd = Math.floor(dBase[i].time / 86400); if (dd >= today) continue; if (day < 0) day = dd; if (dd < day) break; h = Math.max(h, dBase[i].high); l = Math.min(l, dBase[i].low); if (c === null) c = dBase[i].close; }
    if (day >= 0 && derGran() <= 14400) pdhl = [h, l, c];
    try { setPdhl(); } catch (e) {}
  }
  function catchUp() { /* after sleep / reconnect: refresh the last bars so no gap is left */
    if (!raw.length || sym.der || sym.calc || ctAct()) return Promise.resolve();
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
  function tick24() { if (ctAct()) { ctDay(gen); return; } if (sym.der || sym.calc) { derCh24(); return; } rest("/api/v3/ticker/24hr?symbol=" + sym.bin).then(function (j) { ch24 = +j.priceChangePercent; quote(); }).catch(function () {}); }
  function closeWs() { if (ws) { ws.onclose = null; ws.onmessage = null; try { ws.close(); } catch (e) {} ws = null; } }
  function openWs(my) {
    if (ctAct()) { ctLoad(my); return; }
    if (sym.der) { derLoad(my); return; }
    if (sym.calc) { dxyLoad(my); return; }
    closeWs();
    var url = (sym.fut ? "wss://fstream.binance.com/market/ws/" : WSS[wsTry % 2]) + sym.bin.toLowerCase() + "@aggTrade";
    try { ws = new WebSocket(url); } catch (e) { return retry(my); }
    ws.onopen = function () { if (my !== gen) return; wsTry = 0; status(sym.gold && goldClosed() ? "closed" : "live"); };
    ws.onmessage = function (e) {
      if (my !== gen) return;
      var d = JSON.parse(e.data), p = +d.p, q = +d.q, ts = bucket(d.T / 1000), last = raw[raw.length - 1];
      if (FP.key && d.a) fpAdd(+d.a, +d.T, p, q, !!d.m);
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
  setInterval(function () { if (ws && ws.readyState === 1 && lastMsg && Date.now() - lastMsg > (sym.der || sym.calc || ctAct() ? (curSt === "closed" ? 3600000 : 600000) : 120000)) { closeWs(); retry(gen); } }, 30000);
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) { hiddenAt = Date.now(); return; }
    if (!sym.tv && hiddenAt && Date.now() - hiddenAt > 20000) catchUp().then(align).catch(function () {});
    if (!sym.tv && (!ws || ws.readyState > 1)) openWs(gen);
  });

  /* ---------- drawings ---------- */
  function dkey() { return "qlc-draw-" + sym.id; }
  /* repair (20 Dec 2026): v179 briefly replaced the copy helper, so styles saved then were wrapped as {n: value, v: {}}; unwrap them */
  var CPFK = ["upC", "dnC", "bUp", "bDn", "wUp", "wDn"];
  function cpFix(o, st) {
    if (Array.isArray(o)) return o.map(function (x) { return cpFix(x, st); });
    if (!o || typeof o !== "object") return o;
    var k = Object.keys(o);
    if (k.length === 2 && "n" in o && "v" in o && o.v && typeof o.v === "object" && !Array.isArray(o.v) && Object.keys(o.v).every(function (q) { return CPFK.indexOf(q) >= 0; })) { st.f = 1; return cpFix(o.n, st); }
    var r = {}; k.forEach(function (q) { r[q] = cpFix(o[q], st); }); return r;
  }
  function loadDrawings() { sel = -1; temp = null; drag = null; undoS = []; redoS = []; try { drawings = JSON.parse(store(dkey()) || "[]") || []; } catch (e) { drawings = []; }
    var st = {}; drawings = cpFix(drawings, st); if (st.f) { try { store(dkey(), JSON.stringify(drawings)); } catch (e) {} } }
  function saveDrawings() { store(dkey(), JSON.stringify(drawings)); if (SLOT) gsSend({ k: "dr", key: dkey() }); }
  function t2l(tm) { /* time -> bar position (fraction allowed; extrapolates before/after the data) */
    var n = raw.length; if (!n) return null;
    if (tm <= raw[0].time) return (tm - raw[0].time) / tf[1];
    if (tm >= raw[n - 1].time) { var F = fut.length; if (!F || tm <= raw[n - 1].time) return n - 1 + (tm - raw[n - 1].time) / tf[1];
      if (tm >= fut[F - 1]) return n - 1 + F + (tm - fut[F - 1]) / tf[1];
      var a = -1, z = F - 1; while (z - a > 1) { var md = (a + z) >> 1; if (fut[md] <= tm) a = md; else z = md; }
      var t0 = a < 0 ? raw[n - 1].time : fut[a]; return n + a + (tm - t0) / (fut[z] - t0); }
    var lo = 0, hi = n - 1; while (hi - lo > 1) { var mid = (lo + hi) >> 1; if (raw[mid].time <= tm) lo = mid; else hi = mid; }
    return lo + (tm - raw[lo].time) / (raw[hi].time - raw[lo].time);
  }
  function l2t(lg) {
    var n = raw.length; if (!n) return null;
    if (lg <= 0) return raw[0].time + lg * tf[1];
    if (lg >= n - 1) { var d = lg - (n - 1), F = fut.length; if (!F) return raw[n - 1].time + d * tf[1];
      var T = function (j) { return j ? fut[j - 1] : raw[n - 1].time; };
      if (d >= F) return fut[F - 1] + (d - F) * tf[1];
      var j0 = Math.floor(d); return T(j0) + (d - j0) * (T(j0 + 1) - T(j0)); }
    var i = Math.floor(lg); return raw[i].time + (lg - i) * (raw[i + 1].time - raw[i].time);
  }
  function t2x(tm) { var lg = t2l(tm); if (lg === null) return null; var ts = chart.timeScale(), f = Math.floor(lg), fr = lg - f; /* the library mis-maps fractional bar positions (gives 0), so interpolate between whole bars */
    var a = ts.logicalToCoordinate(f); if (a === null) return null; if (fr < 1e-9) return a; var b = ts.logicalToCoordinate(f + 1); return b === null ? a : a + (b - a) * fr; }
  function x2t(x) { var lg = chart.timeScale().coordinateToLogical(x); if (lg === null || !raw.length) return null; return l2t(Math.round(lg * 1000) / 1000); }
  function x2tf(x) { var ts = chart.timeScale(), lg = ts.coordinateToLogical(x); if (lg === null || !raw.length) return null; /* exact position between candles (the library rounds to whole bars): brush / highlighter stay smooth */
    var L = Math.round(lg), a = ts.logicalToCoordinate(L), b = ts.logicalToCoordinate(L + 1); if (a !== null && b !== null && b !== a) lg = L + (x - a) / (b - a);
    return l2t(Math.round(lg * 10000) / 10000); }
  function p2y(p) { return cs.priceToCoordinate(p); }
  function y2p(y) { return cs.coordinateToPrice(y); }
  function paneH() { var s = chart.paneSize(0); return s ? s.height : box.clientHeight; }
  function paneW() { var s = chart.paneSize(0); return s ? s.width : box.clientWidth; }
  var FIB = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1];
  /* Fibonacci levels like TradingView: 24 levels, each one with on/off, value and colour */
  var FIBD = [[0, "#787b86", 1], [0.236, "#f23645", 1], [0.382, "#ff9800", 1], [0.5, "#4caf50", 1], [0.618, "#089981", 1], [0.786, "#00bcd4", 1], [1, "#787b86", 1], [1.618, "#2962ff", 1], [2.618, "#f23645", 1], [3.618, "#9c27b0", 1], [4.236, "#e91e63", 1], [1.272, "#ff9800", 0],
    [1.414, "#f23645", 0], [2.272, "#ff9800", 0], [2.414, "#4caf50", 0], [2, "#089981", 0], [3, "#00bcd4", 0], [3.272, "#787b86", 0], [3.414, "#2962ff", 0], [4, "#f23645", 0], [4.272, "#9c27b0", 0], [4.414, "#e91e63", 0], [4.618, "#ff9800", 0], [4.764, "#089981", 0]];
  var FIBT = { fib: 1, fibext: 1, fibchannel: 1 };
  function fibLv(d) { return d.lv && d.lv.length ? d.lv : FIBD; }
  function fibOn(d) { return fibLv(d).filter(function (l) { return l[2] && isFinite(l[0]); }).slice().sort(function (u, v) { return u[0] - v[0]; }); }
  function dashOf(st) { return st === 1 ? [6, 4] : st === 2 ? [2, 3] : []; }
  function fibP(d, a, b, f) { if (d.rev) { var t = a; a = b; b = t; } if (d.log && a > 0 && b > 0) return Math.exp(Math.log(b) + (Math.log(a) - Math.log(b)) * f); return b + (a - b) * f; }
  function fibTxt(d, f, p) { var a = d.lvl === false ? "" : d.pct ? +(f * 100).toFixed(2) + "%" : String(f), b = d.pr === false ? "" : (a ? "(" + fmt(p) + ")" : fmt(p)); return a + b; }
  /* levels between lx..rx (or extended), background between levels, labels left/right and top/middle/bottom; PF(level) = price */
  function fibDraw(d, lx, rx, PF, col) {
    var pw = paneW(), L = fibOn(d), e = d.ext || 0, LX = e === 1 || e === 3 ? 0 : lx, RX = e === 2 || e === 3 ? pw : rx, Y = L.map(function (l) { return p2y(PF(l[0])); }), C = function (l) { return d.one ? col : l[1]; };
    if (d.bg !== false) for (var i = 0; i < L.length - 1; i++) if (Y[i] !== null && Y[i + 1] !== null) { cx.fillStyle = hexA(C(L[i + 1]), d.fo === undefined ? 0.12 : d.fo); cx.fillRect(LX, Math.min(Y[i], Y[i + 1]), RX - LX, Math.abs(Y[i + 1] - Y[i])); }
    cx.lineWidth = d.w || 1; cx.setLineDash(dashOf(d.st));
    L.forEach(function (l, j) { var y = Y[j]; if (y === null) return; cx.strokeStyle = C(l); cx.beginPath(); cx.moveTo(LX, y); cx.lineTo(RX, y); cx.stroke(); });
    cx.setLineDash([]); cx.font = (d.tb ? "700 " : "400 ") + (d.fs || 12) + "px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif";
    var T = L.map(function (l) { return fibTxt(d, l[0], PF(l[0])); }), mw = 0; T.forEach(function (t) { mw = Math.max(mw, cx.measureText(t).width); });
    var vp = d.lvp || "m", tx, ta; if (d.lh === "r") { if (RX + 6 + mw > pw) { tx = Math.min(RX, pw) - 4; ta = "right"; } else { tx = RX + 4; ta = "left"; } } else { if (LX - 6 - mw < 0) { tx = Math.max(LX, 0) + 4; ta = "left"; } else { tx = LX - 4; ta = "right"; } }
    cx.textAlign = ta; cx.textBaseline = vp === "t" ? "bottom" : vp === "b" ? "top" : "middle";
    L.forEach(function (l, j) { var y = Y[j]; if (y === null || !T[j]) return; cx.fillStyle = C(l); cx.fillText(T[j], tx, vp === "t" ? y - 2 : vp === "b" ? y + 2 : y); });
    cx.textAlign = "left"; cx.textBaseline = "alphabetic";
  }
  function fibTrend(d, S) { if (d.tl === false || !S.length) return; cx.save(); cx.strokeStyle = d.tlc || "#787b86"; cx.lineWidth = 1; cx.setLineDash(dashOf(d.tls === undefined ? 1 : d.tls)); cx.beginPath(); cx.moveTo(S[0].x, S[0].y); for (var i = 1; i < S.length; i++) cx.lineTo(S[i].x, S[i].y); cx.stroke(); cx.restore(); }
  function arrowHead(xa, ya, xb, yb, w) { var an = Math.atan2(yb - ya, xb - xa), k = 7 + w * 2; cx.save(); cx.setLineDash([]); cx.beginPath(); cx.moveTo(xb - k * Math.cos(an - 0.45), yb - k * Math.sin(an - 0.45)); cx.lineTo(xb, yb); cx.lineTo(xb - k * Math.cos(an + 0.45), yb - k * Math.sin(an + 0.45)); cx.stroke(); cx.restore(); }
  function durTxt(sec) { var dd = Math.floor(sec / 86400), hh = Math.floor(sec % 86400 / 3600), mm = Math.round(sec % 3600 / 60); return ((dd ? dd + "d " : "") + (hh ? hh + "h " : "") + (mm || (!dd && !hh) ? mm + "m" : "")).trim(); }
  /* trend line extras like TradingView: arrows, middle point, price labels, stats */
  function lineDeco(d, x1, y1, x2, y2, col, on) {
    if (d.la) arrowHead(x2, y2, x1, y1, d.w || 1.5); if (d.ra) arrowHead(x1, y1, x2, y2, d.w || 1.5);
    if (d.mp) { cx.save(); cx.setLineDash([]); cx.fillStyle = P.bg; cx.strokeStyle = col; cx.lineWidth = 1.5; cx.beginPath(); cx.arc((x1 + x2) / 2, (y1 + y2) / 2, 3.5, 0, Math.PI * 2); cx.fill(); cx.stroke(); cx.restore(); }
    if (d.pl) { var fg = lum(col) > 0.55 ? "#131722" : "#ffffff"; lbl(fmt(d.p1), x1 + 6, y1 + (y1 <= y2 ? -14 : 14), col, fg); lbl(fmt(d.p2), x2 + 6, y2 + (y2 < y1 ? -14 : 14), col, fg); }
    if (d.stt && (d.sa || on || drawings[HOV] === d)) { var dp = d.p2 - d.p1, bars = Math.round(Math.abs(t2l(d.t2) - t2l(d.t1))), pc = d.p1 ? dp / d.p1 * 100 : 0, ang = Math.round(Math.atan2(y1 - y2, Math.abs(x2 - x1) || 1e-9) * 180 / Math.PI), sg = dp >= 0 ? "+" : "",
        L = d.stt === 1 ? [sg + nfmt(dp, DP()) + " (" + pc.toFixed(2) + "%), " + bars + " bars"] : [sg + nfmt(dp, DP()) + " (" + pc.toFixed(2) + "%) " + nfmt(Math.round(Math.abs(dp) * Math.pow(10, DP())), 0) + " ticks", bars + " bars, " + durTxt(Math.abs(d.t2 - d.t1)), ang + "°"];
      cx.save(); tagBox(L, x2, y2 + (y2 <= y1 ? -6 : 6), "rgba(67,70,81,.92)", y2 <= y1 ? 1 : -1); cx.restore(); }
  }
  /* visibility on timeframes like TradingView: on/off per unit plus a from-to range */
  var VISR = [["sec", "Seconds", 1, 59], ["min", "Minutes", 1, 59], ["hr", "Hours", 1, 24], ["day", "Days", 1, 366], ["wk", "Weeks", 1, 52], ["mon", "Months", 1, 12]];
  function tfVal() { var q = tf[1], b = tfB(); return b === "sec" ? q : b === "min" ? q / 60 : b === "hr" ? q / 3600 : b === "day" ? q / 86400 : b === "wk" ? q / 604800 : Math.max(1, Math.round(q / 2629800)); }
  function visOK(o) { var b = tfB(); if (o.vis && o.vis[b] === false) return false; var r = o.vr && o.vr[b]; if (!r) return true; var v = tfVal(); return v >= r[0] && v <= r[1]; }
  function vPct(V, x) { return ((x - V[2]) / (V[3] - V[2]) * 100) + "%"; }
  function visHTML(o, A) { return VISR.map(function (V) { var on = !o.vis || o.vis[V[0]] !== false, r = (o.vr && o.vr[V[0]]) || [V[2], V[3]], mm = ' min="' + V[2] + '" max="' + V[3] + '" step="1" ';
    return '<div class="qlc-vrow' + (on ? "" : " off") + '"><label><input type="checkbox" data-' + A + 'vis="' + V[0] + '"' + (on ? " checked" : "") + "> " + V[1] + '</label><input type="number"' + mm + 'data-' + A + 'vr="' + V[0] + '.0" value="' + r[0] + '" aria-label="' + V[1] + ' from">' +
      '<span class="qlc-dual" style="--a:' + vPct(V, r[0]) + ";--b:" + vPct(V, r[1]) + '"><input type="range"' + mm + 'data-' + A + 'vr="' + V[0] + '.0" value="' + r[0] + '" aria-label="' + V[1] + ' from"><input type="range"' + mm + 'data-' + A + 'vr="' + V[0] + '.1" value="' + r[1] + '" aria-label="' + V[1] + ' to"></span>' +
      '<input type="number"' + mm + 'data-' + A + 'vr="' + V[0] + '.1" value="' + r[1] + '" aria-label="' + V[1] + ' to"></div>'; }).join(""); }
  function visSet(o, el, A) {
    if (el.hasAttribute("data-" + A + "vis")) { o.vis = o.vis || {}; o.vis[el.getAttribute("data-" + A + "vis")] = el.checked; var rw = el.closest(".qlc-vrow"); if (rw) rw.classList.toggle("off", !el.checked); return true; }
    var a = el.getAttribute("data-" + A + "vr"); if (!a) return false; var k = a.split(".")[0], j = +a.split(".")[1], V = VISR.filter(function (x) { return x[0] === k; })[0], v = Math.round(+el.value); if (!V || el.value === "" || isNaN(v)) return true;
    o.vr = o.vr || {}; var r = (o.vr[k] || [V[2], V[3]]).slice(); r[j] = Math.max(V[2], Math.min(V[3], v)); if (r[0] > r[1]) { if (j) r[0] = r[1]; else r[1] = r[0]; } o.vr[k] = r;
    var row = el.closest(".qlc-vrow"); if (row) { row.querySelectorAll("[data-" + A + "vr]").forEach(function (x) { if (x !== el) x.value = r[+x.getAttribute("data-" + A + "vr").split(".")[1]]; }); var du = row.querySelector(".qlc-dual"); if (du) { du.style.setProperty("--a", vPct(V, r[0])); du.style.setProperty("--b", vPct(V, r[1])); } }
    return true; }

  function wkPaint(pw, ph) { if (!sym.gold || sym.der || tf[1] >= 604800 || !raw.length) return; var vr = chart.timeScale().getVisibleLogicalRange(); if (!vr) return; var a = Math.max(0, Math.floor(vr.from) - 1), b = Math.min(raw.length - 1, Math.ceil(vr.to) + 1), bs = chart.timeScale().options().barSpacing || 6, i = a;
    var T = lang === "ur" ? "ویک اینڈ · Binance 24/7 ڈیٹا · گولڈ مارکیٹ بند" : lang === "hi" ? "वीकेंड · Binance 24/7 डेटा · गोल्ड मार्केट बंद" : "Weekend · Binance 24/7 data · gold market closed";
    while (i <= b) { if (!wkOff(raw[i].time)) { i++; continue; } var j = i; while (j + 1 <= b && wkOff(raw[j + 1].time)) j++;
      var x1 = t2x(raw[i].time), x2 = t2x(raw[j].time); if (x1 !== null && x2 !== null) { x1 -= bs / 2; x2 += bs / 2; cx.fillStyle = dark() ? "rgba(179,157,219,.08)" : "rgba(126,87,194,.06)"; cx.fillRect(x1, 0, x2 - x1, ph);
        if (x2 - x1 > 90) { cx.save(); cx.font = "600 11px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "center"; cx.fillStyle = WKD; var cxm = Math.min(Math.max((x1 + x2) / 2, x1 + 50), x2 - 50), tw = cx.measureText(T).width, tt = tw > x2 - x1 - 8 ? "Weekend · Binance 24/7" : T; cx.fillText(tt, cxm, ph - 8); cx.restore(); } }
      i = j + 1; } }
  function navVis() { var nb = document.querySelector("#qlc .qlc-navb, .qlc-navb"); if (nb) { nb.setAttribute("data-m", SET.navB || "hover"); if (SET.navB === "always") try { nvPos(); } catch (e) {} } }
  /* every settings panel can be dragged by its title bar (mouse or finger); double-click the title bar to put it back in the middle */
  (function () { var st = document.createElement("style");
    st.textContent = ".qlc-dlg .qlc-dbox{translate:var(--dx,0px) var(--dy,0px)}.qlc-dlg .qlc-dhd{cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}.qlc-dlg .qlc-dhd :is(button,input,select,textarea,a){cursor:pointer}.qlc-dlg .qlc-dhd input{cursor:text;user-select:text}.qlc-dlg.qlc-drag .qlc-dbox{transition:none}.qlc-dlg.qlc-drag,.qlc-dlg.qlc-drag .qlc-dhd{cursor:grabbing}";
    document.head.appendChild(st); var D = null;
    document.addEventListener("pointerdown", function (e) { var hd = e.target.closest && e.target.closest(".qlc-dlg .qlc-dhd"); if (!hd || e.button > 0 || e.target.closest("button,input,select,textarea,a")) return;
      var ov = hd.closest(".qlc-dlg"), bx = hd.closest(".qlc-dbox"); if (!ov || !bx) return; var r = bx.getBoundingClientRect();
      D = { ov: ov, x: e.clientX, y: e.clientY, dx: parseFloat(ov.style.getPropertyValue("--dx")) || 0, dy: parseFloat(ov.style.getPropertyValue("--dy")) || 0, l: r.left, t: r.top, w: r.width, id: e.pointerId };
      ov.classList.add("qlc-drag"); try { hd.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); }, true);
    document.addEventListener("pointermove", function (e) { if (!D || e.pointerId !== D.id) return; var mx = e.clientX - D.x, my = e.clientY - D.y, W = window.innerWidth, H = window.innerHeight;
      mx = Math.max(60 - D.l - D.w, Math.min(W - 60 - D.l, mx)); my = Math.max(-D.t, Math.min(H - 44 - D.t, my)); /* keep the title bar reachable */
      D.ov.style.setProperty("--dx", (D.dx + mx) + "px"); D.ov.style.setProperty("--dy", (D.dy + my) + "px"); }, true);
    var end = function (e) { if (!D || (e && e.pointerId !== D.id)) return; D.ov.classList.remove("qlc-drag"); D = null; };
    document.addEventListener("pointerup", end, true); document.addEventListener("pointercancel", end, true);
    document.addEventListener("dblclick", function (e) { var hd = e.target.closest && e.target.closest(".qlc-dlg .qlc-dhd"); if (!hd || e.target.closest("button,input,select,textarea,a")) return; var ov = hd.closest(".qlc-dlg"); ov.style.removeProperty("--dx"); ov.style.removeProperty("--dy"); }, true); })();
  function sesBreaks(ph) { if (!SET.sesB || !raw.length || tf[1] >= 86400) return; var r = chart.timeScale().getVisibleLogicalRange(); if (!r) return; var a = Math.max(1, Math.floor(r.from)), b = Math.min(raw.length - 1, Math.ceil(r.to)), dk = function (t) { return sym.ct ? fxDay(t) : Math.floor(t / 86400); }, st = +(SET.sesBSt || 2), bs = chart.timeScale().options().barSpacing || 6;
    cx.save(); cx.strokeStyle = SET.sesBC || (dark() ? "#4a5570" : "#9598a1"); cx.lineWidth = 1; cx.setLineDash(st === 2 ? [6, 4] : st === 1 ? [2, 3] : []); cx.beginPath();
    for (var i = a; i <= b; i++) if (dk(raw[i].time) !== dk(raw[i - 1].time)) { var x = t2x(raw[i].time); if (x === null) continue; x = Math.round(x - bs / 2) + 0.5; cx.moveTo(x, 0); cx.lineTo(x, ph); }
    cx.stroke(); cx.restore(); }
  function render() {
    var dpr = window.devicePixelRatio || 1, W = box.clientWidth, H = box.clientHeight;
    if (ov.width !== Math.round(W * dpr) || ov.height !== Math.round(H * dpr)) { ov.width = Math.round(W * dpr); ov.height = Math.round(H * dpr); ov.style.width = W + "px"; ov.style.height = H + "px"; }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    AXL = []; var pw = paneW(), ph = paneH();
    cx.save(); cx.translate(XO(), 0); cx.beginPath(); cx.rect(0, 0, pw, ph); cx.clip();
    if (SET.navB === "always" && typeof navb !== "undefined" && navb) nvPos();
    wkPaint(pw, ph); sesBreaks(ph); stCloud(); stShapes(); anPaint(pw); evPaint(pw, ph); var tb0 = tfB(); if (!hideAll) drawings.forEach(function (d, i) { if (!d.hid && visOK(d)) { paint(d, i === sel);
      if (d.alert && ALT[d.type] && raw.length) { var ly = p2y(lineAt(d, raw[raw.length - 1].time)); if (ly !== null) { cx.font = "15px 'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif"; cx.textAlign = "right"; cx.fillText("🔔", paneW() - 6, ly - 4); cx.textAlign = "left"; } } } });
    if (vlock !== null) { var vx = t2x(vlock); if (vx !== null) { cx.strokeStyle = P.text; cx.lineWidth = 1; cx.setLineDash([4, 4]); cx.beginPath(); cx.moveTo(vx, 0); cx.lineTo(vx, ph); cx.stroke(); cx.setLineDash([]); } }
    if (temp) paint(temp, true);
    if (magPt && magNow() && tool !== "cursor") { var mx = t2x(magPt.t), my = p2y(magPt.p); if (mx !== null && my !== null) { cx.save(); cx.setLineDash([]); cx.lineWidth = 1.5; cx.strokeStyle = "#2962ff"; cx.fillStyle = dark() ? "#131722" : "#ffffff"; cx.beginPath(); cx.arc(mx, my, 4.5, 0, Math.PI * 2); cx.fill(); cx.stroke(); cx.restore(); } }
    if (TC && tool !== "cursor" && !tcSkip()) { var tq = TP || TC, tcc = tcSn ? "#089981" : "#2962ff"; cx.save(); cx.setLineDash([]); cx.lineWidth = tcSn ? 2 : 1.5; cx.strokeStyle = tcc; cx.fillStyle = tcSn ? "rgba(8,153,129,.16)" : "rgba(41,98,255,.12)"; cx.beginPath(); cx.arc(tq.x, tq.y, tcSn ? 13 : 11, 0, Math.PI * 2); cx.fill(); cx.stroke(); cx.fillStyle = tcc; cx.beginPath(); cx.arc(tq.x, tq.y, 2.5, 0, Math.PI * 2); cx.fill();
      if (tcSn) { cx.strokeStyle = "rgba(8,153,129,.5)"; cx.lineWidth = 1; cx.setLineDash([3, 3]); cx.beginPath(); cx.moveTo(TC.x, TC.y); cx.lineTo(tq.x, tq.y); cx.stroke(); } cx.restore(); }
    if (mq && tool === "cursor" && cmode === "demo") { cx.fillStyle = "rgba(242,54,69,.22)"; cx.strokeStyle = "rgba(242,54,69,.8)"; cx.lineWidth = 2; cx.beginPath(); cx.arc(mq.x, mq.y, 16, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
    cx.restore(); axSync();
  }
  /* Horizontal line / ray price labels drawn on the price scale like TradingView. They step above or below the live price + countdown box so the live price always stays visible on top */
  var AXL = [], CDB = null;
  function axSync() { if (!AXL.length) return; var xo = XO(), pw = paneW(), ph = paneH(), fs = +SET.fs || 12, rh = Math.round(fs + 5), x = xo ? 0 : pw, w = Math.max(40, xo || box.clientWidth - pw);
    var bt = CDB && !cd.hidden ? CDB[0] : null, bb = bt === null ? null : CDB[1]; cx.save(); cx.setLineDash([]); cx.font = "600 " + fs + "px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif"; cx.textBaseline = "middle"; cx.textAlign = "center";
    AXL.forEach(function (a) { var y = p2y(a[0]); if (y === null || y < -rh || y > ph + rh) return;
      if (bt !== null && y + rh / 2 > bt && y - rh / 2 < bb) y = y < (bt + bb) / 2 ? bt - rh / 2 - 1 : bb + rh / 2 + 1;
      if (XY !== null && Math.abs(XY - y) < rh) return;
      var ps; try { ps = cs.priceFormatter().format(a[0]); } catch (e) { ps = fmt(a[0]); }
      cx.fillStyle = a[1]; rrect(x + 1, Math.round(y - rh / 2), w - 2, rh, 2); cx.fill(); cx.fillStyle = lum(a[1]) > 0.55 ? "#131722" : "#fff"; cx.fillText(ps, x + w / 2, Math.round(y) + 0.5); });
    cx.restore(); }
  function lbl(text, x, y, bg, fg) { cx.font = "600 11px 'IBM Plex Mono',monospace"; var w = cx.measureText(text).width + 10; x = Math.max(2, Math.min(x, paneW() - w - 2)); cx.fillStyle = bg; cx.fillRect(x, y - 9, w, 18); cx.fillStyle = fg; cx.fillText(text, x + 5, y + 4); }
  function handle(x, y) { cx.fillStyle = P.bg; cx.strokeStyle = P.sel; cx.lineWidth = 1.5; cx.beginPath(); cx.arc(x, y, 4.5, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
  var CURF = null, CURFO, TCOL = null, TFSZ = null;
  function fillA(col, a) { return hexA(CURF || col, CURFO === undefined ? a : CURFO); }
  /* text written on a line / inside a rectangle; it moves and tilts with the drawing */
  var TBX = typeof WeakMap === "function" ? new WeakMap() : { set: function () {}, get: function () {} }, EDD = null;
  /* is the point (x,y) on the text of drawing d? (works for tilted text too) */
  function onText(d, x, y) { var g = TBX.get(d); if (!g || !d.text) return false; var dx = x - g.x, dy = y - g.y, c = Math.cos(-g.a), sn = Math.sin(-g.a), lx = dx * c - dy * sn, ly = dx * sn + dy * c; return lx >= g.x0 - 6 && lx <= g.x0 + g.w + 6 && ly >= g.y0 - 5 && ly <= g.y0 + g.h + 5; }
  /* edit the text right where it is written (like TradingView): a text box over the text, tilted with the line */
  function textEdit(i) { var d = drawings[i]; if (!d) return false; var old = box.querySelector(".qlc-txt,.qlc-tin"); if (old) old.remove(); EDD = d; render(); var g = TBX.get(d); if (!g) { EDD = null; return false; }
    var ta = document.createElement("textarea"), done = false, before = d.text || ""; ta.className = "qlc-tin"; ta.value = before; ta.rows = 1; ta.spellcheck = false; ta.setAttribute("aria-label", "Edit text"); ta.placeholder = "Text";
    function place() { ta.style.width = "10px"; var W = Math.max(ta.scrollWidth + 4, 60), H, tx = g.al === "center" ? (g.x0 + g.w / 2) - W / 2 : g.al === "right" ? (g.x0 + g.w) - W : g.x0;
      ta.style.width = W + "px"; ta.style.height = "0px"; H = Math.max(ta.scrollHeight, g.lh); ta.style.height = H + "px"; ta.style.transform = "rotate(" + g.a + "rad) translate(" + (tx - 3) + "px," + (g.y0 + g.h - H - 3) + "px)"; }
    ta.style.cssText = "left:" + (g.x + XO()) + "px;top:" + g.y + "px;font:" + g.font + ";color:" + g.col + ";line-height:" + g.lh + "px;text-align:" + g.al;
    box.appendChild(ta); place(); ta.focus(); ta.select(); setTimeout(function () { ta.focus(); }, 0); ta.addEventListener("input", place);
    function commit(ok) { if (done) return; done = true; EDD = null; var v = ta.value.replace(/\s+$/, ""); ta.remove();
      if (ok && v !== before) { snap(); if (v) d.text = v; else if (d.type === "text") { var j = drawings.indexOf(d); if (j >= 0) drawings.splice(j, 1); sel = -1; } else delete d.text; saveDrawings(); ftbFor = -2; }
      dirty = true; }
    ta.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commit(true); } if (e.key === "Escape") commit(false); });
    ta.addEventListener("blur", function () { commit(true); }); ta.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true); ta.addEventListener("dblclick", function (e) { e.stopPropagation(); });
    return true; }
  function dLabel(d, x1, y1, x2, y2, col) {
    if (!d.text && d !== EDD) return; var lines = String(d.text || "").split(/\n/), fs = d.fs || 14, lh = Math.round(fs * 1.35), n = lines.length, th = d.th || "c", tv = d.tv || (d.type === "rect" ? "m" : "t"), ed = d === EDD;
    cx.save(); cx.setLineDash([]); var font = (d.ti ? "italic " : "") + (d.tb ? "700 " : "400 ") + fs + "px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,'Noto Nastaliq Urdu',Arial,sans-serif"; cx.font = font; cx.fillStyle = d.tc || col; cx.textAlign = th === "l" ? "left" : th === "r" ? "right" : "center";
    var mw = 0, al = th === "l" ? "left" : th === "r" ? "right" : "center"; lines.forEach(function (t) { mw = Math.max(mw, cx.measureText(t).width); });
    if (d.type === "rect") { var L = Math.min(x1, x2), Rr = Math.max(x1, x2), T = Math.min(y1, y2), B = Math.max(y1, y2), px = th === "l" ? L + 6 : th === "r" ? Rr - 6 : (L + Rr) / 2, tot = (n - 1) * lh, py = tv === "t" ? T + 6 + fs / 2 : tv === "b" ? B - 6 - fs / 2 - tot : (T + B) / 2 - tot / 2;
      TBX.set(d, { x: px, y: 0, a: 0, ax: px, x0: th === "l" ? 0 : th === "r" ? -mw : -mw / 2, y0: py - lh / 2, w: mw, h: n * lh, lh: lh, font: font, col: d.tc || col, al: al });
      if (!ed) { cx.textBaseline = "middle"; lines.forEach(function (t, i) { cx.fillText(t, px, py + i * lh); }); } cx.restore(); return; }
    var lf = x1 <= x2 ? [x1, y1] : [x2, y2], rt = x1 <= x2 ? [x2, y2] : [x1, y1], u = th === "l" ? 0 : th === "r" ? 1 : 0.5, a = Math.atan2(rt[1] - lf[1], rt[0] - lf[0]), ax = lf[0] + (rt[0] - lf[0]) * u, ay = lf[1] + (rt[1] - lf[1]) * u, ox = th === "l" ? 6 : th === "r" ? -14 : 0;
    TBX.set(d, { x: ax, y: ay, a: a, x0: ox + (th === "l" ? 0 : th === "r" ? -mw : -mw / 2), y0: tv === "t" ? -6 - n * lh + (lh - fs) / 2 : tv === "b" ? 6 - (lh - fs) / 2 : -n * lh / 2, w: mw, h: n * lh, lh: lh, font: font, col: d.tc || col, al: al });
    if (ed) { cx.restore(); return; }
    cx.translate(ax, ay); cx.rotate(a); cx.textBaseline = tv === "t" ? "bottom" : tv === "b" ? "top" : "middle";
    if (tv === "m") { cx.save(); cx.globalCompositeOperation = "destination-out"; cx.fillStyle = "#000"; cx.fillRect(ox + (th === "l" ? 0 : th === "r" ? -mw : -mw / 2) - 5, -n * lh / 2 - 1, mw + 10, n * lh + 2); cx.restore(); }
    lines.forEach(function (t, i) { cx.fillText(t, ox, tv === "t" ? -6 - (n - 1 - i) * lh : tv === "b" ? 6 + i * lh : (i - (n - 1) / 2) * lh); }); cx.restore();
  }
  /* Long / Short position, drawn like TradingView: two zones, darker fill for the part price has already covered, stats labels and square handles */
  function rrect(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function sqHandle(x, y) { cx.fillStyle = P.bg; cx.strokeStyle = P.sel; cx.lineWidth = 1.5; cx.fillRect(x - 4.5, y - 4.5, 9, 9); cx.strokeRect(x - 4.5, y - 4.5, 9, 9); }
  function nfmt(v, dp) { return (+v).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp }); }
  function tagBox(lines, cxm, y, bg, up) { cx.font = "400 10px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif"; var w = 0; lines.forEach(function (t) { w = Math.max(w, cx.measureText(t).width); }); w += 10; var h = lines.length * 12 + 5, x = Math.max(2, Math.min(cxm - w / 2, paneW() - w - 2)), top = up === 1 ? y - h - 4 : up === -1 ? y + 4 : y - h / 2;
    cx.fillStyle = bg; rrect(x, top, w, h, 4); cx.fill(); cx.fillStyle = "#fff"; cx.textAlign = "center"; cx.textBaseline = "middle"; lines.forEach(function (t, k) { cx.fillText(t, x + w / 2, top + 8.5 + k * 12); }); cx.textAlign = "left"; cx.textBaseline = "alphabetic"; }
  function posStats(d) { var lg = d.type === "long", risk = Math.abs(d.p1 - d.sl), rew = Math.abs(d.tp - d.p1), tick = Math.pow(10, -DP()), ac = d.ac || 1000, rk = d.rk === undefined ? 1 : d.rk, ls = d.ls || 1,
      qty = risk ? (ac * rk / 100) / (risk * ls) : 0, last = raw.length ? raw[raw.length - 1].close : d.p1, pnl = (lg ? last - d.p1 : d.p1 - last) * qty * ls;
    return { risk: risk, rew: rew, rr: risk ? rew / risk : 0, tick: tick, qty: qty, pnl: pnl, last: last, ls: ls }; }
  /* mouse cursor like TradingView: hand on the body, double arrows on the resize points */
  function curFor(h) { var p = h.part; if (p === "body") return "grab"; if (p === "esz") return "nwse-resize"; if (p === "tp" || p === "sl" || p === "ep1" || p === "ep2") return "ns-resize"; if (p === "edge" || p === "et1" || p === "et2") return "ew-resize";
    var d = drawings[h.i]; if (d && d.type === "rect" && (p === "p1" || p === "p2" || p === "c12" || p === "c21")) { var x1 = t2x(d.t1), x2 = t2x(d.t2), y1 = p2y(d.p1), y2 = p2y(d.p2), px = p === "p1" || p === "c12" ? x1 : x2, py = p === "p1" || p === "c21" ? y1 : y2, ox = px === x1 ? x2 : x1, oy = py === y1 ? y2 : y1; return (px < ox) === (py < oy) ? "nwse-resize" : "nesw-resize"; }
    return "pointer"; }
  var HOV = -1;
  function posPaint(d, on, x1, x2) {
    var ye = p2y(d.p1), yt = p2y(d.tp), ys = p2y(d.sl); if (ye === null || yt === null || ys === null) return;
    var lx = Math.min(x1, x2), w = Math.max(Math.abs(x2 - x1), 2), S = posStats(d), dp = DP();
    var GC = d.tpc || "#089981", RC = d.slc || "#f23645"; cx.setLineDash([]); cx.fillStyle = hexA(GC, 0.2); cx.fillRect(lx, Math.min(ye, yt), w, Math.abs(yt - ye));
    cx.fillStyle = hexA(RC, 0.2); cx.fillRect(lx, Math.min(ye, ys), w, Math.abs(ys - ye));
    /* covered part after entry: from the entry candle to the latest candle (or the box end) */
    if (raw.length && raw[raw.length - 1].time >= d.t1) { var xl = t2x(raw[raw.length - 1].time); if (xl !== null) { var xr = Math.min(Math.max(xl, lx), lx + w), lim = Math.max(Math.min(S.last, Math.max(d.tp, d.sl)), Math.min(d.tp, d.sl)), yl = p2y(lim), good = d.type === "long" ? lim >= d.p1 : lim <= d.p1;
      if (yl !== null && xr > lx) { cx.fillStyle = hexA(good ? GC : RC, 0.3); cx.fillRect(lx, Math.min(ye, yl), xr - lx, Math.abs(yl - ye)); } } }
    cx.strokeStyle = d.color ? d.color : "rgba(120,123,134,.55)"; cx.lineWidth = d.color ? (d.w || 1) : 1; cx.beginPath(); cx.moveTo(lx, ye); cx.lineTo(lx + w, ye); cx.stroke();
    var mid = lx + w / 2, tUp = yt < ys, q = S.qty * S.ls; if (!on && !d.as && drawings[HOV] !== d) return; /* stats labels only on mouse-over or while selected (clean chart otherwise) */ cx.save();
    tagBox([d.cmp ? nfmt(S.rew, dp) + " (" + (S.rew / d.p1 * 100).toFixed(2) + "%)" : "Target: " + nfmt(S.rew, dp) + " (" + (S.rew / d.p1 * 100).toFixed(3) + "%) " + nfmt(Math.round(S.rew / S.tick), 0) + ", Amount: " + nfmt(S.rew * q, 2)], mid, yt, GC, tUp ? 1 : -1);
    tagBox([d.cmp ? nfmt(S.risk, dp) + " (" + (S.risk / d.p1 * 100).toFixed(2) + "%)" : "Stop: " + nfmt(S.risk, dp) + " (" + (S.risk / d.p1 * 100).toFixed(3) + "%) " + nfmt(Math.round(S.risk / S.tick), 0) + ", Amount: " + nfmt(S.risk * q, 2)], mid, ys, RC, tUp ? -1 : 1);
    tagBox(d.cmp ? ["R:R " + S.rr.toFixed(2)] : ["Open P&L: " + nfmt(S.pnl, 2) + ", Qty: " + nfmt(S.qty, S.qty >= 100 ? 0 : 2), "Risk/Reward Ratio: " + S.rr.toFixed(2)], mid, tUp ? ye - 14 : ye + 14, S.pnl >= 0 ? GC : RC, tUp ? 1 : -1); cx.restore();
    if (on) { sqHandle(lx, yt); sqHandle(lx, ys); handle(lx, ye); sqHandle(lx + w, ye); }
  }
  function paint(d, on) {
    CURF = d.fill || null; CURFO = d.fo; TCOL = d.tc || null; TFSZ = d.fs || null;
    if (NEWT[d.type]) return paintN(d, on);
    if (d.pts || EXTRA[d.type]) return paintX(d, on);
    var col = d.color || (dark() ? "#e7b94f" : "#2962ff"), x1 = t2x(d.t1), y1 = p2y(d.p1), x2 = d.t2 !== undefined ? t2x(d.t2) : null, y2 = d.p2 !== undefined ? p2y(d.p2) : null, pw = paneW();
    if (x1 === null || y1 === null) return;
    cx.lineWidth = (d.w || 1.5) + (on ? 0.5 : 0); cx.strokeStyle = col; cx.setLineDash(d.st === 1 ? [6, 4] : d.st === 2 ? [2, 3] : []);
    if (d.type === "hline") {
      cx.beginPath(); cx.moveTo(0, y1); cx.lineTo(pw, y1); cx.stroke();
      dLabel(d, 0, y1, pw, y1, col); if (d.plbl !== false) AXL.push([d.p1, col]); if (on) handle(x1, y1); return;
    }
    if (d.type === "hray") {
      cx.beginPath(); cx.moveTo(x1, y1); cx.lineTo(pw, y1); cx.stroke();
      dLabel(d, x1, y1, pw, y1, col); if (d.plbl !== false) AXL.push([d.p1, col]); if (on) handle(x1, y1); return;
    }
    if (d.type === "vline") {
      cx.beginPath(); cx.moveTo(x1, 0); cx.lineTo(x1, paneH()); cx.stroke(); if (on) handle(x1, y1); return;
    }
    if (x2 === null) return;
    if (y2 === null && d.type !== "long" && d.type !== "short") return;
    if (d.type === "trend" || d.type === "ray") { var ea = d.xl ? rayEnd(x2, y2, x1, y1) : [x1, y1], eb = d.type === "ray" || d.xr ? rayEnd(x1, y1, x2, y2) : [x2, y2]; cx.beginPath(); cx.moveTo(ea[0], ea[1]); cx.lineTo(eb[0], eb[1]); cx.stroke(); lineDeco(d, x1, y1, x2, y2, col, on); dLabel(d, x1, y1, x2, y2, col); if (on) { handle(x1, y1); handle(x2, y2); } return; }
    if (d.type === "measure") {
      var upm = d.p2 >= d.p1, cm = upm ? "rgba(41,98,255," : "rgba(242,54,69,", bars = Math.round(Math.abs(t2l(d.t2) - t2l(d.t1))), dpm = d.p2 - d.p1;
      cx.fillStyle = cm + ".16)"; cx.fillRect(Math.min(x1, x2), Math.min(y1, y2), Math.abs(x2 - x1), Math.abs(y2 - y1));
      cx.strokeStyle = cm + ".9)"; cx.beginPath(); var mx = (x1 + x2) / 2; cx.moveTo(mx, y1); cx.lineTo(mx, y2); cx.moveTo(x1, (y1 + y2) / 2); cx.lineTo(x2, (y1 + y2) / 2); cx.stroke();
      lbl((dpm >= 0 ? "+" : "") + fmt(dpm) + "  (" + (dpm / d.p1 * 100).toFixed(2) + "%)  " + bars + " bars", Math.min(x1, x2), upm ? Math.min(y1, y2) - 14 : Math.max(y1, y2) + 14, cm + ".95)", "#fff");
      if (on) { handle(x1, y1); handle(x2, y2); } return;
    }
    if (d.type === "rect") { var rl = d.xl ? 0 : Math.min(x1, x2), rr = d.xr ? pw : Math.max(x1, x2), rt = Math.min(y1, y2), rh = Math.abs(y2 - y1); cx.fillStyle = fillA(col, 0.14); cx.fillRect(rl, rt, rr - rl, rh); cx.strokeRect(rl, rt, rr - rl, rh); if (d.mdl) { cx.save(); cx.setLineDash([4, 4]); cx.lineWidth = 1; if (d.mdc) cx.strokeStyle = d.mdc; cx.beginPath(); cx.moveTo(rl, rt + rh / 2); cx.lineTo(rr, rt + rh / 2); cx.stroke(); cx.restore(); } dLabel(d, x1, y1, x2, y2, col); if (on) { handle(x1, y1); handle(x2, y2); handle(x1, y2); handle(x2, y1); handle(x1, (y1 + y2) / 2); handle(x2, (y1 + y2) / 2); handle((x1 + x2) / 2, y1); handle((x1 + x2) / 2, y2); } return; }
    if (d.type === "fib") { fibDraw(d, Math.min(x1, x2), Math.max(x1, x2), function (f) { return fibP(d, d.p1, d.p2, f); }, col); fibTrend(d, [{ x: x1, y: y1 }, { x: x2, y: y2 }]); if (on) { handle(x1, y1); handle(x2, y2); } return; }
    if (d.type === "long" || d.type === "short") { posPaint(d, on, x1, x2); return; }

  }
  function rayEnd(x1, y1, x2, y2) { var pw = paneW(); if (Math.abs(x2 - x1) < 0.5) return [x2, y2]; var X = x2 >= x1 ? pw : 0; return [X, y1 + (y2 - y1) * (X - x1) / (x2 - x1)]; }
  function hexA(h, a) { if (!h || h.charAt(0) !== "#") return h; var n = parseInt(h.slice(1), 16); return "rgba(" + (n >> 16) + "," + (n >> 8 & 255) + "," + (n & 255) + "," + a + ")"; }
  function segDist(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, u = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - u * dx, py - ay - u * dy); }
  /* returns {i, part} part: 'p1','p2','c12','c21','body','tp','sl','edge' */
  function hit(x, y) {
    if (hideAll) return null;
    for (var i = drawings.length - 1; i >= 0; i--) {
      var d = drawings[i]; if (d.hid) continue;
      if (d.pts || EXTRA[d.type]) { var hx = hitX(d, x, y); if (hx) return { i: i, part: hx }; continue; }
      var x1 = t2x(d.t1), y1 = p2y(d.p1), x2 = d.t2 !== undefined ? t2x(d.t2) : null, y2 = d.p2 !== undefined ? p2y(d.p2) : null, R = 7;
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
          if (Math.abs(x - lx) < R && Math.abs(y - y1) < R) return { i: i, part: "entry" };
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
        var my2 = (y1 + y2) / 2, mx2 = (x1 + x2) / 2; if (Math.hypot(x - x1, y - my2) < R) return { i: i, part: "et1" }; if (Math.hypot(x - x2, y - my2) < R) return { i: i, part: "et2" }; if (Math.hypot(x - mx2, y - y1) < R) return { i: i, part: "ep1" }; if (Math.hypot(x - mx2, y - y2) < R) return { i: i, part: "ep2" };
        if (x >= Math.min(x1, x2) - R && x <= Math.max(x1, x2) + R && y >= Math.min(y1, y2) - R && y <= Math.max(y1, y2) + R) return { i: i, part: "body" }; continue; }
      if (d.type === "fib") { var fe = d.ext || 0, fl = fe === 1 || fe === 3 ? 0 : Math.min(x1, x2), fr = fe === 2 || fe === 3 ? paneW() : Math.max(x1, x2), fy = fibOn(d).map(function (l) { return p2y(fibP(d, d.p1, d.p2, l[0])); }).filter(function (v) { return v !== null; }).concat([y1, y2]); if (x >= fl - R && x <= fr + R && y >= Math.min.apply(null, fy) - R && y <= Math.max.apply(null, fy) + R) return { i: i, part: "body" }; continue; }
      if (segDist(x, y, x1, y1, x2, y2) < R) return { i: i, part: "body" };
    }
    return null;
  }
  function pos(e) { var r = box.getBoundingClientRect(); return { x: e.clientX - r.left - XO(), y: e.clientY - r.top }; }
  function newShape(type, tm, p) {
    if (/^ic\d+$/.test(type)) return { type: "emoji", t1: tm, p1: p, ch: ICH[+type.slice(2)] };
    if (/^qs\d+$/.test(type)) return { type: "emoji", t1: tm, p1: p, st: QS[+type.slice(2)][0] };
    if (SINGLE[type]) { var sd = { type: type, t1: tm, p1: p }; if (DSTY[type] && DSTY[type].color) return sd; if (type === "arrowup") sd.color = "#089981"; if (type === "arrowdown") sd.color = "#f23645"; if (type === "flag") sd.color = "#f23645"; return sd; }
    if (type === "long" || type === "short") {
      var span = raw.slice(-50), hi = Math.max.apply(null, span.map(function (b) { return b.high; })), lo = Math.min.apply(null, span.map(function (b) { return b.low; })), r = Math.max((hi - lo) * 0.25, p * 0.002), s = type === "long" ? 1 : -1;
      return { type: type, t1: tm, t2: tm + 16 * tf[1], p1: p, tp: p + s * 2 * r, sl: p - s * r };
    }
    return { type: type, t1: tm, p1: p, t2: tm, p2: p };
  }
  function lockChart(on) { chart.applyOptions({ handleScroll: !on, handleScale: !on }); }
  /* Touch drawing like TradingView mobile (Qazi 19 Dec 2026): with a drawing tool picked, the finger does not draw under itself.
     A crosshair sits ABOVE the finger and follows the finger's movement (like a trackpad), so the thumb never hides the point.
     Lift the finger = set the point there. A rectangle: drag to point 1, lift; drag to point 2, lift. A first plain tap only shows the crosshair. */
  var TC = null, tcS = null, tcTool = "", tcFresh = false;
  function tcSkip() { return tool === "cursor" || tool === "brush" || tool === "highlighter" || SET.tcur === false; }
  /* the point actually used: TC, or the nearest Open/High/Low/Close of the candle under it when within ~16px (touch drawing always snaps, like MT5 mobile) */
  var TP = null, tcSn = false, TCSNAP = false, TCZOOM = false; /* snap + zoom bubble turned off on Qazi's request (19 Dec 2026, "maza nahi aa raha"); set true to bring back */
  function tcSnap() { TP = TC; tcSn = false; if (!TC || !MAGT(tool) || !TCSNAP) return; var sv = magnet, sk = magKey; if (!magnet) magnet = 1; magKey = false; var r = null; try { r = snapQ(TC.x, TC.y, x2t(TC.x), y2p(TC.y)); } catch (x) {} magnet = sv; magKey = sk;
    if (r) { var sx = t2x(r.t), sy = p2y(r.p); if (sx !== null && sy !== null && Math.abs(sy - TC.y) <= 16 && Math.abs(sx - TC.x) <= 18) { TP = { x: sx, y: sy }; tcSn = true; } } }
  function tcEv(e) { var r = box.getBoundingClientRect(), P0 = TP || TC; return { button: 0, target: box, pointerType: "touchc", pointerId: e.pointerId, ctrlKey: false, metaKey: false, shiftKey: false, clientX: P0.x + r.left + XO(), clientY: P0.y + r.top, preventDefault: function () {}, stopPropagation: function () {} }; }
  /* first-time guide for touch drawing (shown once per device) */
  var TCG = { en: ["Drawing on a phone", "Put your finger anywhere and slide it.", "The blue circle above your finger moves with it.", "Lift your finger to set the point there.", "Got it"],
    ur: ["موبائل پر ڈرائنگ", "انگلی چارٹ پر کہیں بھی رکھ کر چلائیں۔", "انگلی سے اوپر والا نیلا دائرہ ساتھ چلے گا۔", "انگلی اٹھائیں، پوائنٹ وہیں لگ جائے گا۔", "سمجھ گیا"],
    hi: ["मोबाइल पर ड्रॉइंग", "उंगली चार्ट पर कहीं भी रखकर चलाएँ।", "उंगली के ऊपर वाला नीला गोला साथ चलेगा।", "उंगली उठाएँ, पॉइंट वहीं लग जाएगा।", "समझ गया"] };
  function tcGuide() { try { if (localStorage.getItem("qlc-tcg")) return; } catch (x) { return; } if (root.querySelector(".qlc-tcg")) return; var g = TCG[lang] || TCG.en, el = document.createElement("div"); el.className = "qlc-tcg"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", g[0]); if (lang === "ur") el.dir = "rtl";
    el.innerHTML = '<div class="dm" aria-hidden="true"><i class="rc"></i><i class="rg"></i><i class="fg"></i></div><b>' + g[0] + "</b><ol><li>" + g[1] + "</li><li>" + g[2] + "</li><li>" + g[3] + '</li></ol><button type="button">' + g[4] + "</button>";
    el.querySelector("button").addEventListener("click", function (ev) { ev.stopPropagation(); try { localStorage.setItem("qlc-tcg", "1"); } catch (x) {} el.remove(); });
    ["pointerdown", "pointerup", "pointermove"].forEach(function (k) { el.addEventListener(k, function (ev) { ev.stopPropagation(); }); }); box.appendChild(el); }
  function tcCross() { tcSnap(); try { var ct = chart.timeScale().coordinateToTime((TP || TC).x), cp = y2p((TP || TC).y); if (ct == null && raw.length) ct = raw[raw.length - 1].time; if (ct != null && cp != null) chart.setCrosshairPosition(cp, ct, cs); } catch (x) {} dirty = true; }
  box.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "touch" || tcSkip() || tcS) return;
    if (e.target.closest && e.target.closest(".qlc-ftb,.qlc-ftp,.qlc-cm,.qlc-favb,.qlc-note,.qlc-wl,.qlc-dlg,.qlc-mag,.qlc-tcg")) return;
    var q = pos(e); if (q.x < 0 || q.x > paneW() || q.y > paneH()) return;
    e.preventDefault(); e.stopImmediatePropagation(); cmClose();
    if (tcTool !== tool || !TC) { tcTool = tool; tcFresh = true; TC = { x: q.x, y: Math.max(10, q.y - 80) }; } else tcFresh = false;
    tcS = { id: e.pointerId, fx: q.x, fy: q.y, cx: TC.x, cy: TC.y, mv: false }; lockChart(true); try { box.setPointerCapture(e.pointerId); } catch (x) {} if (tcFresh) tcGuide(); if (TCZOOM) magStart(); tcCross();
  }, true);
  box.addEventListener("pointermove", function (e) {
    if (!tcS || e.pointerId !== tcS.id) return; e.preventDefault(); e.stopImmediatePropagation();
    var q = pos(e), dx = q.x - tcS.fx, dy = q.y - tcS.fy; if (Math.hypot(dx, dy) > 6) tcS.mv = true;
    TC = { x: Math.max(0, Math.min(paneW() - 1, tcS.cx + dx)), y: Math.max(0, Math.min(paneH() - 1, tcS.cy + dy)) }; pmH(tcEv(e)); tcCross();
  }, true);
  function tcUp(e) { if (!tcS || e.pointerId !== tcS.id) return; e.preventDefault(); e.stopImmediatePropagation(); var mv = tcS.mv; tcS = null; magEnd(); lastQ = null; tcSnap();
    if (e.type === "pointercancel") { lockChart(!!temp); return; }
    if (!mv && tcFresh && !temp) { tcCross(); lockChart(false); return; } /* first plain tap: only show where the crosshair is */
    tcFresh = false; pdH(tcEv(e)); if (temp) { delete temp._x; delete temp._y; lockChart(true); } else lockChart(false);
    if (tool === "cursor") { TC = null; TP = null; try { chart.clearCrosshairPosition(); } catch (x) {} } else tcCross(); }
  box.addEventListener("pointerup", tcUp, true); box.addEventListener("pointercancel", tcUp, true);
  var pdH, pmH;
  box.addEventListener("pointerdown", pdH = function (e) {
    if (e.button !== 0) return;
    if (e.target.closest && e.target.closest(".qlc-ftb,.qlc-ftp,.qlc-cm,.qlc-favb,.qlc-note,.qlc-wl,.qlc-dlg,.qlc-tcg")) return;
    cmClose();
    if ((fly && !fly.hidden) || (tfm && !tfm.hidden) || ((function () { var m = root.querySelector(".qlc-langm"); return !!(m && !m.hidden); })()) || (radEl && !radEl.hidden)) { /* a menu is open: this tap on the chart only closes it */
      e.preventDefault(); e.stopPropagation(); flyClose(); tfMenu(false); langClose(); radClose(); return; }
    var q = pos(e); if (q.x < 0 || q.x > paneW() || q.y > paneH()) return;
    var tm = x2t(q.x), p = y2p(q.y); if (tm === null || p === null) return;
    if (tool !== "cursor") {
      e.preventDefault(); e.stopPropagation(); magKey = !!(e.ctrlKey || e.metaKey); if (MAGT()) { var sq0 = snapQ(q.x, q.y, tm, p); if (sq0) { tm = sq0.t; p = sq0.p; } }
      if (NPTS[tool]) {
        if (temp && temp.pts) { temp.pts[temp.pts.length - 1] = { t: tm, p: p }; if (temp.pts.length >= NPTS[tool]) finT(); else temp.pts.push({ t: tm, p: p }); }
        else { temp = applyDef({ type: tool, pts: [{ t: tm, p: p }, { t: tm, p: p }] }); lockChart(true); if (NPTS[tool] === 2) { temp._x = q.x; temp._y = q.y; try { box.setPointerCapture(e.pointerId); } catch (x) {} } }
        dirty = true; return;
      }
      if (tool === "brush" || tool === "highlighter") { temp = applyDef({ type: tool, pts: [{ t: x2tf(q.x), p: y2p(q.y) }] }); if (temp.w === undefined) temp.w = 2; lockChart(true); try { box.setPointerCapture(e.pointerId); } catch (x) {} dirty = true; return; }
      if (tool === "text") { textIn(q, tm, p, -1); return; }
      if (temp) { temp.t2 = tm; temp.p2 = p; finT(); return; }
      var s = newShape(tool, tm, p);
      if (SINGLE[tool] || tool === "long" || tool === "short") { applyDef(s); snap(); drawings.push(s); sel = drawings.length - 1; saveDrawings(); if (TXT[tool]) textIn(q, 0, 0, sel, true); else afterDraw(); }
      else { temp = applyDef(s); temp._x = q.x; temp._y = q.y; lockChart(true); try { box.setPointerCapture(e.pointerId); } catch (x) {} if (e.pointerType === "touch") { magStart(); lastQ = q; magDraw(q); } }
      dirty = true; return;
    }
    var h = hit(q.x, q.y);
    if (h && cmode === "eraser") { e.preventDefault(); e.stopPropagation(); snap(); drawings.splice(h.i, 1); sel = -1; saveDrawings(); dirty = true; return; }
    if (h && (lockAll || drawings[h.i].lock)) { sel = h.i; dirty = true; return; }
    if (h && h.part === "body" && (e.ctrlKey || e.metaKey) && drawings[h.i] && !drawings[h.i].lock) { snap(); var cc0 = JSON.parse(JSON.stringify(drawings[h.i])); delete cc0.lock; drawings.push(cc0); h.i = drawings.length - 1; saveDrawings(); } /* Ctrl + drag = clone (TradingView) */
    if (h) { e.preventDefault(); e.stopPropagation(); sel = h.i; drag = { part: h.part, t: tm, p: p, o: JSON.parse(JSON.stringify(drawings[h.i])), all: JSON.parse(JSON.stringify(drawings)) }; if (h.part === "body") box.style.cursor = "grabbing"; lockChart(true); box.setPointerCapture(e.pointerId); if (e.pointerType === "touch") { magStart(); lastQ = q; magDraw(q); } }
    else sel = -1;
    dirty = true;
  }, true);
  box.addEventListener("pointermove", pmH = function (e) {
    var q = pos(e), tm = x2t(q.x), p = y2p(q.y); if (tm === null || p === null) return;
    mq = q; if (cmode === "demo" && tool === "cursor") dirty = true;
    magKey = !!(e.ctrlKey || e.metaKey) && !(drag && drag.part === "body"); magPt = null;
    if (((temp && MAGT(temp.type)) || (drag && drag.part !== "body") || (!temp && !drag && tool !== "cursor" && MAGT(tool)))) { var sq = snapQ(q.x, q.y, tm, p); if (sq) { if (temp || drag) { tm = sq.t; p = sq.p; } magPt = sq; } if (!temp && !drag) dirty = true; }
    if (magOn) lastQ = q;
    if (temp) {
      if (temp.type === "brush" || temp.type === "highlighter") { var lp = temp.pts[temp.pts.length - 1], lx = t2x(lp.t), ly = p2y(lp.p); if (lx === null || ly === null || Math.hypot(q.x - lx, q.y - ly) > 2) temp.pts.push({ t: x2tf(q.x), p: y2p(q.y) }); }
      else if (temp.pts) temp.pts[temp.pts.length - 1] = { t: tm, p: p };
      else { temp.t2 = tm; temp.p2 = p; }
      dirty = true; return;
    }
    if (drag) {
      if (!drag.sn) { drag.sn = 1; undoS.push(JSON.stringify(drag.all)); redoS = []; }
      var d = drawings[sel], o = drag.o, dt = tm - drag.t, dp = p - drag.p;
      /* move the whole drawing by BARS, not seconds (TradingView): seconds broke across weekend gaps and past the last candle, so the shape jumped / changed width (Qazi 19 Dec 2026) */
      if (drag.part === "body") { var l0 = t2l(drag.t), l1 = t2l(tm), dl = l0 === null || l1 === null ? null : l1 - l0, mvT = function (t0) { if (dl === null) return t0 + dt; var lg = t2l(t0); if (lg === null) return t0 + dt; var r = l2t(Math.round((lg + dl) * 1000) / 1000); return r === null ? t0 + dt : r; };
        ["t1", "t2"].forEach(function (k) { if (o[k] !== undefined) d[k] = mvT(o[k]); }); ["p1", "p2", "tp", "sl"].forEach(function (k) { if (o[k] !== undefined) d[k] = o[k] + dp; }); if (o.pts) d.pts = o.pts.map(function (v) { return { t: mvT(v.t), p: v.p + dp }; }); }
      else if (drag.part.charAt(0) === "v") { d.pts[+drag.part.slice(1)] = { t: tm, p: p }; }
      else if (drag.part === "p1") { d.t1 = tm; d.p1 = p; } else if (drag.part === "p2") { d.t2 = tm; d.p2 = p; }
      else if (drag.part === "c12") { d.t1 = tm; d.p2 = p; } else if (drag.part === "c21") { d.t2 = tm; d.p1 = p; }
      else if (drag.part === "et1") d.t1 = tm; else if (drag.part === "et2") d.t2 = tm; else if (drag.part === "ep1") d.p1 = p; else if (drag.part === "ep2") d.p2 = p;
      else if (drag.part === "tp" || drag.part === "sl") { /* like TradingView: target and stop stop at the entry, they never cross to the other side */
        var tk = Math.pow(10, -DP()), up = (d.type === "long") === (drag.part === "tp"); d[drag.part] = up ? Math.max(p, d.p1 + tk) : Math.min(p, d.p1 - tk); }
      else if (drag.part === "edge") { d.t2 = Math.max(tm, d.t1 + tf[1]); }
      else if (drag.part === "esz") { var ea2 = SP(d.t1, d.p1); if (ea2) d.sz = Math.round(Math.max(12, Math.min(200, (d.st && d.st !== "logo" ? Math.abs(q.y - ea2.y) : Math.max(Math.abs(q.x - ea2.x), Math.abs(q.y - ea2.y))) / 0.68))); }
      else if (drag.part === "entry") { var tk2 = Math.pow(10, -DP()), lo = Math.min(d.tp, d.sl) + tk2, hi = Math.max(d.tp, d.sl) - tk2; d.p1 = lo <= hi ? Math.max(lo, Math.min(hi, p)) : (lo + hi) / 2; d.t1 = Math.min(tm, d.t2 - tf[1]); }
      if (drag.part !== "body" && drag.part !== "esz") { /* keep the crosshair line and its price label on the price scale while dragging, so you see the exact level */
        try { var cp = drag.part === "tp" ? d.tp : drag.part === "sl" ? d.sl : drag.part === "entry" ? d.p1 : p, ct = chart.timeScale().coordinateToTime(q.x); if (ct == null && raw.length) ct = raw[raw.length - 1].time; if (ct != null) chart.setCrosshairPosition(cp, ct, cs); } catch (x) {} }
      dirty = true; return;
    }
    if (tool === "cursor") { var hh = hit(q.x, q.y); box.style.cursor = !hh ? "" : cmode === "eraser" ? "pointer" : curFor(hh);
      var nh = hh ? hh.i : -1; if (nh !== HOV) { HOV = nh; dirty = true; } }
  }, true);
  function endDrag(e) {
    if (temp && (temp.type === "brush" || temp.type === "highlighter")) { if (temp.pts.length > 1) finT(); else { temp = null; lockChart(false); } magEnd(); lastQ = null; return; }
    if (temp && e && temp._x !== undefined) { /* drag to draw (mouse or finger): release to finish; a plain click waits for a 2nd click */
      var q = pos(e); if (Math.hypot(q.x - temp._x, q.y - temp._y) > 12) finT();
    }
    magEnd(); lastQ = null;
    if (drag) { if (box.style.cursor === "grabbing") box.style.cursor = "grab"; if (drag.part !== "body" && e && e.pointerType === "touch") { try { chart.clearCrosshairPosition(); } catch (x) {} } drag = null; saveDrawings(); lockChart(false); }
  }
  box.addEventListener("pointerup", endDrag, true); box.addEventListener("pointercancel", endDrag, true);
  document.addEventListener("keydown", function (e) {
    if (e.target && /input|select|textarea/i.test(e.target.tagName)) return;
    if (!dlg.hidden) { if (e.key === "Escape") setClose(false); return; }
    if (!odlg.hidden) { if (e.key === "Escape") odlg.hidden = true; return; }
    if (e.key === "Escape") cmClose();
    if (!sym.tv && (e.ctrlKey || e.metaKey) && !e.altKey) { if (e.code === "KeyZ") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); return; } if (e.code === "KeyY") { e.preventDefault(); redo(); return; }
      if (e.code === "KeyC" && sel >= 0 && drawings[sel]) { clip = JSON.stringify(drawings[sel]); return; } if (e.code === "KeyV" && clip) { e.preventDefault(); paste(); return; } }
    if (e.code === "KeyS" && !sym.tv) { if ((e.ctrlKey || e.metaKey) && e.altKey && !e.shiftKey) { e.preventDefault(); snapAct("dl"); return; } if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey) { e.preventDefault(); snapAct("cp"); return; } if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); snapAct("link"); return; } }
    if (!sym.tv && hotkey(e)) return;
    if (!sym.tv && e.altKey && !e.ctrlKey && !e.metaKey) {
      var AK = { KeyT: "trend", KeyH: "hline", KeyJ: "hray", KeyV: "vline", KeyF: "fib", KeyC: "crossline", KeyN: "note" };
      if (AK[e.code]) { e.preventDefault(); setTool(AK[e.code]); return; }
      if (e.code === "KeyR") { e.preventDefault(); resetView(); return; }
      if (e.code === "KeyA") { e.preventDefault(); addAlertAt(mq ? y2p(mq.y) : (raw.length ? raw[raw.length - 1].close + off : null)); return; }
      if (e.code === "KeyI") { e.preventDefault(); SET.inv = !SET.inv; saveSet(); applySettings(); fullData(); return; }
      if (e.code === "KeyL") { e.preventDefault(); SET.mode = SET.mode === "1" ? "0" : "1"; saveSet(); applySettings(); fullData(); return; }
    }
    if ((e.key === "Delete" || e.key === "Backspace") && sel >= 0) { snap(); drawings.splice(sel, 1); sel = -1; saveDrawings(); dirty = true; e.preventDefault(); }
    if (e.key === "Escape") { if (temp && temp.pts && temp.pts.length > 2 && NPTS[temp.type]) { temp.pts.pop(); finT(); return; } temp = null; sel = -1; flyClose(); setTool("cursor"); lockChart(false); dirty = true; }
  });


  /* ---------- keyboard shortcuts: everything TradingView has on the chart, plus QFT extras ----------
     Ctrl+K command search, Ctrl+/ or ? shortcut list, type a letter = symbol search, type a number = timeframe, arrows move the chart or the selected drawing. */
  var HK = [
    ["General", [["Ctrl+K", "Search anything: tools, timeframes, symbols, actions", 0], ["Ctrl+/  or  ?", "Show all keyboard shortcuts", 0], ["/", "Indicators", 0], ["A–Z (start typing)", "Change symbol", 0], ["0–9  or  ,", "Change timeframe (15 = 15m, 4h, 1D, 1W …)", 0], [".", "Load / save chart layout", 0], ["Ctrl+S", "Save chart layout", 0], ["Ctrl+Z / Ctrl+Y", "Undo / redo", 0], ["Alt+A", "Add alert", 0], ["Alt+W", "Add symbol to watchlist", 0], ["Space / Shift+Space", "Next / previous watchlist symbol", 0], ["Esc", "Cancel tool, close menus", 0]]],
    ["Chart view", [["← / →", "Move chart one bar", 0], ["Ctrl+← / Ctrl+→", "Move chart further", 0], ["Alt+Shift+← / →", "Jump to first / last bar", 0], ["Ctrl+↑ / Ctrl+↓", "Zoom in / out", 0], ["Alt+R", "Reset chart view", 0], ["Alt+G", "Go to date", 0], ["Alt+I", "Invert price scale", 0], ["Alt+L", "Log scale on / off", 0], ["Alt+P", "Percent scale on / off", 0], ["Alt+Enter  or  Shift+F", "Full screen", 0], ["Alt+Shift+K", "Dark / light theme", 1], ["Alt+D", "Data window", 1]]],
    ["Drawing", [["Alt+T", "Trend line", 0], ["Alt+H", "Horizontal line", 0], ["Alt+J", "Horizontal ray", 0], ["Alt+V", "Vertical line", 0], ["Alt+C", "Cross line", 0], ["Alt+F", "Fib retracement", 0], ["Alt+Shift+R", "Rectangle", 0], ["Alt+N", "Note", 0], ["Alt+Shift+T", "Text", 1], ["Alt+Shift+B", "Long position", 1], ["Alt+Shift+S", "Short position", 1], ["Alt+M", "Magnet on / off", 1], ["Hold Ctrl", "Magnet on / off while you place a point", 0], ["Ctrl+C / Ctrl+V", "Copy / paste drawing", 0], ["Ctrl+D", "Clone selected drawing", 1], ["Arrows (drawing selected)", "Nudge drawing (Shift = bigger step)", 0], ["Delete / Backspace", "Remove selected drawing", 0], ["Ctrl+Alt+H", "Hide / show all drawings", 0], ["Alt+Shift+L", "Lock / unlock all drawings", 1]]],
    ["Snapshot", [["Ctrl+Alt+S", "Download chart image", 0], ["Ctrl+Shift+S", "Copy chart image", 0], ["Alt+S", "Copy chart link", 0]]]];
  var hkSt = document.createElement("style"); hkSt.textContent =
    "#qlc .qlc-kd{position:absolute;inset:0;z-index:60;display:flex;align-items:flex-start;justify-content:center;padding-top:8vh;background:rgba(0,0,0,.35)}#qlc .qlc-kd[hidden]{display:none}" +
    "#qlc .qlc-kb{width:min(620px,94%);max-height:76vh;display:flex;flex-direction:column;background:var(--qlc-bg,#fff);color:var(--qlc-fg,#131722);border-radius:10px;box-shadow:0 12px 40px rgba(0,0,0,.35);overflow:hidden;font:14px 'Source Sans 3',Arial,sans-serif}" +
    "#qlc .qlc-kb.dk{--qlc-bg:#1e222d;--qlc-fg:#d1d4dc;--qlc-ln:#2a2e39;--qlc-hv:#2a2e39;--qlc-mu:#868993}#qlc .qlc-kb{--qlc-ln:#e0e3eb;--qlc-hv:#f0f3fa;--qlc-mu:#6a6d78}" +
    "#qlc .qlc-kb header{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid var(--qlc-ln)}#qlc .qlc-kb header b{font-size:16px;flex:1}#qlc .qlc-kb header button{background:none;border:0;color:inherit;font-size:20px;cursor:pointer;line-height:1}" +
    "#qlc .qlc-kb input{margin:10px 14px;padding:9px 11px;border:1px solid var(--qlc-ln);border-radius:6px;background:transparent;color:inherit;font:inherit;outline:none}#qlc .qlc-kb input:focus{border-color:#2962ff}" +
    "#qlc .qlc-kl{overflow:auto;padding:0 6px 10px}#qlc .qlc-kl p{margin:10px 8px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--qlc-mu)}" +
    "#qlc .qlc-kl .r{display:flex;align-items:center;gap:10px;width:100%;padding:7px 8px;border:0;border-radius:6px;background:none;color:inherit;font:inherit;text-align:left;cursor:default}#qlc .qlc-kl button.r{cursor:pointer}#qlc .qlc-kl .r.on,#qlc .qlc-kl button.r:hover{background:var(--qlc-hv)}" +
    "#qlc .qlc-kl .r span{flex:1}#qlc .qlc-kl kbd{font:12px ui-monospace,Consolas,monospace;padding:2px 6px;border:1px solid var(--qlc-ln);border-radius:4px;white-space:nowrap;color:var(--qlc-mu)}#qlc .qlc-kl i{font-style:normal;font-size:10px;font-weight:700;color:#b8860b;border:1px solid #b8860b;border-radius:3px;padding:0 4px}" +
    "#qlc .qlc-tfin{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);z-index:61;padding:14px 20px;border-radius:10px;background:var(--qlc-bg,#fff);color:var(--qlc-fg,#131722);box-shadow:0 10px 30px rgba(0,0,0,.3);font:700 26px 'Source Sans 3',Arial;text-align:center;min-width:150px}#qlc .qlc-tfin small{display:block;font:500 12px 'Source Sans 3',Arial;opacity:.7;margin-top:4px}#qlc .qlc-tfin.dk{--qlc-bg:#1e222d;--qlc-fg:#d1d4dc}";
  document.head.appendChild(hkSt);
  var kd = document.createElement("div"); kd.className = "qlc-kd"; kd.hidden = true; root.appendChild(kd);
  var kdItems = [], kdSel = 0, kdMode = "";
  function kdClose() { kd.hidden = true; kdMode = ""; }
  function kdList(qv) { var L = kd.querySelector(".qlc-kl"), w = String(qv || "").toLowerCase().trim(), h = [], n = 0;
    if (kdMode === "help") { HK.forEach(function (g) { var rows = g[1].filter(function (r) { return !w || (r[0] + " " + r[1]).toLowerCase().indexOf(w) >= 0; }); if (!rows.length) return; h.push("<p>" + g[0] + "</p>"); rows.forEach(function (r) { h.push('<div class="r"><span>' + r[1] + (r[2] ? " <i>QFT</i>" : "") + "</span><kbd>" + r[0] + "</kbd></div>"); }); }); L.innerHTML = h.join("") || '<p>No match</p>'; return; }
    kdItems = cmdAll().filter(function (c) { return !w || w.split(/\s+/).every(function (x) { return c[1].toLowerCase().indexOf(x) >= 0 || c[0].toLowerCase().indexOf(x) >= 0; }); }).slice(0, 60); kdSel = 0; var last = "";
    kdItems.forEach(function (c, i) { if (c[0] !== last) { h.push("<p>" + c[0] + "</p>"); last = c[0]; } h.push('<button type="button" class="r' + (i === 0 ? " on" : "") + '" data-ki="' + i + '"><span>' + c[1] + "</span>" + (c[2] ? "<kbd>" + c[2] + "</kbd>" : "") + "</button>"); n++; });
    L.innerHTML = h.join("") || "<p>No match</p>"; }
  function kdOpen(mode) { kdMode = mode; kd.innerHTML = '<div class="qlc-kb' + (dark() ? " dk" : "") + '" role="dialog" aria-label="' + (mode === "help" ? "Keyboard shortcuts" : "Search") + '"><header><b>' + (mode === "help" ? "Keyboard shortcuts" : "Search tools, timeframes, symbols, actions") + '</b><button type="button" data-kx aria-label="Close">×</button></header><input type="search" placeholder="' + (mode === "help" ? "Search shortcuts…" : "Type: fib, 4h, gold, snapshot, log…") + '"><div class="qlc-kl"></div></div>';
    kd.hidden = false; kdList(""); var i = kd.querySelector("input"); setTimeout(function () { i.focus(); }, 0); }
  kd.addEventListener("click", function (e) { if (e.target === kd || e.target.closest("[data-kx]")) { kdClose(); return; } var b = e.target.closest("[data-ki]"); if (b) { var c = kdItems[+b.getAttribute("data-ki")]; kdClose(); if (c) c[3](); } });
  kd.addEventListener("input", function (e) { if (e.target.tagName === "INPUT") kdList(e.target.value); });
  kd.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") { kdClose(); return; } if (kdMode !== "cmd") return; var bs = kd.querySelectorAll("[data-ki]");
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!bs.length) return; kdSel = (kdSel + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length; bs.forEach(function (b, i) { b.classList.toggle("on", i === kdSel); }); bs[kdSel].scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter") { e.preventDefault(); var c = kdItems[kdSel]; kdClose(); if (c) c[3](); } });
  function actBtn(a) { var b = root.querySelector('[data-act="' + a + '"]'); if (b) b.click(); }
  function setMode(m) { SET.mode = String(+SET.mode === m ? 0 : m); saveSet(); applySettings(); fullData(); toastMsg({ 1: "Log scale", 2: "Percent scale" }[m] + (+SET.mode === m ? " on" : " off")); }
  function goTf(t2) { if (!t2) return false; if (t2[0] !== tf[0]) { tf = t2; store("qlc-tf", tf[0]); load(); } return true; }
  function wlAddCur() { if (WL.indexOf(sym.id) >= 0) toastMsg(symLbl(sym.id) + " is already in your watchlist."); else { WL.push(sym.id); wlSave(); toastMsg(symLbl(sym.id) + " added to your watchlist."); } if (!wlOpen) wlToggle(true); }
  function wlStep(d) { if (!WL.length) return; var i = WL.indexOf(sym.id), n = WL[(i + d + WL.length) % WL.length]; if (i < 0) n = WL[0]; if (n && n !== sym.id && findSym(n)) choose(n); }
  function layBtn() { return root.querySelector('[data-act="lay"]'); }
  function cmdAll() { var A = [];
    var act = function (n, k, f) { A.push(["Actions", n, k, f]); };
    act("Take snapshot (download image)", "Ctrl+Alt+S", function () { snapAct("dl"); }); act("Copy chart image", "Ctrl+Shift+S", function () { snapAct("cp"); }); act("Copy chart link", "Alt+S", function () { snapAct("link"); });
    act("Share chart on WhatsApp", "", function () { snapAct("wa"); }); act("Share chart on Facebook", "", function () { snapAct("fb"); });
    act("Add indicator", "/", function () { sdOpenList(); }); act("Add alert", "Alt+A", function () { addAlertAt(raw.length ? raw[raw.length - 1].close + off : null); }); act("Add symbol to watchlist", "Alt+W", wlAddCur);
    act("Reset chart view", "Alt+R", resetView); act("Go to date", "Alt+G", function () { var b = root.querySelector('[data-bb="goto"]'); if (b) gotoOpen(b); });
    act("Invert price scale", "Alt+I", function () { SET.inv = !SET.inv; saveSet(); applySettings(); fullData(); }); act("Log scale on / off", "Alt+L", function () { setMode(1); }); act("Percent scale on / off", "Alt+P", function () { setMode(2); });
    act("Full screen", "Shift+F", function () { actBtn("full"); }); act(dark() ? "Light theme" : "Dark theme", "Alt+Shift+K", themeToggle); act("Chart layouts (load / save)", ".", function () { var b = layBtn(); if (b) b.click(); });
    act("Hide / show all drawings", "Ctrl+Alt+H", function () { actBtn("hideall"); }); act("Lock / unlock all drawings", "Alt+Shift+L", function () { actBtn("lockall"); }); act("Magnet on / off", "Alt+M", function () { actBtn("magnet"); });
    act("Settings", "", function () { setOpen("symbol"); }); act("Data window", "Alt+D", function () { dwToggle(); }); act("Economic events (news) settings", "", function () { setOpen("events"); }); act("Keyboard shortcuts", "Ctrl+/", function () { kdOpen("help"); });
    TFS.forEach(function (x) { A.push(["Timeframe", x[5] + " (" + x[2] + ")", "", function () { goTf(x); }]); });
    Object.keys(TNAME).forEach(function (k) { A.push(["Drawing tools", TNAME[k], TSC[k] || "", function () { setTool(k); }]); });
    SYMS.concat(TVSYMS).forEach(function (x) { A.push(["Symbols", symLbl(x.id) + (x.name ? " — " + x.name : ""), "", function () { choose(x.id); }]); });
    return A; }
  /* type a number = timeframe (TradingView style): 15 → 15m, 4h, 1d, 1w, 30s … Enter applies (or wait a moment) */
  var tfin = null, tfBuf = "", tfT = 0;
  function tfParse(v) { var m = /^(\d+)\s*([smhdwMy]?)$/i.exec(v.trim()); if (!m) return null; var n = +m[1], u = m[2]; if (!n) return null;
    var sec = u === "" ? n * 60 : u === "s" || u === "S" ? n : u === "m" ? n * 60 : u === "h" || u === "H" ? n * 3600 : u === "d" || u === "D" ? n * 86400 : u === "w" || u === "W" ? n * 604800 : u === "M" ? n * 2629800 : n * 31557600;
    if (u === "M" || u === "y" || u === "Y") return TFS.filter(function (x) { return x[0] === n + (u === "M" ? "M" : "Y"); })[0] || null;
    return TFS.filter(function (x) { return x[1] === sec && !x[4]; })[0] || null; }
  function tfShow() { if (!tfin) { tfin = document.createElement("div"); tfin.className = "qlc-tfin"; root.appendChild(tfin); } var t2 = tfParse(tfBuf); tfin.className = "qlc-tfin" + (dark() ? " dk" : ""); tfin.hidden = false;
    tfin.innerHTML = tfBuf + "<small>" + (t2 ? t2[5] + " · Enter" : "Timeframe: 15, 4h, 1d, 1w") + "</small>"; clearTimeout(tfT); tfT = setTimeout(tfDone, 2200); }
  function tfDone(cancel) { clearTimeout(tfT); var t2 = cancel ? null : tfParse(tfBuf); if (tfin) tfin.hidden = true; var had = tfBuf; tfBuf = ""; if (!cancel && had && !t2) toastMsg('Timeframe "' + had + '" is not available. Try 1, 5, 15, 1h, 4h, 1d, 1w.'); goTf(t2); }
  function nudge(dx, dy) { var d = drawings[sel]; if (!d || d.lock) return; snap(); var dp = dy ? Math.abs(y2p(0) - y2p(1)) * dy : 0, dt = dx * tf[1];
    ["1", "2", "3"].forEach(function (k) { if (d["t" + k] !== undefined) d["t" + k] += dt; if (d["p" + k] !== undefined) d["p" + k] -= dp; }); if (d.pts) d.pts.forEach(function (v) { v.t += dt; v.p -= dp; }); saveDrawings(); dirty = true; }
  function hotkey(e) {
    var C = e.ctrlKey || e.metaKey, A = e.altKey, S = e.shiftKey, k = e.code, ts = chart.timeScale();
    if (tfBuf) { if (e.key === "Enter") { e.preventDefault(); tfDone(); return true; } if (e.key === "Escape") { tfDone(true); return true; } if (e.key === "Backspace") { e.preventDefault(); tfBuf = tfBuf.slice(0, -1); if (tfBuf) tfShow(); else tfDone(true); return true; }
      if (!C && !A && /^[0-9smhdwMyHDWS]$/.test(e.key)) { e.preventDefault(); tfBuf += e.key; tfShow(); return true; } }
    if (C && !A && (k === "KeyK")) { e.preventDefault(); kdOpen("cmd"); return true; }
    if ((C && !A && (k === "Slash" || e.key === "/")) || (!C && !A && e.key === "?")) { e.preventDefault(); kdOpen("help"); return true; }
    if (C && !A && !S && k === "KeyS") { e.preventDefault(); var lb = layBtn(); if (lb) { lb.click(); setTimeout(function () { var i = lpop.querySelector('.qlc-lrow input'); if (i) i.focus(); }, 30); } saveDrawings(); return true; }
    if (C && !A && !S && k === "KeyD" && sel >= 0) { e.preventDefault(); cloneD(sel); return true; }
    if (C && A && !S && k === "KeyH") { e.preventDefault(); actBtn("hideall"); return true; }
    if (A && S && !C) {
      var AS = { KeyR: "rect", KeyT: "text", KeyB: "long", KeyS: "short" }; if (AS[k]) { e.preventDefault(); setTool(AS[k]); return true; }
      if (k === "KeyL") { e.preventDefault(); actBtn("lockall"); return true; } if (k === "KeyK") { e.preventDefault(); themeToggle(); return true; }
      if (k === "ArrowLeft") { e.preventDefault(); if (raw.length) ts.scrollToPosition(-(raw.length - 1) + 5, false); return true; } if (k === "ArrowRight") { e.preventDefault(); ts.scrollToRealTime(); return true; } }
    if (A && !C && !S) {
      if (k === "KeyG") { e.preventDefault(); var gb = root.querySelector('[data-bb="goto"]'); if (gb) { if (gotoPop.hidden) gotoOpen(gb); else gotoPop.hidden = true; } return true; }
      if (k === "KeyP") { e.preventDefault(); setMode(2); return true; } if (k === "KeyW") { e.preventDefault(); wlAddCur(); return true; } if (k === "KeyM") { e.preventDefault(); actBtn("magnet"); return true; } if (k === "KeyD") { e.preventDefault(); dwToggle(); return true; }
      if (e.key === "Enter") { e.preventDefault(); actBtn("full"); return true; } }
    if (C || A) { if (C && !A && (k === "ArrowLeft" || k === "ArrowRight")) { e.preventDefault(); var vr = ts.getVisibleLogicalRange(), stp = vr ? Math.max(5, Math.round((vr.to - vr.from) / 4)) : 20; ts.scrollToPosition(ts.scrollPosition() + (k === "ArrowLeft" ? -stp : stp), true); return true; }
      if (C && !A && (k === "ArrowUp" || k === "ArrowDown")) { e.preventDefault(); var bsp = ts.options().barSpacing || 6; ts.applyOptions({ barSpacing: Math.max(0.5, Math.min(60, k === "ArrowUp" ? bsp * 1.25 : bsp / 1.25)) }); return true; }
      return false; }
    /* plain keys */
    if (/^Arrow/.test(k)) { if (sel >= 0 && drawings[sel]) { e.preventDefault(); var big = S ? 10 : 1; nudge(k === "ArrowLeft" ? -big : k === "ArrowRight" ? big : 0, k === "ArrowUp" ? 2 * big : k === "ArrowDown" ? -2 * big : 0); return true; }
      if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); ts.scrollToPosition(ts.scrollPosition() + (k === "ArrowLeft" ? -1 : 1), false); return true; } return false; }
    if (S && k === "KeyF") { e.preventDefault(); actBtn("full"); return true; }
    if (k === "Space" && wlOpen && WL.length) { e.preventDefault(); wlStep(S ? -1 : 1); return true; }
    if (e.key === "/") { e.preventDefault(); sdOpenList(); return true; }
    if (e.key === ".") { e.preventDefault(); var b2 = layBtn(); if (b2) b2.click(); return true; }
    if (/^[0-9,]$/.test(e.key)) { e.preventDefault(); if (e.key !== ",") { tfBuf = e.key; tfShow(); } else kdOpen("cmd"); return true; }
    if (/^[a-zA-Z]$/.test(e.key) && !S) { e.preventDefault(); openPick(true); q.value = e.key.toUpperCase(); renderList(); return true; }
    return false; }

  /* ---------- Data Window (TradingView): every value at the cursor: OHLC, change, volume and each indicator line ---------- */
  var dwOpen = store("qlc-dwopen") === "1", dwI = -1, dwRaf = 0;
  var dwp = document.createElement("aside"); dwp.className = "qlc-wl qlc-dw"; dwp.setAttribute("aria-label", "Data window"); dwp.hidden = true; $(".qlc-body").appendChild(dwp);
  (function () { var st = document.createElement("style"); st.textContent = "#qlc .qlc-dw .qlc-dwb{overflow:auto;padding:4px 0 10px}#qlc .qlc-dw h4{margin:10px 12px 4px;font:600 12px var(--f-body);color:var(--ink);display:flex;align-items:center;gap:6px}#qlc .qlc-dw h4 i{width:8px;height:8px;border-radius:50%;flex:none}#qlc .qlc-dw .rw{display:flex;justify-content:space-between;gap:10px;padding:2px 12px 2px 26px;font:400 12.5px var(--f-body);color:var(--muted,#787b86)}#qlc .qlc-dw .rw b{font-weight:600;color:var(--ink);font-variant-numeric:tabular-nums}#qlc .qlc-dw .rw b.up{color:#089981}#qlc .qlc-dw .rw b.dn{color:#f23645}#qlc .qlc-dw .qlc-dwt{padding:6px 12px;font:600 12px var(--f-body);color:var(--muted,#787b86);border-bottom:1px solid var(--line)}"; document.head.appendChild(st); })();
  function dwToggle(on) { dwOpen = on === undefined ? !dwOpen : on; store("qlc-dwopen", dwOpen ? "1" : "0"); if (dwOpen && typeof wlOpen !== "undefined" && wlOpen) wlToggle(false); dwp.hidden = !dwOpen; if (dwOpen) dwRender();
    root.querySelectorAll('[data-rs="dw"]').forEach(function (b) { b.classList.toggle("on2", dwOpen); }); }
  function rawIdxAt(t) { var lo = 0, hi = raw.length - 1; if (hi < 0 || t < raw[0].time) return -1; while (lo < hi) { var m = (lo + hi + 1) >> 1; if (raw[m].time <= t) lo = m; else hi = m - 1; } return lo; }
  function dwRender() { if (!dwOpen || dwp.hidden) return; var n = raw.length; if (!n) { dwp.innerHTML = '<div class="qlc-wlh"><b>Data window</b><span><button type="button" data-dw="x" aria-label="Close">×</button></span></div>'; return; }
    var i = dwI >= 0 && dwI < n ? dwI : n - 1, b = raw[i], pv = i > 0 ? raw[i - 1] : null, o = b.open + off, h = b.high + off, l = b.low + off, c = b.close + off, ch = pv ? c - (pv.close + off) : 0, chp = pv ? ch / (pv.close + off) * 100 : 0, cl = ch > 0 ? "up" : ch < 0 ? "dn" : "";
    var dt = ""; try { dt = new Date(b.time * 1000).toLocaleString("en-GB", { timeZone: tz, weekday: "short", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: SET.h12 === "1" }); } catch (e) { dt = new Date(b.time * 1000).toUTCString(); }
    var row = function (k, v, c2) { return '<div class="rw"><span>' + k + "</span><b" + (c2 ? ' class="' + c2 + '"' : "") + ">" + v + "</b></div>"; };
    var h2 = '<div class="qlc-wlh"><b>Data window</b><span><button type="button" data-dw="x" title="Hide data window" aria-label="Hide data window">×</button></span></div><div class="qlc-dwt">' + dt + "</div><div class=\"qlc-dwb\">" +
      '<h4><i style="background:' + (c >= o ? "#089981" : "#f23645") + '"></i>' + symLbl(sym.id) + " · " + tf[2] + "</h4>" + row("Open", fmt(o)) + row("High", fmt(h)) + row("Low", fmt(l)) + row("Close", fmt(c), cl) + (SET.dwX !== false ? row("Change", (ch > 0 ? "+" : "") + fmt(ch) + " (" + (ch > 0 ? "+" : "") + chp.toFixed(2) + "%)", cl) + row("Range (H − L)", fmt(h - l)) : "") + (b.vol && SET.dwV !== false ? row("Volume", Math.round(b.vol).toLocaleString("en-US")) : "");
    if (SET.dwI !== false) STD.forEach(function (s0) { var d = SDEF[s0.t], r = stRes[s0.u]; if (!d || !r || s0.hid) return; var lines = [];
      d.o.forEach(function (pl) { var a = r[pl[0]]; if (pl[4] === "z" || !Array.isArray(a)) return; var v = a[i]; if (v === null || v === undefined || (typeof v === "number" && !isFinite(v))) v = null;
        lines.push(row(pl[1], v === null ? "∅" : typeof v === "number" ? (Math.abs(v) >= 1000 || /^(close|open|high|low|ma|ema|sma|basis|upper|lower|mid|vwap|st|sar|line|plot)/i.test(pl[0]) ? fmt(v) : (+v.toFixed(Math.abs(v) < 1 ? 4 : 2)).toString()) : String(v))); });
      if (lines.length) h2 += '<h4><i style="background:' + ((s0.c && s0.c[0]) || (d.o[0] && d.o[0][2]) || "#2962ff") + '"></i>' + stName(s0) + "</h4>" + lines.join(""); });
    dwp.innerHTML = h2 + "</div>"; }
  dwp.addEventListener("click", function (e) { if (e.target.closest('[data-dw="x"]')) dwToggle(false); });
  chart.subscribeCrosshairMove(function (pr) { var i = -1; if (pr && pr.time !== undefined && pr.point) i = rawIdxAt(typeof pr.time === "number" ? pr.time : -1); dwI = i;
    if (SLOT) { if (pr && pr.time !== undefined && pr.point) gsSend({ k: "xh", t: pr.time }); else gsSend({ k: "xh0" }); }
    if (dwOpen && !dwRaf) dwRaf = requestAnimationFrame(function () { dwRaf = 0; dwRender(); }); });
  setInterval(function () { if (dwOpen && dwI < 0) dwRender(); }, 1500);
  if (dwOpen) setTimeout(function () { dwToggle(true); }, 300);

  /* ---------- Economic events on the chart (from our forex calendar): flags under the candles, hover / tap for details ---------- */
  var EVD = null, evHit = [], evAt = 0, evTip = null;
  function evLoad() { if (Date.now() - evAt < 60000 && EVD) return; evAt = Date.now(); fetch("/data/calendar.json", { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) { EVD = (j && j.events) || []; dirty = true; }).catch(function () {}); }
  function evAny() { return !!(SET.evH || SET.evM || SET.evL); }
  if (evAny()) evLoad(); setInterval(function () { if (evAny()) { evAt = 0; evLoad(); } }, 30 * 60000);
  function evCcy() { var id = String(sym.id).toUpperCase().replace(/SPOT$|\.[A-Z]+$/, ""), L = ["USD", "EUR", "GBP", "JPY", "CAD", "AUD", "NZD", "CHF", "CNY"], out = { ALL: 1 };
    [id.slice(0, 3), id.slice(3, 6)].forEach(function (c) { if (L.indexOf(c) >= 0) out[c] = 1; });
    if (Object.keys(out).length === 1 || /^(XAU|XAG|BTC|ETH|US30|NAS|SPX|US500|USOIL|WTI|DXY)/.test(id)) out.USD = 1; return out; }
  var EVC = { H: "#f23645", M: "#ff9800", L: "#787b86" };
  /* small country flags (own SVG, no outside images; Windows cannot show flag emojis) */
  var FLG = { USD: '<rect width="30" height="20" fill="#fff"/><g fill="#b22234"><rect width="30" height="1.54"/><rect y="3.08" width="30" height="1.54"/><rect y="6.15" width="30" height="1.54"/><rect y="9.23" width="30" height="1.54"/><rect y="12.31" width="30" height="1.54"/><rect y="15.38" width="30" height="1.54"/><rect y="18.46" width="30" height="1.54"/></g><rect width="13" height="10.77" fill="#3c3b6e"/><g fill="#fff"><circle cx="2.5" cy="2.2" r=".7"/><circle cx="6.5" cy="2.2" r=".7"/><circle cx="10.5" cy="2.2" r=".7"/><circle cx="4.5" cy="5.4" r=".7"/><circle cx="8.5" cy="5.4" r=".7"/><circle cx="2.5" cy="8.6" r=".7"/><circle cx="6.5" cy="8.6" r=".7"/><circle cx="10.5" cy="8.6" r=".7"/></g>',
    EUR: '<rect width="30" height="20" fill="#039"/><g fill="#fc0">' + [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { var a = i * Math.PI / 6; return '<circle cx="' + (15 + 6 * Math.sin(a)).toFixed(2) + '" cy="' + (10 - 6 * Math.cos(a)).toFixed(2) + '" r="1"/>'; }).join("") + "</g>",
    GBP: '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/>',
    JPY: '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="6" fill="#bc002d"/>',
    CAD: '<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#d52b1e"/><rect x="22.5" width="7.5" height="20" fill="#d52b1e"/><path d="M15 4l1.3 2.6 1.9-.6-.6 3.2 2-1.6.6 1.4 1.8-.2-1 2.2 1 .6-3.6 2.2.3 1.5-3.7-.4V17h-.6v-2.7l-3.7.4.3-1.5L9.6 11l1-.6-1-2.2 1.8.2.6-1.4 2 1.6-.6-3.2 1.9.6z" fill="#d52b1e"/>',
    AUD: '<rect width="30" height="20" fill="#012169"/><g transform="scale(.5)"><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#e4002b" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#e4002b" stroke-width="3.4"/></g><g fill="#fff"><circle cx="7.5" cy="15.5" r="1.8"/><circle cx="22.5" cy="4" r=".9"/><circle cx="19.5" cy="9" r=".9"/><circle cx="25.5" cy="8" r=".9"/><circle cx="22.5" cy="16" r=".9"/></g>',
    NZD: '<rect width="30" height="20" fill="#012169"/><g transform="scale(.5)"><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6"/><path d="M15 0v20M0 10h30" stroke="#c8102e" stroke-width="3.4"/></g><g fill="#c8102e" stroke="#fff" stroke-width=".4"><circle cx="22.5" cy="4" r="1.1"/><circle cx="19.5" cy="9" r="1.1"/><circle cx="25.5" cy="8" r="1.1"/><circle cx="22.5" cy="16" r="1.1"/></g>',
    CHF: '<rect width="30" height="20" fill="#d52b1e"/><path d="M13 4h4v4h4v4h-4v4h-4v-4H9V8h4z" fill="#fff"/>',
    CNY: '<rect width="30" height="20" fill="#de2910"/><path d="M5 3l1.2 3.6H10L7 8.8l1.1 3.6L5 10.2l-3.1 2.2L3 8.8 0 6.6h3.8z" fill="#ffde00"/><g fill="#ffde00"><circle cx="11" cy="2.5" r=".8"/><circle cx="13" cy="4.7" r=".8"/><circle cx="13" cy="7.7" r=".8"/><circle cx="11" cy="10" r=".8"/></g>',
    ALL: '<rect width="30" height="20" fill="#2962ff"/><circle cx="15" cy="10" r="6" fill="none" stroke="#fff" stroke-width="1.4"/><path d="M9 10h12M15 4c-3 3-3 9 0 12M15 4c3 3 3 9 0 12" stroke="#fff" stroke-width="1" fill="none"/>' };
  var FLI = {}; function flagSrc(c) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 20">' + (FLG[c] || FLG.ALL) + "</svg>"); }
  function flagImg(c) { if (!FLI[c]) { var im = new Image(); im.onload = function () { dirty = true; }; im.src = flagSrc(c); FLI[c] = im; } return FLI[c]; }
  function evPaint(pw, ph) { evHit = []; if (!evAny()) return; if (!EVD) { evLoad(); return; } if (!EVD.length || !raw.length || sym.tv) return;
    var cc = SET.evC === "all" ? null : evCcy(), lvl = { H: SET.evH, M: SET.evM, L: SET.evL }, G = {}, t0 = raw[0].time;
    EVD.forEach(function (e) { if (!lvl[e.i] || (cc && !cc[e.c]) || e.t < t0) return; var i = rawIdxAt(e.t), bt = i >= 0 ? raw[i].time : e.t; if (i === raw.length - 1 && e.t >= raw[i].time + tf[1]) bt = e.t; var x = t2x(bt); if (x === null || x < 0 || x > pw) return; var k = Math.round(x); (G[k] = G[k] || []).push(e); });
    /* badges closer than ~44px join into one (zoomed out: no pile of flags on top of each other) */
    var G2 = {}, lastK = null; Object.keys(G).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) { if (lastK !== null && k - lastK < 44) G2[lastK] = G2[lastK].concat(G[k]); else { G2[k] = G[k].slice(); lastK = k; } }); G = G2;
    cx.save(); cx.font = "600 10px 'Source Sans 3',Arial,sans-serif"; cx.textBaseline = "middle"; cx.textAlign = "center";
    Object.keys(G).forEach(function (k) { var L = G[k], x = +k, top = L.some(function (e) { return e.i === "H"; }) ? "H" : L.some(function (e) { return e.i === "M"; }) ? "M" : "L", fut = L[0].t > Date.now() / 1000;
      var cs2 = [], seen = {}; L.forEach(function (e) { if (!seen[e.c]) { seen[e.c] = 1; cs2.push(e.c); } }); cs2 = cs2.slice(0, 2);
      /* clean TradingView-like marker: the flag itself with a thin white edge and soft shadow, a small impact-coloured bar under it, count in a neutral chip */
      var fw = 20, fh = 13, gap = 3, txt = L.length > 1 ? String(L.length) : "", tw = txt ? Math.max(14, cx.measureText(txt).width + 8) : 0, fwAll = cs2.length * fw + (cs2.length - 1) * gap, w = fwAll + (txt ? tw + 3 : 0), h = fh + 5, y = ph - h - 6, xl = x - fwAll / 2;
      cx.globalAlpha = fut ? 0.7 : 1;
      var fx = xl; cs2.forEach(function (c) { var im = flagImg(c); cx.save(); cx.shadowColor = "rgba(0,0,0,.28)"; cx.shadowBlur = 3; cx.shadowOffsetY = 1; cx.fillStyle = "#fff"; cx.beginPath(); if (cx.roundRect) cx.roundRect(fx - 1, y - 1, fw + 2, fh + 2, 2.5); else cx.rect(fx - 1, y - 1, fw + 2, fh + 2); cx.fill(); cx.restore();
        cx.save(); cx.beginPath(); if (cx.roundRect) cx.roundRect(fx, y, fw, fh, 2); else cx.rect(fx, y, fw, fh); cx.clip(); if (im.complete && im.naturalWidth) cx.drawImage(im, fx, y, fw, fh); cx.restore(); fx += fw + gap; });
      cx.fillStyle = EVC[top]; cx.beginPath(); if (cx.roundRect) cx.roundRect(xl, y + fh + 2.5, fwAll, 2.5, 1.25); else cx.rect(xl, y + fh + 2.5, fwAll, 2.5); cx.fill();
      if (fut) { cx.setLineDash([2, 2]); cx.strokeStyle = EVC[top]; cx.lineWidth = 1; cx.strokeRect(xl - 2.5, y - 2.5, fwAll + 5, fh + 5); cx.setLineDash([]); }
      if (txt) { var tx0 = xl + fwAll + 3; cx.fillStyle = dark() ? "#2a2e39" : "#ffffff"; cx.strokeStyle = dark() ? "#434651" : "#d1d4dc"; cx.lineWidth = 1; cx.beginPath(); if (cx.roundRect) cx.roundRect(tx0, y, tw, fh, fh / 2); else cx.rect(tx0, y, tw, fh); cx.fill(); cx.stroke(); cx.fillStyle = dark() ? "#d1d4dc" : "#131722"; cx.fillText(txt, tx0 + tw / 2, y + fh / 2 + 0.5); }
      cx.globalAlpha = 1; xl = xl - 2; w = w + 4;
      evHit.push({ x: xl, y: y, w: w, h: h, L: L }); });
    cx.restore(); }
  function evTipShow(H, px, py) { if (!evTip) { evTip = document.createElement("div"); evTip.className = "qlc-evtip"; box.appendChild(evTip); var st = document.createElement("style"); st.textContent = "#qlc .qlc-evtip{position:absolute;z-index:30;max-width:340px;padding:8px 10px;border-radius:8px;background:var(--surface);color:var(--ink);border:1px solid var(--line);box-shadow:0 8px 24px rgba(0,0,0,.25);font:400 12px var(--f-body);pointer-events:none}#qlc .qlc-evtip p{margin:0 0 6px}#qlc .qlc-evtip p:last-child{margin:0}#qlc .qlc-evtip b{font-weight:600}#qlc .qlc-evtip p{display:block}#qlc .qlc-evtip i{display:inline-block!important;vertical-align:1px;width:8px;height:8px;border-radius:50%;margin-right:5px}#qlc .qlc-evtip small{color:var(--muted,#787b86)}"; document.head.appendChild(st); }
    var f = function (t) { try { return new Date(t * 1000).toLocaleString("en-GB", { timeZone: tz, weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: SET.h12 === "1" }); } catch (e) { return ""; } };
    evTip.innerHTML = H.L.slice(0, 8).map(function (e) { var a = e.a !== undefined && e.a !== "" ? " · Actual " + e.a : ""; return '<p><i style="background:' + EVC[e.i] + '"></i><img src="' + flagSrc(e.c) + '" alt="' + e.c + '" width="18" height="12" style="display:inline-block;vertical-align:-1px;margin-right:5px;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.15)"><b>' + e.c + " · " + e.n + "</b><br><small>" + f(e.t) + (e.f ? " · Forecast " + e.f : "") + (e.p ? " · Previous " + e.p : "") + a + "</small></p>"; }).join("") + (H.L.length > 8 ? "<p><small>+" + (H.L.length - 8) + " more</small></p>" : "") + '<p><small>Full calendar: Qazi Forex Tips → Forex Calendar</small></p>';
    evTip.hidden = false; var bw = box.clientWidth, tw = evTip.offsetWidth, th = evTip.offsetHeight; evTip.style.left = Math.max(4, Math.min(bw - tw - 4, px - tw / 2)) + "px"; evTip.style.top = Math.max(4, py - th - 10) + "px"; }
  function evAtPt(e) { if (!evHit.length) return null; var r = box.getBoundingClientRect(), x = e.clientX - r.left - XO(), y = e.clientY - r.top; for (var i = 0; i < evHit.length; i++) { var H = evHit[i]; if (x >= H.x - 2 && x <= H.x + H.w + 2 && y >= H.y - 6 && y <= H.y + H.h + 2) return { H: H, x: H.x + H.w / 2 + XO(), y: H.y }; } return null; }
  box.addEventListener("pointermove", function (e) { var a = evAtPt(e); if (a) evTipShow(a.H, a.x, a.y); else if (evTip && !evTip.hidden) evTip.hidden = true; }, { passive: true });
  box.addEventListener("pointerdown", function (e) { var a = evAtPt(e); if (a && e.pointerType !== "mouse") evTipShow(a.H, a.x, a.y); }, { passive: true });
  box.addEventListener("pointerleave", function () { if (evTip) evTip.hidden = true; });

  /* ---------- Multi-chart sync (TradingView): symbol, interval, crosshair, time, drawings between the charts on screen ---------- */
  var GSN = [["sym", "Symbol", "Change the symbol on one chart and all charts follow"], ["tf", "Interval", "Change the timeframe on one chart and all charts follow"], ["xh", "Crosshair", "The crosshair moves on all charts together"], ["tm", "Time", "Scrolling / zooming one chart moves the others to the same dates"], ["dr", "Drawings", "Drawings on the same symbol show on every chart at once"]];
  function gsOpt() { var o = { xh: 1, dr: 1 }; try { var j = JSON.parse(localStorage.getItem("qlc-gsync") || "null"); if (j) o = j; } catch (e) {} return o; }
  var gbc = null, gApply = 0, gUser = 0;
  if (SLOT && window.BroadcastChannel) { try { gbc = new BroadcastChannel("qlc-gsync"); } catch (e) { gbc = null; } }
  function gsSend(m) { if (!gbc || gApply) return; if (m.k !== "dr" && Date.now() - gUser > 2500) return; m.from = +SLOT; try { gbc.postMessage(m); } catch (e) {} }
  if (gbc) { ["pointerdown", "pointermove", "wheel", "keydown", "touchstart"].forEach(function (ev) { document.addEventListener(ev, function () { gUser = Date.now(); }, { capture: true, passive: true }); });
    var gTm = 0; chart.timeScale().subscribeVisibleTimeRangeChange(function (r) { if (!r || gApply || Date.now() - gUser > 2500) return; clearTimeout(gTm); gTm = setTimeout(function () { gsSend({ k: "tm", from: r.from, to: r.to }); }, 60); });
    gbc.onmessage = function (ev) { var m = ev.data; if (!m || m.from === +SLOT) return; var o = gsOpt(); gApply++;
      try {
        if (m.k === "st") { var t2 = o.tf && m.tf !== tf[0] ? TFS.filter(function (x) { return x[0] === m.tf; })[0] : null; if (t2) { tf = t2; store("qlc-tf", tf[0]); }
          if (o.sym && m.sym !== sym.id && findSym(m.sym)) choose(m.sym); else if (t2) load(); }
        else if (m.k === "xh" && o.xh && raw.length && cs) { var i = rawIdxAt(m.t); if (i < 0) chart.clearCrosshairPosition(); else chart.setCrosshairPosition(raw[i].close + off, raw[i].time, cs); }
        else if (m.k === "xh0" && o.xh) chart.clearCrosshairPosition();
        else if (m.k === "tm" && o.tm && m.from !== undefined) { try { chart.timeScale().setVisibleRange({ from: m.from, to: m.to }); } catch (e) {} }
        else if (m.k === "dr" && o.dr && m.key === dkey()) { var keep = sel; loadDrawings(); sel = keep < drawings.length ? keep : -1; dirty = true; }
      } catch (e) {} setTimeout(function () { gApply = Math.max(0, gApply - 1); }, 400); }; }
  (function () { var st = document.createElement("style"); st.textContent = ".qlc-gsync{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font:400 12px var(--f-body,Arial)}.qlc-gsync b{font-weight:600}.qlc-gsync label{display:inline-flex;align-items:center;gap:4px;cursor:pointer;white-space:nowrap}"; document.head.appendChild(st); })();
  /* ---------- toolbar ---------- */
  function setTool(n) {
    if (n !== "cursor" && TGRP[n] === "cursor") { cmode = n; store("qlc-cm", n); n = "cursor"; applyCursor(); }
    tool = n; temp = null; if (n !== "cursor" && TGRP[n]) { GSEL[TGRP[n]] = n; store("qlc-gsel", JSON.stringify(GSEL)); }
    paintTools(); box.classList.toggle("drawing", n !== "cursor");
  }
  function setLang(l) {
    lang = l; store("qlc-lang", l);
    var SC = { trend: "Alt+T", hline: "Alt+H", hray: "Alt+J", vline: "Alt+V", fib: "Alt+F" };
    root.querySelectorAll("[data-t]").forEach(function (b) { var k = b.getAttribute("data-t"); b.title = t(k) + (SC[k] ? " (" + SC[k] + ")" : ""); b.setAttribute("aria-label", t(k)); }); fsLabel();
    root.querySelectorAll("[data-l]").forEach(function (b) { b.textContent = t(b.getAttribute("data-l")); });
    root.querySelectorAll("[data-lang]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-lang") === l); });
    try { acRender(); } catch (e) {}
    var lb = root.querySelector(".qlc-langb span"); if (lb) lb.textContent = { en: "EN", ur: "اردو", hi: "हिंदी" }[l] || "EN";
    var tip = $(".qlc-tip"); tip.textContent = t("tip"); tip.dir = l === "ur" ? "rtl" : "ltr"; tip.classList.toggle("ur", l === "ur");
    quote(); if (root.querySelector(".qlc-st")) status(curSt); if (sym.tv && root.querySelector(".qlc-st em")) $(".qlc-st em").textContent = t("live") + " · TradingView"; if (sym.gold) align();
  }

  root.querySelectorAll("[data-lang]").forEach(function (b) { b.addEventListener("click", function () { setLang(b.getAttribute("data-lang")); langClose(); }); });
  /* language: one small dropdown (EN / اردو / हिंदी) instead of three buttons */
  function langClose() { var m = root.querySelector(".qlc-langm"), lb = root.querySelector(".qlc-langb"); if (m) m.hidden = true; if (lb) lb.setAttribute("aria-expanded", "false"); }
  (function () { var lb = root.querySelector(".qlc-langb"), m = root.querySelector(".qlc-langm"); if (!lb || !m) return;
    lb.addEventListener("click", function (e) { e.stopPropagation(); var o = m.hidden; m.hidden = !o; lb.setAttribute("aria-expanded", String(o)); });
    document.addEventListener("click", function (e) { if (!m.hidden && !e.target.closest(".qlc-lang")) langClose(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") langClose(); });
    var st = document.createElement("style"); st.textContent = "#qlc .qlc-lang{position:relative;display:flex}#qlc .qlc-langb{display:inline-flex;align-items:center;gap:2px;white-space:nowrap}#qlc .qlc-langb[aria-expanded=true] svg{transform:rotate(180deg)}" +
      "#qlc .qlc-langm{position:absolute;right:0;top:calc(100% + 6px);z-index:60;min-width:130px;display:flex;flex-direction:column;gap:2px;padding:6px;background:var(--surface);border:1px solid var(--line);border-radius:8px;box-shadow:0 2px 4px rgba(0,0,0,.08),0 8px 24px rgba(0,0,0,.14)}#qlc .qlc-langm[hidden]{display:none}" +
      "#qlc .qlc-langm button{display:block;width:100%;text-align:left;border:0!important;background:transparent;padding:8px 10px!important;border-radius:6px;font-size:14px;cursor:pointer;color:var(--ink)}#qlc .qlc-langm button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}#qlc .qlc-langm button.on{background:color-mix(in srgb,var(--gold) 18%,transparent);font-weight:700}";
    document.head.appendChild(st); })();
  var tfb = $(".qlc-tfb"), tfm = $(".qlc-tfm");
  function tfMenu(o) { tfm.hidden = !o; tfb.setAttribute("aria-expanded", o); }
  tfb.addEventListener("click", function (e) { e.stopPropagation(); tfMenu(tfm.hidden); });
  document.addEventListener("click", function (e) { if (!tfm.hidden && !tfm.contains(e.target)) tfMenu(false); });
  function renderQuick() { var bar = $(".qlc-tfs"), w = bar && bar.querySelector(".qlc-tfw"); if (!bar || !w) return;
    Array.prototype.slice.call(bar.children).forEach(function (c) { if (c.hasAttribute("data-tf")) c.remove(); }); w.insertAdjacentHTML("beforebegin", quickHTML());
    root.querySelectorAll("[data-tf]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-tf") === tf[0]); });
    root.querySelectorAll("[data-tfstar]").forEach(function (st) { st.classList.toggle("on", QUICK.indexOf(st.getAttribute("data-tfstar")) >= 0); }); }
  function quickAdd(id, on) { var i = QUICK.indexOf(id); if (on && i < 0) { QUICK.push(id); if (QUICK.length > 12) QUICK.splice(QUICK[0] === tf[0] ? 1 : 0, 1); } else if (!on && i >= 0 && QUICK.length > 1) QUICK.splice(i, 1); store("qlc-qtf", JSON.stringify(QUICK)); renderQuick(); }
  root.addEventListener("click", function (e) {
    var st = e.target.closest && e.target.closest("[data-tfstar]"); if (st && root.contains(st)) { e.stopPropagation(); e.preventDefault(); var id = st.getAttribute("data-tfstar"); quickAdd(id, QUICK.indexOf(id) < 0); return; }
    var b = e.target.closest && e.target.closest("[data-tf]"); if (!b || !root.contains(b)) return;
    var nt = findTf(b.getAttribute("data-tf")); if (!nt) return;
    if (tfm.contains(b) && QUICK.indexOf(nt[0]) >= 0 && QUICK.length > 1) { /* box in the menu works as a toggle: second click takes it off the toolbar */
      e.stopPropagation(); quickAdd(nt[0], false);
      if (nt[0] === tf[0]) { var rest = QUICK.map(findTf).filter(Boolean).sort(function (x, y) { return Math.abs(x[1] - nt[1]) - Math.abs(y[1] - nt[1]); }); if (rest[0]) { tf = rest[0]; store("qlc-tf", tf[0]); tfMenu(false); load(); } }
      return; }
    tf = nt; store("qlc-tf", tf[0]); if (QUICK.indexOf(tf[0]) < 0) quickAdd(tf[0], true); tfMenu(false); load(); }, true);
  /* symbol picker: gold + every Binance crypto/USDT pair (list file is ~4 KB, loaded once) */
  var symb = $(".qlc-symb"), pm = $(".qlc-pm"), q = $(".qlc-q"), list = $(".qlc-list");
  function fmtVolRank(i) { return "#" + i; }
  function row(s, tag) { return '<button type="button" role="option" data-s="' + s.id + '"' + (s.id === sym.id ? ' class="on" aria-selected="true"' : "") + "><b>" + symLbl(s.id) + "</b><span>" + s.name.split(" · ")[0] + "</span><i>" + tag + "</i></button>"; }
  function renderList() {
    var t = q.value.trim().toUpperCase().replace(/[^A-Z0-9 ]/g, ""), n = 0;
    function ok(s) { return !t || s.id.indexOf(t) >= 0 || s.name.toUpperCase().indexOf(t) >= 0; }
    var gold = TVSYMS.filter(function (s) { return s.id === "XAUUSDSPOT" && ok(s); }).concat(SYMS.filter(function (s) { return s.gold && ok(s); })).map(function (s) { return row(s, "Live"); }).join("");
    var tvh = TVSYMS.filter(function (s) { return s.id !== "XAUUSDSPOT" && ok(s); }).map(function (s) { return row(s, { fx: "Forex", metal: "Metal", energy: "Energy", index: "Index", agri: "Agri", bond: "Bond" }[s.grp]); }).join("");
    var cr = SYMS.map(function (s, i) { if (s.gold || !ok(s) || n++ > 400) return ""; return row(s, "#" + i); }).join("");
    var html = (gold ? '<p class="qlc-sec">Gold · live chart with our tools</p>' + gold : "") +
      (tvh ? '<p class="qlc-sec">Forex · Metals · Indices · Energy · Agri · Bonds</p>' + tvh : "") +
      (cr ? '<p class="qlc-sec">Crypto · ' + (SYMS.length - 1) + " coins</p>" + cr : "");
    list.innerHTML = html || '<p class="qlc-none">No match</p>';
  }
  function openPick(o) { pm.hidden = !o; symb.setAttribute("aria-expanded", o); if (o) { q.value = ""; renderList(); setTimeout(function () { q.focus(); }, 0); } }
  function choose(id) { var s2 = findSym(id); if (!s2) return; if (cmpAdd) { cmpAdd = false; openPick(false); if (id === sym.id) { toastMsg("That is already the main symbol."); return; } if (CMP.indexOf(id) < 0) { if (CMP.length >= 5) { toastMsg("Up to 5 symbols can be compared."); return; } CMP.push(id); cmpSave(); cmpLoad(); } return; } if (wlAdd) { wlAdd = false; openPick(false); if (WL.indexOf(id) < 0) { WL.push(id); wlSave(); } return; } sym = s2; store("qlc-sym", sym.id); openPick(false); load(); }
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
  indb.addEventListener("click", function (e) { e.stopPropagation(); indm.hidden = true; sdOpenList(); });
  document.addEventListener("click", function (e) { if (!indm.hidden && !indm.contains(e.target)) { indm.hidden = true; indb.setAttribute("aria-expanded", "false"); } });
  root.querySelectorAll("[data-ind]").forEach(function (c) { var k = c.getAttribute("data-ind"); c.checked = ind[k]; c.addEventListener("change", function () { ind[k] = c.checked; store("qlc-ind", JSON.stringify(ind)); fullData(); }); });
  root.querySelectorAll("[data-act]").forEach(function (b) {
    b.addEventListener("click", function (ev) {
      var a = b.getAttribute("data-act"); if (a === "rmd") ev.stopPropagation();
      if (a === "del") { if (sel >= 0) { snap(); drawings.splice(sel, 1); sel = -1; saveDrawings(); dirty = true; } }
      else if (a === "clear") { if (drawings.length) { snap(); drawings = []; sel = -1; saveDrawings(); dirty = true; } }
      else if (a === "undo") undo(); else if (a === "redo") redo(); else if (a === "set") setOpen("symbol"); else if (a === "theme") themeToggle();
      else if (a === "magnet") { magnet = magnet ? 0 : magLast; store("qlc-mag", magnet); toggles(); }
      else if (a === "stay") { stay = !stay; store("qlc-stay", stay ? "1" : "0"); toggles(); }
      else if (a === "favtog") { if (!FAV.length) { toastMsg("Open any tool menu (the small › arrows) and tap ☆ next to a tool to add it to your favourites."); FAVSHOW = true; } else FAVSHOW = !FAVSHOW; store("qlc-favshow", FAVSHOW ? "1" : "0"); favRender(); }
      else if (a === "rmd") { flyOpen("rm", b.parentNode); }
      else if (a === "lockall") { lockAll = !lockAll; toggles(); } else if (a === "hideall") { hideAll = !hideAll; if (hideAll) sel = -1; toggles(); dirty = true; }
      else if (a === "full") { var el = root; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen(); else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen(); }
      else if (a === "shot") { snapMenu(b); } else if (a === "alerts") { alOpen(); }
    });
  });
  var LOGO = new Image(); LOGO.src = "/logo-128.webp";
  /* ---------- chart snapshot (TradingView-style menu) ----------
     The picture is drawn at full-screen 16:9 size (portrait screens keep their own shape) with tight price margins,
     so it fills a phone/PC screen with no empty band above or below the candles. */
  function shotName() { var p = {}; try { new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; }); } catch (e) {}
    var d = new Date(); if (!p.year) p = { year: d.getFullYear(), month: two(d.getMonth() + 1), day: two(d.getDate()), hour: two(d.getHours()), minute: two(d.getMinutes()), second: two(d.getSeconds()) };
    return String(sym.id).replace(/SPOT$/, "").replace(/[^A-Z0-9]/gi, "") + "_" + p.year + "-" + p.month + "-" + p.day + "_" + String(p.hour).replace(/^24$/, "00") + "-" + p.minute + "-" + p.second + "_QFT.png"; }
  function shotLink() { var id = String(sym.id); return "https://qaziforextips.com/chart.html?symbol=" + encodeURIComponent(id) + "&tf=" + encodeURIComponent(tf[0]); }
  function shotCanvas() {
    sel = -1;
    var W0 = box.clientWidth, H0 = box.clientHeight, TW = W0, TH = H0, bs = box.style, keep = { w: bs.width, h: bs.height, f: bs.flex, mx: bs.maxHeight, mn: bs.minHeight, mw: bs.maxWidth }, ps = null, psOld = null, c;
    if (W0 < 700) { TW = W0; TH = Math.round(W0 * 5 / 4); } /* phones: 4:5 portrait, the best size for WhatsApp / Facebook */ else { TW = Math.max(960, Math.min(1920, W0)); TH = Math.round(TW * 9 / 16); } /* PC: full-screen 16:9 */
    try {
      if (TW !== W0 || TH !== H0) { bs.flex = "none"; bs.maxWidth = "none"; bs.maxHeight = "none"; bs.minHeight = "0"; bs.width = TW + "px"; bs.height = TH + "px"; chart.applyOptions({ autoSize: false }); chart.resize(TW, TH, true); }
      try { ps = chart.priceScale(SID()); var po = ps.options(); if (po.autoScale) { psOld = po.scaleMargins; ps.applyOptions({ scaleMargins: { top: 0.09, bottom: 0.08 } }); } } catch (e) { ps = null; }
      render(); c = chart.takeScreenshot(true, false);
      var s = c.width / box.clientWidth, g = c.getContext("2d");
      g.drawImage(ov, 0, 0, ov.width, ov.height, 0, 0, box.clientWidth * s, box.clientHeight * s);
      var ink = dark() ? "#ffffff" : "#1a1214", sub = dark() ? "#e7c66b" : "#7a1426", halo = dark() ? "rgba(0,0,0,.65)" : "rgba(255,255,255,.85)";
      var tx = function (t, x, y, font, col) { g.font = font; g.lineJoin = "round"; g.lineWidth = Math.max(2, 3 * s); g.strokeStyle = halo; g.strokeText(t, x, y); g.fillStyle = col; g.fillText(t, x, y); };
      g.textBaseline = "alphabetic"; g.textAlign = "left";
      var x0 = Math.round(12 * s);
      tx(symLbl(sym.id) + " · " + tf[2], x0, Math.round(26 * s), "800 " + Math.round(17 * s) + "px 'Source Sans 3',Arial", ink);
      tx(new Date().toLocaleString("en-GB", { timeZone: tz, day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) + (tz === "Asia/Karachi" ? " PKT" : ""), x0, Math.round(45 * s), "600 " + Math.round(12.5 * s) + "px 'Source Sans 3',Arial", sub);
      var ls = Math.round(30 * s), yb = c.height - Math.round(34 * s), ly = yb - ls;
      if (LOGO.complete && LOGO.naturalWidth) { g.save(); g.beginPath(); g.arc(x0 + ls / 2, ly + ls / 2, ls / 2, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.clip(); g.drawImage(LOGO, x0, ly, ls, ls); g.restore(); }
      var bx = x0 + ls + Math.round(8 * s);
      tx("Qazi Forex Tips", bx, ly + ls * 0.48, "800 " + Math.round(14 * s) + "px 'Source Sans 3',Arial", ink);
      tx("qaziforextips.com", bx, ly + ls * 0.95, "600 " + Math.round(12 * s) + "px 'Source Sans 3',Arial", sub);
    } finally {
      try { if (ps && psOld) ps.applyOptions({ scaleMargins: psOld }); } catch (e) {}
      if (TW !== W0 || TH !== H0) { bs.width = keep.w; bs.height = keep.h; bs.flex = keep.f; bs.maxHeight = keep.mx; bs.minHeight = keep.mn; bs.maxWidth = keep.mw; try { chart.resize(box.clientWidth, box.clientHeight, true); } catch (e) {} chart.applyOptions({ autoSize: true }); }
      render(); dirty = true;
    }
    return c; }
  function shot() { snapAct("dl"); }
  function snapBlob(cb) { var c = shotCanvas(); if (c.toBlob) c.toBlob(function (b) { cb(b, c); }, "image/png"); else { var u = c.toDataURL("image/png"), bin = atob(u.split(",")[1]), a = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); cb(new Blob([a], { type: "image/png" }), c); } }
  function snapSave(b, nm) { var u = URL.createObjectURL(b), a = document.createElement("a"); a.download = nm; a.href = u; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); }
  function snapCopy(b, ok, bad) { try { if (!navigator.clipboard || !window.ClipboardItem) throw 0; navigator.clipboard.write([new ClipboardItem({ "image/png": b })]).then(ok, bad); } catch (e) { bad(); } }
  function snapTouch() { try { return matchMedia("(pointer:coarse)").matches; } catch (e) { return false; } }
  function snapText() { return symLbl(sym.id) + " " + tf[2] + " chart — Qazi Forex Tips free live chart: " + shotLink(); }
  function snapAct(k) {
    var nm = shotName(), w = null;
    if (k === "link") { var L = shotLink(); try { navigator.clipboard.writeText(L).then(function () { toastMsg("Chart link copied: " + L); }, function () { prompt("Copy this link:", L); }); } catch (e) { prompt("Copy this link:", L); } return; }
    var native = (k === "wa" || k === "fb") && snapTouch() && navigator.canShare && (function () { try { return navigator.canShare({ files: [new File([""], "x.png", { type: "image/png" })] }); } catch (e) { return false; } })();
    /* open the new window now, while the click still counts as the user's (pop-up blockers) */
    if (k === "tab") w = window.open("", "_blank");
    else if ((k === "wa" || k === "fb") && !native) w = window.open("", "_blank");
    snapBlob(function (b) {
      if (!b) { if (w) w.close(); toastMsg("Snapshot failed. Please try again."); return; }
      if (k === "dl") { snapSave(b, nm); toastMsg("Saved: " + nm); return; }
      if (k === "cp") { snapCopy(b, function () { toastMsg("Chart image copied. Paste it anywhere (Ctrl+V)."); }, function () { snapSave(b, nm); toastMsg("This browser cannot copy images, so it was downloaded: " + nm); }); return; }
      if (k === "tab") { var u = URL.createObjectURL(b); if (!w) { window.open(u, "_blank"); return; }
        try { w.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + nm + '</title><style>html,body{margin:0;height:100%;background:#0b0f19;display:flex;align-items:center;justify-content:center}img{max-width:100%;max-height:100%}</style></head><body><img src="' + u + '" alt="' + nm.replace(/"/g, "") + '"></body></html>'); w.document.close(); } catch (e) { w.location.href = u; } return; }
      if (native) { var f = new File([b], nm, { type: "image/png" }); navigator.share({ files: [f], title: "Qazi Forex Tips chart", text: snapText() }).catch(function (e) { if (e && e.name === "AbortError") return; snapSave(b, nm); }); return; }
      var go = function (copied) {
        var url = k === "wa" ? "https://web.whatsapp.com/send?text=" + encodeURIComponent(snapText()) : "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(shotLink());
        if (w) w.location.href = url; else window.open(url, "_blank");
        toastMsg(copied ? "Chart image copied — paste it (Ctrl+V) in " + (k === "wa" ? "WhatsApp" : "your Facebook post") + "." : "Chart image downloaded (" + nm + ") — attach it in " + (k === "wa" ? "WhatsApp" : "Facebook") + "."); };
      snapCopy(b, function () { go(true); }, function () { snapSave(b, nm); go(false); });
    }); }
  function snapMenu(btn) {
    var r = btn.getBoundingClientRect(), br = box.getBoundingClientRect();
    cmShow(["Chart snapshot", ["sn_dl", "Download image", "Ctrl+Alt+S"], ["sn_cp", "Copy image", "Ctrl+Shift+S"], ["sn_link", "Copy link", "Alt+S"], ["sn_tab", "Open in new tab"], "-", ["sn_wa", "Share on WhatsApp"], ["sn_fb", "Share on Facebook"]], { x: r.left - br.left - XO(), y: Math.max(0, r.bottom - br.top + 4) }); }
  /* ---------- candle countdown ---------- */
  var cd = $(".qlc-cd");
  function two(n) { return (n < 10 ? "0" : "") + n; }
  function lum(c) { var m = /^#?([0-9a-f]{6})$/i.exec(String(c || "").trim()); if (!m) { var r = /rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(String(c || "")); if (!r) return 0.5; return (0.2126 * r[1] + 0.7152 * r[2] + 0.0722 * r[3]) / 255; }
    var n = parseInt(m[1], 16); return (0.2126 * (n >> 16 & 255) + 0.7152 * (n >> 8 & 255) + 0.0722 * (n & 255)) / 255; }
  /* TradingView style: last price and the time left on the candle share one label on the price scale
     (price on top, countdown below in a lighter colour). Our label replaces the library's own last-value label while it shows. */
  function lastLbl(on) { if (!cs) return; try { if (cs.options().lastValueVisible !== on) cs.applyOptions({ lastValueVisible: on }); } catch (e) {} }
  function cdHide() { cd.hidden = true; lastLbl(!!SET.lastLbl); }
  /* the crosshair's price label must sit on top of our last-price/countdown label (like TradingView): our label is drawn over the chart,
     so it steps aside while the crosshair price is on it */
  var XY = null;
  var xp = $(".qlc-xp");
  /* our last-price/countdown label stays visible; when the crosshair is on it, the crosshair price is drawn on top of it (TradingView behaviour) */
  function cdVis() { if (!xp) return; cd.style.visibility = "";
    var t = cd.offsetTop, h = cd.offsetHeight || 18, on = !cd.hidden && XY !== null && XY > t - 11 && XY < t + h + 11;
    if (!on) { xp.hidden = true; return; }
    var pr = null; try { pr = cs.coordinateToPrice(XY); } catch (e) {} if (pr === null || pr === undefined) { xp.hidden = true; return; }
    var ps; try { ps = cs.priceFormatter().format(pr); } catch (e) { ps = (+pr).toFixed(2); }
    var o = {}; try { o = chart.options().crosshair.horzLine || {}; } catch (e) {}
    var bg = o.labelBackgroundColor || (dark() ? "#363a45" : "#131722"), fs = +SET.fs || 12, rh = Math.round(fs + 7);
    xp.style.background = bg; xp.style.color = lum(bg) > 0.55 ? "#131722" : "#fff"; xp.style.fontSize = fs + "px"; xp.style.lineHeight = rh + "px";
    xp.style.left = cd.style.left; xp.style.width = cd.style.width; xp.style.top = Math.round(XY - rh / 2) + "px"; xp.textContent = ps; xp.hidden = false; }
  function countdown() {
    var b = raw[raw.length - 1];
    if (sym.tv || !b || !SET.cd || (sym.gold && goldClosed())) { cdHide(); return; }
    var left = Math.max(0, Math.round(nextB(b.time) - Date.now() / 1000)), px = b.close + off, y = p2y(px), pw = paneW();
    if (y === null || y < 0 || y > paneH() - 30) { cdHide(); return; }
    var d = Math.floor(left / 86400), h = Math.floor(left % 86400 / 3600), m = Math.floor(left % 3600 / 60), sc = left % 60;
    var tt = d ? d + "d " + two(h) + "h" : h ? two(h) + ":" + two(m) + ":" + two(sc) : two(m) + ":" + two(sc);
    var join = !!SET.lastLbl, fs = +SET.fs || 12, rh = Math.round(fs + 5);
    /* label colour like TradingView: candle colour, but if that is white/black (hollow templates) use the border colour, and pick black or white text for contrast */
    var isUp = b.close >= b.open, lb = isUp ? upc() : dnc(), br = isUp ? (SET.bUp || lb) : (SET.bDn || lb);
    if (lum(lb) > 0.85 || lum(lb) < 0.04) lb = (lum(br) > 0.85 || lum(br) < 0.04) ? (dark() || lum(SET.bg || P.bg) < 0.3 ? "#d1d4dc" : "#131722") : br;
    cd.style.background = lb; cd.style.color = lum(lb) > 0.55 ? "#131722" : "#fff"; cd.style.setProperty("--cdsub", lum(lb) > 0.55 ? "rgba(19,23,34,.7)" : "rgba(255,255,255,.74)");
    var xo = XO(); cd.style.left = (xo ? 0 : pw) + "px"; cd.style.right = "auto"; cd.style.width = Math.max(40, xo || box.clientWidth - pw) + "px";
    if (join) {
      var ps = px; try { ps = cs.priceFormatter().format(px); } catch (e) { ps = px.toFixed(2); }
      cd.className = "qlc-cd jn"; cd.style.fontSize = fs + "px";
      cd.innerHTML = '<b style="line-height:' + rh + 'px">' + ps + '</b><i style="line-height:' + (rh - 3) + "px;font-size:" + (fs - 1) + 'px">' + tt + "</i>";
      cd.style.top = Math.round(y - rh / 2) + "px";
    } else {
      cd.className = "qlc-cd"; cd.style.fontSize = ""; cd.textContent = tt; cd.style.top = (y + 11) + "px";
    }
    var cb = join ? [y - rh / 2, y - rh / 2 + 2 * rh - 2] : [y - rh / 2, y + 11 + 18]; if (!CDB || CDB[0] !== cb[0] || CDB[1] !== cb[1]) { CDB = cb; dirty = true; }
    lastLbl(!join);
    cd.hidden = false; cdVis();
  }
  setInterval(function () { if (!document.hidden) countdown(); }, 1000);

  /* ---------- magnifier for touch drawing (zoomed view of the area under the finger) ---------- */
  var mag = $(".qlc-mag"), mg = mag.getContext("2d"), magBase = null, magOn = false;
  function magStart() { try { magBase = chart.takeScreenshot(); } catch (e) { magBase = null; } magOn = !!magBase; }
  function magDraw(q, near) {
    if (!magOn) return;
    var dpr = window.devicePixelRatio || 1, S = near ? 112 : 150, Z = near ? 2.6 : 2.4, r = S / 2 / Z, s = magBase.width / box.clientWidth, so = ov.width / box.clientWidth;
    if (mag.width !== S * dpr) { mag.width = S * dpr; mag.height = S * dpr; }
    mg.setTransform(dpr, 0, 0, dpr, 0, 0); mg.clearRect(0, 0, S, S);
    mg.save(); mg.beginPath(); mg.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); mg.clip();
    mg.fillStyle = P.bg; mg.fillRect(0, 0, S, S);
    var qx = q.x + XO(); mg.drawImage(magBase, (qx - r) * s, (q.y - r) * s, 2 * r * s, 2 * r * s, 0, 0, S, S);
    mg.drawImage(ov, (qx - r) * so, (q.y - r) * so, 2 * r * so, 2 * r * so, 0, 0, S, S);
    mg.strokeStyle = P.sel; mg.lineWidth = 1; mg.beginPath(); mg.moveTo(S / 2, 0); mg.lineTo(S / 2, S); mg.moveTo(0, S / 2); mg.lineTo(S, S / 2); mg.stroke();
    mg.restore();
    var W = paneW(), H = paneH(); /* keep the loupe away from the finger: opposite side, opposite half */
    mag.style.width = mag.style.height = S + "px";
    if (near) { /* touch drawing: a small bubble just above the crosshair (the finger is below it), or beside it near the top edge */
      var bt = q.y - S - 22, bl = q.x - S / 2; if (bt < 4) { bt = Math.max(4, q.y - S / 2); bl = q.x + 26 + S > W ? q.x - 26 - S : q.x + 26; }
      mag.style.left = (XO() + Math.max(4, Math.min(W - S - 4, bl))) + "px"; mag.style.top = bt + "px"; }
    else { mag.style.left = (XO() + (q.x < W / 2 ? Math.max(8, W - S - 8) : 8)) + "px"; mag.style.top = (q.y < H / 2 ? Math.max(8, H - S - 8) : 34) + "px"; }
    mag.hidden = false;
  }
  function magEnd() { magOn = false; magBase = null; mag.hidden = true; }

  /* ---------- TradingView-style extras: undo / redo, magnet, chart type, floating drawing bar, right-click menu, settings ---------- */
  function snap() { undoS.push(JSON.stringify(drawings)); if (undoS.length > 80) undoS.shift(); redoS = []; }
  function undo() { if (!undoS.length) return; redoS.push(JSON.stringify(drawings)); drawings = JSON.parse(undoS.pop()); sel = -1; temp = null; saveDrawings(); dirty = true; }
  function redo() { if (!redoS.length) return; undoS.push(JSON.stringify(drawings)); drawings = JSON.parse(redoS.pop()); sel = -1; temp = null; saveDrawings(); dirty = true; }
  /* Magnet like TradingView: the point jumps to the candle under the mouse (its time) and to its nearest Open / High / Low / Close.
     Weak magnet = only when the mouse is close to one of those prices; strong magnet = always. Hold Ctrl to switch it on/off for a moment.
     It reads the candles exactly as drawn (Heikin Ashi, Renko, line charts …), so the point sits on what you see. */
  var magPt = null, magKey = false, NOMAG = { brush: 1, highlighter: 1, zoom: 1, cursor: 1, eraser: 1, emoji: 1 };
  function MAGT(tp) { return !NOMAG[tp || tool]; }
  function magNow() { return magKey ? (magnet ? 0 : magLast || 1) : magnet; }
  function snapQ(x, y, t, p) { var m = magNow(); if (!m || !cs) return null;
    var lg = chart.timeScale().coordinateToLogical(x); if (lg === null) return null; var i = Math.round(lg), d = null;
    try { d = cs.dataByIndex(i, 0); } catch (e) { d = null; }
    if (!d || d.time === undefined) { var n = cs.data().length; if (i >= n) { try { d = cs.dataByIndex(n - 1, 0); } catch (e) { d = null; } } } /* right of the last candle: use the last candle */
    if (!d) return null; var tt = typeof d.time === "number" ? d.time : t;
    var vals = d.open !== undefined ? [d.open, d.high, d.low, d.close] : d.value !== undefined ? [d.value] : [];
    var best = null, bd = m === 2 ? Infinity : 20; vals.forEach(function (v) { var yy = p2y(v); if (yy !== null && Math.abs(yy - y) < bd) { bd = Math.abs(yy - y); best = v; } });
    if (best === null) return m === 2 ? null : null;
    return { t: tt, p: best }; }
  function snapP(x, y, p) { var r = snapQ(x, y, null, p); return r ? r.p : p; }
  function toggles() { var mb = root.querySelector('[data-act="magnet"]'); if (mb) { mb.innerHTML = svg(magnet === 2 ? "magnet2" : "magnet"); mb.title = magnet === 2 ? "Strong magnet (on)" : magnet ? "Weak magnet (on)" : "Magnet (off)"; }
    [["magnet", magnet], ["stay", stay], ["lockall", lockAll], ["hideall", hideAll]].forEach(function (x) { var b = root.querySelector('[data-act="' + x[0] + '"]'); if (b) b.classList.toggle("on2", x[1]); }); }
  function resetView() { resetScales(); chart.timeScale().applyOptions({ barSpacing: 12, rightOffset: +SET.rOff }); store("qlc-bs", "12"); chart.timeScale().scrollToRealTime(); }
  function setHiLo() {
    var r = chart.timeScale().getVisibleLogicalRange();
    if (!SET.hilo || !r) { if (hlL.length) { hlL.forEach(function (l) { try { cs.removePriceLine(l); } catch (e) {} }); hlL = []; hlKey = ""; } return; }
    var a = Math.max(0, Math.floor(r.from)), z = Math.min(raw.length - 1, Math.ceil(r.to)), hi = -Infinity, lo = Infinity;
    for (var i = a; i <= z; i++) { if (raw[i].high > hi) hi = raw[i].high; if (raw[i].low < lo) lo = raw[i].low; }
    if (!isFinite(hi)) return; var key = hi + "|" + lo + "|" + off; if (key === hlKey) return; hlKey = key;
    hlL.forEach(function (l) { try { cs.removePriceLine(l); } catch (e) {} });
    hlL = [cs.createPriceLine({ price: hi + off, color: P.text, lineStyle: 1, lineWidth: 1, axisLabelVisible: true, title: "High" }), cs.createPriceLine({ price: lo + off, color: P.text, lineStyle: 1, lineWidth: 1, axisLabelVisible: true, title: "Low" })];
  }
  var bsT = 0; chart.timeScale().subscribeVisibleLogicalRangeChange(function () { dirty = true; clearTimeout(bsT); bsT = setTimeout(function () { try { var b = chart.timeScale().options().barSpacing; if (b >= 2 && b <= 60) store("qlc-bs", String(Math.round(b * 10) / 10)); } catch (e) {} }, 600); });
  /* chart type menu */
  var ctb = $(".qlc-ctb"), ctm = $(".qlc-ctm");
  function ctPaint() { /* while Renko / Range / Line break / Kagi / P&F is open, the menu and the toolbar icon show that type, not the candle type under it */
    ctb.innerHTML = svg(BRKON ? "brk_" + BRKON : SET.ctype); root.querySelectorAll("[data-ct]").forEach(function (b) { b.classList.toggle("on", !BRKON && b.getAttribute("data-ct") === SET.ctype); }); root.querySelectorAll("[data-brk]").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-brk") === BRKON); }); }
  ctb.addEventListener("click", function (e) { e.stopPropagation(); ctm.hidden = !ctm.hidden; ctb.setAttribute("aria-expanded", !ctm.hidden); });
  document.addEventListener("click", function (e) { if (!ctm.hidden && !ctm.contains(e.target)) { ctm.hidden = true; ctb.setAttribute("aria-expanded", "false"); } });
  root.querySelectorAll("[data-ct]").forEach(function (b) { b.addEventListener("click", function () { if (BRKON) brkClose(); SET.ctype = b.getAttribute("data-ct"); saveSet(); applySettings(); fullData(); ctPaint(); ctm.hidden = true; }); });
  /* floating bar for the selected drawing: colour, width, style, lock, clone, delete */
  var ftb = $(".qlc-ftb"), ftbFor = -2, ftbSnap = false;
  var FCOL = ["#2962ff", "#f23645", "#089981", "#ff9800", "#9c27b0", "#e7b94f", "#787b86", "#1a1214", "#ffffff"];
  function cloneD(i) { var d = drawings[i]; if (!d) return; snap(); var c2 = JSON.parse(JSON.stringify(d)), sh = 5 * tf[1]; ["t1", "t2"].forEach(function (k) { if (c2[k] !== undefined) c2[k] += sh; }); if (c2.pts) c2.pts.forEach(function (v) { v.t += sh; }); delete c2.lock; drawings.push(c2); sel = drawings.length - 1; saveDrawings(); ftbFor = -2; dirty = true; }
  function dcol(d) { return d.color || (dark() ? "#e7b94f" : "#2962ff"); }
  /* floating drawing toolbar like TradingView: grip, templates, line colour, fill, text colour, width, style, settings, alert, lock, delete, more */
  var FILLT = { rect: 1, circle: 1, ellipse: 1, triangle: 1, channel: 1, flattop: 1, disjoint: 1, regression: 1, rotrect: 1, polyline: 1, arc: 1, gannbox: 1, gannsq: 1, gannsqfixed: 1, xabcd: 1, cypher: 1, pitchfork: 1, schiff: 1, mschiff: 1, inside: 1, pricerange: 1, daterange: 1, projection: 1, arrowmarker: 1, callout: 1, comment: 1, signpost: 1, note: 1 };
  var LBLT = { trend: 1, ray: 1, hline: 1, hray: 1, rect: 1 };
  var TXTT = { text: 1, anchoredtext: 1, note: 1, pin: 1, table: 1, comment: 1, signpost: 1, callout: 1 };
  var ALT = { hline: 1, hray: 1, trend: 1, ray: 1, extline: 1, crossline: 1, info: 1 };
  var PAL = (function () { var g = ["#ffffff", "#d1d4dc", "#b2b5be", "#9598a1", "#787b86", "#5d606b", "#434651", "#2a2e39", "#131722", "#000000"], h = ["#f23645", "#ff9800", "#ffeb3b", "#4caf50", "#089981", "#00bcd4", "#2962ff", "#673ab7", "#9c27b0", "#e91e63"];
    function mix(c, t, a) { var n = parseInt(c.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255, T = t ? 255 : 0; return "#" + [r, gg, b].map(function (v) { return ("0" + Math.round(v + (T - v) * a).toString(16)).slice(-2); }).join(""); }
    var rows = [g, h]; [[1, 0.8], [1, 0.6], [1, 0.4], [1, 0.2], [0, 0.25], [0, 0.45]].forEach(function (m) { rows.push(h.map(function (c) { return mix(c, m[0], m[1]); })); }); return rows; })();
  var DSTY = {}; try { DSTY = JSON.parse(store("qlc-dsty") || "{}") || {}; } catch (e) { DSTY = {}; } (function () { var st = {}; DSTY = cpFix(DSTY, st); if (st.f) store("qlc-dsty", JSON.stringify(DSTY)); })();
  /* remember the user's last style per tool automatically (colour, width, line style, fill, text) */
  var SK = ["color", "w", "st", "fill", "fo", "tc", "fs", "tl", "tlc", "tls", "ext", "lv", "one", "bg", "rev", "pr", "lvl", "pct", "lh", "lvp", "log", "xl", "xr", "la", "ra", "mp", "pl", "stt", "sa", "plbl", "mdl", "tb", "ti", "tv", "th", "tpc", "slc", "as", "cmp"];
  function cp(v) { return v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v; }
  function rememberStyle(d) { if (!d || !d.type) return; var s = DSTY[d.type] || {}, ch = false; SK.forEach(function (q) { if (d[q] !== undefined && JSON.stringify(s[q]) !== JSON.stringify(d[q])) { s[q] = cp(d[q]); ch = true; } }); if (ch) { DSTY[d.type] = s; store("qlc-dsty", JSON.stringify(DSTY)); } }
  function applyDef(d) { var s = DSTY[d.type]; if (s) Object.keys(s).forEach(function (k) { if (d[k] === undefined) d[k] = cp(s[k]); }); return d; }
  var ftp = document.createElement("div"); ftp.className = "qlc-ftp"; ftp.hidden = true; box.appendChild(ftp);
  var toast = document.createElement("div"); toast.className = "qlc-toast"; toast.hidden = true; box.appendChild(toast);
  function toastMsg(t) { toast.textContent = t; toast.hidden = false; clearTimeout(toast._t); toast._t = setTimeout(function () { toast.hidden = true; }, 6000); }
  function ftpClose() { ftp.hidden = true; ftp._for = null; }
  function bar(icon, col, title, act) { return '<button type="button" class="qlc-fb" data-fp="' + act + '" title="' + title + '" aria-label="' + title + '">' + svg(icon) + '<u style="background:' + col + '"></u></button>'; }
  function lineSvg(st, w) { return '<svg viewBox="0 0 24 24" class="ln"><path d="M3 12h18" stroke="currentColor" stroke-width="' + Math.max(1, w) + '"' + (st === 1 ? ' stroke-dasharray="5 3"' : st === 2 ? ' stroke-dasharray="1.5 2.5"' : "") + "/></svg>"; }
  function ftbSync() {
    var show = sel >= 0 && drawings[sel] && !drag && !temp && !hideAll && !sym.tv;
    if (!show) { if (!ftb.hidden) { ftb.hidden = true; ftpClose(); } ftbFor = -2; return; }
    if (ftbFor === sel) return; ftbFor = sel; ftbSnap = false; ftpClose();
    var d = drawings[sel], c = dcol(d), w = d.w || (FIBT[d.type] ? 1 : 1.5), st = d.st || 0, lk = !!d.lock, wl = w <= 1 ? 1 : w <= 1.5 ? 2 : w <= 2.5 ? 3 : 4;
    ftb.innerHTML = '<span class="qlc-fgrip" title="Drag">' + '<svg viewBox="0 0 24 24"><g fill="currentColor"><circle cx="9" cy="6" r="1.3"/><circle cx="15" cy="6" r="1.3"/><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><circle cx="9" cy="18" r="1.3"/><circle cx="15" cy="18" r="1.3"/></g></svg></span>' +
      '<button type="button" data-fp="tpl" title="Templates" aria-label="Templates">' + svg("tpl") + "</button>" +
      bar("pen", c, "Line tool colour", "col") + (FILLT[d.type] ? bar("bucket", d.fill || hexA(c, 0.25), "Background colour", "fill") : "") + (LBLT[d.type] ? '<button type="button" data-fp="txt" class="' + (d.text ? "on" : "") + '" title="Add text" aria-label="Add text"><b style="font:700 16px/1 Georgia,serif">T</b></button>' : "") + (TXTT[d.type] || (LBLT[d.type] && d.text) ? bar("tcol", d.tc || (d.type === "text" || LBLT[d.type] ? c : "#ffffff"), "Text colour", "tc") : "") +
      '<button type="button" class="qlc-fw" data-fp="w" title="Line width">' + lineSvg(0, wl) + "<span>" + wl + "px</span></button>" +
      '<button type="button" class="qlc-fw" data-fp="st" title="Line style">' + lineSvg(st, 1.5) + "</button>" +
      '<button type="button" data-fp="set" title="Settings" aria-label="Settings">' + svg("hexset") + "</button>" +
      '<button type="button" data-fp="alert" class="' + (d.alert ? "on" : "") + '" title="' + (ALT[d.type] ? (d.alert ? "Remove alert" : "Add alert") : "Alerts work on line tools") + '" aria-label="Alert"' + (ALT[d.type] ? "" : " disabled") + ">" + svg("alarm") + "</button>" +
      '<button type="button" data-fp="lock" class="' + (lk ? "on" : "") + '" title="' + (lk ? "Unlock" : "Lock") + '" aria-label="Lock">' + svg(lk ? "lock" : "lockopen") + "</button>" +
      '<button type="button" data-fp="del" title="Remove" aria-label="Remove">' + svg("del") + "</button>" +
      '<button type="button" data-fp="more" title="More" aria-label="More">' + svg("dots") + "</button>";
    ftb.hidden = false;
  }
  function ftpOpen(kind, btn) {
    if (ftp._for === kind) return ftpClose(); ftp._for = kind; var d = drawings[sel], h = "";
    if (kind === "col" || kind === "fill" || kind === "tc") { var cur = (kind === "col" ? dcol(d) : kind === "fill" ? d.fill : d.tc) || "";
      h = PAL.map(function (r, i) { return '<div class="r' + (i === 1 ? " gap" : "") + '">' + r.map(function (x) { return '<button type="button" class="sw' + (x.toLowerCase() === String(cur).toLowerCase() ? " on" : "") + '" data-pc="' + x + '" style="background:' + x + '" title="' + x + '"></button>'; }).join("") + "</div>"; }).join("") +
        '<div class="cus"><label title="Custom colour">+ <input type="color" data-pcc value="' + (/^#[0-9a-f]{6}$/i.test(cur) ? cur : "#2962ff") + '"></label>' + (kind === "fill" ? '<span>Opacity</span><input type="range" min="0" max="100" data-pop value="' + Math.round((d.fo === undefined ? 0.14 : d.fo) * 100) + '">' : "") + "</div>"; }
    else if (kind === "w") h = [1, 1.5, 2.5, 3.5].map(function (x, i) { return '<button type="button" class="row' + ((d.w || (FIBT[d.type] ? 1 : 1.5)) === x ? " on" : "") + '" data-pw="' + x + '">' + lineSvg(0, i + 1) + "<span>" + (i + 1) + "px</span></button>"; }).join("");
    else if (kind === "st") h = [[0, "Line"], [1, "Dashed line"], [2, "Dotted line"]].map(function (x) { return '<button type="button" class="row' + ((d.st || 0) === x[0] ? " on" : "") + '" data-ps="' + x[0] + '">' + lineSvg(x[0], 1.5) + "<span>" + x[1] + "</span></button>"; }).join("");
    else if (kind === "tpl") h = '<button type="button" class="row" data-pt="save"><span>Save style as default for ' + (TNAME[d.type] || "this tool") + "</span></button>" + '<button type="button" class="row" data-pt="apply"' + (DSTY[d.type] ? "" : " disabled") + "><span>Apply default style</span></button>" + '<button type="button" class="row" data-pt="reset"' + (DSTY[d.type] ? "" : " disabled") + "><span>Remove saved default</span></button>";
    ftp.innerHTML = h; ftp.className = "qlc-ftp " + (kind === "col" || kind === "fill" || kind === "tc" ? "pal" : "list"); ftp.hidden = false;
    var r = btn.getBoundingClientRect(), br = box.getBoundingClientRect(); ftp.style.left = Math.max(4, Math.min(r.left - br.left, box.clientWidth - ftp.offsetWidth - 4)) + "px"; ftp.style.top = (r.bottom - br.top + 6) + "px";
  }
  function setD(fn) { if (sel < 0 || !drawings[sel]) return; if (!ftbSnap) { snap(); ftbSnap = true; } fn(drawings[sel]); rememberStyle(drawings[sel]); saveDrawings(); ftbFor = -2; dirty = true; }
  ftb.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || sel < 0 || b.disabled) return; var d = drawings[sel]; if (!d) return; var a = b.getAttribute("data-fp"); e.stopPropagation(); ftbSnap = false;
    if (a === "col" || a === "fill" || a === "tc" || a === "w" || a === "st" || a === "tpl") { ftpOpen(a, b); return; }
    ftpClose();
    if (a === "del") { snap(); drawings.splice(sel, 1); sel = -1; saveDrawings(); }
    else if (a === "lock") setD(function (x) { x.lock = !x.lock; });
    else if (a === "set") { dsOpen(sel); return; }
    else if (a === "txt" && drawings[sel] && LBLT[drawings[sel].type] && textEdit(sel)) return;
    else if (a === "txt") { var dd = drawings[sel], tx = t2x(dd.t1), ty = p2y(dd.p1), tx2 = dd.t2 !== undefined ? t2x(dd.t2) : null, ty2 = dd.p2 !== undefined ? p2y(dd.p2) : ty; if (tx === null) tx = paneW() / 2; if (tx2 === null || dd.type === "hline" || dd.type === "hray") tx2 = dd.type === "hline" ? paneW() - 90 : tx2 === null ? paneW() - 90 : tx2; textIn({ x: (tx + tx2) / 2 - 80, y: ((ty || 0) + (ty2 || ty || 0)) / 2 - 22 }, 0, 0, sel, false); return; }
    else if (a === "alert") { setD(function (x) { x.alert = !x.alert; x._side = undefined; }); if (d.alert && window.Notification && Notification.permission === "default") try { Notification.requestPermission(); } catch (x2) {} toastMsg(d.alert ? (HZ[d.type] && SYNC.on ? "Alert set." : HZ[d.type] ? "Alert set (works while this page is open). Log in to the Student Portal to also get it when the page is closed." : "Alert set. Sloped-line alerts work while this page is open.") : "Alert removed."); }
    else if (a === "more") { var r = b.getBoundingClientRect(), br = box.getBoundingClientRect(); cmHit = { i: sel }; cmShow([(TNAME[d.type] || "Drawing"), ["d_set", "Settings…"], ["sub_order", "Visual order"], ["sub_vis", "Visibility on intervals"], "-", ["clone", "Clone", "Ctrl+Drag"], ["d_copy", "Copy", "Ctrl+C"], ["dlock", d.lock ? "Unlock" : "Lock"], ["d_hide", "Hide"], ["ddel", "Remove", "Del"], "-", ["tree", "Object tree…"]], { x: r.left - br.left - XO() - 180, y: r.bottom - br.top + 6 }); return; }
    ftbFor = -2; dirty = true;
  });
  ftp.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
  ftp.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b || b.disabled) return; e.stopPropagation(); var k = ftp._for;
    if (b.hasAttribute("data-pc")) { var v = b.getAttribute("data-pc"); setD(function (x) { if (k === "col") x.color = v; else if (k === "fill") { x.fill = v; if (x.fo === undefined) x.fo = 0.2; } else x.tc = v; }); ftpClose(); }
    else if (b.hasAttribute("data-pw")) { setD(function (x) { x.w = +b.getAttribute("data-pw"); }); ftpClose(); }
    else if (b.hasAttribute("data-ps")) { setD(function (x) { x.st = +b.getAttribute("data-ps"); }); ftpClose(); }
    else if (b.hasAttribute("data-pt")) { var t = b.getAttribute("data-pt"), d = drawings[sel];
      if (t === "save") { var s = {}; ["color", "w", "st", "fill", "fo", "tc", "fs"].forEach(function (q) { if (d[q] !== undefined) s[q] = d[q]; }); DSTY[d.type] = s; store("qlc-dsty", JSON.stringify(DSTY)); toastMsg("Saved: new " + (TNAME[d.type] || "drawings") + " will use this style."); }
      else if (t === "apply" && DSTY[d.type]) setD(function (x) { Object.assign(x, DSTY[d.type]); });
      else if (t === "reset") { delete DSTY[d.type]; store("qlc-dsty", JSON.stringify(DSTY)); }
      ftpClose(); } });
  ftp.addEventListener("input", function (e) { var el = e.target, k = ftp._for;
    if (el.hasAttribute("data-pcc")) setD(function (x) { if (k === "col") x.color = el.value; else if (k === "fill") { x.fill = el.value; if (x.fo === undefined) x.fo = 0.2; } else x.tc = el.value; });
    else if (el.hasAttribute("data-pop")) setD(function (x) { x.fo = +el.value / 100; if (!x.fill) x.fill = dcol(x); }); });
  document.addEventListener("pointerdown", function (e) { if (!ftp.hidden && !ftp.contains(e.target) && !ftb.contains(e.target)) ftpClose(); });
  floatBar(ftb, box, "qlc-ftbpos2", ".qlc-fgrip", 0.5, 0.02);
  /* phone/PC notification for alerts: shown through the service worker so it STAYS in the notification panel until the user removes it
     (requireInteraction); page-only "new Notification" is closed automatically by Android/Chrome. Each alert gets its own tag so none replace each other. */
  /* every alert (price line, indicator, Teacher Mode) also goes to the alert log and, if set up, to Telegram / WhatsApp */
  var ALOG = []; try { ALOG = JSON.parse(localStorage.getItem("qlc-alog") || "[]") || []; } catch (e) { ALOG = []; }
  var ALTG = {}; try { ALTG = JSON.parse(localStorage.getItem("qlc-altg") || "{}") || {}; } catch (e) { ALTG = {}; }
  function alOut(msg, test) { if (!test) { ALOG.unshift({ t: Date.now(), m: String(msg).slice(0, 240) }); ALOG = ALOG.slice(0, 200); try { localStorage.setItem("qlc-alog", JSON.stringify(ALOG)); } catch (e) {} }
    var txt = "🔔 Qazi Forex Tips chart alert\n" + msg + "\nqaziforextips.com/chart.html";
    if (ALTG.tgOn && ALTG.tgTok && ALTG.tgChat) try { fetch("https://api.telegram.org/bot" + String(ALTG.tgTok).replace(/[^\w:-]/g, "") + "/sendMessage", { method: "POST", mode: "no-cors", body: new URLSearchParams({ chat_id: ALTG.tgChat, text: txt }) }).catch(function () {}); } catch (e) {}
    if (ALTG.waOn && ALTG.waPhone && ALTG.waKey) try { fetch("https://api.callmebot.com/whatsapp.php?phone=" + encodeURIComponent(ALTG.waPhone) + "&text=" + encodeURIComponent(txt) + "&apikey=" + encodeURIComponent(ALTG.waKey), { mode: "no-cors" }).catch(function () {}); } catch (e) {} }
  function sysNotify(msg) { alOut(msg);
    try { if (!window.Notification || Notification.permission !== "granted") return; } catch (e) { return; }
    var opt = { body: msg, icon: "/img/pwa-192.png", badge: "/img/pwa-badge-96.png", tag: "qlc-" + Date.now(), renotify: true, requireInteraction: true, vibrate: [200, 100, 200], data: { url: location.pathname + location.search } };
    function page() { try { new Notification("Qazi Forex Tips chart alert", opt); } catch (e) {} }
    if (navigator.serviceWorker && navigator.serviceWorker.getRegistration) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.showNotification) r.showNotification("Qazi Forex Tips chart alert", opt).catch(page); else page(); }).catch(page);
    else page();
  }
  /* price alerts on line drawings (checked on every price update while the page is open) */
  function lineAt(d, t) { if (d.type === "hline" || d.type === "hray" || d.type === "crossline") return d.p1; if (d.t2 === undefined || d.t2 === d.t1) return d.p1; return d.p1 + (d.p2 - d.p1) * (t - d.t1) / (d.t2 - d.t1); }
  var beepCx = null;
  function beep() { try { beepCx = beepCx || new (window.AudioContext || window.webkitAudioContext)(); var o = beepCx.createOscillator(), g = beepCx.createGain(); o.frequency.value = 880; g.gain.value = 0.08; o.connect(g); g.connect(beepCx.destination); o.start(); setTimeout(function () { o.frequency.value = 660; }, 180); setTimeout(function () { o.stop(); }, 420); } catch (e) {} }
  function alertCheck() { var b = raw[raw.length - 1]; if (!b) return; var px = b.close + off, fired = false;
    drawings.forEach(function (d) { if (!d.alert || !ALT[d.type]) return; var lv = lineAt(d, b.time); if (lv === null || isNaN(lv)) return; var side = px >= lv ? 1 : -1; if (d._side === undefined) { d._side = side; return; }
      if (side !== d._side) { d._side = side; d.alert = false; fired = true; var msg = symLbl(sym.id) + " crossed " + (TNAME[d.type] || "line") + " at " + fmt(lv) + " (price " + fmt(px) + ")"; toastMsg("🔔 " + msg); beep();
        sysNotify(msg); } });
    if (fired) { saveDrawings(); ftbFor = -2; } }
  /* drawing settings dialog: Style / Text / Coordinates / Visibility (like TradingView) */
  var ddlg = document.createElement("div"); ddlg.className = "qlc-dlg qlc-edlg"; ddlg.hidden = true; ddlg.setAttribute("role", "dialog"); ddlg.setAttribute("aria-modal", "true"); root.appendChild(ddlg);
  var dsI = -1, dsBak = null, dsTab = "style", dsRen = false;
  function dsOpen(i) { cmClose(); ftpClose(); dsI = i; dsBak = JSON.stringify(drawings[i]); dsTab = drawings[i] && (drawings[i].type === "long" || drawings[i].type === "short" || VPDT[drawings[i].type]) ? "inp" : "style"; dsRen = false; dsRender(); ddlg.hidden = false; }
  function dsPts(d) { var L = []; /* [price key, label, price, time key] */
    if (d.pts) d.pts.forEach(function (v, j) { L.push(["pts." + j, "#" + (j + 1), v.p, "pts." + j]); });
    else { var ls = d.type === "long" || d.type === "short";
      if (d.type === "vline") L.push([null, "#1", null, "t1"]); else if (d.type === "hline") L.push(["p1", "Price", d.p1, null]);
      else { if (d.p1 !== undefined) L.push(["p1", ls ? "Entry" : "#1", d.p1, d.t1 !== undefined ? "t1" : null]); if (d.p2 !== undefined) L.push(["p2", "#2", d.p2, d.t2 !== undefined ? "t2" : null]); else if (d.t2 !== undefined) L.push([null, ls ? "Box end" : "#2", null, "t2"]); }
      if (d.tp !== undefined) L.push(["tp", "Take profit", d.tp, null]); if (d.sl !== undefined) L.push(["sl", "Stop loss", d.sl, null]); }
    return L; }
  function tv2(k) { var d = drawings[dsI]; if (k.indexOf("pts.") === 0) return d.pts[+k.slice(4)].t; return d[k]; }
  var STY3 = [[0, "Solid"], [1, "Dashed"], [2, "Dotted"]], VPDT = { fixedvp: 1, anchoredvp: 1 };
  function dSw(k, v) { return '<input type="color" data-dk="' + k + '" value="' + (/^#[0-9a-f]{6}$/i.test(v || "") ? v : "#2962ff") + '" aria-label="Colour">'; }
  function dSel(k, cur, opts, lab) { return '<select data-ds="' + k + '" aria-label="' + (lab || k) + '">' + opts.map(function (o) { return '<option value="' + o[0] + '"' + (String(cur) === String(o[0]) ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>"; }
  function dChk(k, on, lab) { return '<label><input type="checkbox" data-dc="' + k + '"' + (on ? " checked" : "") + "> " + lab + "</label>"; }
  function xLab(d) { return d.xl && d.xr ? "Extend left and right" : d.xl ? "Extend left" : d.xr ? "Extend right" : "Don't extend"; }
  function dExt(d, lL, lR) { return dRow("Extend", '<div class="qlc-xdd"><button type="button" class="qlc-xbt" data-xdd aria-haspopup="true" aria-expanded="false"><span data-xlab>' + xLab(d) + '</span><svg viewBox="0 0 10 6" width="10" height="6" aria-hidden="true"><path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><div class="qlc-xpop" hidden>' + dChk("xl", !!d.xl, lL || "Extend left") + dChk("xr", !!d.xr, lR || "Extend right") + "</div></div>"); }
  function dRow(a, b) { return '<div class="qlc-row">' + (a.charAt(0) === "<" ? a : "<span>" + a + "</span>") + '<span class="c2">' + (b || "") + "</span></div>"; }
  function dW(d, def) { var cur = String(d.w || def); return '<select data-dn="w" aria-label="Width">' + W4.map(function (o) { return '<option value="' + o[0] + '"' + (cur === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>"; }
  function dStyle(d, c) { var T = d.type, line = dRow(T === "rect" ? "Border" : "Line", dSw("color", c) + dW(d, 1.5) + dSel("st", d.st || 0, STY3, "Line style")),
      bgr = FILLT[T] ? dRow(dChk("bgf", d.fo !== 0, "Background"), dSw("fill", d.fill || c) + '<input type="range" min="0" max="100" data-dfo value="' + Math.round((d.fo === undefined ? 0.14 : d.fo) * 100) + '" aria-label="Background opacity">') : "";
    if (FIBT[T]) return dRow(dChk("tl", d.tl !== false, "Trend line"), dSw("tlc", d.tlc || "#787b86") + dSel("tls", d.tls === undefined ? 1 : d.tls, STY3, "Trend line style")) +
      dRow("Levels line", dW(d, 1) + dSel("st", d.st || 0, STY3, "Levels line style")) +
      dRow("Extend", dSel("ext", d.ext || 0, T === "fibchannel" ? [[0, "Don't extend"], [2, "Extend right"]] : [[0, "Don't extend"], [1, "Extend left"], [2, "Extend right"], [3, "Extend both"]], "Extend")) +
      '<div class="qlc-fgrid">' + fibLv(d).map(function (l, j) { return '<div class="qlc-fl' + (l[2] ? "" : " off") + '"><input type="checkbox" data-flo="' + j + '"' + (l[2] ? " checked" : "") + ' aria-label="Show level ' + l[0] + '"><input type="number" step="any" data-flv="' + j + '" value="' + l[0] + '" aria-label="Level value"><input type="color" data-flc="' + j + '" value="' + l[1] + '" aria-label="Level colour"></div>'; }).join("") + "</div>" +
      dRow(dChk("one", !!d.one, "Use one color"), dSw("color", c)) +
      (T === "fibchannel" ? "" : dRow(dChk("bg", d.bg !== false, "Background"), '<input type="range" min="0" max="100" data-dfo value="' + Math.round((d.fo === undefined ? 0.12 : d.fo) * 100) + '" aria-label="Background opacity">')) +
      dRow(dChk("rev", !!d.rev, "Reverse")) + (T === "fibchannel" ? "" : dRow(dChk("pr", d.pr !== false, "Prices"))) +
      dRow(dChk("lvl", d.lvl !== false, "Levels"), dSel("pct", d.pct ? 1 : 0, [[0, "Values"], [1, "Percents"]], "Level format")) +
      (T === "fibchannel" ? "" : dRow("Labels", dSel("lh", d.lh || "l", [["l", "Left"], ["r", "Right"]], "Labels horizontal") + dSel("lvp", d.lvp || "m", [["t", "Top"], ["m", "Middle"], ["b", "Bottom"]], "Labels vertical")) +
        dRow("Font size", dSel("fs", d.fs || 12, [10, 11, 12, 14, 16, 20, 24].map(function (z) { return [z, z]; }), "Font size") + '<button type="button" class="qlc-tg' + (d.tb ? " on" : "") + '" data-dtg="tb" aria-label="Bold"><b>B</b></button>')) +
      (T === "fib" ? dRow(dChk("log", !!d.log, "Fib levels based on log scale")) : "");
    if (VPDT[T]) return dRow("Up volume", dSw("vuc", d.vuc || "#2962ff")) + dRow("Down volume", dSw("vdc", d.vdc || "#fbc02d")) +
      dRow(dChk("vpoc", d.vpoc !== false, "POC (most traded price)"), dSw("vpc", d.vpc || "#f23645")) + dRow(dChk("vval", !!d.vval, "Value area high / low lines"), dSw("vac", d.vac || "#2962ff")) +
      dRow(dChk("vlb", !!d.vlb, "Price labels")) + dRow(dChk("vxp", !!d.vxp, "Extend POC / VA lines right")) + dRow("Range borders", dSw("color", c));
    if (T === "long" || T === "short") return dRow("Lines", dSw("color", d.color || "#787b86") + dW(d, 1)) + dRow("Target color", dSw("tpc", d.tpc || "#089981")) + dRow("Stop color", dSw("slc", d.slc || "#f23645")) +
      dRow(dChk("cmp", !!d.cmp, "Compact stats mode")) + dRow(dChk("as", !!d.as, "Always show stats"));
    if (T === "trend" || T === "ray") return line + dRow("Line ends", dSel("la", d.la || 0, [[0, "Normal"], [1, "Arrow"]], "Left end") + dSel("ra", d.ra || 0, [[0, "Normal"], [1, "Arrow"]], "Right end")) +
      (T === "trend" ? dExt(d) : dRow(dChk("xl", !!d.xl, "Extend left line"))) + dRow(dChk("mp", !!d.mp, "Middle point")) + dRow(dChk("pl", !!d.pl, "Price labels")) +
      dRow("Stats", dSel("stt", d.stt || 0, [[0, "Hidden"], [1, "Compact"], [2, "Values"]], "Stats")) + dRow(dChk("sa", !!d.sa, "Always show stats"));
    if (T === "hline" || T === "hray") return line + dRow(dChk("plbl", d.plbl !== false, "Price label"));
    if (T === "rect") return dExt(d) + line + dRow(dChk("mdl", !!d.mdl, "Middle line"), dSw("mdc", d.mdc || c)) + bgr;
    return line + bgr; }
  function dsRender() { var d = drawings[dsI]; if (!d) { ddlg.hidden = true; return; } var c = dcol(d), h = "", tabs = (d.type === "long" || d.type === "short" || VPDT[d.type] ? [["inp", "Inputs"]] : []).concat([["style", "Style"]]).concat(TXTT[d.type] || LBLT[d.type] ? [["text", "Text"]] : []).concat([["coord", "Coordinates"], ["vis", "Visibility"]]);
    if (dsTab === "style") h = dStyle(d, c);
    else if (dsTab === "text") h = dRow("Text", dSw("tc", d.tc || (TXTT[d.type] ? "#ffffff" : c)) + dSel("fs", d.fs || 14, [10, 11, 12, 13, 14, 16, 18, 20, 24, 28, 32, 40].map(function (z) { return [z, z]; }), "Font size") +
        '<button type="button" class="qlc-tg' + (d.tb ? " on" : "") + '" data-dtg="tb" aria-label="Bold"><b>B</b></button><button type="button" class="qlc-tg' + (d.ti ? " on" : "") + '" data-dtg="ti" aria-label="Italic"><i>I</i></button>') +
      '<textarea data-dtext rows="4" aria-label="Text">' + QE(d.text || "") + "</textarea>" + (d.type === "table" ? '<p class="qlc-snone">Table: separate cells with | and rows with a new line or ;</p>' : "") +
      (LBLT[d.type] ? dRow("Text alignment", dSel("tv", d.tv || (d.type === "rect" ? "m" : "t"), [["t", "Top"], ["m", "Middle"], ["b", "Bottom"]], "Vertical") + dSel("th", d.th || "c", [["l", "Left"], ["c", "Center"], ["r", "Right"]], "Horizontal")) : "");
    else if (dsTab === "inp" && VPDT[d.type]) h = [["vr", "Rows", d.vr || 24, 4, 200, 1], ["vva", "Value area %", d.vva || 70, 30, 95, 1], ["vw", "Width (% of the range)", d.vw || 35, 5, 100, 1]].map(function (r) { return '<div class="qlc-row"><span>' + r[1] + '</span><input type="number" min="' + r[3] + '" max="' + r[4] + '" step="' + r[5] + '" data-dn="' + r[0] + '" value="' + r[2] + '"></div>'; }).join("") +
      dRow("Volume", dSel("vm", d.vm || 0, [[0, "Up / Down"], [1, "Total"], [2, "Delta"]], "Volume")) + '<p class="qlc-snone">On forex and gold this feed has no real volume, so the profile counts time at price (like most retail charts).</p>';
    else if (dsTab === "inp") { var PS = posStats(d); h = [["ac", "Account size", d.ac || 1000, "1"], ["ls", "Lot size (contract)", d.ls || 1, "any"], ["rk", "Risk %", d.rk === undefined ? 1 : d.rk, "0.1"]].map(function (r) { return '<div class="qlc-row"><span>' + r[1] + '</span><input type="number" min="0" step="' + r[3] + '" data-dn="' + r[0] + '" value="' + r[2] + '"></div>'; }).join("") +
      '<p class="qlc-snone">Risk amount: ' + nfmt((d.ac || 1000) * (d.rk === undefined ? 1 : d.rk) / 100, 2) + " · Qty: " + nfmt(PS.qty, 2) + " · R:R " + PS.rr.toFixed(2) + "</p>"; }
    else if (dsTab === "coord") h = dsPts(d).map(function (r) { var lab = r[1] + (r[2] !== null && r[3] ? " (price, bar)" : r[2] !== null ? " (price)" : " (bar)"), bi = r[3] ? Math.round(t2l(tv2(r[3]))) : null;
        return '<div class="qlc-row qlc-crow"><span>' + lab + '</span><span class="c2">' + (r[2] !== null ? '<input type="number" step="any" data-dp="' + r[0] + '" value="' + (+r[2]).toFixed(Math.max(2, DP())) + '" aria-label="Price">' : "") + (r[3] ? '<input type="number" step="1" data-db="' + r[3] + '" value="' + bi + '" aria-label="Bar">' : "") + "</span></div>"; }).join("");
    else h = visHTML(d, "d");
    ddlg.innerHTML = '<div class="qlc-dbox qlc-ebox"><div class="qlc-dhd"><span class="qlc-dtt">' + (dsRen ? '<input type="text" data-dname value="' + QE(d.nm || TNAME[d.type] || "Drawing") + '" aria-label="Drawing name">' : QE(d.nm || TNAME[d.type] || "Drawing") + '<button type="button" class="qlc-ren" data-dx="ren" aria-label="Rename" title="Rename"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg></button>') + '</span><button type="button" data-dx="close" aria-label="Close">×</button></div><div class="qlc-htabs">' + tabs.map(function (t2) { return '<button type="button" data-dtab="' + t2[0] + '"' + (t2[0] === dsTab ? ' class="on"' : "") + ">" + t2[1] + "</button>"; }).join("") +
      '</div><div class="qlc-dpane">' + h + '</div><div class="qlc-dft"><span class="qlc-tplw"><button type="button" data-dx="tplm" aria-haspopup="true">Template <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10l5 5 5-5"/></svg></button><span class="qlc-tplm" hidden>' + dTplMenu(d) + '<button type="button" data-dx="tpl">Save as default</button><button type="button" data-dx="tpla">Apply default</button><button type="button" data-dx="tplr">Reset settings</button></span></span><span style="display:flex;gap:8px"><button type="button" data-dx="cancel">Cancel</button><button type="button" class="ok" data-dx="ok">Ok</button></span></div></div>';
    if (dsRen) { var ni = ddlg.querySelector("[data-dname]"); if (ni) { ni.focus(); ni.select(); } } }
  function tplList(ty) { var T = DSTY._tpl && DSTY._tpl[ty]; return T && typeof T === "object" ? T : {}; }
  function dTplMenu(d) { var L = tplList(d.type), ks = Object.keys(L).sort();
    return '<span class="qlc-tsv"><input type="text" data-tname maxlength="40" placeholder="New template name" aria-label="Template name"><button type="button" data-dx="tsv">Save</button></span>' +
      (ks.length ? '<span class="qlc-tlh">My templates</span>' + ks.map(function (k) { return '<span class="qlc-tli"><button type="button" data-dx="tap" data-tn="' + QE(k) + '">' + QE(k) + '</button><button type="button" data-dx="tdl" data-tn="' + QE(k) + '" title="Delete template" aria-label="Delete template">×</button></span>'; }).join("") : '<span class="qlc-tlh">No saved templates for this tool yet</span>') + '<span class="qlc-tsep"></span>'; }
  function tplSave(d, nm) { nm = String(nm || "").trim().slice(0, 40); if (!nm) { toastMsg("Type a name for the template first."); return false; } var st = {}; SK.forEach(function (q) { if (d[q] !== undefined) st[q] = cp(d[q]); }); DSTY._tpl = DSTY._tpl || {}; DSTY._tpl[d.type] = tplList(d.type); DSTY._tpl[d.type][nm] = st; store("qlc-dsty", JSON.stringify(DSTY)); toastMsg("Template saved: " + nm); return true; }
  function dsClose(keep) { if (!keep && dsBak !== null && drawings[dsI]) { drawings[dsI] = JSON.parse(dsBak); saveDrawings(); var b0 = drawings[dsI]; if (b0 && DSTY[b0.type]) { DSTY[b0.type] = {}; rememberStyle(b0); } } else if (keep && dsBak !== null && dsBak !== JSON.stringify(drawings[dsI])) { undoS.push(JSON.stringify(drawings.map(function (x, j) { return j === dsI ? JSON.parse(dsBak) : x; }))); redoS = []; } ddlg.hidden = true; dsBak = null; ftbFor = -2; dirty = true; }
  ddlg.addEventListener("click", function (e) { if (e.target === ddlg) return dsClose(false); var xo = e.target.closest(".qlc-xdd"); ddlg.querySelectorAll(".qlc-xdd").forEach(function (x) { if (x !== xo) { x.querySelector(".qlc-xpop").hidden = true; x.querySelector("[data-xdd]").setAttribute("aria-expanded", "false"); } });
    var b = e.target.closest("button"); if (b && b.hasAttribute("data-xdd")) { var xp = b.nextElementSibling; xp.hidden = !xp.hidden; b.setAttribute("aria-expanded", String(!xp.hidden)); return; } if (!b) return;
    if (b.hasAttribute("data-dtab")) { dsTab = b.getAttribute("data-dtab"); dsRen = false; dsRender(); return; }
    var d = drawings[dsI]; if (b.hasAttribute("data-dtg") && d) { var k = b.getAttribute("data-dtg"); d[k] = !d[k]; b.classList.toggle("on", !!d[k]); rememberStyle(d); saveDrawings(); dirty = true; return; }
    var a = b.getAttribute("data-dx"), mn = ddlg.querySelector(".qlc-tplm"); if (a !== "tplm" && mn) mn.hidden = true;
    if (a === "ok") dsClose(true); else if (a === "cancel" || a === "close") dsClose(false);
    else if (a === "ren") { dsRen = true; dsRender(); }
    else if (a === "tplm") { if (mn) mn.hidden = !mn.hidden; }
    else if (a === "tpl") { var s = {}; SK.forEach(function (q) { if (d[q] !== undefined) s[q] = cp(d[q]); }); DSTY[d.type] = s; store("qlc-dsty", JSON.stringify(DSTY)); toastMsg("Saved as the default style for " + (TNAME[d.type] || "this tool") + "."); }
    else if (a === "tpla") { var s2 = DSTY[d.type] || {}; SK.forEach(function (q) { delete d[q]; }); Object.keys(s2).forEach(function (q) { d[q] = cp(s2[q]); }); saveDrawings(); dirty = true; dsRender(); }
    else if (a === "tsv") { var ti = ddlg.querySelector("[data-tname]"); if (tplSave(d, ti && ti.value)) dsRender(); else if (mn) mn.hidden = false; }
    else if (a === "tap") { var s3 = tplList(d.type)[b.getAttribute("data-tn")]; if (s3) { SK.forEach(function (q) { delete d[q]; }); Object.keys(s3).forEach(function (q) { d[q] = cp(s3[q]); }); rememberStyle(d); saveDrawings(); dirty = true; dsRender(); } }
    else if (a === "tdl") { var L3 = tplList(d.type), tn = b.getAttribute("data-tn"); if (L3[tn]) { delete L3[tn]; DSTY._tpl[d.type] = L3; store("qlc-dsty", JSON.stringify(DSTY)); dsRender(); var m3 = ddlg.querySelector(".qlc-tplm"); if (m3) m3.hidden = false; } }
    else if (a === "tplr") { SK.forEach(function (q) { delete d[q]; }); DSTY[d.type] = {}; store("qlc-dsty", JSON.stringify(DSTY)); saveDrawings(); dirty = true; dsRender(); } });
  function dsChange(e) { var el = e.target, d = drawings[dsI]; if (!d) return;
    if (el.hasAttribute("data-dk")) { d[el.getAttribute("data-dk")] = el.value; if (el.getAttribute("data-dk") === "fill" && d.fo === undefined) d.fo = 0.2; }
    else if (el.hasAttribute("data-dn")) d[el.getAttribute("data-dn")] = +el.value;
    else if (el.hasAttribute("data-dfo")) { d.fo = +el.value / 100; if (!d.fill) d.fill = dcol(d); }
    else if (el.getAttribute("data-dc") === "bgf") { d.fo = el.checked ? (d.fo || 0.2) : 0; if (!d.fill) d.fill = dcol(d); }
    else if (el.hasAttribute("data-dc")) { d[el.getAttribute("data-dc")] = el.checked; var xl = el.closest(".qlc-xdd"); if (xl) xl.querySelector("[data-xlab]").textContent = xLab(d); }
    else if (el.hasAttribute("data-ds")) { var sv = el.value; d[el.getAttribute("data-ds")] = sv !== "" && !isNaN(+sv) ? +sv : sv; }
    else if (el.hasAttribute("data-flo") || el.hasAttribute("data-flv") || el.hasAttribute("data-flc")) { if (!d.lv) d.lv = JSON.parse(JSON.stringify(FIBD)); var fj, fl;
      if (el.hasAttribute("data-flo")) { fj = +el.getAttribute("data-flo"); d.lv[fj][2] = el.checked ? 1 : 0; fl = el.closest(".qlc-fl"); if (fl) fl.classList.toggle("off", !el.checked); }
      else if (el.hasAttribute("data-flc")) d.lv[+el.getAttribute("data-flc")][1] = el.value; else { if (el.value === "" || isNaN(+el.value)) return; d.lv[+el.getAttribute("data-flv")][0] = +el.value; } }
    else if (el.hasAttribute("data-dname")) { d.nm = el.value; saveDrawings(); return; }
    else if (el.hasAttribute("data-db")) { if (el.value === "" || isNaN(+el.value)) return; var bt = l2t(Math.round(+el.value)), bk = el.getAttribute("data-db"); if (bt === null) return; if (bk.indexOf("pts.") === 0) d.pts[+bk.slice(4)].t = bt; else d[bk] = bt; }
    else if (el.hasAttribute("data-dtext")) d.text = el.value;
    else if (el.hasAttribute("data-dp")) { if (el.value === "" || isNaN(+el.value)) return; var k = el.getAttribute("data-dp"), v = +el.value; if (k.indexOf("pts.") === 0) d.pts[+k.slice(4)].p = v; else d[k] = v; }
    else if (visSet(d, el, "d")) { saveDrawings(); dirty = true; return; }
    else return; rememberStyle(d); saveDrawings(); dirty = true; }
  ddlg.addEventListener("input", dsChange); ddlg.addEventListener("change", dsChange);
  ddlg.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") { if (dsRen) { dsRen = false; dsRender(); } else dsClose(false); return; } if (e.key === "Enter" && e.target.hasAttribute("data-dname")) { dsRen = false; dsRender(); return; } if (e.key === "Enter" && e.target.hasAttribute("data-tname")) { e.preventDefault(); var dd = drawings[dsI]; if (dd && tplSave(dd, e.target.value)) dsRender(); return; } if (e.key === "Enter" && e.target.tagName === "INPUT") dsClose(true); });
  /* right-click menus like TradingView: chart, drawing, price scale and time scale */
  var cm = $(".qlc-cm"), cmPrice = null, cmHit = null, cmT = null, clip = null, vlock = null;
  function cmP() { return cm.parentNode || root; }
  function cmClose() { if (!cm.hidden) cm.hidden = true; var c2 = cmP().querySelector(".qlc-cm2"); if (c2) c2.remove(); }
  function nInd() { return Object.keys(ind).filter(function (k) { return ind[k]; }).length + STD.length; }
  function rmDrawings() { if (drawings.length) { snap(); drawings = []; sel = -1; saveDrawings(); dirty = true; } }
  function rmIndicators() { STD.length = 0; stRebuild(); Object.keys(ind).forEach(function (k) { ind[k] = false; }); store("qlc-ind", JSON.stringify(ind)); root.querySelectorAll("[data-ind]").forEach(function (c) { c.checked = false; }); fullData(); }
  function paste() { if (!clip) return; snap(); var c2 = JSON.parse(clip), sh = 5 * tf[1]; ["t1", "t2"].forEach(function (k) { if (c2[k] !== undefined) c2[k] += sh; }); if (c2.pts) c2.pts.forEach(function (v) { v.t += sh; }); drawings.push(c2); sel = drawings.length - 1; clip = JSON.stringify(c2); saveDrawings(); dirty = true; }
  function setSet(k, v) { SET[k] = v; saveSet(); applySettings(); fullData(); ctPaint(); countdown(); }
  /* context menu like TradingView: thin icon column, label, grey shortcut, clean separators */
  var CMI = { sub_order: '<path d="M12 4l8 4-8 4-8-4z"/><path d="M4 12l8 4 8-4"/><path d="M4 16l8 4 8-4"/>', vo_front: '<rect x="9" y="9" width="11" height="11" rx="1"/><path d="M15 5H5v10"/>', vo_fwd: '<path d="M12 19V7"/><path d="M7 11l5-5 5 5"/>', vo_bwd: '<path d="M12 5v12"/><path d="M7 13l5 5 5-5"/>', vo_back: '<rect x="4" y="4" width="11" height="11" rx="1"/><path d="M9 19h10V9"/>', sn_dl: '<path d="M12 4v11"/><path d="M7 10l5 5 5-5"/><path d="M5 19h14"/>', sn_cp: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', sn_link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>', sn_tab: '<path d="M14 4h6v6"/><path d="M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    sn_wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-2-1-1 .8a4 4 0 0 1-2.2-2.2l.8-1-1-2z"/>', sn_fb: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M15 8.5h-1.5a1.5 1.5 0 0 0-1.5 1.5V20"/><path d="M10 13h5"/>', reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4h4"/>', copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>', paste: '<rect x="6" y="5" width="12" height="16" rx="2"/><path d="M9 5V3h6v2"/>',
    alert_px: '<circle cx="12" cy="13" r="7"/><path d="M12 10v3l2 2M5 4l-2 2M19 4l2 2"/>', hl: '<path d="M3 12h18"/><circle cx="12" cy="12" r="2"/>', vlock: '<path d="M12 3v18"/><rect x="8" y="10" width="8" height="6" rx="1"/>', tree: '<path d="M5 5h6M5 12h14M5 19h10"/><circle cx="3" cy="5" r=".5"/>',
    rmd: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', rmi: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', rma: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', ddel: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    hide: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', d_hide: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6 0 10 7 10 7a17 17 0 0 1-3 3.6M6.6 6.6A17 17 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 4.4-1"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', dlock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    ind: '<path d="M4 18l5-6 4 3 7-9"/><path d="M17 6h3v3"/>', multi: '<rect x="3" y="4" width="8" height="16" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/>', shot: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>', full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    set: '<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/><circle cx="12" cy="12" r="3"/>', d_set: '<path d="M12 2l8.7 5v10L12 22l-8.7-5V7z"/><circle cx="12" cy="12" r="3"/>', clone: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>', d_copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    d_front: '<rect x="8" y="8" width="12" height="12" rx="1"/><path d="M4 16V4h12"/>', d_back: '<rect x="4" y="4" width="12" height="12" rx="1"/><path d="M20 8v12H8"/>' };
  function kbdTV(k) { return String(k).replace(/\+/g, " + "); }
  function cmShow(it, q) {
    var html = [], prevHr = true;
    it.forEach(function (x) {
      if (x === "-") { if (!prevHr) html.push("<hr>"); prevHr = true; return; }
      prevHr = false; if (typeof x === "string") { html.push('<p class="h">' + x + "</p>"); return; }
      var ic = CMI[x[0]] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + CMI[x[0]] + "</svg>" : "";
      var sub = x[0].indexOf("sub_") === 0;
      html.push('<button type="button" role="menuitem" data-cm="' + x[0] + '"' + (sub ? ' aria-haspopup="true"' : "") + '><i class="ci">' + (x[3] === undefined ? ic : (x[3] ? "✓" : "")) + "</i><span>" + String(x[1]).replace(/^🔔\s*/, "") + "</span>" + (sub ? '<kbd class="sub">›</kbd>' : x[2] ? "<kbd>" + kbdTV(x[2]) + "</kbd>" : "") + "</button>"); });
    while (html.length && html[html.length - 1] === "<hr>") html.pop();
    cm.innerHTML = html.join("");
    cm.hidden = false; var mw = cm.offsetWidth, mh = cm.offsetHeight;
    cm.style.left = Math.max(4, Math.min(q.x + XO(), box.clientWidth - mw - 4)) + "px"; cm.style.top = Math.max(4, Math.min(q.y, box.clientHeight - mh - 4)) + "px";
  }
  /* ---------- drawing submenus: Visual order + Visibility on intervals (like TradingView) ---------- */
  var VB = ["sec", "min", "hr", "day", "wk", "mon"];
  function visPreset(d) { var b = tfB(), v = tfVal(), bi = VB.indexOf(b), R = {}; VISR.forEach(function (V) { R[V[0]] = V; });
    var on = function (k) { return !d.vis || d.vis[k] !== false; }, rng = function (k) { return (d.vr && d.vr[k]) || [R[k][2], R[k][3]]; }, full = function (k) { var r = rng(k); return on(k) && r[0] === R[k][2] && r[1] === R[k][3]; }, off = function (k) { return !on(k); };
    var lo = VB.slice(0, bi), hi = VB.slice(bi + 1), r = rng(b);
    if (VB.every(full)) return "all";
    if (on(b) && r[0] === v && r[1] === v && lo.every(off) && hi.every(off)) return "only";
    if (on(b) && r[0] === v && r[1] === R[b][3] && lo.every(off) && hi.every(full)) return "up";
    if (on(b) && r[0] === R[b][2] && r[1] === v && hi.every(off) && lo.every(full)) return "down";
    return ""; }
  function drVis(d, k) { if (d.lock && k !== "all") { /* locked drawings can still change visibility */ }
    snap(); var b = tfB(), v = tfVal(), bi = VB.indexOf(b), R = {}; VISR.forEach(function (V) { R[V[0]] = V; });
    if (k === "all") { delete d.vis; delete d.vr; }
    else { d.vis = {}; d.vr = {}; VB.forEach(function (c, i) { var below = i < bi, above = i > bi;
        if (c === b) { d.vis[c] = true; d.vr[c] = k === "only" ? [v, v] : k === "up" ? [v, R[c][3]] : [R[c][2], v]; }
        else d.vis[c] = k === "up" ? above : k === "down" ? below : false; }); }
    saveDrawings(); dirty = true;
    toastMsg({ all: "Shown on all timeframes", up: "Shown on " + tf[2] + " and higher timeframes", down: "Shown on " + tf[2] + " and lower timeframes", only: "Shown on " + tf[2] + " only" }[k]); }
  function drOrder(i, k) { snap(); var d = drawings.splice(i, 1)[0], j = k === "front" ? drawings.length : k === "back" ? 0 : k === "fwd" ? Math.min(drawings.length, i + 1) : Math.max(0, i - 1);
    drawings.splice(j, 0, d); sel = j; saveDrawings(); dirty = true; }
  function cmSub(btn) { var old = cmP().querySelector(".qlc-cm2"); clearTimeout(cm._st); if (old) { if (old._for === btn.getAttribute("data-cm")) return; old.remove(); }
    var a = btn.getAttribute("data-cm"), d = cmHit && drawings[cmHit.i], it;
    if (a === "sub_dw") it = [["dwin", "Show data window", "", dwOpen], ["dwI", "Indicator values", "", SET.dwI !== false], ["dwX", "Change and range", "", SET.dwX !== false], ["dwV", "Volume", "", SET.dwV !== false]];
    else if (a === "sub_ev") it = [["evH", "High impact", "", !!SET.evH], ["evM", "Medium impact", "", !!SET.evM], ["evL", "Low impact", "", !!SET.evL], ["evCs", "Only this chart's currencies", "", SET.evC !== "all"], ["evCa", "All currencies", "", SET.evC === "all"], ["evS", "Event settings…"]];
    else if (!d) return;
    else if (a === "sub_order") { var n = drawings.length, i = cmHit.i; it = [["vo_front", "Bring to front", "", undefined, i >= n - 1], ["vo_fwd", "Bring forward", "", undefined, i >= n - 1], ["vo_bwd", "Send backward", "", undefined, i <= 0], ["vo_back", "Send to back", "", undefined, i <= 0]]; }
    else { var cur = visPreset(d); it = [["vi_up", "Current interval and above", "", cur === "up"], ["vi_down", "Current interval and below", "", cur === "down"], ["vi_only", "Current interval only", "", cur === "only"], ["vi_all", "All intervals", "", cur === "all"]]; }
    var m = document.createElement("div"); m.className = "qlc-cm qlc-cm2"; m._for = a; m.setAttribute("role", "menu");
    m.innerHTML = it.map(function (x) { var ic = CMI[x[0]] ? '<svg viewBox="0 0 24 24" aria-hidden="true">' + CMI[x[0]] + "</svg>" : ""; return '<button type="button" role="menuitem" data-cm="' + x[0] + '"' + (x[4] ? " disabled" : "") + '><i class="ci">' + (x[3] === undefined ? ic : (x[3] ? "✓" : "")) + "</i><span>" + x[1] + "</span></button>"; }).join("");
    m.addEventListener("mouseover", function () { clearTimeout(cm._st); });
    m.addEventListener("click", function (e) { var b2 = e.target.closest("[data-cm]"); if (!b2 || b2.disabled) return; var t = document.createElement("button"); t.type = "button"; t.hidden = true; t.setAttribute("data-cm", b2.getAttribute("data-cm")); cm.appendChild(t); t.click(); t.remove(); m.remove(); });
    cmP().appendChild(m); var bw = cm.offsetWidth, mw = m.offsetWidth, W = box.clientWidth + XO(), left = cm.offsetLeft + bw + mw + 4 <= W ? cm.offsetLeft + bw - 4 : cm.offsetLeft - mw + 4;
    var top = cm.offsetTop + btn.offsetTop - cm.scrollTop - 6; m.style.left = Math.max(4, left) + "px"; m.style.top = Math.max(4, Math.min(top, box.clientHeight - m.offsetHeight - 4)) + "px";
    cm.querySelectorAll("[data-cm^='sub_']").forEach(function (x) { x.classList.toggle("open", x === btn); }); }
  cm.addEventListener("mouseover", function (e) { var b = e.target.closest && e.target.closest("[data-cm]"); if (!b) return; if (b.closest(".qlc-cm2")) { clearTimeout(cm._st); return; } var a = b.getAttribute("data-cm"), o = cmP().querySelector(".qlc-cm2");
    if (a.indexOf("sub_") === 0) { if (!o || o._for !== a) { clearTimeout(cm._st); cm._st = setTimeout(function () { if (!cm.hidden && b.isConnected) cmSub(b); }, 120); } }
    else if (o) { clearTimeout(cm._st); cm._st = setTimeout(function () { var o2 = cmP().querySelector(".qlc-cm2"); if (o2) { o2.remove(); cm.querySelectorAll(".open").forEach(function (x) { x.classList.remove("open"); }); } }, 250); } });
  (function () { var st = document.createElement("style"); st.textContent = "#qlc .qlc-cm:not(.qlc-cm2){max-height:min(80vh,640px);overflow-y:auto}#qlc .qlc-cm2{position:absolute;min-width:250px;z-index:10}#qlc .qlc-cm kbd.sub{font-size:16px!important;padding-left:12px}#qlc .qlc-cm button.open{background:color-mix(in srgb,var(--ink) 7%,transparent)!important}#qlc .qlc-cm button[disabled]{opacity:.4;cursor:default}"; document.head.appendChild(st); })();
  box.addEventListener("contextmenu", function (e) {
    if (sym.tv) return; e.preventDefault(); flyClose();
    if (tool !== "cursor") { /* right-click ends the drawing tool (stay-in-drawing mode), like TradingView */
      if (temp && temp.pts && temp.pts.length > 2 && NPTS[temp.type]) { temp.pts.pop(); finT(); } temp = null; setTool("cursor"); lockChart(false); dirty = true; return; }
    var q = pos(e), it = [], pw = paneW(), ph = paneH(); cmHit = null; cmPrice = y2p(q.y); cmT = x2t(q.x);
    if (q.x > pw || q.x < 0) { /* price scale */
      var M = SET.mode;
      it = ["Price scale", ["ps_reset", "Reset price scale", "Alt+R"], ["ps_auto", "Auto (fits data to screen)", "", !!chart.priceScale(SID()).options().autoScale], ["inv", "Invert scale", "Alt+I", !!SET.inv], "-",
        ["alert_px", "🔔 Add alert at " + fmt(cmPrice), "Alt+A"], "-", ["m0", "Regular", "", M === "0"], ["m2", "Percent", "", M === "2"], ["m3", "Indexed to 100", "", M === "3"], ["m1", "Logarithmic", "Alt+L", M === "1"], "-",
        ["side", SID() === "right" ? "Move scale to left" : "Move scale to right"], "Labels", ["l_last", "Symbol last price label", "", !!SET.lastLbl], ["l_cd", "Countdown to bar close", "", !!SET.cd], ["l_hl", "High and low price lines", "", !!SET.hilo], ["l_pdc", "Previous day close price line", "", !!SET.pdc],
        "Lines", ["l_line", "Symbol last price line", "", !!SET.pLine], "-", ["set_sc", "Settings…"]];
    } else if (q.y > ph) { /* time scale */
      it = ["Time scale", ["ts_reset", "Reset time scale"]].concat(tzMenu())
        .concat(["-", ["h24", "24-hours", "", SET.h12 !== "1"], ["h12", "12-hours", "", SET.h12 === "1"], "-", ["set_sy", "Settings…"]]);
    } else {
      cmHit = hit(q.x, q.y); if (cmHit) { sel = cmHit.i; dirty = true; }
      if (cmHit) { var d = drawings[cmHit.i];
        it.push((TNAME[d.type] || "Drawing"), ["sub_order", "Visual order"], ["sub_vis", "Visibility on intervals"], "-", ["clone", "Clone", "Ctrl+Drag"], ["d_copy", "Copy", "Ctrl+C"], ["dlock", d.lock ? "Unlock" : "Lock"], ["d_hide", "Hide"], ["ddel", "Remove", "Del"], "-"); }
      var symN = sym.id.replace(/SPOT$/, ""), nD = drawings.length, nI = nInd();
      it.push(["reset", "Reset chart view", "Alt+R"], "-");
      if (cmPrice !== null) it.push(["copy", "Copy price " + fmt(cmPrice)]);
      if (clip) it.push(["paste", "Paste", "Ctrl+V"]);
      it.push("-");
      if (cmPrice !== null) it.push(["alert_px", "Add alert on " + symN + " at " + fmt(cmPrice), "Alt+A"], ["hl", "Draw horizontal line at " + fmt(cmPrice), "Alt+H"], "-");
      it.push(["vlock", vlock === null ? "Lock vertical cursor line by time" : "Unlock vertical cursor line"], "-", ["tree", "Object tree"], "-");
      if (nD) it.push(["rmd", "Remove " + nD + " drawing" + (nD === 1 ? "" : "s")]);
      if (nI) it.push(["rmi", "Remove " + nI + " indicator" + (nI === 1 ? "" : "s")]);
      if (nD && nI) it.push(["rma", "Remove drawings and indicators"]);
      if (nD) it.push("-", ["hide", hideAll ? "Show all drawings" : "Hide all drawings"], ["lock", lockAll ? "Unlock all drawings" : "Lock all drawings"]);
      it.push("-", ["sub_dw", "Data window"], ["sub_ev", "Economic events (news)"]);
      it.push("-", ["ind", "Add indicator…"], ["multi", "Multi-chart layout…"], ["shot", "Take a snapshot"], ["theme", dark() ? "Light theme" : "Dark theme"], ["full", document.fullscreenElement ? "Exit full screen" : "Full screen"]);
      it.push("-", ["keys", "Keyboard shortcuts", "Ctrl+/"], ["set", "Settings…"]);
    }
    cmShow(it, q);
  });
  cm.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cm]"); if (!b) return; var a = b.getAttribute("data-cm"); if (a.indexOf("sub_") === 0) { cmSub(b); return; } cmClose();
    if (a.indexOf("vo_") === 0 && cmHit && drawings[cmHit.i]) { drOrder(cmHit.i, a.slice(3)); return; }
    if (a.indexOf("vi_") === 0 && cmHit && drawings[cmHit.i]) { drVis(drawings[cmHit.i], a.slice(3)); return; }
    if (a.indexOf("sn_") === 0) { snapAct(a.slice(3)); return; }
    if (a === "keys") { kdOpen("help"); return; }
    if (a === "dwin") { dwToggle(); return; }
    if (/^ev[HML]$/.test(a)) { SET[a] = !SET[a]; saveSet(); dirty = true; if (evAny()) evLoad(); toastMsg({ evH: "High", evM: "Medium", evL: "Low" }[a] + " impact news " + (SET[a] ? "shown" : "hidden")); return; }
    if (/^dw[IXV]$/.test(a)) { SET[a] = SET[a] === false; saveSet(); dwRender(); if (!dwOpen) dwToggle(true); return; }
    if (a === "evCs" || a === "evCa") { SET.evC = a === "evCa" ? "all" : "sym"; saveSet(); dirty = true; toastMsg(SET.evC === "all" ? "News of all currencies shown" : "Only news of this chart's currencies shown"); return; }
    if (a === "evC") { SET.evC = SET.evC === "all" ? "sym" : "all"; saveSet(); dirty = true; toastMsg(SET.evC === "all" ? "News of all currencies shown" : "Only news of this chart's currencies shown"); return; }
    if (a === "evS") { setOpen("events"); return; }
    if (/^mag[012]$/.test(a)) { magnet = +a.slice(3); if (magnet) magLast = magnet; store("qlc-mag", magnet); toggles(); toastMsg(["Magnet off", "Weak magnet on: points stick to Open / High / Low / Close when the mouse is close", "Strong magnet on: points always stick to the nearest Open / High / Low / Close"][magnet]); return; }
    if (a === "shot") { snapAct("dl"); return; }
    if (a === "ind" || a === "multi" || a === "full") { var tb = a === "ind" ? root.querySelector(".qlc-indb") : root.querySelector('[data-act="' + (a === "multi" ? "lay" : a) + '"]'); if (tb) setTimeout(function () { tb.click(); }, 0); return; }
    if (a === "alert_px") { addAlertAt(cmPrice); return; }
    if (a === "d_set" && cmHit) { dsOpen(cmHit.i); return; } if (a === "tree") { treeOpen(); return; }
    if (a.indexOf("st_") === 0 && stMenuFor) { stAct(a.slice(3), stMenuFor); stMenuFor = null; return; }
    if (a === "reset") resetView();
    else if (a === "ps_reset") resetScales();
    else if (a === "ps_auto") { var ps = chart.priceScale(SID()); ps.applyOptions({ autoScale: !ps.options().autoScale }); }
    else if (a === "ts_reset") { chart.timeScale().applyOptions({ barSpacing: 12, rightOffset: +SET.rOff }); store("qlc-bs", "12"); chart.timeScale().scrollToRealTime(); }
    else if (a.charAt(0) === "m" && a.length === 2) setSet("mode", a.charAt(1));
    else if (a === "side") setSet("scalePos", SID() === "right" ? "left" : "right");
    else if (a === "l_last") setSet("lastLbl", !SET.lastLbl); else if (a === "l_cd") setSet("cd", !SET.cd); else if (a === "l_hl") setSet("hilo", !SET.hilo); else if (a === "l_pdc") setSet("pdc", !SET.pdc); else if (a === "l_line") setSet("pLine", !SET.pLine);
    else if (a.indexOf("tz:") === 0) setSet("tz", a.slice(3)); else if (a === "h24") setSet("h12", "0"); else if (a === "h12") setSet("h12", "1");
    else if (a === "set_sc") setOpen("scales"); else if (a === "set_sy") setOpen("symbol");
    else if (a === "copy") { try { navigator.clipboard.writeText(fmt(cmPrice).replace(/,/g, "")); } catch (x) {} }
    else if (a === "paste") paste();
    else if (a === "hl" && cmPrice !== null) { snap(); drawings.push(applyDef({ type: "hline", t1: cmT || raw[raw.length - 1].time, p1: cmPrice })); sel = drawings.length - 1; saveDrawings(); }
    else if (a === "vlock") vlock = vlock === null ? cmT : null;
    else if (a === "tree") treeOpen();
    else if (a === "clone" && cmHit) cloneD(cmHit.i);
    else if (a === "d_copy" && cmHit) clip = JSON.stringify(drawings[cmHit.i]);
    else if ((a === "d_front" || a === "d_back") && cmHit) { snap(); var dd = drawings.splice(cmHit.i, 1)[0]; if (a === "d_front") drawings.push(dd); else drawings.unshift(dd); sel = a === "d_front" ? drawings.length - 1 : 0; saveDrawings(); }
    else if (a === "d_hide" && cmHit) { snap(); drawings[cmHit.i].hid = true; sel = -1; saveDrawings(); }
    else if (a === "dlock" && cmHit) { snap(); drawings[cmHit.i].lock = !drawings[cmHit.i].lock; saveDrawings(); ftbFor = -2; }
    else if (a === "ddel" && cmHit) { snap(); drawings.splice(cmHit.i, 1); sel = -1; saveDrawings(); }
    else if (a === "hide") { hideAll = !hideAll; if (hideAll) sel = -1; toggles(); }
    else if (a === "lock") { lockAll = !lockAll; toggles(); }
    else if (a === "rmd") rmDrawings(); else if (a === "rmi") rmIndicators(); else if (a === "rma") { rmDrawings(); rmIndicators(); }
    else if (a === "inv") setSet("inv", !SET.inv);
    else if (a === "theme") themeToggle(); else if (a === "set") setOpen("symbol");
    dirty = true;
  });
  /* object tree: every drawing and indicator, with show / hide, lock and remove */
  var odlg = $(".qlc-odlg");
  function treeRender() {
    var dr = drawings.map(function (d, i) { return '<div class="qlc-row"><span>' + QE(d.nm || TNAME[d.type] || d.type) + (d.text ? ": " + QE(d.text) : "") + '</span><span class="c2"><button type="button" data-ot="h' + i + '" title="Hide / show">' + (d.hid ? "Show" : "Hide") + '</button><button type="button" data-ot="l' + i + '">' + (d.lock ? "Unlock" : "Lock") + '</button><button type="button" data-ot="x' + i + '" title="Remove">✕</button></span></div>'; }).join("") || '<p class="qlc-none">No drawings on this chart.</p>';
    var ir = IORDER.filter(function (k) { return ind[k]; }).map(function (k) { return '<div class="qlc-row"><span>' + iname(k) + '</span><span class="c2"><button type="button" data-oi="h' + k + '">' + (IS[k].hid ? "Show" : "Hide") + '</button><button type="button" data-oi="s' + k + '">Settings</button><button type="button" data-oi="x' + k + '" title="Remove">✕</button></span></div>'; }).join("") || '<p class="qlc-none">No indicators.</p>';
    odlg.innerHTML = '<div class="qlc-dbox"><div class="qlc-dhd"><span>Object tree</span><button type="button" data-ox="close" aria-label="Close">×</button></div><div class="qlc-dpane"><h4>Drawings (' + drawings.length + ")</h4>" + dr + "<h4>Indicators</h4>" + ir + '</div><div class="qlc-dft"><span style="display:flex;gap:8px"><button type="button" data-ox="rmd">Remove all drawings</button><button type="button" data-ox="rmi">Remove all indicators</button></span><button type="button" class="ok" data-ox="close">Close</button></div></div>';
  }
  function QE(x) { return String(x).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function treeOpen() { treeRender(); odlg.hidden = false; }
  odlg.addEventListener("click", function (e) {
    if (e.target === odlg) { odlg.hidden = true; return; } var b = e.target.closest("button"); if (!b) return;
    var ot = b.getAttribute("data-ot"), oi = b.getAttribute("data-oi"), ox = b.getAttribute("data-ox");
    if (ox === "close") { odlg.hidden = true; return; } if (ox === "rmd") rmDrawings(); if (ox === "rmi") rmIndicators();
    if (ot) { var i = +ot.slice(1), d = drawings[i]; if (d) { snap(); if (ot[0] === "h") d.hid = !d.hid; else if (ot[0] === "l") d.lock = !d.lock; else { drawings.splice(i, 1); sel = -1; } saveDrawings(); dirty = true; } }
    if (oi) { var k = oi.slice(1); if (oi[0] === "h") { IS[k].hid = !IS[k].hid; saveIS(); applyInd(); } else if (oi[0] === "s") { odlg.hidden = true; iOpen(k); return; } else { ind[k] = false; store("qlc-ind", JSON.stringify(ind)); var cb = root.querySelector('[data-ind="' + k + '"]'); if (cb) cb.checked = false; fullData(); } }
    treeRender();
  });
  document.addEventListener("pointerdown", function (e) { if (!cm.hidden && !cm.contains(e.target) && !(e.target.closest && e.target.closest(".qlc-cm2"))) cmClose(); }, true);
  /* settings dialog (Symbol / Status line / Scales / Canvas), changes show live; Cancel restores */
  var dlg = $(".qlc-dlg"), setBak = null, setTab = "symbol";
  /* chart time zone: device, UTC, countries (label shows today's offset, summer / winter handled by the zone) and fixed GMT offsets −12 … +14 */
  var TZC0 = [["Asia/Karachi", "Pakistan (Karachi)"], ["Asia/Kolkata", "India (Kolkata)"], ["Asia/Dhaka", "Bangladesh (Dhaka)"], ["Asia/Kathmandu", "Nepal (Kathmandu)"], ["Asia/Colombo", "Sri Lanka (Colombo)"], ["Asia/Kabul", "Afghanistan (Kabul)"], ["Asia/Tehran", "Iran (Tehran)"],
    ["Asia/Dubai", "UAE (Dubai)"], ["Asia/Muscat", "Oman (Muscat)"], ["Asia/Riyadh", "Saudi Arabia (Riyadh)"], ["Asia/Qatar", "Qatar (Doha)"], ["Asia/Kuwait", "Kuwait"], ["Asia/Bahrain", "Bahrain"], ["Asia/Baghdad", "Iraq (Baghdad)"], ["Europe/Istanbul", "Turkey (Istanbul)"],
    ["Africa/Cairo", "Egypt (Cairo)"], ["Africa/Lagos", "Nigeria (Lagos)"], ["Africa/Nairobi", "Kenya (Nairobi)"], ["Africa/Johannesburg", "South Africa (Johannesburg)"], ["Africa/Casablanca", "Morocco (Casablanca)"],
    ["Europe/London", "UK (London)"], ["Europe/Berlin", "Germany (Frankfurt / Berlin)"], ["Europe/Paris", "France (Paris)"], ["Europe/Zurich", "Switzerland (Zurich)"], ["Europe/Moscow", "Russia (Moscow)"],
    ["Asia/Shanghai", "China (Shanghai)"], ["Asia/Hong_Kong", "Hong Kong"], ["Asia/Singapore", "Singapore"], ["Asia/Kuala_Lumpur", "Malaysia (Kuala Lumpur)"], ["Asia/Jakarta", "Indonesia (Jakarta)"], ["Asia/Manila", "Philippines (Manila)"], ["Asia/Bangkok", "Thailand (Bangkok)"], ["Asia/Ho_Chi_Minh", "Vietnam (Ho Chi Minh)"],
    ["Asia/Tokyo", "Japan (Tokyo)"], ["Asia/Seoul", "South Korea (Seoul)"], ["Australia/Sydney", "Australia (Sydney)"], ["Pacific/Auckland", "New Zealand (Auckland)"],
    ["America/Toronto", "Canada (Toronto)"], ["America/New_York", "USA (New York)"], ["America/Chicago", "USA (Chicago)"], ["America/Los_Angeles", "USA (Los Angeles)"], ["America/Mexico_City", "Mexico (Mexico City)"], ["America/Sao_Paulo", "Brazil (São Paulo)"]];
  function tzLbl(z) { var o = 0; try { o = tzOff(z, Math.floor(Date.now() / 1000)) / 60; } catch (e) {} var h = Math.floor(Math.abs(o) / 60), m = Math.abs(o) % 60; return "(UTC" + (o < 0 ? "−" : "+") + h + (m ? ":" + two(m) : "") + ")"; }
  var TZOFF = []; for (var tzq = -12; tzq <= 14; tzq++) TZOFF.push([tzq === 0 ? "Etc/GMT" : "Etc/GMT" + (tzq > 0 ? "-" : "+") + Math.abs(tzq), "GMT" + (tzq === 0 ? " 0" : (tzq > 0 ? "+" : "−") + tzq) + " (fixed, no summer time)"]);
  function tzList() { return [["local", "Your device time"], ["UTC", "UTC"]].concat(TZC0.map(function (z) { return [z[0], tzLbl(z[0]) + " " + z[1]]; }), TZOFF); }
  var TZS = tzList();
  function tzMenu() { var L = tzList(), out = ["Time zone"]; L.forEach(function (z, i) { if (i === 2) out.push("Countries (summer / winter time automatic)"); if (z[0].indexOf("Etc/GMT") === 0 && (i === 0 || L[i - 1][0].indexOf("Etc/GMT") !== 0)) out.push("Fixed GMT offset"); out.push(["tz:" + z[0], z[1], "", SET.tz === z[0]]); }); return out; }
  var TABS = [["symbol", "Symbol"], ["status", "Status line"], ["scales", "Scales and lines"], ["canvas", "Canvas"], ["events", "Events"]];
  var SPEC = {
    events: [["h", "Economic events (news) on the chart"], ["chk", "evH", "High impact (red)"], ["chk", "evM", "Medium impact (orange)"], ["chk", "evL", "Low impact (grey)"], ["sel", "evC", "Currencies", [["sym", "Only this chart's currencies (gold = USD)"], ["all", "All currencies"]]], ["h", "Flags sit under the candles. Hover (or tap on a phone) to see time, forecast, previous and actual. Data: Qazi Forex Tips forex calendar."]],
    symbol: [["h", "Candle colors"], ["cpre"], ["h", "Chart themes (candles + background)"], ["tpl"], ["h", "Chart type"], ["sel", "ctype", "Style", CTYPES], ["h", "Candles and bars"], ["chk2", "body", "Body", "upC", "dnC"], ["chk2", "border", "Borders", "bUp", "bDn"], ["chk2", "wick", "Wick", "wUp", "wDn"],
      ["chk", "prevClr", "Colour bars based on previous close"], ["h", "Data"], ["sel", "prec", "Precision", [["auto", "Default"], ["0", "1"], ["1", "0.1"], ["2", "0.01"], ["3", "0.001"], ["4", "0.0001"], ["5", "0.00001"], ["6", "0.000001"], ["8", "0.00000001"]]], ["sel", "tz", "Timezone", TZS]],
    status: [["h", "Symbol"], ["chk", "slTitle", "Title (symbol and timeframe)"], ["chk", "slOhlc", "Open, high, low, close values"], ["chk", "slChg", "Bar change values"], ["chk", "slVol", "Volume"]],
    scales: [["h", "Price labels and lines"], ["chk", "lastLbl", "Symbol last price label"], ["chk", "pLine", "Symbol last price line"], ["chk", "cd", "Countdown to bar close"], ["chk", "hilo", "High and low price lines"], ["chk", "pdc", "Previous day close price line"],
      ["h", "Price scale"], ["sel", "mode", "Scale mode", [["0", "Regular"], ["1", "Logarithmic"], ["2", "Percent"], ["3", "Indexed to 100"]]], ["chk", "inv", "Invert scale"], ["sel", "scalePos", "Price scale placement", [["right", "Right"], ["left", "Left"]]], ["h", "Time scale"], ["sel", "h12", "Time hours format", [["0", "24-hours"], ["1", "12-hours"]]]],
    canvas: [["h", "Chart basic styles"], ["sel", "bgT", "Background", [["solid", "Solid"], ["grad", "Gradient"]]], ["col", "bg", "Background colour (top)"], ["col", "bg2", "Gradient bottom colour"],
      ["sel", "gridM", "Grid lines", [["both", "Vert and horz"], ["vert", "Vert only"], ["horz", "Horz only"], ["none", "None"]]], ["col", "gridC", "Grid lines colour"], ["num", "gridA", "Grid lines opacity (%)", 0, 100],
      ["chk", "sesB", "Session breaks (new trading day)"], ["col", "sesBC", "Session breaks colour"], ["sel", "sesBSt", "Session breaks line", [["2", "Dashed"], ["1", "Dotted"], ["0", "Solid"]]],
      ["col", "xhC", "Crosshair colour"], ["sel", "xhSt", "Crosshair line", [["0", "Solid"], ["1", "Dotted"], ["2", "Dashed"], ["3", "Large dashed"]]], ["sel", "xhMode", "Crosshair magnet", [["0", "Off (free)"], ["1", "Close price"], ["3", "Open, high, low, close"]]],
      ["sel", "wmS", "Watermark", [["1", "Visible"], ["0", "Hidden"]]], ["h", "Scales"], ["col", "txtC", "Text colour"], ["sel", "fs", "Text size", [["10", "10"], ["11", "11"], ["12", "12"], ["13", "13"], ["14", "14"], ["16", "16"]]], ["col", "scLC", "Lines (scale borders)"],
      ["h", "Buttons"], ["sel", "navB", "Navigation buttons", [["hover", "Visible on mouse over"], ["always", "Always visible"], ["never", "Always invisible"]]],
      ["h", "Margins"], ["num", "mTop", "Top (%)", 0, 40], ["num", "mBot", "Bottom (%)", 0, 40], ["num", "rOff", "Right (bars)", 0, 100], ["h", "Drawing on phone / tablet"], ["chk", "tcur", "Draw above the finger (TradingView style)"]]
  };
  function eff(k) {
    var v = SET[k]; if (v) return v;
    return { upC: P.up, dnC: P.down, bUp: upc(), bDn: dnc(), wUp: upc(), wDn: dnc(), bg: P.bg, bg2: dark() ? "#1b2440" : "#eef1f8", txtC: P.text, gridC: dark() ? "#9aa4ba" : "#1a1214", xhC: dark() ? "#758696" : "#9598a1", sesBC: dark() ? "#4a5570" : "#9598a1", scLC: P.border }[k] || "#000000";
  }
  function hx(c) { return /^#[0-9a-f]{6}$/i.test(c) ? c : "#000000"; }
  /* built-in colour templates, like MT5's "Green on Black", "Black on White" ... (one click sets candles + background + grid) */
  var CKEYS = ["upC", "dnC", "bUp", "bDn", "wUp", "wDn", "bg", "txtC", "gridC", "xhC"];
  function ctpl(n, up, dn, bu, bd, wu, wd, bg, tx, gr, ga) { return { n: n, v: { upC: up, dnC: dn, bUp: bu, bDn: bd, wUp: wu, wDn: wd, bg: bg, txtC: tx, gridC: gr, gridA: ga, body: true, border: true, wick: true } }; }
  var CTPL = [
    { n: "QFT default", v: { upC: "", dnC: "", bUp: "", bDn: "", wUp: "", wDn: "", bg: "", txtC: "", gridC: "", xhC: "", gridA: 7, body: true, border: true, wick: true } },
    ctpl("Green on Black", "#000000", "#ffffff", "#00ff00", "#00ff00", "#00ff00", "#00ff00", "#000000", "#ffffff", "#4d4d4d", 30),
    ctpl("Black on White", "#ffffff", "#000000", "#000000", "#000000", "#000000", "#000000", "#ffffff", "#000000", "#c0c0c0", 35),
    ctpl("Yellow on Black", "#000000", "#ffd600", "#ffd600", "#ffd600", "#ffd600", "#ffd600", "#000000", "#ffd600", "#4d4d4d", 30),
    ctpl("Monochrome", "#b2b5be", "#131722", "#b2b5be", "#131722", "#b2b5be", "#131722", "#ffffff", "#131722", "#d1d4dc", 40),
    ctpl("TradingView Dark", "#089981", "#f23645", "#089981", "#f23645", "#089981", "#f23645", "#131722", "#d1d4dc", "#2a2e39", 60),
    ctpl("Blue and Red", "#2962ff", "#f23645", "#2962ff", "#f23645", "#2962ff", "#f23645", "#ffffff", "#131722", "#e0e3eb", 60),
    ctpl("QFT Navy Gold", "#e7b94f", "#c0392b", "#e7b94f", "#c0392b", "#e7b94f", "#c0392b", "#0b1733", "#dde3f3", "#24365f", 50)];
  function tplHTML() { return '<div class="qlc-cps">' + CTPL.map(function (t, i) { var v = t.v, on = CKEYS.every(function (k) { return String(SET[k] || "") === String(v[k] || ""); });
      return '<button type="button" class="qlc-cpb' + (on ? " on" : "") + '" data-tpl="' + i + '">' + cpIcon(v, v.bg || P.bg) + "<span>" + t.n + "</span></button>"; }).join("") + "</div>"; }
  /* candle colour presets (20 Dec 2026, TradeMuv style chips): only the candles change, background stays. Ours + TradeMuv's set + your own saved ones */
  var CPKEYS = ["upC", "dnC", "bUp", "bDn", "wUp", "wDn"];
  function cpMk(n, up, dn, bu, bd, wu, wd) { return { n: n, v: { upC: up, dnC: dn, bUp: bu || up, bDn: bd || dn, wUp: wu || bu || up, wDn: wd || bd || dn } }; }
  var CPRE = [cpMk("QFT default", "", "", "", "", "", ""), cpMk("QFT Gold", "#e7b94f", "#c0392b"), cpMk("MT5 Lime & Red", "#00ff00", "#ff2a2a"), cpMk("Vivid", "#00e676", "#ff1744"), cpMk("Classic", "#089981", "#f23645"),
    cpMk("Black & White", "#ffffff", "#000000", "#ffffff", "#ffffff", "#ffffff", "#ffffff"), cpMk("Blue & White", "#ffffff", "#2962ff"), cpMk("Neon", "#00ff88", "#ff0055"), cpMk("Ocean", "#26c6da", "#7e57c2"),
    cpMk("Gold & Navy", "#f5b72a", "#3d5afe"), cpMk("Pastel", "#81c784", "#e57373"), cpMk("Monochrome", "#d1d4dc", "#5d606b"), cpMk("Teal & Orange", "#00bfa5", "#ff6d00")];
  var cpSaving = false;
  function cpMy() { try { var a = JSON.parse(store("qlc-ctpl") || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function cpIcon(v, bg) { var up = v.upC || P.up, dn = v.dnC || P.down, bu = v.bUp || up, bd = v.bDn || dn, wu = v.wUp || bu, wd = v.wDn || bd;
    return '<i class="qlc-cpi" style="background:' + (bg || "#000") + '"><svg viewBox="0 0 24 24" aria-hidden="true"><line x1="7" x2="7" y1="3" y2="21" stroke="' + wu + '" stroke-width="1.6"/><rect x="4.2" y="7" width="5.6" height="10" fill="' + up + '" stroke="' + bu + '" stroke-width="1.2"/><line x1="17" x2="17" y1="3" y2="21" stroke="' + wd + '" stroke-width="1.6"/><rect x="14.2" y="6" width="5.6" height="10" fill="' + dn + '" stroke="' + bd + '" stroke-width="1.2"/></svg></i>'; }
  function cpOn(v) { return CPKEYS.every(function (k) { return String(SET[k] || "") === String(v[k] || ""); }); }
  function cpHTML() { var my = cpMy(), on = false, h = CPRE.map(function (t, i) { var o = !on && cpOn(t.v); if (o) on = true; return '<button type="button" class="qlc-cpb' + (o ? " on" : "") + '" data-cp="' + i + '">' + cpIcon(t.v) + "<span>" + t.n + "</span></button>"; });
    my.forEach(function (t, i) { var o = !on && cpOn(t.v); if (o) on = true; h.push('<span class="qlc-cpm"><button type="button" class="qlc-cpb' + (o ? " on" : "") + '" data-cm="' + i + '">' + cpIcon(t.v) + "<span>" + QE(t.n) + '</span></button><button type="button" class="qlc-cpx" data-cmx="' + i + '" title="Delete" aria-label="Delete ' + QE(t.n) + '">×</button></span>'); });
    h.push(cpSaving ? '<span class="qlc-cpsv"><input type="text" maxlength="24" placeholder="Name, e.g. My gold" aria-label="Template name"><button type="button" class="ok" data-cpok="1">Save</button><button type="button" data-cpno="1" aria-label="Cancel">×</button></span>'
      : '<button type="button" class="qlc-cpb qlc-cpadd" data-cps="1"><span>+ Save current colours...</span></button>');
    return '<div class="qlc-cps">' + h.join("") + "</div>"; }
  function cpSave() { var i = dlg.querySelector(".qlc-cpsv input"), n = i ? i.value.trim() : ""; if (!n) { if (i) i.focus(); return; }
    var my = cpMy().filter(function (t) { return t.n !== n; }), v = {}; CPKEYS.forEach(function (k) { v[k] = SET[k] || ""; }); my.push({ n: n, v: v }); if (my.length > 24) my.shift();
    store("qlc-ctpl", JSON.stringify(my)); cpSaving = false; setRender(); }
  function setRender() {
    var rows = SPEC[setTab].map(function (r) {
      if (r[0] === "h") return "<h4>" + r[1] + "</h4>";
      if (r[0] === "cpre") return cpHTML();
      if (r[0] === "tpl") return tplHTML();
      if (r[0] === "chk") return '<div class="qlc-row"><label><input type="checkbox" data-sk="' + r[1] + '"' + (SET[r[1]] ? " checked" : "") + "> " + r[2] + "</label></div>";
      if (r[0] === "chk2") return '<div class="qlc-row"><label><input type="checkbox" data-sk="' + r[1] + '"' + (SET[r[1]] ? " checked" : "") + "> " + r[2] + '</label><span class="c2"><input type="color" data-sc="' + r[3] + '" value="' + hx(eff(r[3])) + '" title="Up" aria-label="' + r[2] + ' up colour"><input type="color" data-sc="' + r[4] + '" value="' + hx(eff(r[4])) + '" title="Down" aria-label="' + r[2] + ' down colour"></span></div>';
      if (r[0] === "col") return '<div class="qlc-row"><span>' + r[2] + '</span><input type="color" data-sc="' + r[1] + '" value="' + hx(eff(r[1])) + '" aria-label="' + r[2] + '"></div>';
      if (r[0] === "num") return '<div class="qlc-row"><span>' + r[2] + '</span><input type="number" data-sn="' + r[1] + '" min="' + r[3] + '" max="' + r[4] + '" value="' + SET[r[1]] + '" aria-label="' + r[2] + '"></div>';
      return '<div class="qlc-row"><span>' + r[2] + '</span><select data-ss="' + r[1] + '" aria-label="' + r[2] + '">' + r[3].map(function (o) { return '<option value="' + o[0] + '"' + (String(SET[r[1]]) === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>";
    }).join("");
    dlg.innerHTML = '<div class="qlc-dbox qlc-cset"><div class="qlc-dhd"><span>Chart settings</span><button type="button" data-sx="close" aria-label="Close">×</button></div><div class="qlc-dmain"><div class="qlc-dnav">' +
      TABS.map(function (x) { return '<button type="button" data-stab="' + x[0] + '"' + (x[0] === setTab ? ' class="on"' : "") + ">" + x[1] + "</button>"; }).join("") + '</div><div class="qlc-dpane">' + rows + "</div></div>" +
      '<div class="qlc-dft"><button type="button" data-sx="def">Reset to defaults</button><span style="display:flex;gap:8px"><button type="button" data-sx="cancel">Cancel</button><button type="button" class="ok" data-sx="ok">Ok</button></span></div></div>';
  }
  function setApply() { saveSet(); applySettings(); fullData(); ctPaint(); dirty = true; }
  function setOpen(tab) { cmClose(); SET.gridM = SET.gridV && SET.gridH ? "both" : SET.gridV ? "vert" : SET.gridH ? "horz" : "none"; SET.wmS = SET.wmark ? "1" : "0"; if (!SET.bgT) SET.bgT = "solid"; if (!SET.sesBSt) SET.sesBSt = "2"; if (!SET.navB) SET.navB = "hover"; setBak = JSON.stringify(SET); setTab = tab || "symbol"; setRender(); dlg.hidden = false; var f = dlg.querySelector(".qlc-dnav .on"); if (f) f.focus(); }
  function setClose(keep) { if (!keep && setBak) { SET = JSON.parse(setBak); setApply(); } dlg.hidden = true; setBak = null; }
  dlg.addEventListener("click", function (e) {
    if (e.target === dlg) return setClose(false);
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-stab")) { setTab = b.getAttribute("data-stab"); setRender(); return; }
    if (b.hasAttribute("data-tpl")) { var tv = CTPL[+b.getAttribute("data-tpl")].v; for (var tk in tv) SET[tk] = tv[tk]; setApply(); setRender(); return; }
    if (b.hasAttribute("data-cp") || b.hasAttribute("data-cm")) { var cv = b.hasAttribute("data-cp") ? CPRE[+b.getAttribute("data-cp")].v : (cpMy()[+b.getAttribute("data-cm")] || {}).v; if (cv) { CPKEYS.forEach(function (k) { SET[k] = cv[k] || ""; }); SET.body = SET.border = SET.wick = true; setApply(); setRender(); } return; }
    if (b.hasAttribute("data-cmx")) { var my = cpMy(); my.splice(+b.getAttribute("data-cmx"), 1); store("qlc-ctpl", JSON.stringify(my)); setRender(); return; }
    if (b.hasAttribute("data-cps")) { cpSaving = true; setRender(); var ci = dlg.querySelector(".qlc-cpsv input"); if (ci) ci.focus(); return; }
    if (b.hasAttribute("data-cpok")) { cpSave(); return; }
    if (b.hasAttribute("data-cpno")) { cpSaving = false; setRender(); return; }
    var a = b.getAttribute("data-sx");
    if (a === "ok") setClose(true); else if (a === "cancel" || a === "close") setClose(false);
    else if (a === "def") { SET = Object.assign({}, DEF); setApply(); setRender(); }
  });
  dlg.addEventListener("input", function (e) { var el = e.target;
    if (el.hasAttribute("data-sc")) { SET[el.getAttribute("data-sc")] = el.value; setApply(); }
    else if (el.hasAttribute("data-sn")) { var v = +el.value; if (!isNaN(v)) { SET[el.getAttribute("data-sn")] = Math.max(+el.min, Math.min(+el.max, v)); setApply(); } } });
  dlg.addEventListener("keydown", function (e) { if (e.target.closest && e.target.closest(".qlc-cpsv")) { e.stopPropagation(); if (e.key === "Enter") { e.preventDefault(); cpSave(); } else if (e.key === "Escape") { e.preventDefault(); cpSaving = false; setRender(); } } });
  dlg.addEventListener("change", function (e) { var el = e.target;
    if (el.hasAttribute("data-sk")) { SET[el.getAttribute("data-sk")] = el.checked; setApply(); }
    else if (el.hasAttribute("data-ss")) { var sk2 = el.getAttribute("data-ss"); SET[sk2] = el.value; if (sk2 === "gridM") { SET.gridV = el.value === "both" || el.value === "vert"; SET.gridH = el.value === "both" || el.value === "horz"; } if (sk2 === "wmS") SET.wmark = el.value === "1"; setApply(); } });
  ctPaint(); toggles();

  /* ---------- indicator legend rows (name, values, hide / settings / remove) and the indicator settings dialog ---------- */
  var lw = $(".qlc-lw"), ileg = $(".qlc-ileg"), ilegKey = "", idlg = $(".qlc-idlg"), iCur = null, iBak = null, iTab = "inputs";
  var IORDER = ["ema20", "ema50", "ema200", "bb", "vwap", "pdhl", "vol", "rsi", "macd"];
  function iname(k) { var x = IS[k];
    if (EMA[k]) return "EMA " + eLen(k); if (k === "bb") return "BB " + eLen("bb") + " " + x.mult; if (k === "vwap") return "VWAP"; if (k === "pdhl") return "PDH / PDL";
    if (k === "vol") return "Volume"; if (k === "rsi") return "RSI " + eLen("rsi"); return "MACD " + x.fast + " " + x.slow + " " + x.sig; }
  function fsLabel() { if (sybadge) syBadge(); var fs = !!(document.fullscreenElement || document.webkitFullscreenElement), sp = root.querySelector(".qlc-fst"); if (sp) sp.textContent = t(fs ? "exitfull" : "full"); var b = root.querySelector('[data-act="full"]'); if (b) { b.title = t(fs ? "exitfull" : "full"); b.setAttribute("aria-label", b.title); } }
  document.addEventListener("fullscreenchange", fsLabel); document.addEventListener("webkitfullscreenchange", fsLabel);
  function inames() { root.querySelectorAll("[data-iname]").forEach(function (e) { e.textContent = iname(e.getAttribute("data-iname")); }); }
  function iOn(k) { return ind[k] && !(k === "vwap" && tf[1] >= 86400) && !(k === "pdhl" && tf[1] >= 86400); }
  function ilegUpd(i) {
    if (sym.tv) { ileg.innerHTML = ""; ilegKey = ""; return; }
    var act = IORDER.filter(iOn), key = act.join(",") + JSON.stringify(IS);
    if (key !== ilegKey) { ilegKey = key;
      ileg.innerHTML = act.map(function (k) { return '<div class="r' + (IS[k].hid ? " off" : "") + '" data-ik="' + k + '"><span>' + iname(k) + '</span><span class="v"></span>' +
        '<button type="button" data-ia="hide" title="' + (IS[k].hid ? "Show" : "Hide") + '" aria-label="Hide or show ' + iname(k) + '">' + svg("eye") + '</button><button type="button" data-ia="set" title="Settings" aria-label="Settings of ' + iname(k) + '">' + svg("set") + '</button><button type="button" data-ia="rm" title="Remove" aria-label="Remove ' + iname(k) + '">✕</button></div>'; }).join(""); }
    if (i < 0) i = raw.length - 1;
    ileg.querySelectorAll("[data-ik]").forEach(function (r) {
      var k = r.getAttribute("data-ik"), v = "", c = function (col, val) { return val === null || val === undefined || val === "NaN" ? "" : '<i style="color:' + col + '">' + val + "</i> "; };
      if (EMA[k]) v = c(IS[k].color, emaArr[k] && emaArr[k][i] !== undefined && i >= eLen(k) - 1 ? fmt(emaArr[k][i]) : null);
      else if (k === "bb") { var bv = bbAt(i); if (bv) v = c(IS.bb.up, fmt(bv[0])) + c(IS.bb.mid, fmt(bv[1])) + c(IS.bb.lo, fmt(bv[2])); }
      else if (k === "vwap") v = c(IS.vwap.color, vwArr[i] !== undefined ? fmt(vwArr[i]) : null);
      else if (k === "pdhl") v = pdhl ? c(IS.pdhl.hi, fmt(pdhl[0] + off)) + c(IS.pdhl.lo, fmt(pdhl[1] + off)) : "";
      else if (k === "vol") v = raw[i] ? c(raw[i].close >= raw[i].open ? IS.vol.up : IS.vol.dn, fmtV(raw[i].vol || 0)) : "";
      else if (k === "rsi") v = c(IS.rsi.color, rsiArr[i] !== null && rsiArr[i] !== undefined ? rsiArr[i].toFixed(2) : null);
      else if (k === "macd" && mdArr[i]) { var dd = Math.max(2, DP()); v = c(IS.macd.hup, mdArr[i][2].toFixed(dd)) + c(IS.macd.mcol, mdArr[i][0].toFixed(dd)) + c(IS.macd.scol, mdArr[i][1].toFixed(dd)); }
      var sp = r.querySelector(".v"); if (sp.innerHTML !== v) sp.innerHTML = v;
    });
  }
  ileg.addEventListener("click", function (e) {
    var b = e.target.closest("[data-ia]"), r = e.target.closest("[data-ik]"); if (!b || !r) return; var k = r.getAttribute("data-ik"), a = b.getAttribute("data-ia");
    if (a === "hide") { IS[k].hid = !IS[k].hid; saveIS(); applyInd(); }
    else if (a === "rm") { ind[k] = false; store("qlc-ind", JSON.stringify(ind)); var cb = root.querySelector('[data-ind="' + k + '"]'); if (cb) cb.checked = false; fullData(); }
    else if (a === "set") iOpen(k);
  });
  ileg.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
  ileg.addEventListener("dblclick", function (e) { e.stopPropagation(); });
  root.querySelectorAll("[data-iset]").forEach(function (b) { b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); indm.hidden = true; iOpen(b.getAttribute("data-iset")); }); });
  var W4 = [["1", "1px"], ["1.5", "2px"], ["2.5", "3px"], ["3.5", "4px"]], LST = [[0, "Solid ───"], [2, "Dashed ‒ ‒ ‒"], [1, "Dotted ·····"], [3, "Long dash — —"]], PLT = [["line", "Line"], ["step", "Step line"], ["curve", "Smooth line"], ["circles", "Circles (dots)"], ["area", "Area"], ["hist", "Histogram / columns"]];
  var ISPEC = {
    ema: { i: [["len", "Length", 1, 500, 1]], s: [["c", "color", "Line colour"], ["w", "w", "Line width"], ["b", "mk", "Crosshair dot", true]] },
    bb: { i: [["len", "Length", 1, 500, 1], ["mult", "StdDev (multiplier)", 0.1, 10, 0.1]], s: [["c", "up", "Upper band"], ["c", "mid", "Basis"], ["c", "lo", "Lower band"], ["w", "w", "Line width"], ["b", "mk", "Crosshair dot", false]] },
    vwap: { i: [], s: [["c", "color", "VWAP colour"], ["w", "w", "Line width"], ["b", "mk", "Crosshair dot", false]] },
    pdhl: { i: [], s: [["c", "hi", "Previous day high"], ["c", "lo", "Previous day low"]] },
    vol: { i: [["ma", "Volume MA length (0 = off)", 0, 500, 1]], s: [["c", "up", "Growing (up) bars"], ["c", "dn", "Falling (down) bars"], ["n", "op", "Opacity (%)", 5, 100, 1], ["b", "prev", "Colour by previous close", false], ["c", "mac", "Volume MA colour"], ["b", "lbl", "Label on scale", false]] },
    rsi: { i: [["len", "Length", 1, 200, 1], ["ob", "Upper band (overbought)", 50, 100, 1], ["os", "Lower band (oversold)", 0, 50, 1]], s: [["c", "color", "RSI line"], ["w", "w", "Line width"]] },
    macd: { i: [["fast", "Fast length", 1, 200, 1], ["slow", "Slow length", 1, 400, 1], ["sig", "Signal smoothing", 1, 100, 1]], s: [["c", "mcol", "MACD line"], ["c", "scol", "Signal line"], ["c", "hup", "Histogram (above zero)"], ["c", "hdn", "Histogram (below zero)"]] }
  };
  function ispec(k) { return ISPEC[EMA[k] ? "ema" : k]; }
  function iRender() {
    var sp = ispec(iCur), tabs = (sp.i.length ? [["inputs", "Inputs"]] : []).concat([["style", "Style"]]); if (!sp.i.length) iTab = "style";
    var x = IS[iCur], rows = (iTab === "inputs" ? sp.i.map(function (r) { return '<div class="qlc-row"><span>' + r[1] + '</span><input type="number" data-in="' + r[0] + '" min="' + r[2] + '" max="' + r[3] + '" step="' + r[4] + '" value="' + x[r[0]] + '" aria-label="' + r[1] + '"></div>'; })
      : sp.s.map(function (r) {
        if (r[0] === "c") return '<div class="qlc-row"><span>' + r[2] + '</span><input type="color" data-ic="' + r[1] + '" value="' + hx(x[r[1]]) + '" aria-label="' + r[2] + '"></div>';
        if (r[0] === "b") return '<div class="qlc-row"><label><input type="checkbox" data-ib="' + r[1] + '"' + ((x[r[1]] === undefined ? r[3] : x[r[1]]) ? " checked" : "") + "> " + r[2] + "</label></div>";
        if (r[0] === "c" && x[r[1]] === undefined) x[r[1]] = "#2962ff";
        if (r[0] === "n") return '<div class="qlc-row"><span>' + r[2] + '</span><input type="number" data-in="' + r[1] + '" min="' + r[3] + '" max="' + r[4] + '" step="' + r[5] + '" value="' + x[r[1]] + '" aria-label="' + r[2] + '"></div>';
        return '<div class="qlc-row"><span>' + r[2] + '</span><select data-iw="' + r[1] + '" aria-label="' + r[2] + '">' + W4.map(function (o) { return '<option value="' + o[0] + '"' + (String(x[r[1]]) === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>";
      }).concat(['<div class="qlc-row"><label><input type="checkbox" data-ivis' + (x.hid ? "" : " checked") + "> Visible on the chart</label></div>"])).join("");
    idlg.innerHTML = '<div class="qlc-dbox qlc-ebox"><div class="qlc-dhd"><span>' + iname(iCur) + '</span><button type="button" data-ix="close" aria-label="Close">×</button></div><div class="qlc-htabs">' +
      tabs.map(function (t2) { return '<button type="button" data-itab="' + t2[0] + '"' + (t2[0] === iTab ? ' class="on"' : "") + ">" + t2[1] + "</button>"; }).join("") + '</div><div class="qlc-dpane">' + rows + "</div>" +
      '<div class="qlc-dft"><button type="button" data-ix="def">Defaults</button><span style="display:flex;gap:8px"><button type="button" data-ix="cancel">Cancel</button><button type="button" class="ok" data-ix="ok">Ok</button></span></div></div>';
  }
  function iOpen(k) { cmClose(); iCur = k; iBak = JSON.stringify(IS[k]); iTab = ispec(k).i.length ? "inputs" : "style"; if (!ind[k]) { ind[k] = true; store("qlc-ind", JSON.stringify(ind)); var cb = root.querySelector('[data-ind="' + k + '"]'); if (cb) cb.checked = true; fullData(); } iRender(); idlg.hidden = false; }
  function iClose(keep) { if (!keep && iBak) { IS[iCur] = JSON.parse(iBak); saveIS(); applyInd(); } idlg.hidden = true; iBak = null; }
  function iApply() { saveIS(); applyInd(); }
  idlg.addEventListener("click", function (e) {
    if (e.target === idlg) return iClose(false); var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-itab")) { iTab = b.getAttribute("data-itab"); iRender(); return; }
    var a = b.getAttribute("data-ix"); if (a === "ok") iClose(true); else if (a === "cancel" || a === "close") iClose(false);
    else if (a === "def") { IS[iCur] = JSON.parse(JSON.stringify(IDEF[iCur])); iApply(); iRender(); }
  });
  idlg.addEventListener("input", function (e) { var el = e.target, x = IS[iCur];
    if (el.hasAttribute("data-ic")) { x[el.getAttribute("data-ic")] = el.value; iApply(); }
    else if (el.hasAttribute("data-in")) { var v = +el.value; if (!isNaN(v) && el.value !== "") { x[el.getAttribute("data-in")] = Math.max(+el.min, Math.min(+el.max, v)); iApply(); idlg.querySelector(".qlc-dhd span").textContent = iname(iCur); } } });
  idlg.addEventListener("change", function (e) { var el = e.target, x = IS[iCur];
    if (el.hasAttribute("data-iw")) { x[el.getAttribute("data-iw")] = +el.value; iApply(); }
    else if (el.hasAttribute("data-ivis")) { x.hid = !el.checked; iApply(); }
    else if (el.hasAttribute("data-ib")) { x[el.getAttribute("data-ib")] = el.checked; iApply(); } });
  document.addEventListener("keydown", function (e) { if (!idlg.hidden && e.key === "Escape") iClose(false); });
  inames();
  /* ---------- Indicators, metrics & strategies (TradingView-style): unlimited indicators, many copies of each ---------- */
  var SRC = [["close", "close"], ["open", "open"], ["high", "high"], ["low", "low"], ["hl2", "hl2"], ["hlc3", "hlc3"], ["ohlc4", "ohlc4"]];
  function nz(v) { return v === null || v === undefined || isNaN(v) ? null : v; }
  function A_sma(a, n) { var o = [], s = 0, c = 0, q = []; for (var i = 0; i < a.length; i++) { var v = a[i]; q.push(v); if (v !== null) { s += v; c++; } if (q.length > n) { var r = q.shift(); if (r !== null) { s -= r; c--; } } o.push(q.length === n && c === n ? s / n : null); } return o; }
  function A_ema(a, n, k) { var o = [], e = null, al = k || 2 / (n + 1), seed = [], i; for (i = 0; i < a.length; i++) { var v = a[i]; if (v === null) { o.push(e === null ? null : e); continue; } if (e === null) { seed.push(v); if (seed.length === n) { e = seed.reduce(function (x, y) { return x + y; }, 0) / n; o.push(e); } else o.push(null); } else { e = (v - e) * al + e; o.push(e); } } return o; }
  function A_rma(a, n) { return A_ema(a, n, 1 / n); }
  function A_wma(a, n) { var o = [], d = n * (n + 1) / 2; for (var i = 0; i < a.length; i++) { if (i < n - 1) { o.push(null); continue; } var s = 0, ok = true; for (var j = 0; j < n; j++) { var v = a[i - n + 1 + j]; if (v === null) { ok = false; break; } s += v * (j + 1); } o.push(ok ? s / d : null); } return o; }
  function A_std(a, n) { var m = A_sma(a, n); return a.map(function (v, i) { if (m[i] === null) return null; var s = 0; for (var j = i - n + 1; j <= i; j++) s += (a[j] - m[i]) * (a[j] - m[i]); return Math.sqrt(s / n); }); }
  function A_hi(a, n) { return a.map(function (v, i) { if (i < n - 1) return null; var m = -Infinity; for (var j = i - n + 1; j <= i; j++) m = Math.max(m, a[j]); return m; }); }
  function A_lo(a, n) { return a.map(function (v, i) { if (i < n - 1) return null; var m = Infinity; for (var j = i - n + 1; j <= i; j++) m = Math.min(m, a[j]); return m; }); }
  function A_op(a, b, f) { return a.map(function (v, i) { return v === null || b[i] === null || b[i] === undefined ? null : f(v, b[i]); }); }
  function A_sum(a, n) { return A_sma(a, n).map(function (v) { return v === null ? null : v * n; }); }
  function A_shift(a, k) { return a.map(function (v, i) { var j = i - k; return j >= 0 && j < a.length ? a[j] : null; }); }
  function A_linreg(a, n) { return a.map(function (v, i) { if (i < n - 1) return null; var sx = 0, sy = 0, sxy = 0, sxx = 0; for (var j = 0; j < n; j++) { var y = a[i - n + 1 + j]; if (y === null) return null; sx += j; sy += y; sxy += j * y; sxx += j * j; } var sl = (n * sxy - sx * sy) / (n * sxx - sx * sx), ic = (sy - sl * sx) / n; return ic + sl * (n - 1); }); }
  function A_rsi(a, n) { var up = [null], dn = [null]; for (var i = 1; i < a.length; i++) { if (a[i] === null || a[i - 1] === null || a[i] === undefined || a[i - 1] === undefined) { up.push(null); dn.push(null); continue; } var d = a[i] - a[i - 1]; up.push(Math.max(d, 0)); dn.push(Math.max(-d, 0)); } var u = A_rma(up.slice(1), n), w = A_rma(dn.slice(1), n); return [null].concat(u.map(function (x, i) { return x === null ? null : w[i] === 0 ? 100 : x === 0 ? 0 : 100 - 100 / (1 + x / w[i]); })); }
  function A_tr(D) { return D.H.map(function (h, i) { return i ? Math.max(h - D.L[i], Math.abs(h - D.C[i - 1]), Math.abs(D.L[i] - D.C[i - 1])) : h - D.L[i]; }); }
  function A_stoch(c, h, l, n) { var hh = A_hi(h, n), ll = A_lo(l, n); return c.map(function (v, i) { return hh[i] === null ? null : hh[i] === ll[i] ? 50 : 100 * (v - ll[i]) / (hh[i] - ll[i]); }); }
  function A_dmi(D, n, m) { var pd = [0], md = [0]; for (var i = 1; i < D.H.length; i++) { var u = D.H[i] - D.H[i - 1], d = D.L[i - 1] - D.L[i]; pd.push(u > d && u > 0 ? u : 0); md.push(d > u && d > 0 ? d : 0); } var tr = A_rma(A_tr(D), n), p = A_rma(pd, n), q = A_rma(md, n), P1 = p.map(function (v, i) { return v === null || !tr[i] ? null : 100 * v / tr[i]; }), M1 = q.map(function (v, i) { return v === null || !tr[i] ? null : 100 * v / tr[i]; }), dx = P1.map(function (v, i) { return v === null || M1[i] === null ? null : (v + M1[i] ? 100 * Math.abs(v - M1[i]) / (v + M1[i]) : 0); }); return { p: P1, m: M1, adx: A_rma(dx, m || n) }; }
  function MA(t, a, n) { return t === "SMA" ? A_sma(a, n) : t === "WMA" ? A_wma(a, n) : t === "RMA" ? A_rma(a, n) : A_ema(a, n); }
  var MAT = [["EMA", "EMA"], ["SMA", "SMA"], ["WMA", "WMA"], ["RMA", "RMA"]];
  /* def: n name, c category, p 0 = on the chart / 1 = own pane, i inputs [key, label, default, [min,max,step] | options], o plots [key, label, colour, width, kind l|h|d|s], lv levels [label, value, colour] */
  var SDEF = {
    sma: { n: "Moving Average Simple", sh: "MA", c: "ma", p: 0, i: [["len", "Length", 9, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "MA", "#2962ff", 1.5]], f: function (I, D) { return { ma: A_sma(D.S(I.src), I.len) }; } },
    ema: { n: "Moving Average Exponential", sh: "EMA", c: "ma", p: 0, i: [["len", "Length", 9, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "EMA", "#2962ff", 1.5]], f: function (I, D) { return { ma: A_ema(D.S(I.src), I.len) }; } },
    wma: { n: "Moving Average Weighted", sh: "WMA", c: "ma", p: 0, i: [["len", "Length", 9, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "WMA", "#2962ff", 1.5]], f: function (I, D) { return { ma: A_wma(D.S(I.src), I.len) }; } },
    hma: { n: "Hull Moving Average", sh: "HMA", c: "ma", p: 0, i: [["len", "Length", 9, [2, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "HMA", "#00bcd4", 1.5]], f: function (I, D) { var s = D.S(I.src), h = Math.max(1, Math.round(I.len / 2)); return { ma: A_wma(A_op(A_wma(s, h), A_wma(s, I.len), function (x, y) { return 2 * x - y; }), Math.max(1, Math.round(Math.sqrt(I.len)))) }; } },
    vwma: { n: "Volume Weighted Moving Average", sh: "VWMA", c: "ma", p: 0, i: [["len", "Length", 20, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "VWMA", "#2962ff", 1.5]], f: function (I, D) { var s = D.S(I.src), a = A_sum(s.map(function (v, i) { return v * D.V[i]; }), I.len), b = A_sum(D.V, I.len); return { ma: a.map(function (v, i) { return v === null || !b[i] ? null : v / b[i]; }) }; } },
    dema: { n: "Double EMA", sh: "DEMA", c: "ma", p: 0, i: [["len", "Length", 9, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "DEMA", "#43a047", 1.5]], f: function (I, D) { var e = A_ema(D.S(I.src), I.len), e2 = A_ema(e, I.len); return { ma: A_op(e, e2, function (x, y) { return 2 * x - y; }) }; } },
    tema: { n: "Triple EMA", sh: "TEMA", c: "ma", p: 0, i: [["len", "Length", 9, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "TEMA", "#e91e63", 1.5]], f: function (I, D) { var e = A_ema(D.S(I.src), I.len), e2 = A_ema(e, I.len), e3 = A_ema(e2, I.len); return { ma: e.map(function (v, i) { return v === null || e2[i] === null || e3[i] === null ? null : 3 * v - 3 * e2[i] + e3[i]; }) }; } },
    smma: { n: "Smoothed Moving Average", sh: "SMMA", c: "ma", p: 0, i: [["len", "Length", 7, [1, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "SMMA", "#673ab7", 1.5]], f: function (I, D) { return { ma: A_rma(D.S(I.src), I.len) }; } },
    lsma: { n: "Least Squares Moving Average", sh: "LSMA", c: "ma", p: 0, i: [["len", "Length", 25, [2, 1000, 1]], ["src", "Source", "close", SRC]], o: [["ma", "LSMA", "#2962ff", 1.5]], f: function (I, D) { return { ma: A_linreg(D.S(I.src), I.len) }; } },
    macross: { n: "MA Cross", sh: "MA Cross", c: "ma", p: 0, i: [["f", "Short", 9, [1, 1000, 1]], ["s", "Long", 21, [1, 1000, 1]], ["t", "Type", "EMA", MAT]], o: [["a", "Short", "#43a047", 1.5], ["b", "Long", "#f23645", 1.5]], f: function (I, D) { return { a: MA(I.t, D.C, I.f), b: MA(I.t, D.C, I.s) }; } },
    ribbon: { n: "Moving Average Ribbon", sh: "MA Ribbon", c: "ma", p: 0, i: [["t", "Type", "EMA", MAT], ["l1", "MA #1", 20, [1, 1000, 1]], ["l2", "MA #2", 50, [1, 1000, 1]], ["l3", "MA #3", 100, [1, 1000, 1]], ["l4", "MA #4", 200, [1, 1000, 1]]], o: [["a", "MA #1", "#f6c309", 1], ["b", "MA #2", "#fb9800", 1], ["c", "MA #3", "#fb6500", 1], ["d", "MA #4", "#f60c0c", 1]], f: function (I, D) { return { a: MA(I.t, D.C, I.l1), b: MA(I.t, D.C, I.l2), c: MA(I.t, D.C, I.l3), d: MA(I.t, D.C, I.l4) }; } },
    bb: { n: "Bollinger Bands", sh: "BB", c: "vola", p: 0, i: [["len", "Length", 20, [1, 1000, 1]], ["mult", "StdDev", 2, [0.1, 10, 0.1]], ["src", "Source", "close", SRC]], o: [["m", "Basis", "#ff6d00", 1], ["u", "Upper", "#2962ff", 1], ["l", "Lower", "#2962ff", 1]], f: function (I, D) { var s = D.S(I.src), m = A_sma(s, I.len), sd = A_std(s, I.len); return { m: m, u: A_op(m, sd, function (x, y) { return x + I.mult * y; }), l: A_op(m, sd, function (x, y) { return x - I.mult * y; }) }; } },
    kc: { n: "Keltner Channels", sh: "KC", c: "vola", p: 0, i: [["len", "Length", 20, [1, 1000, 1]], ["mult", "Multiplier", 2, [0.1, 10, 0.1]], ["atr", "ATR length", 10, [1, 500, 1]]], o: [["m", "Basis", "#2962ff", 1], ["u", "Upper", "#2962ff", 1], ["l", "Lower", "#2962ff", 1]], f: function (I, D) { var m = A_ema(D.C, I.len), r = A_rma(A_tr(D), I.atr); return { m: m, u: A_op(m, r, function (x, y) { return x + I.mult * y; }), l: A_op(m, r, function (x, y) { return x - I.mult * y; }) }; } },
    dc: { n: "Donchian Channels", sh: "DC", c: "vola", p: 0, i: [["len", "Length", 20, [1, 1000, 1]]], o: [["u", "Upper", "#2962ff", 1], ["m", "Basis", "#ff6d00", 1], ["l", "Lower", "#2962ff", 1]], f: function (I, D) { var u = A_hi(D.H, I.len), l = A_lo(D.L, I.len); return { u: u, l: l, m: A_op(u, l, function (x, y) { return (x + y) / 2; }) }; } },
    env: { n: "Envelope", sh: "Env", c: "trend", p: 0, i: [["len", "Length", 20, [1, 1000, 1]], ["pct", "Percent", 10, [0.01, 100, 0.01]], ["t", "Type", "SMA", MAT]], o: [["m", "Basis", "#ff6d00", 1], ["u", "Upper", "#2962ff", 1], ["l", "Lower", "#2962ff", 1]], f: function (I, D) { var m = MA(I.t, D.C, I.len); return { m: m, u: m.map(function (v) { return v === null ? null : v * (1 + I.pct / 100); }), l: m.map(function (v) { return v === null ? null : v * (1 - I.pct / 100); }) }; } },
    ichi: { n: "Ichimoku Cloud", sh: "Ichimoku", c: "trend", p: 0, i: [["c", "Conversion line length", 9, [1, 500, 1]], ["b", "Base line length", 26, [1, 500, 1]], ["s", "Leading span B length", 52, [1, 500, 1]], ["d", "Lagging span / displacement", 26, [1, 500, 1]]], o: [["cv", "Conversion line", "#2962ff", 1], ["bs", "Base line", "#b71c1c", 1], ["lg", "Lagging span", "#43a047", 1], ["a", "Leading span A", "#a5d6a7", 1], ["b2", "Leading span B", "#ef9a9a", 1]],
      f: function (I, D) { var mid = function (n) { return A_op(A_hi(D.H, n), A_lo(D.L, n), function (x, y) { return (x + y) / 2; }); }, cv = mid(I.c), bs = mid(I.b); return { cv: cv, bs: bs, lg: A_shift(D.C, -(I.d - 1)), a: A_shift(A_op(cv, bs, function (x, y) { return (x + y) / 2; }), I.d - 1), b2: A_shift(mid(I.s), I.d - 1) }; } },
    psar: { n: "Parabolic SAR", sh: "SAR", c: "trend", p: 0, i: [["st", "Start", 0.02, [0.001, 1, 0.001]], ["inc", "Increment", 0.02, [0.001, 1, 0.001]], ["mx", "Max value", 0.2, [0.01, 1, 0.01]]], o: [["s", "SAR", "#2962ff", 1, "d"]],
      f: function (I, D) { var H = D.H, L = D.L, n = H.length, o = new Array(n).fill(null); if (n < 3) return { s: o }; var up = D.C[1] >= D.C[0], af = I.st, ep = up ? H[0] : L[0], sar = up ? L[0] : H[0];
        for (var i = 1; i < n; i++) { sar = sar + af * (ep - sar); if (up) { sar = Math.min(sar, L[i - 1], i > 1 ? L[i - 2] : L[i - 1]); if (L[i] < sar) { up = false; sar = ep; ep = L[i]; af = I.st; } else if (H[i] > ep) { ep = H[i]; af = Math.min(af + I.inc, I.mx); } } else { sar = Math.max(sar, H[i - 1], i > 1 ? H[i - 2] : H[i - 1]); if (H[i] > sar) { up = true; sar = ep; ep = H[i]; af = I.st; } else if (L[i] < ep) { ep = L[i]; af = Math.min(af + I.inc, I.mx); } } o[i] = sar; } return { s: o }; } },
    st: { n: "Supertrend", sh: "Supertrend", c: "trend", p: 0, i: [["atr", "ATR length", 10, [1, 500, 1]], ["f", "Factor", 3, [0.1, 20, 0.1]]], o: [["u", "Up trend", "#089981", 1.5], ["d", "Down trend", "#f23645", 1.5]],
      f: function (I, D) { var a = A_rma(A_tr(D), I.atr), n = D.C.length, U = new Array(n).fill(null), Dn = new Array(n).fill(null), fu = null, fl = null, dir = 1; for (var i = 0; i < n; i++) { if (a[i] === null) continue; var m = (D.H[i] + D.L[i]) / 2, bu = m + I.f * a[i], bl = m - I.f * a[i]; fu = fu === null || bu < fu || D.C[i - 1] > fu ? bu : fu; fl = fl === null || bl > fl || D.C[i - 1] < fl ? bl : fl; if (dir === 1 && D.C[i] < fl) dir = -1; else if (dir === -1 && D.C[i] > fu) dir = 1; if (dir === 1) U[i] = fl; else Dn[i] = fu; } return { u: U, d: Dn }; } },
    vwap: { n: "VWAP", sh: "VWAP", c: "vol", p: 0, i: [["src", "Source", "hlc3", SRC], ["k", "Bands multiplier", 1, [0, 10, 0.1]]], o: [["v", "VWAP", "#2962ff", 1.5], ["u", "Upper band", "#43a047", 1], ["l", "Lower band", "#43a047", 1]],
      f: function (I, D) { var s = D.S(I.src), o = [], u = [], l = [], pv = 0, vv = 0, p2 = 0, d0 = null; for (var i = 0; i < s.length; i++) { var dd = Math.floor(D.T[i] / 86400); if (dd !== d0) { d0 = dd; pv = vv = p2 = 0; } var v = D.V[i] || 1; pv += s[i] * v; vv += v; p2 += s[i] * s[i] * v; var m = pv / vv, sd = Math.sqrt(Math.max(0, p2 / vv - m * m)); o.push(m); u.push(I.k ? m + I.k * sd : null); l.push(I.k ? m - I.k * sd : null); } return { v: o, u: u, l: l }; } },
    alli: { n: "Williams Alligator", sh: "Alligator", c: "trend", p: 0, i: [["j", "Jaw length", 13, [1, 500, 1]], ["t", "Teeth length", 8, [1, 500, 1]], ["l", "Lips length", 5, [1, 500, 1]]], o: [["j", "Jaw", "#2962ff", 1.5], ["t", "Teeth", "#e91e63", 1.5], ["l", "Lips", "#66bb6a", 1.5]],
      f: function (I, D) { var s = D.S("hl2"); return { j: A_shift(A_rma(s, I.j), 8), t: A_shift(A_rma(s, I.t), 5), l: A_shift(A_rma(s, I.l), 3) }; } },
    zz: { n: "Zig Zag", sh: "ZigZag", c: "trend", p: 0, i: [["dev", "Price deviation %", 1, [0.01, 100, 0.01]], ["dep", "Pivot legs", 5, [1, 100, 1]]], o: [["z", "Zig Zag", "#ff9800", 2]],
      f: function (I, D) { var n = D.C.length, piv = [], dir = 0, ei = 0; for (var i = 1; i < n; i++) { if (dir >= 0) { if (D.H[i] >= D.H[ei]) ei = i; else if ((D.H[ei] - D.L[i]) / D.H[ei] * 100 >= I.dev && i - ei >= 1) { piv.push([ei, D.H[ei]]); dir = -1; ei = i; } } if (dir < 0) { if (D.L[i] <= D.L[ei]) ei = i; else if ((D.H[i] - D.L[ei]) / D.L[ei] * 100 >= I.dev) { piv.push([ei, D.L[ei]]); dir = 1; ei = i; } } }
        piv.push([ei, dir >= 0 ? D.H[ei] : D.L[ei]]); var o = new Array(n).fill(null); for (var k = 1; k < piv.length; k++) { var a = piv[k - 1], b = piv[k]; for (var j = a[0]; j <= b[0]; j++) o[j] = a[1] + (b[1] - a[1]) * (j - a[0]) / ((b[0] - a[0]) || 1); } return { z: o }; } },
    rsi: { n: "Relative Strength Index", sh: "RSI", c: "osc", p: 1, i: [["len", "RSI length", 14, [1, 500, 1]], ["src", "Source", "close", SRC], ["ma", "Smoothing MA length", 14, [1, 500, 1]]], o: [["r", "RSI", "#7e57c2", 1.5], ["m", "RSI-based MA", "#f7c600", 1]], lv: [["Upper band", 70, "#787b86"], ["Middle band", 50, "#787b86"], ["Lower band", 30, "#787b86"]],
      f: function (I, D) { var r = A_rsi(D.S(I.src), I.len); return { r: r, m: A_sma(r, I.ma) }; } },
    macd: { n: "MACD", sh: "MACD", c: "osc", p: 1, i: [["f", "Fast length", 12, [1, 500, 1]], ["s", "Slow length", 26, [1, 500, 1]], ["g", "Signal smoothing", 9, [1, 100, 1]], ["src", "Source", "close", SRC]], o: [["h", "Histogram", "#26a69a", 1, "h"], ["m", "MACD", "#2962ff", 1.5], ["sg", "Signal", "#ff6d00", 1.5]], lv: [["Zero line", 0, "#787b86"]],
      f: function (I, D) { var s = D.S(I.src), m = A_op(A_ema(s, I.f), A_ema(s, I.s), function (x, y) { return x - y; }), sg = A_ema(m, I.g); return { m: m, sg: sg, h: A_op(m, sg, function (x, y) { return x - y; }) }; }, hc: "macd" },
    stoch: { n: "Stochastic", sh: "Stoch", c: "osc", p: 1, i: [["k", "%K length", 14, [1, 500, 1]], ["ks", "%K smoothing", 1, [1, 100, 1]], ["d", "%D smoothing", 3, [1, 100, 1]]], o: [["k", "%K", "#2962ff", 1.5], ["d", "%D", "#ff6d00", 1.5]], lv: [["Upper band", 80, "#787b86"], ["Lower band", 20, "#787b86"]],
      f: function (I, D) { var k = A_sma(A_stoch(D.C, D.H, D.L, I.k), I.ks); return { k: k, d: A_sma(k, I.d) }; } },
    srsi: { n: "Stochastic RSI", sh: "Stoch RSI", c: "osc", p: 1, i: [["k", "K", 3, [1, 100, 1]], ["d", "D", 3, [1, 100, 1]], ["r", "RSI length", 14, [1, 500, 1]], ["s", "Stochastic length", 14, [1, 500, 1]]], o: [["k", "K", "#2962ff", 1.5], ["d", "D", "#ff6d00", 1.5]], lv: [["Upper band", 80, "#787b86"], ["Lower band", 20, "#787b86"]],
      f: function (I, D) { var r = A_rsi(D.C, I.r), rr = r.map(function (v) { return v === null ? 0 : v; }), st = A_stoch(rr, rr, rr, I.s).map(function (v, i) { return r[i] === null || i < I.r + I.s ? null : v; }), k = A_sma(st, I.k); return { k: k, d: A_sma(k, I.d) }; } },
    cci: { n: "Commodity Channel Index", sh: "CCI", c: "osc", p: 1, i: [["len", "Length", 20, [1, 500, 1]]], o: [["c", "CCI", "#2962ff", 1.5]], lv: [["Upper band", 100, "#787b86"], ["Middle band", 0, "#787b86"], ["Lower band", -100, "#787b86"]],
      f: function (I, D) { var s = D.S("hlc3"), m = A_sma(s, I.len); return { c: s.map(function (v, i) { if (m[i] === null) return null; var md = 0; for (var j = i - I.len + 1; j <= i; j++) md += Math.abs(s[j] - m[i]); md /= I.len; return md ? (v - m[i]) / (0.015 * md) : 0; }) }; } },
    atr: { n: "Average True Range", sh: "ATR", c: "vola", p: 1, i: [["len", "Length", 14, [1, 500, 1]], ["t", "Smoothing", "RMA", MAT]], o: [["a", "ATR", "#b71c1c", 1.5]], f: function (I, D) { return { a: MA(I.t, A_tr(D), I.len) }; } },
    adx: { n: "Average Directional Index", sh: "ADX", c: "trend", p: 1, i: [["s", "ADX smoothing", 14, [1, 500, 1]], ["l", "DI length", 14, [1, 500, 1]]], o: [["a", "ADX", "#ff5252", 1.5]], lv: [["Level", 25, "#787b86"]], f: function (I, D) { return { a: A_dmi(D, I.l, I.s).adx }; } },
    dmi: { n: "Directional Movement Index", sh: "DMI", c: "trend", p: 1, i: [["s", "ADX smoothing", 14, [1, 500, 1]], ["l", "DI length", 14, [1, 500, 1]]], o: [["a", "ADX", "#ff5252", 1.5], ["p", "+DI", "#2962ff", 1.5], ["m", "-DI", "#ff6d00", 1.5]], f: function (I, D) { var r = A_dmi(D, I.l, I.s); return { a: r.adx, p: r.p, m: r.m }; } },
    wpr: { n: "Williams %R", sh: "%R", c: "osc", p: 1, i: [["len", "Length", 14, [1, 500, 1]]], o: [["r", "%R", "#7e57c2", 1.5]], lv: [["Upper band", -20, "#787b86"], ["Middle", -50, "#787b86"], ["Lower band", -80, "#787b86"]], f: function (I, D) { return { r: A_stoch(D.C, D.H, D.L, I.len).map(function (v) { return v === null ? null : v - 100; }) }; } },
    mom: { n: "Momentum", sh: "Mom", c: "osc", p: 1, i: [["len", "Length", 10, [1, 500, 1]], ["src", "Source", "close", SRC]], o: [["m", "Momentum", "#2962ff", 1.5]], f: function (I, D) { var s = D.S(I.src); return { m: s.map(function (v, i) { return i >= I.len && v !== null && s[i - I.len] !== null ? v - s[i - I.len] : null; }) }; } },
    roc: { n: "Rate Of Change", sh: "ROC", c: "osc", p: 1, i: [["len", "Length", 9, [1, 500, 1]], ["src", "Source", "close", SRC]], o: [["r", "ROC", "#2962ff", 1.5]], lv: [["Zero line", 0, "#787b86"]], f: function (I, D) { var s = D.S(I.src); return { r: s.map(function (v, i) { return i >= I.len && v !== null && s[i - I.len] ? 100 * (v - s[i - I.len]) / s[i - I.len] : null; }) }; } },
    ao: { n: "Awesome Oscillator", sh: "AO", c: "osc", p: 1, i: [], o: [["a", "AO", "#089981", 1, "h"]], f: function (I, D) { var s = D.S("hl2"); return { a: A_op(A_sma(s, 5), A_sma(s, 34), function (x, y) { return x - y; }) }; }, hc: "ao" },
    obv: { n: "On Balance Volume", sh: "OBV", c: "vol", p: 1, i: [], o: [["o", "OBV", "#2962ff", 1.5]], f: function (I, D) { var o = [0]; for (var i = 1; i < D.C.length; i++) o.push(o[i - 1] + (D.C[i] > D.C[i - 1] ? D.V[i] : D.C[i] < D.C[i - 1] ? -D.V[i] : 0)); return { o: o }; } },
    mfi: { n: "Money Flow Index", sh: "MFI", c: "vol", p: 1, i: [["len", "Length", 14, [1, 500, 1]]], o: [["m", "MF", "#7e57c2", 1.5]], lv: [["Overbought", 80, "#787b86"], ["Oversold", 20, "#787b86"]],
      f: function (I, D) { var s = D.S("hlc3"), p = [0], q = [0]; for (var i = 1; i < s.length; i++) { var mf = s[i] * D.V[i]; p.push(s[i] > s[i - 1] ? mf : 0); q.push(s[i] < s[i - 1] ? mf : 0); } var P1 = A_sum(p, I.len), Q = A_sum(q, I.len); return { m: P1.map(function (v, i) { return v === null ? null : Q[i] ? 100 - 100 / (1 + v / Q[i]) : 100; }) }; } },
    cmf: { n: "Chaikin Money Flow", sh: "CMF", c: "vol", p: 1, i: [["len", "Length", 20, [1, 500, 1]]], o: [["c", "CMF", "#43a047", 1.5]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var ad = D.C.map(function (c, i) { var r = D.H[i] - D.L[i]; return r ? ((c - D.L[i]) - (D.H[i] - c)) / r * D.V[i] : 0; }), a = A_sum(ad, I.len), b = A_sum(D.V, I.len); return { c: a.map(function (v, i) { return v === null || !b[i] ? null : v / b[i]; }) }; } },
    trix: { n: "TRIX", sh: "TRIX", c: "osc", p: 1, i: [["len", "Length", 18, [1, 500, 1]]], o: [["t", "TRIX", "#f23645", 1.5]], lv: [["Zero", 0, "#787b86"]], f: function (I, D) { var e = A_ema(A_ema(A_ema(D.C.map(Math.log), I.len), I.len), I.len); return { t: e.map(function (v, i) { return v === null || !i || e[i - 1] === null ? null : 10000 * (v - e[i - 1]); }) }; } },
    bbpb: { n: "Bollinger Bands %B", sh: "BB %B", c: "vola", p: 1, i: [["len", "Length", 20, [1, 500, 1]], ["mult", "StdDev", 2, [0.1, 10, 0.1]]], o: [["b", "%B", "#26a69a", 1.5]], lv: [["Upper", 1, "#787b86"], ["Lower", 0, "#787b86"]], f: function (I, D) { var m = A_sma(D.C, I.len), sd = A_std(D.C, I.len); return { b: D.C.map(function (c, i) { return m[i] === null || !sd[i] ? null : (c - (m[i] - I.mult * sd[i])) / (2 * I.mult * sd[i]); }) }; } },
    bbw: { n: "Bollinger BandWidth", sh: "BBW", c: "vola", p: 1, i: [["len", "Length", 20, [1, 500, 1]], ["mult", "StdDev", 2, [0.1, 10, 0.1]]], o: [["w", "BandWidth", "#ff6d00", 1.5]], f: function (I, D) { var m = A_sma(D.C, I.len), sd = A_std(D.C, I.len); return { w: m.map(function (v, i) { return v === null ? null : 2 * I.mult * sd[i] / v; }) }; } },
    hv: { n: "Historical Volatility", sh: "HV", c: "vola", p: 1, i: [["len", "Length", 10, [2, 500, 1]]], o: [["h", "HV", "#2962ff", 1.5]], f: function (I, D) { var r = D.C.map(function (c, i) { return i ? Math.log(c / D.C[i - 1]) : null; }), per = tf[1] >= 86400 ? 365 : 365 * 86400 / tf[1]; return { h: A_std(r, I.len).map(function (v) { return v === null ? null : 100 * v * Math.sqrt(per); }) }; } },
    aroon: { n: "Aroon", sh: "Aroon", c: "trend", p: 1, i: [["len", "Length", 14, [1, 500, 1]]], o: [["u", "Aroon Up", "#ff6d00", 1.5], ["d", "Aroon Down", "#2962ff", 1.5]],
      f: function (I, D) { var n = I.len, U = [], Dn = []; for (var i = 0; i < D.H.length; i++) { if (i < n) { U.push(null); Dn.push(null); continue; } var hi = i, lo = i; for (var j = i - n; j <= i; j++) { if (D.H[j] >= D.H[hi]) hi = j; if (D.L[j] <= D.L[lo]) lo = j; } U.push(100 * (n - (i - hi)) / n); Dn.push(100 * (n - (i - lo)) / n); } return { u: U, d: Dn }; } },
    chop: { n: "Choppiness Index", sh: "CHOP", c: "trend", p: 1, i: [["len", "Length", 14, [2, 500, 1]]], o: [["c", "CHOP", "#2962ff", 1.5]], lv: [["Upper band", 61.8, "#787b86"], ["Lower band", 38.2, "#787b86"]],
      f: function (I, D) { var s = A_sum(A_tr(D), I.len), h = A_hi(D.H, I.len), l = A_lo(D.L, I.len); return { c: s.map(function (v, i) { return v === null || h[i] === l[i] ? null : 100 * Math.log10(v / (h[i] - l[i])) / Math.log10(I.len); }) }; } },
    dpo: { n: "Detrended Price Oscillator", sh: "DPO", c: "osc", p: 1, i: [["len", "Period", 21, [2, 500, 1]]], o: [["d", "DPO", "#43a047", 1.5]], lv: [["Zero", 0, "#787b86"]], f: function (I, D) { var m = A_sma(D.C, I.len), k = Math.floor(I.len / 2) + 1; return { d: D.C.map(function (c, i) { return i - k >= 0 && m[i] !== null ? D.C[i - k] - m[i] : null; }) }; } },
    tsi: { n: "True Strength Index", sh: "TSI", c: "osc", p: 1, i: [["l", "Long length", 25, [1, 500, 1]], ["s", "Short length", 13, [1, 500, 1]], ["g", "Signal length", 13, [1, 500, 1]]], o: [["t", "TSI", "#2962ff", 1.5], ["g", "Signal", "#e91e63", 1.5]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var m = D.C.map(function (c, i) { return i ? c - D.C[i - 1] : null; }).slice(1), a = A_ema(A_ema(m, I.l), I.s), b = A_ema(A_ema(m.map(Math.abs), I.l), I.s), t = [null].concat(a.map(function (v, i) { return v === null || !b[i] ? null : 100 * v / b[i]; })); return { t: t, g: A_ema(t, I.g) }; } },
    vi: { n: "Vortex Indicator", sh: "VI", c: "trend", p: 1, i: [["len", "Length", 14, [2, 500, 1]]], o: [["p", "VI +", "#2962ff", 1.5], ["m", "VI -", "#e91e63", 1.5]],
      f: function (I, D) { var vp = D.H.map(function (h, i) { return i ? Math.abs(h - D.L[i - 1]) : 0; }), vm = D.L.map(function (l, i) { return i ? Math.abs(l - D.H[i - 1]) : 0; }), tr = A_sum(A_tr(D), I.len), a = A_sum(vp, I.len), b = A_sum(vm, I.len); return { p: a.map(function (v, i) { return v === null || !tr[i] ? null : v / tr[i]; }), m: b.map(function (v, i) { return v === null || !tr[i] ? null : v / tr[i]; }) }; } },
    bop: { n: "Balance of Power", sh: "BOP", c: "osc", p: 1, i: [], o: [["b", "BOP", "#f23645", 1, "h"]], f: function (I, D) { return { b: D.C.map(function (c, i) { var r = D.H[i] - D.L[i]; return r ? (c - D.O[i]) / r : 0; }) }; } },
    ad: { n: "Accumulation/Distribution", sh: "Accum/Dist", c: "vol", p: 1, i: [], o: [["a", "A/D", "#999915", 1.5]], f: function (I, D) { var s = 0; return { a: D.C.map(function (c, i) { var r = D.H[i] - D.L[i]; s += r ? ((c - D.L[i]) - (D.H[i] - c)) / r * D.V[i] : 0; return s; }) }; } },
    pvt: { n: "Price Volume Trend", sh: "PVT", c: "vol", p: 1, i: [], o: [["p", "PVT", "#2962ff", 1.5]], f: function (I, D) { var s = 0; return { p: D.C.map(function (c, i) { if (i) s += (c - D.C[i - 1]) / D.C[i - 1] * D.V[i]; return s; }) }; } },
    cmo: { n: "Chande Momentum Oscillator", sh: "ChandeMO", c: "osc", p: 1, i: [["len", "Length", 9, [1, 500, 1]]], o: [["c", "CMO", "#2962ff", 1.5]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var u = D.C.map(function (c, i) { return i ? Math.max(c - D.C[i - 1], 0) : 0; }), d = D.C.map(function (c, i) { return i ? Math.max(D.C[i - 1] - c, 0) : 0; }), a = A_sum(u, I.len), b = A_sum(d, I.len); return { c: a.map(function (v, i) { return v === null || v + b[i] === 0 ? null : 100 * (v - b[i]) / (v + b[i]); }) }; } },
    uo: { n: "Ultimate Oscillator", sh: "UO", c: "osc", p: 1, i: [["a", "Fast length", 7, [1, 500, 1]], ["b", "Middle length", 14, [1, 500, 1]], ["c", "Slow length", 28, [1, 500, 1]]], o: [["u", "UO", "#f23645", 1.5]],
      f: function (I, D) { var bp = D.C.map(function (c, i) { return c - Math.min(D.L[i], i ? D.C[i - 1] : D.L[i]); }), tr = A_tr(D), av = function (n) { return A_op(A_sum(bp, n), A_sum(tr, n), function (x, y) { return y ? x / y : 0; }); }, x = av(I.a), y = av(I.b), z = av(I.c); return { u: x.map(function (v, i) { return v === null || y[i] === null || z[i] === null ? null : 100 * (4 * v + 2 * y[i] + z[i]) / 7; }) }; } },
    efi: { n: "Elder Force Index", sh: "EFI", c: "vol", p: 1, i: [["len", "Length", 13, [1, 500, 1]]], o: [["e", "EFI", "#f23645", 1.5]], lv: [["Zero", 0, "#787b86"]], f: function (I, D) { return { e: A_ema(D.C.map(function (c, i) { return i ? (c - D.C[i - 1]) * D.V[i] : 0; }), I.len) }; } },
    copp: { n: "Coppock Curve", sh: "Coppock", c: "osc", p: 1, i: [["w", "WMA length", 10, [1, 500, 1]], ["l", "Long RoC length", 14, [1, 500, 1]], ["s", "Short RoC length", 11, [1, 500, 1]]], o: [["c", "Coppock", "#2962ff", 1.5]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var r = function (n) { return D.C.map(function (c, i) { return i >= n ? 100 * (c - D.C[i - n]) / D.C[i - n] : null; }); }, a = r(I.l), b = r(I.s); return { c: A_wma(A_op(a, b, function (x, y) { return x + y; }), I.w) }; } },
    ppo: { n: "Price Oscillator", sh: "PPO", c: "osc", p: 1, i: [["f", "Short length", 10, [1, 500, 1]], ["s", "Long length", 21, [1, 500, 1]]], o: [["p", "OSC", "#089981", 1.5]], lv: [["Zero", 0, "#787b86"]], f: function (I, D) { var a = A_ema(D.C, I.f), b = A_ema(D.C, I.s); return { p: A_op(a, b, function (x, y) { return y ? 100 * (x - y) / y : null; }) }; } },
    pvol: { n: "Volume (separate pane)", sh: "Vol", c: "vol", p: 1, i: [["ma", "MA length", 20, [1, 500, 1]]], o: [["v", "Volume", "#26a69a", 1, "h"], ["m", "Volume MA", "#2962ff", 1]], f: function (I, D) { return { v: D.V.slice(), m: A_sma(D.V, I.ma) }; }, hc: "vol" }
  };
  /* ===== Concept indicators: SMC, ICT, VSA, Supply & Demand, key levels =====
     f() may return _z: shapes drawn on the chart (box / line / mark). Plots of kind "z" only hold the colours
     (so students can change them in the Style tab); they do not create a line series. */
  var YN = [["yes", "Yes"], ["no", "No"]];
  var TZC = {}, TZF = {};
  function tzOff(zone, t) { var k = zone + Math.floor(t / 10800); if (TZC[k] !== undefined) return TZC[k];
    var o = 0; try { var fm = TZF[zone] || (TZF[zone] = new Intl.DateTimeFormat("en-US", { timeZone: zone, hour12: false, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" })), p = fm.formatToParts(new Date(t * 1000)), g = {};
      p.forEach(function (x) { g[x.type] = +x.value; }); o = Math.round((Date.UTC(g.year, g.month - 1, g.day, g.hour % 24, g.minute) / 1000 - t) / 60) * 60; } catch (e) {}
    TZC[k] = o; return o; }
  function nyT(t) { return t + tzOff("America/New_York", t); }
  function fxDay(t) { return Math.floor((nyT(t) + 7 * 3600) / 86400); } /* forex day starts 17:00 New York */
  function fxWeek(t) { return Math.floor((nyT(t) + 7 * 3600 - 4 * 86400) / 604800); }
  function fxMonth(t) { var d = new Date((nyT(t) + 7 * 3600) * 1000); return d.getUTCFullYear() * 12 + d.getUTCMonth(); }
  function ATR14(D) { return A_rma(A_tr(D), 14); }
  function pivH(H, n, i) { if (i < n || i + n >= H.length) return false; for (var j = i - n; j <= i + n; j++) if (j !== i && H[j] > H[i]) return false; for (j = i - n; j < i; j++) if (H[j] === H[i]) return false; return true; }
  function pivL(L, n, i) { if (i < n || i + n >= L.length) return false; for (var j = i - n; j <= i + n; j++) if (j !== i && L[j] < L[i]) return false; for (j = i - n; j < i; j++) if (L[j] === L[i]) return false; return true; }
  function tEnd(D, i) { return D.T[i] + tf[1]; }
  function lastN(a, n) { return a.length > n ? a.slice(a.length - n) : a; }
  function smallTf() { return tf[1] <= 3600; }
  /* market structure: confirmed swings (no repaint after confirmation), BOS / CHoCH on candle close */
  function msCore(D, len) {
    var n = D.C.length, sh = null, sl = null, trend = 0, ev = [], sw = [], prevH = null, prevL = null;
    for (var i = 0; i < n; i++) {
      var j = i - len;
      if (j >= 0 && pivH(D.H, len, j)) { var tg = prevH === null ? "H" : D.H[j] > prevH ? "HH" : "LH"; prevH = D.H[j]; sh = { p: D.H[j], i: j, br: false }; sw.push({ i: j, p: D.H[j], hi: true, tag: tg }); }
      if (j >= 0 && pivL(D.L, len, j)) { var tg2 = prevL === null ? "L" : D.L[j] < prevL ? "LL" : "HL"; prevL = D.L[j]; sl = { p: D.L[j], i: j, br: false }; sw.push({ i: j, p: D.L[j], hi: false, tag: tg2 }); }
      if (sh && !sh.br && D.C[i] > sh.p) { sh.br = true; ev.push({ i: i, dir: 1, k: trend < 0 ? "CHoCH" : "BOS", from: sh.i, p: sh.p, leg: sl ? sl.i : Math.max(0, sh.i - len) }); trend = 1; }
      if (sl && !sl.br && D.C[i] < sl.p) { sl.br = true; ev.push({ i: i, dir: -1, k: trend > 0 ? "CHoCH" : "BOS", from: sl.i, p: sl.p, leg: sh ? sh.i : Math.max(0, sl.i - len) }); trend = -1; }
    }
    return { ev: ev, sw: sw, trend: trend };
  }
  /* order blocks: the last opposite candle at the origin of the move that broke structure */
  function obCore(D, len) {
    var ms = msCore(D, len), out = [], n = D.C.length;
    ms.ev.forEach(function (e) {
      var a = Math.min(e.leg, e.from), best = -1;
      for (var k = e.i - 1; k >= a; k--) { if (e.dir > 0 ? D.C[k] < D.O[k] : D.C[k] > D.O[k]) { if (best < 0 || (e.dir > 0 ? D.L[k] < D.L[best] : D.H[k] > D.H[best])) best = k; } }
      if (best < 0) return;
      var ob = { dir: e.dir, i: best, top: D.H[best], bot: D.L[best], made: e.i, end: null, tested: false, brk: null };
      for (var q = e.i + 1; q < n; q++) {
        if (ob.dir > 0) { if (D.C[q] < ob.bot) { ob.end = q; break; } if (D.L[q] <= ob.top) ob.tested = true; }
        else { if (D.C[q] > ob.top) { ob.end = q; break; } if (D.H[q] >= ob.bot) ob.tested = true; }
      }
      out.push(ob);
    });
    return out;
  }
  function fvgCore(D, minAtr) {
    var a = ATR14(D), n = D.C.length, out = [];
    for (var i = 2; i < n; i++) {
      var m = (a[i] || 0) * minAtr;
      if (D.L[i] > D.H[i - 2] && D.L[i] - D.H[i - 2] >= m) out.push({ dir: 1, i: i - 2, top: D.L[i], bot: D.H[i - 2] });
      else if (D.H[i] < D.L[i - 2] && D.L[i - 2] - D.H[i] >= m) out.push({ dir: -1, i: i - 2, top: D.L[i - 2], bot: D.H[i] });
    }
    out.forEach(function (g) { g.end = null; g.inv = null; g.touch = false;
      for (var q = g.i + 3; q < n; q++) {
        if (g.dir > 0) { if (D.L[q] < g.top) g.touch = true; if (D.L[q] <= g.bot) { g.end = q; if (D.C[q] < g.bot) g.inv = q; break; } }
        else { if (D.H[q] > g.bot) g.touch = true; if (D.H[q] >= g.top) { g.end = q; if (D.C[q] > g.top) g.inv = q; break; } }
      } });
    return out;
  }
  function boxZ(D, i0, i1, top, bot, col, txt, extra) { var z = { k: "box", t1: D.T[i0], t2: i1 === null ? null : tEnd(D, i1), p1: top, p2: bot, c: col, txt: txt }; for (var x in extra || {}) z[x] = extra[x]; return z; }
  /* sessions in a time zone: [startMin, endMin) local; returns boxes with high/low */
  /* session / killzone times: typed in the zone the user picked ("Times are in"). Auto DST = keep following each market's own
     summer / winter time (the typed time is today's equivalent); off = the times stay fixed in the picked zone all year. */
  function zoneOf(z) { if (z === "local") { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch (e) { return "UTC"; } } return z; }
  function sessDef(t, I) { var M = SESSM[t], d = SDEF[t]; if (!M || !d) return false; return d.i.every(function (r) { return r[3] !== "time" || I[r[0]] === undefined || I[r[0]] === r[2]; }); }
  function sessIn(I, mkt, s0, s1, t) { var tz0 = I.tz || mkt; if (tz0 === "exch" || (t && sessDef(t, I))) return [mkt, s0, s1]; /* untouched default times are the market's own times */ var Z = zoneOf(tz0); if (Z === mkt) return [mkt, s0, s1];
    if (I.dst === "no") return [Z, s0, s1]; var now = Math.floor(Date.now() / 1000), dm = Math.round((tzOff(mkt, now) - tzOff(Z, now)) / 900) * 15, w = function (m) { return ((m + dm) % 1440 + 1440) % 1440; }; return [mkt, w(s0), w(s1)]; }
  var SESSM = { ict_sess: { sy: "Australia/Sydney", tk: "Asia/Tokyo", ld: "Europe/London", ny: "America/New_York" }, ict_kz: { as: "America/New_York", lo: "America/New_York", ny: "America/New_York", lc: "America/New_York" } };
  /* when "Times are in" changes, move every start / end time to the same moment in the new zone (so the boxes stay where they are) */
  function sessConv(s, nz) { var M = SESSM[s.t]; if (!M) return false; var oz = s.inp.tz || (s.t === "ict_kz" ? "America/New_York" : "exch"); if (oz === nz) return false; var now = Math.floor(Date.now() / 1000), d = SDEF[s.t];
    Object.keys(M).forEach(function (k) { [k + "0", k + "1"].forEach(function (key) { var r = d.i.filter(function (x) { return x[0] === key; })[0]; if (!r) return; var v = String(s.inp[key] || r[2]), m = /^(\d{1,2}):(\d{2})/.exec(v); if (!m) return;
      var a = oz === "exch" ? M[k] : zoneOf(oz), b = nz === "exch" ? M[k] : zoneOf(nz), mm = (+m[1] % 24) * 60 + +m[2] + Math.round((tzOff(b, now) - tzOff(a, now)) / 900) * 15; mm = (mm % 1440 + 1440) % 1440;
      s.inp[key] = two(Math.floor(mm / 60)) + ":" + two(mm % 60); }); }); return true; }
  function sessZ(D, zone, s0, s1, col, txt, keep, op) {
    var n = D.C.length, cur = null, out = [];
    for (var i = 0; i < n; i++) {
      var lt = D.T[i] + tzOff(zone, D.T[i]), m = ((lt % 86400) + 86400) % 86400 / 60, inS = s0 < s1 ? m >= s0 && m < s1 : m >= s0 || m < s1;
      var key = Math.floor(lt / 86400) - (s0 > s1 && m < s1 ? 1 : 0);
      if (inS) { if (!cur || cur.key !== key) { cur = { key: key, a: i, b: i, hi: D.H[i], lo: D.L[i] }; out.push(cur); } else { cur.b = i; cur.hi = Math.max(cur.hi, D.H[i]); cur.lo = Math.min(cur.lo, D.L[i]); } }
      else cur = null;
    }
    if (!op) return lastN(out, keep).map(function (s) { return { k: "box", t1: D.T[s.a], t2: tEnd(D, s.b), p1: s.hi, p2: s.lo, c: col, txt: txt, a: 0.1 }; });
    var z = []; lastN(out, keep).forEach(function (s) { var t1 = D.T[s.a], t2 = tEnd(D, s.b), lb = op.lbl ? txt : "";
      if (op.box) z.push({ k: "box", t1: t1, t2: t2, p1: s.hi, p2: s.lo, c: col, txt: lb, a: op.a }); else if (lb) z.push({ k: "line", t1: t1, t2: t2, p: s.hi, c: col, w: 0.01, txt: lb });
      if (op.hl) { z.push({ k: "line", t1: t1, t2: t2, p: s.hi, c: col, w: 1, dash: [4, 3] }); z.push({ k: "line", t1: t1, t2: t2, p: s.lo, c: col, w: 1, dash: [4, 3] }); }
      if (op.mid) z.push({ k: "line", t1: t1, t2: t2, p: (s.hi + s.lo) / 2, c: col, w: 1, dash: [2, 3] }); });
    return z;
  }
  function niceStep(r) { var e = Math.pow(10, Math.floor(Math.log10(r))), f = r / e; return (f < 1.5 ? 1 : f < 3.5 ? 2 : f < 7.5 ? 5 : 10) * e; }
  function periodOf(t, per) { return per === "W" ? fxWeek(t) : per === "M" ? fxMonth(t) : fxDay(t); }
  function periods(D, per) { var P = [], cur = null; for (var i = 0; i < D.C.length; i++) { var k = periodOf(D.T[i], per); if (!cur || cur.k !== k) { cur = { k: k, a: i, b: i, o: D.O[i], h: D.H[i], l: D.L[i], c: D.C[i] }; P.push(cur); } else { cur.b = i; cur.h = Math.max(cur.h, D.H[i]); cur.l = Math.min(cur.l, D.L[i]); cur.c = D.C[i]; } } return P; }
  var PERS = [["D", "Daily"], ["W", "Weekly"], ["M", "Monthly"]];

  /* ================= QFT SMC Teacher Mode: marks SMC and teaches every label (like the MT5 indicator) ================= */
  var TML = {
    bos: { en: ["Break of Structure (BOS)", "A candle CLOSED beyond the last swing high (uptrend) or swing low (downtrend), in the direction of the trend.", ["Price makes a swing high (or low).", "It pulls back.", "A later candle closes beyond that swing: the trend made a new leg."], "BOS tells you the trend is still alive. You trade WITH it, not against it.", ["After a bullish BOS, wait for a pullback into a discount order block or FVG.", "Look for buys only while the structure stays bullish.", "A wick beyond the level is not a BOS: only a candle close counts."]],
      ur: ["Break of Structure (BOS)", "Koi candle pichle swing high (uptrend) ya swing low (downtrend) ke paar CLOSE hui, trend ki direction mein.", ["Price aik swing high (ya low) banati hai.", "Phir thora wapas aati hai (pullback).", "Baad wali candle us swing ke paar close hoti hai: trend ne naya qadam liya."], "BOS batata hai ke trend abhi zinda hai. Trade trend ke SAATH karein, ulta nahi.", ["Bullish BOS ke baad discount wale order block ya FVG tak pullback ka intezar karein.", "Jab tak structure bullish hai, sirf buy dhoondein.", "Level ke paar sirf wick BOS nahi: sirf candle ka close ginti hota hai."]] },
    choch: { en: ["Change of Character (CHoCH)", "The FIRST break against the trend: in an uptrend a candle closes below the last higher low (or the opposite in a downtrend).", ["The market is trending (BOS, BOS...).", "The last pullback swing is broken by a candle close in the other direction.", "This is the first sign the trend may turn."], "CHoCH is an early warning. Many reversals start with a CHoCH, but some are only deep pullbacks.", ["Do not reverse your trade on a CHoCH alone: wait for a pullback and a lower timeframe confirmation.", "A CHoCH after a liquidity sweep is much stronger.", "Use it to close or protect trades in the old direction."]],
      ur: ["Change of Character (CHoCH)", "Trend ke KHILAF pehla break: uptrend mein koi candle pichle higher low ke neeche close ho jaye (downtrend mein ulta).", ["Market trend mein hai (BOS, BOS...).", "Aakhri pullback swing doosri taraf candle close se toot jata hai.", "Yeh pehla ishara hai ke trend badal sakta hai."], "CHoCH pehli warning hai. Bohat se reversal CHoCH se shuru hote hain, lekin kuch sirf gehre pullback hote hain.", ["Sirf CHoCH dekh kar trade ulti na karein: pullback aur chhote timeframe ki confirmation ka intezar karein.", "Liquidity sweep ke baad CHoCH zyada mazboot hota hai.", "Purani direction wali trade band ya protect karne ke liye istemal karein."]] },
    ibos: { en: ["Internal BOS (i-BOS)", "A small break of structure inside the bigger swing leg, made by small swings.", ["Small swings form inside one big leg.", "A candle closes beyond one of them in the same direction."], "Internal structure is for timing entries, not for the main direction.", ["Use i-BOS in the direction of the swing trend to time an entry from a zone.", "Ignore internal breaks that go against the swing trend unless price is at a big zone."]],
      ur: ["Internal BOS (i-BOS)", "Bare swing ke andar chhote swings ka chhota break of structure.", ["Aik bari leg ke andar chhote swings bante hain.", "Koi candle unhi mein se kisi ke paar usi direction mein close hoti hai."], "Internal structure entry ka waqt dhoondne ke liye hai, asal direction ke liye nahi.", ["Zone se entry ke waqt swing trend ki direction wala i-BOS dekhein.", "Swing trend ke khilaf internal break ko nazarandaz karein, jab tak price bare zone par na ho."]] },
    ichoch: { en: ["Internal CHoCH (i-CHoCH)", "The first small break against the small (internal) trend.", ["Price is making small swings one way.", "A candle closes beyond the last small pullback the other way."], "At a higher timeframe zone, an i-CHoCH is often the entry trigger.", ["When price is inside your order block or FVG, an i-CHoCH in your direction is a confirmation.", "Away from a zone it is just noise."]],
      ur: ["Internal CHoCH (i-CHoCH)", "Chhote (internal) trend ke khilaf pehla chhota break.", ["Price aik taraf chhote swings bana rahi hai.", "Koi candle aakhri chhote pullback ke paar doosri taraf close hoti hai."], "Bare timeframe ke zone par i-CHoCH aksar entry ka trigger hota hai.", ["Jab price aap ke order block ya FVG ke andar ho, to aap ki direction ka i-CHoCH confirmation hai.", "Zone se door yeh sirf shor hai."]] },
    hh: { en: ["Higher High (HH)", "A swing high that is above the previous swing high.", ["Price makes a high, pulls back, and then goes above the old high."], "HH + HL = uptrend.", ["In an uptrend, buy pullbacks to higher lows, not breakouts at the highs."]], ur: ["Higher High (HH)", "Aisa swing high jo pichle swing high se upar ho.", ["Price high banati hai, wapas aati hai, phir purane high ke upar jati hai."], "HH + HL = uptrend.", ["Uptrend mein high par breakout ke bajaye higher low tak pullback par buy dhoondein."]] },
    hl: { en: ["Higher Low (HL)", "A swing low that is above the previous swing low.", ["After a high, price pulls back but stops above the old low."], "The last HL is the line that protects the uptrend. A close below it = CHoCH.", ["Stops for buys usually go below the last HL.", "If a candle closes below the HL, the uptrend is in danger."]], ur: ["Higher Low (HL)", "Aisa swing low jo pichle swing low se upar ho.", ["High ke baad price wapas aati hai magar purane low se upar ruk jati hai."], "Aakhri HL uptrend ki hifazat karta hai. Is ke neeche close = CHoCH.", ["Buy ka stop aam taur par aakhri HL ke neeche hota hai.", "Agar candle HL ke neeche close ho jaye to uptrend khatre mein hai."]] },
    lh: { en: ["Lower High (LH)", "A swing high that is below the previous swing high.", ["After a low, price bounces but fails to reach the old high."], "The last LH protects the downtrend. A close above it = CHoCH.", ["Stops for sells usually go above the last LH.", "Sell pullbacks into lower highs in a downtrend."]], ur: ["Lower High (LH)", "Aisa swing high jo pichle swing high se neeche ho.", ["Low ke baad price upar aati hai magar purane high tak nahi pohanchti."], "Aakhri LH downtrend ki hifazat karta hai. Is ke upar close = CHoCH.", ["Sell ka stop aam taur par aakhri LH ke upar hota hai.", "Downtrend mein lower high tak pullback par sell dhoondein."]] },
    ll: { en: ["Lower Low (LL)", "A swing low that is below the previous swing low.", ["Price makes a low, bounces, and then goes below the old low."], "LH + LL = downtrend.", ["In a downtrend, sell pullbacks to lower highs, not breakdowns at the lows."]], ur: ["Lower Low (LL)", "Aisa swing low jo pichle swing low se neeche ho.", ["Price low banati hai, upar jati hai, phir purane low ke neeche jati hai."], "LH + LL = downtrend.", ["Downtrend mein low par breakdown ke bajaye lower high tak pullback par sell dhoondein."]] },
    bsl: { en: ["Buy-Side Liquidity (BSL)", "Stop losses of sellers and buy-stop orders resting above an old swing high that price has not taken yet.", ["A swing high forms.", "Sellers put their stops above it, breakout buyers put buy stops above it.", "The level stays untouched: the money is still there."], "Big players need these orders to fill their positions, so price is often drawn to them like a magnet.", ["Use BSL as a target for buys.", "Do not buy right under BSL: price may sweep it and fall.", "Watch for a sweep (wick above, close back below) as a sell setup."]], ur: ["Buy-Side Liquidity (BSL)", "Purane swing high ke upar sellers ke stop loss aur buy-stop orders, jinhen price ne abhi nahi liya.", ["Aik swing high banta hai.", "Sellers us ke upar stop rakhte hain, breakout buyers buy stop rakhte hain.", "Level abhi chhua nahi gaya: paisa wahin para hai."], "Bare players ko apni positions bharne ke liye yeh orders chahiye, is liye price aksar magnet ki tarah in ki taraf jati hai.", ["BSL ko buy ka target banayein.", "BSL ke bilkul neeche buy na karein: price sweep kar ke gir sakti hai.", "Sweep (upar wick, wapas neeche close) sell setup ho sakta hai."]] },
    ssl: { en: ["Sell-Side Liquidity (SSL)", "Stop losses of buyers and sell-stop orders resting below an old swing low that price has not taken yet.", ["A swing low forms.", "Buyers put stops below it, breakout sellers put sell stops below it.", "The level stays untouched."], "Price is often drawn to SSL before a real move up (stop hunt).", ["Use SSL as a target for sells.", "Do not sell right above SSL.", "A sweep of SSL followed by a bullish CHoCH is a strong buy setup."]], ur: ["Sell-Side Liquidity (SSL)", "Purane swing low ke neeche buyers ke stop loss aur sell-stop orders, jinhen price ne abhi nahi liya.", ["Aik swing low banta hai.", "Buyers us ke neeche stop rakhte hain, breakout sellers sell stop.", "Level abhi chhua nahi gaya."], "Asal upar wali move se pehle price aksar SSL ki taraf jati hai (stop hunt).", ["SSL ko sell ka target banayein.", "SSL ke bilkul upar sell na karein.", "SSL ka sweep aur phir bullish CHoCH mazboot buy setup hai."]] },
    eqh: { en: ["Equal Highs (EQH)", "Two swing highs at almost the same price.", ["Price makes a high, comes back, and stops again at the same high."], "Retail traders see 'double top' and put stops just above: a big pool of liquidity. EQH is a strong magnet.", ["Expect price to run above EQH at some point.", "Do not sell exactly at EQH; better to sell after the sweep."]], ur: ["Equal Highs (EQH)", "Do swing highs taqreeban aik hi price par.", ["Price high banati hai, wapas aati hai, aur phir usi high par ruk jati hai."], "Retail traders 'double top' dekh kar bilkul upar stop rakhte hain: liquidity ka bara pool. EQH mazboot magnet hai.", ["Umeed rakhein ke price kabhi na kabhi EQH ke upar jayegi.", "Theek EQH par sell na karein; sweep ke baad sell behtar hai."]] },
    eql: { en: ["Equal Lows (EQL)", "Two swing lows at almost the same price.", ["Price makes a low, bounces, and stops again at the same low."], "Stops of buyers sit just below: price often sweeps EQL before going up.", ["Expect a run below EQL.", "Buy after the sweep and a bullish CHoCH, not at the first touch."]], ur: ["Equal Lows (EQL)", "Do swing lows taqreeban aik hi price par.", ["Price low banati hai, upar jati hai, aur phir usi low par ruk jati hai."], "Buyers ke stop bilkul neeche hote hain: upar jane se pehle price aksar EQL sweep karti hai.", ["EQL ke neeche jane ki umeed rakhein.", "Pehle touch par nahi, sweep aur bullish CHoCH ke baad buy karein."]] },
    sweep: { en: ["Liquidity Sweep (✕)", "A wick went beyond an old high/low (stops were taken) but the candle CLOSED back inside.", ["An old swing high/low holds liquidity.", "A candle spikes beyond it and triggers the stops.", "The same candle closes back: the breakout failed."], "A sweep shows big players took liquidity. A reversal often follows, especially with a CHoCH.", ["After a sell-side sweep, look for a bullish CHoCH, then buy the pullback.", "After a buy-side sweep, look for a bearish CHoCH, then sell.", "If the next candle closes beyond the level, it was a real break, not a sweep."]], ur: ["Liquidity Sweep (✕)", "Wick purane high/low ke paar gayi (stops le liye gaye) magar candle wapas andar CLOSE hui.", ["Purane swing high/low par liquidity hai.", "Candle us ke paar jati hai aur stops chal jate hain.", "Wahi candle wapas close hoti hai: breakout fail ho gaya."], "Sweep batata hai ke bare players ne liquidity le li. Aksar reversal aata hai, khas kar CHoCH ke saath.", ["Sell-side sweep ke baad bullish CHoCH dekhein, phir pullback par buy.", "Buy-side sweep ke baad bearish CHoCH dekhein, phir sell.", "Agar agli candle level ke paar close ho jaye to yeh asal break tha, sweep nahi."]] },
    ob: { en: ["Order Block (OB)", "The last opposite candle before the strong move that broke structure. Big orders were placed there.", ["Price makes the last down candle (for a bull OB).", "A strong move up starts from it (displacement).", "That move breaks structure (BOS/CHoCH)."], "When price comes back, unfilled orders in the block often push it again. Stars show the quality (1-5).", ["Wait for price to return into the block.", "Enter after a lower timeframe CHoCH or an engulfing / rejection candle, not blindly.", "Stop beyond the block. A close through it turns it into a Breaker."]], ur: ["Order Block (OB)", "Structure todne wali tez move se pehle ki aakhri ulti candle. Wahan bare orders lage the.", ["Price aakhri neeche wali candle banati hai (bull OB ke liye).", "Usi se tez upar wali move shuru hoti hai (displacement).", "Yeh move structure tod deti hai (BOS/CHoCH)."], "Jab price wapas aati hai to block mein bache orders aksar phir dhakka dete hain. Stars quality batate hain (1-5).", ["Price ke block mein wapas aane ka intezar karein.", "Andhe dhund entry nahi: chhote timeframe ka CHoCH ya engulfing / rejection candle ke baad entry.", "Stop block ke paar. Block ke paar close ho jaye to woh Breaker ban jata hai."]] },
    breaker: { en: ["Breaker Block", "An order block that failed: price closed through it. Now it works the other way.", ["A bull OB forms.", "Later price closes below it (the OB failed).", "The old support zone now acts as resistance."], "Trapped traders want to exit at break-even there, which pushes price away again.", ["Sell a retest of a broken bull OB (or buy a retest of a broken bear OB) with confirmation.", "Best when the failure came with a CHoCH."]], ur: ["Breaker Block", "Fail hua order block: price us ke paar close ho gayi. Ab yeh ulta kaam karta hai.", ["Bull OB banta hai.", "Baad mein price us ke neeche close ho jati hai (OB fail).", "Purana support zone ab resistance ka kaam karta hai."], "Phanse hue traders wahan break-even par nikalna chahte hain, jo price ko phir door dhakelta hai.", ["Toote bull OB ke retest par sell (ya toote bear OB ke retest par buy), confirmation ke saath.", "Sab se acha jab failure CHoCH ke saath aaye."]] },
    prem: { en: ["Premium zone", "The upper half of the current swing range (above the 50% line).", ["Take the latest swing high and swing low.", "Above the middle = expensive (premium)."], "Smart money sells in premium and buys in discount.", ["Look for sells in premium, especially at a bearish OB or after a buy-side sweep.", "Avoid new buys in premium."]], ur: ["Premium zone", "Mojooda swing range ka upar wala aadha (50% line ke upar).", ["Aakhri swing high aur swing low lein.", "Darmiyan ke upar = mehenga (premium)."], "Smart money premium mein bechta hai aur discount mein khareedta hai.", ["Premium mein sell dhoondein, khas kar bearish OB par ya buy-side sweep ke baad.", "Premium mein naya buy na lein."]] },
    disc: { en: ["Discount zone", "The lower half of the current swing range (below the 50% line).", ["Take the latest swing high and swing low.", "Below the middle = cheap (discount)."], "The best buys in an uptrend come from discount.", ["Look for buys in discount at a bullish OB / FVG or after a sell-side sweep.", "Avoid new sells in discount."]], ur: ["Discount zone", "Mojooda swing range ka neeche wala aadha (50% line ke neeche).", ["Aakhri swing high aur swing low lein.", "Darmiyan ke neeche = sasta (discount)."], "Uptrend mein behtareen buy discount se aate hain.", ["Discount mein bullish OB / FVG par ya sell-side sweep ke baad buy dhoondein.", "Discount mein naya sell na lein."]] },
    eq: { en: ["Equilibrium (50%)", "The middle of the current swing range.", ["Halfway between the latest swing high and swing low."], "At 50% price is 'fair': no edge for buyers or sellers.", ["Wait for price to move into premium (sell) or discount (buy).", "50% is a common target for the first take-profit."]], ur: ["Equilibrium (50%)", "Mojooda swing range ka darmiyan.", ["Aakhri swing high aur swing low ke beech."], "50% par price 'munasib' hai: na buyer ka faida na seller ka.", ["Price ke premium (sell) ya discount (buy) mein jane ka intezar karein.", "50% aksar pehle take-profit ka target hota hai."]] },
    idm: { en: ["Inducement (IDM)", "The first small pullback after a break of structure. It is a trap level before the real zone.", ["Price breaks structure (BOS).", "The first small pullback makes a low (uptrend).", "Early traders buy there and put stops below it."], "Smart money often takes those stops (sweeps the IDM) before the real move from the order block below.", ["Do not buy at the IDM. Wait until it is swept ('✕ IDM').", "After the IDM is swept, the order block below becomes the real entry zone."]], ur: ["Inducement (IDM)", "Break of structure ke baad pehla chhota pullback. Yeh asal zone se pehle ka trap level hai.", ["Price structure torti hai (BOS).", "Pehla chhota pullback aik low banata hai (uptrend).", "Jaldi wale traders wahan buy kar ke stop neeche rakhte hain."], "Smart money aksar neeche wale order block se asal move se pehle yeh stops le leta hai (IDM sweep).", ["IDM par buy na karein. Us ke sweep hone ('✕ IDM') ka intezar karein.", "IDM sweep ke baad neeche wala order block asal entry zone ban jata hai."]] }
  };
  TML.ob.enB = ["Price makes the last up candle (for a bear OB).", "A strong move down starts from it (displacement).", "That move breaks structure (BOS/CHoCH)."];
  TML.ob.urB = ["Price aakhri upar wali candle banati hai (bear OB ke liye).", "Usi se tez neeche wali move shuru hoti hai (displacement).", "Yeh move structure tod deti hai (BOS/CHoCH)."];
  TML.htfob = { en: ["Higher Timeframe Order Block", "An order block from a bigger timeframe (for example H4 on your H1 chart), drawn on this chart with a dashed border.", ["The bigger timeframe makes its last opposite candle.", "A strong move from it breaks the bigger timeframe structure.", "Its candles are grouped from this chart's own candles, so it shows where the bigger players left orders."], "Big timeframe zones hold more orders than small ones. The best entries come when a small zone on your chart sits inside a big zone.", ["Mark the HTF zone first, then wait for price to reach it.", "Inside the zone, drop to your chart and wait for a CHoCH or an engulfing candle.", "A chart OB inside the HTF OB gives a tighter stop."]],
    ur: ["Bare Timeframe ka Order Block", "Bare timeframe (maslan aap ke H1 chart par H4) ka order block, is chart par dashed border ke saath.", ["Bara timeframe apni aakhri ulti candle banata hai.", "Us se tez move bare timeframe ka structure tod deti hai.", "Is ki candles isi chart ki candles jor kar banti hain, is liye yeh dikhata hai ke bare players ne orders kahan chhore."], "Bare timeframe ke zone mein chhote zone se zyada orders hote hain. Behtareen entry tab aati hai jab aap ke chart ka chhota zone bare zone ke andar ho.", ["Pehle HTF zone mark karein, phir price ke wahan aane ka intezar karein.", "Zone ke andar apne chart par CHoCH ya engulfing candle ka intezar karein.", "HTF OB ke andar chart ka OB ho to stop chhota lagta hai."]] };
  TML.idea = { en: ["Trade Idea (BUY / SELL POSSIBLE)", "The nearest place where a buy (or sell) makes sense by SMC rules, with all the evidence and a 0-10 score. It is an idea, not a signal.", ["The tool takes the nearest zone in each direction: an order block of any timeframe, a breaker or a fresh liquidity sweep.", "It adds points for every piece of evidence: bigger timeframe zone and trend, discount / premium, quality, room to liquidity and extra confluence.", "When price reaches the zone it waits for a confirmation candle (CHoCH, engulfing, momentum or rejection). Then the card says BUY / SELL POSSIBLE NOW."], "A score makes you judge the setup, not your feeling. Its points come from a test of 2,202 past ideas: only evidence that really raised the win rate counts. 8-10 = strong, 6-7 = good, 4-5 = moderate, 0-3 = weak.", ["Take only ideas that agree with the bigger timeframe trend; RISK means against it.", "Wait for the confirmation, never enter only because price touched the zone.", "Stop beyond the zone, target the next liquidity; size the trade with the lot size calculator."]],
    ur: ["Trade Idea (BUY / SELL POSSIBLE)", "Sab se qareeb jagah jahan SMC ke usool se buy (ya sell) banti hai, saari daleel aur 0-10 score ke saath. Yeh idea hai, signal nahi.", ["Tool har direction mein sab se qareeb zone leta hai: kisi bhi timeframe ka order block, breaker ya taaza liquidity sweep.", "Har daleel ke points judte hain: bare timeframe ka zone aur trend, discount / premium, quality, liquidity tak jagah aur extra confluence.", "Price zone tak aaye to tool confirmation candle (CHoCH, engulfing, momentum ya rejection) ka intezar karta hai. Phir card par BUY / SELL POSSIBLE NOW aata hai."], "Score aap ko setup ko parakhna sikhata hai, jazbaat se nahi. Is ke points 2,202 pichle ideas ke test se hain: sirf woh daleel ginti hai jis se waqai jeet barhi. 8-10 = mazboot, 6-7 = acha, 4-5 = darmiyana, 0-3 = kamzor.", ["Sirf woh idea lein jo bare timeframe ke trend ke saath ho; RISK ka matlab hai trend ke khilaf.", "Confirmation ka intezar karein, sirf zone chhoone par entry na karein.", "Stop zone ke paar, target agli liquidity; lot size calculator se trade ka size nikalein."]] };
  TML.ck = { en: ["Entry checklist", "Six questions that tell you whether conditions are ready or you are entering too early. The direction comes from the bigger timeframe trend.", ["Both higher timeframe trends agree.", "This chart's trend agrees.", "Price is in discount (buy) or premium (sell).", "Price is at a higher timeframe zone.", "Opposite liquidity was swept.", "A small (internal) CHoCH / BOS confirmed the direction."], "Most losing entries are early entries. The checklist slows you down until the market gives you the reasons.", ["5-6 YES = strong, conditions are ready.", "3-4 YES = wait, something is still missing.", "0-2 YES = no trade."]],
    ur: ["Entry checklist", "Chhe sawal jo batate hain ke halaat tayyar hain ya aap jaldi entry kar rahe hain. Direction bare timeframe ke trend se aati hai.", ["Dono bare timeframe ke trend aik taraf hain.", "Is chart ka trend bhi usi taraf hai.", "Price discount (buy) ya premium (sell) mein hai.", "Price bare timeframe ke zone par hai.", "Ulti taraf ki liquidity sweep ho chuki hai.", "Chhote (internal) CHoCH / BOS ne direction ki tasdeeq ki."], "Zyada tar nuqsan wali entries jaldi wali entries hoti hain. Checklist aap ko tab tak rokti hai jab tak market wajah na de de.", ["5-6 HAAN = mazboot, halaat tayyar hain.", "3-4 HAAN = intezar, abhi kuch kami hai.", "0-2 HAAN = trade nahi."]] };
  TML.sesliq = { en: ["Session High / Low liquidity", "The high and low of the last Asia, London or New York session that price has not taken yet. Stops of traders sit just beyond them.", ["A session (Asia, London or New York) makes its own high and low.", "Traders put stops just above the session high and below the session low.", "The next session often runs one of them first (a sweep), then shows its real direction."], "Session highs and lows are the most-watched daily liquidity: London often sweeps the Asia range, New York often takes London's high or low.", ["Do not buy just under a session high or sell just above a session low: that is where the sweep happens.", "Wait for a sweep of the level and a CHoCH back inside before entering.", "An untaken session level is a good first target."]],
    ur: ["Session High / Low liquidity", "Pichli Asia, London ya New York session ka woh high aur low jo price ne abhi nahi liya. Traders ke stops is ke bilkul paar hote hain.", ["Har session (Asia, London ya New York) apna high aur low banati hai.", "Traders stops session high ke upar aur session low ke neeche lagate hain.", "Agli session aksar pehle in mein se aik ko leti hai (sweep), phir asal direction dikhati hai."], "Session ke high/low sab se zyada dekhi jane wali daily liquidity hain: London aksar Asia range sweep karta hai, New York aksar London ka high ya low leta hai.", ["Session high ke bilkul neeche buy ya session low ke bilkul upar sell na karein: wahin sweep hota hai.", "Level ke sweep aur andar CHoCH ka intezar karein, phir entry.", "Na liya gaya session level acha pehla target hai."]] };
  TML.hist = { en: ["Past ideas on this chart (simple test)", "How the same trade-idea rules worked on the candles loaded on this chart. It counts every past zone that price reached and that gave a confirmation candle.", ["Entry: close of the confirmation candle (small CHoCH, engulfing, momentum or rejection).", "Stop: just beyond the zone. Target: 2 times the risk (2R).", "Win = target hit before the stop. Ideas still open are not counted."], "It shows whether higher scores really worked better on this market and timeframe, so you trust the score only as far as the data allows.", ["Look at the win % by score: take only the scores that held up.", "A 2R target needs more than 34% wins to be profitable before costs.", "It is a rough test: no spread, no slippage, and the past does not promise the future."]],
    ur: ["Is chart par pichle ideas (seedha test)", "Yahi trade-idea ke usool is chart ki loaded candles par kaise chale. Har woh purana zone gina jata hai jahan price aayi aur confirmation candle bani.", ["Entry: confirmation candle ka close (chhota CHoCH, engulfing, momentum ya rejection).", "Stop: zone ke bilkul paar. Target: risk ka 2 guna (2R).", "Jeet = stop se pehle target. Jo ideas abhi khule hain woh nahi gine jate."], "Is se pata chalta hai ke kya zyada score wale ideas is market aur timeframe par waqai behtar chale, taake aap score par utna hi bharosa karein jitna data ijazat de.", ["Score ke hisaab se win % dekhein: sirf woh scores lein jo chale.", "2R target par kharchon se pehle 34% se zyada jeet chahiye.", "Yeh mota test hai: spread aur slippage nahi, aur maazi mustaqbil ki zamanat nahi."]] };
  var TMLANG = "en"; try { TMLANG = localStorage.getItem("qlc-tmlang") || "en"; } catch (e) {}
  var TMSEL = null, TMH = [], TMFOCUS = true, TMMIN = window.innerWidth < 640, tmTimer = null;
  function tmStars(D, i, A) { var b = Math.abs(D.C[i] - D.O[i]), a = A[i] || b || 1; return b > a * 1.2 ? 3 : b > a * 0.6 ? 2 : 1; }
  /* higher timeframes made from this chart's own candles (no extra download) */
  function tmHtfs() { var q = tf[1]; return q <= 300 ? [900, 3600] : q <= 900 ? [3600, 14400] : q <= 1800 ? [3600, 14400] : q <= 3600 ? [14400, 86400] : q <= 14400 ? [86400, 604800] : q < 604800 ? [604800] : []; }
  function tmTfN(q) { return { 900: "M15", 3600: "H1", 14400: "H4", 86400: "D1", 604800: "W1" }[q] || ""; }
  function tmAgg(D, q) { var O = [], H = [], L = [], C = [], T = [], F = [], B = [], k0 = null, n = D.C.length;
    for (var i = 0; i < n; i++) { var k = q >= 604800 ? fxWeek(D.T[i]) : q >= 86400 ? fxDay(D.T[i]) : Math.floor(D.T[i] / q);
      if (k !== k0) { k0 = k; O.push(D.O[i]); H.push(D.H[i]); L.push(D.L[i]); C.push(D.C[i]); T.push(D.T[i]); F.push(i); B.push(i); }
      else { var j = C.length - 1; H[j] = Math.max(H[j], D.H[i]); L[j] = Math.min(L[j], D.L[i]); C[j] = D.C[i]; B[j] = i; } }
    /* the last bigger candle is still forming: leave it out so nothing repaints */
    if (C.length) { O.pop(); H.pop(); L.pop(); C.pop(); T.pop(); F.pop(); B.pop(); }
    return { O: O, H: H, L: L, C: C, T: T, F: F, B: B }; }
  function tmObScore(D, o, A, fv) { var n = D.C.length, mx = 0, k, r = [];
    for (k = o.i + 1; k <= Math.min(o.made, o.i + 5, n - 1); k++) mx = Math.max(mx, Math.abs(D.C[k] - D.O[k]) / (A[k] || 1));
    var lo = Infinity, hi = -Infinity; for (k = Math.max(0, o.i - 20); k < Math.max(0, o.i - 1); k++) { lo = Math.min(lo, D.L[k]); hi = Math.max(hi, D.H[k]); }
    var took = o.dir > 0 ? Math.min(D.L[o.i], D.L[Math.min(n - 1, o.i + 1)]) < lo : Math.max(D.H[o.i], D.H[Math.min(n - 1, o.i + 1)]) > hi;
    r.push(["Broke swing structure", true]); r.push(["Strong move away (displacement)", mx >= 1.5]);
    r.push(["Left a Fair Value Gap", fv.some(function (g) { return g.dir === o.dir && g.i >= o.i - 1 && g.i <= o.i + 3; })]);
    r.push(["Took liquidity first", took]); r.push(["Fresh (not tested yet)", !o.tested]); return r; }
  function tmHtfZones(D) { var out = [], tr = [], n = D.C.length;
    tmHtfs().forEach(function (q, big) { var h = tmAgg(D, q); if (h.C.length < 25) { tr.push({ q: q, n: tmTfN(q), t: 0, ok: false }); return; }
      var ms = msCore(h, 3), A = ATR14(h), fv = fvgCore(h, 0.1); tr.push({ q: q, n: tmTfN(q), t: ms.trend, ok: true });
      obCore(h, 3).filter(function (o) { return o.end === null; }).forEach(function (o) { var a = h.B[o.made] + 1, end = null, tested = o.tested;
        for (var k = a; k < n; k++) { if (o.dir > 0 ? D.C[k] < o.bot : D.C[k] > o.top) { end = k; break; } if (o.dir > 0 ? D.L[k] <= o.top : D.H[k] >= o.bot) tested = true; }
        if (end !== null) return; o.tested = tested; var sc = tmObScore(h, o, A, fv).filter(function (x) { return x[1]; }).length;
        out.push({ tf: tmTfN(q), big: big === 1 || tmHtfs().length === 1, dir: o.dir, top: o.top, bot: o.bot, i: h.F[o.i], made: h.B[o.made], tested: tested, q: sc }); }); });
    return { z: out, tr: tr }; }
  /* nearest trade idea per direction, its evidence and 0-10 score, and the 6-point entry checklist */
  function tmIdeas(D, A, m, mi, obs, fv, sws, hiL, loL, eqs, idm, rd, HZ) { var n = D.C.length, last = n - 1, cp = D.C[last], a = A[last] || Math.abs(D.H[last] - D.L[last]) || 1, ideas = [];
    var trB = HZ.tr.length ? HZ.tr[HZ.tr.length - 1] : null, trS = HZ.tr.length > 1 ? HZ.tr[0] : null, ov = function (z, y) { return z.bot <= y.top && z.top >= y.bot; };
    [1, -1].forEach(function (d) { var Z = [];
      obs.forEach(function (o) { if (o.dir === d && o.end === null) Z.push({ src: "chart", tf: "", dir: d, top: o.top, bot: o.bot, i: o.i, made: o.made, q: tmObScore(D, o, A, fv).filter(function (x) { return x[1]; }).length, nm: d > 0 ? "Bull OB" : "Bear OB" }); });
      HZ.z.forEach(function (h) { if (h.dir === d) Z.push({ src: "htf", tf: h.tf, big: h.big, dir: d, top: h.top, bot: h.bot, i: h.i, made: h.made, q: h.q, nm: h.tf + (d > 0 ? " Bull OB" : " Bear OB") }); });
      obs.forEach(function (o) { if (o.end === null || -o.dir !== d) return; for (var k = o.end + 1; k < n; k++) if (d > 0 ? D.C[k] < o.bot : D.C[k] > o.top) return; Z.push({ src: "brk", tf: "", dir: d, top: o.top, bot: o.bot, i: o.end, made: o.end, q: 3, nm: "Breaker" }); });
      sws.forEach(function (w) { if ((w.hi ? -1 : 1) !== d || w.i < n - 40) return; var top = d > 0 ? Math.min(D.O[w.i], D.C[w.i]) : D.H[w.i], bot = d > 0 ? D.L[w.i] : Math.max(D.O[w.i], D.C[w.i]);
        for (var k = w.i + 1; k < n; k++) if (d > 0 ? D.C[k] < bot : D.C[k] > top) return; Z.push({ src: "sweep", tf: "", dir: d, top: top, bot: bot, i: w.i, made: w.i, q: 3, nm: "Sweep" }); });
      Z = Z.filter(function (z) { return z.top > z.bot && (d > 0 ? z.bot <= cp : z.top >= cp); });
      if (!Z.length) return;
      Z.forEach(function (z) { z.dist = d > 0 ? Math.max(0, cp - z.top) : Math.max(0, z.bot - cp); });
      Z.sort(function (x, y) { return x.dist - y.dist || (y.src === "htf") - (x.src === "htf") || y.q - x.q; });
      var z = Z[0], ev = [], pts = 0, conf = [], hl = [[z.i, d > 0 ? "Zone (buy area)" : "Zone (sell area)"]];
      var hz = HZ.z.filter(function (h) { return h.dir === d && ov(z, h); }), hBig = hz.some(function (h) { return h.big; }), hSmall = hz.some(function (h) { return !h.big; });
      var add = function (en, ur, ok, p) { ev.push([en, ur, ok, p]); if (ok) pts += p; };
      var fl = { hb: hBig, hs: hSmall, tb: false, ctx: "", inner: false, late: false };
      add("Bigger timeframe zone" + (hz.length ? " (" + hz.map(function (h) { return h.tf; }).filter(function (v, k, ar) { return ar.indexOf(v) === k; }).join(" + ") + ")" : ""), "Bare timeframe ka zone" + (hz.length ? " (" + hz.map(function (h) { return h.tf; }).filter(function (v, k, ar) { return ar.indexOf(v) === k; }).join(" + ") + ")" : ""), hBig || hSmall, hBig ? 3 : 1);
      add("Sweep zone or chart zone inside a bigger zone", "Sweep zone ya bare zone ke andar chart ka zone", z.src === "sweep" || (z.src === "chart" && hz.length > 0), 0);
      add("Strong zone (4-5 stars)", "Mazboot zone (4-5 stars)", z.q >= 4, 0);
      if (trB) { add(trB.n + " trend agrees", trB.n + " ka trend saath hai", trB.t === d, 1); fl.tb = trB.t === d; }
      if (trS) add(trS.n + " trend agrees", trS.n + " ka trend saath hai", trS.t === d, 0);
      var zm = (z.top + z.bot) / 2; add(d > 0 ? "Zone in discount" : "Zone in premium", d > 0 ? "Zone discount mein" : "Zone premium mein", rd ? (d > 0 ? zm < rd.eq : zm > rd.eq) : false, 0);
      /* confirmation after price reached the zone */
      var touch = null; for (var k = Math.max(z.made + 1, n - 30); k < n; k++) if (d > 0 ? D.L[k] <= z.top : D.H[k] >= z.bot) { touch = k; break; }
      var at = false; for (k = Math.max(z.made + 1, n - 3); k < n; k++) if (d > 0 ? D.L[k] <= z.top + a * 0.1 : D.H[k] >= z.bot - a * 0.1) at = true;
      var cpt = 0, ctx = "";
      if (touch !== null) { var swp = sws.some(function (w) { return (w.hi ? -1 : 1) === d && w.i >= touch - 2; }), ch = mi.ev.filter(function (e) { return e.dir === d && e.i >= touch; }).pop();
        if (ch && swp) { cpt = 3; ctx = "sweep + CHoCH"; conf.push([ch.i, "Confirmation: " + ch.k]); }
        else if (ch) { cpt = 2; ctx = "small " + ch.k; conf.push([ch.i, "Confirmation: " + ch.k]); }
        else { for (k = touch; k < n; k++) { var bd = Math.abs(D.C[k] - D.O[k]), up = D.C[k] > D.O[k], pb = Math.abs(D.C[k - 1] - D.O[k - 1]);
            if ((d > 0 ? up && D.O[k - 1] > D.C[k - 1] && D.C[k] >= D.O[k - 1] && D.O[k] <= D.C[k - 1] : !up && D.C[k - 1] > D.O[k - 1] && D.C[k] <= D.O[k - 1] && D.O[k] >= D.C[k - 1]) && bd > pb) { cpt = 2; ctx = "engulfing"; conf.push([k, "Engulfing candle"]); }
            else if ((d > 0 ? up : !up) && bd >= a * 1.2 && cpt < 2) { cpt = 2; ctx = "momentum candle"; conf.push([k, "Momentum candle"]); }
            else if (cpt < 1 && (d > 0 ? Math.min(D.O[k], D.C[k]) - D.L[k] : D.H[k] - Math.max(D.O[k], D.C[k])) >= 2 * Math.max(bd, a * 0.1)) { cpt = 1; ctx = "rejection wick"; conf.push([k, "Rejection wick"]); } } } }
      fl.ctx = cpt > 0 ? ctx : ""; add("Confirmation" + (ctx ? " (" + ctx + ")" : ""), "Confirmation" + (ctx ? " (" + ctx + ")" : ""), cpt > 0, ctx === "engulfing" || !ctx ? 2 : 1);
      var inner = z.src !== "chart" && obs.some(function (o) { return o.dir === d && o.end === null && o.top <= z.top + a * 0.05 && o.bot >= z.bot - a * 0.05 && !(o.top === z.top && o.bot === z.bot); });
      add("Smaller order block inside the zone", "Zone ke andar chhota order block", inner, 1); fl.inner = inner;
      var ent = d > 0 ? Math.min(cp, z.top) : Math.max(cp, z.bot), sl = d > 0 ? z.bot - a * 0.1 : z.top + a * 0.1, tgL = (d > 0 ? hiL : loL).map(function (x) { return x.p; }).filter(function (p) { return d > 0 ? p > ent : p < ent; }).sort(function (x, y) { return d > 0 ? x - y : y - x; }), tg = tgL.length ? tgL[0] : null, rr = tg === null ? null : Math.abs(tg - ent) / Math.max(Math.abs(ent - sl), 1e-9);
      add("Room to next liquidity 1:2 or more" + (rr !== null ? " (1:" + rr.toFixed(1) + ")" : ""), "Agli liquidity tak 1:2 ya zyada jagah" + (rr !== null ? " (1:" + rr.toFixed(1) + ")" : ""), rr !== null && rr >= 2, 0);
      var cf = [];
      if (fv.some(function (g) { return g.dir === d && g.end === null && ov(z, g); })) cf.push("FVG");
      if (m.sw.some(function (w) { return w.hi === (d < 0) && w.p <= z.top && w.p >= z.bot && w.i >= z.i - 5; })) cf.push("Swing");
      if (eqs.some(function (e) { return e.hi === (d < 0) && e.p <= z.top + a * 0.2 && e.p >= z.bot - a * 0.2; }) || (d > 0 ? loL : hiL).some(function (x) { return x.p <= z.top && x.p >= z.bot; })) cf.push(d > 0 ? "SSL" : "BSL");
      if (idm && idm.dir === d && Math.abs(idm.p - (d > 0 ? z.top : z.bot)) < Math.abs(z.top - z.bot) + a) cf.push("IDM");
      if ((d > 0 ? loL : hiL).some(function (x) { return x.ses && x.p <= z.top + a * 0.2 && x.p >= z.bot - a * 0.2; })) cf.push("Session liq");
      if (hz.length > 1 || (z.src === "htf" && obs.some(function (o) { return o.dir === d && o.end === null && ov(z, o); }))) cf.push("Other TF");
      if (sws.some(function (w) { return (w.hi ? -1 : 1) === d && (d > 0 ? D.L[w.i] <= z.top && D.L[w.i] >= z.bot - a : D.H[w.i] >= z.bot && D.H[w.i] <= z.top + a); })) cf.push("Swept");
      add("Extra confluence" + (cf.length ? ": " + cf.join(", ") : ""), "Extra confluence" + (cf.length ? ": " + cf.join(", ") : ""), cf.length >= 2, 0);
      fl.late = tf[1] < 86400 && tmSesName(D.T[last]) === "Late NY"; add("Late New York hours (weaker in tests)", "Late New York ka waqt (test mein kamzor)", fl.late, -2);
      var sc = tmScore(fl), risk = trB && trB.t === -d;
      var evTxt = [z.nm].concat(hz.filter(function (h) { return !(z.src === "htf" && h.tf === z.tf); }).map(function (h) { return h.tf + " OB"; })).concat(cf.filter(function (c) { return c !== "Other TF"; })).filter(function (v, k2, ar) { return ar.indexOf(v) === k2; }).join(" + ");
      if (touch !== null) hl.push([touch, "Price reached the zone"]); hl = hl.concat(conf);
      ideas.push({ dir: d, z: z, sc: sc, ev: ev, evTxt: evTxt, at: at, now: at && cpt > 0, touch: touch, ctx: ctx, risk: risk, ent: ent, sl: sl, tg: tg, rr: rr, hl: hl, dist: z.dist, a: a }); });
    /* entry checklist: direction from the bigger timeframe */
    var dir = trB && trB.t ? trB.t : trS && trS.t ? trS.t : m.trend, ck = [];
    if (dir) { var inZ = HZ.z.some(function (h) { if (h.dir !== dir) return false; for (var k = n - 3; k < n; k++) if (k >= 0 && D.L[k] <= h.top + a * 0.1 && D.H[k] >= h.bot - a * 0.1) return true; return false; }), lastI = mi.ev.length ? mi.ev[mi.ev.length - 1] : null;
      ck.push(["Both higher timeframe trends agree", "Dono bare timeframe ke trend aik taraf", HZ.tr.length ? HZ.tr.every(function (t) { return t.t === dir; }) : false]);
      ck.push(["This chart's trend agrees", "Is chart ka trend saath hai", m.trend === dir]);
      ck.push([dir > 0 ? "Price in discount" : "Price in premium", dir > 0 ? "Price discount mein" : "Price premium mein", rd ? (dir > 0 ? cp < rd.eq : cp > rd.eq) : false]);
      ck.push(["Price at a higher timeframe zone", "Price bare timeframe ke zone par", inZ]);
      ck.push([dir > 0 ? "Sell-side liquidity swept" : "Buy-side liquidity swept", dir > 0 ? "Sell-side liquidity sweep ho chuki" : "Buy-side liquidity sweep ho chuki", sws.some(function (w) { return (w.hi ? -1 : 1) === dir && w.i >= n - 40; })]);
      ck.push(["Small CHoCH / BOS confirmed", "Chhote CHoCH / BOS ki tasdeeq", !!(lastI && lastI.dir === dir && lastI.i >= n - 20)]); }
    return { ideas: ideas, ck: ck, ckDir: dir, tr: HZ.tr }; }
  /* session highs / lows (New York clock): Asia 19:00-02:00, London 02:00-07:00, New York 07:00-16:00 */
  function tmSessLiq(D) { var n = D.C.length, out = [], cur = null; if (tf[1] > 3600 || !n) return out;
    for (var i = 0; i < n; i++) { var ny = nyT(D.T[i]), h = new Date(ny * 1000).getUTCHours(), ss = h >= 19 || h < 2 ? "Asia" : h < 7 ? "London" : h < 16 ? "New York" : null, key = ss ? ss + Math.floor((ny + 5 * 3600) / 86400) : null;
      if (!ss) { cur = null; continue; } if (!cur || cur.key !== key) { cur = { s: ss, key: key, a: i, b: i, hi: D.H[i], lo: D.L[i], hiI: i, loI: i }; out.push(cur); }
      else { cur.b = i; if (D.H[i] > cur.hi) { cur.hi = D.H[i]; cur.hiI = i; } if (D.L[i] < cur.lo) { cur.lo = D.L[i]; cur.loI = i; } } }
    var last = {}; out.forEach(function (x) { if (x.b < n - 1 && !(cur && cur.key === x.key)) last[x.s] = x; });
    var lv = []; Object.keys(last).forEach(function (k) { var x = last[k], tH = null, tL = null; for (var j = x.b + 1; j < n; j++) { if (tH === null && D.H[j] > x.hi) tH = j; if (tL === null && D.L[j] < x.lo) tL = j; }
      lv.push({ s: k, hi: true, p: x.hi, i: x.hiI, a: x.a, b: x.b, tk: tH }); lv.push({ s: k, hi: false, p: x.lo, i: x.loI, a: x.a, b: x.b, tk: tL }); }); return lv; }
  function tmSesName(t) { var h = new Date(nyT(t) * 1000).getUTCHours(); return h >= 19 || h < 2 ? "Asia" : h < 7 ? "London" : h < 16 ? "New York" : "Late NY"; }
  /* score weights, set from a test of 2,202 past ideas in 16 markets (14 Dec 2026): only evidence that raised the win rate counts.
     bigger-timeframe zone 3 (smaller HTF 1), bigger-timeframe trend 1, engulfing confirmation 2 (other confirmations 1), smaller OB inside the zone 1, late New York hours -2; max 7, shown as 0-10 */
  function tmScore(f) { var p = (f.hb ? 3 : f.hs ? 1 : 0) + (f.tb ? 1 : 0) + (f.ctx === "engulfing" ? 2 : f.ctx ? 1 : 0) + (f.inner ? 1 : 0) - (f.late ? 2 : 0); return Math.max(0, Math.min(10, Math.round(p / 7 * 10))); }
  /* past ideas: the same rules walked through the loaded candles (entry on confirmation, stop beyond the zone, target 2R) */
  function tmHistory(D, A, m, mi, obs, fv, sws) { sws = sws || []; var n = D.C.length, res = [], Z = [], q, k;
    obs.forEach(function (o) { Z.push({ dir: o.dir, top: o.top, bot: o.bot, made: o.made, src: "chart", q: tmObScore(D, o, A, fv).filter(function (x) { return x[1]; }).length }); });
    var trs = [];
    tmHtfs().forEach(function (hq, big) { var h = tmAgg(D, hq); if (h.C.length < 25) return; var ms = msCore(h, 3), Ah = ATR14(h), fh = fvgCore(h, 0.1), isBig = big === 1 || tmHtfs().length === 1;
      trs.push({ big: isBig, ev: ms.ev.map(function (e) { return { i: h.B[e.i], dir: e.dir }; }) });
      obCore(h, 3).forEach(function (o) { Z.push({ dir: o.dir, top: o.top, bot: o.bot, made: h.B[o.made], src: "htf", big: isBig, q: tmObScore(h, o, Ah, fh).filter(function (x) { return x[1]; }).length }); }); });
    var trAt = function (tr, c) { var d = 0; for (var j = 0; j < tr.ev.length && tr.ev[j].i <= c; j++) d = tr.ev[j].dir; return d; };
    Z.forEach(function (z) { var d = z.dir, a = A[z.made] || 1, touch = null; if (!(z.top > z.bot)) return;
      for (k = z.made + 1; k < n; k++) { if (d > 0 ? D.C[k] < z.bot : D.C[k] > z.top) break; if (d > 0 ? D.L[k] <= z.top : D.H[k] >= z.bot) { touch = k; break; } }
      if (touch === null) return; var c = null, ctx = "", cpt = 0;
      for (k = touch; k < Math.min(n, touch + 10); k++) { if (d > 0 ? D.C[k] < z.bot : D.C[k] > z.top) break;
        var ie = mi.ev.filter(function (e) { return e.i === k && e.dir === d; })[0], bd = Math.abs(D.C[k] - D.O[k]), up = D.C[k] > D.O[k], pb = k > 0 ? Math.abs(D.C[k - 1] - D.O[k - 1]) : 0;
        if (ie) { cpt = 2; ctx = "small " + ie.k; c = k; break; }
        if (k > 0 && (d > 0 ? up && D.O[k - 1] > D.C[k - 1] && D.C[k] >= D.O[k - 1] : !up && D.C[k - 1] > D.O[k - 1] && D.C[k] <= D.O[k - 1]) && bd > pb) { cpt = 2; ctx = "engulfing"; c = k; break; }
        if ((d > 0 ? up : !up) && bd >= (A[k] || a) * 1.2) { cpt = 2; ctx = "momentum candle"; c = k; break; }
        if ((d > 0 ? Math.min(D.O[k], D.C[k]) - D.L[k] : D.H[k] - Math.max(D.O[k], D.C[k])) >= 2 * Math.max(bd, a * 0.1)) { cpt = 1; ctx = "rejection wick"; c = k; break; } }
      if (c === null || c >= n - 1) return; var ent = D.C[c], sl = d > 0 ? z.bot - a * 0.1 : z.top + a * 0.1, r = Math.abs(ent - sl); if (!(r > 0) || (d > 0 ? ent <= sl : ent >= sl)) return; var tp = ent + d * 2 * r, out = 0;
      for (k = c + 1; k < n; k++) { if (d > 0 ? D.L[k] <= sl : D.H[k] >= sl) { out = -1; break; } if (d > 0 ? D.H[k] >= tp : D.L[k] <= tp) { out = 1; break; } }
      if (!out) return;
      var sc = 0, hz = Z.filter(function (y) { return y.src === "htf" && y.dir === d && y.made < c && y.bot <= z.top && y.top >= z.bot; });
      if (z.src === "htf") sc += z.big ? 2 : 1; else if (hz.length) sc += hz.some(function (y) { return y.big; }) ? 2 : 1;
      if (z.src === "chart" && hz.length) sc += 1; if (z.q >= 4) sc += 1;
      trs.forEach(function (tr) { if (trAt(tr, c) === d) sc += tr.big ? 2 : 1; });
      var sh = null, slw = null; for (q = m.sw.length - 1; q >= 0 && (sh === null || slw === null); q--) { var w = m.sw[q]; if (w.i + 1 > c) continue; if (w.hi && sh === null) sh = w.p; if (!w.hi && slw === null) slw = w.p; }
      if (sh !== null && slw !== null && sh > slw) { var mid = (z.top + z.bot) / 2, eqp = (sh + slw) / 2; if (d > 0 ? mid < eqp : mid > eqp) sc += 1; }
      sc += cpt; if (fv.some(function (g) { return g.dir === d && g.i <= c && g.bot <= z.top && g.top >= z.bot; })) sc += 1;
      if (z.src === "htf" && obs.some(function (o) { return o.dir === d && o.made < c && o.top <= z.top + a * 0.05 && o.bot >= z.bot - a * 0.05; })) sc += 1;
      /* every piece of evidence on its own, so the score can be checked against the results */
      var ctr = 0; for (q = 0; q < m.ev.length && m.ev[q].i <= c; q++) ctr = m.ev[q].dir;
      var rmx = null; m.sw.forEach(function (w) { if (w.i + 1 > c || w.hi !== (d > 0)) return; if (d > 0 ? w.p <= ent : w.p >= ent) return; for (var j = w.i + 1; j <= c; j++) if (d > 0 ? D.H[j] > w.p : D.L[j] < w.p) return; var dist = Math.abs(w.p - ent); if (rmx === null || dist < rmx) rmx = dist; });
      var tbg = trs.filter(function (tr) { return tr.big; })[0], tsm = trs.filter(function (tr) { return !tr.big; })[0];
      var cp2 = { hb: z.src === "htf" ? !!z.big : hz.some(function (y) { return y.big; }), hs: z.src === "htf" ? !z.big : hz.some(function (y) { return !y.big; }), ins: z.src === "chart" && hz.length > 0, st: z.q >= 4,
        tb: tbg ? trAt(tbg, c) === d : false, tbx: tbg ? trAt(tbg, c) === -d : false, ts: tsm ? trAt(tsm, c) === d : false, ct: ctr === d, disc: sh !== null && slw !== null && sh > slw && (d > 0 ? (z.top + z.bot) / 2 < (sh + slw) / 2 : (z.top + z.bot) / 2 > (sh + slw) / 2),
        fvg: fv.some(function (g) { return g.dir === d && g.i <= c && g.bot <= z.top && g.top >= z.bot; }), inner: z.src === "htf" && obs.some(function (o) { return o.dir === d && o.made < c && o.top <= z.top + a * 0.05 && o.bot >= z.bot - a * 0.05; }),
        room: rmx === null ? true : rmx >= 2 * r, swb: sws.some(function (w) { return (w.hi ? -1 : 1) === d && w.i <= c && w.i >= c - 30; }), src: z.src, zw: +((z.top - z.bot) / a).toFixed(2), wait: c - touch };
      [1, 1.5, 3].forEach(function (RR) { var tq = ent + d * RR * r, oq = 0; for (var j = c + 1; j < n; j++) { if (d > 0 ? D.L[j] <= sl : D.H[j] >= sl) { oq = -1; break; } if (d > 0 ? D.H[j] >= tq : D.L[j] <= tq) { oq = 1; break; } } cp2["o" + RR] = oq; });
      sc = tmScore({ hb: cp2.hb, hs: cp2.hs, tb: cp2.tb, ctx: ctx, inner: cp2.inner, late: tf[1] < 86400 && tmSesName(D.T[c]) === "Late NY" });
      res.push({ dir: d, c: c, sc: sc, win: out > 0, ctx: ctx.replace(/^small (BOS|CHoCH)$/, "small CHoCH / BOS"), ses: tf[1] < 86400 ? tmSesName(D.T[c]) : "", cp: cp2 }); });
    var g = function (f) { var L = res.filter(f), w = L.filter(function (x) { return x.win; }).length; return { n: L.length, w: w, p: L.length ? Math.round(w * 100 / L.length) : null, ex: L.length ? +((w * 2 - (L.length - w)) / L.length).toFixed(2) : null }; };
    var by = function (key, vals) { return vals.map(function (v) { return [v, g(function (x) { return x[key] === v; })]; }).filter(function (x) { return x[1].n; }); };
    var all = g(function () { return true; });
    return { all: all, sc: [["8-10", g(function (x) { return x.sc >= 8; })], ["6-7", g(function (x) { return x.sc >= 6 && x.sc < 8; })], ["4-5", g(function (x) { return x.sc >= 4 && x.sc < 6; })], ["0-3", g(function (x) { return x.sc < 4; })]].filter(function (x) { return x[1].n; }),
      cf: by("ctx", ["small CHoCH / BOS", "engulfing", "momentum candle", "rejection wick"]), ses: by("ses", ["Asia", "London", "New York", "Late NY"]), dir: [["Buy", g(function (x) { return x.dir > 0; })], ["Sell", g(function (x) { return x.dir < 0; })]].filter(function (x) { return x[1].n; }),
      raw: res, bars: n, scOf: function (s2) { return s2 >= 8 ? g(function (x) { return x.sc >= 8; }) : s2 >= 6 ? g(function (x) { return x.sc >= 6 && x.sc < 8; }) : s2 >= 4 ? g(function (x) { return x.sc >= 4 && x.sc < 6; }) : g(function (x) { return x.sc < 4; }); } }; }
  /* research hook: run the past-ideas test on any candles (used to calibrate the score; changes nothing on the chart) */
  window.__qlcTMTest = function (D, sec) { var tf0 = tf, t2 = TFS.filter(function (x) { return x[1] === sec && !x[4]; })[0]; if (t2) tf = t2;
    try { var n = D.C.length, A = ATR14(D), m = msCore(D, 10), mi = msCore(D, 3), obs = obCore(D, 10), fv = fvgCore(D, 0.1), sws = [], sh = null, sl = null, len = 5;
      for (var i = 0; i < n; i++) { var j = i - len; if (j >= 0 && pivH(D.H, len, j)) sh = { p: D.H[j], i: j }; if (j >= 0 && pivL(D.L, len, j)) sl = { p: D.L[j], i: j };
        if (sh && D.H[i] > sh.p) { if (D.C[i] < sh.p) sws.push({ hi: true, a: sh.i, i: i, p: sh.p }); sh = null; } if (sl && D.L[i] < sl.p) { if (D.C[i] > sl.p) sws.push({ hi: false, a: sl.i, i: i, p: sl.p }); sl = null; } }
      return tmHistory(D, A, m, mi, obs, fv, sws).raw; } finally { tf = tf0; } };
  function tmCore(I, D) {
    var n = D.C.length, Z = [], A = ATR14(D), last = n - 1; if (n < 30) return { _z: [] };
    var m = msCore(D, I.slen), mi = msCore(D, I.ilen), dirW = function (d) { return d > 0 ? "bu" : "be"; };
    var add = function (z, t, id, d, hl) { z.tm = { t: t, id: id, d: d || {}, hl: hl || [] }; Z.push(z); };
    if (I.st === "yes") {
      lastN(m.ev, I.keep).forEach(function (e) { var bos = e.k === "BOS", st = tmStars(D, e.i, A);
        add({ k: "line", t1: D.T[e.from], t2: D.T[e.i], p: e.p, c: dirW(e.dir), dash: bos ? [4, 3] : [], txt: (bos ? "BOS" : "CHoCH") + " " + "★★★".slice(0, st), w: bos ? 1 : 1.6 }, bos ? "bos" : "choch", (bos ? "bos" : "choch") + e.i, { dir: e.dir, p: e.p, i: e.i, from: e.from, st: st },
          [[e.from, e.dir > 0 ? "Swing high" : "Swing low"], [e.i, e.dir > 0 ? "Candle CLOSED above" : "Candle CLOSED below"]]); });
      lastN(m.sw, I.keep * 2).forEach(function (s) { if (s.tag.length < 2) return; add({ k: "mark", t: D.T[s.i], p: s.p, up: !s.hi, txt: s.tag, c: "sw", plain: true }, s.tag.toLowerCase(), "sw" + s.i, { p: s.p, i: s.i, hi: s.hi }, [[s.i, s.tag]]); });
    }
    if (I.ins === "yes") {
      var big = {}; m.ev.forEach(function (e) { big[e.i + ":" + e.dir] = 1; });
      lastN(mi.ev.filter(function (e) { return !big[e.i + ":" + e.dir]; }), 8).forEach(function (e) { var bos = e.k === "BOS";
        add({ k: "line", t1: D.T[e.from], t2: D.T[e.i], p: e.p, c: dirW(e.dir), dash: [1, 3], txt: bos ? "i-BOS" : "i-CHoCH", w: 1 }, bos ? "ibos" : "ichoch", "i" + e.i + e.dir, { dir: e.dir, p: e.p, i: e.i, from: e.from }, [[e.from, "Small swing"], [e.i, "Close beyond it"]]); });
    }
    var hiL = [], loL = [], eq = [], sws = [];
    m.sw.forEach(function (s) { var taken = false; for (var k = s.i + 1; k < n; k++) if (s.hi ? D.H[k] > s.p : D.L[k] < s.p) { taken = true; break; } if (!taken) (s.hi ? hiL : loL).push(s); });
    (function () { var H = [], L = []; mi.sw.forEach(function (s) { var arr = s.hi ? H : L; if (arr.length) { var p = arr[arr.length - 1]; if (Math.abs(s.p - p.p) <= (A[s.i] || 0) * 0.15) eq.push({ hi: s.hi, a: p.i, b: s.i, p: s.hi ? Math.max(p.p, s.p) : Math.min(p.p, s.p) }); } arr.push(s); });
      var sh = null, sl = null, len = Math.max(2, Math.round(I.slen / 2));
      for (var i = 0; i < n; i++) { var j = i - len;
        if (j >= 0 && pivH(D.H, len, j)) sh = { p: D.H[j], i: j }; if (j >= 0 && pivL(D.L, len, j)) sl = { p: D.L[j], i: j };
        if (sh && D.H[i] > sh.p) { if (D.C[i] < sh.p) sws.push({ hi: true, a: sh.i, i: i, p: sh.p }); sh = null; }
        if (sl && D.L[i] < sl.p) { if (D.C[i] > sl.p) sws.push({ hi: false, a: sl.i, i: i, p: sl.p }); sl = null; } } })();
    var obs = obCore(D, I.slen), fv = fvgCore(D, 0.1), SL2 = tmSessLiq(D);
    SL2.forEach(function (x) { if (x.tk === null) (x.hi ? hiL : loL).push({ p: x.p, i: x.i, hi: x.hi, ses: x.s }); });
    if (I.lq === "yes") {
      SL2.forEach(function (x) { var nm = x.s === "New York" ? "NY" : x.s; add({ k: "line", t1: D.T[x.i], t2: x.tk === null ? null : D.T[x.tk], p: x.p, c: "lq", dash: [1, 3], txt: nm + (x.hi ? " High" : " Low") + (x.tk === null ? " $$$" : " taken"), w: 1.1 }, "sesliq", "sl" + x.s + x.hi + x.i,
        { s: x.s, hi: x.hi, p: x.p, i: x.i, tk: x.tk }, [[x.a, x.s + " session starts"], [x.i, x.s + (x.hi ? " high" : " low")]].concat(x.tk === null ? [] : [[x.tk, "Taken here"]])); });
      lastN(hiL.filter(function (s) { return !s.ses; }), 3).forEach(function (s) { add({ k: "line", t1: D.T[s.i], t2: null, p: s.p, c: "lq", dash: [6, 3], txt: "BSL $$$", w: 1.2 }, "bsl", "bsl" + s.i, { p: s.p, i: s.i }, [[s.i, "Old high: stops above"]]); });
      lastN(loL.filter(function (s) { return !s.ses; }), 3).forEach(function (s) { add({ k: "line", t1: D.T[s.i], t2: null, p: s.p, c: "lq", dash: [6, 3], txt: "SSL $$$", w: 1.2 }, "ssl", "ssl" + s.i, { p: s.p, i: s.i }, [[s.i, "Old low: stops below"]]); });
      lastN(eq, 4).forEach(function (e) { var sw = null; for (var k = e.b + 1; k < n; k++) if (e.hi ? D.H[k] > e.p : D.L[k] < e.p) { sw = k; break; }
        add({ k: "line", t1: D.T[e.a], t2: sw === null ? null : D.T[sw], p: e.p, c: "lq", dash: [2, 3], txt: (e.hi ? "EQH" : "EQL") + (sw === null ? "" : " swept"), w: 1.4 }, e.hi ? "eqh" : "eql", "eq" + e.a + e.b, { p: e.p, a: e.a, b: e.b, sw: sw, hi: e.hi },
          [[e.a, e.hi ? "First high" : "First low"], [e.b, e.hi ? "Equal high" : "Equal low"]].concat(sw === null ? [] : [[sw, "Taken here"]])); });
      lastN(sws, 6).forEach(function (w) { add({ k: "mark", t: D.T[w.i], p: w.hi ? D.H[w.i] : D.L[w.i], up: !w.hi, txt: "✕", c: w.hi ? "be" : "bu" }, "sweep", "sw" + w.i + (w.hi ? "h" : "l"), { p: w.p, i: w.i, a: w.a, hi: w.hi }, [[w.a, w.hi ? "Old high (liquidity)" : "Old low (liquidity)"], [w.i, "Wick beyond, CLOSED back"]]); });
    }
    if (I.ob === "yes") {
      var score = function (o) { return tmObScore(D, o, A, fv); };
      ["1", "-1"].forEach(function (ds) { var d = +ds;
        lastN(obs.filter(function (o) { return o.dir === d && o.end === null; }), I.obn).forEach(function (o) { var r = score(o), sc = r.filter(function (x) { return x[1]; }).length;
          add({ k: "box", t1: D.T[o.i], t2: null, p1: o.top, p2: o.bot, c: dirW(d), txt: (d > 0 ? "Bull OB " : "Bear OB ") + "★★★★★".slice(0, sc) + (o.tested ? " · tested" : " · fresh"), a: o.tested ? 0.1 : 0.18 }, "ob", "ob" + o.i,
            { dir: d, top: o.top, bot: o.bot, i: o.i, made: o.made, sc: sc, r: r, tested: o.tested }, [[o.i, "Last opposite candle"], [Math.min(n - 1, o.i + 1), "Move away"], [o.made, "Breaks structure"]]); }); });
      lastN(obs.filter(function (o) { return o.end !== null; }), 2).forEach(function (o) {
        add({ k: "box", t1: D.T[o.end], t2: null, p1: o.top, p2: o.bot, c: dirW(-o.dir), txt: "Breaker", a: 0.07, dash: [3, 3] }, "breaker", "bk" + o.i, { dir: -o.dir, top: o.top, bot: o.bot, i: o.i, end: o.end }, [[o.i, "Old order block"], [o.end, "Candle CLOSED through it"]]); });
    }
    var lh = null, ll = null; for (var q = m.sw.length - 1; q >= 0 && (lh === null || ll === null); q--) { var s2 = m.sw[q]; if (s2.hi && lh === null) lh = s2; if (!s2.hi && ll === null) ll = s2; }
    if (I.zn === "yes" && lh && ll && lh.p > ll.p) { var a0 = Math.min(lh.i, ll.i), md = (lh.p + ll.p) / 2, r2 = lh.p - ll.p, rd = { hi: lh.p, lo: ll.p, eq: md, hiI: lh.i, loI: ll.i }, hl2 = [[lh.i, "Range high"], [ll.i, "Range low"]];
      add({ k: "box", t1: D.T[a0], t2: null, p1: lh.p, p2: md + r2 * 0.02, c: "pr", txt: "Premium", a: 0.06, tr: 1 }, "prem", "prem", rd, hl2);
      add({ k: "line", t1: D.T[a0], t2: null, p: md, c: "eqc", dash: [5, 4], txt: "EQ 50%", w: 1 }, "eq", "eq", rd, hl2);
      add({ k: "box", t1: D.T[a0], t2: null, p1: md - r2 * 0.02, p2: ll.p, c: "di", txt: "Discount", a: 0.06, tr: 1, tb: 1 }, "disc", "disc", rd, hl2); }
    var idmO = null;
    if (m.ev.length) { var e2 = m.ev[m.ev.length - 1], cand = mi.sw.filter(function (s) { return s.i > e2.from && s.hi === (e2.dir < 0); })[0];
      if (cand && cand.i > e2.i - I.slen) { var tk = null; for (var k2 = cand.i + I.ilen + 1; k2 < n; k2++) if (e2.dir > 0 ? D.L[k2] < cand.p : D.H[k2] > cand.p) { tk = k2; break; }
        idmO = { p: cand.p, dir: e2.dir, tk: tk };
        if (I.idm === "yes") add({ k: "line", t1: D.T[cand.i], t2: tk === null ? null : D.T[tk], p: cand.p, c: "idm", dash: [3, 2], txt: (tk === null ? "IDM" : "✕ IDM"), w: 1.3 }, "idm", "idm" + cand.i, { p: cand.p, i: cand.i, tk: tk, dir: e2.dir }, [[e2.i, "Break of structure"], [cand.i, "First pullback"]].concat(tk === null ? [] : [[tk, "Inducement taken"]])); } }
    var HZ = tmHtfZones(D), rdd = lh && ll && lh.p > ll.p ? { eq: (lh.p + ll.p) / 2 } : null;
    var aL = A[n - 1] || 1, hzEv = function (h) { var c = [], ov = function (y) { return y.bot <= h.top && y.top >= h.bot; };
      if (obs.some(function (o) { return o.dir === h.dir && o.end === null && ov(o); })) c.push((tmTfN(tf[1]) || "Chart") + " OB");
      HZ.z.forEach(function (y) { if (y !== h && y.dir === h.dir && y.tf !== h.tf && ov(y) && c.indexOf(y.tf + " OB") < 0) c.push(y.tf + " OB"); });
      if (fv.some(function (g) { return g.dir === h.dir && g.end === null && ov(g); })) c.push("FVG");
      if (sws.some(function (w) { return (w.hi ? -1 : 1) === h.dir && (h.dir > 0 ? D.L[w.i] <= h.top && D.L[w.i] >= h.bot - aL : D.H[w.i] >= h.bot && D.H[w.i] <= h.top + aL); })) c.push("Sweep");
      if (eq.some(function (e) { return e.hi === (h.dir < 0) && e.p <= h.top + aL * 0.2 && e.p >= h.bot - aL * 0.2; })) c.push(h.dir > 0 ? "EQL" : "EQH");
      if ((h.dir > 0 ? loL : hiL).some(function (x) { return x.ses && x.p <= h.top + aL * 0.2 && x.p >= h.bot - aL * 0.2; })) c.push("Session liq");
      if (idmO && idmO.dir === h.dir && idmO.p <= h.top + aL && idmO.p >= h.bot - aL) c.push("IDM");
      if (rdd) { var mid = (h.top + h.bot) / 2; if (h.dir > 0 ? mid < rdd.eq : mid > rdd.eq) c.push(h.dir > 0 ? "Discount" : "Premium"); }
      if (!h.tested) c.push("Fresh"); return c; };
    if (I.htf !== "no") HZ.z.forEach(function (h) { var ev2 = hzEv(h); add({ k: "box", t1: D.T[h.i], t2: null, p1: h.top, p2: h.bot, c: h.dir > 0 ? "bu" : "be", txt: h.tf + (h.dir > 0 ? " Bull OB " : " Bear OB ") + "★★★★★".slice(0, h.q) + (ev2.length ? " + " + ev2.join(" + ") : ""), a: 0.05, dash: [5, 3] }, "htfob", "h" + h.tf + h.i + h.dir,
      { dir: h.dir, top: h.top, bot: h.bot, i: h.i, tf: h.tf, q: h.q, tested: h.tested, ev: ev2 }, [[h.i, h.tf + " last opposite candle"], [h.made, h.tf + " structure break"]]); });
    var ID = tmIdeas(D, A, m, mi, obs, fv, sws, hiL, loL, eq, idmO, rdd, HZ);
    if (I.ideas !== "no") ID.ideas.forEach(function (x) { add({ k: "box", t1: D.T[x.z.i], t2: null, p1: x.z.top, p2: x.z.bot, c: x.dir > 0 ? "bu" : "be", txt: (x.dir > 0 ? "BUY idea " : "SELL idea ") + x.sc + "/10", a: 0.02, dash: [1, 2], tr: 1, tb: x.dir > 0 ? 1 : 0 }, "idea", "idea" + x.dir, x, x.hl); });
    var HI = I.ideas !== "no" ? tmHistory(D, A, m, mi, obs, fv, sws) : null;
    return { _z: Z, _tm: { trend: m.trend, itrend: mi.trend, lh: lh, ll: ll, ideas: I.ideas !== "no" ? ID.ideas : [], ck: ID.ck, ckDir: ID.ckDir, tr: ID.tr, hist: HI } };
  }
  /* ---------- Volume Profile and TPO (Market Profile): TradingView paid features, free here ---------- */
  function vpBuild(D, a, b, rows, vaPct) { var lo = Infinity, hi = -Infinity, i, r, useV = false;
    for (i = a; i <= b; i++) { lo = Math.min(lo, D.L[i]); hi = Math.max(hi, D.H[i]); if (D.V[i] > 0) useV = true; }
    if (!(hi > lo)) return null; var step = (hi - lo) / rows, R = []; for (r = 0; r < rows; r++) R.push([0, 0]);
    for (i = a; i <= b; i++) { var v = useV ? D.V[i] : 1; if (!(v > 0)) continue; var r0 = Math.max(0, Math.min(rows - 1, Math.floor((D.L[i] - lo) / step))), r1 = Math.max(0, Math.min(rows - 1, Math.floor((D.H[i] - lo) / step))), sh = v / (r1 - r0 + 1), u = D.C[i] >= D.O[i] ? 0 : 1;
      for (r = r0; r <= r1; r++) R[r][u] += sh; }
    var tot = R.map(function (x) { return x[0] + x[1]; }), all = tot.reduce(function (x, y) { return x + y; }, 0), poc = 0; for (r = 1; r < rows; r++) if (tot[r] > tot[poc]) poc = r;
    var v0 = poc, v1 = poc, acc = tot[poc]; while (acc < all * vaPct / 100 && (v0 > 0 || v1 < rows - 1)) { var dn = v0 > 0 ? tot[v0 - 1] : -1, up = v1 < rows - 1 ? tot[v1 + 1] : -1; if (up >= dn) { v1++; acc += up; } else { v0--; acc += dn; } }
    return { lo: lo, hi: hi, step: step, R: R, poc: poc, va0: v0, va1: v1, max: tot[poc] || 1, useV: useV }; }
  function sessSpans(D, a0) { var out = [], cur = null; for (var i = a0 || 0; i < D.T.length; i++) { var k = fxDay(D.T[i]); if (!cur || cur.k !== k) { cur = { k: k, a: i, b: i }; out.push(cur); } else cur.b = i; } return out; }
  var TPOL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  function tpoBuild(D, a, b, per, rows, vaPct) { var lo = Infinity, hi = -Infinity, i, r; for (i = a; i <= b; i++) { lo = Math.min(lo, D.L[i]); hi = Math.max(hi, D.H[i]); } if (!(hi > lo)) return null;
    var step = (hi - lo) / rows, L = []; for (r = 0; r < rows; r++) L.push([]); var ibH = -Infinity, ibL = Infinity, np = 0;
    for (i = a; i <= b; i++) { var p = Math.floor((D.T[i] - D.T[a]) / per); np = Math.max(np, p + 1); if (p < 2) { ibH = Math.max(ibH, D.H[i]); ibL = Math.min(ibL, D.L[i]); }
      var r0 = Math.max(0, Math.min(rows - 1, Math.floor((D.L[i] - lo) / step))), r1 = Math.max(0, Math.min(rows - 1, Math.floor((D.H[i] - lo) / step))); for (r = r0; r <= r1; r++) if (L[r].indexOf(p) < 0) L[r].push(p); }
    var cnt = L.map(function (x) { return x.length; }), all = cnt.reduce(function (x, y) { return x + y; }, 0), poc = 0, mid = (rows - 1) / 2; for (r = 1; r < rows; r++) if (cnt[r] > cnt[poc] || (cnt[r] === cnt[poc] && Math.abs(r - mid) < Math.abs(poc - mid))) poc = r;
    var v0 = poc, v1 = poc, acc = cnt[poc]; while (acc < all * vaPct / 100 && (v0 > 0 || v1 < rows - 1)) { var dn = v0 > 0 ? cnt[v0 - 1] : -1, up = v1 < rows - 1 ? cnt[v1 + 1] : -1; if (up >= dn) { v1++; acc += up; } else { v0--; acc += dn; } }
    return { lo: lo, step: step, L: L, poc: poc, va0: v0, va1: v1, ib: [ibH, ibL], np: np }; }
  Object.assign(SDEF, {
    vp_vr: { n: "Volume Profile Visible Range (VPVR)", sh: "VPVR", c: "vp", p: 0, ds: "Volume at every price for the candles you can see: POC (most traded price), value area (70%) and buy / sell split. On forex and gold this feed has no volume, so it counts time at price instead.",
      i: [["rows", "Rows", 30, [6, 120, 1]], ["va", "Value area %", 70, [30, 95, 1]], ["w", "Width (% of chart)", 25, [5, 60, 1]], ["side", "Placement", "Right", ["Right", "Left"]], ["vm", "Volume", "Up / Down", ["Up / Down", "Total", "Delta"]], ["lbl", "POC / VAH / VAL labels", "yes", YN], ["xp", "Extend POC across chart", "no", YN]],
      o: [["up", "Up volume", "#26a69a", 1, "z"], ["dn", "Down volume", "#ef5350", 1, "z"], ["poc", "POC", "#ff9800", 1, "z"], ["va", "Value area high / low", "#2962ff", 1, "z"]],
      f: function (I, D) { return { _z: [{ k: "vpvr", rows: I.rows, va: I.va, w: I.w, side: I.side, vm: I.vm, lbl: I.lbl !== "no", xp: I.xp === "yes" }] }; } },
    vol_fp: { n: "Volume Footprint (buy x sell per price)", sh: "Footprint", c: "vp", p: 0, ds: "Order-flow footprint: every candle split into price rows showing sell x buy volume, with the POC row, delta and 300% buy/sell imbalances. Crypto (390+ Binance pairs) uses real exchange trades; gold and forex use ESTIMATED tick volume, because spot gold and forex have no central exchange (TradingView's gold/forex volume is estimated too). Zoom in to read the numbers. Works on 1m to 4H.",
      i: [["ty", "Display", "Buy x Sell", ["Buy x Sell", "Delta", "Total"]], ["rs", "Row size (price, 0 = auto)", 0, [0, 1000000, 0.00000001]], ["imb", "Imbalance %", 300, [110, 1000, 10]], ["sum", "Delta & volume under candles", "yes", YN]],
      o: [["buy", "Buy volume", "#26a69a", 1, "z"], ["sell", "Sell volume", "#ef5350", 1, "z"], ["poc", "POC (most traded row)", "#ff9800", 1, "z"], ["imb", "Imbalance highlight", "#ffd600", 1, "z"]],
      f: function (I) { return { _z: [{ k: "fp", ty: I.ty, rs: +I.rs || 0, imb: +I.imb || 300, sum: I.sum }] }; } },
    vp_ses: { n: "Volume Profile Session (every day)", sh: "Session VP", c: "vp", p: 0, ds: "One volume profile for every trading day (17:00 New York rollover) with POC and value area. Use it to see where each day traded most.",
      i: [["rows", "Rows per day", 24, [6, 80, 1]], ["va", "Value area %", 70, [30, 95, 1]], ["keep", "Days shown", 5, [1, 30, 1]], ["w", "Width (% of the day)", 70, [10, 100, 1]], ["vm", "Volume", "Up / Down", ["Up / Down", "Total", "Delta"]], ["lbl", "POC / VAH / VAL labels", "no", YN]],
      o: [["up", "Up volume", "#26a69a", 1, "z"], ["dn", "Down volume", "#ef5350", 1, "z"], ["poc", "POC", "#ff9800", 1, "z"], ["va", "Value area high / low", "#2962ff", 1, "z"]],
      f: function (I, D) { if (tf[1] >= 86400) return { _z: [{ k: "note", txt: "Session Volume Profile needs a timeframe below 1 day." }] }; var z = [];
        lastN(sessSpans(D), I.keep).forEach(function (sp) { var P = vpBuild(D, sp.a, sp.b, I.rows, I.va); if (P) z.push({ k: "prof", t1: D.T[sp.a], t2: tEnd(D, sp.b), P: P, w: I.w, vm: I.vm, lbl: I.lbl === "yes" }); }); return { _z: z }; } },
    vp_fix: { n: "Volume Profile Fixed Range (last N bars)", sh: "Fixed VP", c: "vp", p: 0, ds: "Volume profile of the last N candles, drawn inside that range, with POC and value area.",
      i: [["bars", "Bars", 150, [20, 2000, 1]], ["rows", "Rows", 30, [6, 120, 1]], ["va", "Value area %", 70, [30, 95, 1]], ["w", "Width (% of the range)", 40, [10, 100, 1]], ["vm", "Volume", "Up / Down", ["Up / Down", "Total", "Delta"]], ["lbl", "POC / VAH / VAL labels", "yes", YN]],
      o: [["up", "Up volume", "#26a69a", 1, "z"], ["dn", "Down volume", "#ef5350", 1, "z"], ["poc", "POC", "#ff9800", 1, "z"], ["va", "Value area high / low", "#2962ff", 1, "z"]],
      f: function (I, D) { var n = D.C.length; if (n < 5) return {}; var a = Math.max(0, n - I.bars), P = vpBuild(D, a, n - 1, I.rows, I.va); return P ? { _z: [{ k: "prof", t1: D.T[a], t2: tEnd(D, n - 1), P: P, w: I.w, ext: I.lbl !== "no", vm: I.vm }] } : {}; } },
    tpo: { n: "TPO Market Profile (letters per 30 minutes)", sh: "TPO", c: "vp", p: 0, ds: "Market Profile: every 30-minute period gets a letter (A, B, C...) at each price it traded. Shows POC, value area (70%) and the initial balance (first hour). Needs no volume, so it works fully on gold and forex.",
      i: [["per", "Period (minutes)", 30, [5, 240, 5]], ["rows", "Rows per day", 40, [10, 150, 1]], ["va", "Value area %", 70, [30, 95, 1]], ["keep", "Days shown", 3, [1, 15, 1]], ["sty", "Show as", "Letters", ["Letters", "Blocks"]], ["ib", "Initial balance (first hour)", "yes", YN]],
      o: [["tp", "TPO", "#787b86", 1, "z"], ["poc", "POC", "#ff9800", 1, "z"], ["va", "Value area", "#2962ff", 1, "z"], ["ibc", "Initial balance", "#e91e63", 1, "z"]],
      f: function (I, D) { var per = I.per * 60; if (tf[1] > per) return { _z: [{ k: "note", txt: "TPO needs a timeframe of " + I.per + " minutes or lower (or raise the period in settings)." }] }; var z = [];
        lastN(sessSpans(D), I.keep).forEach(function (sp) { var P = tpoBuild(D, sp.a, sp.b, per, I.rows, I.va); if (P) z.push({ k: "tpo", t1: D.T[sp.a], t2: tEnd(D, sp.b), P: P, sty: I.sty, ib: I.ib === "yes", per: per, a: sp.a }); }); return { _z: z }; } }
  });
  Object.assign(SDEF, {
    /* ---------- SMC ---------- */
    smc_tm: { n: "QFT SMC Teacher Mode (click any label to learn)", sh: "SMC Teacher Mode", nmOnly: 1, c: "smc", p: 0, ds: "Marks structure, liquidity, order blocks, premium / discount and inducement, and teaches you: click any label and it explains what it is, how it formed and how to trade it (English / Roman Urdu).",
      i: [["slen", "Swing length", 10, [3, 50, 1]], ["ilen", "Internal length", 3, [1, 10, 1]], ["keep", "Structure breaks shown", 12, [3, 100, 1]], ["obn", "Order blocks per side", 3, [1, 10, 1]], ["st", "Structure (BOS / CHoCH / HH HL LH LL)", "yes", YN], ["ins", "Internal structure (i-BOS / i-CHoCH)", "no", YN],
        ["lq", "Liquidity (BSL / SSL / EQH / EQL / sweeps)", "yes", YN], ["ob", "Order blocks and breakers", "yes", YN], ["zn", "Premium / Discount", "yes", YN], ["idm", "Inducement (IDM)", "yes", YN], ["htf", "Higher timeframe order blocks", "yes", YN], ["ideas", "Trade ideas + entry checklist", "yes", YN]],
      o: [["bu", "Bullish", "#089981", 1, "z"], ["be", "Bearish", "#f23645", 1, "z"], ["sw", "Swing labels", "#787b86", 1, "z"], ["lq", "Liquidity", "#2962ff", 1, "z"], ["pr", "Premium", "#f23645", 1, "z"], ["eqc", "Equilibrium", "#787b86", 1, "z"], ["di", "Discount", "#089981", 1, "z"], ["idm", "Inducement", "#ff9800", 1, "z"]],
      f: function (I, D) { return tmCore(I, D); } },
    smc_ms: { n: "SMC Market Structure (BOS / CHoCH)", sh: "BOS/CHoCH", c: "smc", p: 0, ds: "Break of Structure and Change of Character on candle close: trend continuation or reversal.",
      i: [["len", "Swing length", 5, [2, 50, 1]], ["sw", "Show HH / HL / LH / LL", "yes", YN], ["keep", "Show last", 30, [5, 300, 1]]],
      o: [["bu", "Bullish", "#089981", 1, "z"], ["be", "Bearish", "#f23645", 1, "z"], ["sw", "Swing labels", "#787b86", 1, "z"]],
      f: function (I, D) { var m = msCore(D, I.len), z = [];
        lastN(m.ev, I.keep).forEach(function (e) { z.push({ k: "line", t1: D.T[e.from], t2: D.T[e.i], p: e.p, c: e.dir > 0 ? "bu" : "be", dash: e.k === "BOS" ? [4, 3] : [], txt: e.k, w: e.k === "CHoCH" ? 1.6 : 1 }); });
        if (I.sw === "yes") lastN(m.sw, I.keep * 2).forEach(function (s) { z.push({ k: "mark", t: D.T[s.i], p: s.p, up: !s.hi, txt: s.tag, c: "sw", plain: true }); });
        return { _z: z }; } },
    smc_ob: { n: "SMC Order Blocks", sh: "Order Blocks", c: "smc", p: 0, ds: "Last opposite candle before the move that broke structure. Breaks into a Breaker Block when price closes through it.",
      i: [["len", "Swing length", 5, [2, 50, 1]], ["keep", "Active blocks per side", 4, [1, 30, 1]], ["brk", "Show broken / breaker blocks", "yes", YN]],
      o: [["bu", "Bullish OB", "#089981", 1, "z"], ["be", "Bearish OB", "#f23645", 1, "z"], ["bk", "Breaker", "#787b86", 1, "z"]],
      f: function (I, D) { var all = obCore(D, I.len), z = [], act = function (d) { return lastN(all.filter(function (o) { return o.dir === d && o.end === null; }), I.keep); };
        act(1).concat(act(-1)).forEach(function (o) { z.push(boxZ(D, o.i, null, o.top, o.bot, o.dir > 0 ? "bu" : "be", (o.dir > 0 ? "Bull OB" : "Bear OB") + (o.tested ? "" : " · fresh"), { a: o.tested ? 0.12 : 0.2 })); });
        if (I.brk === "yes") lastN(all.filter(function (o) { return o.end !== null; }), I.keep).forEach(function (o) { z.push(boxZ(D, o.i, o.end, o.top, o.bot, "bk", "", { a: 0.08 })); z.push(boxZ(D, o.end, null, o.top, o.bot, o.dir > 0 ? "be" : "bu", "Breaker", { a: 0.07, dash: [3, 3] })); });
        return { _z: z }; } },
    smc_fvg: { n: "SMC Fair Value Gaps (FVG)", sh: "FVG", c: "smc", p: 0, ds: "Three-candle imbalance: gap between candle 1 and candle 3 wicks. Price often returns to fill it.",
      i: [["min", "Minimum size (× ATR)", 0.1, [0, 5, 0.05]], ["keep", "Open gaps per side", 6, [1, 50, 1]], ["fill", "Show filled gaps", "no", YN]],
      o: [["bu", "Bullish FVG", "#089981", 1, "z"], ["be", "Bearish FVG", "#f23645", 1, "z"]],
      f: function (I, D) { var g = fvgCore(D, I.min), z = [], op = function (d) { return lastN(g.filter(function (x) { return x.dir === d && x.end === null; }), I.keep); };
        op(1).concat(op(-1)).forEach(function (x) { z.push(boxZ(D, x.i, null, x.top, x.bot, x.dir > 0 ? "bu" : "be", x.dir > 0 ? "FVG +" : "FVG −", { a: x.touch ? 0.12 : 0.22 })); });
        if (I.fill === "yes") lastN(g.filter(function (x) { return x.end !== null; }), I.keep * 2).forEach(function (x) { z.push(boxZ(D, x.i, x.end, x.top, x.bot, x.dir > 0 ? "bu" : "be", "", { a: 0.06 })); });
        return { _z: z }; } },
    smc_ifvg: { n: "SMC Inverse FVG (IFVG)", sh: "IFVG", c: "smc", p: 0, ds: "A Fair Value Gap that price closed through. It flips side: old support becomes resistance and the other way round.",
      i: [["min", "Minimum size (× ATR)", 0.1, [0, 5, 0.05]], ["keep", "Show last", 6, [1, 50, 1]]],
      o: [["bu", "Bullish IFVG", "#089981", 1, "z"], ["be", "Bearish IFVG", "#f23645", 1, "z"]],
      f: function (I, D) { var g = fvgCore(D, I.min).filter(function (x) { return x.inv !== null; }), n = D.C.length, z = [];
        g.forEach(function (x) { x.e2 = null; for (var q = x.inv + 1; q < n; q++) { if (x.dir > 0 ? D.C[q] > x.top : D.C[q] < x.bot) { x.e2 = q; break; } } });
        lastN(g.filter(function (x) { return x.e2 === null; }), I.keep).forEach(function (x) { z.push(boxZ(D, x.inv, null, x.top, x.bot, x.dir > 0 ? "be" : "bu", x.dir > 0 ? "IFVG −" : "IFVG +", { a: 0.18, dash: [4, 3] })); });
        return { _z: z }; } },
    smc_liq: { n: "SMC Liquidity: Equal Highs / Lows", sh: "EQH/EQL", c: "smc", p: 0, ds: "Two swing highs (or lows) at almost the same price: stop losses rest there, so price often sweeps them.",
      i: [["len", "Swing length", 3, [1, 30, 1]], ["thr", "Equal within (× ATR)", 0.15, [0.01, 2, 0.01]], ["keep", "Show last", 8, [1, 50, 1]]],
      o: [["eh", "Equal highs", "#f23645", 1, "z"], ["el", "Equal lows", "#089981", 1, "z"]],
      f: function (I, D) { var a = ATR14(D), n = D.C.length, H = [], Lw = [], out = [];
        for (var i = I.len; i < n - I.len; i++) {
          if (pivH(D.H, I.len, i)) { if (H.length) { var p = H[H.length - 1]; if (Math.abs(D.H[i] - p.p) <= (a[i] || 0) * I.thr) out.push({ hi: true, a: p.i, b: i, p: Math.max(p.p, D.H[i]) }); } H.push({ i: i, p: D.H[i] }); }
          if (pivL(D.L, I.len, i)) { if (Lw.length) { var q = Lw[Lw.length - 1]; if (Math.abs(D.L[i] - q.p) <= (a[i] || 0) * I.thr) out.push({ hi: false, a: q.i, b: i, p: Math.min(q.p, D.L[i]) }); } Lw.push({ i: i, p: D.L[i] }); }
        }
        var z = []; lastN(out, I.keep).forEach(function (e) { var sw = null; for (var k = e.b + 1; k < n; k++) if (e.hi ? D.H[k] > e.p : D.L[k] < e.p) { sw = k; break; }
          z.push({ k: "line", t1: D.T[e.a], t2: sw === null ? null : D.T[sw], p: e.p, c: e.hi ? "eh" : "el", dash: [2, 3], txt: (e.hi ? "EQH" : "EQL") + (sw === null ? " $$$" : " swept"), w: 1.4 }); });
        return { _z: z }; } },
    smc_sweep: { n: "SMC Liquidity Sweeps", sh: "Sweeps", c: "smc", p: 0, ds: "Wick runs above a swing high (or below a swing low) and the candle closes back inside: a stop hunt.",
      i: [["len", "Swing length", 5, [1, 50, 1]], ["keep", "Show last", 20, [1, 200, 1]]],
      o: [["bu", "Sell-side sweep (bullish)", "#089981", 1, "z"], ["be", "Buy-side sweep (bearish)", "#f23645", 1, "z"]],
      f: function (I, D) { var n = D.C.length, sh = null, sl = null, out = [];
        for (var i = 0; i < n; i++) { var j = i - I.len;
          if (j >= 0 && pivH(D.H, I.len, j)) sh = { p: D.H[j], i: j }; if (j >= 0 && pivL(D.L, I.len, j)) sl = { p: D.L[j], i: j };
          if (sh && D.H[i] > sh.p) { if (D.C[i] < sh.p) out.push({ k: "line", t1: D.T[sh.i], t2: D.T[i], p: sh.p, c: "be", dash: [2, 2], txt: "Sweep", up: false, mi: i }); sh = null; }
          if (sl && D.L[i] < sl.p) { if (D.C[i] > sl.p) out.push({ k: "line", t1: D.T[sl.i], t2: D.T[i], p: sl.p, c: "bu", dash: [2, 2], txt: "Sweep", up: true, mi: i }); sl = null; } }
        var z = []; lastN(out, I.keep).forEach(function (e) { z.push(e); z.push({ k: "mark", t: D.T[e.mi], p: e.up ? D.L[e.mi] : D.H[e.mi], up: e.up, txt: "✕", c: e.c }); });
        return { _z: z }; } },
    smc_pd: { n: "SMC Premium / Discount Zones", sh: "Prem/Disc", c: "smc", p: 0, ds: "Upper half of the current range = premium (look to sell), lower half = discount (look to buy), middle = equilibrium.",
      i: [["len", "Range bars", 100, [20, 2000, 1]]],
      o: [["pr", "Premium", "#f23645", 1, "z"], ["eq", "Equilibrium", "#787b86", 1, "z"], ["di", "Discount", "#089981", 1, "z"]],
      f: function (I, D) { var n = D.C.length; if (n < 5) return {}; var a = Math.max(0, n - I.len), hi = -Infinity, lo = Infinity; for (var i = a; i < n; i++) { hi = Math.max(hi, D.H[i]); lo = Math.min(lo, D.L[i]); } var md = (hi + lo) / 2, r = hi - lo;
        return { _z: [boxZ(D, a, null, hi, md + r * 0.025, "pr", "Premium", { a: 0.08 }), boxZ(D, a, null, md + r * 0.025, md - r * 0.025, "eq", "Equilibrium", { a: 0.1 }), boxZ(D, a, null, md - r * 0.025, lo, "di", "Discount", { a: 0.08 })] }; } },
    smc_swing: { n: "SMC Strong / Weak Highs & Lows", sh: "Strong/Weak", c: "smc", p: 0, ds: "The high that made a lower low is a strong high (protect it); the opposite high is weak and likely to be taken.",
      i: [["len", "Swing length", 10, [2, 100, 1]]],
      o: [["st", "Strong level", "#2962ff", 1, "z"], ["wk", "Weak level", "#ff9800", 1, "z"]],
      f: function (I, D) { var n = D.C.length, sh = null, sl = null; for (var i = 0; i < n; i++) { var j = i - I.len; if (j >= 0 && pivH(D.H, I.len, j)) sh = j; if (j >= 0 && pivL(D.L, I.len, j)) sl = j; }
        if (sh === null || sl === null) return {}; var m = msCore(D, I.len), up = m.trend >= 0, z = [];
        z.push({ k: "line", t1: D.T[sh], t2: null, p: D.H[sh], c: up ? "wk" : "st", txt: up ? "Weak High" : "Strong High", w: 1.5 });
        z.push({ k: "line", t1: D.T[sl], t2: null, p: D.L[sl], c: up ? "st" : "wk", txt: up ? "Strong Low" : "Weak Low", w: 1.5 });
        return { _z: z }; } },

    /* ---------- ICT ---------- */
    ict_kz: { n: "ICT Killzones (New York time)", sh: "Killzones", nmOnly: 1, c: "ict", p: 0, ds: "Asia 20:00–00:00, London 02:00–05:00, New York 07:00–10:00, London close 10:00–12:00 (New York time, auto summer / winter). Each killzone can be switched on or off and its start / end time changed; or pick Pakistan time / UTC and type the times in that zone. Intraday charts only.",
      i: [["tz", "Times are in", "America/New_York", [["America/New_York", "New York time (ICT standard)"]].concat([["Asia/Karachi", "Pakistan time (PKT)"], ["local", "My computer / phone time"], ["Asia/Kolkata", "India time (IST)"], ["Asia/Dhaka", "Bangladesh time"], ["Asia/Dubai", "UAE time (Dubai)"], ["Asia/Riyadh", "Saudi Arabia time"], ["Europe/Istanbul", "Turkey time"], ["Asia/Kuala_Lumpur", "Malaysia / Singapore time"], ["Asia/Jakarta", "Indonesia time (WIB)"], ["Africa/Lagos", "Nigeria time"], ["Africa/Johannesburg", "South Africa time"], ["Europe/London", "UK time (London)"], ["America/New_York", "New York time"], ["UTC", "UTC / GMT"]].filter(function (x) { return x[0] !== "America/New_York"; }))], ["dst", "Auto DST (summer / winter time)", "yes", [["yes", "Yes: sessions follow each market's summer / winter time"], ["no", "No: keep the times fixed in my zone"]]],
        ["as", "Asia killzone", "yes", YN], ["as0", "Asia start", "20:00", "time"], ["as1", "Asia end", "00:00", "time"],
        ["lo", "London killzone", "yes", YN], ["lo0", "London start", "02:00", "time"], ["lo1", "London end", "05:00", "time"],
        ["ny", "New York killzone", "yes", YN], ["ny0", "New York start", "07:00", "time"], ["ny1", "New York end", "10:00", "time"],
        ["lc", "London close", "yes", YN], ["lc0", "London close start", "10:00", "time"], ["lc1", "London close end", "12:00", "time"],
        ["box", "Fill box", "yes", YN], ["op", "Box opacity %", 10, [0, 80, 1]], ["lbl", "Names", "yes", YN], ["hl", "High / Low lines", "no", YN], ["mid", "50% (mid) line", "no", YN], ["keep", "Days to show", 10, [1, 60, 1]]],
      o: [["as", "Asia", "#7e57c2", 1, "z"], ["lo", "London", "#2962ff", 1, "z"], ["ny", "New York", "#089981", 1, "z"], ["lc", "London close", "#ff9800", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var mn = function (v, d) { var m = /^(\d{1,2}):(\d{2})/.exec(String(v || d)); return m ? (+m[1] % 24) * 60 + Math.min(59, +m[2]) : 0; }, op = { box: I.box !== "no", a: Math.max(0, Math.min(80, +I.op || 0)) / 100, lbl: I.lbl !== "no", hl: I.hl === "yes", mid: I.mid === "yes" }, z = [];
        [["as", "Asia KZ", "20:00", "00:00"], ["lo", "London KZ", "02:00", "05:00"], ["ny", "NY KZ", "07:00", "10:00"], ["lc", "London Close", "10:00", "12:00"]].forEach(function (K) {
          if (I[K[0]] === "no") return; var s0 = mn(I[K[0] + "0"], K[2]), s1 = mn(I[K[0] + "1"], K[3]); if (s0 === s1) return; var q = sessIn(I, "America/New_York", s0, s1, "ict_kz"); z = z.concat(sessZ(D, q[0], q[1], q[2], K[0], K[1], I.keep, op)); });
        return { _z: z }; } },
    ict_sess: { n: "Trading Sessions (Sydney / Tokyo / London / New York)", sh: "Sessions", nmOnly: 1, c: "ict", p: 0, ds: "Session boxes with each session's high and low. Every session can be switched on or off and its start / end time changed. Times are in each market's own local time (summer / winter changes automatic), or pick Pakistan time / UTC / New York time and type the times in that zone.",
      i: [["tz", "Times are in", "exch", [["exch", "Each market's own time"]].concat([["Asia/Karachi", "Pakistan time (PKT)"], ["local", "My computer / phone time"], ["Asia/Kolkata", "India time (IST)"], ["Asia/Dhaka", "Bangladesh time"], ["Asia/Dubai", "UAE time (Dubai)"], ["Asia/Riyadh", "Saudi Arabia time"], ["Europe/Istanbul", "Turkey time"], ["Asia/Kuala_Lumpur", "Malaysia / Singapore time"], ["Asia/Jakarta", "Indonesia time (WIB)"], ["Africa/Lagos", "Nigeria time"], ["Africa/Johannesburg", "South Africa time"], ["Europe/London", "UK time (London)"], ["America/New_York", "New York time"], ["UTC", "UTC / GMT"]])], ["dst", "Auto DST (summer / winter time)", "yes", [["yes", "Yes: sessions follow each market's summer / winter time"], ["no", "No: keep the times fixed in my zone"]]],
        ["sy", "Sydney", "no", YN], ["sy0", "Sydney start", "07:00", "time"], ["sy1", "Sydney end", "16:00", "time"],
        ["tk", "Tokyo", "yes", YN], ["tk0", "Tokyo start", "09:00", "time"], ["tk1", "Tokyo end", "18:00", "time"],
        ["ld", "London", "yes", YN], ["ld0", "London start", "08:00", "time"], ["ld1", "London end", "16:30", "time"],
        ["ny", "New York", "yes", YN], ["ny0", "New York start", "08:00", "time"], ["ny1", "New York end", "17:00", "time"],
        ["box", "Fill box", "yes", YN], ["op", "Box opacity %", 10, [0, 80, 1]], ["lbl", "Session names", "yes", YN], ["hl", "High / Low lines", "no", YN], ["mid", "50% (mid) line", "no", YN], ["keep", "Days to show", 10, [1, 60, 1]]],
      o: [["sy", "Sydney", "#00bcd4", 1, "z"], ["tk", "Tokyo", "#e91e63", 1, "z"], ["ld", "London", "#2962ff", 1, "z"], ["ny", "New York", "#ff9800", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var mn = function (v, d) { var m = /^(\d{1,2}):(\d{2})/.exec(String(v || d)); return m ? (+m[1] % 24) * 60 + Math.min(59, +m[2]) : 0; }, op = { box: I.box !== "no", a: Math.max(0, Math.min(80, +I.op || 0)) / 100, lbl: I.lbl !== "no", hl: I.hl === "yes", mid: I.mid === "yes" }, z = [];
        [["sy", "Australia/Sydney", "Sydney", "07:00", "16:00"], ["tk", "Asia/Tokyo", "Tokyo", "09:00", "18:00"], ["ld", "Europe/London", "London", "08:00", "16:30"], ["ny", "America/New_York", "New York", "08:00", "17:00"]].forEach(function (S) {
          if (I[S[0]] !== "yes") return; var s0 = mn(I[S[0] + "0"], S[3]), s1 = mn(I[S[0] + "1"], S[4]); if (s0 === s1) return; var q = sessIn(I, S[1], s0, s1, "ict_sess"); z = z.concat(sessZ(D, q[0], q[1], q[2], S[0], S[2], I.keep, op)); });
        return { _z: z }; } },
    ict_sb: { n: "ICT Silver Bullet windows", sh: "Silver Bullet", c: "ict", p: 0, ds: "One-hour windows 03:00–04:00, 10:00–11:00 and 14:00–15:00 New York time where ICT looks for an FVG entry.",
      i: [["keep", "Days to show", 5, [1, 60, 1]]], o: [["sb", "Window", "#ffb300", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var N = "America/New_York"; return { _z: sessZ(D, N, 180, 240, "sb", "SB London", I.keep).concat(sessZ(D, N, 600, 660, "sb", "SB AM", I.keep), sessZ(D, N, 840, 900, "sb", "SB PM", I.keep)) }; } },
    ict_mo: { n: "ICT Midnight Open & 08:30 Open", sh: "Midnight Open", c: "ict", p: 0, ds: "New York midnight open price: above it = premium for the day, below it = discount. Plus the 08:30 New York open.",
      i: [["keep", "Days to show", 5, [1, 60, 1]], ["o830", "Show 08:30 open", "yes", YN]],
      o: [["mo", "Midnight open", "#2962ff", 1.5, "z"], ["o8", "08:30 open", "#9c27b0", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var n = D.C.length, out = [], last = null, l8 = null;
        for (var i = 0; i < n; i++) { var lt = nyT(D.T[i]), day = Math.floor(lt / 86400), m = ((lt % 86400) + 86400) % 86400 / 60;
          if (m >= 0 && m < 1440 && day !== last && m < tf[1] / 60 + 0.01) { last = day; out.push({ k: "line", t1: D.T[i], t2: D.T[i] + 17 * 3600, p: D.O[i], c: "mo", txt: "Midnight Open", w: 1.5 }); }
          if (I.o830 === "yes" && m >= 510 && m < 510 + tf[1] / 60 && day !== l8) { l8 = day; out.push({ k: "line", t1: D.T[i], t2: D.T[i] + 8.5 * 3600, p: D.O[i], c: "o8", dash: [4, 3], txt: "08:30" }); } }
        return { _z: lastN(out, I.keep * 2) }; } },
    ict_cbdr: { n: "ICT CBDR + Standard Deviations", sh: "CBDR", c: "ict", p: 0, ds: "Central Bank Dealers Range 14:00–20:00 New York; its size projected 1, 2 and 3 times above and below for next day targets.",
      i: [["keep", "Days to show", 3, [1, 30, 1]], ["sd", "Projections", 3, [0, 5, 1]]],
      o: [["bx", "CBDR box", "#00bcd4", 1, "z"], ["sd", "Projection", "#787b86", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var b = sessZ(D, "America/New_York", 840, 1200, "bx", "CBDR", I.keep), z = [];
        b.forEach(function (x) { z.push(x); var r = x.p1 - x.p2; for (var k = 1; k <= I.sd; k++) { z.push({ k: "line", t1: x.t2, t2: x.t2 + 21 * 3600, p: x.p1 + r * k, c: "sd", dash: [3, 3], txt: "+" + k + " SD" }); z.push({ k: "line", t1: x.t2, t2: x.t2 + 21 * 3600, p: x.p2 - r * k, c: "sd", dash: [3, 3], txt: "−" + k + " SD" }); } });
        return { _z: z }; } },
    ict_gaps: { n: "ICT Opening Gaps (NWOG / NDOG)", sh: "NWOG/NDOG", c: "ict", p: 0, ds: "New Week Opening Gap (Friday close to Sunday open) and New Day Opening Gap: price reacts to these levels.",
      i: [["wk", "Weekly gaps to show", 3, [0, 20, 1]], ["dy", "Daily gaps to show", 3, [0, 20, 1]]],
      o: [["w", "NWOG", "#e91e63", 1, "z"], ["d", "NDOG", "#7e57c2", 1, "z"]],
      f: function (I, D) { var n = D.C.length, W = [], Dg = [];
        for (var i = 1; i < n; i++) { var gap = D.T[i] - D.T[i - 1]; if (gap <= tf[1] * 1.5 || D.O[i] === D.C[i - 1]) continue; var g = { i: i, top: Math.max(D.O[i], D.C[i - 1]), bot: Math.min(D.O[i], D.C[i - 1]) }; if (gap > 36 * 3600) W.push(g); else if (gap >= 1800) Dg.push(g); }
        var z = []; lastN(W, I.wk).forEach(function (g) { z.push(boxZ(D, g.i, null, g.top, g.bot, "w", "NWOG", { a: 0.18 })); }); lastN(Dg, I.dy).forEach(function (g) { z.push(boxZ(D, g.i, null, g.top, g.bot, "d", "NDOG", { a: 0.14 })); });
        return { _z: z }; } },
    ict_ote: { n: "ICT OTE Zone (62%–79%)", sh: "OTE", c: "ict", p: 0, ds: "Optimal Trade Entry: 62%–79% retracement of the last swing leg, with the 70.5% sweet spot.",
      i: [["len", "Swing length", 10, [2, 100, 1]]], o: [["z", "OTE zone", "#ff9800", 1, "z"], ["l", "Leg", "#787b86", 1, "z"]],
      f: function (I, D) { var m = msCore(D, I.len).sw; if (m.length < 2) return {}; var b = m[m.length - 1], a = null; for (var k = m.length - 2; k >= 0; k--) if (m[k].hi !== b.hi) { a = m[k]; break; } if (!a) return {};
        var r = b.p - a.p, lv = function (f) { return b.p - r * f; };
        return { _z: [{ k: "line", t1: D.T[a.i], t2: D.T[b.i], p: a.p, p2: b.p, c: "l", dash: [3, 3] }, boxZ(D, b.i, null, Math.max(lv(0.62), lv(0.79)), Math.min(lv(0.62), lv(0.79)), "z", "OTE 62–79%", { a: 0.16 }), { k: "line", t1: D.T[b.i], t2: null, p: lv(0.705), c: "z", dash: [2, 2], txt: "70.5%" }] }; } },
    ict_pwl: { n: "Previous Day / Week / Month High & Low", sh: "PDH/PWH/PMH", c: "ict", p: 0, ds: "Yesterday's, last week's and last month's high and low: the liquidity pools ICT traders target.",
      i: [["d", "Previous day", "yes", YN], ["w", "Previous week", "yes", YN], ["m", "Previous month", "yes", YN]],
      o: [["d", "Day", "#089981", 1, "z"], ["w", "Week", "#2962ff", 1.5, "z"], ["m", "Month", "#9c27b0", 2, "z"]],
      f: function (I, D) { var z = []; [["d", "D", "PD"], ["w", "W", "PW"], ["m", "M", "PM"]].forEach(function (x) { if (I[x[0]] !== "yes") return; var P = periods(D, x[1]); if (P.length < 2) return; var pv = P[P.length - 2], cu = P[P.length - 1];
          z.push({ k: "line", t1: D.T[cu.a], t2: null, p: pv.h, c: x[0], txt: x[2] + "H", w: 1.4 }); z.push({ k: "line", t1: D.T[cu.a], t2: null, p: pv.l, c: x[0], txt: x[2] + "L", w: 1.4 }); });
        return { _z: z }; } },

    /* ---------- VSA ---------- */
    vsa_sig: { n: "VSA Signals (Climax, Upthrust, No Demand, No Supply, Test)", sh: "VSA", c: "vsa", p: 0, ds: "Volume Spread Analysis on every bar: SC/SV/NS/T = strength (green), BC/UT/ND = weakness (red).",
      i: [["len", "Average length", 20, [5, 200, 1]], ["show", "Show", "all", [["all", "All signals"], ["str", "Strength only"], ["wk", "Weakness only"]]]],
      o: [["st", "Strength", "#089981", 1, "z"], ["wk", "Weakness", "#f23645", 1, "z"]],
      f: function (I, D) { var n = D.C.length, av = A_sma(D.V, I.len), sp = D.H.map(function (h, i) { return h - D.L[i]; }), as = A_sma(sp, I.len), ma = A_sma(D.C, I.len), hh = A_hi(D.H, I.len), ll = A_lo(D.L, I.len), z = [];
        for (var i = 2; i < n; i++) { if (!av[i] || !as[i] || !D.V[i]) continue; var rv = D.V[i] / av[i], rs = sp[i] / as[i], cp = sp[i] ? (D.C[i] - D.L[i]) / sp[i] : 0.5, upB = D.C[i] > D.C[i - 1], dnB = D.C[i] < D.C[i - 1], lowV = D.V[i] < D.V[i - 1] && D.V[i] < D.V[i - 2], t = null, s = 0;
          if (rv > 2 && rs > 1.2 && D.L[i] <= ll[i] && cp >= 0.4) { t = "SC"; s = 1; }
          else if (rv > 2 && rs > 1.2 && D.H[i] >= hh[i] && cp <= 0.6) { t = "BC"; s = -1; }
          else if (D.H[i] > D.H[i - 1] && D.H[i] >= hh[i] && cp <= 0.25 && rv > 1.2) { t = "UT"; s = -1; }
          else if (dnB && rv > 1.5 && cp >= 0.5 && ma[i] && D.C[i] < ma[i]) { t = "SV"; s = 1; }
          else if (D.L[i] < D.L[i - 1] && cp >= 0.6 && lowV && rs < 0.8) { t = "T"; s = 1; }
          else if (upB && rs < 0.7 && lowV && ma[i] && D.C[i] > ma[i]) { t = "ND"; s = -1; }
          else if (dnB && rs < 0.7 && lowV && ma[i] && D.C[i] < ma[i]) { t = "NS"; s = 1; }
          if (!t || (I.show === "str" && s < 0) || (I.show === "wk" && s > 0)) continue;
          z.push({ k: "mark", t: D.T[i], p: s > 0 ? D.L[i] : D.H[i], up: s > 0, txt: t, c: s > 0 ? "st" : "wk" }); }
        return { _z: lastN(z, 400) }; } },
    vsa_vol: { n: "VSA Volume (relative volume colours)", sh: "VSA Vol", c: "vsa", p: 1, ds: "Volume bars coloured by size vs average: purple = ultra high, strong colour = high, pale = average, grey = low.",
      i: [["len", "Average length", 20, [5, 200, 1]]], o: [["v", "Volume", "#26a69a", 1, "h"], ["m", "Average", "#2962ff", 1]],
      f: function (I, D) { return { v: D.V.slice(), m: A_sma(D.V, I.len) }; },
      hc: function (v, i, s) { var r = stRes[s.u], m = r && r.m && r.m[i], up = D_last && D_last.C[i] >= D_last.O[i]; if (!m) return hexA("#787b86", 0.5); var x = v / m;
        return x > 2 ? "#9c27b0" : x > 1.4 ? (up ? "#089981" : "#f23645") : x < 0.7 ? hexA("#787b86", 0.55) : (up ? hexA("#089981", 0.5) : hexA("#f23645", 0.5)); } },
    rvol: { n: "Relative Volume (RVOL)", sh: "RVOL", c: "vsa", p: 1, ds: "Volume divided by its average: above 1.5 = unusual activity, above 2 = climax volume.",
      i: [["len", "Average length", 20, [2, 500, 1]]], o: [["r", "RVOL", "#ff9800", 1.5]], lv: [["Normal", 1, "#787b86"], ["High", 1.5, "#787b86"], ["Climax", 2, "#787b86"]],
      f: function (I, D) { var a = A_sma(D.V, I.len); return { r: D.V.map(function (v, i) { return a[i] ? v / a[i] : null; }) }; } },
    wwv: { n: "Weis Wave Volume", sh: "Weis Wave", c: "vsa", p: 1, ds: "Adds up volume for each up and down wave (Wyckoff). Big waves show effort; small waves against the trend show no interest.",
      i: [["k", "Wave reversal (× ATR)", 0.6, [0.05, 10, 0.05]]], o: [["w", "Wave volume", "#26a69a", 1, "h"]],
      f: function (I, D) { var a = ATR14(D), n = D.C.length, o = [], dir = 1, ext = D.C[0], sum = 0;
        for (var i = 0; i < n; i++) { var r = (a[i] || 0) * I.k;
          if (dir > 0) { if (D.C[i] > ext) ext = D.C[i]; else if (ext - D.C[i] >= r && r > 0) { dir = -1; ext = D.C[i]; sum = 0; } }
          else { if (D.C[i] < ext) ext = D.C[i]; else if (D.C[i] - ext >= r && r > 0) { dir = 1; ext = D.C[i]; sum = 0; } }
          sum += D.V[i] || 0; o.push(dir * sum); }
        return { w: o }; },
      hc: function (v) { return v >= 0 ? hexA("#089981", 0.75) : hexA("#f23645", 0.75); } },
    evr: { n: "Effort vs Result (Absorption)", sh: "Effort/Result", c: "vsa", p: 1, ds: "Relative volume divided by relative spread. High value = big effort, small result: absorption by big players.",
      i: [["len", "Average length", 20, [5, 200, 1]]], o: [["e", "Effort / Result", "#e91e63", 1.5]], lv: [["Balanced", 1, "#787b86"], ["Absorption", 2, "#787b86"]],
      f: function (I, D) { var av = A_sma(D.V, I.len), sp = D.H.map(function (h, i) { return h - D.L[i]; }), as = A_sma(sp, I.len);
        return { e: D.V.map(function (v, i) { if (!av[i] || !as[i] || !sp[i]) return null; return Math.min(10, (v / av[i]) / (sp[i] / as[i])); }) }; } },

    /* ---------- Supply & Demand / key levels ---------- */
    snd_z: { n: "Supply & Demand Zones (RBR / DBR / RBD / DBD)", sh: "S&D Zones", c: "snd", p: 0, ds: "Base candles between two strong legs. Fresh zones (never touched) are the strongest; a close beyond the zone breaks it.",
      i: [["mb", "Max base candles", 3, [1, 6, 1]], ["leg", "Leg strength (× ATR)", 1.2, [0.3, 5, 0.1]], ["keep", "Zones per side", 4, [1, 30, 1]], ["fr", "Only fresh zones", "no", YN]],
      o: [["dm", "Demand", "#089981", 1, "z"], ["sp", "Supply", "#f23645", 1, "z"]],
      f: function (I, D) { var a = ATR14(D), n = D.C.length, Z = [];
        var body = function (i) { return Math.abs(D.C[i] - D.O[i]); }, rng = function (i) { return D.H[i] - D.L[i]; };
        var base = function (i) { return rng(i) > 0 && body(i) <= 0.5 * rng(i); }, leg = function (i) { return a[i] && rng(i) >= I.leg * a[i] && body(i) >= 0.6 * rng(i); };
        for (var i = 3; i < n; i++) { if (!leg(i)) continue; var c = 0; while (c < I.mb && i - 1 - c > 0 && base(i - 1 - c)) c++; if (!c) continue; var li = i - 1 - c; if (!leg(li)) continue;
          var outUp = D.C[i] > D.O[i], inUp = D.C[li] > D.O[li], b0 = li + 1, b1 = i - 1, top, bot;
          if (outUp) { top = -Infinity; bot = D.L[i]; for (var k = b0; k <= b1; k++) { top = Math.max(top, D.O[k], D.C[k]); bot = Math.min(bot, D.L[k]); } }
          else { bot = Infinity; top = D.H[i]; for (k = b0; k <= b1; k++) { bot = Math.min(bot, D.O[k], D.C[k]); top = Math.max(top, D.H[k]); } }
          if (!(top > bot)) continue;
          var zz = { dm: outUp, a: b0, top: top, bot: bot, t: (inUp ? "R" : "D") + "B" + (outUp ? "R" : "D"), touch: 0, end: null, inZ: false };
          for (var q = i + 1; q < n; q++) { if (outUp ? D.C[q] < bot : D.C[q] > top) { zz.end = q; break; } var inn = outUp ? D.L[q] <= top : D.H[q] >= bot; if (inn && !zz.inZ) zz.touch++; zz.inZ = inn; }
          Z.push(zz); }
        var z = [], pick = function (d) { return lastN(Z.filter(function (x) { return x.dm === d && x.end === null && (I.fr !== "yes" || !x.touch); }), I.keep); };
        pick(true).concat(pick(false)).forEach(function (x) { z.push(boxZ(D, x.a, null, x.top, x.bot, x.dm ? "dm" : "sp", x.t + " · " + (x.touch ? "tested ×" + x.touch : "fresh"), { a: x.touch ? 0.12 : 0.22 })); });
        return { _z: z }; } },
    snd_sr: { n: "Support & Resistance (auto levels)", sh: "Auto S/R", c: "snd", p: 0, ds: "Swing highs and lows grouped into levels; the more touches, the thicker the line.",
      i: [["len", "Swing length", 8, [2, 50, 1]], ["tol", "Group within (× ATR)", 0.5, [0.05, 3, 0.05]], ["keep", "Levels to show", 8, [2, 30, 1]]],
      o: [["r", "Resistance", "#f23645", 1, "z"], ["s", "Support", "#089981", 1, "z"]],
      f: function (I, D) { var a = ATR14(D), n = D.C.length, P = [], tol = (a[n - 1] || 0) * I.tol, last = D.C[n - 1];
        for (var i = I.len; i < n - I.len; i++) { if (pivH(D.H, I.len, i)) P.push({ p: D.H[i], i: i }); if (pivL(D.L, I.len, i)) P.push({ p: D.L[i], i: i }); }
        var G = []; P.forEach(function (x) { var g = G.filter(function (y) { return Math.abs(y.p - x.p) <= tol; })[0]; if (g) { g.p = (g.p * g.n + x.p) / (g.n + 1); g.n++; g.i = Math.min(g.i, x.i); } else G.push({ p: x.p, n: 1, i: x.i }); });
        G.sort(function (x, y) { return Math.abs(x.p - last) - Math.abs(y.p - last); });
        return { _z: G.slice(0, I.keep).map(function (g) { return { k: "line", t1: D.T[g.i], t2: null, p: g.p, c: g.p >= last ? "r" : "s", w: Math.min(4, 0.8 + g.n * 0.5), txt: (g.p >= last ? "R" : "S") + " ×" + g.n }; }) }; } },
    piv: { n: "Pivot Points (Traditional / Fibonacci / Camarilla)", sh: "Pivots", c: "snd", p: 0, ds: "Floor-trader pivot P with support S1–S3 and resistance R1–R3 from the previous day, week or month.",
      i: [["t", "Type", "trad", [["trad", "Traditional"], ["fib", "Fibonacci"], ["cam", "Camarilla"]]], ["per", "Period", "D", PERS], ["keep", "Periods to show", 3, [1, 20, 1]]],
      o: [["p", "P", "#ff9800", 1.5, "z"], ["r", "Resistance", "#f23645", 1, "z"], ["s", "Support", "#089981", 1, "z"]],
      f: function (I, D) { var P = periods(D, I.per), z = [];
        for (var k = Math.max(1, P.length - I.keep); k < P.length; k++) { var pv = P[k - 1], cu = P[k], H = pv.h, L = pv.l, C = pv.c, p = (H + L + C) / 3, r = H - L, t1 = D.T[cu.a], t2 = k === P.length - 1 ? null : tEnd(D, cu.b), lv;
          if (I.t === "fib") lv = [["R3", p + r], ["R2", p + 0.618 * r], ["R1", p + 0.382 * r], ["S1", p - 0.382 * r], ["S2", p - 0.618 * r], ["S3", p - r]];
          else if (I.t === "cam") lv = [["R4", C + r * 1.1 / 2], ["R3", C + r * 1.1 / 4], ["R2", C + r * 1.1 / 6], ["R1", C + r * 1.1 / 12], ["S1", C - r * 1.1 / 12], ["S2", C - r * 1.1 / 6], ["S3", C - r * 1.1 / 4], ["S4", C - r * 1.1 / 2]];
          else lv = [["R3", H + 2 * (p - L)], ["R2", p + r], ["R1", 2 * p - L], ["S1", 2 * p - H], ["S2", p - r], ["S3", L - 2 * (H - p)]];
          z.push({ k: "line", t1: t1, t2: t2, p: p, c: "p", txt: "P", w: 1.5 }); lv.forEach(function (x) { z.push({ k: "line", t1: t1, t2: t2, p: x[1], c: x[0][0] === "R" ? "r" : "s", txt: x[0] }); }); }
        return { _z: z }; } },
    afib: { n: "Auto Fibonacci Retracement", sh: "Auto Fib", c: "snd", p: 0, ds: "Fibonacci levels drawn automatically on the last swing leg: 23.6, 38.2, 50, 61.8, 78.6% and the 1.618 extension.",
      i: [["len", "Swing length", 10, [2, 100, 1]], ["ext", "Show 1.272 / 1.618 extension", "yes", YN]], o: [["f", "Levels", "#ff9800", 1, "z"], ["g", "Golden zone", "#ffb300", 1, "z"]],
      f: function (I, D) { var m = msCore(D, I.len).sw; if (m.length < 2) return {}; var b = m[m.length - 1], a = null; for (var k = m.length - 2; k >= 0; k--) if (m[k].hi !== b.hi) { a = m[k]; break; } if (!a) return {};
        var r = b.p - a.p, F = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1].concat(I.ext === "yes" ? [1.272, 1.618] : []), z = [];
        F.forEach(function (f) { var p = b.p - r * f; z.push({ k: "line", t1: D.T[a.i], t2: null, p: p, c: "f", txt: (f * 100).toFixed(1) + "%", dash: f === 0 || f === 1 ? [] : [3, 3] }); });
        z.push(boxZ(D, a.i, null, Math.max(b.p - r * 0.5, b.p - r * 0.618), Math.min(b.p - r * 0.5, b.p - r * 0.618), "g", "Golden zone", { a: 0.1 }));
        return { _z: z }; } },
    rnd: { n: "Round Numbers (psychological levels)", sh: "Round #", c: "snd", p: 0, ds: "Big round prices (like 3700, 3750) where many orders sit. Step is automatic or your own.",
      i: [["st", "Step (0 = auto)", 0, [0, 100000, 0.0001]], ["cnt", "Levels each side", 6, [1, 30, 1]]], o: [["l", "Level", "#787b86", 1, "z"]],
      f: function (I, D) { var n = D.C.length; if (!n) return {}; var a = Math.max(0, n - 300), hi = -Infinity, lo = Infinity; for (var i = a; i < n; i++) { hi = Math.max(hi, D.H[i]); lo = Math.min(lo, D.L[i]); }
        var st = I.st > 0 ? I.st : niceStep((hi - lo) / 6 || D.C[n - 1] * 0.001), c = Math.round(D.C[n - 1] / st) * st, z = [], dp = Math.max(0, -Math.floor(Math.log10(st)));
        for (var k = -I.cnt; k <= I.cnt; k++) { var p = c + k * st; z.push({ k: "line", t1: D.T[a], t2: null, p: p, c: "l", dash: [6, 4], txt: p.toFixed(dp) }); }
        return { _z: z }; } },
    dwo: { n: "Daily / Weekly / Monthly Open", sh: "D/W/M Open", c: "snd", p: 0, ds: "Opening price of the current day, week and month: price above it = buyers in control for that period.",
      i: [["d", "Daily open", "yes", YN], ["w", "Weekly open", "yes", YN], ["m", "Monthly open", "yes", YN]], o: [["d", "Day", "#00bcd4", 1, "z"], ["w", "Week", "#2962ff", 1.5, "z"], ["m", "Month", "#9c27b0", 2, "z"]],
      f: function (I, D) { var z = []; [["d", "D", "DO"], ["w", "W", "WO"], ["m", "M", "MO"]].forEach(function (x) { if (I[x[0]] !== "yes") return; var P = periods(D, x[1]); if (!P.length) return; var cu = P[P.length - 1]; z.push({ k: "line", t1: D.T[cu.a], t2: null, p: cu.o, c: x[0], txt: x[2], dash: [5, 3] }); });
        return { _z: z }; } },
    adr: { n: "Average Daily Range (ADR) levels", sh: "ADR", c: "snd", p: 0, ds: "Average size of the last days projected from today's open: shows how far price can usually travel today.",
      i: [["len", "Days", 14, [2, 100, 1]]], o: [["h", "ADR high", "#f23645", 1, "z"], ["l", "ADR low", "#089981", 1, "z"]],
      f: function (I, D) { var P = periods(D, "D"); if (P.length < 3) return {}; var cu = P[P.length - 1], prev = P.slice(Math.max(0, P.length - 1 - I.len), P.length - 1), avg = prev.reduce(function (s, x) { return s + x.h - x.l; }, 0) / prev.length;
        return { _z: [{ k: "line", t1: D.T[cu.a], t2: null, p: cu.l + avg, c: "h", txt: "ADR High", dash: [4, 3] }, { k: "line", t1: D.T[cu.a], t2: null, p: cu.h - avg, c: "l", txt: "ADR Low", dash: [4, 3] }] }; } }
  });
  /* Top indicators: the most used tools of professional traders, in the order a student should learn them */
  var TOPL = [["crt", "CRT – Candle Range Theory: every sweep-and-close-back setup, plus 1H/4H/Daily CRT on lower charts (MTF)."], ["vfi", "Volume Flow Indicator (LazyBear): is money flowing in or out?"], ["vp_vr", "Volume profile of the candles you see (POC, value area)."], ["vp_ses", "Volume profile for every day: daily POC and value area."], ["vp_fix", "Volume profile of the last N candles."], ["tpo", "Market Profile (TPO): letters per 30 minutes, POC, value area."], ["ema", "Trend direction: price above EMA 50/200 = look for buys."], ["ribbon", "4 moving averages at once (20/50/100/200)."], ["rsi", "Momentum and overbought / oversold, divergences."], ["macd", "Trend + momentum shift with the histogram."],
    ["bb", "Volatility squeeze and mean reversion."], ["vwap", "Intraday fair price used by institutions."], ["st", "Simple trend-following stop and direction."], ["atr", "Stop loss and position size by volatility."],
    ["smc_tm", "Learn SMC on your chart: click any label."], ["smc_ms", "Read structure: BOS and CHoCH."], ["smc_ob", "Institutional entry zones."], ["smc_fvg", "Imbalances price likes to fill."], ["snd_z", "Fresh supply and demand zones."], ["ict_kz", "The best hours to trade Gold and forex."],
    ["piv", "Daily support and resistance levels."], ["ict_pwl", "Previous day / week high and low: liquidity."], ["srsi", "Fast entries in a trend."], ["adx", "Is there a trend at all? Above 25 = trending."], ["ichi", "Complete trend system in one indicator."], ["vsa_sig", "Smart money footprints in volume."], ["afib", "Pullback levels on the last swing."]];
  /* ===== Library 2: popular TradingView / Pine indicators (own implementation of the published formulas) ===== */
  function NA(n) { return new Array(n).fill(null); }
  function A_chg(a, k) { k = k || 1; return a.map(function (v, i) { return i >= k && v !== null && a[i - k] !== null ? v - a[i - k] : null; }); }
  function A_abs(a) { return a.map(function (v) { return v === null ? null : Math.abs(v); }); }
  function A_nz(a, d) { return a.map(function (v) { return v === null || isNaN(v) ? (d || 0) : v; }); }
  function A_roll(a, n, fn) { return a.map(function (v, i) { if (i < n - 1) return null; var w = a.slice(i - n + 1, i + 1); if (w.some(function (x) { return x === null; })) return null; return fn(w); }); }
  function A_swma(a) { return a.map(function (v, i) { return i < 3 || [a[i], a[i - 1], a[i - 2], a[i - 3]].some(function (x) { return x === null; }) ? null : (a[i - 3] + 2 * a[i - 2] + 2 * a[i - 1] + a[i]) / 6; }); }
  function A_corr(a, b, n) { return a.map(function (v, i) { if (i < n - 1) return null; var sa = 0, sb = 0, sab = 0, sa2 = 0, sb2 = 0; for (var j = i - n + 1; j <= i; j++) { var x = a[j], y = b[j]; if (x === null || y === null) return null; sa += x; sb += y; sab += x * y; sa2 += x * x; sb2 += y * y; } var d = Math.sqrt((n * sa2 - sa * sa) * (n * sb2 - sb * sb)); return d ? (n * sab - sa * sb) / d : 0; }); }
  function A_slope(a, n) { return a.map(function (v, i) { if (i < n - 1) return null; var sx = 0, sy = 0, sxy = 0, sxx = 0; for (var j = 0; j < n; j++) { var y = a[i - n + 1 + j]; if (y === null) return null; sx += j; sy += y; sxy += j * y; sxx += j * j; } return (n * sxy - sx * sy) / (n * sxx - sx * sx); }); }
  function A_prank(a, n) { return a.map(function (v, i) { if (i < n || v === null) return null; var c = 0; for (var j = i - n; j < i; j++) if (a[j] !== null && a[j] <= v) c++; return 100 * c / n; }); }
  function A_ss(a, p) { /* Ehlers 2-pole Super Smoother */ var a1 = Math.exp(-1.414 * Math.PI / p), b1 = 2 * a1 * Math.cos(1.414 * Math.PI / p), c2 = b1, c3 = -a1 * a1, c1 = 1 - c2 - c3, o = [];
    for (var i = 0; i < a.length; i++) { if (i < 2 || a[i] === null || a[i - 1] === null) { o.push(a[i]); continue; } o.push(c1 * (a[i] + a[i - 1]) / 2 + c2 * (o[i - 1] === null ? a[i] : o[i - 1]) + c3 * (o[i - 2] === null ? a[i] : o[i - 2])); } return o; }
  function A_hp2(a, p) { var w = 0.707 * 2 * Math.PI / p, al = (Math.cos(w) + Math.sin(w) - 1) / Math.cos(w), o = [];
    for (var i = 0; i < a.length; i++) { if (i < 2) { o.push(0); continue; } o.push((1 - al / 2) * (1 - al / 2) * (a[i] - 2 * a[i - 1] + a[i - 2]) + 2 * (1 - al) * o[i - 1] - (1 - al) * (1 - al) * o[i - 2]); } return o; }
  function A_vidya(a, n, cmoLen) { var al = 2 / (n + 1), o = [], up = [], dn = []; for (var i = 0; i < a.length; i++) { var d = i ? a[i] - a[i - 1] : 0; up.push(Math.max(d, 0)); dn.push(Math.max(-d, 0)); }
    var U = A_sum(up, cmoLen), Dn = A_sum(dn, cmoLen), v = null; for (i = 0; i < a.length; i++) { var k = U[i] === null || U[i] + Dn[i] === 0 ? 0 : Math.abs((U[i] - Dn[i]) / (U[i] + Dn[i])); v = v === null ? a[i] : al * k * a[i] + (1 - al * k) * v; o.push(v); } return o; }
  function trail(src, lossArr) { /* ATR trailing stop (UT Bot style) */ var n = src.length, st = NA(n); for (var i = 0; i < n; i++) { var L = lossArr[i]; if (L === null) continue; var p = i ? st[i - 1] : null, s = src[i];
      if (p === null) st[i] = s - L; else if (s > p && src[i - 1] > p) st[i] = Math.max(p, s - L); else if (s < p && src[i - 1] < p) st[i] = Math.min(p, s + L); else st[i] = s > p ? s - L : s + L; } return st; }
  function stopTrend(base, up0, dn0) { /* PMAX / OTT style long-short stop on a base line */ var n = base.length, L = NA(n), S = NA(n), dir = 1, out = NA(n), dirs = NA(n);
    for (var i = 0; i < n; i++) { if (base[i] === null || up0[i] === null) continue; var lp = i && L[i - 1] !== null ? L[i - 1] : up0[i], sp = i && S[i - 1] !== null ? S[i - 1] : dn0[i];
      L[i] = base[i] > lp ? Math.max(up0[i], lp) : up0[i]; S[i] = base[i] < sp ? Math.min(dn0[i], sp) : dn0[i];
      dir = dir === -1 && base[i] > sp ? 1 : dir === 1 && base[i] < lp ? -1 : dir; out[i] = dir === 1 ? L[i] : S[i]; dirs[i] = dir; } return { v: out, d: dirs }; }
  function flips(D, dirs, z, cu, cd) { for (var i = 1; i < dirs.length; i++) if (dirs[i] !== null && dirs[i - 1] !== null && dirs[i] !== dirs[i - 1]) z.push({ k: "mark", t: D.T[i], p: dirs[i] > 0 ? D.L[i] : D.H[i], up: dirs[i] > 0, txt: dirs[i] > 0 ? "Buy" : "Sell", c: dirs[i] > 0 ? cu : cd }); return z; }
  function sideLines(v, dirs) { return { u: v.map(function (x, i) { return dirs[i] === 1 ? x : null; }), d: v.map(function (x, i) { return dirs[i] === -1 ? x : null; }) }; }
  /* candlestick pattern core */
  function cdl(D) { var n = D.C.length, ab = A_sma(D.C.map(function (c, i) { return Math.abs(c - D.O[i]); }), 14), ma = A_sma(D.C, 10), R = [];
    var bd = function (i) { return Math.abs(D.C[i] - D.O[i]); }, rg = function (i) { return D.H[i] - D.L[i]; }, up = function (i) { return D.C[i] > D.O[i]; }, dn = function (i) { return D.C[i] < D.O[i]; };
    var uw = function (i) { return D.H[i] - Math.max(D.O[i], D.C[i]); }, lw = function (i) { return Math.min(D.O[i], D.C[i]) - D.L[i]; }, dT = function (i) { return ma[i] !== null && D.C[i - 1] < ma[i]; }, uT = function (i) { return ma[i] !== null && D.C[i - 1] > ma[i]; };
    for (var i = 3; i < n; i++) { var r = rg(i); if (!r || ab[i] === null) continue; var b = bd(i), big = function (k) { return bd(k) > ab[i]; };
      if (dn(i - 1) && up(i) && D.C[i] >= D.O[i - 1] && D.O[i] <= D.C[i - 1] && b > bd(i - 1)) R.push([i, "engulf", 1, "Bull Engulfing"]);
      if (up(i - 1) && dn(i) && D.O[i] >= D.C[i - 1] && D.C[i] <= D.O[i - 1] && b > bd(i - 1)) R.push([i, "engulf", -1, "Bear Engulfing"]);
      var hamShape = lw(i) >= 2 * b && uw(i) <= Math.max(b * 0.5, r * 0.1) && b > r * 0.05, starShape = uw(i) >= 2 * b && lw(i) <= Math.max(b * 0.5, r * 0.1) && b > r * 0.05;
      if (hamShape && dT(i)) R.push([i, "hammer", 1, "Hammer"]); if (hamShape && uT(i)) R.push([i, "hang", -1, "Hanging Man"]);
      if (starShape && uT(i)) R.push([i, "shoot", -1, "Shooting Star"]); if (starShape && dT(i)) R.push([i, "invh", 1, "Inv. Hammer"]);
      if (b <= r * 0.1) { if (lw(i) >= r * 0.6) R.push([i, "doji", 1, "Dragonfly Doji"]); else if (uw(i) >= r * 0.6) R.push([i, "doji", -1, "Gravestone Doji"]); else R.push([i, "doji", 0, "Doji"]); }
      if (dn(i - 2) && big(i - 2) && bd(i - 1) < bd(i - 2) * 0.35 && up(i) && D.C[i] > (D.O[i - 2] + D.C[i - 2]) / 2) R.push([i, "star", 1, "Morning Star"]);
      if (up(i - 2) && big(i - 2) && bd(i - 1) < bd(i - 2) * 0.35 && dn(i) && D.C[i] < (D.O[i - 2] + D.C[i - 2]) / 2) R.push([i, "star", -1, "Evening Star"]);
      if (up(i) && up(i - 1) && up(i - 2) && D.C[i] > D.C[i - 1] && D.C[i - 1] > D.C[i - 2] && big(i) && big(i - 1) && big(i - 2) && uw(i) < b * 0.3) R.push([i, "3s", 1, "3 White Soldiers"]);
      if (dn(i) && dn(i - 1) && dn(i - 2) && D.C[i] < D.C[i - 1] && D.C[i - 1] < D.C[i - 2] && big(i) && big(i - 1) && big(i - 2) && lw(i) < b * 0.3) R.push([i, "3s", -1, "3 Black Crows"]);
      if (dn(i - 1) && big(i - 1) && up(i) && D.O[i] > D.C[i - 1] && D.C[i] < D.O[i - 1] && b < bd(i - 1) * 0.6) R.push([i, "harami", 1, "Bull Harami"]);
      if (up(i - 1) && big(i - 1) && dn(i) && D.O[i] < D.C[i - 1] && D.C[i] > D.O[i - 1] && b < bd(i - 1) * 0.6) R.push([i, "harami", -1, "Bear Harami"]);
      if (Math.abs(D.H[i] - D.H[i - 1]) <= r * 0.05 && up(i - 1) && dn(i) && uT(i)) R.push([i, "tweez", -1, "Tweezer Top"]);
      if (Math.abs(D.L[i] - D.L[i - 1]) <= r * 0.05 && dn(i - 1) && up(i) && dT(i)) R.push([i, "tweez", 1, "Tweezer Bottom"]);
      if (b >= r * 0.92 && big(i)) R.push([i, "maru", up(i) ? 1 : -1, up(i) ? "Bull Marubozu" : "Bear Marubozu"]);
      if (lw(i) >= r * 0.66 && b <= r * 0.3) R.push([i, "pin", 1, "Bull Pin Bar"]); if (uw(i) >= r * 0.66 && b <= r * 0.3) R.push([i, "pin", -1, "Bear Pin Bar"]);
      if (D.H[i] < D.H[i - 1] && D.L[i] > D.L[i - 1]) R.push([i, "inside", 0, "Inside Bar"]);
      if (D.H[i] > D.H[i - 1] && D.L[i] < D.L[i - 1]) R.push([i, "outside", up(i) ? 1 : -1, "Outside Bar"]);
      if (dn(i - 1) && big(i - 1) && up(i) && D.O[i] < D.L[i - 1] + (D.C[i - 1] - D.L[i - 1]) && D.C[i] > (D.O[i - 1] + D.C[i - 1]) / 2 && D.C[i] < D.O[i - 1]) R.push([i, "pierce", 1, "Piercing Line"]);
      if (up(i - 1) && big(i - 1) && dn(i) && D.O[i] > D.C[i - 1] && D.C[i] < (D.O[i - 1] + D.C[i - 1]) / 2 && D.C[i] > D.O[i - 1]) R.push([i, "pierce", -1, "Dark Cloud Cover"]); }
    return R; }
  function cdlDef(key, name, ds) { return { n: "Candle: " + name, sh: name, c: "candle", p: 0, ds: ds, i: [["keep", "Show last", 60, [5, 500, 1]]], o: [["bu", "Bullish", "#089981", 1, "z"], ["be", "Bearish", "#f23645", 1, "z"], ["ne", "Neutral", "#787b86", 1, "z"]],
      f: function (I, D) { return { _z: lastN(cdl(D).filter(function (x) { return key === "all" || x[1] === key; }), I.keep).map(function (x) { return { k: "mark", t: D.T[x[0]], p: x[2] >= 0 ? D.L[x[0]] : D.H[x[0]], up: x[2] >= 0, txt: x[3], c: x[2] > 0 ? "bu" : x[2] < 0 ? "be" : "ne" }; }) }; } }; }
  /* divergences between price pivots and an oscillator */
  function divCore(D, osc, len, back) { var n = D.C.length, z = [], lo = [], hi = [];
    for (var i = len; i < n - len; i++) { if (osc[i] === null) continue;
      if (pivL(D.L, len, i)) { var p = lo[lo.length - 1]; if (p && i - p < back) { if (D.L[i] < D.L[p] && osc[i] > osc[p]) z.push([p, i, false, 1, "Bull Div"]); else if (D.L[i] > D.L[p] && osc[i] < osc[p]) z.push([p, i, false, 2, "H Bull Div"]); } lo.push(i); }
      if (pivH(D.H, len, i)) { var q = hi[hi.length - 1]; if (q && i - q < back) { if (D.H[i] > D.H[q] && osc[i] < osc[q]) z.push([q, i, true, -1, "Bear Div"]); else if (D.H[i] < D.H[q] && osc[i] > osc[q]) z.push([q, i, true, -2, "H Bear Div"]); } hi.push(i); } }
    return z; }
  function htfBucket(t, per) { if (per === "D") return fxDay(t); if (per === "W") return fxWeek(t); return Math.floor(t / (per * 60)); }
  var MAT2 = MAT.concat([["HMA", "HMA"]]);
  function MA2(t, a, n) { if (t === "HMA") { var h = Math.max(1, Math.round(n / 2)); return A_wma(A_op(A_wma(a, h), A_wma(a, n), function (x, y) { return 2 * x - y; }), Math.max(1, Math.round(Math.sqrt(n)))); } return MA(t, a, n); }
  var LV = function (a) { return a.map(function (x) { return [x[0], x[1], "#787b86"]; }); };
  var o1 = function (k, l, c, w) { return [[k, l, c || "#2962ff", w || 1.5]]; };
  var lenI = function (d, mn, mx) { return [["len", "Length", d, [mn || 1, mx || 1000, 1]]]; };
  var lenS = function (d) { return [["len", "Length", d, [1, 1000, 1]], ["src", "Source", "close", SRC]]; };

  Object.assign(SDEF, {
    /* ---------- moving averages ---------- */
    alma: { n: "Arnaud Legoux Moving Average (ALMA)", sh: "ALMA", c: "ma", p: 0, ds: "Smooth and fast moving average with very little lag.", i: lenS(9).concat([["off", "Offset", 0.85, [0, 1, 0.01]], ["sig", "Sigma", 6, [0.1, 50, 0.1]]]), o: o1("ma", "ALMA", "#2962ff"),
      f: function (I, D) { var s = D.S(I.src), n = I.len, m = I.off * (n - 1), sg = n / I.sig, w = []; for (var j = 0; j < n; j++) w.push(Math.exp(-(j - m) * (j - m) / (2 * sg * sg))); var ws = w.reduce(function (a, b) { return a + b; }, 0);
        return { ma: s.map(function (v, i) { if (i < n - 1) return null; var t = 0; for (var j = 0; j < n; j++) { var x = s[i - n + 1 + j]; if (x === null) return null; t += x * w[j]; } return t / ws; }) }; } },
    kama: { n: "Kaufman Adaptive Moving Average (KAMA)", sh: "KAMA", c: "ma", p: 0, ds: "Fast in trends, slow in ranges: follows price only when it moves efficiently.", i: lenS(10).concat([["f", "Fast", 2, [1, 100, 1]], ["sl", "Slow", 30, [2, 300, 1]]]), o: o1("ma", "KAMA", "#e91e63"),
      f: function (I, D) { var s = D.S(I.src), n = I.len, fs = 2 / (I.f + 1), ss = 2 / (I.sl + 1), o = NA(s.length), k = null; for (var i = n; i < s.length; i++) { var ch = Math.abs(s[i] - s[i - n]), vol = 0; for (var j = i - n + 1; j <= i; j++) vol += Math.abs(s[j] - s[j - 1]); var er = vol ? ch / vol : 0, sc = Math.pow(er * (fs - ss) + ss, 2); k = k === null ? s[i] : k + sc * (s[i] - k); o[i] = k; } return { ma: o }; } },
    zlema: { n: "Zero Lag EMA (ZLEMA)", sh: "ZLEMA", c: "ma", p: 0, ds: "EMA with the lag removed by adding back the recent change.", i: lenS(21), o: o1("ma", "ZLEMA", "#00bcd4"),
      f: function (I, D) { var s = D.S(I.src), l = Math.floor((I.len - 1) / 2); return { ma: A_ema(s.map(function (v, i) { return i >= l ? 2 * v - s[i - l] : null; }), I.len) }; } },
    t3: { n: "Tillson T3 Moving Average", sh: "T3", c: "ma", p: 0, ds: "Six EMAs combined: very smooth trend line that still reacts quickly.", i: lenS(5).concat([["v", "Volume factor", 0.7, [0, 1, 0.01]]]), o: o1("ma", "T3", "#ff9800"),
      f: function (I, D) { var e1 = A_ema(D.S(I.src), I.len), e2 = A_ema(e1, I.len), e3 = A_ema(e2, I.len), e4 = A_ema(e3, I.len), e5 = A_ema(e4, I.len), e6 = A_ema(e5, I.len), b = I.v, c1 = -b * b * b, c2 = 3 * b * b + 3 * b * b * b, c3 = -6 * b * b - 3 * b - 3 * b * b * b, c4 = 1 + 3 * b + b * b * b + 3 * b * b;
        return { ma: e6.map(function (v, i) { return v === null || e5[i] === null || e4[i] === null || e3[i] === null ? null : c1 * v + c2 * e5[i] + c3 * e4[i] + c4 * e3[i]; }) }; } },
    mcg: { n: "McGinley Dynamic", sh: "McGinley", c: "ma", p: 0, ds: "Moving average that speeds up in fast markets and slows down in slow ones.", i: lenS(14), o: o1("ma", "McGinley", "#8bc34a"),
      f: function (I, D) { var s = D.S(I.src), o = [], m = null; for (var i = 0; i < s.length; i++) { m = m === null ? s[i] : m + (s[i] - m) / (I.len * Math.pow(s[i] / m, 4)); o.push(i < I.len ? null : m); } return { ma: o }; } },
    vidya: { n: "Variable Index Dynamic Average (VIDYA)", sh: "VIDYA", c: "ma", p: 0, ds: "EMA whose speed is set by the Chande Momentum Oscillator.", i: lenS(14).concat([["cmo", "CMO length", 9, [2, 100, 1]]]), o: o1("ma", "VIDYA", "#9c27b0"),
      f: function (I, D) { return { ma: A_vidya(D.S(I.src), I.len, I.cmo) }; } },
    frama: { n: "Fractal Adaptive Moving Average (FRAMA)", sh: "FRAMA", c: "ma", p: 0, ds: "Ehlers' average that uses the fractal dimension of price to adapt its speed.", i: lenI(16, 4, 500), o: o1("ma", "FRAMA", "#3f51b5"),
      f: function (I, D) { var n = I.len - I.len % 2, h = n / 2, o = NA(D.C.length), f = null;
        for (var i = n; i < D.C.length; i++) { var hh = function (a, b) { var x = -Infinity; for (var j = a; j <= b; j++) x = Math.max(x, D.H[j]); return x; }, ll = function (a, b) { var x = Infinity; for (var j = a; j <= b; j++) x = Math.min(x, D.L[j]); return x; };
          var n1 = (hh(i - h + 1, i) - ll(i - h + 1, i)) / h, n2 = (hh(i - n + 1, i - h) - ll(i - n + 1, i - h)) / h, n3 = (hh(i - n + 1, i) - ll(i - n + 1, i)) / n, dim = n1 > 0 && n2 > 0 && n3 > 0 ? (Math.log(n1 + n2) - Math.log(n3)) / Math.log(2) : 1, a = Math.max(0.01, Math.min(1, Math.exp(-4.6 * (dim - 1))));
          f = f === null ? D.C[i] : a * D.C[i] + (1 - a) * f; o[i] = f; } return { ma: o }; } },
    trima: { n: "Triangular Moving Average (TRIMA)", sh: "TRIMA", c: "ma", p: 0, ds: "Double-smoothed SMA: weight sits in the middle of the window.", i: lenS(20), o: o1("ma", "TRIMA", "#795548"),
      f: function (I, D) { var a = Math.ceil((I.len + 1) / 2); return { ma: A_sma(A_sma(D.S(I.src), a), Math.floor(I.len / 2) + 1) }; } },
    ehma: { n: "Exponential Hull Moving Average (EHMA)", sh: "EHMA", c: "ma", p: 0, ds: "Hull MA built with EMAs instead of WMAs.", i: lenS(20), o: o1("ma", "EHMA", "#00897b"),
      f: function (I, D) { var s = D.S(I.src), h = Math.max(1, Math.round(I.len / 2)); return { ma: A_ema(A_op(A_ema(s, h), A_ema(s, I.len), function (x, y) { return 2 * x - y; }), Math.max(1, Math.round(Math.sqrt(I.len)))) }; } },
    swma: { n: "Symmetrically Weighted MA (SWMA)", sh: "SWMA", c: "ma", p: 0, ds: "Four-bar 1-2-2-1 weighted average used inside many indicators.", i: [["src", "Source", "close", SRC]], o: o1("ma", "SWMA", "#607d8b"), f: function (I, D) { return { ma: A_swma(D.S(I.src)) }; } },
    gmma: { n: "Guppy Multiple Moving Average (GMMA)", sh: "GMMA", c: "ma", p: 0, ds: "Six short EMAs (traders) and six long EMAs (investors): when the groups separate, the trend is strong.", i: [],
      o: [[3, "#03a9f4"], [5, "#03a9f4"], [8, "#03a9f4"], [10, "#03a9f4"], [12, "#03a9f4"], [15, "#03a9f4"], [30, "#f44336"], [35, "#f44336"], [40, "#f44336"], [45, "#f44336"], [50, "#f44336"], [60, "#f44336"]].map(function (x) { return ["e" + x[0], "EMA " + x[0], x[1], 1]; }),
      f: function (I, D) { var r = {}; [3, 5, 8, 10, 12, 15, 30, 35, 40, 45, 50, 60].forEach(function (k) { r["e" + k] = A_ema(D.C, k); }); return r; } },
    ema4: { n: "EMA 9 / 21 / 50 / 200 (set)", sh: "EMA set", c: "ma", p: 0, ds: "The four EMAs most traders watch, in one indicator.", i: [["a", "EMA 1", 9, [1, 1000, 1]], ["b", "EMA 2", 21, [1, 1000, 1]], ["c", "EMA 3", 50, [1, 1000, 1]], ["d", "EMA 4", 200, [1, 1000, 1]]],
      o: [["a", "EMA 1", "#00bcd4", 1], ["b", "EMA 2", "#ffeb3b", 1], ["c", "EMA 3", "#ff9800", 1.5], ["d", "EMA 4", "#e91e63", 2]], f: function (I, D) { return { a: A_ema(D.C, I.a), b: A_ema(D.C, I.b), c: A_ema(D.C, I.c), d: A_ema(D.C, I.d) }; } },
    sma4: { n: "SMA 20 / 50 / 100 / 200 (set)", sh: "SMA set", c: "ma", p: 0, ds: "Classic simple moving averages used for support, resistance and golden / death cross.", i: [["a", "SMA 1", 20, [1, 1000, 1]], ["b", "SMA 2", 50, [1, 1000, 1]], ["c", "SMA 3", 100, [1, 1000, 1]], ["d", "SMA 4", 200, [1, 1000, 1]]],
      o: [["a", "SMA 1", "#4caf50", 1], ["b", "SMA 2", "#2196f3", 1.5], ["c", "SMA 3", "#9c27b0", 1.5], ["d", "SMA 4", "#f44336", 2]], f: function (I, D) { return { a: A_sma(D.C, I.a), b: A_sma(D.C, I.b), c: A_sma(D.C, I.c), d: A_sma(D.C, I.d) }; } },
    mmed: { n: "Moving Median", sh: "Median", c: "ma", p: 0, ds: "Middle value of the last N prices: ignores single spikes.", i: lenS(20), o: o1("ma", "Median", "#ff5722"),
      f: function (I, D) { return { ma: A_roll(D.S(I.src), I.len, function (w) { var s = w.slice().sort(function (a, b) { return a - b; }), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; }) }; } },
    lagf: { n: "Ehlers Laguerre Filter", sh: "Laguerre", c: "ma", p: 0, ds: "Very smooth filter with tiny lag, based on four Laguerre stages.", i: [["g", "Gamma", 0.8, [0, 0.99, 0.01]], ["src", "Source", "hl2", SRC]], o: o1("ma", "Laguerre", "#ffc107"),
      f: function (I, D) { var s = D.S(I.src), g = I.g, l0 = 0, l1 = 0, l2 = 0, l3 = 0, o = []; for (var i = 0; i < s.length; i++) { var p0 = l0, p1 = l1, p2 = l2; l0 = i ? (1 - g) * s[i] + g * l0 : s[i]; l1 = i ? -g * l0 + p0 + g * l1 : s[i]; l2 = i ? -g * l1 + p1 + g * l2 : s[i]; l3 = i ? -g * l2 + p2 + g * l3 : s[i]; o.push(i < 4 ? null : (l0 + 2 * l1 + 2 * l2 + l3) / 6); } return { ma: o }; } },
    ssm: { n: "Ehlers Super Smoother", sh: "SuperSmoother", c: "ma", p: 0, ds: "Two-pole filter that removes noise better than an EMA of the same length.", i: lenS(10), o: o1("ma", "SuperSmoother", "#26c6da"), f: function (I, D) { return { ma: A_ss(D.S(I.src), I.len) }; } },
    decyc: { n: "Ehlers Simple Decycler", sh: "Decycler", c: "ma", p: 0, ds: "Price with the short cycles removed: what is left is the trend.", i: [["len", "Cut-off period", 125, [5, 1000, 1]], ["src", "Source", "close", SRC]], o: o1("ma", "Decycler", "#ab47bc"),
      f: function (I, D) { var s = D.S(I.src), h = A_hp2(s, I.len); return { ma: s.map(function (v, i) { return i < I.len / 4 ? null : v - h[i]; }) }; } },
    itl: { n: "Ehlers Instantaneous Trendline", sh: "iTrend", c: "ma", p: 0, ds: "Trend line with almost no lag; the trigger line crossing it signals a turn.", i: [["a", "Alpha", 0.07, [0.01, 1, 0.01]], ["src", "Source", "hl2", SRC]], o: [["it", "iTrend", "#2962ff", 1.5], ["tr", "Trigger", "#f23645", 1]],
      f: function (I, D) { var s = D.S(I.src), a = I.a, it = []; for (var i = 0; i < s.length; i++) { if (i < 7) { it.push(i < 2 ? s[i] : (s[i] + 2 * s[i - 1] + s[i - 2]) / 4); continue; } it.push((a - a * a / 4) * s[i] + 0.5 * a * a * s[i - 1] - (a - 0.75 * a * a) * s[i - 2] + 2 * (1 - a) * it[i - 1] - (1 - a) * (1 - a) * it[i - 2]); }
        return { it: it.map(function (v, i) { return i < 7 ? null : v; }), tr: it.map(function (v, i) { return i < 9 ? null : 2 * v - it[i - 2]; }) }; } },
    mavw: { n: "MavilimW", sh: "MavilimW", c: "ma", p: 0, ds: "Six cascaded weighted averages (3, 5, 8, 13, 21, 34): a smooth trend line popular on TradingView.", i: [["a", "First length", 3, [1, 50, 1]], ["b", "Second length", 5, [1, 50, 1]]], o: o1("ma", "MavilimW", "#2962ff", 2),
      f: function (I, D) { var a = I.a, b = I.b, m1 = A_wma(D.C, a), m2 = A_wma(m1, b), m3 = A_wma(m2, a + b), m4 = A_wma(m3, a + 2 * b), m5 = A_wma(m4, 2 * a + 3 * b); return { ma: A_wma(m5, 3 * a + 5 * b) }; } },
    macx: { n: "MA Cross Signals (Golden / Death Cross)", sh: "MA Cross Sig", c: "ma", p: 0, ds: "Buy / Sell labels where the fast average crosses the slow one (50/200 = golden / death cross).", i: [["f", "Fast", 50, [1, 1000, 1]], ["s", "Slow", 200, [1, 1000, 1]], ["t", "Type", "SMA", MAT2]],
      o: [["a", "Fast", "#43a047", 1.5], ["b", "Slow", "#f23645", 1.5], ["bu", "Golden cross", "#089981", 1, "z"], ["be", "Death cross", "#f23645", 1, "z"]],
      f: function (I, D) { var a = MA2(I.t, D.C, I.f), b = MA2(I.t, D.C, I.s), z = []; for (var i = 1; i < a.length; i++) { if ([a[i], b[i], a[i - 1], b[i - 1]].some(function (x) { return x === null; })) continue; if (a[i - 1] <= b[i - 1] && a[i] > b[i]) z.push({ k: "mark", t: D.T[i], p: D.L[i], up: true, txt: "Golden", c: "bu" }); if (a[i - 1] >= b[i - 1] && a[i] < b[i]) z.push({ k: "mark", t: D.T[i], p: D.H[i], up: false, txt: "Death", c: "be" }); } return { a: a, b: b, _z: z }; } },

    /* ---------- trend systems (TradingView community favourites) ---------- */
    ut: { n: "UT Bot Alerts (ATR trailing stop)", sh: "UT Bot", c: "trend", p: 0, ds: "ATR trailing stop with Buy / Sell labels when price crosses it. Lower key value = more signals.", i: [["k", "Key value (sensitivity)", 1, [0.1, 20, 0.1]], ["atr", "ATR period", 10, [1, 200, 1]]],
      o: [["s", "Trailing stop", "#ff9800", 1.5], ["bu", "Buy", "#089981", 1, "z"], ["be", "Sell", "#f23645", 1, "z"]],
      f: function (I, D) { var a = A_rma(A_tr(D), I.atr), st = trail(D.C, a.map(function (v) { return v === null ? null : v * I.k; })), z = [];
        for (var i = 1; i < st.length; i++) { if (st[i] === null || st[i - 1] === null) continue; if (D.C[i - 1] <= st[i - 1] && D.C[i] > st[i]) z.push({ k: "mark", t: D.T[i], p: D.L[i], up: true, txt: "Buy", c: "bu" }); if (D.C[i - 1] >= st[i - 1] && D.C[i] < st[i]) z.push({ k: "mark", t: D.T[i], p: D.H[i], up: false, txt: "Sell", c: "be" }); }
        return { s: st, _z: z }; } },
    chand: { n: "Chandelier Exit", sh: "Chandelier", c: "trend", p: 0, ds: "ATR stop hung from the highest high (long) or lowest low (short). Flip = Buy / Sell.", i: [["len", "ATR period", 22, [1, 500, 1]], ["m", "ATR multiplier", 3, [0.1, 20, 0.1]]],
      o: [["u", "Long stop", "#089981", 1.5], ["d", "Short stop", "#f23645", 1.5], ["bu", "Buy", "#089981", 1, "z"], ["be", "Sell", "#f23645", 1, "z"]],
      f: function (I, D) { var a = A_rma(A_tr(D), I.len), hc = A_hi(D.C, I.len), lc = A_lo(D.C, I.len), n = D.C.length, L = NA(n), S = NA(n), dr = NA(n), dir = 1;
        for (var i = 0; i < n; i++) { if (a[i] === null || hc[i] === null) continue; var ls = hc[i] - I.m * a[i], ss = lc[i] + I.m * a[i], lp = i && L[i - 1] !== null ? L[i - 1] : ls, sp = i && S[i - 1] !== null ? S[i - 1] : ss;
          L[i] = D.C[i - 1] > lp ? Math.max(ls, lp) : ls; S[i] = D.C[i - 1] < sp ? Math.min(ss, sp) : ss; dir = D.C[i] > sp ? 1 : D.C[i] < lp ? -1 : dir; dr[i] = dir; }
        var sl = sideLines(dr.map(function (d, i) { return d === 1 ? L[i] : S[i]; }), dr); return { u: sl.u, d: sl.d, _z: flips(D, dr, [], "bu", "be") }; } },
    htr: { n: "HalfTrend", sh: "HalfTrend", c: "trend", p: 0, ds: "Trend line that only flips after price breaks the recent channel: few, clean Buy / Sell signals.", i: [["amp", "Amplitude", 2, [1, 50, 1]], ["dev", "Channel deviation", 2, [0.1, 10, 0.1]]],
      o: [["u", "Up", "#089981", 2], ["d", "Down", "#f23645", 2], ["bu", "Buy", "#089981", 1, "z"], ["be", "Sell", "#f23645", 1, "z"]],
      f: function (I, D) { var n = D.C.length, hm = A_sma(D.H, I.amp), lm = A_sma(D.L, I.amp), hp = A_hi(D.H, I.amp), lp = A_lo(D.L, I.amp), trend = 0, nt = 0, maxL = D.L[0], minH = D.H[0], up = null, dn = null, ht = NA(n), dr = NA(n), pt = null;
        for (var i = 1; i < n; i++) { if (hm[i] === null) continue;
          if (nt === 1) { maxL = Math.max(lp[i], maxL); if (hm[i] < maxL && D.C[i] < D.L[i - 1]) { trend = 1; nt = 0; minH = hp[i]; } }
          else { minH = Math.min(hp[i], minH); if (lm[i] > minH && D.C[i] > D.H[i - 1]) { trend = 0; nt = 1; maxL = lp[i]; } }
          if (trend === 0) { if (pt !== null && pt !== 0) up = dn !== null ? dn : maxL; else up = up === null ? maxL : Math.max(maxL, up); }
          else { if (pt !== null && pt !== 1) dn = up !== null ? up : minH; else dn = dn === null ? minH : Math.min(minH, dn); }
          ht[i] = trend === 0 ? up : dn; dr[i] = trend === 0 ? 1 : -1; pt = trend; }
        var sl = sideLines(ht, dr); return { u: sl.u, d: sl.d, _z: flips(D, dr, [], "bu", "be") }; } },
    trmag: { n: "Trend Magic", sh: "Trend Magic", c: "trend", p: 0, ds: "CCI decides the side, ATR sets the distance: blue line = up trend, red = down trend.", i: [["cci", "CCI period", 20, [1, 500, 1]], ["atr", "ATR period", 5, [1, 500, 1]], ["m", "ATR multiplier", 1, [0.1, 20, 0.1]]],
      o: [["u", "Up", "#2962ff", 2], ["d", "Down", "#f23645", 2]],
      f: function (I, D) { var s = D.S("hlc3"), m = A_sma(s, I.cci), a = A_sma(A_tr(D), I.atr), n = D.C.length, mt = NA(n), dr = NA(n);
        for (var i = 0; i < n; i++) { if (m[i] === null || a[i] === null) continue; var md = 0; for (var j = i - I.cci + 1; j <= i; j++) md += Math.abs(s[j] - m[i]); md /= I.cci; var cc = md ? (s[i] - m[i]) / (0.015 * md) : 0, p = i ? mt[i - 1] : null, upv = D.L[i] - a[i] * I.m, dnv = D.H[i] + a[i] * I.m;
          mt[i] = cc >= 0 ? (p !== null && upv < p ? p : upv) : (p !== null && dnv > p ? p : dnv); dr[i] = cc >= 0 ? 1 : -1; }
        var sl = sideLines(mt, dr); return { u: sl.u, d: sl.d }; } },
    pmax: { n: "PMax (Profit Maximizer)", sh: "PMax", c: "trend", p: 0, ds: "Supertrend calculated on a moving average instead of price: fewer false flips.", i: [["atr", "ATR period", 10, [1, 200, 1]], ["m", "ATR multiplier", 3, [0.1, 20, 0.1]], ["len", "MA length", 10, [1, 500, 1]], ["t", "MA type", "EMA", MAT2]],
      o: [["ma", "Moving average", "#2962ff", 1.5], ["p", "PMax", "#f23645", 2], ["bu", "Buy", "#089981", 1, "z"], ["be", "Sell", "#f23645", 1, "z"]],
      f: function (I, D) { var ma = MA2(I.t, D.S("hl2"), I.len), a = A_rma(A_tr(D), I.atr), r = stopTrend(ma, ma.map(function (v, i) { return v === null || a[i] === null ? null : v - I.m * a[i]; }), ma.map(function (v, i) { return v === null || a[i] === null ? null : v + I.m * a[i]; }));
        return { ma: ma, p: r.v, _z: flips(D, r.d, [], "bu", "be") }; } },
    ott: { n: "OTT (Optimized Trend Tracker)", sh: "OTT", c: "trend", p: 0, ds: "Percent trailing stop on a VIDYA average by Anıl Özekşi. Support line above OTT = up trend.", i: [["len", "Length", 2, [1, 100, 1]], ["pct", "Percent", 1.4, [0.1, 20, 0.1]]],
      o: [["v", "Support line", "#0585E1", 1.5], ["o", "OTT", "#B800D9", 2]],
      f: function (I, D) { var v = A_vidya(D.C, I.len, 9), k = I.pct / 100, r = stopTrend(v, v.map(function (x) { return x - x * k; }), v.map(function (x) { return x + x * k; })), o = r.v.map(function (mt, i) { return mt === null ? null : v[i] > mt ? mt * (200 + I.pct) / 200 : mt * (200 - I.pct) / 200; });
        return { v: v, o: A_shift(o, 2) }; } },
    vstop: { n: "Volatility Stop", sh: "VStop", c: "trend", p: 0, ds: "ATR stop that trails the highest close in up trends and the lowest close in down trends.", i: [["len", "Length", 20, [1, 500, 1]], ["m", "Multiplier", 2, [0.1, 20, 0.1]]],
      o: [["u", "Up", "#089981", 1, "d"], ["d", "Down", "#f23645", 1, "d"]],
      f: function (I, D) { var a = A_rma(A_tr(D), I.len), n = D.C.length, st = NA(n), dr = NA(n), up = true, mx = D.C[0], mn = D.C[0], s = null;
        for (var i = 0; i < n; i++) { if (a[i] === null) continue; var am = a[i] * I.m, c = D.C[i]; mx = Math.max(mx, c); mn = Math.min(mn, c); if (s === null) s = c - am; s = up ? Math.max(s, mx - am) : Math.min(s, mn + am); var u2 = c - s >= 0; if (u2 !== up) { up = u2; mx = c; mn = c; s = up ? mx - am : mn + am; } st[i] = s; dr[i] = up ? 1 : -1; }
        var sl = sideLines(st, dr); return { u: sl.u, d: sl.d }; } },
    gsq9: { n: "Gann Square of 9 Levels", sh: "Gann Sq9", c: "gann", p: 0, ds: "W. D. Gann's Square of 9: support and resistance every 45° around an anchor price (the period open, the previous close or the last swing), from the square-root rule (√price ± 0.125 per 45°).",
      i: [["anc", "Anchor price", "open", [["open", "Period open"], ["pclose", "Previous period close"], ["swing", "Last swing high / low"]]], ["per", "Period", "D", PERS], ["n", "Levels each side (45° steps)", 4, [1, 8, 1]], ["keep", "Periods to show", 2, [1, 10, 1]], ["len", "Swing length (for swing anchor)", 10, [2, 100, 1]]],
      o: [["a", "Anchor (0°)", "#ff9800", 1.5, "z"], ["r", "Resistance", "#f23645", 1, "z"], ["s", "Support", "#089981", 1, "z"]],
      f: function (I, D) { var z = [], n = D.C.length; if (n < 2) return {};
        function lv(base, k) { var f = Math.pow(10, Math.round(4 - Math.log10(Math.abs(base) || 1))), q = Math.sqrt(base * f) + k * 0.125; return q > 0 ? q * q / f : null; }
        function put(base, t1, t2) { if (!(base > 0)) return; z.push({ k: "line", t1: t1, t2: t2, p: base, c: "a", txt: "0° " + base.toFixed(DP()), w: 1.5 });
          for (var k = 1; k <= I.n; k++) { var u = lv(base, k), d = lv(base, -k), dg = k * 45 + "°"; if (u) z.push({ k: "line", t1: t1, t2: t2, p: u, c: "r", txt: "+" + dg }); if (d) z.push({ k: "line", t1: t1, t2: t2, p: d, c: "s", txt: "−" + dg, dash: k % 2 ? [4, 3] : null }); } }
        if (I.anc === "swing") { var sw = msCore(D, I.len).sw; if (!sw.length) return {}; var b = sw[sw.length - 1]; put(b.p, D.T[b.i], null); return { _z: z }; }
        var P = periods(D, I.per); for (var k = Math.max(I.anc === "pclose" ? 1 : 0, P.length - I.keep); k < P.length; k++) { var cu = P[k], base = I.anc === "pclose" ? P[k - 1].c : cu.o; put(base, D.T[cu.a], k === P.length - 1 ? null : tEnd(D, cu.b)); }
        return { _z: z }; } },
    gfan: { n: "Gann Fan (auto from last swing)", sh: "Gann Fan", c: "gann", p: 0, ds: "Gann angles 1x1, 1x2, 2x1, 1x4, 4x1, 1x8, 8x1 drawn automatically from the last swing low (rising fan) or swing high (falling fan). 1x1 = one price unit per bar.",
      i: [["len", "Swing length", 10, [2, 100, 1]], ["from", "Start from", "auto", [["auto", "Last swing (auto)"], ["low", "Last swing low"], ["high", "Last swing high"]]], ["ppb", "Price per bar for 1x1 (0 = auto)", 0, [0, 100000, 0.00001]], ["ext", "Bars into the future", 60, [0, 500, 1]]],
      o: [["m", "1x1", "#ff9800", 1.5, "z"], ["f", "Other angles", "#2962ff", 1, "z"]],
      f: function (I, D) { var n = D.C.length, sw = msCore(D, I.len).sw.filter(function (x) { return I.from === "auto" || (I.from === "low" ? !x.hi : x.hi); }); if (!sw.length || n < 20) return {};
        var b = sw[sw.length - 1], up = !b.hi, L = Math.min(n, Math.max(50, I.len * 10)), hh = -Infinity, ll = Infinity; for (var i = n - L; i < n; i++) { hh = Math.max(hh, D.H[i]); ll = Math.min(ll, D.L[i]); }
        var u = +I.ppb > 0 ? +I.ppb : (hh - ll) / L, bars = n - 1 - b.i + I.ext, t2 = D.T[n - 1] + I.ext * tf[1], z = [];
        [["8x1", 8], ["4x1", 4], ["3x1", 3], ["2x1", 2], ["1x1", 1], ["1x2", 1 / 2], ["1x3", 1 / 3], ["1x4", 1 / 4], ["1x8", 1 / 8]].forEach(function (a) {
          z.push({ k: "line", t1: D.T[b.i], t2: t2, p: b.p, p2: b.p + (up ? 1 : -1) * a[1] * u * bars, c: a[1] === 1 ? "m" : "f", txt: a[0], le: 1, w: a[1] === 1 ? 1.5 : 1, dash: a[1] === 1 ? null : [5, 3] }); });
        return { _z: z }; } },
    gcyc: { n: "Gann Time Cycles", sh: "Gann Cycles", c: "gann", p: 0, ds: "Gann's time counts from the last swing high or low: vertical lines 30, 45, 60, 90, 120, 144, 180, 270 and 360 bars later, where turns often come.",
      i: [["len", "Swing length", 20, [2, 100, 1]], ["from", "Count from", "auto", [["auto", "Last swing (auto)"], ["low", "Last swing low"], ["high", "Last swing high"]]], ["set", "Cycles", "main", [["main", "30 45 60 90 120 144 180 270 360"], ["sq", "Squares: 49 64 81 100 121 144 169"], ["fib", "Fibonacci: 21 34 55 89 144 233"]]]],
      o: [["v", "Cycle lines", "#9c27b0", 1, "z"]],
      f: function (I, D) { var n = D.C.length, sw = msCore(D, I.len).sw.filter(function (x) { return I.from === "auto" || (I.from === "low" ? !x.hi : x.hi); }); if (!sw.length) return {};
        var b = sw[sw.length - 1], hh = -Infinity, ll = Infinity; for (var i = 0; i < n; i++) { hh = Math.max(hh, D.H[i]); ll = Math.min(ll, D.L[i]); } var rg = (hh - ll) || 1, z = [];
        var C = I.set === "sq" ? [49, 64, 81, 100, 121, 144, 169] : I.set === "fib" ? [21, 34, 55, 89, 144, 233] : [30, 45, 60, 90, 120, 144, 180, 270, 360];
        z.push({ k: "line", t1: D.T[b.i], t2: D.T[b.i], p: hh + rg * 4, p2: ll - rg * 4, c: "v", w: 1.5, txt: "0 (" + (b.hi ? "swing high" : "swing low") + ")" });
        C.forEach(function (c) { var ix = b.i + c, t = ix < n ? D.T[ix] : D.T[n - 1] + (ix - n + 1) * tf[1]; z.push({ k: "line", t1: t, t2: t, p: hh + rg * 4, p2: ll - rg * 4, c: "v", dash: [4, 4], txt: String(c) }); });
        return { _z: z }; } },
    gswing: { n: "Gann Swing Chart", sh: "Gann Swing", c: "gann", p: 0, ds: "Gann's swing chart (trend indicator): a new up swing after N bars with higher highs, a new down swing after N bars with lower lows. Inside bars are ignored.",
      i: [["bars", "Bars for a new swing (1, 2 or 3)", 2, [1, 3, 1]]], o: [["u", "Up swing", "#089981", 2], ["d", "Down swing", "#f23645", 2]],
      f: function (I, D) { var n = D.C.length, N = I.bars, piv = [], dir = 0, e = 0, uc = 0, dc = 0; if (n < 3) return {};
        for (var i = 1; i < n; i++) { uc = D.H[i] > D.H[i - 1] ? uc + 1 : (D.L[i] < D.L[i - 1] ? 0 : uc); dc = D.L[i] < D.L[i - 1] ? dc + 1 : (D.H[i] > D.H[i - 1] ? 0 : dc);
          if (dir >= 0 && D.H[i] >= D.H[e] && dir === 1) e = i; if (dir <= 0 && dir === -1 && D.L[i] <= D.L[e]) e = i;
          if (dir === 0) { if (uc >= N) { dir = 1; piv.push([0, D.L[0], -1]); e = i; } else if (dc >= N) { dir = -1; piv.push([0, D.H[0], 1]); e = i; } continue; }
          if (dir === 1 && dc >= N) { piv.push([e, D.H[e], 1]); var m = e; for (var j = e; j <= i; j++) if (D.L[j] <= D.L[m]) m = j; dir = -1; e = m; uc = 0; }
          else if (dir === -1 && uc >= N) { piv.push([e, D.L[e], -1]); var m2 = e; for (var j2 = e; j2 <= i; j2++) if (D.H[j2] >= D.H[m2]) m2 = j2; dir = 1; e = m2; dc = 0; } }
        if (!piv.length) return {}; piv.push([e, dir === 1 ? D.H[e] : D.L[e], dir]);
        var v = NA(n), dr = NA(n); for (var k = 1; k < piv.length; k++) { var a = piv[k - 1], c = piv[k]; for (var x = a[0]; x <= c[0]; x++) { v[x] = a[1] + (c[1] - a[1]) * (x - a[0]) / ((c[0] - a[0]) || 1); dr[x] = c[1] >= a[1] ? 1 : -1; } }
        var sl = sideLines(v, dr); return { u: sl.u, d: sl.d }; } },
    gann: { n: "Gann HiLo Activator", sh: "Gann HiLo", c: "gann", p: 0, ds: "Moving average of lows in up trends and of highs in down trends: a simple trailing line.", i: lenI(3, 1, 500), o: [["u", "Up", "#089981", 2], ["d", "Down", "#f23645", 2]],
      f: function (I, D) { var h = A_sma(D.H, I.len), l = A_sma(D.L, I.len), n = D.C.length, v = NA(n), dr = NA(n), s = 0; for (var i = 1; i < n; i++) { if (h[i - 1] === null) continue; s = D.C[i] > h[i - 1] ? 1 : D.C[i] < l[i - 1] ? -1 : s; v[i] = s === 1 ? l[i] : h[i]; dr[i] = s === 1 ? 1 : -1; } var sl = sideLines(v, dr); return { u: sl.u, d: sl.d }; } },
    ssl: { n: "SSL Channel", sh: "SSL", c: "trend", p: 0, ds: "Two moving averages of highs and lows that swap places when the trend changes.", i: lenI(10, 1, 500), o: [["u", "SSL Up", "#089981", 2], ["d", "SSL Down", "#f23645", 2]],
      f: function (I, D) { var h = A_sma(D.H, I.len), l = A_sma(D.L, I.len), hl = 0, U = [], Dn = []; for (var i = 0; i < D.C.length; i++) { if (h[i] === null) { U.push(null); Dn.push(null); continue; } hl = D.C[i] > h[i] ? 1 : D.C[i] < l[i] ? -1 : hl; Dn.push(hl < 0 ? h[i] : l[i]); U.push(hl < 0 ? l[i] : h[i]); } return { u: U, d: Dn }; } },
    rf: { n: "Range Filter", sh: "Range Filter", c: "trend", p: 0, ds: "Filters out small moves: the line moves only when price travels more than the average range. Buy / Sell on direction change.", i: [["len", "Sampling period", 100, [2, 1000, 1]], ["m", "Range multiplier", 3, [0.1, 20, 0.1]]],
      o: [["f", "Filter", "#ffeb3b", 2], ["h", "High band", "#089981", 1], ["l", "Low band", "#f23645", 1], ["bu", "Buy", "#089981", 1, "z"], ["be", "Sell", "#f23645", 1, "z"]],
      f: function (I, D) { var x = D.C, ar = A_ema(A_abs(A_chg(x)), I.len), sr = A_ema(ar, I.len * 2 - 1).map(function (v) { return v === null ? null : v * I.m; }), n = x.length, F = NA(n), dr = NA(n), f = null, d = 0;
        for (var i = 0; i < n; i++) { var r = sr[i]; if (r === null) continue; var p = f === null ? x[i] : f; f = x[i] > p ? (x[i] - r < p ? p : x[i] - r) : (x[i] + r > p ? p : x[i] + r); d = f > p ? 1 : f < p ? -1 : d; F[i] = f; dr[i] = d || null; }
        var z = []; for (i = 1; i < n; i++) if (dr[i] && dr[i - 1] && dr[i] !== dr[i - 1] && ((dr[i] > 0 && x[i] > F[i]) || (dr[i] < 0 && x[i] < F[i]))) z.push({ k: "mark", t: D.T[i], p: dr[i] > 0 ? D.L[i] : D.H[i], up: dr[i] > 0, txt: dr[i] > 0 ? "Buy" : "Sell", c: dr[i] > 0 ? "bu" : "be" });
        return { f: F, h: F.map(function (v, i) { return v === null ? null : v + sr[i]; }), l: F.map(function (v, i) { return v === null ? null : v - sr[i]; }), _z: z }; } },
    nwe: { n: "Nadaraya-Watson Envelope (non-repainting)", sh: "NW Envelope", c: "trend", p: 0, ds: "Kernel regression line with an envelope. Price outside the bands is stretched. This version does not repaint.", i: [["h", "Bandwidth", 8, [1, 100, 0.5]], ["m", "Envelope multiplier", 3, [0.1, 10, 0.1]], ["src", "Source", "close", SRC]],
      o: [["e", "Estimate", "#787b86", 1.5], ["u", "Upper", "#f23645", 1], ["l", "Lower", "#089981", 1]],
      f: function (I, D) { var s = D.S(I.src), N = Math.min(499, Math.round(I.h * 8)), w = [], ws = 0; for (var j = 0; j <= N; j++) { w.push(Math.exp(-(j * j) / (2 * I.h * I.h))); ws += w[j]; }
        var e = s.map(function (v, i) { if (i < N) return null; var t = 0; for (var j = 0; j <= N; j++) t += s[i - j] * w[j]; return t / ws; }), mae = A_sma(s.map(function (v, i) { return e[i] === null ? null : Math.abs(v - e[i]); }), N).map(function (v) { return v === null ? null : v * I.m; });
        return { e: e, u: A_op(e, mae, function (x, y) { return x + y; }), l: A_op(e, mae, function (x, y) { return x - y; }) }; } },
    lrc: { n: "Linear Regression Channel", sh: "LR Channel", c: "trend", p: 0, ds: "Best-fit trend line over the last N bars with ±2 standard deviation channel.", i: [["len", "Bars", 100, [10, 2000, 1]], ["dev", "Deviations", 2, [0.1, 5, 0.1]]], o: [["m", "Middle", "#2962ff", 1.5, "z"], ["c", "Channel", "#2962ff", 1, "z"]],
      f: function (I, D) { var n = D.C.length, L = Math.min(I.len, n); if (L < 3) return {}; var a = n - L, sx = 0, sy = 0, sxy = 0, sxx = 0; for (var j = 0; j < L; j++) { var y = D.C[a + j]; sx += j; sy += y; sxy += j * y; sxx += j * j; }
        var sl = (L * sxy - sx * sy) / (L * sxx - sx * sx), ic = (sy - sl * sx) / L, se = 0; for (j = 0; j < L; j++) se += Math.pow(D.C[a + j] - (ic + sl * j), 2); var sd = Math.sqrt(se / L) * I.dev, y0 = ic, y1 = ic + sl * (L - 1);
        return { _z: [{ k: "line", t1: D.T[a], t2: D.T[n - 1], p: y0, p2: y1, c: "m", w: 1.5 }, { k: "line", t1: D.T[a], t2: D.T[n - 1], p: y0 + sd, p2: y1 + sd, c: "c", dash: [4, 3] }, { k: "line", t1: D.T[a], t2: D.T[n - 1], p: y0 - sd, p2: y1 - sd, c: "c", dash: [4, 3] }] }; } },
    st2: { n: "Supertrend Buy / Sell Signals", sh: "ST Signals", c: "trend", p: 0, ds: "Supertrend line plus Buy / Sell labels on every flip.", i: [["atr", "ATR length", 10, [1, 500, 1]], ["f", "Factor", 3, [0.1, 20, 0.1]]], o: [["u", "Up trend", "#089981", 1.5], ["d", "Down trend", "#f23645", 1.5], ["bu", "Buy", "#089981", 1, "z"], ["be", "Sell", "#f23645", 1, "z"]],
      f: function (I, D) { var r = SDEF.st.f({ atr: I.atr, f: I.f }, D), dr = r.u.map(function (v, i) { return v !== null ? 1 : r.d[i] !== null ? -1 : null; }); return { u: r.u, d: r.d, _z: flips(D, dr, [], "bu", "be") }; } },
    turtle: { n: "Turtle Trading Channels (20 / 10)", sh: "Turtle", c: "trend", p: 0, ds: "Turtle rules: buy a 20-bar high breakout, exit on a 10-bar low (and the opposite for sells).", i: [["e", "Entry length", 20, [2, 500, 1]], ["x", "Exit length", 10, [2, 500, 1]]],
      o: [["u", "Entry high", "#089981", 1], ["d", "Entry low", "#f23645", 1], ["xu", "Exit (long)", "#89cff0", 1], ["bu", "Long", "#089981", 1, "z"], ["be", "Short", "#f23645", 1, "z"]],
      f: function (I, D) { var hh = A_shift(A_hi(D.H, I.e), 1), ll = A_shift(A_lo(D.L, I.e), 1), xl = A_shift(A_lo(D.L, I.x), 1), z = [], pos = 0;
        for (var i = 1; i < D.C.length; i++) { if (hh[i] === null) continue; if (pos <= 0 && D.H[i] > hh[i]) { pos = 1; z.push({ k: "mark", t: D.T[i], p: D.L[i], up: true, txt: "Long", c: "bu" }); } else if (pos >= 0 && D.L[i] < ll[i]) { pos = -1; z.push({ k: "mark", t: D.T[i], p: D.H[i], up: false, txt: "Short", c: "be" }); } }
        return { u: hh, d: ll, xu: xl, _z: lastN(z, 200) }; } },
    hat: { n: "Heikin Ashi Trend", sh: "HA Trend", c: "trend", p: 1, ds: "Heikin Ashi candle body size: green bars = smooth up trend, red = down trend.", i: [], o: [["h", "HA body", "#26a69a", 1, "h"]],
      f: function (I, D) { var ho = null, hp = null, o = []; for (var i = 0; i < D.C.length; i++) { var hc = (D.O[i] + D.H[i] + D.L[i] + D.C[i]) / 4; ho = ho === null ? (D.O[i] + D.C[i]) / 2 : (ho + hp) / 2; o.push(hc - ho); hp = hc; } return { h: o }; }, hc: function (v) { return v >= 0 ? "#089981" : "#f23645"; } },
    eimp: { n: "Elder Impulse System", sh: "Impulse", c: "trend", p: 1, ds: "EMA 13 slope + MACD histogram slope: both up = green (buy only), both down = red (sell only), mixed = blue.", i: [], o: [["i", "Impulse", "#2962ff", 1, "h"]],
      f: function (I, D) { var e = A_ema(D.C, 13), m = A_op(A_ema(D.C, 12), A_ema(D.C, 26), function (x, y) { return x - y; }), h = A_op(m, A_ema(m, 9), function (x, y) { return x - y; });
        return { i: e.map(function (v, i) { if (!i || v === null || e[i - 1] === null || h[i] === null || h[i - 1] === null) return null; var a = v > e[i - 1], b = h[i] > h[i - 1]; return a && b ? 1 : !a && !b ? -1 : 0.5; }) }; },
      hc: function (v) { return v === 1 ? "#089981" : v === -1 ? "#f23645" : "#2962ff"; } },
    rwi: { n: "Random Walk Index", sh: "RWI", c: "trend", p: 1, ds: "Shows if the move is bigger than a random walk would make: RWI High > 1 = real up trend.", i: lenI(14, 2, 500), o: [["h", "RWI High", "#089981", 1.5], ["l", "RWI Low", "#f23645", 1.5]], lv: [["Trend", 1, "#787b86"]],
      f: function (I, D) { var a = A_rma(A_tr(D), I.len), n = I.len, q = Math.sqrt(n); return { h: D.H.map(function (h, i) { return i < n || !a[i] ? null : (h - D.L[i - n]) / (a[i] * q); }), l: D.L.map(function (l, i) { return i < n || !a[i] ? null : (D.H[i - n] - l) / (a[i] * q); }) }; } },
    vhf: { n: "Vertical Horizontal Filter", sh: "VHF", c: "trend", p: 1, ds: "High value = trending market, low value = range. Tells which tools to use.", i: lenI(28, 2, 500), o: o1("v", "VHF", "#ff9800"),
      f: function (I, D) { var h = A_hi(D.C, I.len), l = A_lo(D.C, I.len), s = A_sum(A_abs(A_chg(D.C)), I.len); return { v: h.map(function (x, i) { return x === null || !s[i] ? null : (x - l[i]) / s[i]; }) }; } },
    er: { n: "Efficiency Ratio (Kaufman)", sh: "ER", c: "trend", p: 1, ds: "Net move divided by total path: near 1 = clean trend, near 0 = choppy.", i: lenI(10, 2, 500), o: o1("e", "ER", "#00bcd4"), lv: LV([["Trend", 0.3]]),
      f: function (I, D) { var s = A_sum(A_abs(A_chg(D.C)), I.len); return { e: D.C.map(function (c, i) { return i < I.len || !s[i] ? null : Math.abs(c - D.C[i - I.len]) / s[i]; }) }; } },

    /* ---------- oscillators ---------- */
    qqe: { n: "QQE (Quantitative Qualitative Estimation)", sh: "QQE", c: "osc", p: 1, ds: "Smoothed RSI with a dynamic trailing line: RSI crossing the line = momentum shift.", i: [["len", "RSI length", 14, [1, 500, 1]], ["sf", "RSI smoothing", 5, [1, 100, 1]], ["q", "QQE factor", 4.238, [0.1, 20, 0.001]]],
      o: [["r", "Smoothed RSI", "#2962ff", 1.5], ["t", "QQE line", "#ff9800", 1.5]], lv: LV([["Middle", 50]]),
      f: function (I, D) { var rm = A_ema(A_rsi(D.C, I.len), I.sf), wp = I.len * 2 - 1, atr = rm.map(function (v, i) { return i && v !== null && rm[i - 1] !== null ? Math.abs(rm[i - 1] - v) : null; }), dar = A_ema(A_ema(atr, wp), wp).map(function (v) { return v === null ? null : v * I.q; });
        var n = rm.length, lb = NA(n), sb = NA(n), tl = NA(n), tr = 0;
        for (var i = 1; i < n; i++) { if (rm[i] === null || dar[i] === null) continue; var nl = rm[i] - dar[i], ns = rm[i] + dar[i], pl = lb[i - 1], ps = sb[i - 1];
          lb[i] = pl !== null && rm[i - 1] > pl && rm[i] > pl ? Math.max(pl, nl) : nl; sb[i] = ps !== null && rm[i - 1] < ps && rm[i] < ps ? Math.min(ps, ns) : ns;
          var cx1 = ps !== null && rm[i - 1] !== null && (rm[i - 1] - ps) * (rm[i] - ps) < 0, cx2 = pl !== null && rm[i - 1] !== null && (rm[i - 1] - pl) * (rm[i] - pl) < 0;
          tr = cx1 ? 1 : cx2 ? -1 : (tr || 1); tl[i] = tr === 1 ? lb[i] : sb[i]; }
        return { r: rm, t: tl }; } },
    sqz: { n: "Squeeze Momentum (TTM style)", sh: "Squeeze", c: "osc", p: 1, ds: "Dots on the zero line = Bollinger Bands inside Keltner (squeeze, big move coming). Histogram = direction of the release.", i: [["len", "Length", 20, [2, 500, 1]], ["bb", "BB multiplier", 2, [0.1, 10, 0.1]], ["kc", "KC multiplier", 1.5, [0.1, 10, 0.1]]],
      o: [["h", "Momentum", "#26a69a", 1, "h"], ["s", "Squeeze on", "#f23645", 2, "d"]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var n = I.len, m = A_sma(D.C, n), sd = A_std(D.C, n), r = A_sma(A_tr(D), n), hh = A_hi(D.H, n), ll = A_lo(D.L, n);
        var x = D.C.map(function (c, i) { return hh[i] === null || m[i] === null ? null : c - ((hh[i] + ll[i]) / 2 + m[i]) / 2; });
        return { h: A_linreg(x, n), s: m.map(function (v, i) { return v === null || r[i] === null ? null : (v - I.bb * sd[i] > v - I.kc * r[i] && v + I.bb * sd[i] < v + I.kc * r[i]) ? 0 : null; }) }; }, hc: "macd" },
    wt: { n: "WaveTrend Oscillator", sh: "WaveTrend", c: "osc", p: 1, ds: "Popular LazyBear oscillator: WT1 crossing WT2 below −53 = buy idea, above +53 = sell idea.", i: [["n1", "Channel length", 10, [1, 200, 1]], ["n2", "Average length", 21, [1, 200, 1]]],
      o: [["a", "WT1", "#089981", 1.5], ["b", "WT2", "#f23645", 1]], lv: LV([["OB 2", 60], ["OB 1", 53], ["Zero", 0], ["OS 1", -53], ["OS 2", -60]]),
      f: function (I, D) { var ap = D.S("hlc3"), es = A_ema(ap, I.n1), d = A_ema(ap.map(function (v, i) { return es[i] === null ? null : Math.abs(v - es[i]); }), I.n1), ci = ap.map(function (v, i) { return es[i] === null || !d[i] ? null : (v - es[i]) / (0.015 * d[i]); }), w1 = A_ema(ci, I.n2); return { a: w1, b: A_sma(w1, 4) }; } },
    kst: { n: "Know Sure Thing (KST)", sh: "KST", c: "osc", p: 1, ds: "Martin Pring's weighted sum of four smoothed rates of change.", i: [], o: [["k", "KST", "#089981", 1.5], ["s", "Signal", "#f23645", 1]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var rc = function (n) { return D.C.map(function (c, i) { return i >= n ? 100 * (c - D.C[i - n]) / D.C[i - n] : null; }); }, a = A_sma(rc(10), 10), b = A_sma(rc(15), 10), c = A_sma(rc(20), 10), d = A_sma(rc(30), 15);
        var k = a.map(function (v, i) { return [v, b[i], c[i], d[i]].some(function (x) { return x === null; }) ? null : v + 2 * b[i] + 3 * c[i] + 4 * d[i]; }); return { k: k, s: A_sma(k, 9) }; } },
    fisher: { n: "Fisher Transform", sh: "Fisher", c: "osc", p: 1, ds: "Turns price into a near-normal curve so turning points become sharp and clear.", i: lenI(9, 2, 500), o: [["f", "Fisher", "#2962ff", 1.5], ["t", "Trigger", "#ff6d00", 1]], lv: LV([["1.5", 1.5], ["0", 0], ["-1.5", -1.5]]),
      f: function (I, D) { var s = D.S("hl2"), h = A_hi(s, I.len), l = A_lo(s, I.len), v = 0, f = 0, F = []; for (var i = 0; i < s.length; i++) { if (h[i] === null) { F.push(null); continue; } v = 0.66 * ((h[i] === l[i] ? 0 : (s[i] - l[i]) / (h[i] - l[i])) - 0.5) + 0.67 * v; v = Math.max(-0.999, Math.min(0.999, v)); f = 0.5 * Math.log((1 + v) / (1 - v)) + 0.5 * f; F.push(f); } return { f: F, t: A_shift(F, 1) }; } },
    cog: { n: "Center of Gravity (Ehlers)", sh: "COG", c: "osc", p: 1, ds: "Ehlers oscillator that shows turning points with almost no lag.", i: lenI(10, 2, 200), o: [["c", "COG", "#e91e63", 1.5], ["s", "Signal", "#2962ff", 1]],
      f: function (I, D) { var s = D.S("hl2"), c = s.map(function (v, i) { if (i < I.len - 1) return null; var nu = 0, de = 0; for (var j = 0; j < I.len; j++) { nu += (j + 1) * s[i - j]; de += s[i - j]; } return de ? -nu / de : null; }); return { c: c, s: A_shift(c, 1) }; } },
    rvi: { n: "Relative Vigor Index", sh: "RVGI", c: "osc", p: 1, ds: "Close vs open compared with the range: in up trends closes are higher than opens.", i: lenI(10, 1, 200), o: [["r", "RVGI", "#089981", 1.5], ["s", "Signal", "#f23645", 1]],
      f: function (I, D) { var a = A_sum(A_swma(D.C.map(function (c, i) { return c - D.O[i]; })), I.len), b = A_sum(A_swma(D.H.map(function (h, i) { return h - D.L[i]; })), I.len), r = a.map(function (v, i) { return v === null || !b[i] ? null : v / b[i]; }); return { r: r, s: A_swma(r) }; } },
    smi: { n: "Stochastic Momentum Index (SMI)", sh: "SMI", c: "osc", p: 1, ds: "Stochastic measured from the middle of the range: smoother, fewer false signals.", i: [["k", "%K length", 10, [1, 200, 1]], ["d", "%D length", 3, [1, 50, 1]], ["e", "Signal length", 3, [1, 50, 1]]],
      o: [["s", "SMI", "#2962ff", 1.5], ["g", "Signal", "#ff6d00", 1]], lv: LV([["Upper", 40], ["Lower", -40]]),
      f: function (I, D) { var h = A_hi(D.H, I.k), l = A_lo(D.L, I.k), rd = D.C.map(function (c, i) { return h[i] === null ? null : c - (h[i] + l[i]) / 2; }), dd = h.map(function (v, i) { return v === null ? null : v - l[i]; }), ar = A_ema(A_ema(rd, I.d), I.d), ad = A_ema(A_ema(dd, I.d), I.d);
        var s = ar.map(function (v, i) { return v === null || ad[i] === null ? null : ad[i] ? v / (ad[i] / 2) * 100 : 0; }); return { s: s, g: A_ema(s, I.e) }; } },
    stc: { n: "Schaff Trend Cycle (STC)", sh: "STC", c: "osc", p: 1, ds: "MACD run through a stochastic twice: fast trend signals, crosses of 25 / 75.", i: [["f", "Fast", 23, [1, 200, 1]], ["s", "Slow", 50, [2, 400, 1]], ["c", "Cycle", 10, [2, 100, 1]]], o: o1("s", "STC", "#e91e63"), lv: LV([["Upper", 75], ["Lower", 25]]),
      f: function (I, D) { var m = A_op(A_ema(D.C, I.f), A_ema(D.C, I.s), function (x, y) { return x - y; }), st = function (a) { var o = [], f1 = null, pf = null, lo = A_lo(A_nz(a), I.c), hi = A_hi(A_nz(a), I.c); for (var i = 0; i < a.length; i++) { if (a[i] === null || lo[i] === null) { o.push(null); continue; } var r = hi[i] - lo[i]; f1 = r > 0 ? (a[i] - lo[i]) / r * 100 : (f1 === null ? 50 : f1); pf = pf === null ? f1 : pf + 0.5 * (f1 - pf); o.push(pf); } return o; };
        return { s: st(st(m)) }; } },
    kdj: { n: "KDJ Indicator", sh: "KDJ", c: "osc", p: 1, ds: "Stochastic with an extra J line (3K − 2D) that reacts first. Popular in Asian markets.", i: lenI(9, 1, 200), o: [["k", "K", "#ff9800", 1], ["d", "D", "#2962ff", 1], ["j", "J", "#e91e63", 1.5]], lv: LV([["80", 80], ["20", 20]]),
      f: function (I, D) { var rsv = A_stoch(D.C, D.H, D.L, I.len), k = 50, d = 50, K = [], Dd = [], J = []; for (var i = 0; i < rsv.length; i++) { if (rsv[i] === null) { K.push(null); Dd.push(null); J.push(null); continue; } k = 2 / 3 * k + rsv[i] / 3; d = 2 / 3 * d + k / 3; K.push(k); Dd.push(d); J.push(3 * k - 2 * d); } return { k: K, d: Dd, j: J }; } },
    dem: { n: "DeMarker", sh: "DeM", c: "osc", p: 1, ds: "Compares today's high / low with yesterday's: above 0.7 overbought, below 0.3 oversold.", i: lenI(14, 1, 500), o: o1("d", "DeMarker", "#00bcd4"), lv: LV([["OB", 0.7], ["OS", 0.3]]),
      f: function (I, D) { var mx = D.H.map(function (h, i) { return i && h > D.H[i - 1] ? h - D.H[i - 1] : 0; }), mn = D.L.map(function (l, i) { return i && l < D.L[i - 1] ? D.L[i - 1] - l : 0; }), a = A_sma(mx, I.len), b = A_sma(mn, I.len); return { d: a.map(function (v, i) { return v === null || v + b[i] === 0 ? null : v / (v + b[i]); }) }; } },
    rmi: { n: "Relative Momentum Index (RMI)", sh: "RMI", c: "osc", p: 1, ds: "RSI that compares price with N bars ago instead of 1 bar: smoother trend momentum.", i: [["len", "Length", 20, [1, 500, 1]], ["m", "Momentum", 5, [1, 100, 1]]], o: o1("r", "RMI", "#7e57c2"), lv: LV([["70", 70], ["30", 30]]),
      f: function (I, D) { var u = D.C.map(function (c, i) { return i >= I.m ? Math.max(c - D.C[i - I.m], 0) : 0; }), d = D.C.map(function (c, i) { return i >= I.m ? Math.max(D.C[i - I.m] - c, 0) : 0; }), a = A_rma(u, I.len), b = A_rma(d, I.len); return { r: a.map(function (v, i) { return v === null || v + b[i] === 0 ? null : 100 * v / (v + b[i]); }) }; } },
    crsi: { n: "Connors RSI", sh: "CRSI", c: "osc", p: 1, ds: "Average of RSI(3), streak RSI and percent rank of the 1-bar change: short-term pullback timing.", i: [["r", "RSI length", 3, [1, 100, 1]], ["s", "Streak RSI length", 2, [1, 100, 1]], ["p", "Rank length", 100, [2, 500, 1]]], o: o1("c", "CRSI", "#2962ff"), lv: LV([["90", 90], ["10", 10]]),
      f: function (I, D) { var st = [], s = 0; for (var i = 0; i < D.C.length; i++) { if (i) s = D.C[i] > D.C[i - 1] ? (s > 0 ? s + 1 : 1) : D.C[i] < D.C[i - 1] ? (s < 0 ? s - 1 : -1) : 0; st.push(s); }
        var a = A_rsi(D.C, I.r), b = A_rsi(st, I.s), pr = A_prank(D.C.map(function (c, i) { return i ? 100 * (c - D.C[i - 1]) / D.C[i - 1] : null; }), I.p); return { c: a.map(function (v, i) { return v === null || b[i] === null || pr[i] === null ? null : (v + b[i] + pr[i]) / 3; }) }; } },
    lrsi: { n: "Laguerre RSI", sh: "Laguerre RSI", c: "osc", p: 1, ds: "Ehlers' fast RSI built on a Laguerre filter: 0.8 and 0.2 are the key levels.", i: [["g", "Gamma", 0.5, [0, 0.99, 0.01]]], o: o1("l", "LRSI", "#ff9800"), lv: LV([["0.8", 0.8], ["0.2", 0.2]]),
      f: function (I, D) { var g = I.g, l0 = 0, l1 = 0, l2 = 0, l3 = 0, o = []; for (var i = 0; i < D.C.length; i++) { var p0 = l0, p1 = l1, p2 = l2; l0 = (1 - g) * D.C[i] + g * l0; l1 = -g * l0 + p0 + g * l1; l2 = -g * l1 + p1 + g * l2; l3 = -g * l2 + p2 + g * l3;
          var cu = (l0 > l1 ? l0 - l1 : 0) + (l1 > l2 ? l1 - l2 : 0) + (l2 > l3 ? l2 - l3 : 0), cd = (l0 < l1 ? l1 - l0 : 0) + (l1 < l2 ? l2 - l1 : 0) + (l2 < l3 ? l3 - l2 : 0); o.push(i < 6 || cu + cd === 0 ? null : cu / (cu + cd)); } return { l: o }; } },
    div: { n: "Divergences (RSI / MACD / Stoch / CCI / OBV / MFI)", sh: "Divergence", c: "osc", p: 0, ds: "Draws regular and hidden divergences on the price chart between swing points and the chosen oscillator.", i: [["osc", "Oscillator", "rsi", [["rsi", "RSI 14"], ["macd", "MACD histogram"], ["stoch", "Stochastic 14"], ["cci", "CCI 20"], ["obv", "OBV"], ["mfi", "MFI 14"]]], ["len", "Pivot length", 5, [2, 30, 1]], ["back", "Max bars between", 60, [10, 300, 1]], ["hid", "Show hidden divergences", "yes", YN]],
      o: [["bu", "Bullish", "#089981", 1, "z"], ["be", "Bearish", "#f23645", 1, "z"], ["hb", "Hidden bullish", "#26c6da", 1, "z"], ["hs", "Hidden bearish", "#ff9800", 1, "z"]],
      f: function (I, D) { var o = I.osc === "macd" ? SDEF.macd.f({ f: 12, s: 26, g: 9, src: "close" }, D).h : I.osc === "stoch" ? A_stoch(D.C, D.H, D.L, 14) : I.osc === "cci" ? SDEF.cci.f({ len: 20 }, D).c : I.osc === "obv" ? SDEF.obv.f({}, D).o : I.osc === "mfi" ? SDEF.mfi.f({ len: 14 }, D).m : A_rsi(D.C, 14);
        var z = []; lastN(divCore(D, o, I.len, I.back), 40).forEach(function (x) { if (Math.abs(x[3]) === 2 && I.hid !== "yes") return; var c = x[3] === 1 ? "bu" : x[3] === -1 ? "be" : x[3] === 2 ? "hb" : "hs", hi = x[2];
          z.push({ k: "line", t1: D.T[x[0]], t2: D.T[x[1]], p: hi ? D.H[x[0]] : D.L[x[0]], p2: hi ? D.H[x[1]] : D.L[x[1]], c: c, w: 1.6, dash: Math.abs(x[3]) === 2 ? [4, 3] : [] }); z.push({ k: "mark", t: D.T[x[1]], p: hi ? D.H[x[1]] : D.L[x[1]], up: !hi, txt: x[4], c: c }); });
        return { _z: z }; } },
    pmo: { n: "Price Momentum Oscillator (PMO)", sh: "PMO", c: "osc", p: 1, ds: "DecisionPoint's double-smoothed rate of change with a signal line.", i: [], o: [["p", "PMO", "#2962ff", 1.5], ["s", "Signal", "#ff6d00", 1]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var r = D.C.map(function (c, i) { return i ? 100 * (c / D.C[i - 1] - 1) : null; }), p = A_ema(A_ema(r, 35).map(function (v) { return v === null ? null : v * 10; }), 20); return { p: p, s: A_ema(p, 10) }; } },
    apo: { n: "Absolute Price Oscillator (APO)", sh: "APO", c: "osc", p: 1, ds: "Difference between a fast and a slow EMA in price units.", i: [["f", "Fast", 10, [1, 500, 1]], ["s", "Slow", 21, [1, 500, 1]]], o: o1("a", "APO", "#089981"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { return { a: A_op(A_ema(D.C, I.f), A_ema(D.C, I.s), function (x, y) { return x - y; }) }; } },
    eray: { n: "Elder Ray (Bull / Bear Power)", sh: "Elder Ray", c: "osc", p: 1, ds: "High minus EMA 13 (bull power) and low minus EMA 13 (bear power).", i: lenI(13, 1, 500), o: [["b", "Bull power", "#089981", 1, "h"], ["s", "Bear power", "#f23645", 1, "h"]],
      f: function (I, D) { var e = A_ema(D.C, I.len); return { b: D.H.map(function (h, i) { return e[i] === null ? null : h - e[i]; }), s: D.L.map(function (l, i) { return e[i] === null ? null : l - e[i]; }) }; } },
    qst: { n: "Qstick", sh: "Qstick", c: "osc", p: 1, ds: "Average of close minus open: positive = buyers in control of candles.", i: lenI(8, 1, 500), o: o1("q", "Qstick", "#00bcd4"), lv: [["Zero", 0, "#787b86"]], f: function (I, D) { return { q: A_sma(D.C.map(function (c, i) { return c - D.O[i]; }), I.len) }; } },
    imi: { n: "Intraday Momentum Index (IMI)", sh: "IMI", c: "osc", p: 1, ds: "RSI built from candle bodies (close vs open) for intraday overbought / oversold.", i: lenI(14, 1, 500), o: o1("m", "IMI", "#7e57c2"), lv: LV([["70", 70], ["30", 30]]),
      f: function (I, D) { var g = A_sum(D.C.map(function (c, i) { return c > D.O[i] ? c - D.O[i] : 0; }), I.len), l = A_sum(D.C.map(function (c, i) { return c < D.O[i] ? D.O[i] - c : 0; }), I.len); return { m: g.map(function (v, i) { return v === null || v + l[i] === 0 ? null : 100 * v / (v + l[i]); }) }; } },
    cfo: { n: "Chande Forecast Oscillator", sh: "CFO", c: "osc", p: 1, ds: "Percent difference between price and its linear regression forecast.", i: lenI(14, 2, 500), o: o1("c", "CFO", "#ff9800"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var r = A_linreg(D.C, I.len); return { c: D.C.map(function (c, i) { return r[i] === null ? null : 100 * (c - r[i]) / c; }) }; } },
    aroonosc: { n: "Aroon Oscillator", sh: "Aroon Osc", c: "osc", p: 1, ds: "Aroon Up minus Aroon Down: above 0 = up trend is stronger.", i: lenI(14, 1, 500), o: o1("a", "Aroon Osc", "#2962ff"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var r = SDEF.aroon.f({ len: I.len }, D); return { a: A_op(r.u, r.d, function (x, y) { return x - y; }) }; } },
    cyber: { n: "Ehlers Cyber Cycle", sh: "Cyber Cycle", c: "osc", p: 1, ds: "Isolates the market cycle; cycle crossing its trigger marks short-term turns.", i: [["a", "Alpha", 0.07, [0.01, 1, 0.01]]], o: [["c", "Cycle", "#00bcd4", 1.5], ["t", "Trigger", "#f23645", 1]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var s = D.S("hl2"), a = I.a, sm = s.map(function (v, i) { return i < 3 ? v : (v + 2 * s[i - 1] + 2 * s[i - 2] + s[i - 3]) / 6; }), c = []; for (var i = 0; i < s.length; i++) { if (i < 7) { c.push(i < 2 ? 0 : (s[i] - 2 * s[i - 1] + s[i - 2]) / 4); continue; } c.push((1 - 0.5 * a) * (1 - 0.5 * a) * (sm[i] - 2 * sm[i - 1] + sm[i - 2]) + 2 * (1 - a) * c[i - 1] - (1 - a) * (1 - a) * c[i - 2]); }
        return { c: c.map(function (v, i) { return i < 10 ? null : v; }), t: A_shift(c, 1).map(function (v, i) { return i < 10 ? null : v; }) }; } },
    roof: { n: "Ehlers Roofing Filter", sh: "Roofing", c: "osc", p: 1, ds: "High-pass then Super Smoother: keeps only the tradable swings between 10 and 48 bars.", i: [["hp", "High-pass period", 48, [5, 500, 1]], ["ss", "Smoother period", 10, [2, 100, 1]]], o: o1("r", "Roofing", "#ab47bc"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var h = A_hp2(D.C, I.hp), r = A_ss(h, I.ss); return { r: r.map(function (v, i) { return i < I.hp / 2 ? null : v; }) }; } },
    pdist: { n: "Price Distance from MA (%)", sh: "Dist MA %", c: "osc", p: 1, ds: "How far price is stretched from its moving average, in percent: extremes often snap back.", i: [["len", "MA length", 50, [1, 1000, 1]], ["t", "Type", "EMA", MAT2]], o: o1("d", "Distance %", "#ff5722"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var m = MA2(I.t, D.C, I.len); return { d: D.C.map(function (c, i) { return m[i] === null ? null : 100 * (c - m[i]) / m[i]; }) }; } },
    ac: { n: "Accelerator Oscillator (AC)", sh: "AC", c: "bw", p: 1, ds: "Bill Williams: Awesome Oscillator minus its 5-bar average. Shows acceleration before momentum changes.", i: [], o: [["a", "AC", "#089981", 1, "h"]],
      f: function (I, D) { var s = D.S("hl2"), ao = A_op(A_sma(s, 5), A_sma(s, 34), function (x, y) { return x - y; }); return { a: A_op(ao, A_sma(ao, 5), function (x, y) { return x - y; }) }; }, hc: "ao" },
    gator: { n: "Gator Oscillator", sh: "Gator", c: "bw", p: 1, ds: "Bill Williams: distance between the Alligator lines. Growing bars = the gator is eating (trend).", i: [], o: [["u", "Upper", "#089981", 1, "h"], ["d", "Lower", "#f23645", 1, "h"]],
      f: function (I, D) { var r = SDEF.alli.f({ j: 13, t: 8, l: 5 }, D); return { u: A_op(r.j, r.t, function (x, y) { return Math.abs(x - y); }), d: A_op(r.t, r.l, function (x, y) { return -Math.abs(x - y); }) }; },
      hc: function (v, i, s) { var r = stRes[s.u], a = r && (v >= 0 ? r.u : r.d), p = a && i ? a[i - 1] : null; return p === null || Math.abs(v) >= Math.abs(p) ? "#089981" : "#f23645"; } },
    fract: { n: "Williams Fractals", sh: "Fractals", c: "bw", p: 0, ds: "Bill Williams: a high with 2 lower highs on each side (up fractal) or the opposite (down fractal).", i: [["len", "Periods", 2, [1, 20, 1]], ["keep", "Show last", 100, [5, 1000, 1]]], o: [["u", "Up fractal", "#f23645", 1, "z"], ["d", "Down fractal", "#089981", 1, "z"]],
      f: function (I, D) { var z = []; for (var i = I.len; i < D.C.length - I.len; i++) { if (pivH(D.H, I.len, i)) z.push({ k: "mark", t: D.T[i], p: D.H[i], up: false, txt: "", c: "u" }); if (pivL(D.L, I.len, i)) z.push({ k: "mark", t: D.T[i], p: D.L[i], up: true, txt: "", c: "d" }); } return { _z: lastN(z, I.keep) }; } },
    mfibw: { n: "Market Facilitation Index (BW MFI)", sh: "BW MFI", c: "bw", p: 1, ds: "Bill Williams: price range per unit of volume. Rising MFI with rising volume = green (trend continues).", i: [], o: [["m", "MFI", "#2962ff", 1, "h"]],
      f: function (I, D) { return { m: D.H.map(function (h, i) { return D.V[i] ? (h - D.L[i]) / D.V[i] * 1e4 : null; }) }; },
      hc: function (v, i, s) { var r = stRes[s.u], p = r && i ? r.m[i - 1] : null, V = D_last ? D_last.V : null; if (p === null || !V) return "#787b86"; var mu = v > p, vu = V[i] > V[i - 1]; return mu && vu ? "#089981" : !mu && !vu ? "#795548" : mu ? "#2962ff" : "#e91e63"; } },

    /* ---------- volume ---------- */
    nvi: { n: "Negative Volume Index (NVI)", sh: "NVI", c: "vol", p: 1, ds: "Changes only on quiet (lower volume) days, where 'smart money' is said to act.", i: [["len", "Signal EMA", 255, [1, 1000, 1]]], o: [["n", "NVI", "#2962ff", 1.5], ["s", "Signal", "#ff6d00", 1]],
      f: function (I, D) { var v = 1000, o = [v]; for (var i = 1; i < D.C.length; i++) { if (D.V[i] < D.V[i - 1]) v += (D.C[i] - D.C[i - 1]) / D.C[i - 1] * v; o.push(v); } return { n: o, s: A_ema(o, I.len) }; } },
    pvi: { n: "Positive Volume Index (PVI)", sh: "PVI", c: "vol", p: 1, ds: "Changes only on busy (higher volume) days, where the crowd is active.", i: [["len", "Signal EMA", 255, [1, 1000, 1]]], o: [["n", "PVI", "#2962ff", 1.5], ["s", "Signal", "#ff6d00", 1]],
      f: function (I, D) { var v = 1000, o = [v]; for (var i = 1; i < D.C.length; i++) { if (D.V[i] > D.V[i - 1]) v += (D.C[i] - D.C[i - 1]) / D.C[i - 1] * v; o.push(v); } return { n: o, s: A_ema(o, I.len) }; } },
    eom: { n: "Ease of Movement", sh: "EOM", c: "vol", p: 1, ds: "How easily price moves per unit of volume: high positive = price rises with little effort.", i: lenI(14, 1, 500), o: o1("e", "EOM", "#43a047"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var s = D.S("hl2"); return { e: A_sma(s.map(function (v, i) { return i && D.V[i] ? 10000 * (v - s[i - 1]) * (D.H[i] - D.L[i]) / D.V[i] : 0; }), I.len) }; } },
    kvo: { n: "Klinger Volume Oscillator", sh: "KVO", c: "vol", p: 1, ds: "Long-term money flow with short-term sensitivity: KVO crossing its signal shows flow changes.", i: [["f", "Fast", 34, [1, 500, 1]], ["s", "Slow", 55, [2, 500, 1]], ["g", "Signal", 13, [1, 200, 1]]], o: [["k", "KVO", "#2962ff", 1.5], ["s", "Signal", "#43a047", 1]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var s = D.S("hlc3"), sv = s.map(function (v, i) { return i && v - s[i - 1] >= 0 ? D.V[i] : -D.V[i]; }), k = A_op(A_ema(sv, I.f), A_ema(sv, I.s), function (x, y) { return x - y; }); return { k: k, s: A_ema(k, I.g) }; } },
    vosc: { n: "Volume Oscillator", sh: "Vol Osc", c: "vol", p: 1, ds: "Fast vs slow volume average in percent: rising = participation is growing.", i: [["f", "Short", 5, [1, 500, 1]], ["s", "Long", 10, [2, 500, 1]]], o: o1("v", "Vol Osc", "#ff9800"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var a = A_ema(D.V, I.f), b = A_ema(D.V, I.s); return { v: a.map(function (x, i) { return x === null || !b[i] ? null : 100 * (x - b[i]) / b[i]; }) }; } },
    vroc: { n: "Volume Rate of Change", sh: "VROC", c: "vol", p: 1, ds: "Percent change of volume over N bars.", i: lenI(14, 1, 500), o: o1("v", "VROC", "#00bcd4"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { return { v: D.V.map(function (v, i) { return i >= I.len && D.V[i - I.len] ? 100 * (v - D.V[i - I.len]) / D.V[i - I.len] : null; }) }; } },
    tmf: { n: "Twiggs Money Flow", sh: "TMF", c: "vol", p: 1, ds: "Improved Chaikin Money Flow using true range: above 0 = accumulation.", i: lenI(21, 1, 500), o: o1("t", "TMF", "#089981"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var ad = D.C.map(function (c, i) { if (!i) return 0; var th = Math.max(D.H[i], D.C[i - 1]), tl = Math.min(D.L[i], D.C[i - 1]), r = th - tl; return r ? ((c - tl) - (th - c)) / r * D.V[i] : 0; }), a = A_rma(ad, I.len), b = A_rma(D.V, I.len); return { t: a.map(function (v, i) { return v === null || !b[i] ? null : v / b[i]; }) }; } },
    vfi: { n: "Volume Flow Indicator (VFI)", sh: "VFI", c: "vol", p: 1, ds: "Volume Flow Indicator by Markos Katsanos (LazyBear version): money flowing in (above 0) or out (below 0), using price moves bigger than normal noise and capped volume. Signal = EMA; histogram = VFI minus signal. Forex volume is tick volume.",
      i: [["len", "VFI length", 130, [2, 1000, 1]], ["co", "Coefficient", 0.2, [0.01, 2, 0.01]], ["vc", "Max volume cut-off", 2.5, [0.1, 20, 0.1]], ["sig", "Signal length", 5, [1, 100, 1]], ["sm", "Smooth VFI (SMA 3)", "no", YN], ["hist", "Show histogram", "yes", YN]],
      o: [["v", "VFI", "#2962ff", 1.5], ["s", "Signal (EMA)", "#ff9800", 1], ["h", "Histogram", "#26a69a", 1, "h"]], lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var n = D.C.length, ty = D.S("hlc3"), inter = ty.map(function (v, i) { return i && v > 0 && ty[i - 1] > 0 ? Math.log(v) - Math.log(ty[i - 1]) : null; }),
          sd = A_std(inter.map(function (v) { return v === null ? 0 : v; }), 30), va = A_shift(A_sma(D.V, I.len), 1), vcp = [];
        for (var i = 0; i < n; i++) { if (!i || sd[i] === null || va[i] === null) { vcp.push(0); continue; } var cut = I.co * sd[i] * D.C[i], vmax = va[i] * I.vc, vc = Math.min(D.V[i], vmax), mf = ty[i] - ty[i - 1]; vcp.push(mf > cut ? vc : mf < -cut ? -vc : 0); }
        var sm = A_sum(vcp, I.len), v = sm.map(function (x, i) { return x === null || !va[i] ? null : x / va[i]; }); if (I.sm === "yes") v = A_sma(v, 3);
        var e = A_ema(v, I.sig); return { v: v, s: e, h: I.hist === "yes" ? v.map(function (x, i) { return x === null || e[i] === null ? null : x - e[i]; }) : v.map(function () { return null; }) }; } },
    vzo: { n: "Volume Zone Oscillator", sh: "VZO", c: "vol", p: 1, ds: "Volume signed by price direction: above +40 bullish zone, below −40 bearish zone.", i: lenI(14, 1, 500), o: o1("v", "VZO", "#e91e63"), lv: LV([["60", 60], ["40", 40], ["0", 0], ["-40", -40], ["-60", -60]]),
      f: function (I, D) { var r = D.V.map(function (v, i) { return i && D.C[i] < D.C[i - 1] ? -v : v; }), a = A_ema(r, I.len), b = A_ema(D.V, I.len); return { v: a.map(function (x, i) { return x === null || !b[i] ? null : 100 * x / b[i]; }) }; } },
    cvd: { n: "Cumulative Volume Delta (estimated)", sh: "CVD", c: "vol", p: 1, ds: "Buying minus selling volume estimated from where each candle closes in its range; resets every day.", i: [], o: o1("c", "CVD", "#26a69a"),
      f: function (I, D) { var s = 0, d0 = null; return { c: D.C.map(function (c, i) { var d = fxDay(D.T[i]); if (d !== d0) { d0 = d; s = 0; } var r = D.H[i] - D.L[i]; s += r ? D.V[i] * ((c - D.L[i]) - (D.H[i] - c)) / r : 0; return s; }) }; } },
    avwap: { n: "VWAP Daily / Weekly / Monthly + bands", sh: "VWAP D/W/M", c: "vol", p: 0, ds: "Volume weighted average price anchored to the start of the day, week or month, with ±1 and ±2 deviation bands.", i: [["per", "Anchor", "W", PERS], ["k1", "Band 1", 1, [0, 10, 0.1]], ["k2", "Band 2", 2, [0, 10, 0.1]]],
      o: [["v", "VWAP", "#e91e63", 2], ["u1", "+1", "#43a047", 1], ["l1", "−1", "#43a047", 1], ["u2", "+2", "#787b86", 1], ["l2", "−2", "#787b86", 1]],
      f: function (I, D) { var s = D.S("hlc3"), r = { v: [], u1: [], l1: [], u2: [], l2: [] }, pv = 0, vv = 0, p2 = 0, k0 = null;
        for (var i = 0; i < s.length; i++) { var k = periodOf(D.T[i], I.per); if (k !== k0) { k0 = k; pv = vv = p2 = 0; } var v = D.V[i] || 1; pv += s[i] * v; vv += v; p2 += s[i] * s[i] * v; var m = pv / vv, sd = Math.sqrt(Math.max(0, p2 / vv - m * m)); r.v.push(m); r.u1.push(I.k1 ? m + I.k1 * sd : null); r.l1.push(I.k1 ? m - I.k1 * sd : null); r.u2.push(I.k2 ? m + I.k2 * sd : null); r.l2.push(I.k2 ? m - I.k2 * sd : null); }
        return r; } },
    chosc: { n: "Chaikin Oscillator", sh: "Chaikin Osc", c: "vol", p: 1, ds: "MACD of the Accumulation / Distribution line: momentum of money flow.", i: [["f", "Fast", 3, [1, 100, 1]], ["s", "Slow", 10, [2, 200, 1]]], o: o1("c", "Chaikin Osc", "#e91e63"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var a = SDEF.ad.f({}, D).a; return { c: A_op(A_ema(a, I.f), A_ema(a, I.s), function (x, y) { return x - y; }) }; } },

    /* ---------- volatility ---------- */
    natr: { n: "Normalized ATR (%)", sh: "NATR", c: "vola", p: 1, ds: "ATR as a percent of price, so you can compare volatility across symbols.", i: lenI(14, 1, 500), o: o1("n", "NATR %", "#b71c1c"), f: function (I, D) { var a = A_rma(A_tr(D), I.len); return { n: a.map(function (v, i) { return v === null ? null : 100 * v / D.C[i]; }) }; } },
    atrb: { n: "ATR Bands", sh: "ATR Bands", c: "vola", p: 0, ds: "Close ± ATR × multiplier: a quick guide for stop loss and target distance.", i: [["len", "ATR length", 14, [1, 500, 1]], ["m", "Multiplier", 2, [0.1, 20, 0.1]]], o: [["u", "Upper", "#f23645", 1], ["l", "Lower", "#089981", 1]],
      f: function (I, D) { var a = A_rma(A_tr(D), I.len); return { u: a.map(function (v, i) { return v === null ? null : D.C[i] + I.m * v; }), l: a.map(function (v, i) { return v === null ? null : D.C[i] - I.m * v; }) }; } },
    starc: { n: "STARC Bands", sh: "STARC", c: "vola", p: 0, ds: "Stoller bands: SMA 6 ± 2 × ATR 15. Price near the outer band = poor reward-to-risk to chase.", i: [["len", "SMA length", 6, [1, 500, 1]], ["atr", "ATR length", 15, [1, 500, 1]], ["m", "Multiplier", 2, [0.1, 10, 0.1]]], o: [["m", "Middle", "#ff6d00", 1], ["u", "Upper", "#2962ff", 1], ["l", "Lower", "#2962ff", 1]],
      f: function (I, D) { var m = A_sma(D.C, I.len), a = A_rma(A_tr(D), I.atr); return { m: m, u: A_op(m, a, function (x, y) { return x + I.m * y; }), l: A_op(m, a, function (x, y) { return x - I.m * y; }) }; } },
    rvix: { n: "Relative Volatility Index", sh: "RVI (vol)", c: "vola", p: 1, ds: "RSI of standard deviation: above 50 volatility is rising with up moves.", i: [["len", "Std dev length", 10, [2, 500, 1]], ["s", "Smoothing", 14, [1, 500, 1]]], o: o1("r", "RVI", "#7e57c2"), lv: LV([["Middle", 50]]),
      f: function (I, D) { var sd = A_std(D.C, I.len), u = sd.map(function (v, i) { return v === null || !i ? null : D.C[i] > D.C[i - 1] ? v : 0; }), d = sd.map(function (v, i) { return v === null || !i ? null : D.C[i] < D.C[i - 1] ? v : 0; }), a = A_ema(u, I.s), b = A_ema(d, I.s); return { r: a.map(function (x, i) { return x === null || b[i] === null || x + b[i] === 0 ? null : 100 * x / (x + b[i]); }) }; } },
    mass: { n: "Mass Index", sh: "Mass", c: "vola", p: 1, ds: "Range expansion: a bulge above 27 then drop below 26.5 warns of a trend reversal.", i: lenI(25, 2, 500), o: o1("m", "Mass", "#ff5722"), lv: LV([["27", 27], ["26.5", 26.5]]),
      f: function (I, D) { var r = D.H.map(function (h, i) { return h - D.L[i]; }), e1 = A_ema(r, 9), e2 = A_ema(e1, 9); return { m: A_sum(A_op(e1, e2, function (x, y) { return y ? x / y : null; }), I.len) }; } },
    ulcer: { n: "Ulcer Index", sh: "Ulcer", c: "vola", p: 1, ds: "Measures depth and length of drawdowns: risk you would have felt holding the market.", i: lenI(14, 2, 500), o: o1("u", "Ulcer", "#795548"),
      f: function (I, D) { var h = A_hi(D.C, I.len), dd = D.C.map(function (c, i) { return h[i] === null ? null : Math.pow(100 * (c - h[i]) / h[i], 2); }); return { u: A_sma(dd, I.len).map(function (v) { return v === null ? null : Math.sqrt(v); }) }; } },
    chvol: { n: "Chaikin Volatility", sh: "Chaikin Vol", c: "vola", p: 1, ds: "Rate of change of the average high-low range: rising = volatility expanding.", i: lenI(10, 1, 500), o: o1("c", "Chaikin Vol", "#00bcd4"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var e = A_ema(D.H.map(function (h, i) { return h - D.L[i]; }), I.len); return { c: e.map(function (v, i) { return i >= I.len && v !== null && e[i - I.len] ? 100 * (v - e[i - I.len]) / e[i - I.len] : null; }) }; } },
    bb2: { n: "Double Bollinger Bands (1 and 2 SD)", sh: "Double BB", c: "vola", p: 0, ds: "Kathy Lien's setup: price between the 1 and 2 SD bands = strong trend zone; inside 1 SD = no trend.", i: [["len", "Length", 20, [1, 500, 1]]], o: [["m", "Basis", "#ff6d00", 1], ["u2", "+2 SD", "#2962ff", 1], ["u1", "+1 SD", "#26c6da", 1], ["l1", "−1 SD", "#26c6da", 1], ["l2", "−2 SD", "#2962ff", 1]],
      f: function (I, D) { var m = A_sma(D.C, I.len), s = A_std(D.C, I.len), b = function (k) { return A_op(m, s, function (x, y) { return x + k * y; }); }; return { m: m, u2: b(2), u1: b(1), l1: b(-1), l2: b(-2) }; } },
    seb: { n: "Standard Error Bands", sh: "SE Bands", c: "vola", p: 0, ds: "Linear regression line with bands of 2 standard errors: tight bands = strong steady trend.", i: [["len", "Length", 21, [3, 500, 1]], ["m", "Multiplier", 2, [0.1, 10, 0.1]]], o: [["m", "Regression", "#2962ff", 1.5], ["u", "Upper", "#787b86", 1], ["l", "Lower", "#787b86", 1]],
      f: function (I, D) { var n = I.len, r = A_linreg(D.C, n), se = D.C.map(function (c, i) { if (r[i] === null) return null; var sl = A_slope(D.C.slice(i - n + 1, i + 1), n)[n - 1], e = 0; for (var j = 0; j < n; j++) e += Math.pow(D.C[i - n + 1 + j] - (r[i] - sl * (n - 1 - j)), 2); return Math.sqrt(e / (n - 2)); });
        return { m: r, u: A_op(r, se, function (x, y) { return x + I.m * y; }), l: A_op(r, se, function (x, y) { return x - I.m * y; }) }; } },

    /* ---------- statistics ---------- */
    zsc: { n: "Z-Score", sh: "Z-Score", c: "stats", p: 1, ds: "How many standard deviations price is from its average: beyond ±2 is statistically stretched.", i: lenS(20), o: o1("z", "Z", "#2962ff"), lv: LV([["+2", 2], ["0", 0], ["-2", -2]]),
      f: function (I, D) { var s = D.S(I.src), m = A_sma(s, I.len), sd = A_std(s, I.len); return { z: s.map(function (v, i) { return m[i] === null || !sd[i] ? null : (v - m[i]) / sd[i]; }) }; } },
    sdev: { n: "Standard Deviation", sh: "StdDev", c: "stats", p: 1, ds: "Spread of prices around their average: rising = volatility rising.", i: lenS(20), o: o1("s", "StdDev", "#ff9800"), f: function (I, D) { return { s: A_std(D.S(I.src), I.len) }; } },
    lrs: { n: "Linear Regression Slope", sh: "LR Slope", c: "stats", p: 1, ds: "Slope of the best-fit line: above 0 = up trend, size = trend speed.", i: lenS(20), o: o1("s", "Slope", "#089981"), lv: [["Zero", 0, "#787b86"]], f: function (I, D) { return { s: A_slope(D.S(I.src), I.len) }; } },
    corr: { n: "Trend Strength (correlation with time)", sh: "Trend R", c: "stats", p: 1, ds: "Correlation of price with time: +1 = perfect up trend, −1 = perfect down trend, 0 = no trend.", i: lenS(20), o: o1("r", "R", "#7e57c2"), lv: LV([["+0.8", 0.8], ["0", 0], ["-0.8", -0.8]]),
      f: function (I, D) { return { r: A_corr(D.S(I.src), D.C.map(function (c, i) { return i; }), I.len) }; } },
    prank: { n: "Percent Rank", sh: "% Rank", c: "stats", p: 1, ds: "Where today's price sits among the last N prices (0–100).", i: lenS(50), o: o1("p", "% Rank", "#00bcd4"), lv: LV([["80", 80], ["20", 20]]), f: function (I, D) { return { p: A_prank(D.S(I.src), I.len) }; } },
    corrsym: { n: "Autocorrelation (lag 1)", sh: "AutoCorr", c: "stats", p: 1, ds: "Correlation of returns with the previous bar's return: positive = moves tend to continue, negative = they reverse.", i: lenI(50, 5, 500), o: o1("a", "AutoCorr", "#e91e63"), lv: [["Zero", 0, "#787b86"]],
      f: function (I, D) { var r = D.C.map(function (c, i) { return i ? c - D.C[i - 1] : null; }); return { a: A_corr(r, A_shift(r, 1), I.len) }; } },

    /* ---------- extra ICT / levels ---------- */
    ict_ar: { n: "ICT Asian Range + breakout levels", sh: "Asian Range", c: "ict", p: 0, ds: "High and low of the Asian session (20:00–00:00 New York) extended into London: London often sweeps one side first.", i: [["keep", "Days to show", 5, [1, 30, 1]]], o: [["b", "Asian range", "#7e57c2", 1, "z"], ["l", "Range levels", "#7e57c2", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var b = sessZ(D, "America/New_York", 1200, 0, "b", "Asian Range", I.keep), z = []; b.forEach(function (x) { z.push(x); z.push({ k: "line", t1: x.t2, t2: x.t2 + 12 * 3600, p: x.p1, c: "l", dash: [4, 3], txt: "Asia High" }); z.push({ k: "line", t1: x.t2, t2: x.t2 + 12 * 3600, p: x.p2, c: "l", dash: [4, 3], txt: "Asia Low" }); }); return { _z: z }; } },
    crt: { n: "CRT – Candle Range Theory (+ MTF)", sh: "CRT", nmOnly: 1, c: "ict", p: 0, ds: "Candle 1 makes the range (CRH / CRL). Candle 2 sweeps one side with a wick and CLOSES back inside the range: CRT Buy after a low sweep (target CRH), CRT Sell after a high sweep (target CRL). Default: higher timeframe CRT (Auto = 1H / 4H / Daily / Weekly) drawn on your lower chart (MTF); choose Every CRT on this chart or Both in settings. A results table shows how the last 100 setups did (target CRH/CRL and 50%, SL = sweep wick); for the higher timeframe it loads extra history so it can count 100 setups. Education only, not a signal service.",
      i: [["mode", "Show", "htf", [["htf", "Higher timeframe CRT (MTF)"], ["ctf", "Every CRT on this chart"], ["both", "Both"]]], ["htf", "Higher timeframe", "auto", [["auto", "Auto"], ["1H", "1 hour"], ["4H", "4 hours"], ["D", "Daily"], ["W", "Weekly"]]], ["keep", "CRTs to show (this chart)", 100, [1, 1000, 1]], ["hkeep", "CRTs to show (higher TF)", 20, [1, 300, 1]], ["mid", "Show 50% level", "yes", YN], ["ext", "Max line length (candles)", 20, [1, 300, 1]], ["res", "Results table", "auto", [["auto", "Auto (small on phone)"], ["full", "Full table"], ["mini", "Small (one line)"], ["no", "Off"]]], ["rn", "Results: last N setups", 100, [10, 1000, 1]]],
      o: [["bu", "CRT Buy (low sweep)", "#089981", 1, "z"], ["be", "CRT Sell (high sweep)", "#f23645", 1, "z"], ["md", "50% level", "#787b86", 1, "z"], ["hb", "HTF CRT Buy", "#2962ff", 1.5, "z"], ["hs", "HTF CRT Sell", "#ff6d00", 1.5, "z"]],
      f: function (I, D) { var n = D.C.length, z = []; if (n < 3) return {};
        var bars = function (per) { var P = [], cur = null, sec = per === "1H" ? 3600 : per === "4H" ? 14400 : 0;
          for (var i = 0; i < n; i++) { var k = sec ? Math.floor((nyT(D.T[i]) + 7 * 3600) / sec) : periodOf(D.T[i], per);
            if (!cur || cur.k !== k) { cur = { k: k, a: i, b: i, h: D.H[i], l: D.L[i], c: D.C[i] }; P.push(cur); } else { cur.b = i; cur.h = Math.max(cur.h, D.H[i]); cur.l = Math.min(cur.l, D.L[i]); cur.c = D.C[i]; } }
          return P; };
        var scan = function (B, done, keep, cb, cs, tag, w, extB) { var out = [];
          for (var k = 1; k < B.length; k++) { if (k === B.length - 1 && !done) break; var R = B[k - 1], S = B[k];
            var lo = S.l < R.l && S.c > R.l && S.c < R.h && S.h <= R.h, hi = S.h > R.h && S.c < R.h && S.c > R.l && S.l >= R.l; if (!lo && !hi) continue;
            var tgt = lo ? R.h : R.l, hitI = -1;
            for (var j = S.b + 1; j < n && j <= S.b + extB; j++) if (lo ? D.H[j] >= tgt : D.L[j] <= tgt) { hitI = j; break; }
            var end = hitI >= 0 ? hitI : Math.min(n - 1, S.b + extB);
            out.push({ R: R, S: S, lo: lo, end: end, hit: hitI >= 0 }); }
          var L = lastN(out, keep); L.forEach(function (x, q) { var c = x.lo ? cb : cs, t1 = D.T[x.R.a], t2 = tEnd(D, x.end), lb = q >= L.length - 3;
            z.push({ k: "line", t1: t1, t2: t2, p: x.R.h, c: c, w: w, dash: x.lo ? [] : [4, 3], txt: lb ? tag + "CRH" + (x.lo && x.hit ? " ✓" : "") : "" });
            z.push({ k: "line", t1: t1, t2: t2, p: x.R.l, c: c, w: w, dash: x.lo ? [4, 3] : [], txt: lb ? tag + "CRL" + (!x.lo && x.hit ? " ✓" : "") : "" });
            if (I.mid === "yes") z.push({ k: "line", t1: t1, t2: t2, p: (x.R.h + x.R.l) / 2, c: "md", dash: [2, 3], txt: lb ? tag + "50%" : "" });
            var si = x.lo ? x.S.a + D.L.slice(x.S.a, x.S.b + 1).indexOf(x.S.l) : x.S.a + D.H.slice(x.S.a, x.S.b + 1).indexOf(x.S.h);
            z.push({ k: "mark", t: D.T[si], p: x.lo ? D.L[si] : D.H[si], up: x.lo, txt: tag + "CRT" + (lb ? (x.lo ? " Buy" : " Sell") : ""), c: c }); }); return out; };
        var tbls = 0, stats = function (out, title, src) { if (I.res === "no") return; src = src || { H: D.H, L: D.L, n: n }; var SH = src.H, SL = src.L, sn = src.n, L = lastN(out, I.rn), w = 0, l = 0, op = 0, w5 = 0, l5 = 0, bw = 0, bl = 0, sw = 0, sl2 = 0, net = 0, rrS = 0;
          L.forEach(function (x) { var en = x.S.c, sl = x.lo ? x.S.l : x.S.h, tp = x.lo ? x.R.h : x.R.l, md = (x.R.h + x.R.l) / 2, rk = Math.abs(en - sl), rr = rk ? Math.abs(tp - en) / rk : 0, r = 0, r5 = 0, ok5 = x.lo ? en < md : en > md;
            for (var j = x.S.b + 1; j < sn && (!r || (ok5 && !r5)); j++) { var hs = x.lo ? SL[j] <= sl : SH[j] >= sl, ht = x.lo ? SH[j] >= tp : SL[j] <= tp, hm = x.lo ? SH[j] >= md : SL[j] <= md;
              if (!r) r = hs ? -1 : ht ? 1 : 0; if (ok5 && !r5) r5 = hs ? -1 : hm ? 1 : 0; }
            if (r > 0) { w++; net += rr; rrS += rr; if (x.lo) bw++; else sw++; } else if (r < 0) { l++; net -= 1; rrS += rr; if (x.lo) bl++; else sl2++; } else op++;
            if (r5 > 0) w5++; else if (r5 < 0) l5++; });
          var pc = function (a, b) { return a + b ? Math.round(a / (a + b) * 100) + "%" : "–"; }, cc = function (a, b) { return a + b ? (a / (a + b) >= 0.5 ? "#089981" : "#f23645") : null; };
          z.push({ k: "tbl", slot: tbls++, rows: [[title + " · last " + L.length + " setups", "", null, 1], ["Target CRH/CRL", w + " won / " + l + " lost  " + pc(w, l), cc(w, l)], ["Target 50%", w5 + " won / " + l5 + " lost  " + pc(w5, l5), cc(w5, l5)], ["Buy / Sell", pc(bw, bl) + " / " + pc(sw, sl2), null], ["Avg R:R (CRH/CRL)", w + l ? (rrS / (w + l)).toFixed(2) : "–", null], ["Net result", (net >= 0 ? "+" : "") + net.toFixed(1) + " R", net >= 0 ? "#089981" : "#f23645"], ["Still open", String(op), null], ["SL = sweep wick · entry = CRT candle close · past ≠ future", "", null, 2]], rm: I.res, mini: [title + " · " + L.length, "CRH " + pc(w, l), cc(w, l), "50% " + pc(w5, l5), cc(w5, l5), (net >= 0 ? "+" : "") + net.toFixed(1) + "R", net >= 0 ? "#089981" : "#f23645"] }); };
        var hO = null, cO = null, hT = "";
        if (I.mode !== "htf") cO = scan(D.C.map(function (c, i) { return { a: i, b: i, h: D.H[i], l: D.L[i], c: c }; }), false, I.keep, "bu", "be", "", 1, I.ext);
        if (I.mode !== "ctf") { var H = I.htf, s0 = tf[1];
          if (H === "auto") H = s0 <= 300 ? "1H" : s0 <= 1800 ? "4H" : s0 <= 14400 ? "D" : "W";
          var hs = { "1H": 3600, "4H": 14400, D: 86400, W: 604800 }[H];
          if (hs > s0) { var B = bars(H), per = Math.max(1, Math.round(hs / s0)); hO = scan(B, false, I.hkeep, "hb", "hs", H + " ", 1.8, per * 3); hT = H; } else z.push({ k: "note", txt: "CRT: pick a higher timeframe than this chart (or Every CRT on this chart) in settings." }); }
        if (hO) { var hb = I.res === "yes" ? crtHist(hT) : null, used = false;
          if (hb && hb.length > 30) { var HB = hb.map(function (b, i) { return { a: i, b: i, h: b[2], l: b[3], c: b[4] }; }), hO2 = [];
            for (var k2 = 1; k2 < HB.length - 1; k2++) { var R2 = HB[k2 - 1], S2 = HB[k2], lo2 = S2.l < R2.l && S2.c > R2.l && S2.c < R2.h && S2.h <= R2.h, hi2 = S2.h > R2.h && S2.c < R2.h && S2.c > R2.l && S2.l >= R2.l; if (lo2 || hi2) hO2.push({ R: R2, S: S2, lo: lo2 }); }
            if (hO2.length > hO.length) { stats(hO2, "CRT " + hT + " (history)", { H: HB.map(function (b) { return b.h; }), L: HB.map(function (b) { return b.l; }), n: HB.length }); used = true; } }
          if (!used) stats(hO, "CRT " + hT); }
        if (cO) stats(cO, "CRT this chart");
        return { _z: z }; } },
    orb: { n: "Opening Range Breakout (ORB)", sh: "ORB", c: "ict", p: 0, ds: "High and low of the first minutes after the chosen open (New York time), extended for the day.", i: [["st", "Open (NY time)", "570", [["570", "09:30 New York (stocks)"], ["480", "08:00 New York (Gold / forex)"], ["180", "03:00 New York (London open)"]]], ["min", "Range minutes", 15, [1, 240, 1]], ["keep", "Days to show", 5, [1, 30, 1]]],
      o: [["b", "Opening range", "#ff9800", 1, "z"], ["l", "Levels", "#ff9800", 1, "z"]],
      f: function (I, D) { if (!smallTf()) return {}; var s0 = +I.st, b = sessZ(D, "America/New_York", s0, s0 + I.min, "b", "ORB", I.keep), z = []; b.forEach(function (x) { z.push(x); z.push({ k: "line", t1: x.t2, t2: x.t2 + 6 * 3600, p: x.p1, c: "l", dash: [4, 3], txt: "ORB High" }); z.push({ k: "line", t1: x.t2, t2: x.t2 + 6 * 3600, p: x.p2, c: "l", dash: [4, 3], txt: "ORB Low" }); }); return { _z: z }; } },
    todhl: { n: "Today's High / Low / Mid", sh: "Today H/L", c: "snd", p: 0, ds: "Live high, low and 50% of the current trading day.", i: [], o: [["h", "High", "#f23645", 1, "z"], ["m", "Mid", "#787b86", 1, "z"], ["l", "Low", "#089981", 1, "z"]],
      f: function (I, D) { var P = periods(D, "D"); if (!P.length) return {}; var c = P[P.length - 1], t = D.T[c.a]; return { _z: [{ k: "line", t1: t, t2: null, p: c.h, c: "h", txt: "Today High" }, { k: "line", t1: t, t2: null, p: (c.h + c.l) / 2, c: "m", dash: [3, 3], txt: "50%" }, { k: "line", t1: t, t2: null, p: c.l, c: "l", txt: "Today Low" }] }; } },
    htfc: { n: "Higher Timeframe Candles (boxes)", sh: "HTF Candles", c: "snd", p: 0, ds: "Draws the 1H, 4H or daily candles as boxes behind your chart: top-down analysis on one screen.", i: [["per", "Timeframe", "240", [["60", "1 hour"], ["240", "4 hours"], ["D", "Daily"], ["W", "Weekly"]]], ["keep", "Candles to show", 30, [2, 300, 1]]], o: [["u", "Up candle", "#089981", 1, "z"], ["d", "Down candle", "#f23645", 1, "z"]],
      f: function (I, D) { var per = I.per === "D" || I.per === "W" ? I.per : +I.per; if (typeof per === "number" && per * 60 <= tf[1]) return {}; var G = [], cur = null;
        for (var i = 0; i < D.C.length; i++) { var k = htfBucket(D.T[i], per); if (!cur || cur.k !== k) { cur = { k: k, a: i, b: i, o: D.O[i], h: D.H[i], l: D.L[i], c: D.C[i] }; G.push(cur); } else { cur.b = i; cur.h = Math.max(cur.h, D.H[i]); cur.l = Math.min(cur.l, D.L[i]); cur.c = D.C[i]; } }
        var z = []; lastN(G, I.keep).forEach(function (g) { var c = g.c >= g.o ? "u" : "d"; z.push(boxZ(D, g.a, g.b, g.h, g.l, c, "", { a: 0.04 })); z.push(boxZ(D, g.a, g.b, Math.max(g.o, g.c), Math.min(g.o, g.c), c, "", { a: 0.14 })); }); return { _z: z }; } },

    /* ---------- candlestick patterns ---------- */
    cdl_all: cdlDef("all", "All Patterns", "Every pattern below on one chart: engulfing, hammer, stars, doji, harami, tweezers, pin bars and more."),
    cdl_engulf: cdlDef("engulf", "Engulfing", "Second candle's body swallows the first one's body: strong reversal sign at key levels."),
    cdl_hammer: cdlDef("hammer", "Hammer", "Long lower wick after a fall: sellers were rejected."),
    cdl_hang: cdlDef("hang", "Hanging Man", "Hammer shape after a rise: warning that buyers are tiring."),
    cdl_shoot: cdlDef("shoot", "Shooting Star", "Long upper wick after a rise: buyers were rejected."),
    cdl_invh: cdlDef("invh", "Inverted Hammer", "Long upper wick after a fall: first attempt of buyers."),
    cdl_doji: cdlDef("doji", "Doji (Dragonfly / Gravestone)", "Open = close: indecision. Dragonfly (long lower wick) is bullish, Gravestone bearish."),
    cdl_star: cdlDef("star", "Morning / Evening Star", "Three-candle reversal: big candle, small pause, strong opposite candle."),
    cdl_3s: cdlDef("3s", "Three White Soldiers / Black Crows", "Three strong candles in a row in the same direction."),
    cdl_harami: cdlDef("harami", "Harami", "Small candle inside the previous big body: momentum is slowing."),
    cdl_tweez: cdlDef("tweez", "Tweezer Top / Bottom", "Two candles with the same high (top) or low (bottom): double rejection."),
    cdl_maru: cdlDef("maru", "Marubozu", "Full-body candle with almost no wicks: one side in total control."),
    cdl_pin: cdlDef("pin", "Pin Bar", "Price action pin bar: nose at least 2/3 of the candle, small body at the other end."),
    cdl_inside: cdlDef("inside", "Inside Bar", "Candle inside the previous candle's range: consolidation before a breakout."),
    cdl_outside: cdlDef("outside", "Outside Bar", "Candle that takes both the previous high and low: volatility and possible reversal."),
    cdl_pierce: cdlDef("pierce", "Piercing Line / Dark Cloud Cover", "Second candle closes past the middle of the first: two-candle reversal.")
  });
  TOPL.splice(12, 0, ["ut", "Popular ATR stop with Buy / Sell labels."], ["sqz", "Spots the quiet before a big move."], ["wt", "Overbought / oversold with clear crosses."]);
  var SCAT = [["fav", "Favorites"], ["top", "Top Indicators"], ["vp", "Volume Profile"], ["all", "Technicals"], ["ma", "Moving averages"], ["trend", "Trend"], ["osc", "Oscillators"], ["vola", "Volatility"], ["vol", "Volume"], ["bw", "Bill Williams"], ["stats", "Statistics"], ["smc", "SMC"], ["ict", "ICT"], ["vsa", "VSA / Wyckoff"], ["snd", "Supply & Demand / Levels"], ["candle", "Candlestick patterns"], ["gann", "Gann"]];
  var LEGI = [["l_vol", "Volume", "vol"], ["l_pdhl", "Previous Day High / Low (PDH, PDL)", "trend"]];
  var STD = [], STSER = {}, stUid = 0, stSeen = "", stLast = 0;
  try { STD = JSON.parse(store("qlc-std") || "[]") || []; } catch (e) { STD = []; }
  STD = STD.filter(function (s) { return SDEF[s.t]; }); STD.forEach(function (s) { var d = SDEF[s.t]; s.inp = s.inp || {}; if (s.t === "crt" && s.inp.res === "yes") s.inp.res = "auto"; s.pl = s.pl || {}; d.i.forEach(function (r) { if (s.inp[r[0]] === undefined) s.inp[r[0]] = r[2]; }); d.o.forEach(function (o) { if (!s.pl[o[0]]) s.pl[o[0]] = { c: o[2], w: o[3], on: true }; }); }); /* new inputs/plots added later get their defaults */ STD.forEach(function (s) { stUid = Math.max(stUid, s.u || 0); });
  var IFAV = []; try { IFAV = JSON.parse(store("qlc-ifav") || "[]") || []; } catch (e) { IFAV = []; }
  function stSave() { store("qlc-std", JSON.stringify(STD)); }
  function stNew(t) { var d = SDEF[t], s = { u: ++stUid, t: t, inp: {}, pl: {}, lv: {}, hid: false, vis: { min: true, hr: true, day: true, wk: true, mon: true }, scale: true };
    d.i.forEach(function (r) { s.inp[r[0]] = r[2]; }); d.o.forEach(function (o) { s.pl[o[0]] = { c: o[2], w: o[3], on: true }; }); (d.lv || []).forEach(function (l, j) { s.lv[j] = { on: true, v: l[1], c: l[2] }; }); return s; }
  function tfB() { var s = tf[1]; return s < 60 ? "sec" : s < 3600 ? "min" : s < 86400 ? "hr" : s < 604800 ? "day" : s < 2592000 ? "wk" : "mon"; }
  function stShow(s) { return !s.hid && visOK(s); }
  function stSrcOf(s) { var v = s && s.inp && s.inp.src; if (typeof v === "string" && v.indexOf("st:") === 0) { var p = v.split(":"); return { u: p[1], k: p[2] }; } return null; }
  function stHost(s) { var r = stSrcOf(s), n = 0; while (r && n++ < 12) { var o = stFind(r.u); if (!o) return null; if (SDEF[o.t].p) return o; r = stSrcOf(o); } return null; }
  function stDeps(s) { return STD.filter(function (x) { var r = stSrcOf(x); return r && String(r.u) === String(s.u); }); }
  function stOrder() { var out = [], seen = {}; function v(s, d) { if (seen[s.u] || d > 12) return; var r = stSrcOf(s), o = r && stFind(r.u); if (o) v(o, d + 1); seen[s.u] = 1; out.push(s); } STD.forEach(function (s) { v(s, 0); }); return out; }
  function stSrcLabel(v) { var p = String(v).split(":"), o = stFind(p[1]); if (!o) return "close"; var pl = SDEF[o.t].o.filter(function (x) { return x[0] === p[2]; })[0]; return "↳ " + SDEF[o.t].sh + (pl && pl !== SDEF[o.t].o[0] ? ": " + pl[1] : ""); }
  function stName(s) { var d = SDEF[s.t]; if (d.nmOnly) return d.sh; return d.sh + " " + d.i.map(function (r) { var v = s.inp[r[0]]; return typeof v === "string" && v.indexOf("st:") === 0 ? stSrcLabel(v) : v; }).join(" "); }
  function stData0() { var D = { T: [], O: [], H: [], L: [], C: [], V: [] }; raw.forEach(function (b) { D.T.push(b.time); D.O.push(b.open + off); D.H.push(b.high + off); D.L.push(b.low + off); D.C.push(b.close + off); D.V.push(b.vol || 0); });
    D.S = function (k) { return k === "open" ? D.O : k === "high" ? D.H : k === "low" ? D.L : k === "hl2" ? D.H.map(function (h, i) { return (h + D.L[i]) / 2; }) : k === "hlc3" ? D.H.map(function (h, i) { return (h + D.L[i] + D.C[i]) / 3; }) : k === "ohlc4" ? D.H.map(function (h, i) { return (h + D.L[i] + D.C[i] + D.O[i]) / 4; }) : D.C; }; return D; }
  function stCalc(s, D) { var I = {}; SDEF[s.t].i.forEach(function (r) { var v = s.inp[r[0]]; I[r[0]] = Array.isArray(r[3]) && typeof r[3][0] === "number" ? +v : v; }); var D2 = D; if (stSrcOf(s)) { D2 = Object.create(D); D2.S = function (k) { if (typeof k === "string" && k.indexOf("st:") === 0) { var p = k.split(":"), r = stRes[p[1]], a = r && r[p[2]]; return a ? a.map(function (x) { return nz(x); }) : D.C.map(function () { return null; }); } return D.S(k); }; }
    try { return SDEF[s.t].f(I, D2); } catch (e) { return {}; } }
  function hcol(s, key, arr, i) { var d = SDEF[s.t], c = s.pl[key].c, v = arr[i], pv = i ? arr[i - 1] : null;
    if (typeof d.hc === "function") return d.hc(v, i, s);
    if (d.hc === "macd") return v >= 0 ? (pv !== null && v < pv ? hexA("#26a69a", 0.5) : "#26a69a") : (pv !== null && v > pv ? hexA("#ef5350", 0.5) : "#ef5350");
    if (d.hc === "ao") return pv === null || v >= pv ? "#089981" : "#f23645";
    if (d.hc === "vol") return D_last && D_last.C[i] >= D_last.O[i] ? hexA("#26a69a", 0.6) : hexA("#ef5350", 0.6);
    var op0 = s.pl[key].op === undefined ? 100 : +s.pl[key].op; return hexA(c, 0.85 * op0 / 100); }
  var D_last = null, stRes = {}, CRTH = {};
  function crtHist(H) { if (!sym || !sym.ct || sym.tv) return null; var code = { "1H": 9, "4H": 10, D: 12, W: 13 }[H]; if (!code) return null; var key = sym.id + "|" + H, c = CRTH[key], now = Date.now();
    if (c && (c.bars || c.busy) && now - c.t < 600000) return c.bars || null;
    var keep = c && c.bars; CRTH[key] = { t: now, busy: 1, bars: keep || null }; var my = sym.id;
    getJ(FEED + "/h?s=" + encodeURIComponent(sym.id) + "&p=" + code + "&n=1500").then(function (j) { var e = CRTH[key]; if (!e) return; e.busy = 0; if (j && j.bars && j.bars.length) { e.bars = j.bars; e.t = Date.now(); if (sym.id === my) try { stData(); } catch (x) {} } }, function () { var e = CRTH[key]; if (e) e.busy = 0; });
    return keep || null; }
  /* plot style (like TradingView's Style tab): type, opacity, line style, price line, last value label, crosshair dot */
  function plType(st, kind) { return st.pt || (kind === "h" ? "hist" : kind === "d" ? "circles" : "line"); }
  function plCol(st) { var op = st.op === undefined ? 100 : +st.op; return op >= 100 ? st.c : hexA(st.c, op / 100); }
  function stMkSeries(s, pane) { var d = SDEF[s.t], show = stShow(s), out = { pane: pane, p: {}, h: {} };
    var pf = s.prec !== undefined && s.prec !== "" ? { type: "price", precision: +s.prec, minMove: Math.pow(10, -s.prec) } : null;
    d.o.forEach(function (o) { var st = s.pl[o[0]], kind = o[4] || "l"; if (kind === "z") return; var pt = plType(st, kind), col = plCol(st), lw = Math.max(1, +st.w || 1), ls = +st.ls || 0;
      var base = { visible: show && st.on, priceScaleId: pane ? "right" : SID(), priceLineVisible: !!st.pln, priceLineColor: col, lastValueVisible: (st.lvl !== undefined ? !!st.lvl : s.scale !== false && kind !== "h") && show && st.on, title: "" }, ser;
      if (pt === "hist") { var ovh = !pane && kind !== "h"; if (ovh) { base.priceScaleId = "oh" + s.u + o[0]; base.lastValueVisible = false; }
        ser = chart.addSeries(LC.HistogramSeries, Object.assign(base, { color: col, priceFormat: pf || { type: "price", precision: Math.max(2, DP()), minMove: Math.pow(10, -Math.max(2, DP())) } }), pane); out.h[o[0]] = kind === "h" ? 2 : 1;
        if (ovh) try { ser.priceScale().applyOptions({ scaleMargins: { top: 0.72, bottom: 0 } }); } catch (e) {} }
      else if (pt === "area") ser = chart.addSeries(LC.AreaSeries, Object.assign(base, { lineColor: col, topColor: hexA(st.c, 0.3 * (st.op === undefined ? 1 : st.op / 100)), bottomColor: hexA(st.c, 0.02), lineWidth: lw, lineStyle: ls, crosshairMarkerVisible: st.mk !== false, priceFormat: pf || (pane ? { type: "price", precision: 2, minMove: 0.01 } : pfmt()) }), pane);
      else ser = chart.addSeries(LC.LineSeries, Object.assign(base, { color: col, lineWidth: lw, lineStyle: ls, lineType: pt === "step" ? 1 : pt === "curve" ? 2 : 0, crosshairMarkerVisible: st.mk !== false && pt !== "circles", lineVisible: pt !== "circles", pointMarkersVisible: pt === "circles", pointMarkersRadius: Math.max(1.5, lw), priceFormat: pf || (pane ? { type: "price", precision: 2, minMove: 0.01 } : pfmt()) }), pane);
      out.p[o[0]] = ser; });
    var fo = d.o.filter(function (o) { return o[4] !== "z"; })[0], first = fo && out.p[fo[0]]; if (first && d.lv) d.lv.forEach(function (l, j) { var L = s.lv[j]; if (L && L.on && show) first.createPriceLine({ price: +L.v, color: L.c, lineStyle: L.ls === undefined ? 2 : +L.ls, lineWidth: +L.w || 1, axisLabelVisible: !!L.lab }); });
    STSER[s.u] = out; }
  function stDropSeries(onlyPane) { Object.keys(STSER).forEach(function (u) { var o = STSER[u]; if (onlyPane !== undefined && !!o.pane !== onlyPane) return; Object.keys(o.p).forEach(function (k) { try { chart.removeSeries(o.p[k]); } catch (e) {} }); delete STSER[u]; }); }
  function stPaneKey() { return JSON.stringify(STD.filter(function (s) { return (SDEF[s.t].p && stShow(s)) || stHost(s); }).map(function (s) { return [s.u, s.pl, s.lv, s.scale, s.inp.src || "", s.hid, s.vis, s.prec]; })); }
  function stMakePanes(pi) { STD.forEach(function (s) { if (SDEF[s.t].p && stShow(s)) { stMkSeries(s, pi); STD.forEach(function (d) { if (!SDEF[d.t].p && stHost(d) === s) stMkSeries(d, pi); }); pi++; } }); return pi; }
  function stOverlays() { Object.keys(STSER).forEach(function (u) { var o = STSER[u], st = stFind(u); if (o.pane && !(st && !SDEF[st.t].p)) return; Object.keys(o.p).forEach(function (k) { try { chart.removeSeries(o.p[k]); } catch (e) {} }); delete STSER[u]; });
    STD.forEach(function (s) { if (!SDEF[s.t].p && !stHost(s)) stMkSeries(s, 0); }); }
  function stSet(s, D) { var o = STSER[s.u]; if (!o) return; var r = stCalc(s, D); stRes[s.u] = r;
    SDEF[s.t].o.forEach(function (pl) { var ser = o.p[pl[0]], a = r[pl[0]] || [], h = o.h && o.h[pl[0]]; if (!ser) return;
      ser.setData(raw.map(function (b, i) { var v = nz(a[i]); return v === null ? { time: b.time } : h ? { time: b.time, value: v, color: h === 2 ? hcol(s, pl[0], a, i) : plCol(s.pl[pl[0]]) } : { time: b.time, value: v }; })); }); }
  function stData() { if (!raw.length || sym.tv) return; var D = stData0(); D_last = D; stOrder().forEach(function (s) { stSet(s, D); }); stLegRender(); stLeg(-1); }
  var stCost = 0;
  function stTick() { var now = Date.now(); if (!STD.length || now - stLast < Math.max(300, stCost * 6) || !raw.length) return; stLast = now; var D = stData0(), i = raw.length - 1, b = raw[i]; D_last = D;
    stOrder().forEach(function (s) { var o = STSER[s.u]; if (!o) return; var r = stCalc(s, D); stRes[s.u] = r; SDEF[s.t].o.forEach(function (pl) { var ser = o.p[pl[0]], a = r[pl[0]] || [], v = nz(a[i]); if (!ser || v === null) return; var hh = o.h && o.h[pl[0]]; try { ser.update(hh ? { time: b.time, value: v, color: hh === 2 ? hcol(s, pl[0], a, i) : plCol(s.pl[pl[0]]) } : { time: b.time, value: v }); } catch (e) {} }); }); stLeg(-1); }
  var _stT = stTick; stTick = function () { var t0 = performance.now(), was = stLast; _stT(); if (stLast !== was) stCost = stCost * 0.6 + (performance.now() - t0) * 0.4; };
  function stCloud() { STD.forEach(function (s) { if (s.t !== "ichi" || !stShow(s) || !stRes[s.u] || s.cloud === false) return; var r = stRes[s.u], A = r.a, B = r.b2, vr = chart.timeScale().getVisibleLogicalRange(); if (!A || !B || !vr) return;
      var i0 = Math.max(1, Math.floor(vr.from) - 1), i1 = Math.min(A.length - 1, Math.ceil(vr.to) + 1), cu = hexA(/^#[0-9a-f]{6}$/i.test(s.pl.a.c) ? s.pl.a.c : "#43a047", 0.22), cd = hexA(/^#[0-9a-f]{6}$/i.test(s.pl.b2.c) ? s.pl.b2.c : "#f23645", 0.22);
      for (var i = i0; i <= i1; i++) { if ([A[i - 1], B[i - 1], A[i], B[i]].some(function (v) { return v === null || v === undefined; })) continue; var xa = lgx(i - 1), xb = lgx(i), a0 = p2y(A[i - 1]), b0 = p2y(B[i - 1]), a1 = p2y(A[i]), b1 = p2y(B[i]); if ([xa, xb, a0, b0, a1, b1].some(function (v) { return v === null; })) continue;
        cx.fillStyle = A[i] >= B[i] ? cu : cd; cx.beginPath(); cx.moveTo(xa, a0); cx.lineTo(xb, a1); cx.lineTo(xb, b1); cx.lineTo(xa, b0); cx.closePath(); cx.fill(); } }); }
  /* concept indicators: zones, levels and labels drawn on the overlay canvas */
  function pfRows(P, xa, right, maxW, col, fa, vm) { fa = fa || 1; var cu = col("up"), cd = col("dn"), dmx = 1, r;
    if (vm === "Delta") P.R.forEach(function (x) { dmx = Math.max(dmx, Math.abs(x[0] - x[1])); });
    for (r = 0; r < P.R.length; r++) { var t = P.R[r][0] + P.R[r][1]; if (!t) continue; var y1 = p2y(P.lo + P.step * (r + 1)), y2 = p2y(P.lo + P.step * r); if (y1 === null || y2 === null) continue;
      var top = Math.min(y1, y2), h = Math.max(1, Math.abs(y2 - y1) - 1), L1 = P.R[r][0] / P.max * maxW, L2 = P.R[r][1] / P.max * maxW, al = (r >= P.va0 && r <= P.va1 ? 0.55 : 0.25) * fa;
      if (vm === "Total") { if (!cu) continue; cx.fillStyle = hexA(cu, al); cx.fillRect(right ? xa - L1 - L2 : xa, top, L1 + L2, h); continue; }
      if (vm === "Delta") { var dv = P.R[r][0] - P.R[r][1], dc = dv >= 0 ? cu : cd, dl = Math.abs(dv) / dmx * maxW; if (!dc) continue; cx.fillStyle = hexA(dc, al); cx.fillRect(right ? xa - dl : xa, top, dl, h); continue; }
      if (cu) { cx.fillStyle = hexA(cu, al); cx.fillRect(right ? xa - L1 : xa, top, L1, h); } if (cd) { cx.fillStyle = hexA(cd, al); cx.fillRect(right ? xa - L1 - L2 : xa + L1, top, L2, h); } } }
  function pfLines(P, xL, xR, col, lbl) { var yp = p2y(P.lo + P.step * (P.poc + 0.5)), yh = p2y(P.lo + P.step * (P.va1 + 1)), yl = p2y(P.lo + P.step * P.va0);
    cx.lineWidth = 1; cx.setLineDash([4, 3]); cx.strokeStyle = col("va") || "transparent"; [yh, yl].forEach(function (y) { if (y === null || !col("va")) return; cx.beginPath(); cx.moveTo(xL, y); cx.lineTo(xR, y); cx.stroke(); }); cx.setLineDash([]);
    if (yp !== null && col("poc")) { cx.strokeStyle = col("poc"); cx.lineWidth = 1.6; cx.beginPath(); cx.moveTo(xL, yp); cx.lineTo(xR, yp); cx.stroke(); }
    if (lbl) { cx.font = "600 10px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "right"; if (yp !== null && col("poc")) { cx.fillStyle = col("poc"); cx.fillText("POC " + fmt(P.lo + P.step * (P.poc + 0.5)), xR - 4, yp - 3); }
      cx.fillStyle = col("va") || "transparent"; if (yh !== null && col("va")) cx.fillText("VAH", xR - 4, yh - 3); if (yl !== null && col("va")) cx.fillText("VAL", xR - 4, yl + 11); cx.textAlign = "left"; } }
  /* ---------- Volume Footprint (crypto: real buy/sell from Binance trades) ----------
     Each candle is split into price rows; every row shows sell volume x buy volume (taker side from the trade itself).
     History: recent Binance aggTrades fetched backwards by id; live: the chart's own aggTrade stream (fpAdd). */
  var FP = { key: "", step: 0, bars: {}, est: {}, hi: 0, lo: 0, busy: false, done: false, err: "", from: 0, n: 0 };
  function fpBin() { return !!(sym && sym.bin && !ctAct() && !sym.der && !sym.calc && !sym.tv); }
  function fpOk() { return fpBin() || ctAct(); } /* crypto: real trades from Binance; gold/forex/indices (cTrader): estimated from price ticks */
  function fpOn() { return STD.some(function (s) { return s.t === "vol_fp" && stShow(s); }); }
  function fpNice(x) { if (!(x > 0)) return 0; var e = Math.pow(10, Math.floor(Math.log10(x))), m = x / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; }
  function fpAutoStep() { var n = Math.min(100, raw.length), s = 0, c = 0; for (var i = raw.length - n; i < raw.length; i++) { if (i < 0) continue; s += raw[i].high - raw[i].low; c++; } var p = raw.length ? raw[raw.length - 1].close : 1;
    return fpNice(Math.max(c ? s / c / 40 : 0, p * 1e-6)); }
  function fpPut(T, p, q, sell) { var t = bucket(T / 1000), b = FP.bars[t]; if (!b) b = FP.bars[t] = {}; var r = Math.floor((p + 1e-9) / FP.step), c = b[r]; if (!c) c = b[r] = [0, 0]; c[sell ? 0 : 1] += q; FP.n++; }
  function fpAdd(a, T, p, q, m) { if (!FP.key || !FP.step || !(a > FP.hi)) return; FP.hi = a; fpPut(T, p, q, m); }
  function fpReset(rs) { FP.ct = !fpBin(); FP.key = (FP.ct ? "ct:" + sym.id : sym.bin) + "|" + tf[0] + "|" + gen + "|" + rs; FP.hiT = 0; FP.lp = 0; FP.ld = 1; FP.noteT = 0; FP.step = rs > 0 ? +rs : fpAutoStep(); FP.bars = {}; FP.hi = 0; FP.lo = 0; FP.n = 0; FP.est = {}; FP.done = false; FP.err = ""; FP.from = 0; FP.busy = false; }
  function fpLoad(key, pages) { /* newest 1000 trades, then older pages by trade id (8 at a time) until the older candles are covered or the page budget is used;
       candles older than the trades are filled from 1-minute klines (their taker-buy volume), spread over each minute's range (marked as estimated) */
    var path = "/api/v3/aggTrades?symbol=" + sym.bin + "&limit=1000", need = raw.length ? raw[Math.max(0, raw.length - 150)].time * 1000 : 0, left = pages;
    FP.busy = true;
    var take = function (arr) { if (key !== FP.key || !arr || !arr.length) return; arr.forEach(function (d) { fpPut(+d.T, +d.p, +d.q, !!d.m); });
      if (!FP.lo || +arr[0].a < FP.lo) { FP.lo = +arr[0].a; FP.from = +arr[0].T; } if (!FP.hi) FP.hi = +arr[arr.length - 1].a; dirty = true; };
    var fin = function () { if (key !== FP.key) return; if (FP.from > need) fpKl(key, need, FP.from); else { FP.busy = false; FP.done = true; dirty = true; } };
    var batch = function () { if (key !== FP.key) return; if (left <= 0 || !FP.lo || FP.from <= need || FP.lo <= 1) return fin();
      var ids = [], top = FP.lo; for (var k = 1; k <= 8 && left > 0; k++, left--) ids.push(Math.max(0, top - 1000 * k));
      Promise.all(ids.map(function (f, n) { var hiId = top - 1000 * n; return rest(path + "&fromId=" + f).then(function (arr) { return (arr || []).filter(function (d) { return d.a < hiId; }); }).catch(function () { return null; }); }))
        .then(function (res) { if (key !== FP.key) return; var bad = false; res.forEach(function (arr) { if (!arr) bad = true; else take(arr); }); if (bad) return fin(); setTimeout(batch, 60); });
    };
    rest(path).then(function (arr) { take(arr); batch(); }).catch(function () { if (key !== FP.key) return; FP.busy = false; FP.err = "Could not load trades from Binance"; dirty = true; });
  }
  function fpKl(key, need, until) { var end = until - 1, left = tf[1] <= 300 ? 4 : 12, cut = Math.floor(until / 60000) * 60000;
    var one = function () { if (key !== FP.key) return; if (left-- <= 0 || end <= need) { FP.busy = false; FP.done = true; dirty = true; return; }
      rest("/api/v3/klines?symbol=" + sym.bin + "&interval=1m&limit=1000&endTime=" + end).then(function (k) { if (key !== FP.key) return; if (!k || !k.length) { left = 0; return one(); }
        k.forEach(function (r) { var t0 = +r[0]; if (t0 >= cut) return; var lo = +r[3], hi = +r[2], v = +r[5], bv = +r[9], sv = Math.max(0, v - bv); if (!(v > 0)) return;
          var a = Math.floor((lo + 1e-9) / FP.step), z2 = Math.floor((hi + 1e-9) / FP.step), n = z2 - a + 1, bt = bucket(t0 / 1000), b = FP.bars[bt] || (FP.bars[bt] = {}); FP.est[bt] = 1;
          for (var r2 = a; r2 <= z2; r2++) { var c = b[r2] || (b[r2] = [0, 0]); c[0] += sv / n; c[1] += bv / n; } });
        end = +k[0][0] - 1; dirty = true; setTimeout(one, 80); }).catch(function () { FP.busy = false; FP.done = true; dirty = true; }); };
    one(); }
  function fpLoadCt(key) { /* the QFT feed adds up the ticks per price row on the server and sends only the small totals */
    FP.busy = true; dirty = true;
    getJ(FEED + "/fp?s=" + encodeURIComponent(sym.id) + "&tf=" + tf[1] + "&n=120&st=" + FP.step).then(function (j) { if (key !== FP.key) return;
      if (!j || !j.ok) { FP.busy = false; FP.err = "could not load ticks"; dirty = true; return; }
      (j.bars || []).forEach(function (bk) { var b = FP.bars[bk[0]] || (FP.bars[bk[0]] = {}); bk[1].forEach(function (r) { var c = b[r[0]] || (b[r[0]] = [0, 0]); c[0] += r[1]; c[1] += r[2]; }); });
      FP.hiT = +j.to || Date.now(); FP.lp = +j.lp || 0; FP.ld = j.ld || 1; FP.from = +j.from || 0; FP.busy = false; FP.done = true; FP.noteT = Date.now() + 9000; dirty = true;
      setTimeout(function () { dirty = true; }, 9100); })
      .catch(function () { if (key !== FP.key) return; FP.busy = false; FP.err = "could not load ticks"; dirty = true; }); }
  function fpCtTick(k, p, tms) { /* live: every price tick already arriving for the chart = one tick of volume, side by the tick rule */
    if (!FP.ct || !FP.done || !FP.step || !(tms > FP.hiT)) return; FP.hiT = tms;
    var dir = FP.lp ? (p > FP.lp ? 1 : p < FP.lp ? -1 : FP.ld) : FP.ld; FP.lp = p; FP.ld = dir;
    var b = FP.bars[k] || (FP.bars[k] = {}), r = Math.floor((p + 1e-9) / FP.step), c = b[r] || (b[r] = [0, 0]); c[dir < 0 ? 0 : 1] += 1; }
  function fpVol(v) { v = Math.abs(v); if (v < 1e4 && v === Math.round(v)) return String(v); return v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : v >= 1e4 ? (v / 1e3).toFixed(0) + "K" : v >= 1e3 ? (v / 1e3).toFixed(1) + "K" : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v >= 1 ? v.toFixed(2) : v >= 0.01 ? v.toFixed(3) : v > 0 ? v.toPrecision(2) : "0"; }
  function fpNote(t, W, ts) { if (W < 560 && ts) t = ts; cx.font = "600 11px 'Source Sans 3',Arial,sans-serif"; var w = Math.min(W - 12, cx.measureText(t).width + 16), x = Math.max(6, (W - w) / 2), y = paneH() - 28 - (W < 460 ? 52 : 6), dk = dark();
    cx.fillStyle = dk ? "rgba(19,23,34,.85)" : "rgba(255,255,255,.9)"; rrect(x, y, w, 20, 4); cx.fill(); cx.strokeStyle = dk ? "#363a45" : "#d1d4dc"; cx.lineWidth = 1; cx.stroke();
    cx.fillStyle = dk ? "#d1d4dc" : "#131722"; cx.textBaseline = "middle"; cx.textAlign = "left"; cx.fillText(t, x + 8, y + 10.5, w - 16); }
  function fpPaint(z, col, W) {
    if (!fpOk()) { fpNote("Volume Footprint is not available for this symbol.", W, "Footprint: not available here"); return; }
    if (!raw.length) return;
    var key = (fpBin() ? sym.bin : "ct:" + sym.id) + "|" + tf[0] + "|" + gen + "|" + (+z.rs || 0);
    if (FP.key !== key) { fpReset(+z.rs || 0); if (FP.ct) { if (tf[1] <= 14400) fpLoadCt(FP.key); } else fpLoad(FP.key, tf[1] <= 60 ? 160 : tf[1] <= 180 ? 60 : tf[1] <= 300 ? 40 : 16); }
    if (tf[1] > 14400) { fpNote("Volume Footprint works up to the 4H chart. Use 1m–4H.", W, "Footprint: use 1m–4H"); return; }
    var vr = chart.timeScale().getVisibleLogicalRange(); if (!vr) return;
    var bs = chart.timeScale().options().barSpacing, cw = Math.max(2, bs * 0.86), i0 = Math.max(0, Math.floor(vr.from)), i1 = Math.min(raw.length - 1, Math.ceil(vr.to)), dk = dark();
    var bg = SET.bg || P.bg || (dk ? "#131722" : "#ffffff"), cB = col("buy") || "#26a69a", cS = col("sell") || "#ef5350", cP = col("poc"), cI = col("imb"), ratio = (+z.imb || 300) / 100;
    /* rows are stored on a fine price step; on screen they are merged so each row is tall enough to read (auto), unless a fixed row size is set */
    /* auto row size (TradeMuv / ATAS style): zoomed out = few big price blocks per candle, zoomed in = more, finer levels; the merged size is always a round number of ticks */
    var rb = Math.abs(p2y(FP.step + off) - p2y(off)), kG = 1;
    if (!(+z.rs > 0)) { var hS = 0, hN = 0; for (var hi2 = i0; hi2 <= i1; hi2++) { var yh2 = p2y(raw[hi2].high + off), yl2 = p2y(raw[hi2].low + off); if (yh2 !== null && yl2 !== null) { hS += Math.abs(yl2 - yh2); hN++; } }
      var hAv = hN ? hS / hN : 60, rowsMax = cw >= 70 ? 40 : cw >= 40 ? 14 : cw >= 22 ? 8 : cw >= 10 ? 5 : 3, tPx = Math.max(cw >= 40 ? 17 : 12, hAv / rowsMax), need = tPx / (rb > 0 ? rb : 1);
      if (need > 1) { var KS = [1, 2, 4, 5], e10 = 1; kG = 0; while (!kG && e10 < 1e9) { for (var ki = 0; ki < KS.length; ki++) if (KS[ki] * e10 >= need) { kG = KS[ki] * e10; break; } e10 *= 10; } kG = kG || 1; } }
    FP.rowNow = FP.step * kG;
    var txt = cw >= 40, sumOn = z.sum !== "no", st = FP.step * kG, ph = paneH(), ty = z.ty;
    for (var i = i0; i <= i1; i++) {
      var b = raw[i], d0 = FP.bars[b.time]; if (!d0) continue; var d = d0;
      if (kG > 1) { d = {}; for (var rk in d0) { var gk = Math.floor(rk / kG), g = d[gk] || (d[gk] = [0, 0]); g[0] += d0[rk][0]; g[1] += d0[rk][1]; } } var x = t2x(b.time); if (x === null || x < -cw || x > W + cw) continue;
      var keys = Object.keys(d).map(Number).sort(function (u, v) { return u - v; }); if (!keys.length) continue;
      var mx = 0, pocR = keys[0], tb = 0, tsl = 0; keys.forEach(function (r) { var c = d[r], t = c[0] + c[1]; tb += c[1]; tsl += c[0]; if (t > mx) { mx = t; pocR = r; } });
      var yT = p2y((keys[keys.length - 1] + 1) * st + off), yB = p2y(keys[0] * st + off); if (yT === null || yB === null) continue;
      var rh = Math.abs(p2y(st + off) - p2y(off)); if (!(rh > 0)) rh = Math.abs(yB - yT) / keys.length;
      var gap = cw >= 8 ? 3 : 0, xl = x - cw / 2 + gap, wd = cw - gap;
      cx.fillStyle = hexA(bg.charAt(0) === "#" ? bg : (dk ? "#131722" : "#ffffff"), 0.92); cx.fillRect(xl, Math.min(yT, yB), wd, Math.abs(yB - yT));
      var fs = Math.min(11, Math.floor(rh - 2), Math.floor(wd / 6)), showT = txt && fs >= 7; if (showT) cx.font = "600 " + fs + "px 'Source Sans 3',Arial,sans-serif";
      keys.forEach(function (r) {
        var c = d[r], s0 = c[0], b0 = c[1], t = s0 + b0, dl = b0 - s0, y1 = p2y((r + 1) * st + off), y2 = p2y(r * st + off); if (y1 === null || y2 === null) return;
        var h = Math.max(1, y2 - y1 - (rh > 4 ? 1 : 0)), a = 0.12 + 0.6 * (mx ? t / mx : 0);
        cx.fillStyle = hexA(dl >= 0 ? cB : cS, ty === "Total" ? 0.12 + 0.5 * (mx ? t / mx : 0) : a); cx.fillRect(xl, y1, wd, h);
        if (cP && r === pocR) { cx.strokeStyle = cP; cx.lineWidth = 1.5; cx.strokeRect(xl + 0.75, y1 + 0.75, wd - 1.5, h - 1.5); }
        if (!showT) return;
        var bel = d[r - 1], abv = d[r + 1], ib = cI && bel && b0 > 0 && b0 >= bel[0] * ratio && bel[0] >= 0, is = cI && abv && s0 > 0 && s0 >= abv[1] * ratio, ym = y1 + h / 2 + 0.5;
        cx.textBaseline = "middle";
        if (ty === "Delta" || ty === "Total") { cx.textAlign = "center"; cx.fillStyle = dk ? "#e0e3eb" : "#131722"; cx.fillText((ty === "Delta" && dl < 0 ? "-" : "") + fpVol(ty === "Delta" ? dl : t), xl + wd / 2, ym); return; }
        cx.textAlign = "right"; cx.fillStyle = is ? cS : (dk ? "#d1d4dc" : "#2a2e39"); cx.font = (is ? "800 " : "500 ") + fs + "px 'Source Sans 3',Arial,sans-serif"; cx.fillText(fpVol(s0), xl + wd / 2 - 3, ym);
        cx.textAlign = "left"; cx.fillStyle = ib ? cB : (dk ? "#d1d4dc" : "#2a2e39"); cx.font = (ib ? "800 " : "500 ") + fs + "px 'Source Sans 3',Arial,sans-serif"; cx.fillText(fpVol(b0), xl + wd / 2 + 3, ym);
        cx.fillStyle = dk ? "rgba(209,212,220,.35)" : "rgba(42,46,57,.3)"; cx.fillRect(xl + wd / 2 - 0.5, y1 + 2, 1, Math.max(1, h - 4));
      });
      if (gap) { var up = b.close >= b.open, cc = up ? upc() : dnc(), yo = p2y(b.open + off), yc = p2y(b.close + off), yh = p2y(b.high + off), yl = p2y(b.low + off), xc = x - cw / 2 + 0.5;
        if (yh !== null && yl !== null) { cx.fillStyle = cc; cx.fillRect(xc, yh, 1, Math.max(1, yl - yh)); } if (yo !== null && yc !== null) cx.fillRect(xc - 1, Math.min(yo, yc), 3, Math.max(1, Math.abs(yc - yo))); }
      if (sumOn && cw >= 30) { var dl2 = tb - tsl, ys = Math.max(yB, yT) + 4; if (ys < ph - 26) { cx.font = "700 10px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "center"; cx.textBaseline = "top";
        cx.fillStyle = dl2 >= 0 ? cB : cS; cx.fillText((FP.est[b.time] ? "~" : "") + (dl2 >= 0 ? "+" : "-") + fpVol(dl2), x, ys); cx.fillStyle = dk ? "#9598a1" : "#787b86"; cx.fillText(fpVol(tb + tsl), x, ys + 12); } }
    }
    cx.textBaseline = "alphabetic"; cx.textAlign = "left";
    if (FP.err) fpNote("Volume Footprint: " + FP.err + ". Live " + (FP.ct ? "prices" : "trades") + " still build new candles.", W);
    else if (FP.ct && FP.done && Date.now() < FP.noteT) fpNote("Gold/forex footprint is ESTIMATED: tick volume, side from price direction (forex has no exchange volume).", W, "Estimated (tick volume)");
    else if (FP.busy) fpNote("Volume Footprint: loading recent " + (FP.ct ? "ticks" : "trades") + "…", W, "Footprint: loading…");
    else if (cw < 40 && cw >= 2) fpNote("Row size " + fpVol(FP.rowNow) + " (auto). Zoom in for finer price levels and the buy × sell numbers.", W, "Row " + fpVol(FP.rowNow) + " · zoom in for more levels");
  }
  function pfDraw(z, s, col, W, tmin, tmax) { var D = D_last; if (!D) return; cx.save();
    if (z.k === "fp") { try { fpPaint(z, col, W); } catch (e) {} cx.restore(); return; }
    if (z.k === "tbl" && z.mini && (z.rm === "mini" || (z.rm !== "full" && W < 560))) { var dk = dark(), m = z.mini, fz = 11, parts = [[m[0], dk ? "#d1d4dc" : "#131722", 700], [m[1], m[2], 700], [m[3], m[4], 700], [m[5], m[6], 700]], tw = 0, gap = 10;
      cx.font = "700 " + fz + "px 'Source Sans 3',Arial,sans-serif"; parts.forEach(function (q) { q[3] = cx.measureText(q[0]).width; tw += q[3]; }); tw += gap * (parts.length - 1) + 16;
      var h = 20, x0 = W - tw - 8, y0 = paneH() - h - (W < 460 ? 54 : 8) - (z.slot || 0) * (h + 4); cx.fillStyle = dk ? "rgba(19,23,34,.82)" : "rgba(255,255,255,.88)"; rrect(x0, y0, tw, h, 4); cx.fill(); cx.strokeStyle = dk ? "#363a45" : "#d1d4dc"; cx.lineWidth = 1; cx.stroke();
      var xx = x0 + 8; cx.textBaseline = "middle"; cx.textAlign = "left"; parts.forEach(function (q) { cx.fillStyle = q[1] || "#787b86"; cx.fillText(q[0], xx, y0 + h / 2 + 0.5); xx += q[3] + gap; });
      cx.textBaseline = "alphabetic"; cx.restore(); return; }
    if (z.k === "tbl") { var dk = dark(), fz = 12, lh = 18, rws = z.rows, ww = 0; cx.font = "600 " + fz + "px 'Source Sans 3',Arial,sans-serif";
      rws.forEach(function (r) { var t = r[3] ? cx.measureText(r[0]).width : cx.measureText(r[0]).width + 18 + cx.measureText(r[1]).width; ww = Math.max(ww, t); }); ww += 20;
      var hh = rws.length * lh + 10, x0 = W - ww - 10, y0 = 36 + (z.slot || 0) * (hh + 8);
      cx.fillStyle = dk ? "rgba(19,23,34,.9)" : "rgba(255,255,255,.94)"; cx.fillRect(x0, y0, ww, hh); cx.strokeStyle = dk ? "#363a45" : "#d1d4dc"; cx.lineWidth = 1; cx.strokeRect(x0 + 0.5, y0 + 0.5, ww - 1, hh - 1);
      rws.forEach(function (r, k) { var y = y0 + 5 + lh * k + lh / 2; cx.textBaseline = "middle"; cx.textAlign = "left";
        if (r[3] === 1) { cx.font = "700 " + fz + "px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = dk ? "#d1d4dc" : "#131722"; cx.fillText(r[0], x0 + 10, y); return; }
        if (r[3] === 2) { cx.font = "400 10px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = "#787b86"; cx.fillText(r[0], x0 + 10, y); return; }
        cx.font = "500 " + fz + "px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = "#787b86"; cx.fillText(r[0], x0 + 10, y); cx.textAlign = "right"; cx.font = "700 " + fz + "px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = r[2] || (dk ? "#d1d4dc" : "#131722"); cx.fillText(r[1], x0 + ww - 10, y); });
      cx.textAlign = "left"; cx.textBaseline = "alphabetic"; cx.restore(); return; }
    if (z.k === "note") { cx.font = "600 12px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = "#ff9800"; cx.textAlign = "center"; cx.fillText("ⓘ " + z.txt, W / 2, 22); cx.restore(); return; }
    if (z.k === "vpvr") { var vr = chart.timeScale().getVisibleLogicalRange(), n = D.C.length; if (!vr || !n) { cx.restore(); return; } var a = Math.max(0, Math.floor(vr.from)), b = Math.min(n - 1, Math.ceil(vr.to));
      if (b - a < 2) { cx.restore(); return; } var key = a + ":" + b + ":" + n + ":" + D.C[n - 1] + ":" + z.rows + ":" + z.va; if (s._vpk !== key) { s._vpk = key; s._vpP = vpBuild(D, a, b, z.rows, z.va); } var P = s._vpP; if (!P) { cx.restore(); return; }
      var right = z.side !== "Left", mw = W * z.w / 100; pfRows(P, right ? W : 0, right, mw, col, 1, z.vm); pfLines(P, z.xp ? 0 : right ? W - mw : 0, z.xp ? W : right ? W : mw, col, z.lbl);
      if (!P.useV) { cx.font = "600 10px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = col("va") || "#2962ff"; cx.textAlign = right ? "right" : "left"; cx.fillText("no volume on this feed: time at price", right ? W - 4 : 4, 14); }
      cx.restore(); cx.textAlign = "left"; return; }
    if (z.t2 < tmin || z.t1 > tmax) { cx.restore(); return; } var xL = t2x(z.t1), xR = t2x(z.t2); if (xL === null || xR === null) { cx.restore(); return; }
    if (z.k === "prof") { var P2 = z.P, mw2 = Math.max(10, (xR - xL) * z.w / 100); pfRows(P2, xL, false, mw2, col, 0.6, z.vm); pfLines(P2, xL, xR, col, z.ext || z.lbl); cx.restore(); return; }
    /* TPO letters */
    var P3 = z.P, bs = 8; try { bs = chart.timeScale().options().barSpacing || 8; } catch (e) {} var cw = 7, rh = Math.abs((p2y(P3.lo) || 0) - (p2y(P3.lo + P3.step) || 0)), isLet = z.sty === "Letters" && rh >= 8, fs = Math.min(11, Math.max(7, Math.floor(rh)));
    cx.beginPath(); cx.rect(xL, 0, Math.max(0, xR - xL), paneH()); cx.clip();
    var xA = xR > 80 ? Math.max(xL, 4) : xL; for (var r = 0; r < P3.L.length; r++) { var ps = P3.L[r]; if (!ps.length) continue; var yc = p2y(P3.lo + P3.step * (r + 0.5)); if (yc === null) continue; var inV = r >= P3.va0 && r <= P3.va1, c0 = r === P3.poc ? col("poc") || col("tp") : inV ? col("tp") : hexA(col("tp"), 0.45); if (!c0) continue;
      ps.slice().sort(function (x, y) { return x - y; }).forEach(function (p, k) { var x = xA + 4 + k * cw; if (isLet) { cx.font = "600 " + fs + "px 'Source Code Pro',monospace"; cx.fillStyle = c0; cx.fillText(TPOL.charAt(p % 52), x, yc + fs / 2 - 1); } else { cx.fillStyle = r === P3.poc ? c0 : hexA(inV ? col("va") || col("tp") : col("tp"), inV ? 0.55 : 0.3); cx.fillRect(x, yc - Math.max(1, rh / 2 - 0.5), cw - 1, Math.max(1, rh - 1)); } }); }
    cx.restore(); cx.save();
    var yv1 = p2y(P3.lo + P3.step * (P3.va1 + 1)), yv0 = p2y(P3.lo + P3.step * P3.va0); if (yv1 !== null && yv0 !== null && col("va")) { cx.strokeStyle = col("va"); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(xA + 1, yv1); cx.lineTo(xA + 1, yv0); cx.stroke(); }
    if (z.ib && col("ibc") && isFinite(P3.ib[0])) { var i1 = p2y(P3.ib[0]), i2 = p2y(P3.ib[1]); if (i1 !== null && i2 !== null) { cx.strokeStyle = col("ibc"); cx.lineWidth = 2; cx.beginPath(); cx.moveTo(xA - 2, i1); cx.lineTo(xA - 2, i2); cx.stroke(); } }
    var yp = p2y(P3.lo + P3.step * (P3.poc + 0.5)); if (yp !== null && col("poc")) { cx.strokeStyle = col("poc"); cx.lineWidth = 1; cx.setLineDash([2, 2]); cx.beginPath(); cx.moveTo(xL, yp); cx.lineTo(xR, yp); cx.stroke(); cx.setLineDash([]); }
    cx.restore(); }
  function stShapes() { try { stShapes0(); tmHighlight(); } catch (e) {} }
  var TMLB = [];
  /* keeps Teacher Mode labels from sitting on top of each other: moves a label up until it is free */
  /* TMLB holds every Teacher Mode text box drawn so far as [left, top, width, height]; a new label tries nearby free spots, then the other side */
  function tmBusy(x, t, w, h) { return TMLB.some(function (r) { return x < r[0] + r[2] + 3 && x + w + 3 > r[0] && t < r[1] + r[3] + 1 && t + h + 1 > r[1]; }); }
  function tmPlace(x, y, w, pref, h, alt) { h = h || 12; pref = pref || -1; var offs = [0]; for (var k = 1; k <= 7; k++) offs.push(pref * 12 * k, -pref * 12 * k);
    var xs = [x].concat(alt === undefined ? [] : [alt]);
    for (var a = 0; a < xs.length; a++) for (var b = 0; b < offs.length; b++) { var yy = y + offs[b]; if (!tmBusy(xs[a], yy - h + 2, w, h)) { TMLB.push([xs[a], yy - h + 2, w, h]); return [xs[a], yy]; } }
    TMLB.push([x, y - h + 2, w, h]); return [x, y]; }
  function tmFree(x, y, w) { return tmPlace(x, y, w, -1)[1]; }
  function stShapes0() { TMH = []; TMLB = []; var vr = chart.timeScale().getVisibleLogicalRange(); if (!vr || !raw.length) return; var tmin = l2t(vr.from - 2), tmax = l2t(vr.to + 2), W = paneW();
    STD.forEach(function (s) { var r = stRes[s.u]; if (!r || !r._z || !stShow(s)) return;
      var col = function (k) { return s.pl[k] ? s.pl[k].c : k; }, on = function (k) { return !s.pl[k] || s.pl[k].on !== false; }, isTM = s.t === "smc_tm", foc = isTM && TMSEL && TMFOCUS && TMSEL.u === s.u ? TMSEL.id : null, sid = isTM && TMSEL && TMFOCUS && TMSEL.u === s.u ? TMSEL.id : null;
      r._z.forEach(function (z) { if (z.k === "fp" || z.k === "vpvr" || z.k === "prof" || z.k === "tpo" || z.k === "note" || z.k === "tbl") { pfDraw(z, s, function (k) { return on(k) ? col(k) : null; }, W, tmin, tmax); return; } if (!on(z.c)) return; if (foc && (!z.tm || z.tm.id !== foc)) return; var c = col(z.c), tmz = isTM && z.tm, act = tmz && z.tm.id === sid;
        if (z.k === "mark") { if (z.t < tmin || z.t > tmax) return; var x = t2x(z.t), y = p2y(z.p); if (x === null || y === null) return; cx.font = "700 10px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "center";
          var yy = z.up ? y + 9 : y - 9; if (!z.plain) { cx.fillStyle = c; cx.beginPath(); if (z.up) { cx.moveTo(x, y + 3); cx.lineTo(x - 4, y + 9); cx.lineTo(x + 4, y + 9); } else { cx.moveTo(x, y - 3); cx.lineTo(x - 4, y - 9); cx.lineTo(x + 4, y - 9); } cx.fill(); yy = z.up ? y + 19 : y - 12; }
          if (act) cx.font = "800 11px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = c; var mw = cx.measureText(z.txt).width; if (tmz) yy = tmPlace(x - mw / 2, yy, mw, z.up ? 1 : -1)[1]; cx.fillText(z.txt, x, yy); cx.textAlign = "left"; if (tmz) TMH.push({ u: s.u, z: z, x0: x - Math.max(16, mw / 2 + 3), x1: x + Math.max(16, mw / 2 + 3), y0: Math.min(y, yy - 10) - 3, y1: Math.max(y, yy) + 5 }); return; }
        if (z.t2 !== null && z.t2 !== undefined && z.t2 < tmin) return; if (z.t1 > tmax) return;
        var x1 = t2x(z.t1), x2 = z.t2 === null || z.t2 === undefined ? W : t2x(z.t2); if (x1 === null || x2 === null) return; x1 = Math.max(-5, x1); x2 = Math.min(W + 5, x2);
        if (z.k === "box") { var y1 = p2y(z.p1), y2 = p2y(z.p2); if (y1 === null || y2 === null) return; var ty = Math.min(y1, y2), h = Math.max(1, Math.abs(y2 - y1));
          cx.fillStyle = hexA(c, z.a === undefined ? 0.15 : z.a); cx.fillRect(x1, ty, x2 - x1, h); cx.strokeStyle = hexA(c, 0.55); cx.lineWidth = 1; cx.setLineDash(z.dash || []); cx.strokeRect(x1 + 0.5, ty + 0.5, x2 - x1 - 1, h - 1); cx.setLineDash([]);
          if (act) { cx.strokeStyle = "#ff6d00"; cx.lineWidth = 2; cx.strokeRect(x1 + 0.5, ty + 0.5, x2 - x1 - 1, h - 1); }
          if (z.txt && h >= 9) { cx.font = "600 10px 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = c; var bx = z.tr ? Math.min(x2, W) - cx.measureText(z.txt).width - 60 : Math.max(x1, 0) + 4, byy = z.tb ? ty + h - 3 : ty + Math.min(11, h - 1); var bw = cx.measureText(z.txt).width; if (tmz) { var pp = tmPlace(bx, byy, bw, z.tb ? 1 : -1); bx = pp[0]; byy = pp[1]; } cx.fillText(z.txt, bx, byy); if (tmz) TMH.push({ u: s.u, z: z, x0: bx - 3, x1: bx + bw + 3, y0: byy - 11, y1: byy + 3, lb: 1 }); } if (tmz) TMH.push({ u: s.u, z: z, x0: x1, x1: x2, y0: ty - 2, y1: ty + h + 2 }); return; }
        if (z.k === "line") { var ya = p2y(z.p), yb = z.p2 !== undefined ? p2y(z.p2) : ya; if (ya === null || yb === null) return;
          cx.strokeStyle = act ? "#ff6d00" : c; cx.lineWidth = (z.w || 1) + (act ? 1 : 0); cx.setLineDash(z.dash || []); cx.beginPath(); cx.moveTo(x1, ya); cx.lineTo(x2, yb); cx.stroke(); cx.setLineDash([]);
          if (z.txt) { cx.font = (act ? "800 11px" : "600 10px") + " 'Source Sans 3',Arial,sans-serif"; cx.fillStyle = c; var tw = cx.measureText(z.txt).width, tx = z.t2 === null || z.t2 === undefined ? W - tw - 6 : (x1 + x2) / 2 - tw / 2; var lyy = ya - 3;
            if (z.t1 === z.t2 && z.t2 !== null && z.t2 !== undefined) { tx = x1 + 4; lyy = 14; } /* vertical line (Gann time cycles): number at the top */
            if (z.le) { var lxe = Math.min(x2, W - 4); tx = lxe - tw - 2; lyy = ya + (yb - ya) * ((lxe - x1) / ((x2 - x1) || 1)) - 3; } /* label at the end of a sloped line (Gann fan) */ tx = Math.max(2, tx); if (tmz) { var lp = tmPlace(tx, lyy, tw, -1, 12, z.t2 === null || z.t2 === undefined ? tx - tw - 60 : undefined); tx = lp[0]; lyy = lp[1]; } cx.fillText(z.txt, tx, lyy);
            if (tmz) TMH.push({ u: s.u, z: z, x0: tx - 4, x1: tx + tw + 4, y0: lyy - 12, y1: lyy + 3, lb: 1 }); }
          if (tmz) TMH.push({ u: s.u, z: z, seg: [x1, ya, x2, yb] }); } }); }); }
  function stRebuild() { stSave(); stOverlays(); paneKey = ""; if (raw.length) fullData(); else setPanes(); dirty = true; }
  /* ---------- Teacher Mode panel, click-to-learn, candle highlight and Focus Mode ---------- */
  var TMLINK = { bos: "smc-bos-break-of-structure", choch: "smc-choch-change-of-character", ibos: "smc-internal-vs-swing-structure", ichoch: "smc-internal-vs-swing-structure", hh: "smc-market-structure-hh-hl-lh-ll", hl: "smc-market-structure-hh-hl-lh-ll", lh: "smc-market-structure-hh-hl-lh-ll", ll: "smc-market-structure-hh-hl-lh-ll",
    bsl: "smc-liquidity-bsl-ssl", ssl: "smc-liquidity-bsl-ssl", eqh: "smc-equal-highs-lows-trendline-liquidity", eql: "smc-equal-highs-lows-trendline-liquidity", sweep: "smc-liquidity-sweep-vs-break", ob: "smc-order-block", breaker: "smc-breaker-block", prem: "smc-premium-discount-ote", disc: "smc-premium-discount-ote", eq: "smc-premium-discount-ote", idm: "smc-inducement-idm" };
  var TMTABS = [["st", "Structure"], ["ins", "Internal"], ["lq", "Liquidity"], ["ob", "OB"], ["htf", "HTF OB"], ["zn", "Zones"], ["idm", "IDM"], ["ideas", "Ideas"]];
  TMLINK.sesliq = "smc-sessions-killzones"; TMLINK.hist = "smc-backtesting"; TMLINK.htfob = "smc-multi-timeframe-structure"; TMLINK.idea = "smc-entry-htf-poi-ltf-choch"; TMLINK.ck = "smc-poi-checklist";
  var tmp = document.createElement("div"); tmp.className = "qlc-tmp"; tmp.hidden = true; tmp.setAttribute("role", "region"); tmp.setAttribute("aria-label", "SMC Teacher Mode"); box.appendChild(tmp);
  ["pointerdown", "wheel", "dblclick", "contextmenu"].forEach(function (ev) { tmp.addEventListener(ev, function (e) { e.stopPropagation(); }, true); });
  /* drag any Teacher Mode panel by its header; the place is remembered */
  function tmPos(el, key) { var p = null; try { p = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {} if (!p) return; tmPut(el, p.x * box.clientWidth, p.y * box.clientHeight); }
  function tmPut(el, x, y) { var W = box.clientWidth, H = box.clientHeight, w = el.offsetWidth || 300, h = el.offsetHeight || 40; x = Math.max(0, Math.min(W - Math.min(w, W) , x)); y = Math.max(0, Math.min(H - Math.min(h, 60), y)); el.style.left = x + "px"; el.style.top = y + "px"; el.style.right = "auto"; el.style.bottom = "auto"; el.style.maxHeight = Math.max(120, H - y - 8) + "px"; }
  function tmDrag(el, key) { el.addEventListener("pointerdown", function (e) { var hd = e.target.closest && e.target.closest(".hd"); if (!hd || e.target.closest("button") || e.button > 0) return; e.preventDefault();
      var br = box.getBoundingClientRect(), r = el.getBoundingClientRect(), ox = e.clientX - r.left, oy = e.clientY - r.top; el.classList.add("drag");
      var mv = function (ev) { tmPut(el, ev.clientX - br.left - ox, ev.clientY - br.top - oy); }, up = function () { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); window.removeEventListener("pointercancel", up); el.classList.remove("drag");
        try { localStorage.setItem(key, JSON.stringify({ x: el.offsetLeft / Math.max(1, box.clientWidth), y: el.offsetTop / Math.max(1, box.clientHeight) })); } catch (x) {} };
      window.addEventListener("pointermove", mv); window.addEventListener("pointerup", up); window.addEventListener("pointercancel", up); }, true);
    window.addEventListener("resize", function () { if (el.style.left) tmPut(el, el.offsetLeft, el.offsetTop); }); }
  tmDrag(tmp, "qlc-tmpos"); var tmpPlaced = false;
  var tmi = document.createElement("div"); tmi.className = "qlc-tmp qlc-tmi"; tmi.hidden = true; tmi.setAttribute("role", "region"); tmi.setAttribute("aria-label", "Trade ideas and entry checklist"); box.appendChild(tmi);
  ["pointerdown", "wheel", "dblclick", "contextmenu"].forEach(function (ev) { tmi.addEventListener(ev, function (e) { e.stopPropagation(); }, true); });
  tmDrag(tmi, "qlc-tmipos"); var TMIMIN = window.innerWidth < 640, tmiPlaced = false, TMAL = false, TMPREV = {}, TMK = ""; try { TMAL = localStorage.getItem("qlc-tmal") === "1"; } catch (e) {}
  function tmAlert(tm) { var k = sym.id + "|" + tf[0], cur = {}; (tm.ideas || []).forEach(function (x) { cur[x.dir] = x.now ? x.z.i + ":" + x.z.top : ""; });
    if (TMK && TMK !== k && TMSEL) { TMSEL = null; TMFOCUS = false; dirty = true; setTimeout(tmRender, 0); } TMK = k; var pv = TMPREV[k]; TMPREV[k] = cur; if (!pv || !TMAL) return;
    (tm.ideas || []).forEach(function (x) { if (x.now && cur[x.dir] !== pv[x.dir]) { toastMsg("🔔 " + symLbl(sym.id) + " " + tf[2] + ": " + (x.dir > 0 ? "BUY" : "SELL") + " POSSIBLE NOW · " + x.sc + "/10 · " + fmt(x.z.bot) + " – " + fmt(x.z.top) + tmL(" (idea, not a signal)", " (idea hai, signal nahi)")); beep(); } }); }
  function tmGrade(sc) { return sc >= 8 ? tmL("strong", "mazboot") : sc >= 6 ? tmL("good", "acha") : sc >= 4 ? tmL("moderate", "darmiyana") : tmL("weak", "kamzor"); }
  function tmIdeaHtml(x, full) { var f = function (v) { return fmt(v); }, B = x.dir > 0, nm = B ? "BUY" : "SELL", st = x.now ? nm + " POSSIBLE NOW" : x.at ? nm + " POSSIBLE · " + tmL("wait for confirmation", "confirmation ka intezar") : tmL("Next " + nm.toLowerCase() + " area · waiting for price", "Agla " + nm.toLowerCase() + " area · price ka intezar");
    var h = '<div class="idc ' + (B ? "b" : "s") + (x.now ? " now" : "") + '"><div class="ih"><b>' + st + '</b><span class="sc">' + x.sc + "/10 · " + tmGrade(x.sc) + "</span></div>" +
      '<div class="ir">' + tmL("Entry area", "Entry area") + ": <b>" + f(x.z.bot) + " – " + f(x.z.top) + "</b>" + (x.at ? "" : " · " + tmL("distance", "faasla") + " " + f(x.dist)) + "</div>" +
      '<div class="ir mu">' + x.evTxt + "</div>" + (x.risk ? '<div class="ir rk">RISK: ' + tmL("against the bigger timeframe trend", "bare timeframe ke trend ke khilaf") + "</div>" : "");
    if (full) { h += '<div class="ir">' + x.ev.map(function (e) { if (e[3] < 0) return e[2] ? '<span class="no">⚠ ' + tmL(e[0], e[1]) + " " + e[3] + "</span>" : ""; return '<span class="' + (e[2] ? "ok" : "no") + '">' + (e[2] ? "✓ " : "✗ ") + tmL(e[0], e[1]) + (e[2] && e[3] > 0 ? " +" + e[3] : e[3] === 0 ? ' <small class="mu">(' + tmL("info, 0 pts", "maloomat, 0 points") + ")</small>" : "") + "</span>"; }).filter(Boolean).join("<br>") + "</div>" +
      '<div class="ir">' + tmL("Stop idea", "Stop ka andaza") + ": " + f(x.sl) + (x.tg !== null ? " · " + tmL("next liquidity", "agli liquidity") + ": " + f(x.tg) : "") + "</div>"; }
    if (full) h += '<div class="ir tip">' + (x.now ? tmL("Confirmation came (" + x.ctx + "). Entry, stop and lot are your decision.", "Confirmation aa gayi (" + x.ctx + "). Entry, stop aur lot aap ka faisla hai.") : tmL("Wait for a small CHoCH, engulfing, momentum or rejection candle inside the zone.", "Zone ke andar chhote CHoCH, engulfing, momentum ya rejection candle ka intezar karein.")) + "</div>"; return h + "</div>"; }
  function tmHistHtml(H) { if (!H || !H.all.n) return '<p class="mu">' + tmL("Not enough past ideas on the loaded candles yet. Zoom out or pick a lower timeframe.", "Loaded candles par abhi kaafi pichle ideas nahi. Chart chhota karein ya chhota timeframe lein.") + "</p>";
    var row = function (r) { return "<tr><td>" + r[0] + "</td><td>" + r[1].n + "</td><td><b>" + r[1].p + "%</b></td><td>" + (r[1].ex > 0 ? "+" : "") + r[1].ex + "R</td></tr>"; }, tb = function (t2, L) { return L.length ? "<tr><th colspan=\"4\">" + t2 + "</th></tr>" + L.map(row).join("") : ""; };
    return '<p>' + tmL("All past ideas: ", "Tamam pichle ideas: ") + "<b>" + H.all.n + "</b> · " + tmL("win", "jeet") + " <b>" + H.all.p + "%</b> · " + tmL("average", "ausat") + " <b>" + (H.all.ex > 0 ? "+" : "") + H.all.ex + "R</b> " + tmL("per trade", "fi trade") + " (" + H.bars + " " + tmL("candles", "candles") + ")</p>" +
      '<table class="tmh"><tr><th></th><th>' + tmL("Ideas", "Ideas") + "</th><th>Win</th><th>" + tmL("Avg", "Ausat") + "</th></tr>" + tb(tmL("By score", "Score ke hisaab se"), H.sc) + tb(tmL("By confirmation", "Confirmation ke hisaab se"), H.cf) + tb(tmL("By session (entry time)", "Session ke hisaab se (entry ka waqt)"), H.ses) + tb(tmL("By direction", "Direction ke hisaab se"), H.dir) + "</table>" +
      '<p class="mu">' + tmL("How the score was set: we tested 2,202 past ideas in 16 markets (Dec 2026). Only the evidence that raised the win rate earns points: a bigger-timeframe zone, the bigger-timeframe trend, an engulfing confirmation and a smaller OB inside; late New York hours lose points. Even the best group won about 37% at 2R (56% at 1R), so the score ranks setups, it does not promise a result.", "Score kaise bana: hum ne 16 markets mein 2,202 pichle ideas test kiye (Dec 2026). Points sirf un daleelon ke hain jin se jeet barhi: bare timeframe ka zone, bare timeframe ka trend, engulfing confirmation aur andar chhota OB; late New York ke waqt points kam hote hain. Behtareen group bhi 2R par takreeban 37% (1R par 56%) jeeta, is liye score setup ki darja bandi hai, nateeje ki zamanat nahi.") + "</p>" +
      '<p class="mu">' + tmL("Rough test: entry on the confirmation close, stop beyond the zone, target 2R, no spread or slippage. Past results do not promise future results.", "Mota test: confirmation ke close par entry, zone ke paar stop, 2R target, spread aur slippage nahi. Maazi ke nataij mustaqbil ki zamanat nahi.") + "</p>"; }
  function tmCkHtml(tm, short) { if (!tm.ckDir || !tm.ck.length) return '<p class="mu">' + tmL("No clear direction on the bigger timeframe yet.", "Bare timeframe par abhi wazeh direction nahi.") + "</p>";
    var yes = tm.ck.filter(function (c) { return c[2]; }).length, v = yes >= 5 ? tmL("STRONG: conditions ready", "MAZBOOT: halaat tayyar") : yes >= 3 ? tmL("WAIT: something is missing", "INTEZAR: abhi kuch kami hai") : tmL("NO TRADE", "TRADE NAHI");
    return '<div class="ckh">' + (short ? "✔ " : "") + (tm.ckDir > 0 ? "BUY" : "SELL") + " checklist: <b>" + yes + "/6</b> · <b class=\"" + (yes >= 5 ? "ok" : yes >= 3 ? "wt" : "no") + '">' + v + "</b></div>" + (short ? [] : tm.ck).map(function (c, k) { return '<span class="' + (c[2] ? "ok" : "no") + '">' + (k + 1) + ". " + (c[2] ? "✓ " : "✗ ") + tmL(c[0], c[1]) + "</span>"; }).join("<br>"); }
  function tmiRender() { var s = tmInst(), r = s && stRes[s.u], tm = r && r._tm; if (!s || !tm || (s.inp.ideas || "yes") === "no") { tmi.hidden = true; return; }
    tmi.hidden = false; tmi.classList.toggle("min", TMIMIN); tmAlert(tm);
    var trs = (tm.tr || []).map(function (t) { return t.n + ": <b class=\"" + (t.t > 0 ? "ok" : t.t < 0 ? "no" : "") + '">' + (t.t > 0 ? "▲" : t.t < 0 ? "▼" : "–") + "</b>"; }).join(" · ");
    var h = '<div class="hd"><span class="tt">💡 ' + tmL("Trade ideas", "Trade ideas") + "</span>" + (trs ? '<span class="mu">' + trs + "</span>" : "") + '<button type="button" data-ix="al" title="' + tmL("Sound + message when an idea becomes POSSIBLE NOW", "Idea POSSIBLE NOW hone par awaaz + message") + '" aria-pressed="' + TMAL + '"' + (TMAL ? ' class="on"' : "") + ">" + (TMAL ? "🔔" : "🔕") + '</button><button type="button" data-ix="min" aria-label="' + (TMIMIN ? "Expand" : "Minimise") + '">' + (TMIMIN ? "+" : "–") + "</button></div>";
    h += '<div class="ls">' + (tm.ideas.length ? tm.ideas.map(function (x) { var B = x.dir > 0, st = x.now ? tmL("POSSIBLE NOW", "POSSIBLE NOW") : x.at ? tmL("at zone · wait for confirmation", "zone par · confirmation ka intezar") : tmL("waiting · ", "intezar · ") + fmt(x.dist) + tmL(" away", " door");
        return '<div class="ia ro ' + (B ? "b" : "s") + (x.now ? " now" : "") + '" data-id="' + x.dir + '" role="button" tabindex="0" title="' + tmL("Click for the full evidence and lesson", "Poori daleel aur lesson ke liye click karein") + '"><div class="ih"><b>' + (B ? "▲ BUY" : "▼ SELL") + '</b><span class="sc">' + x.sc + "/10 · " + tmGrade(x.sc) + '</span></div><div class="mu">' + st + " · " + fmt(x.z.bot) + " – " + fmt(x.z.top) + (x.risk ? ' · <span class="no">RISK</span>' : "") + "</div></div>"; }).join("") : '<p class="mu">' + tmL("No zone near price yet.", "Price ke qareeb abhi koi zone nahi.") + "</p>") +
      (tm.hist && tm.hist.all.n ? '<div class="ia ck" data-id="hist" role="button" tabindex="0">📊 ' + tmL("Past ideas here: ", "Yahan pichle ideas: ") + "<b>" + tm.hist.all.n + "</b> · " + tmL("win", "jeet") + " <b>" + tm.hist.all.p + "%</b> (2R)" + (tm.hist.sc.length ? '<br><span class="mu">' + tm.hist.sc.map(function (r) { return r[0] + ": " + r[1].p + "%"; }).join(" · ") + "</span>" : "") + "</div>" : "") +
      '<div class="ia ck" data-id="ck" role="button" tabindex="0"><b>' + tmCkHtml(tm, true) + "</div>" +
      '<p class="mu">' + tmL("Ideas, not signals. Size with the ", "Idea hai, signal nahi. Lot size ") + '<a href="/lot-size-calculator.html" target="_blank" rel="noopener">' + tmL("lot size calculator", "calculator se nikalein") + "</a>.</p></div>";
    tmi.innerHTML = h; if (!tmiPlaced && box.clientWidth) { tmiPlaced = true; tmPos(tmi, "qlc-tmipos"); } }
  tmi.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b && b.getAttribute("data-ix") === "min") { TMIMIN = !TMIMIN; tmiRender(); return; }
    if (b && b.getAttribute("data-ix") === "al") { TMAL = !TMAL; try { localStorage.setItem("qlc-tmal", TMAL ? "1" : "0"); } catch (x) {} if (TMAL) { beep(); toastMsg(tmL("Alerts on: you will hear a sound when an idea becomes POSSIBLE NOW (keep this tab open).", "Alert on: idea POSSIBLE NOW hone par awaaz aayegi (yeh tab khula rakhein).")); } tmiRender(); return; }
    if (e.target.closest("a")) return; var it = e.target.closest(".ia"); if (!it) return; var s = tmInst(), r = s && stRes[s.u]; if (!r) return; var id = it.getAttribute("data-id");
    if (id === "ck" || id === "hist") TMSEL = { u: s.u, id: id, t: id, d: {}, hl: [] };
    else { var x = (r._tm.ideas || []).filter(function (y) { return String(y.dir) === id; })[0]; if (!x) return; TMSEL = { u: s.u, id: "idea" + x.dir, t: "idea", d: x, hl: x.hl }; tmFocus(); }
    TMMIN = false; tmRender(); dirty = true; });
  tmi.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.closest(".ia")) { e.preventDefault(); e.target.click(); } });
  function tmUnfocus() { TMFOCUS = false; clearTimeout(tmTimer); dirty = true; tmRender(); }
  function tmFocus() { TMFOCUS = true; clearTimeout(tmTimer); tmTimer = setTimeout(tmUnfocus, 60000); dirty = true;
    /* bring the candles of the lesson into view when they are off screen */
    try { var ix = (TMSEL && TMSEL.hl || []).map(function (h) { return h[0]; }); if (!ix.length) return; var a = Math.min.apply(null, ix), b = Math.max.apply(null, ix), ts = chart.timeScale(), vr = ts.getVisibleLogicalRange(); if (!vr) return;
      var w = vr.to - vr.from; if (a >= vr.from + 1 && b <= vr.to - 1) return; var mid = (a + b) / 2; w = Math.max(w, b - a + 20); ts.setVisibleLogicalRange({ from: mid - w / 2, to: mid + w / 2 }); } catch (e) {} }
  window.addEventListener("keydown", function (e) { if (e.key !== "Escape" || !TMSEL) return; if (TMFOCUS) tmUnfocus(); else { TMSEL = null; dirty = true; tmRender(); } });
  function tmInst() { return STD.filter(function (s) { return s.t === "smc_tm" && stShow(s); })[0]; }
  function tmL(en, ur) { return TMLANG === "ur" ? ur : en; }
  function tmDate(i) { var D = D_last; if (!D || D.T[i] === undefined) return ""; try { return new Date(D.T[i] * 1000).toLocaleString([], { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) { return ""; } }
  function tmOn(t, d) { var D = D_last, cp = D ? D.C[D.C.length - 1] : null, f = function (v) { return fmt(v); }, rows = [];
    if (t === "bos" || t === "choch") { rows.push(tmL((d.dir > 0 ? "Bullish " : "Bearish ") + (t === "bos" ? "BOS" : "CHoCH") + " at " + f(d.p) + ".", (d.dir > 0 ? "Bullish " : "Bearish ") + (t === "bos" ? "BOS" : "CHoCH") + " " + f(d.p) + " par."));
      rows.push(tmL("Swing made on " + tmDate(d.from) + ", broken by a candle close on " + tmDate(d.i) + ".", "Swing " + tmDate(d.from) + " ko bana, " + tmDate(d.i) + " ko candle close se toota."));
      rows.push(tmL("Break strength: " + "★★★".slice(0, d.st) + " (" + ["", "weak", "normal", "strong"][d.st] + " close).", "Break ki taqat: " + "★★★".slice(0, d.st) + " (" + ["", "kamzor", "normal", "mazboot"][d.st] + " close).")); }
    else if (t === "ibos" || t === "ichoch") rows.push(tmL("Small break at " + f(d.p) + " on " + tmDate(d.i) + ".", "Chhota break " + f(d.p) + " par, " + tmDate(d.i) + " ko."));
    else if (/^(hh|hl|lh|ll)$/.test(t)) rows.push(tmL("Swing " + (d.hi ? "high" : "low") + " at " + f(d.p) + " (" + tmDate(d.i) + ").", "Swing " + (d.hi ? "high" : "low") + " " + f(d.p) + " par (" + tmDate(d.i) + ")."));
    else if (t === "bsl" || t === "ssl") { rows.push(tmL("Level " + f(d.p) + ", still untouched.", "Level " + f(d.p) + ", abhi tak chhua nahi gaya.")); if (cp !== null) rows.push(tmL("Distance from price now: " + f(Math.abs(d.p - cp)) + ".", "Abhi ki price se faasla: " + f(Math.abs(d.p - cp)) + ".")); }
    else if (t === "eqh" || t === "eql") rows.push(tmL("Equal " + (d.hi ? "highs" : "lows") + " at " + f(d.p) + ": " + (d.sw === null ? "not swept yet, liquidity still there." : "swept on " + tmDate(d.sw) + "."), "Equal " + (d.hi ? "highs" : "lows") + " " + f(d.p) + " par: " + (d.sw === null ? "abhi sweep nahi hui, liquidity mojood hai." : tmDate(d.sw) + " ko sweep ho gayi.")));
    else if (t === "sweep") rows.push(tmL((d.hi ? "Buy-side" : "Sell-side") + " sweep of " + f(d.p) + " on " + tmDate(d.i) + ": the wick went " + (d.hi ? "above" : "below") + " and the candle closed back.", (d.hi ? "Buy-side" : "Sell-side") + " sweep " + f(d.p) + " ka, " + tmDate(d.i) + " ko: wick " + (d.hi ? "upar" : "neeche") + " gayi aur candle wapas close hui."));
    else if (t === "ob") { rows.push(tmL((d.dir > 0 ? "Bullish" : "Bearish") + " order block " + f(d.bot) + " – " + f(d.top) + ", " + (d.tested ? "already tested" : "fresh (not tested)") + ".", (d.dir > 0 ? "Bullish" : "Bearish") + " order block " + f(d.bot) + " – " + f(d.top) + ", " + (d.tested ? "pehle test ho chuka" : "fresh (abhi test nahi hua)") + "."));
      rows.push(tmL("Quality: " + "★★★★★".slice(0, d.sc) + " " + d.sc + "/5", "Quality: " + "★★★★★".slice(0, d.sc) + " " + d.sc + "/5"));
      rows.push('<span class="ck">' + d.r.map(function (x) { var ur = { "Broke swing structure": "Swing structure toda", "Strong move away (displacement)": "Tez move (displacement)", "Left a Fair Value Gap": "Fair Value Gap chhora", "Took liquidity first": "Pehle liquidity li", "Fresh (not tested yet)": "Fresh (abhi test nahi hua)" }[x[0]];
        return '<span class="' + (x[1] ? "ok" : "no") + '">' + (x[1] ? "✓ " : "✗ ") + tmL(x[0], ur) + "</span>"; }).join("<br>") + "</span>"); }
    else if (t === "htfob") rows.push(tmL(d.tf + " " + (d.dir > 0 ? "bullish" : "bearish") + " order block " + f(d.bot) + " – " + f(d.top) + ", quality " + d.q + "/5, " + (d.tested ? "already tested" : "fresh") + ".", d.tf + " " + (d.dir > 0 ? "bullish" : "bearish") + " order block " + f(d.bot) + " – " + f(d.top) + ", quality " + d.q + "/5, " + (d.tested ? "pehle test ho chuka" : "fresh") + ".") + (d.ev && d.ev.length ? "<br>" + tmL("Evidence in this zone: ", "Is zone mein daleel: ") + "<b>" + d.ev.join(" + ") + "</b>" : ""));
    else if (t === "idea") { rows.push(tmIdeaHtml(d, true)); var R0 = stRes[TMSEL.u], H0 = R0 && R0._tm && R0._tm.hist; if (H0 && H0.all.n) { var hs = H0.scOf(d.sc); rows.push(tmL("Past ideas on this chart with a similar score: ", "Is chart par milte julte score wale pichle ideas: ") + (hs.n ? "<b>" + hs.n + "</b>, " + tmL("win", "jeet") + " <b>" + hs.p + "%</b> (2R)" : tmL("none yet", "abhi koi nahi"))); } }
    else if (t === "hist") { var R1 = stRes[TMSEL.u], H1 = R1 && R1._tm && R1._tm.hist; rows.push(tmHistHtml(H1)); }
    else if (t === "sesliq") rows.push(tmL(d.s + " session " + (d.hi ? "high" : "low") + " at " + f(d.p) + (d.tk === null ? ": not taken yet, liquidity still waiting." : ": already taken (swept)."), d.s + " session ka " + (d.hi ? "high" : "low") + " " + f(d.p) + (d.tk === null ? ": abhi nahi liya gaya, liquidity wahan intezar mein hai." : ": le liya gaya (sweep).")));
    else if (t === "ck") { var R = stRes[TMSEL.u], tm2 = R && R._tm; rows.push(tm2 ? tmCkHtml(tm2) : ""); }
    else if (t === "breaker") rows.push(tmL("Old " + (d.dir > 0 ? "bearish" : "bullish") + " block " + f(d.bot) + " – " + f(d.top) + " failed on " + tmDate(d.end) + ". It now works as " + (d.dir > 0 ? "support" : "resistance") + ".", "Purana block " + f(d.bot) + " – " + f(d.top) + " " + tmDate(d.end) + " ko fail hua. Ab yeh " + (d.dir > 0 ? "support" : "resistance") + " ka kaam karta hai."));
    else if (t === "prem" || t === "disc" || t === "eq") { rows.push(tmL("Range " + f(d.lo) + " – " + f(d.hi) + ", 50% at " + f(d.eq) + ".", "Range " + f(d.lo) + " – " + f(d.hi) + ", 50% " + f(d.eq) + " par."));
      if (cp !== null) rows.push(tmL("Price now is in " + (cp > d.eq ? "PREMIUM (look for sells)" : "DISCOUNT (look for buys)") + ".", "Abhi price " + (cp > d.eq ? "PREMIUM mein hai (sell dhoondein)" : "DISCOUNT mein hai (buy dhoondein)") + ".")); }
    else if (t === "idm") rows.push(tmL("Inducement at " + f(d.p) + ": " + (d.tk === null ? "not taken yet. Wait for it to be swept." : "taken on " + tmDate(d.tk) + ". The zone beyond it is now the real area."), "Inducement " + f(d.p) + " par: " + (d.tk === null ? "abhi nahi liya gaya. Sweep ka intezar karein." : tmDate(d.tk) + " ko le liya gaya. Ab is ke paar wala zone asal jagah hai.")));
    return rows.join("<br>"); }
  function tmRender() { var s = tmInst(); if (!s) { tmp.hidden = true; if (TMSEL) { TMSEL = null; dirty = true; } return; } tmp.hidden = false; tmp.classList.toggle("min", TMMIN); if (!tmpPlaced && box.clientWidth) { tmpPlaced = true; tmPos(tmp, "qlc-tmpos"); }
    var r = stRes[s.u], info = r && r._tm, tr = function (v) { return v > 0 ? tmL("Bullish", "Bullish") : v < 0 ? tmL("Bearish", "Bearish") : tmL("No trend yet", "Abhi trend nahi"); };
    var h = '<div class="hd"><span class="tt">🎓 ' + tmL("SMC Teacher Mode", "SMC Teacher Mode") + '</span><span class="lg"><button type="button" data-tl="en"' + (TMLANG === "en" ? ' class="on"' : "") + '>EN</button><button type="button" data-tl="ur"' + (TMLANG === "ur" ? ' class="on"' : "") + '>Roman Urdu</button></span><button type="button" data-tx="min" aria-label="' + (TMMIN ? "Expand" : "Minimise") + '">' + (TMMIN ? "+" : "–") + "</button></div>" +
      '<div class="tabs">' + TMTABS.map(function (t) { var on = (s.inp[t[0]] || (t[0] === "ins" ? "no" : "yes")) === "yes"; return '<button type="button" data-tt="' + t[0] + '"' + (on ? ' class="on"' : "") + ' aria-pressed="' + on + '">' + t[1] + "</button>"; }).join("") + "</div>" +
      (info ? '<div class="tr">' + tmL("Swing trend", "Swing trend") + ": <b>" + tr(info.trend) + "</b> · " + tmL("Internal", "Internal") + ": <b>" + tr(info.itrend) + "</b></div>" : "") +
      (TMSEL && TMFOCUS ? '<button type="button" class="fo" data-tx="all">' + tmL("Focus Mode on · show everything (Esc)", "Focus Mode on · sab dikhayein (Esc)") + "</button>" : "") +
      (TMSEL && !TMFOCUS && TMSEL.t !== "ck" && TMSEL.t !== "hist" ? '<div class="fb"><button type="button" data-tx="foc">🔍 ' + tmL("Show it on the chart again", "Chart par dobara dikhayein") + '</button><button type="button" data-tx="close">✕ ' + tmL("Close lesson", "Lesson band karein") + "</button></div>" : "") +
      (TMSEL && (TMSEL.t === "ck" || TMSEL.t === "hist") ? '<div class="fb"><button type="button" data-tx="close">✕ ' + tmL("Close", "Band karein") + "</button></div>" : "");
    var L = TMSEL && TML[TMSEL.t] && TML[TMSEL.t][TMLANG === "ur" ? "ur" : "en"];
    if (!L) h += '<div class="ls"><p><b>' + tmL("Click any label on the chart", "Chart par kisi bhi label par click karein") + "</b> (BOS, CHoCH, HL, OB, BSL, ✕, IDM, Premium…).</p><p>" +
      tmL("Teacher Mode will explain what it is, how it formed, where it is on this chart and how to use it. The candles that built it light up in orange.", "Teacher Mode batayega yeh kya hai, kaise bana, is chart par kahan hai aur trade mein kaise istemal karein. Jin candles ne isay banaya woh orange mein chamak jayengi.") + "</p><p class=\"mu\">" +
      tmL("Education tool, not signals. Your entry, stop and lot are your decision.", "Yeh taleem ka tool hai, signal nahi. Entry, stop aur lot aap ka faisla hai.") + "</p></div>";
    else { var lk = TMLINK[TMSEL.t];
      h += '<div class="ls"><h4>' + L[0] + "</h4><p><b>" + tmL("What is it?", "Yeh kya hai?") + "</b> " + L[1] + "</p><b>" + tmL("How it forms", "Kaise banta hai") + "</b><ol>" + (TMSEL.t === "ob" && TMSEL.d && TMSEL.d.dir < 0 ? TML.ob[TMLANG === "ur" ? "urB" : "enB"] : L[2]).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ol><p><b>" + tmL("Why it matters", "Kyun zaroori hai") + "</b> " + L[3] + '</p><div class="oc"><b>' + tmL("On this chart", "Is chart par") + "</b><br>" + tmOn(TMSEL.t, TMSEL.d) + "</div><b>" + tmL("How to use it", "Trade mein kaise istemal karein") + "</b><ul>" + L[4].map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul>" +
        (lk ? '<p class="mu">' + tmL("Full lesson: ", "Poora lesson: ") + '<a href="/' + lk + (TMLANG === "ur" ? "" : "-en") + '.html" target="_blank" rel="noopener">' + tmL("free SMC course", "free SMC course (Urdu)") + "</a></p>" : "") + "</div>"; }
    tmp.innerHTML = h; }
  tmp.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var s = tmInst(); if (!s) return;
    if (b.hasAttribute("data-tl")) { TMLANG = b.getAttribute("data-tl"); try { localStorage.setItem("qlc-tmlang", TMLANG); } catch (x) {} tmRender(); tmiRender(); return; }
    if (b.hasAttribute("data-tt")) { var k = b.getAttribute("data-tt"); s.inp[k] = (s.inp[k] || (k === "ins" ? "no" : "yes")) === "yes" ? "no" : "yes"; if (TMSEL) TMSEL = null; stSave(); stData(); dirty = true; tmRender(); return; }
    var a = b.getAttribute("data-tx"); if (a === "min") { TMMIN = !TMMIN; tmRender(); } else if (a === "all") tmUnfocus(); else if (a === "foc") { tmFocus(); tmRender(); } else if (a === "close") { TMFOCUS = false; clearTimeout(tmTimer); TMSEL = null; dirty = true; tmRender(); } });
  function tmSync() { if (!TMSEL) return; var r = stRes[TMSEL.u]; if (!r || !r._z) return; for (var i = 0; i < r._z.length; i++) { var z = r._z[i]; if (z.tm && z.tm.id === TMSEL.id) { TMSEL.d = z.tm.d; TMSEL.hl = z.tm.hl; return; } } }
  function tmHit(q) { var best = null; for (var i = TMH.length - 1; i >= 0; i--) { var h = TMH[i];
      if (h.seg) { var s = h.seg, dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy || 1, u = Math.max(0, Math.min(1, ((q.x - s[0]) * dx + (q.y - s[1]) * dy) / L2)), ex = s[0] + u * dx - q.x, ey = s[1] + u * dy - q.y; if (ex * ex + ey * ey <= 25) return h; continue; }
      if (q.x >= h.x0 && q.x <= h.x1 && q.y >= h.y0 && q.y <= h.y1) { var ar = (h.x1 - h.x0) * (h.y1 - h.y0) * (h.lb ? 0.01 : 1); if (!best || ar < best[1]) best = [h, ar]; } } return best ? best[0] : null; }
  var tmDown = null;
  box.addEventListener("pointerdown", function (e) { tmDown = { x: e.clientX, y: e.clientY }; }, true);
  box.addEventListener("click", function (e) { if (tool !== "cursor" || !TMH.length || !tmDown) return; if (Math.abs(e.clientX - tmDown.x) > 5 || Math.abs(e.clientY - tmDown.y) > 5) return;
    if (e.target.closest && e.target.closest(".qlc-tmp,.qlc-ftb,.qlc-ftp,.qlc-cm,.qlc-favb,.qlc-note,.qlc-wl,.qlc-dlg")) return;
    var q = pos(e); if (hit(q.x, q.y)) return; var h = tmHit(q); if (!h) return;
    TMSEL = { u: h.u, id: h.z.tm.id, t: h.z.tm.t, d: h.z.tm.d, hl: h.z.tm.hl }; tmFocus(); TMMIN = false; tmRender(); });
  function tmHighlight() { if (!TMSEL || !TMFOCUS || !D_last) return; var s = stFind(TMSEL.u); if (!s || !stShow(s)) return; var D = D_last, bs = 8; try { bs = chart.timeScale().options().barSpacing || 8; } catch (e) {} var w = Math.max(5, bs * 0.85), used = [];
    cx.save(); cx.setLineDash([]);
    (TMSEL.hl || []).forEach(function (hh, k) { var i = hh[0]; if (i < 0 || i >= D.C.length) return; var x = t2x(D.T[i]), yt = p2y(D.H[i]), yb = p2y(D.L[i]); if (x === null || yt === null || yb === null) return;
      cx.strokeStyle = "#ff6d00"; cx.lineWidth = 1.6; cx.fillStyle = "rgba(255,109,0,.10)"; cx.fillRect(x - w / 2 - 3, yt - 4, w + 6, yb - yt + 8); cx.strokeRect(x - w / 2 - 3, yt - 4, w + 6, yb - yt + 8);
      cx.font = "600 11px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif"; var lw0 = cx.measureText(hh[1]).width + 30, by = tmPlace(x - 9, yt - 8, lw0, -1, 18)[1] - 8; used.push({ x: x, y: by });
      cx.fillStyle = "#ff6d00"; cx.beginPath(); cx.arc(x, by, 7.5, 0, Math.PI * 2); cx.fill(); cx.fillStyle = "#fff"; cx.font = "700 10px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(String(k + 1), x, by + 0.5);
      cx.font = "600 11px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,Ubuntu,sans-serif"; cx.textAlign = "left"; var tw = cx.measureText(hh[1]).width; cx.fillStyle = dark() ? "rgba(19,23,34,.88)" : "rgba(255,255,255,.92)"; cx.fillRect(x + 10, by - 8, tw + 8, 16); cx.fillStyle = "#ff6d00"; cx.fillText(hh[1], x + 14, by + 0.5); });
    cx.restore(); cx.textAlign = "left"; cx.textBaseline = "alphabetic"; }

  /* legends: overlay studies under the main legend; pane studies at the top-left of their own pane */
  var sleg = document.createElement("div"); sleg.className = "qlc-ileg qlc-sleg"; lw.appendChild(sleg);
  var pleg = document.createElement("div"); pleg.className = "qlc-plegs"; box.appendChild(pleg);
  function legRow(s) { var n = stName(s); return '<div class="r' + (s.hid ? " off" : "") + '" data-su="' + s.u + '"><span>' + n + '</span><span class="v"></span>' +
    '<button type="button" data-sa="hide" title="' + (s.hid ? "Show" : "Hide") + '" aria-label="Hide or show ' + n + '">' + svg("eye") + '</button><button type="button" data-sa="set" title="Settings" aria-label="Settings of ' + n + '">' + svg("set") + '</button><button type="button" data-sa="rm" title="Remove" aria-label="Remove ' + n + '">✕</button><button type="button" data-sa="more" title="More" aria-label="More options">⋯</button></div>'; }
  function stLegRender() { if (sym.tv) { sleg.innerHTML = ""; pleg.innerHTML = ""; return; }
    sleg.innerHTML = STD.filter(function (s) { return !SDEF[s.t].p && !stHost(s) && visOK(s); }).map(legRow).join("");
    pleg.innerHTML = STD.filter(function (s) { return SDEF[s.t].p && stShow(s); }).map(function (s) { return '<div class="qlc-pl qlc-ileg" data-pu="' + s.u + '">' + legRow(s) + STD.filter(function (d) { return !SDEF[d.t].p && stHost(d) === s; }).map(legRow).join("") + "</div>"; }).join("") +
      STD.filter(function (s) { return SDEF[s.t].p && s.hid && visOK(s); }).map(function (s) { return '<div class="qlc-pl qlc-ileg qlc-plh">' + legRow(s) + "</div>"; }).join("");
    stLegPos(); setTimeout(stLegPos, 80); setTimeout(stLegPos, 480); tmSync(); tmRender(); tmiRender(); }
  function stLegPos() { var br = box.getBoundingClientRect(), hid = 0; pleg.querySelectorAll(".qlc-pl").forEach(function (el) { var u = el.getAttribute("data-pu"), o = u && STSER[u]; if (!o) { el.style.top = (paneH() - 24 - 22 * hid++) + "px"; return; } var pn = chart.panes()[o.pane]; if (!pn) return; var he = pn.getHTMLElement && pn.getHTMLElement(); if (!he) return; var r = he.getBoundingClientRect(); el.style.top = (r.top - br.top + 3) + "px"; }); }
  function stLeg(i) { if (i < 0) i = raw.length - 1; root.querySelectorAll("[data-su]").forEach(function (r) { var s = STD.filter(function (x) { return String(x.u) === r.getAttribute("data-su"); })[0], res = s && stRes[s.u]; if (!s || !res) return;
    var v = s.slv === false ? "" : SDEF[s.t].o.map(function (pl) { var a = res[pl[0]], x = a ? nz(a[i]) : null; if (x === null || !s.pl[pl[0]].on) return ""; var dp = SDEF[s.t].p ? (Math.abs(x) >= 1e5 ? 0 : 2) : DP(); return '<i style="color:' + s.pl[pl[0]].c + '">' + (SDEF[s.t].p && Math.abs(x) >= 1e5 ? fmtV(x) : (+x).toFixed(dp)) + "</i> "; }).join(""), sp = r.querySelector(".v"); if (sp && sp.innerHTML !== v) sp.innerHTML = v; }); }
  setInterval(function () { if (!document.hidden && pleg.children.length) stLegPos(); }, 700);
  function stFind(u) { return STD.filter(function (x) { return String(x.u) === String(u); })[0]; }
  function stAct(a, s, anchor) {
    if (a === "hide") { s.hid = !s.hid; stRebuild(); }
    else if (a === "rm") { (function rm(x) { stDeps(x).forEach(rm); var j = STD.indexOf(x); if (j >= 0) STD.splice(j, 1); delete stRes[x.u]; })(s); stRebuild(); }
    else if (a === "on") { sdOn = s; sdOpenList(); toastMsg("Pick an indicator to apply on " + stName(s) + "."); }
    else if (a === "set") sdOpen(s);
    else if (a === "dup") { var c = JSON.parse(JSON.stringify(s)); c.u = ++stUid; STD.splice(STD.indexOf(s) + 1, 0, c); stRebuild(); }
    else if (a === "more") { var r = anchor.getBoundingClientRect(), br = box.getBoundingClientRect(); cmShow([stName(s), ["st_on", "Add indicator on " + SDEF[s.t].sh + "…"], ["st_set", "Settings…"], ["st_dup", "Duplicate"], ["st_hide", s.hid ? "Show" : "Hide"], "-", ["st_rm", "Remove"]], { x: r.left - br.left - XO(), y: r.bottom - br.top + 4 }); stMenuFor = s; }
  }
  var stMenuFor = null;
  [sleg, pleg].forEach(function (el) {
    el.addEventListener("click", function (e) { var b = e.target.closest("[data-sa]"), r = e.target.closest("[data-su]"); if (!b || !r) return; e.stopPropagation(); var s = stFind(r.getAttribute("data-su")); if (s) stAct(b.getAttribute("data-sa"), s, b); });
    el.addEventListener("dblclick", function (e) { var r = e.target.closest("[data-su]"); e.stopPropagation(); if (r) { var s = stFind(r.getAttribute("data-su")); if (s) sdOpen(s); } });
    el.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
  });
  /* "Indicators, metrics & strategies" dialog */
  var sdlg = document.createElement("div"); sdlg.className = "qlc-dlg qlc-sdlg"; sdlg.hidden = true; sdlg.setAttribute("role", "dialog"); sdlg.setAttribute("aria-modal", "true"); sdlg.setAttribute("aria-label", "Indicators, metrics and strategies"); root.appendChild(sdlg);
  var sCat = "all", sQ = "";
  function iList() { var L = Object.keys(SDEF).map(function (k) { return [k, SDEF[k].n, SDEF[k].c]; }).concat(LEGI); L.sort(function (a, b) { return a[1].localeCompare(b[1]); }); return L; }
  /* search order (20 Dec 2026): the standard built-in indicator first, like TradingView. "rsi" -> Relative Strength Index, then other RSI types.
     rank: exact short name / initials > name starts with it > a word starts with it > anywhere in the name > only in the description; ties: standard ones, then Top list, then A-Z */
  var CORE = "sma ema wma hma vwma dema tema smma lsma macross ribbon bb kc dc env ichi psar st vwap alli zz rsi macd stoch srsi cci atr adx dmi wpr mom roc ao obv mfi cmf trix bbpb bbw hv aroon chop dpo tsi vi bop ad pvt cmo uo efi copp ppo pvol l_vol l_pdhl".split(" ");
  function sdRank(L, q) {
    var top = TOPL.map(function (x) { return x[0]; });
    function sc(x) {
      var d = SDEF[x[0]], nm = x[1].toLowerCase(), sh = d ? d.sh.toLowerCase() : "", w = nm.replace(/\(.*?\)/g, " ").split(/[^a-z0-9%]+/).filter(Boolean), ini = w.map(function (t) { return t[0]; }).join("");
      var pa = (nm.match(/\(([^)]+)\)/) || [])[1]; pa = pa ? pa.toLowerCase() : "";
      if (sh === q || nm === q || ini === q || pa === q || x[0] === q) return 0;
      if (nm.indexOf(q) === 0 || sh.indexOf(q) === 0) return 1;
      if (nm.split(/[^a-z0-9%]+/).some(function (t) { return t && t.indexOf(q) === 0; }) || sh.split(/[^a-z0-9%]+/).some(function (t) { return t && t.indexOf(q) === 0; })) return 2;
      if (nm.indexOf(q) >= 0 || sh.indexOf(q) >= 0) return 3;
      return 4;
    }
    return L.map(function (x, i) { var c = CORE.indexOf(x[0]), t = top.indexOf(x[0]); return [x, sc(x), c >= 0 ? 0 : 1, t >= 0 ? t : 999, i]; })
      .sort(function (a, b) { return a[1] - b[1] || a[2] - b[2] || a[3] - b[3] || a[4] - b[4]; }).map(function (r) { return r[0]; });
  }
  function sdRows() { var q = sQ.trim().toLowerCase(), L;
    if (sCat === "top" && !q) L = TOPL.filter(function (x) { return SDEF[x[0]]; }).map(function (x, j) { return [x[0], SDEF[x[0]].n, SDEF[x[0]].c, (j + 1) + ". " + x[1]]; });
    else L = iList().filter(function (x) { if (q) return (x[1] + " " + (SDEF[x[0]] ? SDEF[x[0]].sh + " " + SDEF[x[0]].c + " " + (SDEF[x[0]].ds || "") : "")).toLowerCase().indexOf(q) >= 0; return sCat === "all" || (sCat === "fav" ? IFAV.indexOf(x[0]) >= 0 : x[2] === sCat || (sCat === "vol" && x[2] === "vp")); });
    var VPO = ["vp_vr", "vp_ses", "vp_fix", "tpo"], vpF = function (A) { return A.filter(function (x) { return x[2] === "vp"; }).sort(function (u, v) { return VPO.indexOf(u[0]) - VPO.indexOf(v[0]); }); };
    if (!q && (sCat === "all" || sCat === "vp")) L = vpF(L).concat(L.filter(function (x) { return x[2] !== "vp"; }));
    if (q) L = sdRank(L, q);
    if (!L.length) return '<p class="qlc-snone">' + (sCat === "fav" && !q ? "Click the star next to an indicator to add it to your favorites." : "No indicators match your search.") + "</p>";
    return L.map(function (x) { var f = IFAV.indexOf(x[0]) >= 0, cnt = SDEF[x[0]] ? STD.filter(function (s) { return s.t === x[0]; }).length : (ind[x[0].slice(2)] ? 1 : 0); return '<div class="qlc-srow" data-sk="' + x[0] + '" role="button" tabindex="0"><i class="qlc-sstar' + (f ? " on" : "") + '" data-sf="' + x[0] + '" title="' + (f ? "Remove from favorites" : "Add to favorites") + '">' + svg("star") + '</i><span>' + x[1] + (x[3] || (SDEF[x[0]] && SDEF[x[0]].ds) ? '<small>' + (x[3] || SDEF[x[0]].ds) + "</small>" : "") + "</span>" + (cnt ? '<b title="On the chart">' + cnt + "</b>" : "") + "</div>"; }).join(""); }
  function sdRender(keepQ) {
    if (!keepQ || !sdlg.firstChild) sdlg.innerHTML = '<div class="qlc-dbox qlc-sbox"><div class="qlc-dhd"><span>Indicators, metrics &amp; strategies</span><button type="button" data-sx="close" aria-label="Close">×</button></div>' +
      '<div class="qlc-ssearch"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input type="search" placeholder="Search" aria-label="Search indicators" autocomplete="off"></div>' +
      '<div class="qlc-smain"><nav class="qlc-snav"><p>Personal</p>' + SCAT.slice(0, 1).map(sdCat).join("") + "<p>Built-in</p>" + SCAT.slice(1, 11).map(sdCat).join("") + "<p>Concepts</p>" + SCAT.slice(11).map(sdCat).join("") + '</nav><div class="qlc-slist"><div class="qlc-shead">Script name</div><div class="qlc-srows"></div></div></div></div>';
    sdlg.querySelectorAll("[data-sc]").forEach(function (b) { b.classList.toggle("on", !sQ && b.getAttribute("data-sc") === sCat); });
    sdlg.querySelector(".qlc-srows").innerHTML = sdRows(); }
  function sdCat(c) { return '<button type="button" data-sc="' + c[0] + '">' + (c[0] === "fav" ? svg("star") : c[0] === "all" ? svg("line") : c[0] === "top" ? '<b class="qlc-topi">★</b>' : "") + "<span>" + c[1] + "</span></button>"; }
  var sdOn = null;
  function sdOpenList() { sQ = ""; sdRender(); sdlg.hidden = false; var hd = sdlg.querySelector(".qlc-dhd span"); if (hd) hd.textContent = sdOn ? "Add indicator on " + stName(sdOn) : "Indicators, metrics & strategies"; setTimeout(function () { var i = sdlg.querySelector("input"); if (i) i.focus(); }, 30); }
  function sdAdd(k) {
    if (k.indexOf("l_") === 0) { var lk = k.slice(2); ind[lk] = !ind[lk]; store("qlc-ind", JSON.stringify(ind)); var cb = root.querySelector('[data-ind="' + lk + '"]'); if (cb) cb.checked = ind[lk]; fullData(); }
    else { var ns = stNew(k); if (sdOn && stFind(sdOn.u)) { if (SDEF[k].i.some(function (r) { return r[0] === "src"; })) { ns.inp.src = "st:" + sdOn.u + ":" + SDEF[sdOn.t].o[0][0]; STD.splice(STD.indexOf(sdOn) + 1, 0, ns); } else { STD.push(ns); toastMsg(SDEF[k].n + " has no source input, so it was added on price."); } sdOn = null; sdlg.hidden = true; } else STD.push(ns); stRebuild(); }
    sdRender(true); var row = sdlg.querySelector('[data-sk="' + k + '"]'); if (row) { row.classList.add("added"); setTimeout(function () { row.classList.remove("added"); }, 700); } }
  sdlg.addEventListener("click", function (e) {
    if (e.target === sdlg) { sdlg.hidden = true; return; }
    var f = e.target.closest("[data-sf]"); if (f) { e.stopPropagation(); var k = f.getAttribute("data-sf"), j = IFAV.indexOf(k); if (j >= 0) IFAV.splice(j, 1); else IFAV.push(k); store("qlc-ifav", JSON.stringify(IFAV)); sdRender(true); return; }
    var c = e.target.closest("[data-sc]"); if (c) { sCat = c.getAttribute("data-sc"); sQ = ""; sdlg.querySelector("input").value = ""; sdRender(true); return; }
    var r = e.target.closest("[data-sk]"); if (r) { sdAdd(r.getAttribute("data-sk")); return; }
    if (e.target.closest("[data-sx]")) sdlg.hidden = true; });
  sdlg.addEventListener("input", function (e) { if (e.target.type === "search") { sQ = e.target.value; sdRender(true); } });
  sdlg.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") sdlg.hidden = true; if (e.key === "Enter") { var r = e.target.closest("[data-sk]") || (e.target.type === "search" && sdlg.querySelector("[data-sk]")); if (r) sdAdd(r.getAttribute("data-sk")); } });
  /* per-indicator settings: Inputs / Style / Visibility */
  var edlg = document.createElement("div"); edlg.className = "qlc-dlg qlc-edlg"; edlg.hidden = true; edlg.setAttribute("role", "dialog"); edlg.setAttribute("aria-modal", "true"); root.appendChild(edlg);
  var eCur = null, eBak = null, eTab = "inputs";
  function hx2(c) { return /^#[0-9a-f]{6}$/i.test(c) ? c : "#2962ff"; }
  function sdOpen(s) { cmClose(); if (SESSM[s.t] && s.inp && s.inp.tz && sessDef(s.t, s.inp)) { var tz1 = s.inp.tz, nat = s.t === "ict_kz" ? "America/New_York" : "exch"; if (tz1 !== nat) { s.inp.tz = nat; sessConv(s, tz1); s.inp.tz = tz1; } } eCur = s; eBak = JSON.stringify(s); eTab = SDEF[s.t].i.length ? "inputs" : "style"; edRender(); edlg.hidden = false; }
  function edRender() { var s = eCur, d = SDEF[s.t], h = "";
    if (eTab === "inputs") h = d.i.map(function (r) { var v = s.inp[r[0]]; if (Array.isArray(r[3]) && typeof r[3][0] === "string") r = [r[0], r[1], r[2], r[3].map(function (x) { return [x, x]; })]; if (Array.isArray(r[3]) && Array.isArray(r[3][0])) return '<div class="qlc-row"><span>' + r[1] + '</span><select data-ei="' + r[0] + '">' + (r[0] === "src" ? r[3].concat(stSrcOpts(s)) : r[3]).map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === v ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select></div>";
      if (r[3] === "time") return '<div class="qlc-row"><span>' + r[1] + '</span><input type="time" data-ei="' + r[0] + '" value="' + QE(String(v || r[2])) + '"></div>';
      return '<div class="qlc-row"><span>' + r[1] + '</span><input type="number" data-ei="' + r[0] + '" min="' + r[3][0] + '" max="' + r[3][1] + '" step="' + r[3][2] + '" value="' + v + '"></div>'; }).join("") || '<p class="qlc-snone">This indicator has no inputs.</p>';
    else if (eTab === "style") { var sel2 = function (attr, k, list, v, lbl) { return '<select ' + attr + '="' + k + '" aria-label="' + lbl + '">' + list.map(function (x) { return '<option value="' + x[0] + '"' + (String(v) === String(x[0]) ? " selected" : "") + ">" + x[1] + "</option>"; }).join("") + "</select>"; };
      h = d.o.map(function (o) { var p = s.pl[o[0]], kind = o[4] || "l";
        if (kind === "z") return '<div class="qlc-prow"><div class="qlc-row"><label><input type="checkbox" data-eon="' + o[0] + '"' + (p.on ? " checked" : "") + "> " + o[1] + '</label><span class="c2"><input type="color" data-ec="' + o[0] + '" value="' + hx2(p.c) + '" aria-label="' + o[1] + ' colour"></span></div></div>';
        var pt = plType(p, kind), op = p.op === undefined ? 100 : +p.op, lvl = p.lvl !== undefined ? !!p.lvl : s.scale !== false && kind !== "h";
        return '<div class="qlc-prow"><div class="qlc-row"><label><input type="checkbox" data-eon="' + o[0] + '"' + (p.on ? " checked" : "") + "> <b>" + o[1] + '</b></label><span class="c2"><input type="color" data-ec="' + o[0] + '" value="' + hx2(p.c) + '" aria-label="' + o[1] + ' colour">' +
          '<input type="range" min="5" max="100" step="5" data-eop="' + o[0] + '" value="' + op + '" title="Opacity ' + op + '%" aria-label="' + o[1] + ' opacity"><em class="qlc-opv">' + op + "%</em></span></div>" +
          '<div class="qlc-row qlc-psub"><span class="c2">' + sel2("data-ept", o[0], PLT, pt, o[1] + " plot type") + (pt === "hist" ? "" : sel2("data-ew", o[0], W4, p.w, o[1] + " width") + sel2("data-els", o[0], LST, +p.ls || 0, o[1] + " line style")) + "</span></div>" +
          '<div class="qlc-row qlc-psub"><label><input type="checkbox" data-epl="' + o[0] + '"' + (p.pln ? " checked" : "") + '> Price line</label><label><input type="checkbox" data-elv="' + o[0] + '"' + (lvl ? " checked" : "") + '> Label on scale</label>' + (pt === "hist" || pt === "circles" ? "" : '<label><input type="checkbox" data-emk="' + o[0] + '"' + (p.mk !== false ? " checked" : "") + "> Crosshair dot</label>") + "</div></div>"; }).join("") +
      (d.lv ? "<h4>Levels</h4>" + d.lv.map(function (l, j) { var L = s.lv[j]; return '<div class="qlc-prow"><div class="qlc-row"><label><input type="checkbox" data-lon="' + j + '"' + (L.on ? " checked" : "") + "> " + l[0] + '</label><span class="c2"><input type="color" data-lc="' + j + '" value="' + hx2(L.c) + '"><input type="number" data-lv="' + j + '" step="any" value="' + L.v + '"></span></div>' +
        '<div class="qlc-row qlc-psub"><span class="c2">' + sel2("data-llw", j, W4, L.w || 1, l[0] + " width") + sel2("data-lls", j, LST, L.ls === undefined ? 2 : L.ls, l[0] + " line style") + '</span><label><input type="checkbox" data-llb="' + j + '"' + (L.lab ? " checked" : "") + "> Label on scale</label></div></div>"; }).join("") : "") +
      '<h4>Outputs</h4><div class="qlc-row"><label><input type="checkbox" data-escale' + (s.scale !== false ? " checked" : "") + '> Labels on price scale (all)</label></div><div class="qlc-row"><label><input type="checkbox" data-eslv' + (s.slv !== false ? " checked" : "") + "> Values in status line</label></div>" +
      '<div class="qlc-row"><span>Precision</span>' + sel2("data-eprec", "p", [["", "Default"], [0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"], [8, "8"]], s.prec === undefined ? "" : s.prec, "Precision") + "</div>" +
      '<div class="qlc-row qlc-psub"><span>Crosshair dots:</span><button type="button" class="qlc-sbtn" data-ex="mkall">All off</button><button type="button" class="qlc-sbtn" data-ex="mkon">All on</button></div>'; }
    else h = visHTML(s, "e");
    edlg.innerHTML = '<div class="qlc-dbox qlc-ebox"><div class="qlc-dhd"><span>' + SDEF[s.t].n + '</span><button type="button" data-ex="close" aria-label="Close">×</button></div><div class="qlc-htabs">' +
      [["inputs", "Inputs"], ["style", "Style"], ["vis", "Visibility"]].map(function (t2) { return '<button type="button" data-etab="' + t2[0] + '"' + (t2[0] === eTab ? ' class="on"' : "") + ">" + t2[1] + "</button>"; }).join("") + '</div><div class="qlc-dpane">' + h + "</div>" +
      '<div class="qlc-dft"><button type="button" data-ex="def">Defaults</button><span style="display:flex;gap:8px"><button type="button" data-ex="cancel">Cancel</button><button type="button" class="ok" data-ex="ok">Ok</button></span></div></div>'; }
  function stSrcOpts(s) { var bad = {}; (function m(x) { bad[x.u] = 1; stDeps(x).forEach(m); })(s); var o = [];
    STD.forEach(function (x) { if (bad[x.u]) return; SDEF[x.t].o.forEach(function (pl) { o.push(["st:" + x.u + ":" + pl[0], SDEF[x.t].sh + " " + SDEF[x.t].i.filter(function (r) { return r[0] !== "src"; }).map(function (r) { return x.inp[r[0]]; }).join(" ") + ": " + pl[1]]); }); }); return o; }
  function edClose(keep) { if (!keep && eBak && eCur) { var o = JSON.parse(eBak), j = STD.indexOf(eCur); if (j >= 0) { STD[j] = o; } stRebuild(); } edlg.hidden = true; eBak = null; eCur = null; }
  edlg.addEventListener("click", function (e) { if (e.target === edlg) return edClose(false); var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-etab")) { eTab = b.getAttribute("data-etab"); edRender(); return; }
    var a = b.getAttribute("data-ex"); if (a === "ok") edClose(true); else if (a === "cancel" || a === "close") edClose(false);
    else if (a === "mkall" || a === "mkon") { Object.keys(eCur.pl).forEach(function (k) { eCur.pl[k].mk = a === "mkon"; }); stRebuild(); edRender(); }
    else if (a === "def") { var n = stNew(eCur.t); n.u = eCur.u; Object.keys(n).forEach(function (k) { eCur[k] = n[k]; }); stRebuild(); edRender(); } });
  function edChange(e) { var el = e.target, s = eCur; if (!s) return;
    if (el.tagName === "SELECT" && el.getAttribute("data-ei") === "tz" && SESSM[s.t] && sessConv(s, el.value)) { s.inp.tz = el.value; setTimeout(edRender, 0); toastMsg("Session times moved to " + el.options[el.selectedIndex].text); }
    if (el.hasAttribute("data-ei")) { var r = SDEF[s.t].i.filter(function (x) { return x[0] === el.getAttribute("data-ei"); })[0]; if (el.tagName === "SELECT") s.inp[r[0]] = el.value; else if (r[3] === "time") { if (!/^\d{1,2}:\d{2}/.test(el.value)) return; s.inp[r[0]] = el.value.slice(0, 5); } else { var v = +el.value; if (el.value === "" || isNaN(v)) return; s.inp[r[0]] = Math.max(r[3][0], Math.min(r[3][1], v)); } }
    else if (el.hasAttribute("data-eon")) s.pl[el.getAttribute("data-eon")].on = el.checked;
    else if (el.hasAttribute("data-ec")) s.pl[el.getAttribute("data-ec")].c = el.value;
    else if (el.hasAttribute("data-ew")) s.pl[el.getAttribute("data-ew")].w = +el.value;
    else if (el.hasAttribute("data-eop")) { s.pl[el.getAttribute("data-eop")].op = +el.value; var ov = el.parentNode.querySelector(".qlc-opv"); if (ov) ov.textContent = el.value + "%"; }
    else if (el.hasAttribute("data-ept")) { s.pl[el.getAttribute("data-ept")].pt = el.value; stRebuild(); edRender(); return; }
    else if (el.hasAttribute("data-els")) s.pl[el.getAttribute("data-els")].ls = +el.value;
    else if (el.hasAttribute("data-epl")) s.pl[el.getAttribute("data-epl")].pln = el.checked;
    else if (el.hasAttribute("data-elv")) s.pl[el.getAttribute("data-elv")].lvl = el.checked;
    else if (el.hasAttribute("data-emk")) s.pl[el.getAttribute("data-emk")].mk = el.checked;
    else if (el.hasAttribute("data-llw")) s.lv[el.getAttribute("data-llw")].w = +el.value;
    else if (el.hasAttribute("data-lls")) s.lv[el.getAttribute("data-lls")].ls = +el.value;
    else if (el.hasAttribute("data-llb")) s.lv[el.getAttribute("data-llb")].lab = el.checked;
    else if (el.hasAttribute("data-eslv")) s.slv = el.checked;
    else if (el.hasAttribute("data-eprec")) { if (el.value === "") delete s.prec; else s.prec = +el.value; }
    else if (el.hasAttribute("data-lon")) s.lv[el.getAttribute("data-lon")].on = el.checked;
    else if (el.hasAttribute("data-lc")) s.lv[el.getAttribute("data-lc")].c = el.value;
    else if (el.hasAttribute("data-lv")) { if (el.value === "" || isNaN(+el.value)) return; s.lv[el.getAttribute("data-lv")].v = +el.value; }
    else if (el.hasAttribute("data-escale")) s.scale = el.checked;
    else if (visSet(s, el, "e")) {}
    else return; stRebuild(); }
  edlg.addEventListener("change", edChange); edlg.addEventListener("input", function (e) { if (e.target.type === "color" || e.target.type === "number" || e.target.type === "range") edChange(e); });
  edlg.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") edClose(false); if (e.key === "Enter" && e.target.tagName !== "SELECT") edClose(true); });
  (function () { /* one-time move of the old built-in EMA/BB/VWAP/RSI/MACD into the new indicators (same settings) */
    if (store("qlc-mig1")) return; var moved = false;
    ["ema20", "ema50", "ema200", "bb", "vwap", "rsi", "macd"].forEach(function (k) { if (!ind[k]) return; var x = IS[k] || IDEF[k], s;
      if (k.indexOf("ema") === 0) { s = stNew("ema"); s.inp.len = x.len; s.pl.ma = { c: x.color, w: x.w, on: true }; }
      else if (k === "bb") { s = stNew("bb"); s.inp.len = x.len; s.inp.mult = x.mult; s.pl.u.c = x.up; s.pl.m.c = x.mid; s.pl.l.c = x.lo; ["u", "m", "l"].forEach(function (q) { s.pl[q].w = x.w; }); }
      else if (k === "vwap") { s = stNew("vwap"); s.inp.k = 0; s.pl.v = { c: x.color, w: x.w, on: true }; s.pl.u.on = false; s.pl.l.on = false; }
      else if (k === "rsi") { s = stNew("rsi"); s.inp.len = x.len; s.pl.r = { c: x.color, w: x.w, on: true }; s.pl.m.on = false; s.lv[0].v = x.ob; s.lv[2].v = x.os; }
      else { s = stNew("macd"); s.inp.f = x.fast; s.inp.s = x.slow; s.inp.g = x.sig; s.pl.m.c = x.mcol; s.pl.sg.c = x.scol; }
      s.hid = !!x.hid; STD.push(s); ind[k] = false; moved = true; });
    if (moved) { store("qlc-ind", JSON.stringify(ind)); stSave(); root.querySelectorAll("[data-ind]").forEach(function (cb) { cb.checked = !!ind[cb.getAttribute("data-ind")]; }); }
    store("qlc-mig1", "1"); })();
  stOverlays();
  /* ---------- save drawings + indicators to the student's QFT Academy account (works on every device after login) ---------- */
  var SYNC = { sb: null, on: false, busy: 0, LT: {}, timers: {}, last: 0 };
  var SB_URL = "https://ndnusskcokveqemgtlml.supabase.co", SB_KEY = "sb_publishable_6fYYgI-cQvH_bLNZifY-ug_sEi2nP5F", SB_TOK = "sb-ndnusskcokveqemgtlml-auth-token";
  try { SYNC.LT = JSON.parse(localStorage.getItem("qlc-synct") || "{}") || {}; } catch (e) { SYNC.LT = {}; }
  function syncKey(k) { if (/^qlc-draw-/.test(k)) return "d:" + k.slice(9); return { "qlc-std": "std", "qlc-ind": "ind", "qlc-fav": "fav", "qlc-ifav": "ifav", "qlc-dsty": "dsty", "qlc-wl": "wl", "qlc-ctf": "ctf", "qlc-lay": "lay", "qlc-itpl": "itpl" }[k] || null; }
  function lsKey(sk) { return sk.indexOf("d:") === 0 ? "qlc-draw-" + sk.slice(2) : { std: "qlc-std", ind: "qlc-ind", fav: "qlc-fav", ifav: "qlc-ifav", dsty: "qlc-dsty", wl: "qlc-wl", ctf: "qlc-ctf", lay: "qlc-lay", itpl: "qlc-itpl" }[sk]; }
  function ltSave() { try { localStorage.setItem("qlc-synct", JSON.stringify(SYNC.LT)); } catch (e) {} }
  var store0 = store;
  store = function (k, v) { var r = store0(k, v); if (v !== undefined && !SLOT) { var sk = syncKey(k); if (sk) { SYNC.LT[sk] = Date.now(); ltSave(); syncPush(sk); } } return r; };
  var sybadge = document.createElement("p"); sybadge.className = "qlc-sync"; root.appendChild(sybadge);
  var SYT = { en: { out: "☁ Log in or create a free account to save your drawings and indicators on every device", on: "☁ Drawings and indicators are saved to your account", saving: "☁ Saving…", err: "☁ Could not save to your account right now (saved on this device)" },
    ur: { out: "☁ اپنی ڈرائنگز اور انڈیکیٹرز ہر ڈیوائس پر محفوظ رکھنے کے لیے لاگ اِن کریں یا فری اکاؤنٹ بنائیں", on: "☁ ڈرائنگز اور انڈیکیٹرز آپ کے اکاؤنٹ میں محفوظ ہیں", saving: "☁ محفوظ ہو رہا ہے…", err: "☁ ابھی اکاؤنٹ میں محفوظ نہیں ہو سکا (اس ڈیوائس پر محفوظ ہے)" },
    hi: { out: "☁ अपनी ड्रॉइंग और इंडिकेटर हर डिवाइस पर रखने के लिए स्टूडेंट पोर्टल में लॉग इन करें", on: "☁ ड्रॉइंग और इंडिकेटर आपके अकाउंट में सेव हैं", saving: "☁ सेव हो रहा है…", err: "☁ अभी अकाउंट में सेव नहीं हो सका (इस डिवाइस पर सेव है)" } };
  function syBadge(st) { SYNC.st = st || SYNC.st || "out"; if (sym.tv) { sybadge.hidden = true; return; } sybadge.hidden = false; var L2 = SYT[lang] || SYT.en, txt2 = L2[SYNC.st];
    sybadge.dir = lang === "ur" ? "rtl" : "ltr"; sybadge.innerHTML = SYNC.st === "out" ? '<a href="/academy.html?next=' + encodeURIComponent(location.pathname + location.search) + '" data-auth="1">' + txt2 + "</a>" : txt2; acRender(); sybadge.classList.toggle("ok", SYNC.st === "on"); }
  function lsVal(sk) { var raw2 = store0(lsKey(sk)); if (raw2 === null || raw2 === undefined) return null; try { return JSON.parse(raw2); } catch (e) { return null; } }
  function syncPush(sk) { if (!SYNC.on) return; clearTimeout(SYNC.timers[sk]); SYNC.timers[sk] = setTimeout(function () { var v = lsVal(sk), t2 = SYNC.LT[sk] || Date.now(); SYNC.busy++; syBadge("saving");
      SYNC.sb.rpc("save_chart_state", { p_key: sk, p_val: v, p_t: t2 }).then(function (r) { SYNC.busy--; if (r.error) { syBadge("err"); return; } if (r.data && r.data.ok === false && r.data.newer) syncApply({ [sk]: r.data.newer }); if (!SYNC.busy) syBadge("on"); }, function () { SYNC.busy--; syBadge("err"); }); }, 1500); }
  function syncApply(srv) { var changed = false;
    Object.keys(srv || {}).forEach(function (sk) { var it = srv[sk]; if (!it || typeof it.t !== "number" || !lsKey(sk)) return; if (it.t > (SYNC.LT[sk] || 0)) { store0(lsKey(sk), JSON.stringify(it.v)); SYNC.LT[sk] = it.t; changed = true; } });
    if (!changed) return; ltSave();
    loadDrawings();
    try { FAV = JSON.parse(store0("qlc-fav") || "[]") || []; } catch (e) {} try { IFAV = JSON.parse(store0("qlc-ifav") || "[]") || []; } catch (e) {} try { DSTY = JSON.parse(store0("qlc-dsty") || "{}") || {}; var st9 = {}; DSTY = cpFix(DSTY, st9); if (st9.f) store("qlc-dsty", JSON.stringify(DSTY)); } catch (e) {}
    try { var ni = JSON.parse(store0("qlc-ind") || "null"); if (ni) Object.keys(ind).forEach(function (k) { ind[k] = !!ni[k]; }); } catch (e) {}
    try { var ns = JSON.parse(store0("qlc-std") || "[]") || []; STD.length = 0; ns.filter(function (s) { return SDEF[s.t]; }).forEach(function (s) { STD.push(s); stUid = Math.max(stUid, s.u || 0); }); } catch (e) {}
    root.querySelectorAll("[data-ind]").forEach(function (cb) { cb.checked = !!ind[cb.getAttribute("data-ind")]; });
    try { var nw = JSON.parse(store0("qlc-wl") || "null"); if (Array.isArray(nw)) { WL = nw; wlFlt = -1; wlMerge(); wlSaveAll(); wlRender(); wlStart(); } } catch (e) {} favRender(); stOverlays(); paneKey = ""; if (raw.length) fullData(); dirty = true; ftbFor = -2; }
  function syncPull() { if (!SYNC.on) return; SYNC.last = Date.now();
    return SYNC.sb.rpc("get_chart_state").then(function (r) { if (r.error || !r.data) { syBadge("err"); return; } var srv = r.data; syncApply(srv);
      /* upload what this device has and the account does not (or this device changed later) */
      for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i), sk = syncKey(k); if (!sk) continue; var st2 = srv[sk], lt = SYNC.LT[sk] || 0, v = lsVal(sk);
        if (v === null || (Array.isArray(v) && !v.length && !st2)) continue; if (!st2 || lt > st2.t) { if (!lt) { SYNC.LT[sk] = Date.now(); ltSave(); } syncPush(sk); } }
      syBadge("on"); }, function () { syBadge("err"); }); }
  function syncStart() {
    if (SLOT) { sybadge.hidden = true; return; }
    var tok = null; try { tok = localStorage.getItem(SB_TOK); } catch (e) {}
    if (!tok) { syBadge("out"); return; }
    function go() { try { SYNC.sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }); } catch (e) { syBadge("out"); return; }
      SYNC.sb.auth.getSession().then(function (r) { if (!r.data || !r.data.session) { syBadge("out"); return; } SYNC.on = true; syncPull(); }, function () { syBadge("out"); });
      SYNC.sb.auth.onAuthStateChange(function (ev) { if (ev === "SIGNED_OUT") { SYNC.on = false; syBadge("out"); } }); }
    if (window.supabase && window.supabase.createClient) return go();
    var sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"; sc.async = true; sc.onload = go; sc.onerror = function () { syBadge("err"); }; document.head.appendChild(sc);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden && SYNC.on && Date.now() - SYNC.last > 60000) syncPull(); });
  setTimeout(syncStart, 1200);
  /* ---------- account: log in / sign up right on the chart (same account as the Student Portal), so drawings and indicators save to the account ---------- */
  var AU = { u: null };
  function sbLoad(cb) { if (SYNC.sb) return cb(SYNC.sb); function go() { try { SYNC.sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } }); } catch (e) { return; } cb(SYNC.sb); }
    if (window.supabase && window.supabase.createClient) return go(); var sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.49.4/dist/umd/supabase.min.js"; sc.async = true; sc.onload = go; document.head.appendChild(sc); }
  var AT = { en: { pe: "Edit profile", pmy: "Profile & account", palr: "My alerts", pdark: "Dark theme", plight: "Light theme", pkeys: "Keyboard shortcuts", phelp: "Help & support", pph: "Profile photo", pchg: "Change photo", prm: "Remove", pnm: "Full name", pun: "Username", punh: "3-20 letters: a-z, 0-9, _ or .", pcity: "City", pphone: "WhatsApp number", plvl: "Trading experience", plv: ["Choose…", "Beginner", "Intermediate", "Advanced", "Professional"], pbio: "About you", pbioh: "What do you trade? e.g. Gold scalper, SMC learner", pem: "Email", pmeth: "Signed in with", psince: "Member since", psave: "Save profile", pcan: "Cancel", psaved: "Profile saved.", ptaken: "This username is taken. Try another.", pfmt: "Username: 3-20 letters, a-z, 0-9, _ or . only.", pimg: "Please choose a photo (JPG, PNG or WebP).", pupl: "Photo could not be uploaded right now. Please try again.", wt: "Welcome to Qazi Forex Tips", ws: "Free pro charts, 190+ indicators and alerts. Sign in with one tap to save your drawings, no password needed.", w1: "Uses the Google account already on this device", w2: "Secure: we never see your Google password", w3: "The same account on your phone and computer", wterm: "By continuing, you agree to the Qazi Forex Tips", wterms: "Terms of Use", wand: "and", wpriv: "Privacy Policy", wother: "Other ways to sign in", wfast: "1 tap", phone: "Mobile / WhatsApp (optional)", login: "Log in", signup: "Sign up", acct: "Account", google: "Continue with Google", or: "or", email: "Email (or batch username)", email2: "Email", pass: "Password", pass2: "Password (8+ characters)", name: "Your name", city: "City (optional)", forgot: "Forgot password?", go_in: "Log in", go_up: "Create free account", out: "Log out", portal: "Student Portal",
      why: "Free account: your drawings, indicators, watchlist and settings are saved and open on every device.", ok: "You are logged in. Your drawings and indicators now save to your account.", conf: "Almost done! We sent a confirmation link to your email. Open it, then come back (check Spam too).", exists: "This email already has an account. Use Log in.", wrong: "Email or password is wrong. If you made the account with Google, use Continue with Google.", need: "Type your email first, then press Forgot password.", reset: "If this email has an account, a reset link is on its way (check Spam too).", fail: "Could not connect right now. Please try again.", bye: "Logged out. Drawings stay on this device." },
    ur: { pe: "پروفائل ایڈٹ کریں", pmy: "پروفائل اور اکاؤنٹ", palr: "میرے الرٹس", pdark: "ڈارک تھیم", plight: "لائٹ تھیم", pkeys: "کی بورڈ شارٹ کٹس", phelp: "مدد اور سپورٹ", pph: "پروفائل تصویر", pchg: "تصویر بدلیں", prm: "ہٹائیں", pnm: "پورا نام", pun: "یوزر نیم", punh: "3 سے 20 حروف: a-z، 0-9، _ یا .", pcity: "شہر", pphone: "واٹس ایپ نمبر", plvl: "ٹریڈنگ کا تجربہ", plv: ["منتخب کریں…", "بالکل نیا", "درمیانہ", "ایڈوانس", "پروفیشنل"], pbio: "اپنے بارے میں", pbioh: "آپ کیا ٹریڈ کرتے ہیں؟ مثلاً گولڈ سکیلپر، SMC سیکھ رہا ہوں", pem: "ای میل", pmeth: "لاگ اِن کا طریقہ", psince: "ممبر بنے", psave: "پروفائل محفوظ کریں", pcan: "منسوخ", psaved: "پروفائل محفوظ ہو گئی۔", ptaken: "یہ یوزر نیم پہلے سے لیا ہوا ہے، کوئی اور لکھیں۔", pfmt: "یوزر نیم: 3 سے 20 حروف، صرف a-z، 0-9، _ یا .", pimg: "براہ کرم تصویر منتخب کریں (JPG، PNG یا WebP)۔", pupl: "ابھی تصویر اپلوڈ نہیں ہو سکی، دوبارہ کوشش کریں۔", phone: "موبائل / واٹس ایپ (اختیاری)", login: "لاگ اِن", signup: "سائن اَپ", acct: "اکاؤنٹ", wt: "قاضی فاریکس ٹپس میں خوش آمدید", ws: "فری پرو چارٹ، 190 سے زیادہ انڈیکیٹرز اور الرٹس۔ ایک ٹیپ سے سائن اِن کریں تاکہ آپ کی ڈرائنگز محفوظ رہیں، پاس ورڈ کی ضرورت نہیں۔", w1: "اسی ڈیوائس پر موجود گوگل اکاؤنٹ استعمال ہوتا ہے", w2: "محفوظ: ہم آپ کا گوگل پاس ورڈ کبھی نہیں دیکھتے", w3: "فون اور کمپیوٹر پر ایک ہی اکاؤنٹ", wterm: "آگے بڑھ کر آپ قاضی فاریکس ٹپس کی", wterms: "شرائط", wand: "اور", wpriv: "پرائیویسی پالیسی", wother: "سائن اِن کے دوسرے طریقے", wfast: "1 ٹیپ", google: "گوگل سے جاری رکھیں", or: "یا", email: "ای میل (یا بیچ یوزر نیم)", email2: "ای میل", pass: "پاس ورڈ", pass2: "پاس ورڈ (کم از کم 8 حروف)", name: "آپ کا نام", city: "شہر (اختیاری)", forgot: "پاس ورڈ بھول گئے؟", go_in: "لاگ اِن کریں", go_up: "فری اکاؤنٹ بنائیں", out: "لاگ آؤٹ", portal: "سٹوڈنٹ پورٹل",
      why: "فری اکاؤنٹ: آپ کی ڈرائنگز، انڈیکیٹرز، واچ لسٹ اور سیٹنگز محفوظ رہیں گی اور ہر ڈیوائس پر کھلیں گی۔", ok: "آپ لاگ اِن ہو گئے۔ اب ڈرائنگز اور انڈیکیٹرز آپ کے اکاؤنٹ میں محفوظ ہوں گے۔", conf: "بس تھوڑا سا رہ گیا! آپ کی ای میل پر کنفرمیشن لنک بھیجا ہے، اسے کھول کر واپس آئیں (سپیم بھی دیکھیں)۔", exists: "اس ای میل سے اکاؤنٹ پہلے سے ہے، لاگ اِن کریں۔", wrong: "ای میل یا پاس ورڈ غلط ہے۔ اگر اکاؤنٹ گوگل سے بنایا تھا تو گوگل سے جاری رکھیں۔", need: "پہلے اپنی ای میل لکھیں، پھر پاس ورڈ بھول گئے دبائیں۔", reset: "اگر اس ای میل سے اکاؤنٹ ہے تو پاس ورڈ بدلنے کا لنک آ رہا ہے (سپیم بھی دیکھیں)۔", fail: "ابھی کنکشن نہیں ہو سکا، دوبارہ کوشش کریں۔", bye: "لاگ آؤٹ ہو گئے۔ ڈرائنگز اس ڈیوائس پر موجود رہیں گی۔" } };
  AT.hi = AT.en;
  function at(k) { return (AT[lang] || AT.en)[k] || AT.en[k]; }
  var ICU = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.9-3.6 3.9-5.6 7.5-5.6s6.6 2 7.5 5.6"/></svg>';
  var acb = document.createElement("button"); acb.type = "button"; acb.className = "qlc-acb"; acb.setAttribute("aria-haspopup", "dialog");
  (function () { var act = $(".qlc-act"); if (act) act.appendChild(acb); })();
  var acm = document.createElement("div"); acm.className = "qlc-acm"; acm.hidden = true; root.appendChild(acm);
  var adl = document.createElement("div"); adl.className = "qlc-auth"; adl.hidden = true; adl.setAttribute("role", "dialog"); adl.setAttribute("aria-modal", "true"); document.body.appendChild(adl);
  ["pointerdown", "wheel", "dblclick", "contextmenu"].forEach(function (ev) { adl.addEventListener(ev, function (e) { e.stopPropagation(); }, true); acm.addEventListener(ev, function (e) { e.stopPropagation(); }, true); });
  function acName() { var u = AU.u; if (!u) return ""; var m = u.user_metadata || {}; return (m.display_name || m.full_name || m.name || (u.email || "").split("@")[0] || "").trim(); }
  function acMeta() { return (AU.u && AU.u.user_metadata) || {}; }
  function acPic() { var m = acMeta(); return m.avatar_custom || m.avatar_url || m.picture || ""; }
  function acAv(sz) { var nm = acName(), pic = acPic(), ini = QE((nm || "?").charAt(0).toUpperCase());
    return '<b class="qlc-acav" style="width:' + sz + "px;height:" + sz + "px;font-size:" + Math.round(sz * 0.45) + 'px">' + ini + (pic ? '<img src="' + QE(pic) + '" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">' : "") + "</b>"; }
  function acRender() { if (!acb) return; var nm = acName();
    acb.innerHTML = AU.u ? acAv(28) : ICU + '<span class="qlc-acl">' + at("login") + "</span>";
    acb.title = AU.u ? at("acct") + ": " + nm : at("login") + " / " + at("signup"); acb.setAttribute("aria-label", acb.title); acb.classList.toggle("in", !!AU.u); }
  var ACI = { pro: '<path d="M12 12.2a3.6 3.6 0 1 0 0-7.2 3.6 3.6 0 0 0 0 7.2z"/><path d="M5 19.5c.9-3.3 3.7-5.1 7-5.1s6.1 1.8 7 5.1"/>', port: '<path d="M3 9.5L12 5l9 4.5-9 4.5z"/><path d="M7 11.6V16c3 1.9 7 1.9 10 0v-4.4"/>', alr: '<path d="M6.5 16.5V11a5.5 5.5 0 0 1 11 0v5.5l1.5 1.5H5z"/><path d="M10 20.5a2.2 2.2 0 0 0 4 0"/>', th: '<path d="M19 14.2A7.5 7.5 0 0 1 9.8 5 7.5 7.5 0 1 0 19 14.2z"/>', key: '<rect x="3" y="7" width="18" height="11" rx="2"/><path d="M7 11h.01M10.5 11h.01M14 11h.01M17 11h.01M8 14.5h8"/>', help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.6-2.2 2-2.2 3.4M12 16.6h.01"/>', out: '<path d="M14 5.5H6.5v13H14"/><path d="M11 12h9M17 8.8l3.2 3.2-3.2 3.2"/>' };
  function aci(k) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">' + ACI[k] + "</svg>"; }
  function acMenu(open) { if (!open || !AU.u) { acm.hidden = true; return; } var r = acb.getBoundingClientRect(), rr = root.getBoundingClientRect(), m = acMeta(), un = m.username ? "@" + m.username : "";
    acm.dir = lang === "ur" ? "rtl" : "ltr";
    acm.innerHTML = '<div class="qlc-acmh">' + acAv(46) + '<div class="qlc-acmt"><b>' + QE(acName()) + "</b>" + (un ? '<span class="qlc-acun">' + QE(un) + "</span>" : "") + "<small>" + QE(AU.u.email || "") + '</small></div></div><button type="button" class="qlc-acedit" data-acp="1">' + at("pe") + "</button>" +
      '<div class="qlc-acsep"></div><button type="button" data-acp="1">' + aci("pro") + at("pmy") + '</button><a href="/academy-dashboard.html">' + aci("port") + at("portal") + '</a><button type="button" data-acx="alerts">' + aci("alr") + at("palr") + '</button><button type="button" data-acx="theme">' + aci("th") + (dark() ? at("plight") : at("pdark")) + '</button><a href="/qft-live-chart-keyboard-shortcuts.html" target="_blank" rel="noopener">' + aci("key") + at("pkeys") + '</a><a href="https://wa.me/923236700010" target="_blank" rel="noopener">' + aci("help") + at("phelp") + '</a><div class="qlc-acsep"></div><button type="button" data-acout="1">' + aci("out") + at("out") + "</button>";
    acm.style.top = (r.bottom - rr.top + 6) + "px"; acm.style.right = Math.max(6, rr.right - r.right) + "px"; acm.hidden = false; }
  /* profile window: photo, name, @username, city, WhatsApp, experience, bio (Supabase user metadata; photo in the avatars bucket) */
  var PFI = null;
  function pfOpen() { if (!AU.u) return; acMenu(false); var m = acMeta(), u = AU.u, prov = ((u.app_metadata || {}).providers || [(u.app_metadata || {}).provider || "email"]).join(", "), lv = at("plv"), since = "";
    try { since = new Date(u.created_at).toLocaleDateString(lang === "ur" ? "ur-PK" : "en-GB", { day: "numeric", month: "long", year: "numeric" }); } catch (e) {}
    PFI = { pic: null, rm: false }; adl.dir = lang === "ur" ? "rtl" : "ltr";
    adl.innerHTML = '<div class="qlc-aubox qlc-pf"><button type="button" class="qlc-aux" aria-label="Close">×</button><h3>' + at("pmy") + "</h3>" +
      '<div class="qlc-pfph"><span class="qlc-pfav">' + acAv(84) + '</span><div><b>' + at("pph") + '</b><div class="qlc-pfbt"><label class="qlc-pfbtn">' + at("pchg") + '<input type="file" accept="image/jpeg,image/png,image/webp" hidden data-pfimg="1"></label><button type="button" class="qlc-pfbtn ghost" data-pfrm="1">' + at("prm") + "</button></div></div></div>" +
      '<form class="qlc-auf qlc-pff"><label>' + at("pnm") + '<input name="nm" maxlength="60" value="' + QE(acName()) + '" required></label>' +
      "<label>" + at("pun") + '<span class="qlc-pfat"><i>@</i><input name="un" maxlength="20" dir="ltr" autocomplete="off" spellcheck="false" value="' + QE(m.username || "") + '"></span><small>' + at("punh") + "</small></label>" +
      '<div class="qlc-pf2"><label>' + at("pcity") + '<input name="ct" maxlength="40" value="' + QE(m.city || "") + '"></label><label>' + at("pphone") + '<input name="ph" type="tel" dir="ltr" maxlength="20" value="' + QE(m.phone || "") + '"></label></div>' +
      "<label>" + at("plvl") + '<select name="lv">' + lv.map(function (x, k) { return '<option value="' + k + '"' + (+m.level === k ? " selected" : "") + ">" + x + "</option>"; }).join("") + "</select></label>" +
      "<label>" + at("pbio") + '<textarea name="bio" maxlength="160" rows="2" placeholder="' + QE(at("pbioh")) + '">' + QE(m.bio || "") + "</textarea></label>" +
      '<dl class="qlc-pfro"><dt>' + at("pem") + "</dt><dd>" + QE(u.email || "") + "</dd><dt>" + at("pmeth") + "</dt><dd>" + QE(prov.replace(/^./, function (c) { return c.toUpperCase(); })) + "</dd>" + (since ? "<dt>" + at("psince") + "</dt><dd>" + QE(since) + "</dd>" : "") + "</dl>" +
      '<div class="qlc-pfact"><button type="button" class="qlc-pfbtn ghost" data-pfcan="1">' + at("pcan") + '</button><button type="submit" class="qlc-aus">' + at("psave") + '</button></div></form><p class="qlc-aumsg" hidden></p></div>'; adl.hidden = false; }
  function pfImg(file, cb) { if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) { auMsg(at("pimg")); return; } var rd = new FileReader();
    rd.onload = function () { var im = new Image(); im.onload = function () { var S = 256, c = document.createElement("canvas"); c.width = c.height = S; var x = c.getContext("2d"), z = Math.min(im.width, im.height);
        x.imageSmoothingQuality = "high"; x.drawImage(im, (im.width - z) / 2, (im.height - z) / 2, z, z, 0, 0, S, S);
        c.toBlob(function (b) { if (b) cb(b, c.toDataURL("image/webp", 0.85)); else auMsg(at("pimg")); }, "image/webp", 0.85); }; im.onerror = function () { auMsg(at("pimg")); }; im.src = rd.result; }; rd.readAsDataURL(file); }
  function pfSave(f) { var v = function (n) { var x = f.querySelector("[name=" + n + "]"); return x ? x.value.trim() : ""; }, un = v("un").toLowerCase().replace(/^@/, ""), sbt = f.querySelector("[type=submit]");
    if (un && !/^[a-z0-9_.]{3,20}$/.test(un)) { auMsg(at("pfmt")); return; } sbt.disabled = true; auMsg("");
    sbLoad(function (sb) { var m = acMeta(), data = { display_name: v("nm"), city: v("ct"), phone: v("ph"), level: +v("lv") || 0, bio: v("bio") };
      function fin(err) { sbt.disabled = false; if (err) { auMsg(err); return; } sb.auth.updateUser({ data: data }).then(function (r) { if (r.error) { auMsg(r.error.message || at("fail")); return; } AU.u = r.data.user; acRender(); auClose(); toastMsg(at("psaved")); }, function () { auMsg(at("fail")); }); }
      function doUser() { if (un === (m.username || "")) { fin(); return; } sb.rpc("set_username", { p_name: un }).then(function (r) { if (r.error || !r.data) { fin(at("fail")); return; } if (!r.data.ok) { fin(r.data.err === "taken" ? at("ptaken") : r.data.err === "format" ? at("pfmt") : at("fail")); return; } data.username = r.data.username; fin(); }, function () { fin(at("fail")); }); }
      if (PFI && PFI.rm) { data.avatar_custom = ""; sb.storage.from("avatars").remove([AU.u.id + "/avatar.webp"]).then(doUser, doUser); }
      else if (PFI && PFI.pic) { sb.storage.from("avatars").upload(AU.u.id + "/avatar.webp", PFI.pic, { upsert: true, contentType: "image/webp", cacheControl: "86400" }).then(function (r) { if (r.error) { fin(at("pupl")); return; }
          data.avatar_custom = sb.storage.from("avatars").getPublicUrl(AU.u.id + "/avatar.webp").data.publicUrl + "?v=" + Date.now(); doUser(); }, function () { fin(at("pupl")); }); }
      else doUser(); }); }
  adl.addEventListener("change", function (e) { if (!e.target.matches("[data-pfimg]")) return; pfImg(e.target.files[0], function (b, url) { PFI.pic = b; PFI.rm = false; var av = adl.querySelector(".qlc-pfav .qlc-acav"); if (av) { var im = av.querySelector("img") || av.appendChild(document.createElement("img")); im.src = url; } }); });
  function auMsg(t, ok) { var m = adl.querySelector(".qlc-aumsg"); if (!m) return; m.hidden = !t; m.textContent = t || ""; m.className = "qlc-aumsg" + (ok ? " ok" : ""); }
  function auOpen(tab) { tab = tab || "in"; adl.dir = lang === "ur" ? "rtl" : "ltr";
    if (tab === "wel") { var ck = '<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#0e7c5a"/><path d="M6 10.3l2.6 2.5L14 7.6" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      adl.innerHTML = '<div class="qlc-aubox qlc-auwel"><button type="button" class="qlc-aux" aria-label="Close">×</button><img class="qlc-awlogo" src="/logo-128.webp" alt="Qazi Forex Tips" width="64" height="64"><h2>' + at("wt") + '</h2><p class="qlc-awsub">' + at("ws") + "</p>" +
        '<button type="button" class="qlc-aug qlc-augb"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.4-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.2a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg><span>' + at("google") + '</span><em>' + at("wfast") + "</em></button>" +
        '<ul class="qlc-awl"><li>' + ck + at("w1") + "</li><li>" + ck + at("w2") + "</li><li>" + ck + at("w3") + "</li></ul>" +
        '<p class="qlc-awt">' + at("wterm") + ' <a href="/terms.html" target="_blank" rel="noopener">' + at("wterms") + "</a> " + at("wand") + ' <a href="/privacy.html" target="_blank" rel="noopener">' + at("wpriv") + "</a>.</p>" +
        '<button type="button" class="qlc-awo" data-aut="in">' + at("wother") + '</button><p class="qlc-aumsg" hidden></p></div>'; adl.hidden = false; return; }
    adl.innerHTML = '<div class="qlc-aubox"><button type="button" class="qlc-aux" aria-label="Close">×</button><div class="qlc-auhd"><img src="/logo-128.webp" alt="" width="40" height="40"><b>Qazi Forex Tips</b></div><p class="qlc-auwhy">' + at("why") + "</p>" +
      '<div class="qlc-autabs"><button type="button" data-aut="in"' + (tab === "in" ? ' class="on"' : "") + ">" + at("login") + '</button><button type="button" data-aut="up"' + (tab === "up" ? ' class="on"' : "") + ">" + at("signup") + "</button></div>" +
      '<button type="button" class="qlc-aug"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.5c2.1-1.9 3.3-4.7 3.3-8z"/><path fill="#34A853" d="M12 23c3 0 5.4-1 7.2-2.7l-3.5-2.7c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.2v2.8A11 11 0 0 0 12 23z"/><path fill="#FBBC05" d="M5.8 14.2a6.6 6.6 0 0 1 0-4.3V7.1H2.2a11 11 0 0 0 0 9.9z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.1-3.1A10.6 10.6 0 0 0 12 1 11 11 0 0 0 2.2 7.1l3.6 2.8C6.7 7.3 9.1 5.4 12 5.4z"/></svg>' + at("google") + '</button><p class="qlc-auor"><span>' + at("or") + "</span></p>" +
      (tab === "in" ? '<form class="qlc-auf" data-f="in"><input type="text" name="em" autocomplete="username" placeholder="' + at("email") + '" required><input type="password" name="pw" autocomplete="current-password" placeholder="' + at("pass") + '" required><button type="submit" class="qlc-aus">' + at("go_in") + '</button><button type="button" class="qlc-aulink" data-forgot="1">' + at("forgot") + "</button></form>"
        : '<form class="qlc-auf" data-f="up"><input type="text" name="nm" autocomplete="name" placeholder="' + at("name") + '" required><input type="email" name="em" autocomplete="email" placeholder="' + at("email2") + '" required><input type="password" name="pw" autocomplete="new-password" minlength="8" placeholder="' + at("pass2") + '" required><input type="text" name="ct" autocomplete="address-level2" placeholder="' + at("city") + '"><input type="tel" name="ph" autocomplete="tel" inputmode="tel" maxlength="20" dir="ltr" placeholder="' + at("phone") + '"><button type="submit" class="qlc-aus">' + at("go_up") + "</button></form>") +
      '<p class="qlc-aumsg" hidden></p></div>'; adl.hidden = false; var f0 = adl.querySelector("input"); if (f0 && matchMedia("(pointer:fine)").matches) f0.focus(); }
  function auClose() { adl.hidden = true; adl.innerHTML = ""; }
  function auSigned(sess, quiet) { AU.u = sess ? sess.user : null; acRender(); if (sess) { SYNC.on = true; syncPull(); if (!quiet) toastMsg(at("ok")); } }
  function nextMark() { try { localStorage.setItem("qa-next", JSON.stringify({ u: location.pathname + location.search, t: Date.now() })); } catch (e) {} }
  adl.addEventListener("click", function (e) { var t = e.target;
    if (t === adl || t.closest(".qlc-aux") || t.closest("[data-pfcan]")) { auClose(); return; }
    if (t.closest("[data-pfrm]")) { PFI.rm = true; PFI.pic = null; var av0 = adl.querySelector(".qlc-pfav .qlc-acav img"); if (av0) av0.remove(); return; }
    var tb = t.closest("[data-aut]"); if (tb) { auOpen(tb.getAttribute("data-aut")); return; }
    if (t.closest(".qlc-aug")) { nextMark(); sbLoad(function (sb) { sb.auth.signInWithOAuth({ provider: "google", options: { redirectTo: "https://qaziforextips.com/academy-dashboard.html" } }).then(function (r) { if (r.error) auMsg(at("fail")); }); }); return; }
    if (t.closest("[data-forgot]")) { var em = (adl.querySelector("[name=em]") || {}).value || ""; em = em.trim(); if (em.indexOf("@") < 0) { auMsg(at("need")); return; }
      sbLoad(function (sb) { sb.auth.resetPasswordForEmail(em, { redirectTo: "https://qaziforextips.com/academy-dashboard.html#reset" }).then(function (r) { auMsg(r.error ? at("fail") : at("reset"), !r.error); }); }); } });
  adl.addEventListener("submit", function (e) { e.preventDefault(); if (e.target.classList.contains("qlc-pff")) { pfSave(e.target); return; } var f = e.target, k = f.getAttribute("data-f"), v = function (n) { var x = f.querySelector("[name=" + n + "]"); return x ? x.value.trim() : ""; }, sbt = f.querySelector("[type=submit]"); sbt.disabled = true; auMsg("");
    sbLoad(function (sb) {
      if (k === "in") { var em = v("em"); if (em.indexOf("@") < 0) em = em.replace(/\s/g, "").toLowerCase() + "@pam.qaziforextips.com";
        sb.auth.signInWithPassword({ email: em, password: f.querySelector("[name=pw]").value }).then(function (r) { sbt.disabled = false; if (r.error) { auMsg(/invalid login/i.test(r.error.message || "") ? at("wrong") : (r.error.message || at("fail"))); return; } auClose(); auSigned(r.data.session); }, function () { sbt.disabled = false; auMsg(at("fail")); }); }
      else { nextMark(); sb.auth.signUp({ email: v("em"), password: f.querySelector("[name=pw]").value, options: { data: { display_name: v("nm"), city: v("ct"), phone: v("ph") }, emailRedirectTo: "https://qaziforextips.com/academy-dashboard.html" } }).then(function (r) { sbt.disabled = false;
          if (r.error) { auMsg(/already registered|already been registered/i.test(r.error.message || "") ? at("exists") : (r.error.message || at("fail"))); return; } if (window.qftTrack && !(r.data && r.data.user && Array.isArray(r.data.user.identities) && !r.data.user.identities.length)) window.qftTrack("sign_up", { method: "email", place: "live_chart" });
          if (r.data && r.data.session) { auClose(); auSigned(r.data.session); return; }
          if (r.data && r.data.user && Array.isArray(r.data.user.identities) && !r.data.user.identities.length) { auMsg(at("exists")); return; }
          auMsg(at("conf"), true); }, function () { sbt.disabled = false; auMsg(at("fail")); }); } }); });
  acb.addEventListener("click", function (e) { e.stopPropagation(); if (AU.u) acMenu(acm.hidden); else auOpen("in"); });
  acm.addEventListener("click", function (e) { if (e.target.closest("[data-acp]")) { pfOpen(); return; } var ax = e.target.closest("[data-acx]"); if (ax) { acMenu(false); var tb2 = root.querySelector('[data-act="' + ax.getAttribute("data-acx") + '"]') || (ax.getAttribute("data-acx") === "theme" ? document.getElementById("qftTh") : null); if (tb2) tb2.click(); return; } if (e.target.closest("a")) { acMenu(false); return; } if (e.target.closest("[data-acout]")) { sbLoad(function (sb) { sb.auth.signOut({ scope: "local" }).then(function () { AU.u = null; SYNC.on = false; acMenu(false); acRender(); syBadge("out"); toastMsg(at("bye")); }); }); } });
  document.addEventListener("click", function (e) { if (!acm.hidden && !e.target.closest(".qlc-acm,.qlc-acb")) acMenu(false); var a = e.target.closest && e.target.closest("[data-auth]"); if (a && root.contains(a)) { e.preventDefault(); auOpen("up"); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { if (!adl.hidden) auClose(); acMenu(false); } });
  (function () { var tok = null; try { tok = localStorage.getItem(SB_TOK); } catch (e) {} acRender(); if (!tok) { welAuto(); return; } /* already logged in (here or in the Student Portal): show the account */
    sbLoad(function (sb) { sb.auth.getSession().then(function (r) { if (r.data && r.data.session) { AU.u = r.data.session.user; acRender(); } else welAuto(); }); }); })();
  /* first screen for visitors who are not signed in (TradeMuv / TradingView style): Google first, other ways below; closed = not again this session */
  function welAuto() { try { if (window.self !== window.top || !/chart\.html$/.test(location.pathname) || sessionStorage.getItem("qlc-wel") || /[?&](embed|nowel)=/.test(location.search)) return; sessionStorage.setItem("qlc-wel", "1"); } catch (e) { return; }
    setTimeout(function () { if (AU.u || !adl.hidden) return; auOpen("wel"); if (window.qftTrack) window.qftTrack("login_prompt", { place: "live_chart" }); }, 900); }
  (function () { var st = document.createElement("style"); st.textContent =
    "#qlc .qlc-acb{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}#qlc .qlc-acb .qlc-acl{font-weight:600}#qlc .qlc-acb.in{padding:0 4px!important}.qlc-acav{position:relative;flex:none;border-radius:50%;display:grid;place-items:center;overflow:hidden;background:linear-gradient(135deg,#9b1c33,#5c0f1d);color:#fff;font-weight:700;font-family:system-ui,sans-serif;line-height:1}.qlc-acav img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}" +
    "#qlc .qlc-acm{position:absolute;z-index:70;width:290px;background:var(--surface);border:1px solid var(--line);border-radius:12px;padding:8px;box-shadow:0 2px 6px rgba(0,0,0,.1),0 14px 40px rgba(0,0,0,.22);display:flex;flex-direction:column;gap:1px}#qlc .qlc-acm[hidden]{display:none}" +
    "#qlc .qlc-acmh{display:flex;align-items:center;gap:12px;padding:8px 8px 10px}#qlc .qlc-acmt{display:flex;flex-direction:column;gap:2px;min-width:0}#qlc .qlc-acmt b{font:700 15px var(--f-body);color:var(--ink);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#qlc .qlc-acun{font:500 13px var(--f-body);color:var(--ink);opacity:.75}#qlc .qlc-acmt small{color:var(--muted);font-size:12.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}" +
    "#qlc .qlc-acm .qlc-acedit{display:block!important;text-align:center!important;margin:0 8px 6px;padding:8px!important;border:1px solid var(--line)!important;border-radius:8px!important;font-weight:600!important}#qlc .qlc-acsep{height:1px;background:var(--line);margin:5px 4px}" +
    "#qlc .qlc-acm a,#qlc .qlc-acm button{display:flex;align-items:center;gap:12px;text-align:start;padding:9px 10px;border-radius:7px;border:0;background:none;color:var(--ink);font:500 14px var(--f-body);text-decoration:none;cursor:pointer}#qlc .qlc-acm svg{flex:none;opacity:.85}#qlc .qlc-acm a:hover,#qlc .qlc-acm button:hover{background:color-mix(in srgb,var(--ink) 8%,transparent)}" +
    ".qlc-pf{max-width:440px}.qlc-pf h3{margin:0 0 14px;font:700 19px system-ui,sans-serif;text-transform:none;letter-spacing:0}.qlc-pff input,.qlc-pff select,.qlc-pff textarea{box-sizing:border-box;width:100%;min-width:0}.qlc-pfph{display:flex;align-items:center;gap:16px;margin-bottom:14px}.qlc-pfph>div>b{display:block;font-size:14px;margin-bottom:8px}.qlc-pfbt{display:flex;gap:8px;flex-wrap:wrap}" +
    ".qlc-pfbtn{display:inline-flex;align-items:center;padding:8px 14px;border-radius:8px;background:#7a1426;color:#fff;font:600 13px system-ui,sans-serif;cursor:pointer;border:1px solid #7a1426}.qlc-pfbtn.ghost{background:none;color:inherit;border-color:rgba(127,127,127,.4)}" +
    ".qlc-pff label{display:flex;flex-direction:column;gap:5px;font:600 12.5px system-ui,sans-serif;opacity:.95}.qlc-pff label small{font-weight:400;opacity:.65}.qlc-pff select,.qlc-pff textarea{padding:10px 12px;border:1px solid rgba(127,127,127,.35);border-radius:9px;font:15px system-ui,sans-serif;background:transparent;color:inherit;resize:vertical}.qlc-pff select option{color:#131722}" +
    ".qlc-pfat{display:flex;align-items:center;border:1px solid rgba(127,127,127,.35);border-radius:9px;padding-left:12px}.qlc-pfat i{font-style:normal;opacity:.6}.qlc-pfat input{border:0!important;flex:1;min-width:0}.qlc-pf2{display:grid;grid-template-columns:1fr 1fr;gap:9px}" +
    ".qlc-pfro{display:grid;grid-template-columns:auto 1fr;gap:4px 12px;margin:4px 0 0;padding:10px 12px;border-radius:9px;background:rgba(127,127,127,.08);font-size:13px}.qlc-pfro dt{opacity:.6}.qlc-pfro dd{margin:0;overflow:hidden;text-overflow:ellipsis}.qlc-pfact{display:flex;justify-content:flex-end;gap:8px;margin-top:4px}.qlc-pfact .qlc-aus{padding:10px 18px}@media (max-width:420px){.qlc-pf2{grid-template-columns:1fr}}" +
    ".qlc-auth{position:fixed;inset:0;z-index:2147483600;background:rgba(10,12,18,.55);display:grid;place-items:center;padding:16px;font-family:'Source Sans 3',system-ui,sans-serif}.qlc-auth[hidden]{display:none}" +
    ".qlc-aubox{position:relative;width:100%;max-width:380px;max-height:calc(100vh - 32px);overflow:auto;background:#fff;color:#131722;border-radius:14px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.35)}html[data-theme=dark] .qlc-aubox{background:#1e222d;color:#d1d4dc}" +
    ".qlc-aux{position:absolute;top:8px;right:10px;border:0;background:none;font-size:24px;line-height:1;color:inherit;opacity:.6;cursor:pointer}.qlc-auth[dir=rtl] .qlc-aux{right:auto;left:10px}.qlc-auhd{display:flex;align-items:center;gap:10px;margin-bottom:6px}.qlc-auhd img{border-radius:50%}.qlc-auhd b{font:700 19px/1 'Saira Condensed','Arial Narrow',sans-serif}" +
    ".qlc-auwhy{margin:0 0 14px;font-size:13px;line-height:1.45;opacity:.75}.qlc-autabs{display:flex;background:rgba(127,127,127,.12);border-radius:9px;padding:3px;margin-bottom:12px}.qlc-autabs button{flex:1;border:0;background:none;padding:8px;border-radius:7px;font:600 14px inherit;color:inherit;cursor:pointer}.qlc-autabs button.on{background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.15)}html[data-theme=dark] .qlc-autabs button.on{background:#2a2e39}" +
    ".qlc-aug{width:100%;display:flex;align-items:center;justify-content:center;gap:9px;padding:10px;border:1px solid rgba(127,127,127,.35);border-radius:9px;background:none;color:inherit;font:600 14px inherit;cursor:pointer}.qlc-aug:hover{background:rgba(127,127,127,.08)}" +
    ".qlc-auwel{max-width:420px;text-align:center;padding:30px 26px 22px;background:#151a26!important;color:#e6e9f0!important;border:1px solid #2a3142}.qlc-auwel .qlc-aux{top:12px;right:12px;width:34px;height:34px;border:1px solid #2f3647;border-radius:9px;font-size:20px;opacity:.8}.qlc-awlogo{display:block;margin:0 auto;border-radius:16px;box-shadow:0 0 34px rgba(122,20,38,.55)}.qlc-auwel h2{margin:16px 0 8px;font:700 24px/1.25 system-ui,sans-serif;color:#fff;text-transform:none;letter-spacing:0}.qlc-awsub{margin:0 0 20px;font-size:15px;line-height:1.5;color:#9aa3b5}" +
    ".qlc-augb{background:#fff!important;color:#1f2430!important;border:0!important;border-radius:12px!important;padding:15px 66px!important;font:700 17px system-ui,sans-serif!important;position:relative;box-shadow:0 0 0 4px rgba(255,255,255,.06)}.qlc-augb:hover{background:#f1f3f6!important}.qlc-augb em{position:absolute;right:12px;font:600 12px system-ui,sans-serif;font-style:normal;background:#e8eefc;color:#2156d9;border-radius:999px;padding:4px 9px}.qlc-auth[dir=rtl] .qlc-augb em{right:auto;left:12px}" +
    ".qlc-awl{list-style:none;margin:18px 0 14px;padding:0;display:grid;gap:10px;text-align:start}.qlc-awl li{display:flex;align-items:center;gap:10px;font-size:14.5px;color:#d7dbe4}.qlc-awl svg{flex:none}.qlc-awt{margin:4px 0 14px;font-size:12.5px;line-height:1.5;color:#8b93a5}.qlc-awt a{color:#5b8cff}.qlc-awo{border:0;background:none;color:#aab2c3;font:500 14px system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer;padding:4px}.qlc-awo:hover{color:#fff}@media (max-width:420px){.qlc-augb{font-size:16px!important;padding:14px 58px!important}.qlc-auwel{padding:26px 18px 18px}}" +
    ".qlc-auor{display:flex;align-items:center;gap:10px;margin:12px 0;font-size:12px;opacity:.6}.qlc-auor::before,.qlc-auor::after{content:'';flex:1;height:1px;background:currentColor;opacity:.3}" +
    ".qlc-auf{display:flex;flex-direction:column;gap:9px}.qlc-auf input{padding:11px 12px;border:1px solid rgba(127,127,127,.35);border-radius:9px;font:15px inherit;background:transparent;color:inherit}.qlc-auf input:focus{outline:2px solid #2962ff;outline-offset:-1px;border-color:transparent}" +
    ".qlc-aus{padding:11px;border:0;border-radius:9px;background:#7a1426;color:#fff;font:700 15px inherit;cursor:pointer}.qlc-aus:disabled{opacity:.6}.qlc-aulink{border:0;background:none;color:#2962ff;font:500 13px inherit;cursor:pointer;padding:2px;align-self:center}" +
    ".qlc-aumsg{margin:12px 0 0;padding:9px 11px;border-radius:8px;font-size:13px;line-height:1.45;background:rgba(242,54,69,.1);color:#d32f2f}.qlc-aumsg.ok{background:rgba(8,153,129,.1);color:#067a66}" +
    "@media (max-width:760px){#qlc .qlc-acb .qlc-acl{display:none}}"; document.head.appendChild(st); })();
  /* ---------- TradingView parity: bottom bar (date ranges, go to date, clock, % / log / auto), watchlist, legend collapse ---------- */
  var RANGES = [["1D", "3m", 86400], ["5D", "15m", 432000], ["1M", "1h", 2678400], ["3M", "4h", 7948800], ["6M", "8h", 15897600], ["YTD", "1d", -1], ["1Y", "1d", 31622400], ["5Y", "1w", 158112000], ["All", "1M", 0]];
  var pendRange = null;
  var bbar = document.createElement("div"); bbar.className = "qlc-bbar"; bbar.setAttribute("role", "toolbar"); bbar.setAttribute("aria-label", "Date range and scale");
  bbar.innerHTML = '<div class="qlc-rng">' + RANGES.map(function (r) { return '<button type="button" data-rng="' + r[0] + '" title="' + r[0] + " (" + r[1] + ' bars)">' + r[0] + "</button>"; }).join("") +
    '<i></i><button type="button" data-bb="goto" title="Go to date" aria-label="Go to date">' + '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="5.5" width="16" height="14" rx="1.5"/><path d="M4 9.5h16M8 3.5v4M16 3.5v4M14 14.5h4M16 12.5l2 2-2 2"/></svg>' + "</button></div>" +
    '<div class="qlc-bright"><button type="button" data-bb="tz" class="qlc-clock" title="Time zone"></button><i></i><button type="button" data-bb="pct" title="Percent scale">%</button><button type="button" data-bb="log" title="Logarithmic scale">log</button><button type="button" data-bb="auto" title="Auto (fits data to screen)">auto</button></div>';
  root.insertBefore(bbar, $(".qlc-tip"));
  function bbSync() { bbar.querySelector('[data-bb="pct"]').classList.toggle("on", +SET.mode === 2); bbar.querySelector('[data-bb="log"]').classList.toggle("on", +SET.mode === 1);
    var ps = null; try { ps = chart.priceScale(SID()).options(); } catch (e) {} bbar.querySelector('[data-bb="auto"]').classList.toggle("on", !!(ps && ps.autoScale)); bbar.hidden = !!sym.tv; }
  function clockTick() { var c = bbar.querySelector(".qlc-clock"); if (!c) return; var z = TZ(), now = new Date(), off = "";
    try { var p = new Intl.DateTimeFormat("en-US", { timeZone: z, timeZoneName: "shortOffset" }).formatToParts(now).filter(function (x) { return x.type === "timeZoneName"; })[0]; off = p ? p.value.replace("GMT", "UTC") : ""; if (off === "UTC") off = "UTC"; } catch (e) {}
    c.textContent = now.toLocaleTimeString("en-GB", { timeZone: z, hourCycle: SET.h12 === "1" ? "h12" : "h23" }) + " (" + (off || z) + ")"; }
  setInterval(function () { if (!document.hidden) clockTick(); }, 1000); clockTick();
  function rangeApply() { if (!pendRange || !raw.length) return; var r = pendRange; pendRange = null; var last = raw[raw.length - 1].time, from;
    if (r[2] === 0) { fitC(); return; }
    if (r[2] === -1) { var y = new Date(last * 1000).getUTCFullYear(); from = Date.UTC(y, 0, 1) / 1000; } else from = last - r[2];
    if (from < raw[0].time) toastMsg("Only " + Math.round((last - raw[0].time) / 86400) + " days of history are available on this timeframe.");
    try { chart.timeScale().setVisibleRange({ from: Math.max(from, raw[0].time), to: last }); } catch (e) {} }
  var gotoPop = document.createElement("div"); gotoPop.className = "qlc-ftp list qlc-goto"; gotoPop.hidden = true; root.appendChild(gotoPop);
  function gotoOpen(btn) { var today = new Date().toISOString().slice(0, 10);
    gotoPop.innerHTML = '<b>Go to</b><label>Date <input type="date" data-gd max="' + today + '" value="' + today + '"></label><label>Time <input type="time" data-gt value="12:00"></label><div class="btns"><button type="button" data-gx="cancel">Cancel</button><button type="button" class="ok" data-gx="go">Go to</button></div>';
    var r = btn.getBoundingClientRect(), rr = root.getBoundingClientRect(); gotoPop.hidden = false; gotoPop.style.left = (r.left - rr.left) + "px"; gotoPop.style.top = (r.top - rr.top - gotoPop.offsetHeight - 6) + "px"; }
  function gotoTime(ts) { if (!raw.length) return; if (ts < raw[0].time) { toastMsg("That date is older than the history loaded on this timeframe. Pick a higher timeframe (for example 1D) and try again."); return; }
    var lo = 0, hi = raw.length - 1; while (lo < hi) { var m = (lo + hi) >> 1; if (raw[m].time < ts) lo = m + 1; else hi = m; } var vr = chart.timeScale().getVisibleLogicalRange(), w = vr ? vr.to - vr.from : 120;
    chart.timeScale().setVisibleLogicalRange({ from: lo - w / 2, to: lo + w / 2 }); }
  gotoPop.addEventListener("click", function (e) { var b = e.target.closest("[data-gx]"); if (!b) return; if (b.getAttribute("data-gx") === "go") { var d = gotoPop.querySelector("[data-gd]").value, t2 = gotoPop.querySelector("[data-gt]").value || "00:00"; if (d) { var ts = Date.parse(d + "T" + t2 + ":00Z") / 1000; if (!isNaN(ts)) gotoTime(ts); } } gotoPop.hidden = true; });
  gotoPop.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") gotoPop.hidden = true; if (e.key === "Enter") gotoPop.querySelector('[data-gx="go"]').click(); });
  document.addEventListener("pointerdown", function (e) { if (!gotoPop.hidden && !gotoPop.contains(e.target) && !e.target.closest('[data-bb="goto"]')) gotoPop.hidden = true; });
  bbar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; e.stopPropagation();
    if (b.hasAttribute("data-rng")) { var r = RANGES.filter(function (x) { return x[0] === b.getAttribute("data-rng"); })[0], nt = findTf(r[1]); if (!nt) return;
      bbar.querySelectorAll("[data-rng]").forEach(function (x) { x.classList.toggle("on", x === b); }); pendRange = r;
      if (tf[0] !== nt[0]) { tf = nt; store("qlc-tf", tf[0]); load(); } else rangeApply(); return; }
    var a = b.getAttribute("data-bb");
    if (a === "goto") { if (gotoPop.hidden) gotoOpen(b); else gotoPop.hidden = true; }
    else if (a === "pct" || a === "log") { var m = a === "pct" ? 2 : 1; SET.mode = String(+SET.mode === m ? 0 : m); saveSet(); applySettings(); fullData(); }
    else if (a === "auto") { var ps = chart.priceScale(SID()); ps.applyOptions({ autoScale: !ps.options().autoScale }); }
    else if (a === "tz") { var r2 = b.getBoundingClientRect(), br = box.getBoundingClientRect(); cmShow(tzMenu(), { x: Math.min(r2.left - br.left - XO(), box.clientWidth - 260), y: Math.max(10, box.clientHeight - 330) }); }
    bbSync(); clockTick(); });
  ["wheel", "pointerdown"].forEach(function (ev) { box.addEventListener(ev, function () { if (!pendRange) bbar.querySelectorAll("[data-rng].on").forEach(function (x) { x.classList.remove("on"); }); }, { passive: true }); });
  setInterval(function () { if (!document.hidden) bbSync(); }, 1500);
  /* legend: collapse / expand the indicator rows (TradingView's ^ button) */
  var legc = document.createElement("button"); legc.type = "button"; legc.className = "qlc-legc"; legc.setAttribute("aria-label", "Show or hide indicator legend"); lw.appendChild(legc);
  function legcSync() { var c = store("qlc-legc") === "1", n = root.querySelectorAll(".qlc-ileg .r, .qlc-sleg .r").length; lw.classList.toggle("lcoll", c); legc.hidden = !n; legc.innerHTML = c ? "⌄ " + n : "⌃"; legc.title = c ? "Show indicators (" + n + ")" : "Hide indicator legend"; }
  legc.addEventListener("click", function (e) { e.stopPropagation(); store("qlc-legc", store("qlc-legc") === "1" ? "0" : "1"); legcSync(); });
  legc.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
  setInterval(legcSync, 1200); legcSync();
  /* watchlist (right panel like TradingView): live price + daily change, click to open */
  var WLD = ["XAUUSDSPOT", "XAUUSD", "XAGUSD", "EURUSD", "GBPUSD", "USDJPY", "AUDUSD", "US30", "NAS100", "BTCUSD", "ETHUSD", "SOLUSD"];
  var WL = WLD.slice(); try { var w0 = JSON.parse(store("qlc-wl") || "null"); if (Array.isArray(w0)) WL = w0; } catch (e) {}
  /* several watchlists (Qazi 19 Dec 2026): each list holds symbols and "##Section" rows; flags are per symbol; extra columns High / Low / Volume */
  var WLFC = ["#f23645", "#2962ff", "#089981", "#ff9800", "#9c27b0", "#00bcd4", "#e91e63"], WLFN = ["Red", "Blue", "Green", "Orange", "Purple", "Cyan", "Pink"];
  var WLS = null; try { WLS = JSON.parse(store("qlc-wls") || "null"); } catch (e) {}
  if (!WLS || !Array.isArray(WLS.l) || !WLS.l.length) { var wk = function (a) { return a.filter(function (x) { return x.indexOf("##") === 0 || findSym(x); }); };
    WLS = { c: 0, l: [{ n: "My watchlist", i: WL.slice() }, { n: "Gold & Metals", i: wk(["XAUUSDSPOT", "XAUUSD", "XAGUSD", "XPTUSD"]) }, { n: "Forex", i: wk(["##Majors", "EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD", "USDCAD", "NZDUSD", "##Crosses", "EURJPY", "GBPJPY", "EURGBP", "AUDJPY"]) }, { n: "Crypto", i: wk(["BTCUSD", "ETHUSD", "SOLUSD", "BNBUSD", "XRPUSD", "DOGEUSD"]) }, { n: "Indices", i: wk(["US30", "NAS100", "SPX500", "GER40", "UK100", "JPN225"]) }] }; }
  var WLF = {}; try { WLF = JSON.parse(store("qlc-wlf") || "{}") || {}; } catch (e) { WLF = {}; }
  var WLCOL = {}; try { WLCOL = JSON.parse(store("qlc-wlcol") || "{}") || {}; } catch (e) { WLCOL = {}; }
  var WLCL = {}, wlFlt = -1, wlEdit = null, wlMenu = null;
  function wlCurL() { if (WLS.c >= WLS.l.length) WLS.c = 0; return WLS.l[WLS.c]; }
  function wlItems() { return wlFlt >= 0 ? Object.keys(WLF).filter(function (k) { return WLF[k] === wlFlt; }) : wlCurL().i; }
  WL = wlCurL().i.filter(function (x) { return x.indexOf("##") !== 0; });
  function wlMerge() { var L = wlCurL(), keep = L.i.filter(function (x) { return x.indexOf("##") === 0 || WL.indexOf(x) >= 0; }); WL.forEach(function (x) { if (keep.indexOf(x) < 0) keep.push(x); }); L.i = keep; }
  function wlSaveAll() { store("qlc-wls", JSON.stringify(WLS)); store("qlc-wlf", JSON.stringify(WLF)); store("qlc-wlcol", JSON.stringify(WLCOL)); }
  function wlUse(i) { wlFlt = -1; WLS.c = i; WL = wlCurL().i.filter(function (x) { return x.indexOf("##") !== 0; }); store("qlc-wl", JSON.stringify(WL)); wlSaveAll(); wlRender(); wlStart(); }
  var wlp = document.createElement("aside"); wlp.className = "qlc-wl"; wlp.setAttribute("aria-label", "Watchlist"); $(".qlc-body").appendChild(wlp);
  var goldOff = null, wlAdd = false; var WQ = {}, wlWs = null, wlTimer = null, wlOpen = store("qlc-wlopen") ? store("qlc-wlopen") === "1" : root.clientWidth >= 1100;
  function wlSym(id) { return findSym(id); }
  function wlName(id) { var s = wlSym(id); return s ? (s.name || id).split(" · ")[0] : id; }
  function wlCols() { return ["h", "l", "v"].filter(function (k) { return WLCOL[k]; }); }
  function wlNum(v, dp) { if (v == null || isNaN(v)) return "–"; return (+v).toFixed(dp); }
  function wlVol(v) { if (v == null || isNaN(v) || !v) return "–"; v = +v; return v >= 1e9 ? (v / 1e9).toFixed(2) + "B" : v >= 1e6 ? (v / 1e6).toFixed(2) + "M" : v >= 1e3 ? (v / 1e3).toFixed(1) + "K" : v.toFixed(0); }
  function wlRender() { wlp.hidden = !wlOpen; root.classList.toggle("wlon", wlOpen); if (!wlOpen) return;
    var ae = document.activeElement; if (wlMenu || (wlEdit && ae && ae.tagName === "INPUT" && wlp.contains(ae))) { wlDirty = true; return; } /* keep an open menu or a half-typed name */
    if ((wlDown || Date.now() - wlTouchT < 900) && !wlForce) { wlDirty = true; return; } /* user is scrolling/touching the list: repaint a moment later (21 Dec 2026 fix: list jumped back to the top) */
    wlForce = false; var wlOld = wlp.querySelector(".qlc-wll"), wlSc = wlOld ? wlOld.scrollTop : 0;
    var cur = sym, C = wlCols(), L = wlCurL(), its = wlItems(), sec = "", gtc = "12px minmax(64px,1fr) 76px" + C.filter(function (k) { return k !== "v"; }).map(function () { return " 70px"; }).join("") + " 58px" + (WLCOL.v ? " 54px" : "") + " 14px";
    wlp.style.setProperty("--wlw", (268 + C.length * 66) + "px"); wlp.style.setProperty("--wlg", gtc);
    var ttl = wlFlt >= 0 ? '<i class="fl" style="background:' + WLFC[wlFlt] + '"></i>' + WLFN[wlFlt] + " flagged" : QE(L.n);
    var ed = wlEdit ? '<form class="qlc-wle" data-wlf="' + wlEdit.k + '"><input type="text" maxlength="40" value="' + QE(wlEdit.v || "") + '" placeholder="' + (wlEdit.k === "sec" ? "Section name, e.g. Majors" : "List name, e.g. Gold") + '" aria-label="Name"><button type="submit">Save</button><button type="button" data-wl="ecancel">Cancel</button></form>' : "";
    wlp.innerHTML = '<div class="qlc-wlh"><button type="button" class="qlc-wln" data-wl="lists" title="Switch watchlist" aria-haspopup="true">' + ttl + ' <span aria-hidden="true">▾</span></button><span><button type="button" data-wl="add" title="Add symbol" aria-label="Add symbol">+</button><button type="button" data-wl="more" title="Watchlist options" aria-label="Watchlist options">⋯</button><button type="button" data-wl="close" title="Hide watchlist" aria-label="Hide watchlist">×</button></span></div>' + ed +
      '<div class="qlc-wlc"><span></span><span>Symbol</span><span>Last</span>' + (WLCOL.h ? "<span>High</span>" : "") + (WLCOL.l ? "<span>Low</span>" : "") + "<span>Chg%</span>" + (WLCOL.v ? "<span>Vol</span>" : "") + '</div><div class="qlc-wll">' +
      (its.length ? "" : '<p class="qlc-wle0">' + (wlFlt >= 0 ? "No symbols have this flag." : "This list is empty. Press + to add symbols.") + "</p>") +
      its.map(function (id, ix) { if (id.indexOf("##") === 0) { sec = id; var nm = id.slice(2), cl = WLCL[L.n + id]; return '<div class="qlc-wlsec' + (cl ? " cl" : "") + '" data-wlsec="' + QE(id) + '" data-ix="' + ix + '" draggable="true"><span aria-hidden="true">▾</span><b>' + QE(nm) + '</b><button type="button" data-wlsrm="' + ix + '" aria-label="Remove section ' + QE(nm) + '">×</button></div>'; }
        if (sec && WLCL[L.n + sec] && wlFlt < 0) return "";
        var x = WQ[id] || {}, s = wlSym(id), dp = s ? (s.dp || (s.der ? derDp(id) : 2)) : 2, up = x.ch >= 0, f = WLF[id];
        return '<div class="qlc-wlr' + (id === cur.id ? " on" : "") + '" data-wls="' + id + '" data-ix="' + ix + '" role="button" tabindex="0" draggable="' + (wlFlt < 0) + '" title="' + QE(wlName(id)) + '"><i class="fl" data-wlfl="' + id + '" title="Flag" style="' + (f != null ? "background:" + WLFC[f] : "") + '"></i><span class="s">' + id.replace("SPOT", "") + (id === "XAUUSD" ? '<small>24/7</small>' : "") + '</span><span class="p">' + (x.p != null ? (+x.p).toFixed(dp) : (s && s.tv && !s.der ? "chart" : "…")) + "</span>" +
          (WLCOL.h ? '<span class="p">' + wlNum(x.h, dp) + "</span>" : "") + (WLCOL.l ? '<span class="p">' + wlNum(x.l, dp) + "</span>" : "") +
          '<span class="c ' + (x.ch == null ? "" : up ? "up" : "dn") + '">' + (x.ch == null ? "" : (up ? "+" : "") + x.ch.toFixed(2) + "%") + "</span>" + (WLCOL.v ? '<span class="p">' + wlVol(x.v) + "</span>" : "") + '<button type="button" data-wlrm="' + id + '" aria-label="Remove ' + id + '">×</button></div>'; }).join("") + "</div>" +
      '<div class="qlc-wld"><b>' + QE(symLbl(cur.id)) + '</b><small>' + QE(cur.name || "") + '</small><div class="big">' + ($(".qlc-px") ? $(".qlc-px").textContent : "") + '</div><div class="' + (ch24 == null ? "" : ch24 >= 0 ? "up" : "dn") + '">' + (ch24 == null ? "" : (ch24 >= 0 ? "+" : "") + (+ch24).toFixed(2) + "% (24h)") + '</div><span class="st">' + ($(".qlc-st em") ? $(".qlc-st em").textContent : "") + "</span></div>";
    if (wlSc) { var wlNew = wlp.querySelector(".qlc-wll"); if (wlNew) wlNew.scrollTop = wlSc; }
    if (wlEdit) { var inp = wlp.querySelector(".qlc-wle input"); if (inp) { inp.focus(); inp.select(); } }
  }
  var wlTouchT = 0, wlForce = false, wlDown = false;
  ["touchmove", "wheel"].forEach(function (ev) { wlp.addEventListener(ev, function () { wlTouchT = Date.now(); }, { passive: true }); });
  wlp.addEventListener("scroll", function () { wlTouchT = Date.now(); }, { passive: true, capture: true });
  wlp.addEventListener("touchstart", function () { wlDown = true; }, { passive: true });
  ["touchend", "touchcancel"].forEach(function (ev) { wlp.addEventListener(ev, function () { wlDown = false; }, { passive: true }); });
  function wlPop(anchor, html) { if (wlMenu) wlMenu.remove(); var m = wlMenu = document.createElement("div"); m.className = "qlc-wlm"; m.setAttribute("role", "menu"); m.innerHTML = html; wlp.appendChild(m);
    var r = anchor.getBoundingClientRect(), pr = wlp.getBoundingClientRect(); m.style.top = Math.min(r.bottom - pr.top + 2, wlp.clientHeight - m.offsetHeight - 4) + "px"; m.style.left = Math.max(4, Math.min(r.left - pr.left, wlp.clientWidth - m.offsetWidth - 4)) + "px"; }
  function wlPopClose() { if (wlMenu) { wlMenu.remove(); wlMenu = null; } }
  document.addEventListener("pointerdown", function (e) { if (wlMenu && !wlMenu.contains(e.target) && !(e.target.closest && e.target.closest("[data-wl=lists],[data-wl=more],[data-wlfl]"))) wlPopClose(); }, true);
  function wlCrypto() { var bins = WL.map(wlSym).filter(function (s) { return s && s.bin && !s.der && !s.fut && !ctOn(s); });
    WL.map(wlSym).filter(function (s) { return s && s.fut && !ctOn(s); }).forEach(function (s) { rest("/api/v3/ticker/24hr?symbol=" + s.bin).then(function (t) { var go = s.gold && goldOff != null ? goldOff : 0; WQ[s.id] = { p: +t.lastPrice + go, ch: +t.priceChangePercent, h: +t.highPrice + go, l: +t.lowPrice + go, v: +t.volume }; if (wlOpen) wlRender(); }).catch(function () {}); });
    if (!bins.length) return;
    rest("/api/v3/ticker/24hr?symbols=" + encodeURIComponent(JSON.stringify(bins.map(function (s) { return s.bin; })))).then(function (arr) {
      (arr || []).forEach(function (t) { bins.forEach(function (s) { if (s.bin === t.symbol) { var go = s.gold && goldOff != null ? goldOff : 0; WQ[s.id] = { p: +t.lastPrice + go, ch: +t.priceChangePercent, h: +t.highPrice + go, l: +t.lowPrice + go, v: +t.volume }; } }); }); if (wlOpen) wlRender(); }).catch(function () {}); }
  var wlCt = null, wlCtT = null;
  function wlBroker() { /* watchlist rows on the FP Markets feed: quotes + previous-day close once a minute, live prices over one SSE stream */
    if (wlCt) { var o = wlCt; wlCt = null; try { o.close(); } catch (e) {} } clearInterval(wlCtT);
    var ids = WL.map(wlSym).filter(ctOn).map(function (s) { return s.id; }); if (!ids.length || !wlOpen) return;
    var tries = 0, me = {}; function q() { getJ(FEED + "/wq?s=" + encodeURIComponent(ids.join(","))).then(function (j) { var miss = !j || !j.q || ids.some(function (k) { return !j.q[k]; }); if (miss && wlCtT === me.t && tries++ < 6) setTimeout(q, 4000); if (!j || !j.q) return; Object.keys(j.q).forEach(function (k) { var x = j.q[k], w = WQ[k] = WQ[k] || {}; w.ref = x.ref; if (w.p == null || !wlCt || wlCt.readyState !== 1) w.p = x.p; if (w.ref) w.ch = (w.p / w.ref - 1) * 100; }); wlDirty = true; }).catch(function () {}); }
    function hl() { if (!wlCols().length) return; ids.forEach(function (k) { getJ(FEED + "/h?s=" + encodeURIComponent(k) + "&p=12&n=2").then(function (j) { var b = j && j.bars && j.bars[j.bars.length - 1]; if (!b) return; var w = WQ[k] = WQ[k] || {}; w.h = Math.max(b[2], w.p || b[2]); w.l = Math.min(b[3], w.p || b[3]); w.v = b[5]; wlDirty = true; }).catch(function () {}); }); }
    wlCtT = me.t = setInterval(function () { if (!document.hidden) { tries = 0; q(); hl(); } }, 60000); q(); hl();
    var st = wlCt = ctStream(ids, function (d) { var w = WQ[d.s] = WQ[d.s] || {}; w.p = +d.b; if (w.ref) w.ch = (w.p / w.ref - 1) * 100; if (w.h != null && w.p > w.h) w.h = w.p; if (w.l != null && w.p < w.l) w.l = w.p; wlDirty = true; });
    if (st) st.onclose = function () { if (wlCt === st && wlOpen) setTimeout(wlBroker, 5000); }; }
  function wlDeriv() { if (wlWs) { try { wlWs.close(); } catch (e) {} wlWs = null; } var ds = WL.map(wlSym).filter(function (s) { return s && s.der && !ctOn(s); }); if (!ds.length || !wlOpen) return;
    var so; try { so = wlWs = new WebSocket(DWS); } catch (e) { return; }
    so.onopen = function () { ds.forEach(function (s, i) { so.send(JSON.stringify({ ticks_history: s.der, style: "candles", granularity: 86400, count: 2, end: "latest", req_id: 100 + i })); so.send(JSON.stringify({ ticks: s.der, subscribe: 1, req_id: 200 + i })); }); };
    so.onmessage = function (e) { var d = JSON.parse(e.data); if (d.error) return;
      if (d.msg_type === "candles" && d.candles && d.candles.length) { var s = ds[d.req_id - 100]; if (!s) return; var c = d.candles, pc = c.length > 1 ? +c[c.length - 2].close : +c[0].open; WQ[s.id] = WQ[s.id] || {}; WQ[s.id].ref = pc; if (WQ[s.id].p == null) WQ[s.id].p = +c[c.length - 1].close; WQ[s.id].ch = (WQ[s.id].p / pc - 1) * 100; var lc = c[c.length - 1]; WQ[s.id].h = +lc.high; WQ[s.id].l = +lc.low; }
      else if (d.msg_type === "tick" && d.tick) { var s2 = ds.filter(function (x) { return x.der === d.tick.symbol; })[0]; if (!s2) return; var w = WQ[s2.id] = WQ[s2.id] || {}; w.p = +d.tick.quote; if (w.ref) w.ch = (w.p / w.ref - 1) * 100; if (w.h != null && w.p > w.h) w.h = w.p; if (w.l != null && w.p < w.l) w.l = w.p; }
      else return; wlDirty = true; };
    so.onclose = function () { if (wlWs === so && wlOpen) setTimeout(wlDeriv, 5000); }; }
  var wlDirty = false; setInterval(function () { if (wlDirty && wlOpen && !document.hidden) { wlDirty = false; wlRender(); } }, 1000);
  function wlStart() { clearInterval(wlTimer); if (!wlOpen) { if (wlWs) { var o = wlWs; wlWs = null; try { o.close(); } catch (e) {} } if (wlCt) { var o2 = wlCt; wlCt = null; try { o2.close(); } catch (e) {} } clearInterval(wlCtT); return; } wlCrypto(); wlTimer = setInterval(function () { if (!document.hidden) wlCrypto(); }, 8000); wlDeriv(); wlBroker(); }
  function wlToggle(on) { wlOpen = on === undefined ? !wlOpen : on; if (wlOpen && dwOpen) dwToggle(false); store("qlc-wlopen", wlOpen ? "1" : "0"); if (wlOpen && window.__qlcAnHide) window.__qlcAnHide(); wlRender(); wlStart(); root.querySelectorAll('[data-act="wl"],[data-rs="wl"]').forEach(function (b) { b.classList.toggle("on2", wlOpen); }); }
  /* full-page chart (chart.html): TradingView-style right icon strip; the watchlist panel opens / hides from it */
  if (root.getAttribute("data-home")) (function () { var rs = document.createElement("div"); rs.className = "qlc-rstrip"; rs.setAttribute("role", "toolbar"); rs.setAttribute("aria-label", "Panels");
    rs.innerHTML = '<button type="button" data-rs="wl" title="Watchlist (show / hide)" aria-label="Watchlist"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M8 6h12M8 12h12M8 18h12"/><circle cx="4" cy="6" r="1"/><circle cx="4" cy="12" r="1"/><circle cx="4" cy="18" r="1"/></svg></button>' +
      '<button type="button" data-rs="dw" title="Data window (show / hide)" aria-label="Data window"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9h16M9 9v11"/></svg></button>' +
      '<button type="button" data-rs="full" title="Full screen" aria-label="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button>';
    $(".qlc-body").appendChild(rs);
    rs.addEventListener("click", function (e) { var b = e.target.closest("[data-rs]"); if (!b) return; if (b.getAttribute("data-rs") === "wl") wlToggle(); else if (b.getAttribute("data-rs") === "dw") dwToggle(); else { if (document.fullscreenElement) document.exitFullscreen(); else if (root.requestFullscreen) root.requestFullscreen(); } });
    var st = document.createElement("style"); st.textContent = ".qlc-rstrip{width:40px;flex:none;display:flex;flex-direction:column;align-items:center;gap:6px;padding:8px 0;border-left:1px solid var(--line);background:var(--surface)}.qlc-rstrip button{width:32px;height:32px;display:grid;place-items:center;border:0;border-radius:6px;background:transparent;color:var(--ink);cursor:pointer}.qlc-rstrip button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}.qlc-rstrip button.on2{color:var(--gold);background:color-mix(in srgb,var(--gold) 16%,transparent)}.qlc-rstrip svg{width:20px;height:20px}@media (max-width:760px){.qlc-rstrip{display:none}}";
    document.head.appendChild(st); setTimeout(function () { var b = rs.querySelector('[data-rs="wl"]'); if (b) b.classList.toggle("on2", wlOpen); var b2 = rs.querySelector('[data-rs="dw"]'); if (b2) b2.classList.toggle("on2", dwOpen); }, 0); })();
  function wlSave() { if (wlFlt < 0) wlMerge(); store("qlc-wl", JSON.stringify(WL)); wlSaveAll(); wlRender(); wlStart(); }
  function wlMi(a, t, on, col) { return '<button type="button" role="menuitem" data-wm="' + a + '">' + (col ? '<i class="fl" style="background:' + col + '"></i>' : '<i class="ck">' + (on ? "✓" : "") + "</i>") + "<span>" + t + "</span></button>"; }
  function wlListsMenu(b) { var fl = {}; Object.keys(WLF).forEach(function (k) { fl[WLF[k]] = (fl[WLF[k]] || 0) + 1; });
    wlPop(b, "<p>Watchlists</p>" + WLS.l.map(function (L, i) { return wlMi("use:" + i, QE(L.n) + ' <small>' + L.i.filter(function (x) { return x.indexOf("##") !== 0; }).length + "</small>", wlFlt < 0 && i === WLS.c); }).join("") +
      (Object.keys(fl).length ? "<p>Flagged lists</p>" + Object.keys(fl).map(function (c) { return wlMi("flt:" + c, WLFN[c] + " flagged <small>" + fl[c] + "</small>", wlFlt === +c, WLFC[c]); }).join("") : "") +
      "<hr>" + wlMi("new", "Create new list…") + wlMi("ren", "Rename this list…") + wlMi("dup", "Make a copy") + (WLS.l.length > 1 ? wlMi("del", "Delete this list") : "")); }
  function wlMoreMenu(b) { wlPop(b, "<p>Columns</p>" + wlMi("col:h", "High (today)", WLCOL.h) + wlMi("col:l", "Low (today)", WLCOL.l) + wlMi("col:v", "Volume (today)", WLCOL.v) + "<hr>" + wlMi("sec", "Add section…") + wlMi("addcur", "Add current symbol") + wlMi("clrfl", "Clear all flags")); }
  function wlFlagMenu(b, id) { wlPop(b, "<p>Flag " + QE(id.replace("SPOT", "")) + "</p>" + WLFC.map(function (c, i) { return wlMi("fl:" + i + ":" + id, WLFN[i], false, c); }).join("") + (WLF[id] != null ? "<hr>" + wlMi("unfl:" + id, "Remove flag") : "")); }
  function wlAct(a) { wlPopClose(); var p = a.split(":");
    if (p[0] === "use") { wlUse(+p[1]); return; }
    if (p[0] === "flt") { wlFlt = +p[1]; wlRender(); return; }
    if (p[0] === "col") { WLCOL[p[1]] = !WLCOL[p[1]]; wlSaveAll(); wlRender(); wlStart(); return; }
    if (p[0] === "fl") { WLF[a.slice(p[0].length + p[1].length + 2)] = +p[1]; wlSaveAll(); wlRender(); return; }
    if (p[0] === "unfl") { delete WLF[a.slice(5)]; wlSaveAll(); wlRender(); return; }
    if (a === "clrfl") { WLF = {}; wlFlt = -1; wlSaveAll(); wlRender(); toastMsg("All flags cleared."); return; }
    if (a === "addcur") { wlAddCur(); return; }
    if (a === "new" || a === "ren" || a === "sec") { wlEdit = { k: a, v: a === "ren" ? wlCurL().n : "" }; wlRender(); return; }
    if (a === "dup") { var L = wlCurL(); WLS.l.push({ n: (L.n + " copy").slice(0, 40), i: L.i.slice() }); wlUse(WLS.l.length - 1); toastMsg("Copy made."); return; }
    if (a === "del") { if (WLS.l.length < 2) return; var nm = wlCurL().n; WLS.l.splice(WLS.c, 1); wlUse(0); toastMsg('"' + nm + '" deleted.'); } }
  wlp.addEventListener("submit", function (e) { var f = e.target.closest("[data-wlf]"); if (!f) return; e.preventDefault(); var v = f.querySelector("input").value.trim().slice(0, 40), k = wlEdit && wlEdit.k; wlEdit = null; if (!v) { wlRender(); return; }
    if (k === "new") { WLS.l.push({ n: v, i: [] }); wlUse(WLS.l.length - 1); toastMsg('List "' + v + '" created. Press + to add symbols.'); return; }
    if (k === "ren") { wlCurL().n = v; wlSaveAll(); wlRender(); return; }
    if (k === "sec") { wlFlt = -1; wlCurL().i.push("##" + v); wlSaveAll(); wlRender(); toastMsg("Section added at the end. Drag symbols under it."); } });
  /* drag rows and sections to reorder (TradingView style) */
  var wlDrag = -1;
  wlp.addEventListener("dragstart", function (e) { var r = e.target.closest && e.target.closest("[data-ix]"); if (!r || wlFlt >= 0) return; wlDrag = +r.getAttribute("data-ix"); try { e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", String(wlDrag)); } catch (x) {} r.classList.add("drag"); });
  wlp.addEventListener("dragover", function (e) { if (wlDrag < 0) return; var r = e.target.closest && e.target.closest("[data-ix]"); if (!r) return; e.preventDefault(); wlp.querySelectorAll(".dov").forEach(function (x) { x.classList.remove("dov"); }); r.classList.add("dov"); });
  wlp.addEventListener("drop", function (e) { if (wlDrag < 0) return; var r = e.target.closest && e.target.closest("[data-ix]"); e.preventDefault(); var from = wlDrag; wlDrag = -1; if (!r) { wlRender(); return; } var to = +r.getAttribute("data-ix"), it = wlCurL().i; if (to === from) { wlRender(); return; }
    var x = it.splice(from, 1)[0]; it.splice(to, 0, x); WL = it.filter(function (y) { return y.indexOf("##") !== 0; }); store("qlc-wl", JSON.stringify(WL)); wlSaveAll(); wlRender(); });
  wlp.addEventListener("dragend", function () { if (wlDrag >= 0) { wlDrag = -1; wlRender(); } });
  wlp.addEventListener("click", function (e) { var wm = e.target.closest("[data-wm]"); if (wm) { wlAct(wm.getAttribute("data-wm")); return; }
    var fl = e.target.closest("[data-wlfl]"); if (fl) { e.stopPropagation(); wlFlagMenu(fl, fl.getAttribute("data-wlfl")); return; }
    var sr = e.target.closest("[data-wlsrm]"); if (sr) { e.stopPropagation(); wlCurL().i.splice(+sr.getAttribute("data-wlsrm"), 1); wlSaveAll(); wlRender(); return; }
    var sc = e.target.closest("[data-wlsec]"); if (sc) { var key = wlCurL().n + sc.getAttribute("data-wlsec"); WLCL[key] = !WLCL[key]; wlRender(); return; }
    var rm = e.target.closest("[data-wlrm]"); if (rm) { e.stopPropagation(); var rid = rm.getAttribute("data-wlrm"); if (wlFlt >= 0) { delete WLF[rid]; wlSaveAll(); wlRender(); return; } WL = WL.filter(function (x) { return x !== rid; }); wlSave(); return; }
    var r = e.target.closest("[data-wls]"); if (r) { choose(r.getAttribute("data-wls")); setTimeout(wlRender, 300); return; }
    var b = e.target.closest("[data-wl]"); if (!b) return; var k = b.getAttribute("data-wl");
    if (k === "close") wlToggle(false); else if (k === "lists") { if (wlMenu) wlPopClose(); else wlListsMenu(b); } else if (k === "more") { if (wlMenu) wlPopClose(); else wlMoreMenu(b); } else if (k === "ecancel") { wlEdit = null; wlRender(); }
    else { if (wlFlt >= 0) { wlFlt = -1; wlRender(); } wlAdd = true; openPick(true); toastMsg("Pick a symbol to add to " + wlCurL().n + "."); } });
  wlp.addEventListener("contextmenu", function (e) { var r = e.target.closest("[data-wls]"); if (!r) return; e.preventDefault(); wlFlagMenu(r.querySelector("[data-wlfl]") || r, r.getAttribute("data-wls")); });
  wlp.addEventListener("keydown", function (e) { var r = e.target.closest("[data-wls]"); if (r && e.key === "Enter") choose(r.getAttribute("data-wls")); });
  (function () { var act = $(".qlc-act"); if (!act) return; var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-act", "wl"); b.title = "Watchlist"; b.setAttribute("aria-label", "Watchlist");
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 6h16M4 12h16M4 18h10"/></svg>'; act.insertBefore(b, act.firstChild);
    b.addEventListener("click", function (e) { e.stopPropagation(); wlToggle(); }); b.classList.toggle("on2", wlOpen); })();
  wlRender(); wlStart();
  setInterval(function () { if (wlOpen && !document.hidden) { if (sym.gold) goldOff = off; if (raw.length && !sym.tv) { var lb = raw[raw.length - 1]; WQ[sym.id] = WQ[sym.id] || {}; WQ[sym.id].p = lb.close + off; if (ch24 != null) WQ[sym.id].ch = +ch24; } wlRender(); } }, 2000);
  /* ---------- custom timeframes UI, saved chart layouts, indicator templates, multi-chart grid (TradingView paid features, free here) ---------- */
  var ctfBox = $(".qlc-ctfbox");
  function ctfRender() { if (!ctfBox) return; var L = TFS.filter(function (x) { return x[7] && x[6] === "cust"; });
    ctfBox.innerHTML = "<p>Custom</p><div>" + L.map(function (x) { return '<span class="qlc-ctf"><button type="button" data-tfc="' + x[0] + '" title="' + x[5] + '"' + (tf[0] === x[0] ? ' class="on"' : "") + ">" + x[2] + '</button><button type="button" data-ctfrm="' + x[0] + '" aria-label="Remove ' + x[5] + '">×</button></span>'; }).join("") + "</div>" +
      '<div class="qlc-ctfadd"><input type="number" min="1" max="999" value="7" aria-label="Interval number"><select aria-label="Interval unit"><option value="m">minutes</option><option value="h">hours</option><option value="d">days</option></select><button type="button" data-ctfadd>+ Add</button></div>'; }
  if (ctfBox) { ctfRender();
    ctfBox.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-tfc")) { var cid = b.getAttribute("data-tfc"); if (QUICK.indexOf(cid) >= 0 && QUICK.length > 1) { quickAdd(cid, false); if (cid === tf[0]) { tf = findTf(QUICK[0]) || tf; store("qlc-tf", tf[0]); tfMenu(false); load(); } ctfRender(); return; }
        tf = findTf(cid); store("qlc-tf", tf[0]); quickAdd(tf[0], true); tfMenu(false); load(); ctfRender(); }
      else if (b.hasAttribute("data-ctfrm")) { var id = b.getAttribute("data-ctfrm"); CTF = CTF.filter(function (c) { return c.n + c.u !== id; }); store("qlc-ctf", JSON.stringify(CTF)); var j = TFS.findIndex(function (x) { return x[0] === id; }); if (j >= 0) TFS.splice(j, 1); if (tf[0] === id) { tf = findTf("15m"); store("qlc-tf", "15m"); load(); } ctfRender(); }
      else if (b.hasAttribute("data-ctfadd")) { var n = Math.round(+ctfBox.querySelector("input").value), u = ctfBox.querySelector("select").value; if (!(n >= 1 && n <= 999)) return; var id2 = n + u, have = findTf(id2) || TFS.filter(function (x) { return x[1] === n * (u === "m" ? 60 : u === "h" ? 3600 : 86400) && !x[4]; })[0];
        if (have) { tf = have; } else { var x = ctfMake(n, u); if (!x) { toastMsg("This interval cannot be built from the free data feed. Try another number."); return; } TFS.push(x); CTF.push({ n: n, u: u }); store("qlc-ctf", JSON.stringify(CTF)); tf = x; }
        store("qlc-tf", tf[0]); tfMenu(false); load(); ctfRender(); } });
    ctfBox.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") ctfBox.querySelector("[data-ctfadd]").click(); }); }
  /* small popover helper */
  var lpop = document.createElement("div"); lpop.className = "qlc-ftp list qlc-lpop"; lpop.hidden = true; root.appendChild(lpop);
  function lpopOpen(btn, html, kind) { if (!lpop.hidden && lpop._k === kind) { lpop.hidden = true; return; } lpop._k = kind; lpop.innerHTML = html; lpop.hidden = false; var r = btn.getBoundingClientRect(), rr = root.getBoundingClientRect(); lpop.style.left = Math.max(4, Math.min(r.left - rr.left, root.clientWidth - lpop.offsetWidth - 4)) + "px"; lpop.style.top = (r.bottom - rr.top + 6) + "px"; var i = lpop.querySelector("input"); if (i) setTimeout(function () { i.focus(); }, 30); }
  document.addEventListener("pointerdown", function (e) { if (!lpop.hidden && !lpop.contains(e.target) && !e.target.closest("[data-act=lay],[data-act=itpl]")) lpop.hidden = true; });
  lpop.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Escape") lpop.hidden = true; if (e.key === "Enter") { var b = lpop.querySelector("[data-lsave],[data-tsave]"); if (b) b.click(); } });
  function jget(k, d) { try { return JSON.parse(store(k) || "null") || d; } catch (e) { return d; } }
  /* saved chart layouts: symbol + timeframe + chart type + indicators */
  function layNow() { return { sym: sym.id, tf: tf[0], ctype: SET.ctype, std: JSON.parse(JSON.stringify(STD)), ind: JSON.parse(JSON.stringify(ind)) }; }
  function layApply(L) { if (!L) return; if (L.ctf && !findTf(L.tf)) { var p = /^(\d+)([mhd])$/.exec(L.tf); if (p) { var x = ctfMake(+p[1], p[2]); if (x) { TFS.push(x); CTF.push({ n: +p[1], u: p[2] }); store("qlc-ctf", JSON.stringify(CTF)); ctfRender(); } } }
    STD.length = 0; (L.std || []).forEach(function (s) { if (SDEF[s.t]) { STD.push(s); stUid = Math.max(stUid, s.u || 0); } }); stSave();
    if (L.ind) { Object.keys(ind).forEach(function (k) { ind[k] = !!L.ind[k]; }); store("qlc-ind", JSON.stringify(ind)); }
    if (L.ctype) { SET.ctype = L.ctype; saveSet(); applySettings(); }
    var s2 = findSym(L.sym); if (s2) { sym = s2; store("qlc-sym", sym.id); } var t2 = findTf(L.tf); if (t2) { tf = t2; store("qlc-tf", tf[0]); }
    stOverlays(); paneKey = ""; load(); }
  var GRIDS = [["1", "1 chart"], ["2", "2 charts side by side"], ["2v", "2 charts, one above the other"], ["3", "3 charts"], ["4", "4 charts (2 × 2)"], ["6", "6 charts (3 × 2)"], ["8", "8 charts (4 × 2)"]];
  function gridIcon(g) { var R = { "1": [[3, 4, 18, 16]], "2": [[3, 4, 8.5, 16], [12.5, 4, 8.5, 16]], "2v": [[3, 4, 18, 7.5], [3, 12.5, 18, 7.5]], "3": [[3, 4, 9, 16], [13, 4, 8, 7.5], [13, 12.5, 8, 7.5]], "4": [[3, 4, 8.5, 7.5], [12.5, 4, 8.5, 7.5], [3, 12.5, 8.5, 7.5], [12.5, 12.5, 8.5, 7.5]], "6": [[2, 4, 6, 7.5], [9, 4, 6, 7.5], [16, 4, 6, 7.5], [2, 12.5, 6, 7.5], [9, 12.5, 6, 7.5], [16, 12.5, 6, 7.5]], "8": [[1.5, 4, 4.5, 7.5], [7, 4, 4.5, 7.5], [12.5, 4, 4.5, 7.5], [18, 4, 4.5, 7.5], [1.5, 12.5, 4.5, 7.5], [7, 12.5, 4.5, 7.5], [12.5, 12.5, 4.5, 7.5], [18, 12.5, 4.5, 7.5]] }[g] || [[3, 4, 18, 16]];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">' + R.map(function (r) { return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" rx="1"/>'; }).join("") + "</svg>"; }
  function layMenu(btn) { var LS = jget("qlc-lay", {}), names = Object.keys(LS);
    lpopOpen(btn, (SLOT ? "" : '<b>Charts on screen</b><div class="qlc-grids">' + GRIDS.map(function (g) { return '<button type="button" data-grid="' + g[0] + '" title="' + g[1] + '"' + ((store("qlc-grid") || "1") === g[0] ? ' class="on"' : "") + ">" + gridIcon(g[0]) + "</button>"; }).join("") + "</div>") +
      "<b>Save layout</b><div class=\"qlc-lrow\"><input type=\"text\" maxlength=\"40\" placeholder=\"Layout name, e.g. Gold H1 SMC\"><button type=\"button\" class=\"ok\" data-lsave>Save</button></div>" +
      "<b>My layouts</b>" + (names.length ? names.map(function (n) { var L = LS[n]; return '<div class="qlc-litem"><button type="button" data-lload="' + QE(n) + '"><span>' + QE(n) + "</span><small>" + QE(symLbl(L.sym)) + " · " + QE((findTf(L.tf) || [0, 0, L.tf])[2]) + " · " + (L.std || []).length + ' indicators</small></button><button type="button" data-ldel="' + QE(n) + '" aria-label="Delete ' + QE(n) + '">×</button></div>'; }).join("") : '<p class="qlc-snone">No saved layouts yet. Set up the chart, give it a name and press Save.</p>'), "lay"); }
  function lpopClick(e) { var b = e.target.closest("button"); if (!b) return; e.stopPropagation();
    if (b.hasAttribute("data-grid")) { lpop.hidden = true; gridSet(b.getAttribute("data-grid")); return; }
    if (b.hasAttribute("data-lsave")) { var n = (lpop.querySelector("input").value || "").trim().slice(0, 40); if (!n) { lpop.querySelector("input").focus(); return; } var LS = jget("qlc-lay", {}); LS[n] = layNow(); LS[n].ctf = !!tf[7]; store("qlc-lay", JSON.stringify(LS)); lpop.hidden = true; toastMsg("Layout “" + n + "” saved."); return; }
    if (b.hasAttribute("data-lload")) { var LS2 = jget("qlc-lay", {}); layApply(LS2[b.getAttribute("data-lload")]); lpop.hidden = true; toastMsg("Layout “" + b.getAttribute("data-lload") + "” opened."); return; }
    if (b.hasAttribute("data-ldel")) { var LS3 = jget("qlc-lay", {}); delete LS3[b.getAttribute("data-ldel")]; store("qlc-lay", JSON.stringify(LS3)); lpop._k = ""; layMenu(root.querySelector("[data-act=lay]")); return; }
    if (b.hasAttribute("data-tsave")) { var n2 = (lpop.querySelector("input").value || "").trim().slice(0, 40); if (!n2) { lpop.querySelector("input").focus(); return; } var T = jget("qlc-itpl", {}); T[n2] = { std: JSON.parse(JSON.stringify(STD)), ind: JSON.parse(JSON.stringify(ind)) }; store("qlc-itpl", JSON.stringify(T)); lpop.hidden = true; toastMsg("Indicator template “" + n2 + "” saved."); return; }
    if (b.hasAttribute("data-tload")) { var k = b.getAttribute("data-tload"), T2 = jget("qlc-itpl", {}), tp = k.indexOf("b:") === 0 ? tplBuilt(k.slice(2)) : T2[k]; if (!tp) return;
      STD.length = 0; (tp.std || []).forEach(function (s) { if (SDEF[s.t]) STD.push(s); }); STD.forEach(function (s) { s.u = ++stUid; }); if (tp.ind) { Object.keys(ind).forEach(function (q) { ind[q] = !!tp.ind[q]; }); store("qlc-ind", JSON.stringify(ind)); root.querySelectorAll("[data-ind]").forEach(function (cb) { cb.checked = !!ind[cb.getAttribute("data-ind")]; }); }
      stRebuild(); lpop.hidden = true; toastMsg("Indicator template applied."); return; }
    if (b.hasAttribute("data-tdel")) { var T3 = jget("qlc-itpl", {}); delete T3[b.getAttribute("data-tdel")]; store("qlc-itpl", JSON.stringify(T3)); lpop._k = ""; tplMenu(root.querySelector("[data-act=itpl]")); } }
  lpop.addEventListener("click", lpopClick);
  /* indicator templates (built-in sets + your own) */
  function mkS(t, inp, pl) { var s = stNew(t); Object.assign(s.inp, inp || {}); if (pl) Object.keys(pl).forEach(function (k) { Object.assign(s.pl[k], pl[k]); }); return s; }
  var TPLB = [["trend", "Trend: EMA 20 / 50 / 200"], ["mom", "Momentum: RSI + MACD"], ["vola", "Volatility: Bollinger Bands + ATR"], ["intra", "Intraday: VWAP + EMA 9/21 + Volume"], ["clean", "Clean chart (no indicators)"]];
  function tplBuilt(k) { var vol = { ema20: false, ema50: false, ema200: false, vol: true, rsi: false, bb: false, vwap: false, macd: false, pdhl: false };
    if (k === "trend") return { std: [mkS("ema", { len: 20 }, { ma: { c: "#2962ff" } }), mkS("ema", { len: 50 }, { ma: { c: "#ff9800" } }), mkS("ema", { len: 200 }, { ma: { c: "#9c27b0" } })], ind: vol };
    if (k === "mom") return { std: [mkS("rsi"), mkS("macd")], ind: vol };
    if (k === "vola") return { std: [mkS("bb"), mkS("atr")], ind: vol };
    if (k === "intra") return { std: [mkS("vwap", { k: 1 }), mkS("ema", { len: 9 }, { ma: { c: "#00bcd4" } }), mkS("ema", { len: 21 }, { ma: { c: "#ff9800" } })], ind: vol };
    return { std: [], ind: { ema20: false, ema50: false, ema200: false, vol: false, rsi: false, bb: false, vwap: false, macd: false, pdhl: false } }; }
  function tplMenu(btn) { var T = jget("qlc-itpl", {}), names = Object.keys(T);
    lpopOpen(btn, "<b>Save indicator template</b><div class=\"qlc-lrow\"><input type=\"text\" maxlength=\"40\" placeholder=\"Template name, e.g. My SMC set\"><button type=\"button\" class=\"ok\" data-tsave>Save</button></div>" +
      "<b>My templates</b>" + (names.length ? names.map(function (n) { return '<div class="qlc-litem"><button type="button" data-tload="' + QE(n) + '"><span>' + QE(n) + "</span><small>" + (T[n].std || []).map(function (s) { return SDEF[s.t] ? SDEF[s.t].sh : ""; }).join(", ") + '</small></button><button type="button" data-tdel="' + QE(n) + '" aria-label="Delete ' + QE(n) + '">×</button></div>'; }).join("") : '<p class="qlc-snone">No templates yet. Add indicators, then save them here as a set.</p>') +
      "<b>Ready-made</b>" + TPLB.map(function (t2) { return '<div class="qlc-litem"><button type="button" data-tload="b:' + t2[0] + '"><span>' + t2[1] + "</span></button></div>"; }).join(""), "itpl"); }
  (function () { var ib = $(".qlc-indw"); if (!ib) return; var b = document.createElement("button"); b.type = "button"; b.setAttribute("data-act", "itpl"); b.className = "qlc-itplb"; b.title = "Indicator templates"; b.setAttribute("aria-label", "Indicator templates"); b.innerHTML = svg("tpl");
    ib.parentNode.insertBefore(b, ib.nextSibling); b.addEventListener("click", function (e) { e.stopPropagation(); tplMenu(b); });
    var act = $(".qlc-act"); if (!act) return; var lb = document.createElement("button"); lb.type = "button"; lb.setAttribute("data-act", "lay"); lb.title = "Layouts and multi-chart"; lb.setAttribute("aria-label", "Layouts and multi-chart"); lb.innerHTML = gridIcon(store("qlc-grid") || "1");
    act.insertBefore(lb, act.firstChild); lb.addEventListener("click", function (e) { e.stopPropagation(); layMenu(lb); }); })();
  /* multi-chart grid: each cell is a full chart (own symbol, timeframe, drawings, indicators) */
  var gridEl = null, gridAct = 1; if (SLOT) root.classList.add("qlc-slot");
  function gridSet(g) { if (SLOT) return; store("qlc-grid", g); var lb = root.querySelector("[data-act=lay]"); if (lb) lb.innerHTML = gridIcon(g); if (gridEl) { gridEl.remove(); gridEl = null; } root.hidden = false;
    if (g === "1") { try { chart.timeScale().scrollToRealTime(); } catch (e) {} if (!ws && !sym.tv) load(); return; }
    var n = g === "2v" ? 2 : +g, TFD = { "2": ["1h", "15m"], "2v": ["1h", "15m"], "3": ["4h", "1h", "15m"], "4": ["4h", "1h", "15m", "5m"], "6": ["1d", "4h", "1h", "15m", "5m", "1m"], "8": ["1w", "1d", "4h", "1h", "30m", "15m", "5m", "1m"] }[g], th = document.documentElement.getAttribute("data-theme") || "dark";
    gridEl = document.createElement("div"); gridEl.className = "qlc-grid g" + g; gridEl.style.setProperty("--gn", n); gridAct = Math.min(gridAct, n);
    gridEl.innerHTML = '<div class="qlc-gbar"><b>Multi-chart</b><span class="qlc-gsel">' + GRIDS.map(function (x) { return '<button type="button" data-gg="' + x[0] + '" title="' + x[1] + '"' + (x[0] === g ? ' class="on"' : "") + ">" + gridIcon(x[0]) + "</button>"; }).join("") +
      '</span><span class="qlc-gsync"><b>Sync</b>' + GSN.map(function (x) { return '<label title="' + x[2] + '"><input type="checkbox" data-gs="' + x[0] + '"' + (gsOpt()[x[0]] ? " checked" : "") + "> " + x[1] + "</label>"; }).join("") + '</span><button type="button" data-gfs>Full screen</button></div><div class="qlc-gcells">' +
      Array.apply(null, Array(n)).map(function (_, i) { var slot = i + 1, has = false; try { has = !!localStorage.getItem("qlc-sym-s" + slot); } catch (e) {}
        var src = "/live-chart-embed.html?slot=" + slot + "&theme=" + th + "&lang=" + lang + (has ? "" : "&symbol=" + encodeURIComponent(sym.id) + "&tf=" + TFD[i]);
        return '<div class="qlc-gcell"><iframe src="' + src + '" title="Chart ' + slot + '" loading="lazy" allow="fullscreen"></iframe></div>'; }).join("") + "</div>";
    root.parentNode.insertBefore(gridEl, root); root.hidden = true; closeWs();
    Array.prototype.forEach.call(gridEl.querySelectorAll("iframe"), function (f) { f.addEventListener("load", gridTell); }); gridTell();
    gridEl.addEventListener("change", function (e) { var c = e.target.closest("[data-gs]"); if (!c) return; var o = gsOpt(); o[c.getAttribute("data-gs")] = c.checked ? 1 : 0; try { localStorage.setItem("qlc-gsync", JSON.stringify(o)); } catch (x) {} toastMsg(c.parentNode.textContent.trim() + " sync " + (c.checked ? "on" : "off")); });
    gridEl.addEventListener("click", function (e) { var b = e.target.closest("[data-gg]"); if (b) { gridSet(b.getAttribute("data-gg")); return; } if (e.target.closest("[data-gfs]")) { if (document.fullscreenElement) document.exitFullscreen(); else if (gridEl.requestFullscreen) gridEl.requestFullscreen(); } }); }
  if (!SLOT && store("qlc-grid") && store("qlc-grid") !== "1") setTimeout(function () { gridSet(store("qlc-grid")); }, 50);
  /* phones (Qazi 16 Dec 2026): in a multi-chart grid only the chart you tapped shows its toolbars; the others show just the chart */
  function gridPhone() { return window.matchMedia("(max-width:820px)").matches; }
  function gridTell() { if (!gridEl) return; var ph = gridPhone();
    Array.prototype.forEach.call(gridEl.querySelectorAll(".qlc-gcell"), function (c, i) { var on = i + 1 === gridAct; c.classList.toggle("on", ph && on);
      var f = c.querySelector("iframe"); try { if (f && f.contentWindow) f.contentWindow.postMessage({ qlcActive: ph ? gridAct : 0 }, location.origin); } catch (e) {} }); }
  if (!SLOT) { window.addEventListener("message", function (e) { if (e.origin !== location.origin || !e.data || !gridEl) return;
      if (e.data.qlcTap && e.data.qlcTap !== gridAct) { gridAct = +e.data.qlcTap; gridTell(); } else if (e.data.qlcHello) gridTell(); });
    window.addEventListener("resize", function () { if (gridEl) gridTell(); }); }
  if (SLOT && window.parent !== window) { var cst = document.createElement("style");
    cst.textContent = "html.qlc-off .qlc-top,html.qlc-off .qlc-tools,html.qlc-off .qlc-rstrip,html.qlc-off .qlc-bbar,html.qlc-off .qlc-sync,html.qlc-off .qlc-quote,html.qlc-off .qlc-navb,html.qlc-off .qlc-wl,html.qlc-off .qlc-tip,html.qlc-off .qlc-favb,html.qlc-off .qlc-ftb{display:none!important}";
    document.head.appendChild(cst);
    document.addEventListener("pointerdown", function (e) { if (document.documentElement.classList.contains("qlc-off")) { e.stopPropagation(); /* first tap on a quiet chart only picks it (no round menu, no drawing) */ document.documentElement.classList.remove("qlc-off"); setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 30); }
      try { window.parent.postMessage({ qlcTap: +SLOT }, location.origin); } catch (e) {} }, true);
    window.addEventListener("message", function (e) { if (e.origin !== location.origin || !e.data || e.data.qlcActive === undefined) return;
      var off = !!e.data.qlcActive && e.data.qlcActive !== +SLOT, h = document.documentElement; if (off === h.classList.contains("qlc-off")) return;
      h.classList.toggle("qlc-off", off); setTimeout(function () { window.dispatchEvent(new Event("resize")); }, 30); });
    try { window.parent.postMessage({ qlcHello: +SLOT }, location.origin); } catch (e) {} }
  /* ---------- Compare symbol (TradingView "Compare"): other symbols as lines, price scale in % ---------- */
  var CMPC = ["#ff9800", "#2962ff", "#e91e63", "#00bcd4", "#8bc34a", "#9c27b0"];
  var CMP = []; try { CMP = JSON.parse(store("qlc-cmp") || "[]") || []; } catch (e) { CMP = []; }
  var cmpAdd = false, CS = {}, cmpGen = 0, cmpTimer = null;
  var cmpl = document.createElement("div"); cmpl.className = "qlc-cmpl"; lw.insertBefore(cmpl, sleg);
  function cmpSave() { store("qlc-cmp", JSON.stringify(CMP)); }
  function cmpLegend() { cmpl.innerHTML = sym.tv ? "" : CMP.map(function (id, i) { var c = CS[id], v = c && c.last != null ? c.last : null;
      return '<div class="r" data-cmp="' + id + '"><span><i style="background:' + CMPC[i % CMPC.length] + '"></i>' + symLbl(id) + '</span><span class="v">' + (v == null ? (c && c.err ? c.err : "…") : (+v).toFixed(c.dp)) + '</span><button type="button" data-cmprm="' + id + '" title="Remove" aria-label="Remove ' + id + '">✕</button></div>'; }).join(""); }
  function cmpDrop() { Object.keys(CS).forEach(function (id) { var c = CS[id]; if (c.ser) try { chart.removeSeries(c.ser); } catch (e) {} if (c.ws) { c.ws.onclose = null; try { c.ws.close(); } catch (e) {} } }); CS = {}; clearInterval(cmpTimer); }
  function cmpMode() { try { chart.priceScale(SID()).applyOptions({ mode: CMP.length && !sym.tv ? 2 : +SET.mode }); } catch (e) {} }
  function cmpSet(id, bars) { var c = CS[id]; if (!c || !c.ser) return; c.bars = bars; c.ser.setData(bars.map(function (b) { return { time: b.time, value: b.close }; })); c.last = bars.length ? bars[bars.length - 1].close : null; cmpLegend(); }
  function cmpLoad() { var my = ++cmpGen; cmpDrop(); cmpMode(); cmpLegend(); if (!CMP.length || sym.tv) return;
    CMP.forEach(function (id, i) { var s2 = findSym(id); if (!s2 || s2.id === sym.id) return; var c = CS[id] = { dp: s2.dp || (s2.der ? derDp(id) : 2), last: null };
      if ((s2.tv && !s2.der) || s2.calc) { c.err = "no free data"; return; }
      if (tf[1] < 60 && (s2.der || ctOn(s2))) { c.err = "1m and up"; return; }
      c.ser = chart.addSeries(LC.LineSeries, { color: CMPC[i % CMPC.length], lineWidth: 2, priceScaleId: SID(), priceLineVisible: false, lastValueVisible: true, title: symLbl(id), crosshairMarkerRadius: 3, priceFormat: { type: "price", precision: c.dp, minMove: Math.pow(10, -c.dp) } }, 0);
      if (ctOn(s2)) { /* broker feed: history from the relay, live closes from an SSE stream */
        var B = ctBase(), ex = B[2], nn = ex ? 1500 : Math.min(5000, Math.ceil(1200 * (tf[4] ? tf[4] : tf[1] / B[1]))), sh = 0;
        getJ(FEED + "/h?s=" + encodeURIComponent(id) + "&p=" + B[0] + "&n=" + nn).then(function (j) { if (my !== cmpGen || !j || !j.bars || !j.bars.length) { c.err = "no data"; cmpLegend(); return; }
          var r = ctBuild(j, B, ex); sh = r.shift; cmpSet(id, r.bars);
          var st = c.ws = ctStream([id], function (d) { if (my !== cmpGen || !c.bars || !c.bars.length) return; var p = +d.b, t = Math.floor(d.t / 1000), lb = c.bars[c.bars.length - 1], k = ctKey(t, lb, B, ex, sh);
            if (k === lb.time) lb.close = p; else if (k > lb.time) c.bars.push({ time: k, open: p, high: p, low: p, close: p }); else return;
            try { c.ser.update({ time: k, value: p }); } catch (x) {} c.last = p; });
          if (st) st.onclose = function () { if (my === cmpGen) setTimeout(function () { if (my === cmpGen) cmpLoad(); }, 8000); };
        }).catch(function () { c.err = "no data"; cmpLegend(); });
        return; }
      if (s2.der) { var g = derGran(), cnt = Math.min(5000, Math.ceil(1100 * (tf[4] ? 31 * tf[4] : tf[1] / g))), base = [], sock;
        try { sock = c.ws = new WebSocket(DWS); } catch (e) { c.err = "offline"; return; }
        sock.onopen = function () { sock.send(JSON.stringify({ ticks_history: s2.der, style: "candles", granularity: g, count: cnt, end: "latest", adjust_start_time: 1, subscribe: 1 })); };
        sock.onmessage = function (e) { if (my !== cmpGen) return; var d = JSON.parse(e.data); if (d.error) { c.err = "no data"; cmpLegend(); return; }
          if (d.msg_type === "candles") { base = (d.candles || []).map(function (x) { return { time: +x.epoch, open: +x.open, high: +x.high, low: +x.low, close: +x.close }; }); cmpSet(id, derAgg(base)); }
          else if (d.msg_type === "ohlc" && d.ohlc && c.bars) { var o = d.ohlc, k = bucket(+o.open_time), cl = +o.close, lb = c.bars[c.bars.length - 1]; if (!lb) return;
            if (k === lb.time) lb.close = cl; else if (k > lb.time) c.bars.push({ time: k, open: cl, high: cl, low: cl, close: cl }); else return;
            try { c.ser.update({ time: k, value: cl }); } catch (x) {} c.last = cl; } };
        sock.onclose = function () { if (my === cmpGen) setTimeout(function () { if (my === cmpGen) cmpLoad(); }, 8000); }; }
      else { var bsec = (BIV.filter(function (b) { return b[0] === tf[3]; })[0] || [0, tf[1]])[1];
        klinesN(s2.bin, tf[3], tf[1] < 60 ? 3 : tf[7] ? Math.min(6, Math.ceil(tf[1] / bsec * 600 / 1000)) : 1).then(function (rows) { if (my !== cmpGen) return; cmpSet(id, rowsToBars(rows)); }).catch(function () { c.err = "no data"; cmpLegend(); }); } });
    cmpTimer = setInterval(function () { if (document.hidden || my !== cmpGen) return; Object.keys(CS).forEach(function (id) { var s2 = findSym(id), c = CS[id]; if (!s2 || !s2.bin || s2.der || ctOn(s2) || !c.bars || !c.bars.length) return;
      rest("/api/v3/klines?symbol=" + s2.bin + "&interval=" + tf[3] + "&limit=3").then(function (rows) { if (my !== cmpGen) return; rowsToBars(rows).forEach(function (b) { var lb = c.bars[c.bars.length - 1]; if (b.time === lb.time) c.bars[c.bars.length - 1] = b; else if (b.time > lb.time) c.bars.push(b); else return; try { c.ser.update({ time: b.time, value: b.close }); } catch (x) {} c.last = b.close; }); }).catch(function () {}); }); cmpLegend(); }, 5000); }
  cmpl.addEventListener("click", function (e) { var b = e.target.closest("[data-cmprm]"); if (!b) return; e.stopPropagation(); CMP = CMP.filter(function (x) { return x !== b.getAttribute("data-cmprm"); }); cmpSave(); cmpLoad(); });
  cmpl.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
  (function () { var sb2 = $(".qlc-symb"); if (!sb2) return; var b = document.createElement("button"); b.type = "button"; b.className = "qlc-cmpb"; b.title = "Compare or add symbol"; b.setAttribute("aria-label", "Compare or add symbol");
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="8.5"/><path d="M12 8v8M8 12h8"/></svg>'; sb2.parentNode.insertBefore(b, sb2.nextSibling);
    b.addEventListener("click", function (e) { e.stopPropagation(); if (sym.tv) { toastMsg("Compare works on charts with free live data (crypto, gold, forex, metals, indices)."); return; } cmpAdd = true; openPick(true); toastMsg("Pick a symbol to compare. The price scale switches to % so both can be read together."); }); })();
  setTimeout(cmpLoad, 1500);
  /* ---------- server price alerts: alerts on horizontal lines are kept on the server, so a push notification arrives even when this page is closed ---------- */
  var HZ = { hline: 1, hray: 1, crossline: 1 }, svaT = null, svaPush = null, svaNew = 0;
  function srvFeed() { if (sym.der) return ["d", sym.der]; if (sym.gold) return ["d", "frxXAUUSD"]; if (sym.calc || sym.fut) return null; if (sym.bin) return ["b", sym.bin]; return null; }
  function alertSrvSync() { clearTimeout(svaT); svaT = setTimeout(alertSrvRun, 1500); }
  function alertSrvRun() { if (!SYNC.on || !SYNC.sb || sym.tv || SLOT) return; var fd = srvFeed(); if (!fd) return; var mySym = sym.id;
    SYNC.sb.rpc("my_price_alerts").then(function (r) { if (r.error || mySym !== sym.id) return; var list = (r.data || []).filter(function (a) { return a.sym === mySym; }), byId = {}, changed = false, ops = [];
      list.forEach(function (a) { byId[a.id] = a; });
      drawings.forEach(function (d) { if (d.sid && byId[d.sid] && byId[d.sid].fired_at) { d.alert = false; d.sid = null; changed = true; } });
      var want = drawings.filter(function (d) { return d.alert && HZ[d.type] && d.p1 > 0; }), keep = {};
      want.forEach(function (d) { var a = d.sid && byId[d.sid]; if (a && !a.fired_at && Math.abs(+a.level - d.p1) < 1e-9) { keep[a.id] = 1; return; }
        ops.push(function () { var last = raw.length ? raw[raw.length - 1].close + off : d.p1; return SYNC.sb.rpc("add_price_alert", { p_sym: mySym, p_feed: fd[0], p_code: fd[1], p_level: +(+d.p1).toFixed(6), p_px: last, p_label: (TNAME[d.type] || "Line") }).then(function (x) { if (!x.error && x.data) { d.sid = x.data; keep[x.data] = 1; changed = true; svaNew++; } else if (x.error) toastMsg("Alert saved on this device only: " + x.error.message); }); }); });
      list.forEach(function (a) { if (!a.fired_at && !keep[a.id] && !want.some(function (d) { return d.sid === a.id && Math.abs(+a.level - d.p1) < 1e-9; })) ops.push(function () { return SYNC.sb.rpc("del_price_alert", { p_id: a.id }); }); });
      return ops.reduce(function (p, f) { return p.then(f); }, Promise.resolve()).then(function () { if (changed && mySym === sym.id) { saveD0(); ftbFor = -2; dirty = true; }
        if (svaNew) { svaNew = 0; (svaPush === null ? SYNC.sb.rpc("my_push_count").then(function (x) { svaPush = x.data || 0; }) : Promise.resolve()).then(function () {
          toastMsg(svaPush ? "🔔 Alert saved to your account. You will get a notification on this device even when the chart is closed." : "🔔 Alert saved to your account. To get it when the chart is closed, turn on notifications once in the Student Portal (bell button on the dashboard)."); }); } }); }).catch(function () {}); }
  var saveD0 = saveDrawings; saveDrawings = function () { saveD0(); alertSrvSync(); };
  var loadD0 = loadDrawings; loadDrawings = function () { loadD0(); alertSrvSync(); };
  /* price alerts from the price scale / crosshair (Alt+A), like TradingView's "Add alert" */
  function addAlertAt(price) { if (price == null || isNaN(price) || !raw.length) return; snap(); var d = applyDef({ type: "hline", t1: raw[raw.length - 1].time, p1: price, alert: true, color: "#f23645" }); drawings.push(d); sel = drawings.length - 1; saveDrawings(); dirty = true;
    if (window.Notification && Notification.permission === "default") try { Notification.requestPermission(); } catch (e) {} toastMsg("🔔 Alert set at " + fmt(price) + (SYNC.on ? "." : ". It works while this page is open; log in to the Student Portal to also get it when the page is closed.")); }

  /* ---------- extra drawing tools (TradingView-style set): painting, hit testing, toolbar groups, flyouts ---------- */
  function afterDraw() { if (!stay || (tool !== "brush" && tool !== "highlighter")) setTool("cursor"); else { temp = null; } } /* only the free-hand drawing tools (brush, highlighter) stay picked until a right-click; every other tool draws once, then back to the cursor (Qazi 14 Dec 2026) */
  function finT() {
    var tt = temp; temp = null; if (!tt) return; delete tt._x; delete tt._y; lockChart(false);
    if (tt.type === "zoom") { doZoom(tt); setTool("cursor"); dirty = true; return; }
    if (tt.pts && tt.pts.length === 2 && NPTS[tt.type] > 2 && !MULTI[tt.type]) { dirty = true; return; }
    applyDef(tt); snap(); drawings.push(tt); sel = drawings.length - 1; saveDrawings();
    if (TXT[tt.type]) { var lp2 = tt.pts[tt.pts.length - 1]; textIn({ x: t2x(lp2.t), y: p2y(lp2.p) }, 0, 0, sel, true); } else afterDraw(); dirty = true;
  }
  function doZoom(z) {
    var a = t2l(z.t1), b = t2l(z.t2); if (a === null || b === null || Math.abs(b - a) < 2) return;
    chart.timeScale().setVisibleLogicalRange({ from: Math.min(a, b), to: Math.max(a, b) });
    if (Math.abs(z.p2 - z.p1) > 0) { try { chart.priceScale(SID()).setVisibleRange({ from: Math.min(z.p1, z.p2), to: Math.max(z.p1, z.p2) }); } catch (e) {} }
  }
  function applyCursor() {
    var hideL = cmode !== "cross", lab = cmode === "dot";
    chart.applyOptions({ crosshair: { vertLine: { visible: !hideL, labelVisible: !hideL || lab }, horzLine: { visible: !hideL, labelVisible: !hideL || lab } } });
  }
  function textIn(q, tm, p, idx, fresh) {
    var old = box.querySelector(".qlc-txt"); if (old) old.remove();
    var inp = document.createElement("input"), done = false; inp.className = "qlc-txt"; inp.type = "text"; inp.maxLength = idx >= 0 && drawings[idx] && drawings[idx].type === "table" ? 400 : 160; inp.placeholder = "Type, then Enter"; inp.setAttribute("aria-label", "Text on chart");
    if (idx >= 0) inp.value = drawings[idx].text || ""; if (idx >= 0 && drawings[idx].type === "table") inp.placeholder = "Cell|Cell ; Cell|Cell";
    inp.style.left = Math.max(4, Math.min(q.x + XO(), box.clientWidth - 200)) + "px"; inp.style.top = Math.max(4, q.y - 16) + "px";
    box.appendChild(inp); inp.focus(); setTimeout(function () { inp.focus(); }, 0);
    function commit(ok) {
      if (done) return; done = true; var v = inp.value.trim(); inp.remove();
      if (ok && !v && !fresh && idx >= 0 && drawings[idx] && LBLT[drawings[idx].type] && drawings[idx].text) { snap(); delete drawings[idx].text; saveDrawings(); ftbFor = -2; }
      else if (ok && v) { if (!fresh) snap(); if (idx >= 0) { drawings[idx].text = v; ftbFor = -2; } else { drawings.push({ type: "text", t1: tm, p1: p, text: v }); sel = drawings.length - 1; } saveDrawings(); }
      else if (fresh && idx >= 0 && drawings[idx] && drawings[idx].type !== "callout" && drawings[idx].type !== "note" && drawings[idx].type !== "pin") { drawings.splice(idx, 1); sel = -1; undoS.pop(); saveDrawings(); }
      if (idx < 0 || fresh) afterDraw(); dirty = true;
    }
    inp.addEventListener("keydown", function (e) { e.stopPropagation(); if (e.key === "Enter") commit(true); if (e.key === "Escape") commit(false); });
    inp.addEventListener("blur", function () { commit(true); });
    inp.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
  }
  box.addEventListener("dblclick", function (e) { if (temp && temp.pts && MULTI[temp.type]) { e.preventDefault(); e.stopPropagation(); temp.pts.pop(); while (temp.pts.length > 2 && Math.hypot(t2x(temp.pts[temp.pts.length - 1].t) - t2x(temp.pts[temp.pts.length - 2].t), p2y(temp.pts[temp.pts.length - 1].p) - p2y(temp.pts[temp.pts.length - 2].p)) < 4) temp.pts.pop(); if (temp.pts.length >= 2) finT(); return; }
    var q = pos(e); if (!temp) for (var ti = drawings.length - 1; ti >= 0; ti--) { var td = drawings[ti]; if (!td.hid && !td.lock && (LBLT[td.type] || td.type === "text") && onText(td, q.x, q.y)) { e.preventDefault(); e.stopPropagation(); sel = ti; textEdit(ti); return; } }
    var h = hit(q.x, q.y); if (h && TXT[drawings[h.i].type]) { e.preventDefault(); e.stopPropagation(); var dq = drawings[h.i], ap = dq.pts ? dq.pts[dq.pts.length - 1] : { t: dq.t1, p: dq.p1 }; textIn({ x: t2x(ap.t), y: p2y(ap.p) }, 0, 0, h.i); return; }
    if (h && drawings[h.i].type === "text") { e.preventDefault(); e.stopPropagation(); textIn({ x: t2x(drawings[h.i].t1), y: p2y(drawings[h.i].p1) }, 0, 0, h.i); return; }
    if (h && !temp) { e.preventDefault(); e.stopPropagation(); sel = h.i; dirty = true; dsOpen(h.i); return; }
    if (!temp && Date.now() - dblT > 600) { var so = serHit(q.x, q.y); if (so) { e.preventDefault(); e.stopPropagation(); so(); } } }, true); /* double-click a drawing or an indicator line opens its settings, like TradingView */
  /* indicator lines: which line is under the pointer (checked only on a double click / double tap, so it costs nothing while you use the chart) */
  var dblT = 0;
  function serHit(x, y) {
    var L = [], R = 7; try {
      Object.keys(es).forEach(function (k) { if (ind[k]) L.push([es[k], function () { iOpen(k); }]); });
      if (ind.bb) ["u", "m", "l"].forEach(function (k) { L.push([bbS[k], function () { iOpen("bb"); }]); });
      if (ind.vwap) L.push([vwS, function () { iOpen("vwap"); }]);
      if (ind.vol) L.push([vmS, function () { iOpen("vol"); }]);
      if (rs) L.push([rs, function () { iOpen("rsi"); }]);
      if (mc) ["m", "s"].forEach(function (k) { L.push([mc[k], function () { iOpen("macd"); }]); });
      Object.keys(STSER).forEach(function (u) { var o = STSER[u], st = stFind(u); if (st) Object.keys(o.p).forEach(function (k) { L.push([o.p[k], function () { sdOpen(st); }]); }); });
    } catch (e) { return null; }
    var lg = chart.timeScale().coordinateToLogical(x); if (lg === null) return null; var ix = Math.round(lg), br = box.getBoundingClientRect(), best = null, bd = R;
    L.forEach(function (c) { var se = c[0]; try { if (!se || se.options().visible === false) return; var dp = se.dataByIndex(ix); if (!dp || dp.value === undefined) return;
      var py = se.priceToCoordinate(dp.value); if (py === null) return; var pe = se.getPane ? se.getPane().getHTMLElement() : null, top = pe ? pe.getBoundingClientRect().top - br.top : 0;
      var dd = Math.abs(top + py - y); if (dd <= bd) { bd = dd; best = c[1]; } } catch (e) {} });
    return best; }
  (function () { /* phones (Qazi 18 Dec 2026): DOUBLE tap on the chart opens the round menu (single tap does nothing, so it never disturbs); double tap on a drawing opens its settings */
    var t0 = 0, x0 = 0, y0 = 0, dn = null, fingers = 0, multi = false;
    function anyMenu() { var lm = root.querySelector(".qlc-langm"); return !!((fly && !fly.hidden) || (tfm && !tfm.hidden) || (lm && !lm.hidden) || (radEl && !radEl.hidden) || (typeof cm !== "undefined" && cm && !cm.hidden) || (typeof ftp !== "undefined" && ftp && !ftp.hidden)); }
    box.addEventListener("pointerdown", function (e) { if (e.pointerType !== "touch") return; fingers++; if (fingers > 1) { multi = true; t0 = 0; }
      dn = { x: e.clientX, y: e.clientY, t: Date.now(), mo: anyMenu(), cv: !!(e.target && e.target.tagName === "CANVAS") }; }, true);
    function up(e) { if (e.pointerType !== "touch") return; fingers = Math.max(0, fingers - 1); }
    box.addEventListener("pointercancel", function (e) { up(e); dn = null; t0 = 0; if (!fingers) multi = false; }, true);
    box.addEventListener("pointerup", function (e) { if (e.pointerType !== "touch") return; up(e); var d0 = dn; dn = null; var wasMulti = multi; if (!fingers) multi = false;
      var q = pos(e), now = Date.now();
      /* only clean taps count: short, finger did not move (not a scroll / zoom / crosshair hold), on the chart, no menu open, cursor tool */
      var clean = d0 && !d0.mo && d0.cv && !temp && !drag && !wasMulti && tool === "cursor" && now - d0.t < 350 && Math.hypot(e.clientX - d0.x, e.clientY - d0.y) < 12;
      if (!clean) { t0 = 0; return; }
      if (t0 && now - t0 < 420 && Math.hypot(q.x - x0, q.y - y0) < 32) { t0 = 0; var h = hit(q.x, q.y);
        if (h) { radClose(); dblT = now; sel = h.i; dirty = true; dsOpen(h.i); return; }
        dblT = now; try { if (navigator.vibrate) navigator.vibrate(8); } catch (er) {} radOpen(e.clientX, e.clientY); return; }
      t0 = now; x0 = q.x; y0 = q.y; }, true); })();
  /* MT5-style round menu: double tap on the chart (phones) */
  var radEl = null, RAD_TF = [["1m", "M1"], ["5m", "M5"], ["15m", "M15"], ["30m", "M30"], ["1h", "H1"], ["4h", "H4"], ["1d", "D1"], ["1w", "W1"], ["1M", "MN"]];
  function radClose() { if (radEl) radEl.hidden = true; }
  function radOpen(cxp, cyp) {
    if (!radEl) { radEl = document.createElement("div"); radEl.className = "qlc-rad"; radEl.hidden = true; root.appendChild(radEl);
      var st = document.createElement("style"); st.textContent =
        ".qlc-rad{position:fixed;inset:0;z-index:2147482500;touch-action:none}.qlc-rad[hidden]{display:none}.qlc-rad .rr{position:absolute;width:176px;height:176px;border-radius:50%;background:conic-gradient(from 0deg,#7a1426,#8f1a30,#7a1426);box-shadow:0 12px 34px rgba(0,0,0,.35);animation:qlcRad .16s ease-out;-webkit-mask:radial-gradient(circle,transparent 47px,#000 48px);mask:radial-gradient(circle,transparent 47px,#000 48px)}" +
        "" +
        ".qlc-rad .rfs{position:absolute;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:#fff;color:#7a1426;border:2px solid #7a1426;box-shadow:0 4px 14px rgba(0,0,0,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;font:700 7.5px/1 system-ui,'Segoe UI',sans-serif;animation:qlcRad .16s ease-out}.qlc-rad .rfs svg{width:15px;height:15px;stroke:#7a1426!important;stroke-width:2!important}.qlc-rad .rfs:active{background:#f3d27a}" +
        ".qlc-rad button{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border:0;border-radius:50%;background:transparent;color:#fff;font:700 11px/1 system-ui,'Segoe UI',sans-serif;display:grid;place-items:center;cursor:pointer;padding:0;touch-action:manipulation}" +
        ".qlc-rad button.on{background:#f3d27a;color:#2a1a02}.qlc-rad button:active{background:rgba(243,210,122,.35)}.qlc-rad button svg{width:16px;height:16px;stroke:#fff;stroke-width:1.6!important;fill:none}" +
        "@keyframes qlcRad{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}";
      document.head.appendChild(st);
      radEl.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
      radEl.addEventListener("click", function (e) { e.stopPropagation(); var b = e.target.closest("button"); radClose(); if (!b) return; var a = b.getAttribute("data-r");
        if (a.indexOf("tf:") === 0) { var id = a.slice(3), t = Array.prototype.filter.call(root.querySelectorAll('[data-tf="' + id + '"]'), function (x) { return !tfm.contains(x); })[0] || tfm.querySelector('[data-tf="' + id + '"]'); if (t) t.click(); } /* the toolbar button when there is one (the menu box would take it off the toolbar) */
        else if (a === "cross") { setTool("cursor"); }
        else if (a === "draw") { var g = root.querySelector('[data-ga="lines"]'); if (g) flyOpen("lines", g.parentNode); }
        else if (a === "ind") { var ib = root.querySelector(".qlc-indb"); if (ib) ib.click(); }
        else if (a === "long") { setTool("long"); }
        else if (a === "set") { setOpen("symbol"); }
        else if (a === "full") { var fb = document.getElementById("qftFs") || root.querySelector('[data-act="full"]') || root.querySelector('[data-rs="full"]'); if (fb) fb.click(); } }); }
    var items = RAD_TF.map(function (x) { return ['tf:' + x[0], x[1], tf[0] === x[0]]; }).concat([["long", svg("long")], ["set", svg("set")], ["ind", "<b style=\"font:italic 700 12px Georgia,serif\">ƒx</b>"], ["draw", svg("trend")], ["cross", svg("cross")]]);
    var D = 176, Rr = 68, W = window.innerWidth, H = window.innerHeight, x = Math.min(Math.max(cxp, D / 2 + 6), W - D / 2 - 6), y = Math.min(Math.max(cyp, D / 2 + 6), H - D / 2 - 76), n = items.length, h = "";
    items.forEach(function (it, i) { var an = (-150 + i * 360 / n) * Math.PI / 180, bx = D / 2 + Rr * Math.cos(an), by = D / 2 + Rr * Math.sin(an);
      h += '<button type="button" data-r="' + it[0] + '"' + (it[2] ? ' class="on"' : "") + ' style="left:' + bx.toFixed(1) + "px;top:" + by.toFixed(1) + 'px">' + it[1] + "</button>"; });
    radEl.innerHTML = '<div class="rr" style="left:' + (x - D / 2) + "px;top:" + (y - D / 2) + 'px">' + h + '</div>'; radEl.hidden = false; flyClose(); }
  function SP(t, p) { var x = t2x(t), y = p2y(p); return x === null || y === null ? null : { x: x, y: y }; }
  var PLBL = { abcd: ["A", "B", "C", "D"], xabcd: ["X", "A", "B", "C", "D"], hs: ["", "Left Shoulder", "", "Head", "", "Right Shoulder", ""], elliott: ["(0)", "(1)", "(2)", "(3)", "(4)", "(5)"], eabc: ["(0)", "(A)", "(B)", "(C)"], tripattern: ["A", "B", "C", "D"], threedrives: ["", "1", "A", "2", "B", "3", ""], etriangle: ["(0)", "(A)", "(B)", "(C)", "(D)", "(E)"], edouble: ["(0)", "(W)", "(X)", "(Y)"], etriple: ["(0)", "(W)", "(X)", "(Y)", "(X)", "(Z)"] };
  function smooth(S) { if (S.length < 3) return poly(S); cx.beginPath(); cx.moveTo(S[0].x, S[0].y); /* rounded free-hand line through the midpoints */
    for (var i = 1; i < S.length - 1; i++) cx.quadraticCurveTo(S[i].x, S[i].y, (S[i].x + S[i + 1].x) / 2, (S[i].y + S[i + 1].y) / 2); cx.lineTo(S[S.length - 1].x, S[S.length - 1].y); }
  function poly(S, close) { cx.beginPath(); S.forEach(function (v, i) { if (i) cx.lineTo(v.x, v.y); else cx.moveTo(v.x, v.y); }); if (close) cx.closePath(); }
  function tag(text, x, y, up, col) { cx.font = "700 12px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "center"; cx.fillStyle = col; cx.fillText(text, x, up ? y - 8 : y + 17); cx.textAlign = "left"; }
  function ratio(a, b, c) { var r = Math.abs(b - a) ? Math.abs(c - b) / Math.abs(b - a) : 0; return r.toFixed(3); }
  function mid(a, b) { return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
  function paintX(d, on) {
    var col = d.color || (dark() ? "#e7b94f" : "#2962ff"), pw = paneW(), ph = paneH(), T = d.type;
    cx.lineWidth = (d.w || 1.5) + (on ? 0.5 : 0); cx.strokeStyle = col; cx.fillStyle = col; cx.setLineDash(d.st === 1 ? [6, 4] : d.st === 2 ? [2, 3] : []);
    if (d.pts) {
      var S = d.pts.map(function (v) { return SP(v.t, v.p); }); if (S.some(function (v) { return !v; })) return;
      if (T === "brush") { cx.lineJoin = "round"; cx.lineCap = "round"; smooth(S); cx.stroke(); cx.lineJoin = "miter"; cx.lineCap = "butt"; if (on) { handle(S[0].x, S[0].y); handle(S[S.length - 1].x, S[S.length - 1].y); } return; }
      if (T === "channel") {
        cx.beginPath(); cx.moveTo(S[0].x, S[0].y); cx.lineTo(S[1].x, S[1].y); cx.stroke();
        if (S.length > 2) { var A = d.pts[0], B = d.pts[1], C = d.pts[2], k = B.t !== A.t ? (C.t - A.t) / (B.t - A.t) : 0, dp = C.p - (A.p + (B.p - A.p) * k), A2 = SP(A.t, A.p + dp), B2 = SP(B.t, B.p + dp), Am = SP(A.t, A.p + dp / 2), Bm = SP(B.t, B.p + dp / 2);
          if (A2 && B2) { cx.fillStyle = fillA(col, 0.12); poly([S[0], S[1], B2, A2], true); cx.fill(); cx.beginPath(); cx.moveTo(A2.x, A2.y); cx.lineTo(B2.x, B2.y); cx.stroke();
            if (Am && Bm) { cx.setLineDash([4, 4]); cx.lineWidth = 1; cx.beginPath(); cx.moveTo(Am.x, Am.y); cx.lineTo(Bm.x, Bm.y); cx.stroke(); cx.setLineDash([]); } } }
      } else if (T === "fibext") {
        if (S.length > 2) { var a0 = d.pts[0], b0 = d.pts[1], c0 = d.pts[2]; fibDraw(d, S[2].x, S[2].x + Math.max(90, Math.abs(S[1].x - S[0].x)), function (f) { return c0.p + (b0.p - a0.p) * (d.rev ? -f : f); }, col); }
        fibTrend(d, S);
      } else if (T === "pitchfork") {
        if (S.length < 3) { poly(S); cx.stroke(); }
        else { var M = mid(S[1], S[2]), e0 = rayEnd(S[0].x, S[0].y, M.x, M.y), dx = M.x - S[0].x, dy = M.y - S[0].y, e1 = rayEnd(S[1].x, S[1].y, S[1].x + dx, S[1].y + dy), e2 = rayEnd(S[2].x, S[2].y, S[2].x + dx, S[2].y + dy);
          cx.fillStyle = fillA(col, 0.08); poly([S[1], { x: e1[0], y: e1[1] }, { x: e2[0], y: e2[1] }, S[2]], true); cx.fill();
          cx.beginPath(); cx.moveTo(S[0].x, S[0].y); cx.lineTo(e0[0], e0[1]); cx.moveTo(S[1].x, S[1].y); cx.lineTo(e1[0], e1[1]); cx.moveTo(S[2].x, S[2].y); cx.lineTo(e2[0], e2[1]); cx.moveTo(S[1].x, S[1].y); cx.lineTo(S[2].x, S[2].y); cx.stroke(); }
      } else if (T === "triangle") { cx.fillStyle = fillA(col, 0.14); poly(S, S.length > 2); if (S.length > 2) cx.fill(); cx.stroke(); }
      else {
        if (T === "xabcd" && S.length > 2) { cx.fillStyle = fillA(col, 0.12); poly(S.slice(0, 3), true); cx.fill(); if (S.length > 4) { poly(S.slice(2, 5), true); cx.fill(); } }
        poly(S); cx.stroke();
        if (T === "hs" && S.length > 4) { var nl = rayEnd(S[2].x, S[2].y, S[4].x, S[4].y), nl0 = rayEnd(S[4].x, S[4].y, S[2].x, S[2].y); cx.setLineDash([5, 4]); cx.beginPath(); cx.moveTo(nl0[0], nl0[1]); cx.lineTo(nl[0], nl[1]); cx.stroke(); cx.setLineDash([]); tag("Neckline", S[4].x, S[4].y, false, col); }
        var P0 = d.pts, rr = function (i, j, txt) { var m = mid(S[i], S[j]); cx.setLineDash([3, 3]); cx.lineWidth = 1; cx.beginPath(); cx.moveTo(S[i].x, S[i].y); cx.lineTo(S[j].x, S[j].y); cx.stroke(); cx.setLineDash([]); lbl(txt, m.x - 20, m.y, hexA(col, 0.9), "#fff"); };
        if (T === "xabcd") { if (S.length > 2) rr(0, 2, ratio(P0[0].p, P0[1].p, P0[2].p)); if (S.length > 3) rr(1, 3, ratio(P0[1].p, P0[2].p, P0[3].p)); if (S.length > 4) { rr(2, 4, ratio(P0[2].p, P0[3].p, P0[4].p)); rr(0, 4, (Math.abs(P0[4].p - P0[1].p) / (Math.abs(P0[1].p - P0[0].p) || 1)).toFixed(3)); } }
        if (T === "abcd") { if (S.length > 2) rr(0, 2, ratio(P0[0].p, P0[1].p, P0[2].p)); if (S.length > 3) rr(1, 3, ratio(P0[1].p, P0[2].p, P0[3].p)); }
        var L2 = PLBL[T] || [];
        S.forEach(function (v, i) { if (!L2[i]) return; var nb = [S[i - 1], S[i + 1]].filter(Boolean), up = nb.every(function (w) { return v.y <= w.y; }); tag(L2[i], v.x, v.y, up, col); });
      }
      if (on) S.forEach(function (v) { handle(v.x, v.y); });
      return;
    }
    var a = SP(d.t1, d.p1); if (!a) return; var b = d.t2 !== undefined ? SP(d.t2, d.p2) : null;
    if (T === "crossline") { cx.beginPath(); cx.moveTo(a.x, 0); cx.lineTo(a.x, ph); cx.moveTo(0, a.y); cx.lineTo(pw, a.y); cx.stroke(); lbl(fmt(d.p1), pw - 84, a.y, col, dark() ? "#1c1405" : "#fff"); }
    else if (T === "pricelabel") { cx.font = "600 12px 'IBM Plex Mono',monospace"; var tx = fmt(d.p1), tw = cx.measureText(tx).width + 14, bx = a.x + 8, by = a.y - 30; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(bx + 6, by + 20); cx.stroke(); cx.fillRect(bx, by, tw, 20); cx.fillStyle = "#fff"; cx.fillText(tx, bx + 7, by + 14); }
    else if (T === "arrowup" || T === "arrowdown") { var u = T === "arrowup", s0 = u ? 1 : -1, y0 = a.y + s0 * 4; cx.beginPath(); cx.moveTo(a.x, y0); cx.lineTo(a.x - 9, y0 + s0 * 12); cx.lineTo(a.x - 4, y0 + s0 * 12); cx.lineTo(a.x - 4, y0 + s0 * 24); cx.lineTo(a.x + 4, y0 + s0 * 24); cx.lineTo(a.x + 4, y0 + s0 * 12); cx.lineTo(a.x + 9, y0 + s0 * 12); cx.closePath(); cx.fill(); }
    else if (T === "flag") { cx.lineWidth = 2; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(a.x, a.y - 28); cx.stroke(); cx.beginPath(); cx.moveTo(a.x, a.y - 28); cx.lineTo(a.x + 16, a.y - 23); cx.lineTo(a.x, a.y - 17); cx.closePath(); cx.fill(); }
    else if (T === "text") { var tfs = d.fs || 14, tfo = (d.ti ? "italic " : "") + (d.tb ? "700 " : "400 ") + tfs + "px -apple-system,BlinkMacSystemFont,'Trebuchet MS',Roboto,'Noto Nastaliq Urdu',Arial,sans-serif"; cx.font = tfo; if (d.tc) cx.fillStyle = d.tc;
      TBX.set(d, { x: a.x, y: a.y, a: 0, x0: 0, y0: -tfs, w: cx.measureText(d.text || "").width, h: Math.round(tfs * 1.35), lh: Math.round(tfs * 1.35), font: tfo, col: d.tc || col, al: "left" }); if (d === EDD) return; cx.fillText(d.text || "", a.x, a.y); if (on) { var w0 = cx.measureText(d.text || "").width; cx.setLineDash([3, 2]); cx.lineWidth = 1; cx.strokeRect(a.x - 4, a.y - 16, w0 + 8, 22); cx.setLineDash([]); } return; }
    if (!b) { if (on) handle(a.x, a.y); return; }
    if (T === "extline") { var r1 = rayEnd(a.x, a.y, b.x, b.y), r0 = rayEnd(b.x, b.y, a.x, a.y); cx.beginPath(); cx.moveTo(r0[0], r0[1]); cx.lineTo(r1[0], r1[1]); cx.stroke(); }
    else if (T === "info" || T === "arrow") {
      cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke();
      if (T === "arrow") { var an = Math.atan2(b.y - a.y, b.x - a.x); cx.beginPath(); cx.moveTo(b.x, b.y); cx.lineTo(b.x - 12 * Math.cos(an - 0.45), b.y - 12 * Math.sin(an - 0.45)); cx.lineTo(b.x - 12 * Math.cos(an + 0.45), b.y - 12 * Math.sin(an + 0.45)); cx.closePath(); cx.fill(); }
      else { var dv = d.p2 - d.p1, bars = Math.round(Math.abs((t2l(d.t2) || 0) - (t2l(d.t1) || 0))), ang = Math.round(Math.atan2(a.y - b.y, b.x - a.x) * 180 / Math.PI);
        lbl((dv >= 0 ? "+" : "") + fmt(dv) + " (" + (dv / d.p1 * 100).toFixed(2) + "%)  " + bars + " bars  " + ang + "°", b.x + 8, b.y + (b.y < a.y ? -14 : 14), hexA(col, 0.92), "#fff"); }
    } else if (T === "circle") { var rad = Math.hypot(b.x - a.x, b.y - a.y); cx.fillStyle = fillA(col, 0.12); cx.beginPath(); cx.arc(a.x, a.y, rad, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
    else if (T === "ellipse") { cx.fillStyle = fillA(col, 0.12); cx.beginPath(); cx.ellipse((a.x + b.x) / 2, (a.y + b.y) / 2, Math.abs(b.x - a.x) / 2 || 1, Math.abs(b.y - a.y) / 2 || 1, 0, 0, Math.PI * 2); cx.fill(); cx.stroke(); }
    else if (T === "fibtz") {
      var l1 = t2l(d.t1), unit = (t2l(d.t2) || l1) - l1; if (Math.abs(unit) < 0.5) unit = unit < 0 ? -1 : 1;
      [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144].forEach(function (k) { var x = chart.timeScale().logicalToCoordinate(l1 + k * unit); if (x === null || x < -2 || x > pw + 2) return; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, ph); cx.stroke(); cx.font = "600 11px 'IBM Plex Mono',monospace"; cx.fillText(String(k), x + 3, 14); });
    } else if (T === "pricerange" || T === "daterange" || T === "zoom") {
      var X0 = Math.min(a.x, b.x), Y0 = Math.min(a.y, b.y), Wd = Math.abs(b.x - a.x), Ht = Math.abs(b.y - a.y);
      if (T === "zoom") { cx.setLineDash([4, 3]); cx.lineWidth = 1; cx.strokeStyle = P.text; cx.fillStyle = hexA("#2962ff", 0.08); cx.fillRect(X0, Y0, Wd, Ht); cx.strokeRect(X0, Y0, Wd, Ht); cx.setLineDash([]); return; }
      cx.fillStyle = fillA(col, 0.12); cx.fillRect(X0, Y0, Wd, Ht);
      cx.beginPath();
      if (T === "pricerange") { cx.moveTo(X0, a.y); cx.lineTo(X0 + Wd, a.y); cx.moveTo(X0, b.y); cx.lineTo(X0 + Wd, b.y); cx.moveTo(X0 + Wd / 2, a.y); cx.lineTo(X0 + Wd / 2, b.y); }
      else { cx.moveTo(a.x, Y0); cx.lineTo(a.x, Y0 + Ht); cx.moveTo(b.x, Y0); cx.lineTo(b.x, Y0 + Ht); cx.moveTo(a.x, Y0 + Ht / 2); cx.lineTo(b.x, Y0 + Ht / 2); }
      cx.stroke();
      if (T === "pricerange") { var dv2 = d.p2 - d.p1; lbl((dv2 >= 0 ? "+" : "") + fmt(dv2) + "  (" + (dv2 / d.p1 * 100).toFixed(2) + "%)", X0 + Wd / 2 - 40, b.y + (b.y < a.y ? -14 : 14), hexA(col, 0.92), "#fff"); }
      else { var nb2 = Math.round((t2l(d.t2) || 0) - (t2l(d.t1) || 0)), secs = Math.abs(d.t2 - d.t1), hrs = Math.floor(secs / 3600), dys = Math.floor(hrs / 24); lbl(nb2 + " bars, " + (dys ? dys + "d " + (hrs % 24) + "h" : hrs + "h " + Math.round(secs % 3600 / 60) + "m"), X0 + Wd / 2 - 50, Y0 + Ht + 14, hexA(col, 0.92), "#fff"); }
    }
    if (on) { handle(a.x, a.y); handle(b.x, b.y); }
  }
  function hitX(d, x, y) {
    if (NEWT[d.type]) return hitGen(d, x, y);
    var R = 7, T = d.type, pw = paneW();
    if (d.pts) {
      var S = d.pts.map(function (v) { return SP(v.t, v.p); }); if (S.some(function (v) { return !v; })) return null;
      for (var i = 0; i < S.length; i++) if (Math.hypot(x - S[i].x, y - S[i].y) < R) return T === "brush" ? "body" : "v" + i;
      for (var j = 1; j < S.length; j++) if (segDist(x, y, S[j - 1].x, S[j - 1].y, S[j].x, S[j].y) < R) return "body";
      if ((T === "triangle" || T === "xabcd") && S.length > 2 && segDist(x, y, S[0].x, S[0].y, S[2].x, S[2].y) < R) return "body";
      if (T === "channel" && S.length > 2) { var A = d.pts[0], B = d.pts[1], C = d.pts[2], k = B.t !== A.t ? (C.t - A.t) / (B.t - A.t) : 0, dp = C.p - (A.p + (B.p - A.p) * k), A2 = SP(A.t, A.p + dp), B2 = SP(B.t, B.p + dp); if (A2 && B2 && segDist(x, y, A2.x, A2.y, B2.x, B2.y) < R) return "body"; }
      if (T === "fibext" && S.length > 2 && x >= S[2].x - R && x <= S[2].x + Math.max(90, Math.abs(S[1].x - S[0].x))) { var a0 = d.pts[0], b0 = d.pts[1], c0 = d.pts[2]; if (fibOn(d).map(function (l) { return l[0]; }).some(function (f) { var yy = p2y(c0.p + (b0.p - a0.p) * (d.rev ? -f : f)); return yy !== null && Math.abs(y - yy) < R; })) return "body"; }
      if (T === "pitchfork" && S.length > 2) { var M = mid(S[1], S[2]), e0 = rayEnd(S[0].x, S[0].y, M.x, M.y); if (segDist(x, y, S[0].x, S[0].y, e0[0], e0[1]) < R) return "body"; }
      return null;
    }
    var a = SP(d.t1, d.p1); if (!a) return null; var b = d.t2 !== undefined ? SP(d.t2, d.p2) : null;
    if (T === "crossline") return Math.abs(x - a.x) < R || Math.abs(y - a.y) < R ? "body" : null;
    if (T === "text") { cx.font = "600 14px 'Source Sans 3',Arial,sans-serif"; var tw = cx.measureText(d.text || "").width; return x >= a.x - 4 && x <= a.x + tw + 4 && y >= a.y - 16 && y <= a.y + 6 ? "body" : null; }
    if (SINGLE[T]) return Math.abs(x - a.x) < 14 && y > a.y - 34 && y < a.y + 30 && (T !== "pricelabel" || x < a.x + 110) ? "body" : (T === "pricelabel" && x >= a.x && x <= a.x + 110 && y >= a.y - 32 && y <= a.y - 8 ? "body" : null);
    if (!b) return null;
    if (Math.hypot(x - a.x, y - a.y) < R) return "p1"; if (Math.hypot(x - b.x, y - b.y) < R) return "p2";
    if (T === "extline") { var r1 = rayEnd(a.x, a.y, b.x, b.y), r0 = rayEnd(b.x, b.y, a.x, a.y); return segDist(x, y, r0[0], r0[1], r1[0], r1[1]) < R ? "body" : null; }
    if (T === "info" || T === "arrow") return segDist(x, y, a.x, a.y, b.x, b.y) < R ? "body" : null;
    if (T === "circle") return Math.hypot(x - a.x, y - a.y) <= Math.hypot(b.x - a.x, b.y - a.y) + R ? "body" : null;
    if (T === "fibtz") { var l1 = t2l(d.t1), unit = (t2l(d.t2) || l1) - l1; if (Math.abs(unit) < 0.5) unit = unit < 0 ? -1 : 1; return [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144].some(function (k2) { var xx = chart.timeScale().logicalToCoordinate(l1 + k2 * unit); return xx !== null && Math.abs(x - xx) < R; }) ? "body" : null; }
    return x >= Math.min(a.x, b.x) - R && x <= Math.max(a.x, b.x) + R && y >= Math.min(a.y, b.y) - R && y <= Math.max(a.y, b.y) + R ? "body" : null;
  }
  /* ---------- TradingView-style extra drawing tools (paintN + generic hit test) ---------- */
  var FL = [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1], FC = ["#787b86", "#f23645", "#ff9800", "#4caf50", "#089981", "#00bcd4", "#787b86", "#2962ff", "#9c27b0", "#e91e63"];
  function ln(a, b) { cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x, b.y); cx.stroke(); }
  function rayP(a, b) { var e = rayEnd(a.x, a.y, b.x, b.y); return { x: e[0], y: e[1] }; }
  function txt(s, x, y, c, f, al) { cx.font = f || "600 11px 'IBM Plex Mono',monospace"; cx.fillStyle = c; cx.textAlign = al || "left"; cx.fillText(s, x, y); cx.textAlign = "left"; }
  function rrect(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function tbox(lines, x, y, bg, fg, bd) { var fz = TFSZ || 13, lh = Math.round(fz * 1.3); fg = TCOL || fg; cx.font = "500 " + fz + "px 'Source Sans 3',Arial,sans-serif"; var w = 0; lines.forEach(function (s) { w = Math.max(w, cx.measureText(s).width); }); var W = w + 16, H = lines.length * lh + 10; rrect(x, y, W, H, 5); cx.fillStyle = bg; cx.fill(); if (bd) { cx.strokeStyle = bd; cx.lineWidth = 1; cx.stroke(); } cx.fillStyle = fg; lines.forEach(function (s, i) { cx.fillText(s, x + 8, y + 5 + fz + i * lh); }); return { w: W, h: H }; }
  function TL(d) { return (d.text || "Text").split("\n"); }
  function lgx(l) { return chart.timeScale().logicalToCoordinate(l); }
  function barsIn(t1, t2) { var a = t2l(t1), b = t2l(t2); if (a === null || b === null) return null; var i0 = Math.max(0, Math.round(Math.min(a, b))), i1 = Math.min(raw.length - 1, Math.round(Math.max(a, b))); return i1 >= i0 ? [i0, i1] : null; }
  function pfork(O, B, C, inner) {
    var M = mid(B, C), e0 = rayP(O, M), dx = M.x - O.x, dy = M.y - O.y, e1 = rayP(B, { x: B.x + dx, y: B.y + dy }), e2 = rayP(C, { x: C.x + dx, y: C.y + dy });
    cx.fillStyle = hexA(cx.strokeStyle, 0.08); poly([B, e1, e2, C], true); cx.fill(); ln(O, e0); ln(B, e1); ln(C, e2); ln(B, C);
    if (inner) [0.25, 0.75].forEach(function (f) { var P0 = { x: B.x + (C.x - B.x) * f, y: B.y + (C.y - B.y) * f }; cx.setLineDash([4, 4]); ln(P0, rayP(P0, { x: P0.x + dx, y: P0.y + dy })); cx.setLineDash([]); });
  }
  /* fixed range / anchored volume profile drawing: rows, value area, width, volume mode and colours come from the drawing's settings */
  function vpN(v, d0, a, b) { v = +v; return isFinite(v) && v > 0 ? Math.max(a, Math.min(b, v)) : d0; }
  function vprof(i0, i1, xL, xR, col, d) { d = d || {};
    if (i1 <= i0) return; var lo = Infinity, hi = -Infinity, k; for (k = i0; k <= i1; k++) { lo = Math.min(lo, raw[k].low); hi = Math.max(hi, raw[k].high); }
    var N = Math.round(vpN(d.vr, 24, 4, 200)), VA = vpN(d.vva, 70, 30, 95), WP = vpN(d.vw, 35, 5, 100), VM = +d.vm || 0, CU = d.vuc || "#2962ff", CD = d.vdc || "#fbc02d", CP = d.vpc || "#f23645", CV = d.vac || "#2962ff";
    var bu = new Array(N).fill(0), bd = new Array(N).fill(0), st = (hi - lo) / N || 1;
    for (k = i0; k <= i1; k++) { var b = raw[k], v = b.vol || 1, a0 = Math.floor((b.low - lo) / st), a1 = Math.min(N - 1, Math.floor((b.high - lo) / st)), n = a1 - a0 + 1; for (var j = a0; j <= a1; j++) { if (b.close >= b.open) bu[j] += v / n; else bd[j] += v / n; } }
    var tot = bu.map(function (u, j) { return u + bd[j]; }), mx = Math.max.apply(null, tot) || 1, poc = tot.indexOf(mx), W = Math.max(40, (xR - xL) * WP / 100), dmx = 1; for (k = 0; k < N; k++) dmx = Math.max(dmx, Math.abs(bu[k] - bd[k]));
    var sum = tot.reduce(function (s, x) { return s + x; }, 0), va = { lo: poc, hi: poc }, acc = tot[poc];
    while (acc < sum * VA / 100 && (va.lo > 0 || va.hi < N - 1)) { var dn = va.lo > 0 ? tot[va.lo - 1] : -1, up = va.hi < N - 1 ? tot[va.hi + 1] : -1; if (up >= dn) { va.hi++; acc += up; } else { va.lo--; acc += dn; } }
    for (var r = 0; r < N; r++) { var y0 = p2y(lo + off + r * st), y1 = p2y(lo + off + (r + 1) * st); if (y0 === null || y1 === null) continue; var hgt = Math.max(1, Math.abs(y0 - y1) - 1), inV = r >= va.lo && r <= va.hi, wu = bu[r] / mx * W, wd = bd[r] / mx * W;
      var yT = Math.min(y0, y1), aU = inV ? 0.55 : 0.25, aD = inV ? 0.6 : 0.28;
      if (VM === 1) { cx.fillStyle = hexA(CU, aU); cx.fillRect(xL, yT, wu + wd, hgt); }
      else if (VM === 2) { var dv = bu[r] - bd[r]; cx.fillStyle = hexA(dv >= 0 ? CU : CD, aU); cx.fillRect(xL, yT, Math.abs(dv) / dmx * W, hgt); }
      else { cx.fillStyle = hexA(CU, aU); cx.fillRect(xL, yT, wu, hgt); cx.fillStyle = hexA(CD, aD); cx.fillRect(xL + wu, yT, wd, hgt); } }
    var yp = p2y(lo + off + (poc + 0.5) * st), xE = d.vxp ? paneW() : xR; if (yp !== null && d.vpoc !== false) { cx.strokeStyle = CP; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(xL, yp); cx.lineTo(xE, yp); cx.stroke(); }
    var yh = p2y(lo + off + (va.hi + 1) * st), yl = p2y(lo + off + va.lo * st);
    if (d.vval) { cx.strokeStyle = CV; cx.lineWidth = 1; cx.setLineDash([4, 3]); [yh, yl].forEach(function (y) { if (y === null) return; cx.beginPath(); cx.moveTo(xL, y); cx.lineTo(xE, y); cx.stroke(); }); cx.setLineDash([]); }
    if (d.vlb) { cx.font = "600 10px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "right"; if (yp !== null && d.vpoc !== false) { cx.fillStyle = CP; cx.fillText("POC " + fmt(lo + off + (poc + 0.5) * st), xE - 4, yp - 3); }
      if (d.vval) { cx.fillStyle = CV; if (yh !== null) cx.fillText("VAH " + fmt(lo + off + (va.hi + 1) * st), xE - 4, yh - 3); if (yl !== null) cx.fillText("VAL " + fmt(lo + off + va.lo * st), xE - 4, yl + 11); } cx.textAlign = "left"; }
    cx.strokeStyle = hexA(col, 0.5); cx.lineWidth = 1; cx.setLineDash([3, 3]); cx.beginPath(); cx.moveTo(xL, 0); cx.lineTo(xL, paneH()); if (xR > xL + 2) { cx.moveTo(xR, 0); cx.lineTo(xR, paneH()); } cx.stroke(); cx.setLineDash([]);
  }
  function ghostBar(x, o, c, h, l, bw, up) { var yo = p2y(o), yc = p2y(c), yh = p2y(h), yl = p2y(l); if ([yo, yc, yh, yl].some(function (v) { return v === null; })) return; var colr = hexA(up ? "#089981" : "#f23645", 0.45); cx.strokeStyle = colr; cx.fillStyle = colr; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, yh); cx.lineTo(x, yl); cx.stroke(); cx.fillRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1, Math.abs(yc - yo))); }
  function paintN(d, on) {
    var col = d.color || (dark() ? "#e7b94f" : "#2962ff"), pw = paneW(), ph = paneH(), T = d.type, S = null, a = null, b = null, C = null, i, f;
    cx.lineWidth = (d.w || 1.5) + (on ? 0.5 : 0); cx.strokeStyle = col; cx.fillStyle = col; cx.setLineDash(d.st === 1 ? [6, 4] : d.st === 2 ? [2, 3] : []);
    if (d.pts) { S = d.pts.map(function (v) { return SP(v.t, v.p); }); if (S.some(function (v) { return !v; })) return; a = S[0]; b = S[1]; C = S[2]; }
    else { a = SP(d.t1, d.p1); if (!a) return; }
    if (T === "cypher") { var dd = Object.assign({}, d, { type: "xabcd" }); delete dd.color; dd.color = col; return paintX(dd, on); }
    if (S && S.length < 2) return;
    if (T === "trendangle") { ln(a, b); var ang = Math.atan2(a.y - b.y, b.x - a.x); cx.setLineDash([3, 3]); cx.lineWidth = 1; ln(a, { x: a.x + Math.max(50, Math.abs(b.x - a.x) * 0.6), y: a.y }); cx.setLineDash([]); cx.beginPath(); cx.arc(a.x, a.y, 30, -ang, 0, ang < 0); cx.stroke(); txt((ang * 180 / Math.PI).toFixed(2) + "°", a.x + 36, a.y + (ang > 0 ? -6 : 14), col); }
    else if (T === "regression") {
      var R = barsIn(d.pts[0].t, d.pts[1].t); if (!R || R[1] - R[0] < 2) { ln(a, b); } else {
        var n = R[1] - R[0] + 1, sx = 0, sy = 0, sxy = 0, sxx = 0; for (i = 0; i < n; i++) { var yv = raw[R[0] + i].close + off; sx += i; sy += yv; sxy += i * yv; sxx += i * i; }
        var sl = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), ic = (sy - sl * sx) / n, sd = 0; for (i = 0; i < n; i++) { var e = raw[R[0] + i].close + off - (ic + sl * i); sd += e * e; } sd = Math.sqrt(sd / n);
        var xl = lgx(R[0]), xr = lgx(R[1]); if (xl === null || xr === null) return;
        var L = function (k) { return [{ x: xl, y: p2y(ic + k * sd) }, { x: xr, y: p2y(ic + sl * (n - 1) + k * sd) }]; }, U = L(2), Dn = L(-2), Md = L(0);
        if ([U, Dn, Md].some(function (z) { return z[0].y === null || z[1].y === null; })) return;
        cx.fillStyle = fillA(col, 0.1); poly([U[0], U[1], Dn[1], Dn[0]], true); cx.fill(); ln(U[0], U[1]); ln(Dn[0], Dn[1]); cx.setLineDash([5, 4]); ln(Md[0], Md[1]); cx.setLineDash([]); a = Md[0]; b = Md[1]; S = [a, b];
      }
    }
    else if (T === "flattop" || T === "disjoint") {
      ln(a, b); if (C) { var P1 = SP(d.pts[0].t, d.pts[2].p), P2 = T === "flattop" ? SP(d.pts[1].t, d.pts[2].p) : SP(d.pts[1].t, d.pts[2].p - (d.pts[1].p - d.pts[0].p)); if (P1 && P2) { cx.fillStyle = fillA(col, 0.12); poly([a, b, P2, P1], true); cx.fill(); ln(P1, P2); } }
    }
    else if (T === "schiff" || T === "mschiff" || T === "inside") {
      if (!C) { poly(S); cx.stroke(); } else { var O = T === "schiff" ? SP(d.pts[0].t, (d.pts[0].p + d.pts[1].p) / 2) : mid(a, b); if (!O) return; if (T === "inside") O = mid(a, C); cx.setLineDash([3, 3]); cx.lineWidth = 1; poly(S); cx.stroke(); cx.setLineDash([]); cx.lineWidth = (d.w || 1.5); pfork(O, b, C, T === "inside"); }
    }
    else if (T === "fibchannel") {
      ln(a, b); if (C) { var A0 = d.pts[0], B0 = d.pts[1], C0 = d.pts[2], k0 = B0.t !== A0.t ? (C0.t - A0.t) / (B0.t - A0.t) : 0, dp = C0.p - (A0.p + (B0.p - A0.p) * k0);
        cx.setLineDash(dashOf(d.st)); fibOn(d).forEach(function (l) { var f2 = d.rev ? -l[0] : l[0], p1 = SP(A0.t, A0.p + dp * f2), p2 = SP(B0.t, B0.p + dp * f2), c = d.one ? col : l[1]; if (!p1 || !p2) return; cx.strokeStyle = c; cx.lineWidth = d.w || 1; ln(p1, d.ext ? rayP(p1, p2) : p2); if (d.lvl !== false) txt(d.pct ? +(l[0] * 100).toFixed(2) + "%" : String(l[0]), p1.x - 4, p1.y - 4, c, null, "right"); }); cx.setLineDash([]); }
    }
    else if (T === "fibfan" || T === "pitchfan") {
      var FF = T === "fibfan" ? [0, 0.25, 0.382, 0.5, 0.618, 0.75, 1] : [0, 0.382, 0.5, 0.618, 1];
      if (T === "fibfan") { cx.lineWidth = 1; cx.setLineDash([2, 3]); cx.strokeRect(Math.min(a.x, b.x), Math.min(a.y, b.y), Math.abs(b.x - a.x), Math.abs(b.y - a.y)); cx.setLineDash([]);
        FF.forEach(function (f2, j) { var c = FC[j % FC.length]; cx.strokeStyle = c; var q1 = { x: b.x, y: a.y + (b.y - a.y) * f2 }, q2 = { x: a.x + (b.x - a.x) * f2, y: b.y }; ln(a, rayP(a, q1)); if (f2 > 0 && f2 < 1) ln(a, rayP(a, q2)); txt(String(f2), b.x + 4, q1.y - 3, c); }); }
      else if (C) { ln(b, C); FF.forEach(function (f2, j) { var c = FC[j % FC.length], q = { x: b.x + (C.x - b.x) * f2, y: b.y + (C.y - b.y) * f2 }; cx.strokeStyle = c; cx.lineWidth = 1; ln(a, rayP(a, q)); txt(String(f2), q.x + 4, q.y - 3, c); }); }
      else ln(a, b);
    }
    else if (T === "fibtbtime") {
      cx.setLineDash([4, 4]); cx.lineWidth = 1; poly(S); cx.stroke(); cx.setLineDash([]);
      if (C) { var la = t2l(d.pts[0].t), lb = t2l(d.pts[1].t), lc = t2l(d.pts[2].t); [0, 0.382, 0.5, 0.618, 1, 1.382, 1.618, 2, 2.618, 3].forEach(function (f2, j) { var x = lgx(lc + (lb - la) * f2); if (x === null) return; var c = FC[j % FC.length]; cx.strokeStyle = c; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, ph); cx.stroke(); txt(String(f2), x + 3, ph - 6, c); }); }
    }
    else if (T === "fibcircles" || T === "fibarcs" || T === "fibspiral") {
      var r0 = Math.hypot(b.x - a.x, b.y - a.y); cx.setLineDash([3, 3]); cx.lineWidth = 1; ln(a, b); cx.setLineDash([]);
      if (T === "fibspiral") { var g = Math.log(1.618034) / (Math.PI / 2), th0 = Math.atan2(b.y - a.y, b.x - a.x); cx.beginPath(); for (var th = -6 * Math.PI; th <= 2 * Math.PI; th += 0.05) { var rr = r0 * Math.exp(g * th), px = a.x + rr * Math.cos(th0 + th), py = a.y + rr * Math.sin(th0 + th); if (th === -6 * Math.PI) cx.moveTo(px, py); else cx.lineTo(px, py); } cx.stroke(); }
      else { var cen = T === "fibcircles" ? mid(a, b) : b, rb = T === "fibcircles" ? r0 / 2 : r0, dir = Math.atan2(a.y - b.y, a.x - b.x);
        [0.236, 0.382, 0.5, 0.618, 0.786, 1, 1.618, 2.618].forEach(function (f2, j) { var c = FC[(j + 1) % FC.length]; cx.strokeStyle = c; cx.beginPath(); if (T === "fibcircles") cx.arc(cen.x, cen.y, rb * f2, 0, Math.PI * 2); else cx.arc(cen.x, cen.y, rb * f2, dir - Math.PI / 2, dir + Math.PI / 2); cx.stroke(); txt(String(f2), cen.x + 3, cen.y - rb * f2 - 3, c); }); }
    }
    else if (T === "fibwedge") {
      ln(a, b); if (C) { ln(a, C); var R1 = Math.hypot(b.x - a.x, b.y - a.y), t1 = Math.atan2(b.y - a.y, b.x - a.x), t2 = Math.atan2(C.y - a.y, C.x - a.x);
        FL.slice(1).forEach(function (f2, j) { var c = FC[(j + 1) % FC.length]; cx.strokeStyle = c; cx.lineWidth = 1; cx.beginPath(); cx.arc(a.x, a.y, R1 * f2, t1, t2, ((t2 - t1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI < 0); cx.stroke(); txt(String(f2), a.x + R1 * f2 * Math.cos(t1) + 3, a.y + R1 * f2 * Math.sin(t1), c); }); }
    }
    else if (T === "gannbox" || T === "gannsq" || T === "gannsqfixed") {
      if (T === "gannsqfixed") { var sd2 = Math.max(Math.abs(b.x - a.x), 10); b = { x: a.x + (b.x >= a.x ? sd2 : -sd2), y: a.y + (b.y >= a.y ? sd2 : -sd2) }; }
      var X0 = Math.min(a.x, b.x), Y0 = Math.min(a.y, b.y), W = Math.abs(b.x - a.x), H = Math.abs(b.y - a.y), GL = T === "gannbox" ? [0, 0.25, 0.382, 0.5, 0.618, 0.75, 1] : [0, 0.25, 0.5, 0.75, 1];
      cx.fillStyle = fillA(col, 0.06); cx.fillRect(X0, Y0, W, H); cx.lineWidth = 1;
      GL.forEach(function (f2, j) { var c = FC[j % FC.length]; cx.strokeStyle = c; cx.beginPath(); cx.moveTo(X0 + W * f2, Y0); cx.lineTo(X0 + W * f2, Y0 + H); cx.moveTo(X0, Y0 + H * f2); cx.lineTo(X0 + W, Y0 + H * f2); cx.stroke(); if (T === "gannbox") { txt(String(f2), X0 + W * f2, Y0 - 4, c, null, "center"); txt(String(f2), X0 - 4, Y0 + H * f2 + 4, c, null, "right"); } });
      if (T !== "gannbox") { cx.strokeStyle = col; ln({ x: X0, y: Y0 }, { x: X0 + W, y: Y0 + H }); ln({ x: X0, y: Y0 + H }, { x: X0 + W, y: Y0 }); [0.25, 0.5, 0.75].forEach(function (f2) { cx.globalAlpha = 0.6; ln({ x: X0, y: Y0 + H }, { x: X0 + W, y: Y0 + H * f2 }); ln({ x: X0, y: Y0 + H }, { x: X0 + W * f2, y: Y0 }); cx.globalAlpha = 1; }); }
      S = [a, b];
    }
    else if (T === "gannfan") {
      [[8, "1/8"], [4, "1/4"], [3, "1/3"], [2, "1/2"], [1, "1/1"], [0.5, "2/1"], [1 / 3, "3/1"], [0.25, "4/1"], [0.125, "8/1"]].forEach(function (g2, j) { var r = g2[0], q = r >= 1 ? { x: a.x + (b.x - a.x) / r, y: b.y } : { x: b.x, y: a.y + (b.y - a.y) * r }, c = FC[j % FC.length]; cx.strokeStyle = c; cx.lineWidth = r === 1 ? 1.6 : 1; var e = rayP(a, q); ln(a, e); txt(g2[1], q.x + 3, q.y - 3, c); });
    }
    else if (T === "cyclic" || T === "timecycles") {
      var l1 = t2l(d.pts[0].t), u = t2l(d.pts[1].t) - l1; if (Math.abs(u) < 0.5) u = u < 0 ? -1 : 1;
      for (var kk = 0; kk < 200; kk++) { var x1 = lgx(l1 + kk * u), x2 = lgx(l1 + (kk + 1) * u); if (x1 === null) break; if ((u > 0 && x1 > pw + 2) || (u < 0 && x1 < -2)) break;
        if (T === "cyclic") { cx.beginPath(); cx.moveTo(x1, 0); cx.lineTo(x1, ph); cx.stroke(); }
        else if (x2 !== null) { var rx = Math.abs(x2 - x1) / 2; cx.beginPath(); cx.ellipse((x1 + x2) / 2, a.y, rx, rx, 0, Math.PI, 2 * Math.PI); cx.stroke(); } }
    }
    else if (T === "sine") {
      var hp = b.x - a.x || 1, amp = (b.y - a.y) / 2, my = (a.y + b.y) / 2; cx.beginPath(); for (var sx2 = 0; sx2 <= pw; sx2 += 2) { var sy2 = my - amp * Math.cos(Math.PI * (sx2 - a.x) / hp); if (sx2) cx.lineTo(sx2, sy2); else cx.moveTo(sx2, sy2); } cx.stroke();
    }
    else if (T === "forecast") {
      cx.setLineDash([5, 4]); ln(a, b); cx.setLineDash([]); cx.beginPath(); cx.arc(b.x, b.y, 4, 0, Math.PI * 2); cx.fill(); cx.beginPath(); cx.arc(a.x, a.y, 4, 0, Math.PI * 2); cx.fill();
      var dv = d.pts[1].p - d.pts[0].p, up2 = dv >= 0; lbl("Forecast " + (up2 ? "+" : "") + fmt(dv) + " (" + (dv / d.pts[0].p * 100).toFixed(2) + "%)", b.x + 8, b.y + (up2 ? -14 : 14), up2 ? "#089981" : "#f23645", "#fff");
    }
    else if (T === "barspattern" || T === "ghostfeed") {
      var bs = chart.timeScale().options().barSpacing || 6, bw = Math.max(1, bs * 0.7);
      if (T === "barspattern") { var R2 = barsIn(d.pts[0].t, d.pts[1].t); cx.setLineDash([3, 3]); cx.lineWidth = 1; ln(a, b); cx.setLineDash([]); if (R2) { var lB = t2l(d.pts[1].t), sh = d.pts[1].p - (raw[R2[0]].open + off); for (i = R2[0]; i <= R2[1]; i++) { var br = raw[i], x = lgx(Math.round(lB) + 1 + i - R2[0]); if (x === null || x > pw + bw) continue; ghostBar(x, br.open + off + sh, br.close + off + sh, br.high + off + sh, br.low + off + sh, bw, br.close >= br.open); } } }
      else { var prev = null; for (var s = 1; s < d.pts.length; s++) { var q0 = d.pts[s - 1], q1 = d.pts[s], la2 = Math.round(t2l(q0.t)), lb2 = Math.round(t2l(q1.t)); if (lb2 <= la2) continue; for (var li = la2 + 1; li <= lb2; li++) { var fr = (li - la2) / (lb2 - la2), cl = q0.p + (q1.p - q0.p) * fr, op = prev === null ? q0.p : prev, wk = Math.abs(cl - op) * 0.3 + Math.abs(q1.p - q0.p) * 0.02, xx = lgx(li); if (xx !== null) ghostBar(xx, op, cl, Math.max(op, cl) + wk, Math.min(op, cl) - wk, bw, cl >= op); prev = cl; } }
        cx.setLineDash([2, 3]); cx.lineWidth = 1; cx.strokeStyle = hexA(col, 0.6); poly(S); cx.stroke(); cx.setLineDash([]); }
    }
    else if (T === "projection") {
      poly(S); cx.stroke(); if (C) { var pr = d.pts, E = SP(pr[2].t + (pr[1].t - pr[0].t), pr[2].p + (pr[1].p - pr[0].p)); if (E) { cx.fillStyle = fillA(col, 0.1); cx.fillRect(Math.min(C.x, E.x), Math.min(C.y, E.y), Math.abs(E.x - C.x), Math.abs(E.y - C.y)); cx.setLineDash([4, 4]); cx.strokeRect(Math.min(C.x, E.x), Math.min(C.y, E.y), Math.abs(E.x - C.x), Math.abs(E.y - C.y)); cx.setLineDash([]);
        lbl("Projection " + fmt(pr[2].p + pr[1].p - pr[0].p) + "  BC/AB " + ratio(pr[0].p, pr[1].p, pr[2].p), Math.min(C.x, E.x), E.y + (E.y < C.y ? -12 : 12), hexA(col, 0.92), "#fff"); } }
    }
    else if (T === "avwap") {
      var st0 = t2l(d.t1); if (st0 === null) return; var i0 = Math.max(0, Math.round(st0)), pv = 0, vv = 0; cx.strokeStyle = d.color || "#ff9800"; cx.lineWidth = d.w || 2; cx.beginPath(); var mv = false;
      for (i = i0; i < raw.length; i++) { var rb = raw[i], v2 = rb.vol || 1, tp = (rb.high + rb.low + rb.close) / 3 + off; pv += tp * v2; vv += v2; var xx2 = lgx(i), yy2 = p2y(pv / vv); if (xx2 === null || yy2 === null) continue; if (mv) cx.lineTo(xx2, yy2); else { cx.moveTo(xx2, yy2); mv = true; } } cx.stroke();
      var xa = lgx(i0), ya = p2y(raw[i0] ? raw[i0].low + off : d.p1); if (xa !== null && ya !== null) { cx.beginPath(); cx.arc(xa, ya + 8, 4, 0, Math.PI * 2); cx.fill(); txt("VWAP", xa + 6, ya + 20, cx.strokeStyle); a = { x: xa, y: ya + 8 }; }
    }
    else if (T === "fixedvp" || T === "anchoredvp") {
      var R3 = T === "fixedvp" ? barsIn(d.pts[0].t, d.pts[1].t) : (function () { var z = t2l(d.t1); return z === null ? null : [Math.max(0, Math.round(z)), raw.length - 1]; })(); if (!R3) return;
      var xL = lgx(R3[0]), xR = lgx(R3[1]); if (xL === null || xR === null) return; vprof(R3[0], R3[1], xL, xR, col, d); if (!S) a = { x: xL, y: a.y };
    }
    else if (T === "highlighter") { cx.lineJoin = "round"; cx.lineCap = "round"; cx.lineWidth = 14; cx.strokeStyle = hexA(d.color || "#fbc02d", 0.35); smooth(S); cx.stroke(); cx.lineJoin = "miter"; cx.lineCap = "butt"; return; }
    else if (T === "arrowmarker") {
      var an = Math.atan2(b.y - a.y, b.x - a.x), L2 = Math.hypot(b.x - a.x, b.y - a.y), hw = 5, hh = Math.min(22, L2 * 0.4), hwid = 12, cs2 = Math.cos(an), sn = Math.sin(an), pt = function (u2, v3) { return { x: a.x + u2 * cs2 - v3 * sn, y: a.y + u2 * sn + v3 * cs2 }; };
      cx.fillStyle = fillA(col, 0.9); poly([pt(0, -hw), pt(L2 - hh, -hw), pt(L2 - hh, -hwid), pt(L2, 0), pt(L2 - hh, hwid), pt(L2 - hh, hw), pt(0, hw)], true); cx.fill();
    }
    else if (T === "rotrect") {
      if (!C) { ln(a, b); } else { var vx = b.x - a.x, vy = b.y - a.y, vl = Math.hypot(vx, vy) || 1, nx = -vy / vl, ny = vx / vl, dist = (C.x - b.x) * nx + (C.y - b.y) * ny, B2 = { x: b.x + nx * dist, y: b.y + ny * dist }, A2 = { x: a.x + nx * dist, y: a.y + ny * dist };
        cx.fillStyle = fillA(col, 0.14); poly([a, b, B2, A2], true); cx.fill(); cx.stroke(); }
    }
    else if (T === "path" || T === "polyline") {
      if (T === "polyline") { cx.fillStyle = fillA(col, 0.14); poly(S, S.length > 2); if (S.length > 2) cx.fill(); cx.stroke(); }
      else { poly(S); cx.stroke(); var z1 = S[S.length - 2], z2 = S[S.length - 1], an2 = Math.atan2(z2.y - z1.y, z2.x - z1.x); cx.beginPath(); cx.moveTo(z2.x, z2.y); cx.lineTo(z2.x - 11 * Math.cos(an2 - 0.45), z2.y - 11 * Math.sin(an2 - 0.45)); cx.moveTo(z2.x, z2.y); cx.lineTo(z2.x - 11 * Math.cos(an2 + 0.45), z2.y - 11 * Math.sin(an2 + 0.45)); cx.stroke(); }
    }
    else if (T === "arc") {
      if (!C) { ln(a, b); } else { var ax = a.x, ay = a.y, bx = b.x, by = b.y, cx2 = C.x, cy2 = C.y, D = 2 * (ax * (by - cy2) + bx * (cy2 - ay) + cx2 * (ay - by));
        if (Math.abs(D) < 1e-6) { ln(a, b); } else { var ux = ((ax * ax + ay * ay) * (by - cy2) + (bx * bx + by * by) * (cy2 - ay) + (cx2 * cx2 + cy2 * cy2) * (ay - by)) / D, uy = ((ax * ax + ay * ay) * (cx2 - bx) + (bx * bx + by * by) * (ax - cx2) + (cx2 * cx2 + cy2 * cy2) * (bx - ax)) / D, rad = Math.hypot(ax - ux, ay - uy), sa = Math.atan2(ay - uy, ax - ux), ea = Math.atan2(by - uy, bx - ux), ca = Math.atan2(cy2 - uy, cx2 - ux);
          var norm = function (z) { while (z < 0) z += 2 * Math.PI; return z % (2 * Math.PI); }, ccw = !(norm(ca - sa) < norm(ea - sa)); cx.fillStyle = fillA(col, 0.12); cx.beginPath(); cx.arc(ux, uy, rad, sa, ea, ccw); cx.closePath(); cx.fill(); cx.beginPath(); cx.arc(ux, uy, rad, sa, ea, ccw); cx.stroke(); } }
    }
    else if (T === "curve") { cx.beginPath(); cx.moveTo(a.x, a.y); if (C) cx.quadraticCurveTo(C.x, C.y, b.x, b.y); else cx.lineTo(b.x, b.y); cx.stroke(); if (on && C) { cx.setLineDash([2, 3]); cx.lineWidth = 1; poly([a, C, b]); cx.stroke(); cx.setLineDash([]); } }
    else if (T === "dcurve") { cx.beginPath(); cx.moveTo(a.x, a.y); if (S.length > 3) cx.bezierCurveTo(C.x, C.y, S[3].x, S[3].y, b.x, b.y); else if (C) cx.quadraticCurveTo(C.x, C.y, b.x, b.y); else cx.lineTo(b.x, b.y); cx.stroke(); }
    else if (T === "pricenote") { ln(a, b); cx.beginPath(); cx.arc(a.x, a.y, 3.5, 0, Math.PI * 2); cx.fill(); cx.font = "600 12px 'IBM Plex Mono',monospace"; var tx = fmt(d.pts[0].p), tw = cx.measureText(tx).width + 14; rrect(b.x, b.y - 11, tw, 22, 4); cx.fillStyle = col; cx.fill(); cx.fillStyle = "#fff"; cx.fillText(tx, b.x + 7, b.y + 4); }
    else if (T === "callout") { cx.lineWidth = 1.5; var bxx = tbox(TL(d), b.x, b.y - 12, hexA(col, 0.95), "#fff"); cx.strokeStyle = col; cx.beginPath(); cx.moveTo(a.x, a.y); cx.lineTo(b.x + Math.min(20, bxx.w / 2), b.y + bxx.h - 12); cx.lineTo(b.x + Math.min(36, bxx.w - 4), b.y + bxx.h - 12); cx.closePath(); cx.fillStyle = fillA(col, 0.95); cx.fill(); }
    else if (T === "anchoredtext") { tbox(TL(d), a.x, a.y - 14, dark() ? "rgba(30,34,45,.92)" : "rgba(255,255,255,.95)", col, col); }
    else if (T === "comment") { var cb = tbox(TL(d), a.x - 14, a.y - 46 - (TL(d).length - 1) * 17, hexA(col, 0.95), "#fff"); cx.fillStyle = fillA(col, 0.95); cx.beginPath(); cx.moveTo(a.x - 4, a.y - 46 - (TL(d).length - 1) * 17 + cb.h - 1); cx.lineTo(a.x, a.y); cx.lineTo(a.x + 8, a.y - 46 - (TL(d).length - 1) * 17 + cb.h - 1); cx.fill(); }
    else if (T === "note") { rrect(a.x - 9, a.y - 9, 18, 18, 3); cx.fillStyle = col; cx.fill(); cx.strokeStyle = "#fff"; cx.lineWidth = 1.5; cx.beginPath(); cx.moveTo(a.x - 4, a.y - 3); cx.lineTo(a.x + 4, a.y - 3); cx.moveTo(a.x - 4, a.y + 1); cx.lineTo(a.x + 4, a.y + 1); cx.moveTo(a.x - 4, a.y + 5); cx.lineTo(a.x + 1, a.y + 5); cx.stroke(); if (d.text || on) tbox(TL(d), a.x + 14, a.y - 12, dark() ? "rgba(30,34,45,.95)" : "rgba(255,255,255,.97)", P.ink, P.border); }
    else if (T === "pin") { cx.fillStyle = col; cx.beginPath(); cx.moveTo(a.x, a.y); cx.bezierCurveTo(a.x - 12, a.y - 14, a.x - 10, a.y - 30, a.x, a.y - 30); cx.bezierCurveTo(a.x + 10, a.y - 30, a.x + 12, a.y - 14, a.x, a.y); cx.fill(); cx.fillStyle = "#fff"; cx.beginPath(); cx.arc(a.x, a.y - 20, 4, 0, Math.PI * 2); cx.fill(); if (d.text) tbox(TL(d), a.x + 12, a.y - 44, dark() ? "rgba(30,34,45,.95)" : "rgba(255,255,255,.97)", P.ink, col); }
    else if (T === "signpost") { cx.lineWidth = 2; ln(a, { x: a.x, y: a.y - 44 }); var sb = tbox(TL(d), a.x - 4, a.y - 70 - (TL(d).length - 1) * 17, col, "#fff"); cx.beginPath(); cx.arc(a.x, a.y, 3, 0, Math.PI * 2); cx.fillStyle = col; cx.fill(); }
    else if (T === "table") {
      var rows = (d.text || "Text|Text;Text|Text").split(/;|\n/).map(function (r) { return r.split("|"); }), nc = Math.max.apply(null, rows.map(function (r) { return r.length; })), cw = [];
      cx.font = "500 13px 'Source Sans 3',Arial,sans-serif"; for (var c3 = 0; c3 < nc; c3++) cw[c3] = Math.max.apply(null, rows.map(function (r) { return cx.measureText((r[c3] || "").trim()).width; })) + 16;
      var tw2 = cw.reduce(function (s3, x) { return s3 + x; }, 0), th2 = rows.length * 24; cx.fillStyle = dark() ? "rgba(30,34,45,.95)" : "rgba(255,255,255,.97)"; cx.fillRect(a.x, a.y, tw2, th2); cx.strokeStyle = col; cx.lineWidth = 1; cx.strokeRect(a.x, a.y, tw2, th2);
      rows.forEach(function (r, ri) { var xo = a.x; if (ri) { cx.beginPath(); cx.moveTo(a.x, a.y + ri * 24); cx.lineTo(a.x + tw2, a.y + ri * 24); cx.stroke(); } for (var c4 = 0; c4 < nc; c4++) { if (c4) { cx.beginPath(); cx.moveTo(xo, a.y); cx.lineTo(xo, a.y + th2); cx.stroke(); } cx.fillStyle = ri ? P.ink : col; cx.font = (ri ? "500" : "700") + " 13px 'Source Sans 3',Arial,sans-serif"; cx.fillText((r[c4] || "").trim(), xo + 8, a.y + ri * 24 + 17); xo += cw[c4]; } });
    }
    else if (T === "emoji" && d.st) { var ez = emoSz(d), eh = ez * 0.68, ew = emoW(d), q = QS.filter(function (x) { return x[0] === d.st; })[0] || QS[1];
      if (d.st === "logo") { var im = qsLogo(); cx.save(); cx.beginPath(); cx.arc(a.x, a.y, eh, 0, Math.PI * 2); cx.closePath(); cx.fillStyle = "#7a1426"; cx.fill(); if (im.complete && im.naturalWidth) { cx.clip(); cx.drawImage(im, a.x - eh, a.y - eh, eh * 2, eh * 2); } cx.restore(); cx.lineWidth = Math.max(1.5, eh * 0.08); cx.strokeStyle = "#f3d27a"; cx.beginPath(); cx.arc(a.x, a.y, eh, 0, Math.PI * 2); cx.stroke(); }
      else { var bh = eh * 1.3, rr = bh * 0.25, bx = a.x - ew, by = a.y - bh / 2; cx.fillStyle = q[2]; cx.beginPath(); if (cx.roundRect) cx.roundRect(bx, by, ew * 2, bh, rr); else cx.rect(bx, by, ew * 2, bh); cx.fill();
        cx.fillStyle = q[3]; cx.font = "700 " + Math.round(bh * 0.58) + "px system-ui,'Segoe UI',Arial,sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText(d.st === "QFT" ? "Qazi Forex Tips" : d.st, a.x, a.y + 1); cx.textAlign = "left"; cx.textBaseline = "alphabetic"; }
      if (on) { cx.lineWidth = 1; cx.setLineDash([3, 2]); cx.strokeStyle = P.sel; cx.strokeRect(a.x - ew, a.y - eh, ew * 2, eh * 2); cx.setLineDash([]); cx.fillStyle = dark() ? "#131722" : "#fff"; cx.fillRect(a.x + ew - 4, a.y + eh - 4, 8, 8); cx.strokeRect(a.x + ew - 4, a.y + eh - 4, 8, 8); } return; }
    else if (T === "emoji") { var ez = emoSz(d), eh = ez * 0.68; cx.font = ez + "px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; cx.textAlign = "center"; cx.fillStyle = "#000"; cx.fillText(d.ch || "⭐", a.x, a.y + ez * 0.36); cx.textAlign = "left";
      if (on) { cx.lineWidth = 1; cx.setLineDash([3, 2]); cx.strokeStyle = P.sel; cx.strokeRect(a.x - eh, a.y - eh, eh * 2, eh * 2); cx.setLineDash([]); cx.fillStyle = dark() ? "#131722" : "#fff"; cx.fillRect(a.x + eh - 4, a.y + eh - 4, 8, 8); cx.strokeRect(a.x + eh - 4, a.y + eh - 4, 8, 8); } return; }
    if (on) { if (S) S.forEach(function (v) { handle(v.x, v.y); }); else handle(a.x, a.y); }
  }
  /* generic hit test: replay the drawing on a hidden canvas and ask the canvas if (x,y) is on a stroke, a fill, a label or a box */
  var HC = document.createElement("canvas").getContext("2d"), HX = 0, HY = 0, HHIT = false, CP = CanvasRenderingContext2D.prototype;
  Object.getOwnPropertyDescriptor(CP, "lineWidth").set.call(HC, 12); Object.defineProperty(HC, "lineWidth", { get: function () { return 12; }, set: function () {} });
  HC.setLineDash = function () {}; HC.stroke = function () { if (CP.isPointInStroke.call(this, HX, HY)) HHIT = true; }; HC.fill = function () { if (CP.isPointInPath.call(this, HX, HY)) HHIT = true; };
  HC.fillRect = HC.strokeRect = function (x, y, w, h) { if (HX >= Math.min(x, x + w) - 4 && HX <= Math.max(x, x + w) + 4 && HY >= Math.min(y, y + h) - 4 && HY <= Math.max(y, y + h) + 4) HHIT = true; };
  HC.fillText = function (s, x, y) { var w = CP.measureText.call(this, s).width, x0 = this.textAlign === "center" ? x - w / 2 : this.textAlign === "right" ? x - w : x; if (HX >= x0 - 3 && HX <= x0 + w + 3 && HY >= y - 14 && HY <= y + 5) HHIT = true; };
  function emoSz(d) { return Math.max(12, Math.min(200, +d.sz || 28)); }
  function emoW(d) { var eh = emoSz(d) * 0.68; if (!d.st || d.st === "logo") return eh; var t = d.st === "QFT" ? "Qazi Forex Tips" : d.st; var bh = eh * 1.3; MCX = MCX || document.createElement("canvas").getContext("2d"); MCX.font = "700 " + Math.round(bh * 0.58) + "px system-ui,'Segoe UI',Arial,sans-serif"; return MCX.measureText(t).width / 2 + bh * 0.4; } /* half width of a label sticker (measured text + padding) */
  var MCX = null;
  function hitGen(d, x, y) {
    if (d.type === "emoji") { var ea = SP(d.t1, d.p1); if (!ea) return null; var eh = emoSz(d) * 0.68, ew = emoW(d); /* corner square = resize, inside = move */
      if (Math.abs(x - (ea.x + ew)) < 7 && Math.abs(y - (ea.y + eh)) < 7) return "esz"; return Math.abs(x - ea.x) <= ew && Math.abs(y - ea.y) <= eh ? "body" : null; }
    if (d.pts && d.type !== "highlighter") { for (var i = 0; i < d.pts.length; i++) { var v = SP(d.pts[i].t, d.pts[i].p); if (v && Math.hypot(x - v.x, y - v.y) < 7) return "v" + i; } }
    HX = x; HY = y; HHIT = false; var keep = cx; cx = HC; try { HC.beginPath(); paintN(d, false); } catch (e) {} finally { cx = keep; }
    return HHIT ? "body" : null;
  }
  /* toolbar groups and flyout menus */
  var fly = $(".qlc-fly"), flyFor = null, tbar = $(".qlc-tools");
  function grpTool(g) { var G = GROUPS.filter(function (x) { return x[0] === g; })[0], L = G[1].filter(function (x) { return x[0] !== "#"; }); var cur = g === "cursor" ? cmode : GSEL[g]; return L.some(function (x) { return x[0] === cur; }) ? cur : L[0][0]; }
  var FAV = []; try { FAV = JSON.parse(store("qlc-fav") || "[]") || []; } catch (e) { FAV = []; }
  var FAVSHOW = store("qlc-favshow") !== "0"; /* star at the bottom of the toolbar shows/hides the favourites bar, like TradingView */
  function favRender() {
    var fb = $(".qlc-favb"); if (!fb) return; FAV = FAV.filter(function (k) { return TNAME[k]; }); fb.hidden = !FAV.length || !FAVSHOW || !!sym.tv; var ft = root.querySelector(".qlc-favtog"); if (ft) { ft.classList.toggle("on", FAVSHOW && FAV.length > 0); ft.setAttribute("aria-pressed", FAVSHOW && FAV.length > 0); }
    fb.innerHTML = '<span class="qlc-grip" title="Drag">⋮⋮</span>' + FAV.map(function (k) { return '<button type="button" data-favt="' + k + '" title="' + TNAME[k] + '"' + (tool === k || (TGRP[k] === "cursor" && tool === "cursor" && cmode === k) ? ' class="on"' : "") + ">" + svg(k) + "</button>"; }).join("");
  }
  function favToggle(k) { var i = FAV.indexOf(k); if (i >= 0) FAV.splice(i, 1); else { FAV.push(k); FAVSHOW = true; store("qlc-favshow", "1"); } store("qlc-fav", JSON.stringify(FAV)); favRender(); }
  function paintTools() {
    GROUPS.forEach(function (g) {
      var b = root.querySelector('[data-gb="' + g[0] + '"]'); if (!b) return; var tl = grpTool(g[0]);
      b.innerHTML = svg(g[0] === "icons" ? "heart" : tl); b.title = TNAME[tl] + (TSC[tl] ? " (" + TSC[tl] + ")" : ""); b.setAttribute("aria-label", TNAME[tl]);
      b.classList.toggle("on", g[0] === "cursor" ? tool === "cursor" : TGRP[tool] === g[0]);
    });
    root.querySelectorAll("[data-tool1]").forEach(function (b) { b.classList.toggle("on", tool === b.getAttribute("data-tool1")); });
    toggles(); favRender();
  }
  function flyClose() { if (!fly.hidden) fly.hidden = true; flyFor = null; }
  function flyOpen(g, btn) {
    if (flyFor === g) return flyClose(); flyFor = g; var html = "";
    if (g === "magnet") html = '<button type="button" data-fm="1"' + (magnet === 1 ? ' class="on"' : "") + ">" + svg("magnet") + "<span>Weak magnet</span></button>" + '<button type="button" data-fm="2"' + (magnet === 2 ? ' class="on"' : "") + ">" + svg("magnet2") + "<span>Strong magnet</span></button>";
    else if (g === "hide") html = '<button type="button" data-fx="hd">' + svg("eye") + "<span>" + (hideAll ? "Show" : "Hide") + " drawings</span></button>" + '<button type="button" data-fx="hi">' + svg("eye") + "<span>Hide / show indicators</span></button>" + '<button type="button" data-fx="ha">' + svg("eye") + "<span>Hide / show all</span></button>";
    else if (g === "rm") html = '<button type="button" data-fx="rd">' + svg("del") + "<span>Remove all drawings (" + drawings.length + ")</span></button>" + '<button type="button" data-fx="ri">' + svg("del") + "<span>Remove all indicators (" + nInd() + ")</span></button>" + '<button type="button" data-fx="ra">' + svg("del") + "<span>Remove drawings and indicators</span></button>";
    else if (g === "icons") html = '<p>Qazi Forex Tips</p><div class="qlc-icg qlc-stg">' + QS.map(function (q, i) { return '<button type="button" data-ft="qs' + i + '" title="' + q[1] + '">' + qsHTML(i) + "</button>"; }).join("") + "</div>" +
      '<p>Emojis</p><div class="qlc-icg">' + ICH.map(function (c, i) { return '<button type="button" data-ft="ic' + i + '" title="' + c + '">' + c + "</button>"; }).join("") + "</div>";
    else { var G = GROUPS.filter(function (x) { return x[0] === g; })[0], cur = grpTool(g);
      html = G[1].map(function (x) { if (x[0] === "#") return "<p>" + x[1] + "</p>"; var fv = FAV.indexOf(x[0]) >= 0; return '<button type="button" data-ft="' + x[0] + '"' + (x[0] === cur ? ' class="on"' : "") + ">" + svg(x[0]) + "<span>" + x[1] + "</span>" + (x[2] ? "<kbd>" + x[2] + "</kbd>" : "") + '<i class="qlc-star' + (fv ? " on" : "") + '" data-fav="' + x[0] + '" title="' + (fv ? "Remove from favorites" : "Add to favorites") + '">' + svg("star") + "</i></button>"; }).join(""); }
    fly.innerHTML = html; fly.hidden = false;
    var body = $(".qlc-body"), r = btn.getBoundingClientRect(), br = body.getBoundingClientRect(), vert = tbar.offsetHeight > tbar.offsetWidth;
    var L0 = vert ? r.right - br.left + 6 : r.left - br.left, T0 = vert ? r.top - br.top : r.bottom - br.top + 4;
    fly.style.left = Math.max(4, Math.min(L0, br.width - fly.offsetWidth - 4)) + "px"; fly.style.top = Math.max(4, Math.min(T0, br.height - fly.offsetHeight - 4)) + "px";
  }
  /* floating bars: drag anywhere inside their area; position kept as a fraction so they stay visible after full screen / resize */
  function floatBar(el, area, key, grip, fx, fy) {
    var dg = null, pos = null; try { pos = JSON.parse(store(key) || "null"); } catch (e) { pos = null; } if (!pos || typeof pos.x !== "number") pos = { x: fx, y: fy };
    function place() { if (el.hidden) return; var aw = area.clientWidth - el.offsetWidth, ah = area.clientHeight - el.offsetHeight; el.style.transform = "none"; el.style.left = Math.max(0, Math.round(Math.max(0, aw) * Math.min(1, Math.max(0, pos.x)))) + "px"; el.style.top = Math.max(0, Math.round(Math.max(0, ah) * Math.min(1, Math.max(0, pos.y)))) + "px"; }
    /* drag: from the grip or the empty edge at once; anywhere else (also on a tool button) after a short hold, like moving an app icon */
    var lp = null, noClick = false;
    function startDrag(e, x, y) { var r = el.getBoundingClientRect(); dg = { dx: x - r.left, dy: y - r.top }; try { el.setPointerCapture(e.pointerId); } catch (z) {} el.classList.add("qlc-dragging"); if (typeof ftpClose === "function") ftpClose(); }
    el.addEventListener("pointerdown", function (e) { if (e.button > 0) return; e.stopPropagation(); noClick = false;
      if (e.target.closest(grip) || !e.target.closest("button,input,select,a")) { e.preventDefault(); startDrag(e, e.clientX, e.clientY); return; }
      if (e.target.closest("input,select")) return;
      var x0 = e.clientX, y0 = e.clientY, pe = e; clearTimeout(lp && lp.t); lp = { x: x0, y: y0, t: setTimeout(function () { lp = null; noClick = true; startDrag(pe, x0, y0); try { navigator.vibrate && navigator.vibrate(12); } catch (z) {} }, 320) }; });
    el.addEventListener("pointermove", function (e) { if (lp && Math.hypot(e.clientX - lp.x, e.clientY - lp.y) > 10) { clearTimeout(lp.t); lp = null; } if (!dg) return; var ar = area.getBoundingClientRect(), aw = Math.max(1, area.clientWidth - el.offsetWidth), ah = Math.max(1, area.clientHeight - el.offsetHeight); pos.x = Math.min(1, Math.max(0, (e.clientX - ar.left - dg.dx) / aw)); pos.y = Math.min(1, Math.max(0, (e.clientY - ar.top - dg.dy) / ah)); place(); });
    function up() { if (lp) { clearTimeout(lp.t); lp = null; } if (dg) { dg = null; el.classList.remove("qlc-dragging"); store(key, JSON.stringify(pos)); } }
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("click", function (e) { if (noClick) { noClick = false; e.stopPropagation(); e.preventDefault(); } }, true); /* the hold that moved the bar is not also a tap on the tool */
    el.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    try { new ResizeObserver(place).observe(area); new ResizeObserver(place).observe(el); } catch (e) { window.addEventListener("resize", place); }
    document.addEventListener("fullscreenchange", function () { setTimeout(place, 60); setTimeout(place, 400); });
    var mo = new MutationObserver(function () { if (!el.hidden) place(); }); mo.observe(el, { attributes: true, attributeFilter: ["hidden"] });
    return place;
  }
  (function () { var fb = $(".qlc-favb"); root.appendChild(fb);
    fb.addEventListener("click", function (e) { var b = e.target.closest("[data-favt]"); if (!b) return; e.stopPropagation(); var k = b.getAttribute("data-favt"); setTool(TGRP[k] === "cursor" ? k : (tool === k ? "cursor" : k)); });
    fb.addEventListener("pointerdown", function (e) { e.stopPropagation(); });
    try { localStorage.removeItem("qlc-favpos"); localStorage.removeItem("qlc-ftbpos"); } catch (e) {}
    floatBar(fb, root, "qlc-favpos2", ".qlc-grip", 0.5, 0.12);
    box.addEventListener("pointerleave", function () { if (magPt) { magPt = null; dirty = true; } if (mq) { mq = null; dirty = true; } if (HOV !== -1) { HOV = -1; dirty = true; } });
  })();
  root.querySelectorAll("[data-gb]").forEach(function (b) { b.addEventListener("click", function () { flyClose(); var g = b.getAttribute("data-gb"), tl = grpTool(g); if (g === "cursor") { setTool(tl); } else setTool(tool === tl ? "cursor" : tl); }); });
  root.querySelectorAll("[data-tool1]").forEach(function (b) { b.addEventListener("click", function () { flyClose(); var tl = b.getAttribute("data-tool1"); setTool(tool === tl ? "cursor" : tl); }); });
  root.querySelectorAll("[data-ga]").forEach(function (b) { b.addEventListener("click", function (e) { e.stopPropagation(); flyOpen(b.getAttribute("data-ga"), b.parentNode); }); });
  fly.addEventListener("click", function (e) {
    var fs = e.target.closest("[data-fav]"); if (fs) { e.stopPropagation(); favToggle(fs.getAttribute("data-fav")); var on = FAV.indexOf(fs.getAttribute("data-fav")) >= 0; fs.classList.toggle("on", on); fs.title = on ? "Remove from favorites" : "Add to favorites"; return; }
    var b = e.target.closest("button"); if (!b) return; e.stopPropagation();
    if (b.hasAttribute("data-ft")) setTool(b.getAttribute("data-ft"));
    else if (b.hasAttribute("data-fm")) { magnet = magLast = +b.getAttribute("data-fm"); store("qlc-mag", magnet); toggles(); }
    else { var x = b.getAttribute("data-fx");
      if (x === "hd" || x === "ha") { hideAll = !hideAll; if (hideAll) sel = -1; }
      if (x === "hi" || x === "ha") { var anyOn = IORDER.some(function (k) { return ind[k] && !IS[k].hid; }) || STD.some(function (s) { return !s.hid; }); STD.forEach(function (s) { s.hid = anyOn; }); stRebuild(); IORDER.forEach(function (k) { IS[k].hid = anyOn; }); saveIS(); applyInd(); }
      if ((x === "rd" || x === "ra") && drawings.length) { snap(); drawings = []; sel = -1; saveDrawings(); }
      if (x === "ri" || x === "ra") { STD.length = 0; stRebuild(); Object.keys(ind).forEach(function (k) { ind[k] = false; }); store("qlc-ind", JSON.stringify(ind)); root.querySelectorAll("[data-ind]").forEach(function (c) { c.checked = false; }); fullData(); }
      toggles(); dirty = true; }
    flyClose();
  });
  document.addEventListener("click", function (e) { if (!fly.hidden && !fly.contains(e.target)) flyClose(); });
  applyCursor(); paintTools();

  /* ---------- frame loop ---------- */
  var cdT = 0, lastQ = null, lastVk = "", anZ = null;
  /* analysis zones (supply / demand boxes) painted on the overlay */
  function anPaint(pw) { if (!anZ || !anZ.length || !raw.length) return; cx.save(); cx.font = "600 10px 'Source Sans 3',Arial,sans-serif"; cx.textAlign = "right";
    anZ.forEach(function (z) { var y1 = p2y(z.top + off), y2 = p2y(z.bot + off); if (y1 === null || y2 === null) return; var x1 = t2x(z.t); x1 = x1 === null ? 0 : Math.max(0, x1); if (x1 > pw) return;
      var up = z.d > 0, h = Math.max(1, y2 - y1); cx.fillStyle = up ? (z.h ? "rgba(8,153,129,.20)" : "rgba(8,153,129,.12)") : (z.h ? "rgba(242,54,69,.18)" : "rgba(242,54,69,.10)"); cx.fillRect(x1, y1, pw - x1, h);
      cx.strokeStyle = up ? "#089981" : "#f23645"; cx.lineWidth = z.pot ? 1.6 : 1; cx.setLineDash(z.h || z.pot ? [] : [4, 3]); cx.strokeRect(x1 + 0.5, y1 + 0.5, pw - x1 - 1, h); cx.setLineDash([]);
      cx.fillStyle = up ? "#089981" : "#f23645"; cx.fillText(z.lbl, pw - 6, h > 14 ? y1 + 11 : (up ? y2 + 11 : y1 - 3)); });
    cx.restore(); }
  function viewKey() { try { var vr = chart.timeScale().getVisibleLogicalRange(), ref = raw.length ? raw[raw.length - 1].close : 0; return (vr ? vr.from.toFixed(3) + "," + vr.to.toFixed(3) : "") + "|" + (p2y(ref) || 0).toFixed(2) + "|" + (p2y(ref * 1.01) || 0).toFixed(2) + "|" + box.clientWidth + "x" + box.clientHeight; } catch (e) { return Math.random() + ""; } }
  function shapesOn() { if (anZ && anZ.length) return true; for (var i = 0; i < STD.length; i++) { var r = stRes[STD[i].u]; if (r && r._z && r._z.length) return true; } return false; }
  /* ---------- Alerts manager: unlimited price and indicator alerts, no expiry (TradingView free: 3 price alerts, no indicator alerts) ---------- */
  var IAL = []; try { IAL = JSON.parse(localStorage.getItem("qlc-ial") || "[]") || []; } catch (e) { IAL = []; }
  function ialSave() { try { localStorage.setItem("qlc-ial", JSON.stringify(IAL.map(function (a) { var c = {}; for (var k in a) if (k.charAt(0) !== "_") c[k] = a[k]; return c; }))); } catch (e) {} }
  var ALOPS = [["cu", "Crossing up"], ["cd", "Crossing down"], ["cx", "Crossing"], ["gt", "Greater than"], ["lt", "Less than"], ["ent", "Entering channel"], ["ext", "Exiting channel"], ["in", "Inside channel"], ["out", "Outside channel"], ["mu", "Moving up %"], ["md", "Moving down %"]];
  var ALCH = { ent: 1, ext: 1, "in": 1, out: 1 }, ALMV = { mu: 1, md: 1 };
  function alSrcs() { var out = [["price", "Price (" + symLbl(sym.id) + ")"]]; STD.forEach(function (s) { var d = SDEF[s.t], r = stRes[s.u]; if (!d || !r) return; d.o.forEach(function (pl) { if (pl[4] === "z" || !Array.isArray(r[pl[0]])) return; out.push(["st:" + s.u + ":" + pl[0], stName(s) + " · " + pl[1]]); }); }); return out; }
  function alVal(src, back) { var n = raw.length, i = n - 1 - (back || 0); if (!n || i < 0) return null; if (src === "price") return raw[i].close + off; var p = src.split(":"), r = stRes[p[1]], a = r && r[p[2]]; return a ? nz(a[i]) : null; }
  function alLabel(a) { var nm = a.lbl || a.src, opn = (ALOPS.filter(function (o) { return o[0] === a.op; })[0] || ["", ""])[1].toLowerCase(), tgt = ALCH[a.op] ? fmt(a.v) + " – " + fmt(a.v2) : ALMV[a.op] ? (+a.v) + "% in " + (a.v2 || 1) + " bar" + ((a.v2 || 1) > 1 ? "s" : "") : a.cmpL ? a.cmpL : fmt(a.v);
    return symLbl(a.sym) + (a.src === "price" && !a.bc ? "" : " · " + a.tf) + " · " + nm + " " + opn.replace(" %", "") + " " + tgt + (a.bc ? " (bar close)" : ""); }
  /* server copy of an alert (logged-in students): RSI / EMA / SMA on close, or price above / below, keeps working when the page is closed */
  function alSrv(a) { if (ALCH[a.op] || ALMV[a.op] || a.cmp || a.bc || a.exp) return null; var p = a.src === "price" ? ["price", 1] : null, fd = srvFeed();
    if (!p) { var q = a.src.split(":"), st = STD.filter(function (x) { return String(x.u) === q[1]; })[0]; if (st && (st.inp.src || "close") === "close" && ((st.t === "rsi" && q[2] === "r") || ((st.t === "ema" || st.t === "sma") && q[2] === "ma"))) p = [st.t, +st.inp.len || 14]; }
    return p && fd && [60, 300, 900, 1800, 3600, 7200, 14400, 86400].indexOf(tf[1]) >= 0 ? { kind: p[0], len: p[1], feed: fd[0], code: fd[1] } : null; }
  function alSrvAdd(a) { if (!SYNC.on || a.sid) return; var x = alSrv(a); if (!x) return;
    SYNC.sb.rpc("add_ind_alert", { p_sym: a.sym, p_feed: x.feed, p_code: x.code, p_tf: tf[1], p_kind: x.kind, p_len: x.len, p_op: a.op, p_level: a.v, p_label: (a.msg || "").slice(0, 80) }).then(function (r) { if (r.error) { toastMsg("Alert kept on this device only: " + r.error.message); return; } a.sid = r.data; ialSave(); if (!aldlg.hidden) alRender(); }).catch(function () {}); }
  function alSrvDel(a) { if (!SYNC.on || !a.sid) return; var id = a.sid; a.sid = null; SYNC.sb.rpc("del_ind_alert", { p_id: id }).catch(function () {}); }
  function alSrvSync() { if (!SYNC.on || !IAL.some(function (a) { return a.sid; })) return; SYNC.sb.rpc("my_ind_alerts").then(function (r) { if (r.error) return; var by = {}; (r.data || []).forEach(function (x) { by[x.id] = x; }); var ch = false;
      IAL.forEach(function (a) { var x = a.sid && by[a.sid]; if (a.sid && (!x || x.fired_at)) { if (x && x.fired_at) { a.n = (a.n || 0) + 1; a.on = false; } a.sid = null; ch = true; } }); if (ch) { ialSave(); if (!aldlg.hidden) alRender(); } }).catch(function () {}); }
  /* alert card (Sample A, 20 Dec 2026): dark glass card, top right of the chart, stacks, 15 s auto-hide (pauses on hover) */
  var alStk = null;
  function alCard(a, cur) {
    if (!alStk) { alStk = document.createElement("div"); alStk.className = "qlc-alstk"; box.appendChild(alStk); }
    var c = document.createElement("div"); c.className = "qlc-alc"; c.setAttribute("role", "alert");
    c.innerHTML = '<span class="ic">' + svg("alarm") + '</span><div class="m"><div class="h">Price alert <i></i> ' + QE(a.sym ? symLbl(a.sym) : sym.id) + " · " + QE(a.tf || tf[0]) + '</div><b class="tt"></b><span class="bd"></span><div class="bt"><button type="button" class="g">Chart par dekhein</button><button type="button" class="l">Band</button></div></div><button type="button" class="x" aria-label="Close">×</button><span class="bar"></span>';
    var lb = alLabel(a).split(" · "); c.querySelector(".tt").textContent = lb[lb.length - 1]; c.querySelector(".bd").textContent = "Now " + fmt(cur) + (a.msg ? " · \u201c" + a.msg + "\u201d" : "");
    var gone = false, off = function () { if (gone) return; gone = true; c.classList.add("out"); setTimeout(function () { c.remove(); }, 300); };
    c.querySelector(".x").onclick = off; c.querySelector(".l").onclick = off; c.querySelector(".bar").addEventListener("animationend", off);
    c.querySelector(".g").onclick = function () { try { chart.timeScale().scrollToRealTime(); } catch (e) {} off(); };
    c.addEventListener("pointerdown", function (e) { e.stopPropagation(); }, true);
    alStk.insertBefore(c, alStk.firstChild); while (alStk.children.length > 3) alStk.lastChild.remove();
  }
  if (/[?&]qlcaltest=1/.test(location.search)) setTimeout(function () { alCard({ sym: sym.id, tf: tf[0], src: "price", lbl: "Price", op: ALOPS[0][0], v: 3665, msg: "London high break" }, 3665.4); }, 2500);
  function alFire(msg, a, cur) { if (a) alCard(a, cur); else toastMsg("🔔 " + msg); beep(); sysNotify(msg); }
  /* an alert paused and turned on again in the app's Alerts center lost its server copy: make it again here (same market and timeframe) */
  function alSrvRe() { if (!SYNC.on) return; IAL.forEach(function (a) { if (a.srv && a.on && !a.sid && a.sym === sym.id && a.tf === tf[0] && alSrv(a)) { delete a.srv; alSrvAdd(a); } }); }
  /* the Alerts center (another page of the same site) changed alerts: reload them here */
  window.addEventListener("storage", function (e) { if (!e.key) return; try {
    if (e.key === "qlc-ial") { var old = {}; IAL.forEach(function (a) { old[a.id] = a; }); IAL = (JSON.parse(e.newValue || "[]") || []).map(function (a) { var o = old[a.id]; if (o) for (var k in o) if (k.charAt(0) === "_") a[k] = o[k]; return a; }); if (!aldlg.hidden) alRender(); }
    else if (e.key === "qlc-alog") { ALOG = JSON.parse(e.newValue || "[]") || []; }
    else if (e.key === dkey()) { loadDrawings(); dirty = true; ftbFor = -2; } } catch (x) {} });
  function ialCheck() { alSrvRe(); if (!IAL.length || !raw.length) return; var bt = raw[raw.length - 1].time, ch = false, now = Date.now();
    IAL.forEach(function (a) { if (!a.on || a.sym !== sym.id || ((a.src !== "price" || a.bc) && a.tf !== tf[0])) return;
      if (a.exp && now > a.exp) { a.on = false; alSrvDel(a); ch = true; alOut(alLabel(a) + " — alert expired"); return; }
      var bk = a.bc ? 1 : 0; /* "once per bar close": judge the last closed candle, once, when a new candle opens */
      if (a.bc) { if (a._bt === bt) return; var first = a._bt === undefined; a._bt = bt; if (first) return; }
      var cur = alVal(a.src, bk); if (cur === null) return; var pv = a.bc ? alVal(a.src, bk + 1) : a._p; if (!a.bc) a._p = cur;
      var lv = a.cmp ? alVal(a.cmp, bk) : a.v, plv = a.cmp ? (a.bc ? alVal(a.cmp, bk + 1) : a._pl) : a.v; if (a.cmp && !a.bc) a._pl = lv; if (lv === null) return;
      var lo = Math.min(a.v, a.v2), hi = Math.max(a.v, a.v2), inN = cur >= lo && cur <= hi, inP = pv !== undefined && pv !== null && pv >= lo && pv <= hi, hit = false;
      if (ALMV[a.op]) { var past = alVal(a.src, bk + Math.max(1, a.v2 || 1)); if (past === null || !past) return; var pc = (cur - past) / Math.abs(past) * 100; hit = a.op === "mu" ? pc >= a.v : pc <= -a.v; }
      else if (a.op === "gt") hit = cur > lv; else if (a.op === "lt") hit = cur < lv; else if (a.op === "in") hit = inN; else if (a.op === "out") hit = !inN;
      else { if (pv === undefined || pv === null || plv === undefined || plv === null) return;
        hit = a.op === "cu" ? pv < plv && cur >= lv : a.op === "cd" ? pv > plv && cur <= lv : a.op === "cx" ? (pv < plv && cur >= lv) || (pv > plv && cur <= lv) : a.op === "ent" ? !inP && inN : a.op === "ext" ? inP && !inN : false; }
      if (!hit || a.lb === bt) return; a.lb = bt; a.n = (a.n || 0) + 1; if (a.once) { a.on = false; alSrvDel(a); } ch = true; alFire(alLabel(a) + " (now " + fmt(cur) + ")" + (a.msg ? ": " + a.msg : ""), a, cur); });
    if (ch) { ialSave(); if (!aldlg.hidden) alRender(); } }
  var aldlg = document.createElement("div"); aldlg.className = "qlc-dlg"; aldlg.hidden = true; aldlg.setAttribute("role", "dialog"); aldlg.setAttribute("aria-modal", "true"); aldlg.setAttribute("aria-label", "Alerts"); root.appendChild(aldlg);
  function alRender() { var S = alSrcs(), dl = drawings.filter(function (d) { return d.alert && ALT[d.type]; }), cur = alVal("price");
    var h = '<div class="qlc-dbox qlc-albox"><div class="qlc-dhd"><span>🔔 Alerts</span><button type="button" data-ax="close" aria-label="Close">×</button></div><div class="qlc-dpane">' +
      '<h4>New alert · ' + symLbl(sym.id) + " · " + tf[2] + '</h4><div class="qlc-alf">' +
      '<label>Condition<select data-af="src">' + S.map(function (x) { return '<option value="' + x[0] + '">' + QE(x[1]) + "</option>"; }).join("") + "</select></label>" +
      '<label>&nbsp;<select data-af="op">' + ALOPS.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + "</option>"; }).join("") + "</select></label>" +
      '<label data-ar="cmp">Compare with<select data-af="cmp"><option value="">A value</option>' + S.map(function (x) { return '<option value="' + x[0] + '">' + QE(x[1]) + "</option>"; }).join("") + "</select></label>" +
      '<label data-ar="v"><span data-al="v">Value</span><input type="number" step="any" data-af="v" value="' + (cur === null ? "" : +cur.toFixed(DP())) + '"></label>' +
      '<label data-ar="v2" hidden><span data-al="v2">Upper value</span><input type="number" step="any" data-af="v2" value="' + (cur === null ? "" : +(cur * 1.002).toFixed(DP())) + '"></label>' +
      '<label>Trigger<select data-af="once"><option value="1">Only once</option><option value="0">Once per bar</option><option value="2">Once per bar close</option></select></label>' +
      '<label>Expires (optional)<input type="datetime-local" data-af="exp"></label>' +
      '<label class="wd">Message (optional)<input type="text" maxlength="120" data-af="msg" placeholder="e.g. RSI overbought, look for sells"></label>' +
      '<button type="button" class="ok" data-ax="add">Create alert</button></div>' +
      '<p class="qlc-alnote"><a href="/qft-app-alerts.html" style="font-weight:700">📋 All my alerts (every market) →</a></p>' +
      '<p class="qlc-alnote">Unlimited alerts with optional expiry, checked while this chart page is open (any tab). Logged in to the Student Portal? Price lines and RSI / EMA / SMA alerts (on close, 1m to 1D) are also saved on the server and reach your phone (📱) when the page is closed. Indicator alerts use the timeframe they were made on.</p>' +
      "<h4>Indicator and price alerts (" + IAL.length + ")</h4>" + (IAL.length ? IAL.map(function (a, k) { return '<div class="qlc-alr' + (a.on ? "" : " off") + '"><span>' + QE(alLabel(a)) + (a.msg ? ' <i>“' + QE(a.msg) + '”</i>' : "") + (a.sid ? ' <small title="Saved on the server: reaches your phone when the page is closed">📱</small>' : "") + (a.n ? ' <small>fired ' + a.n + "×</small>" : "") + '</span><button type="button" data-ax="tog" data-k="' + k + '">' + (a.on ? "Pause" : "Turn on") + '</button><button type="button" data-ax="del" data-k="' + k + '" aria-label="Delete">✕</button></div>'; }).join("") : '<p class="qlc-alnote">No alerts yet.</p>') +
      "<h4>Price lines with alerts on this chart (" + dl.length + ")</h4>" + (dl.length ? dl.map(function (d) { var i = drawings.indexOf(d); return '<div class="qlc-alr"><span>' + QE((TNAME[d.type] || "Line") + " at " + fmt(lineAt(d, raw.length ? raw[raw.length - 1].time : d.t1))) + '</span><button type="button" data-ax="dl" data-k="' + i + '" aria-label="Remove alert">✕</button></div>'; }).join("") : '<p class="qlc-alnote">Tip: right-click the price scale or press Alt+A to add a price alert line.</p>') +
      "<h4>SMC Teacher Mode</h4>" + '<div class="qlc-alr"><span>Sound + message when a trade idea becomes POSSIBLE NOW</span><button type="button" data-ax="tm">' + (TMAL ? "On · turn off" : "Off · turn on") + "</button></div>" +
      "<h4>Send alerts to my phone (Telegram / WhatsApp)</h4>" +
      '<div class="qlc-alf"><label><span class="ck"><input type="checkbox" data-at="tgOn"' + (ALTG.tgOn ? " checked" : "") + '> Telegram</span></label><label>Bot token<input type="text" data-at="tgTok" value="' + QE(ALTG.tgTok || "") + '" placeholder="123456:ABC…" autocomplete="off"></label><label>Chat ID<input type="text" data-at="tgChat" value="' + QE(ALTG.tgChat || "") + '" placeholder="e.g. 123456789"></label><button type="button" data-ax="tgtest">Send test</button></div>' +
      '<p class="qlc-alnote">Telegram (free): message <b>@BotFather</b> → /newbot → copy the token. Then message your new bot once and open <b>@userinfobot</b> to see your Chat ID.</p>' +
      '<div class="qlc-alf"><label><span class="ck"><input type="checkbox" data-at="waOn"' + (ALTG.waOn ? " checked" : "") + '> WhatsApp</span></label><label>Phone (with country code)<input type="text" data-at="waPhone" value="' + QE(ALTG.waPhone || "") + '" placeholder="+923001234567"></label><label>CallMeBot API key<input type="text" data-at="waKey" value="' + QE(ALTG.waKey || "") + '" placeholder="123456"></label><button type="button" data-ax="watest">Send test</button></div>' +
      '<p class="qlc-alnote">WhatsApp (free, by CallMeBot, a third-party service): save <b>+34 644 51 95 23</b> in your phone, send it the message <b>I allow callmebot to send me messages</b> on WhatsApp, and paste the API key it replies with. These messages are sent while this chart page is open.</p>' +
      "<h4>Alert log (" + ALOG.length + ")" + (ALOG.length ? ' <button type="button" data-ax="logclr" class="qlc-lclr">Clear</button>' : "") + "</h4>" + (ALOG.length ? '<div class="qlc-alog">' + ALOG.slice(0, 50).map(function (x) { var d = ""; try { d = new Date(x.t).toLocaleString("en-GB", { timeZone: TZ(), day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }); } catch (e) {} return '<div class="qlc-alr"><span><small>' + d + "</small> " + QE(x.m) + "</span></div>"; }).join("") + "</div>" : '<p class="qlc-alnote">Triggered alerts will be listed here.</p>') +
      '</div><div class="qlc-dft"><span></span><button type="button" class="ok" data-ax="close">Close</button></div></div>';
    aldlg.innerHTML = h; alForm(); }
  function alTgRead() { aldlg.querySelectorAll("[data-at]").forEach(function (el) { var k = el.getAttribute("data-at"); ALTG[k] = el.type === "checkbox" ? el.checked : el.value.trim(); }); try { localStorage.setItem("qlc-altg", JSON.stringify(ALTG)); } catch (e) {} }
  aldlg.addEventListener("input", function (e) { if (e.target.hasAttribute("data-at")) alTgRead(); });
  function alOpen() { alRender(); alForm(); aldlg.hidden = false; alSrvSync(); }
  if (qs.get("alerts") === "1" && !SLOT) { try { qs.delete("alerts"); history.replaceState(history.state, "", location.pathname + (qs.toString() ? "?" + qs : "") + location.hash); } catch (e) {} (function w(n) { if (raw.length || n > 40) alOpen(); else setTimeout(function () { w(n + 1); }, 300); })(0); }
  function alForm() { var g = function (n) { return aldlg.querySelector('[data-af="' + n + '"]'); }, op = g("op") && g("op").value, cmp = g("cmp") && g("cmp").value, r = function (n) { return aldlg.querySelector('[data-ar="' + n + '"]'); }, L = function (n, t) { var el = aldlg.querySelector('[data-al="' + n + '"]'); if (el) el.textContent = t; };
    if (!op) return; var ch2 = !!ALCH[op], mv = !!ALMV[op], cx2 = !ch2 && !mv; r("cmp").hidden = !cx2; r("v").hidden = cx2 && !!cmp; r("v2").hidden = !(ch2 || mv);
    L("v", ch2 ? "Lower value" : mv ? "Percent %" : "Value"); L("v2", ch2 ? "Upper value" : "Within bars"); if (mv && g("v2")) { if (!+g("v2").value || +g("v2").value > 500 || String(g("v2").value).indexOf(".") >= 0) g("v2").value = 1; if (+g("v").value > 100) g("v").value = 0.5; } }
  aldlg.addEventListener("change", function (e) { if (/^(op|cmp)$/.test(e.target.getAttribute("data-af") || "")) alForm(); if (e.target.getAttribute("data-af") === "src") { var v = alVal(e.target.value), inp = aldlg.querySelector('[data-af="v"]'); if (v !== null && inp) inp.value = +v.toFixed(e.target.value === "price" ? DP() : 2); } });
  aldlg.addEventListener("click", function (e) { if (e.target === aldlg) { aldlg.hidden = true; return; } var b = e.target.closest("button"); if (!b) return; var a = b.getAttribute("data-ax"), k = +b.getAttribute("data-k");
    if (a === "close") { aldlg.hidden = true; return; }
    if (a === "add") { var g = function (n) { var el = aldlg.querySelector('[data-af="' + n + '"]'); return el ? el.value : ""; }, src = g("src"), op = g("op"), v = parseFloat(g("v")); if (isNaN(v) && !(g("cmp") && !ALCH[op] && !ALMV[op])) { toastMsg("Enter a value for the alert."); return; }
      if (window.Notification && Notification.permission === "default") try { Notification.requestPermission(); } catch (x) {}
      var cmp = ALCH[op] || ALMV[op] ? "" : g("cmp"), v2 = parseFloat(g("v2")), trg = g("once"), ex = g("exp") ? new Date(g("exp")).getTime() : 0;
      if ((ALCH[op] || ALMV[op]) && isNaN(v2)) { toastMsg(ALCH[op] ? "Enter the upper value of the channel." : "Enter how many bars."); return; }
      if (ex && ex < Date.now()) { toastMsg("The expiry time is already past."); return; }
      if (src === "price" && (op === "cu" || op === "cd" || op === "cx") && !cmp && trg !== "2" && !ex) { addAlertAt(v); alRender(); return; }
      var SS = alSrcs(), lbl = (SS.filter(function (x) { return x[0] === src; })[0] || ["", src])[1], cl = cmp ? (SS.filter(function (x) { return x[0] === cmp; })[0] || ["", cmp])[1] : "";
      IAL.push({ id: Date.now(), sym: sym.id, tf: tf[0], src: src, lbl: src === "price" ? "Price" : lbl, op: op, v: isNaN(v) ? 0 : v, v2: isNaN(v2) ? undefined : v2, cmp: cmp || undefined, cmpL: cl || undefined, bc: trg === "2" || undefined, exp: ex || undefined, once: trg === "1", msg: g("msg").slice(0, 120), on: true }); ialSave(); var na = IAL[IAL.length - 1], sv = alSrv(na); toastMsg("🔔 Alert created: " + alLabel(na) + (sv ? (SYNC.on ? ". It also reaches your phone when the page is closed." : ". Log in to the Student Portal to get it even when the page is closed.") : "")); alSrvAdd(na); alRender(); setTimeout(ialCheck, 300); return; }
    if (a === "tog") { IAL[k].on = !IAL[k].on; IAL[k]._p = undefined; if (IAL[k].on) alSrvAdd(IAL[k]); else alSrvDel(IAL[k]); ialSave(); alRender(); return; }
    if (a === "del") { alSrvDel(IAL[k]); IAL.splice(k, 1); ialSave(); alRender(); return; }
    if (a === "dl") { var d = drawings[k]; if (d) { d.alert = false; d._side = undefined; saveDrawings(); dirty = true; } alRender(); return; }
    if (a === "tgtest" || a === "watest") { alTgRead(); var on0 = a === "tgtest" ? ALTG.tgOn : ALTG.waOn, ALT0 = ALTG; if (a === "tgtest") { if (!ALTG.tgTok || !ALTG.tgChat) { toastMsg("Enter the bot token and Chat ID first."); return; } } else if (!ALTG.waPhone || !ALTG.waKey) { toastMsg("Enter your phone number and CallMeBot API key first."); return; }
      ALTG = Object.assign({}, ALT0, a === "tgtest" ? { tgOn: true, waOn: false } : { waOn: true, tgOn: false }); alOut("Test: alerts from your QFT live chart will arrive here.", true); ALTG = ALT0; toastMsg("Test sent. Check " + (a === "tgtest" ? "Telegram" : "WhatsApp") + (on0 ? "." : " — and tick the box to turn it on.")); return; }
    if (a === "logclr") { ALOG = []; try { localStorage.removeItem("qlc-alog"); } catch (x) {} alRender(); alForm(); return; }
    if (a === "tm") { TMAL = !TMAL; try { localStorage.setItem("qlc-tmal", TMAL ? "1" : "0"); } catch (x) {} tmiRender(); alRender(); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !aldlg.hidden) aldlg.hidden = true; });

  /* ---------- Renko, Range bars, Line break, Kagi, Point & Figure: price-only charts in their own view ---------- */
  var BRK = [["renko", "Renko"], ["range", "Range bars"], ["lbreak", "Line break"], ["kagi", "Kagi"], ["pnf", "Point & Figure"]], BRKON = null, BRKS = { box: {}, rev: 3, lines: 3, ind: { e20: 1 }, hl: {} }, brkIS = [], brkPL = [], brkAdd = false, brk2 = null, brkC = null, brkL = null, brkKey = "", brkT = 0, brkData = [], brkBox = 0, brkSK = "", brkPrev = [];
  try { var bsv = JSON.parse(localStorage.getItem("qlc-brk") || "null"); if (bsv) BRKS = Object.assign(BRKS, bsv); } catch (e) {}
  var brkEl = document.createElement("div"); brkEl.className = "qlc-brk"; brkEl.hidden = true; box.appendChild(brkEl);
  ["pointerdown", "wheel", "dblclick", "contextmenu", "click"].forEach(function (ev) { brkEl.addEventListener(ev, function (e) { e.stopPropagation(); }); });
  brkEl.innerHTML = '<div class="bh"></div><div class="bc"><canvas></canvas></div>'; var brkHd = brkEl.querySelector(".bh"), brkCv = brkEl.querySelector("canvas");
  function brkAtr() { var n = raw.length, s2 = 0, k = 0; for (var i = Math.max(1, n - 16); i < n - 1; i++) { var b = raw[i], p = raw[i - 1]; /* closed candles only, so the auto box does not change on every tick */ s2 += Math.max(b.high - b.low, Math.abs(b.high - p.close), Math.abs(b.low - p.close)); k++; } var a = k ? s2 / k : 0; return a > 0 ? +a.toPrecision(2) : 0; }
  function brkCalc(type, bx) { var out = [], n = raw.length, lt = -Infinity; if (!n || !(bx > 0) && type !== "lbreak") return out;
    var T = function (t) { lt = Math.max(t, lt + 1); return lt; }, cl = function (i) { return raw[i].close + off; };
    if (type === "renko") { var last = Math.floor(cl(0) / bx) * bx, dir = 0;
      for (var i = 0; i < n; i++) { var c = cl(i), t = raw[i].time;
        if (dir >= 0) { while (c >= last + bx) { out.push({ time: T(t), open: last, high: last + bx, low: last, close: last + bx }); last += bx; dir = 1; }
          if (dir === 1 ? c <= last - 2 * bx : c <= last - bx) { var top = dir === 1 ? last - bx : last; while (c <= top - bx) { out.push({ time: T(t), open: top, high: top, low: top - bx, close: top - bx }); top -= bx; } last = top; dir = -1; } }
        else { while (c <= last - bx) { out.push({ time: T(t), open: last, high: last, low: last - bx, close: last - bx }); last -= bx; }
          if (c >= last + 2 * bx) { var bot = last + bx; while (c >= bot + bx) { out.push({ time: T(t), open: bot, high: bot + bx, low: bot, close: bot + bx }); bot += bx; } last = bot; dir = 1; } } } return out; }
    if (type === "range") { var cur = null;
      for (var j = 0; j < n; j++) { var b = raw[j], o = b.open + off, h = b.high + off, l = b.low + off, c2 = b.close + off, path = c2 >= o ? [o, l, h, c2] : [o, h, l, c2];
        path.forEach(function (p) { if (!cur) { cur = { o: p, h: p, l: p, c: p }; return; } var g = 0;
          while (g++ < 500) { if (p > cur.h) { if (p - cur.l >= bx) { var cc = cur.l + bx; out.push({ time: T(b.time), open: cur.o, high: cc, low: cur.l, close: cc }); cur = { o: cc, h: cc, l: cc, c: cc }; continue; } cur.h = p; }
            if (p < cur.l) { if (cur.h - p >= bx) { var cd = cur.h - bx; out.push({ time: T(b.time), open: cur.o, high: cur.h, low: cd, close: cd }); cur = { o: cd, h: cd, l: cd, c: cd }; continue; } cur.l = p; } break; } cur.c = p; }); }
      if (cur) out.push({ time: T(raw[n - 1].time), open: cur.o, high: cur.h, low: cur.l, close: cur.c }); return out; }
    if (type === "lbreak") { var N = Math.max(1, BRKS.lines | 0), c0 = cl(0);
      for (var q = 1; q < n; q++) { var c3 = cl(q), t3 = raw[q].time; if (!out.length) { if (c3 !== c0) out.push({ time: T(t3), open: c0, high: Math.max(c0, c3), low: Math.min(c0, c3), close: c3 }); continue; }
        var ls = out[out.length - 1], up = ls.close > ls.open, lk = out.slice(-N), hiN = Math.max.apply(null, lk.map(function (x) { return x.high; })), loN = Math.min.apply(null, lk.map(function (x) { return x.low; })), nb = null;
        if (up) { if (c3 > ls.close) nb = [ls.close, c3]; else if (c3 < loN) nb = [ls.open, c3]; } else { if (c3 < ls.close) nb = [ls.close, c3]; else if (c3 > hiN) nb = [ls.open, c3]; }
        if (nb) out.push({ time: T(t3), open: nb[0], high: Math.max(nb[0], nb[1]), low: Math.min(nb[0], nb[1]), close: nb[1] }); } return out; }
    if (type === "kagi") { var s0 = cl(0), ext = s0, kd = 0, pts = [{ time: T(raw[0].time), value: s0 }], sh = Infinity, ws2 = -Infinity, yang = true;
      var push = function (t, v, d) { if (d > 0) { if (v > sh) yang = true; sh = v; } else { if (v < ws2) yang = false; ws2 = v; } pts.push({ time: T(t), value: v, color: yang ? upc() : dnc() }); };
      for (var m = 1; m < n; m++) { var c4 = cl(m), t4 = raw[m].time;
        if (kd === 0) { if (c4 >= s0 + bx) { kd = 1; ext = c4; } else if (c4 <= s0 - bx) { kd = -1; ext = c4; } }
        else if (kd > 0) { if (c4 > ext) ext = c4; else if (ext - c4 >= bx) { push(t4, ext, 1); kd = -1; ext = c4; } }
        else { if (c4 < ext) ext = c4; else if (c4 - ext >= bx) { push(t4, ext, -1); kd = 1; ext = c4; } } }
      if (kd) push(raw[n - 1].time, ext, kd); if (sh === Infinity && ws2 === -Infinity) pts.forEach(function (p) { p.color = upc(); }); return pts; }
    if (type === "pnf") { var R = Math.max(1, BRKS.rev | 0), col = null, fl = function (v) { return Math.floor(v / bx) * bx; }, ce = function (v) { return Math.ceil(v / bx) * bx; };
      for (var w = 0; w < n; w++) { var bb = raw[w], H = bb.high + off, Lw = bb.low + off;
        if (!col) { var lv = fl(bb.close + off); col = { up: true, top: lv, bot: lv, t: bb.time }; out.push(col); }
        if (col.up) { if (fl(H) > col.top) col.top = fl(H); else if (Lw <= col.top - (R + 1) * bx + 1e-12) { col = { up: false, top: col.top - bx, bot: ce(Lw), t: bb.time }; out.push(col); } }
        else { if (ce(Lw) < col.bot) col.bot = ce(Lw); else if (H >= col.bot + (R + 1) * bx - 1e-12) { col = { up: true, bot: col.bot + bx, top: fl(H), t: bb.time }; out.push(col); } } }
      return out.map(function (c5) { return { time: T(c5.t), open: c5.up ? c5.bot : c5.top, high: c5.top + bx, low: c5.bot, close: c5.up ? c5.top + bx : c5.bot, up: c5.up }; }); }
    return out; }
  function brkHead() { var t = BRKON, bx = BRKS.box[t], bxT = t === "lbreak" ? "" : '<label>' + (t === "kagi" ? "Reversal" : t === "range" ? "Range" : "Box size") + ' <input type="number" step="any" min="0" data-bk="box" placeholder="Auto" value="' + (bx || "") + '"></label><span class="mu">' + (bx ? "fixed" : "auto = ATR 14") + ": " + fmt(brkBox) + "</span>";
    brkHd.innerHTML = BRK.map(function (b) { return '<button type="button" data-bt="' + b[0] + '"' + (b[0] === t ? ' class="on"' : "") + ">" + b[1] + "</button>"; }).join("") + bxT +
      (t === "pnf" ? '<label>Reversal boxes <input type="number" min="1" max="10" step="1" data-bk="rev" value="' + BRKS.rev + '"></label>' : "") + (t === "lbreak" ? '<label>Lines <input type="number" min="1" max="10" step="1" data-bk="lines" value="' + BRKS.lines + '"></label>' : "") +
      '<span class="sep"></span>' + BRKI.map(function (x) { return '<button type="button" data-bi="' + x[0] + '"' + (BRKS.ind[x[0]] ? ' class="on"' : "") + ">" + x[1] + "</button>"; }).join("") +
      '<button type="button" data-bt="line"' + (brkAdd ? ' class="on"' : "") + ' title="Click the chart to place a horizontal line">＋ Line</button>' + ((BRKS.hl[sym.id] || []).length ? '<button type="button" data-bt="clr" title="Remove all lines">✕ Lines (' + BRKS.hl[sym.id].length + ")</button>" : "") +
      '<span class="sp"></span><span class="mu">' + symLbl(sym.id) + " · " + tf[2] + ' data · price only, no time</span><button type="button" class="x" data-bt="close">✕ Back to candles</button>'; }
  var BRKI = [["e20", "EMA 20", 20, "#2962ff"], ["e50", "EMA 50", 50, "#ff9800"], ["s200", "SMA 200", 200, "#9c27b0"], ["bb", "Bollinger 20", 20, "#26a69a"]];
  function brkSave() { try { localStorage.setItem("qlc-brk", JSON.stringify(BRKS)); } catch (x) {} }
  var brkIK = "";
  function brkInd() { var ik = brkSK + "|" + BRKI.filter(function (x) { return BRKS.ind[x[0]]; }).map(function (x) { return x[0]; }).join(","), keep = ik === brkIK && brkIS.length, li = 0; brkIK = ik;
    if (!keep) { brkIS.forEach(function (x) { try { brk2.removeSeries(x); } catch (e) {} }); brkIS = []; } var cl = brkData.map(function (x) { return x.close !== undefined ? x.close : x.value; }), T = brkData.map(function (x) { return x.time; });
    var ema = function (L) { var o = [], k = 2 / (L + 1), e = null; cl.forEach(function (v, i) { e = e === null ? v : v * k + e * (1 - k); o.push(i >= L - 1 ? e : null); }); return o; }, sma = function (L) { var o = [], sm = 0; cl.forEach(function (v, i) { sm += v; if (i >= L) sm -= cl[i - L]; o.push(i >= L - 1 ? sm / L : null); }); return o; };
    var line = function (vals, c, w) { if (keep) { var sk = brkIS[li++]; if (sk) sk.setData(vals.map(function (v, i) { return v === null ? { time: T[i] } : { time: T[i], value: v }; })); return; } var se = brk2.addSeries(LC.LineSeries, { color: c, lineWidth: w || 1.5, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, priceFormat: pfmt() }); se.setData(vals.map(function (v, i) { return v === null ? { time: T[i] } : { time: T[i], value: v }; })); brkIS.push(se); };
    BRKI.forEach(function (x) { if (!BRKS.ind[x[0]]) return; if (x[0] === "bb") { var m = sma(20), up = [], dn = []; cl.forEach(function (v, i) { if (m[i] === null) { up.push(null); dn.push(null); return; } var sd = 0; for (var j = i - 19; j <= i; j++) sd += Math.pow(cl[j] - m[i], 2); sd = Math.sqrt(sd / 20); up.push(m[i] + 2 * sd); dn.push(m[i] - 2 * sd); }); line(m, x[3], 1); line(up, x[3], 1); line(dn, x[3], 1); }
      else line(x[0].charAt(0) === "e" ? ema(x[2]) : sma(x[2]), x[3]); });
    var se0 = brkC || brkL; brkPL.forEach(function (pl) { try { se0.removePriceLine(pl); } catch (e) {} }); brkPL = []; (BRKS.hl[sym.id] || []).forEach(function (p) { if (se0) brkPL.push(se0.createPriceLine({ price: p, color: "#f23645", lineWidth: 1, lineStyle: 0, axisLabelVisible: true, title: "" })); }); }
  function brkBuild() { if (!BRKON || !raw.length) return; var t = BRKON; brkBox = BRKS.box[t] > 0 ? +BRKS.box[t] : brkAtr(); brkData = brkCalc(t, brkBox);
    if (!brk2) { var o = chart.options(); brk2 = LC.createChart(brkEl.querySelector(".bc"), { autoSize: true, layout: { background: o.layout.background, textColor: o.layout.textColor, fontFamily: o.layout.fontFamily, attributionLogo: true }, grid: o.grid, rightPriceScale: { borderColor: o.rightPriceScale.borderColor }, timeScale: { borderColor: o.timeScale.borderColor, timeVisible: true, secondsVisible: false, rightOffset: 6, tickMarkFormatter: o.timeScale.tickMarkFormatter }, localization: o.localization, crosshair: { mode: LC.CrosshairMode.Normal } });
      brk2.timeScale().subscribeVisibleLogicalRangeChange(function () { brkPnf(); });
      var bcEl = brkEl.querySelector(".bc"), bdn = null; bcEl.addEventListener("pointerdown", function (e) { bdn = [e.clientX, e.clientY]; }, true);
      bcEl.addEventListener("pointerup", function (e) { if (!brkAdd || !bdn || Math.hypot(e.clientX - bdn[0], e.clientY - bdn[1]) > 6) return; var r = bcEl.getBoundingClientRect(); brkPlace({ point: { x: e.clientX - r.left, y: e.clientY - r.top } }); }, true);
      function brkPlace(pm) { if (!brkAdd || !pm || !pm.point) return; var se0 = brkC || brkL, p = se0 && se0.coordinateToPrice(pm.point.y); if (p === null || p === undefined || isNaN(p)) return; (BRKS.hl[sym.id] = BRKS.hl[sym.id] || []).push(+(+p).toFixed(DP())); brkAdd = false; brkSave(); brkKey = ""; brkBuild(); toastMsg("Line added at " + fmt(p) + ". Lines stay on this symbol's price-only charts."); } }
    else { var o2 = chart.options(); brk2.applyOptions({ layout: { background: o2.layout.background, textColor: o2.layout.textColor }, grid: o2.grid }); }
    /* keep the same series while ticks arrive and only update / set its data: removing and re-adding the only series reset the view every half second,
       so the Renko / Kagi / P&F chart could not be dragged or scrolled back (Qazi 19 Dec 2026). The series is rebuilt only when the type, colours or symbol change. */
    var up = upc(), dn = dnc(), sk = t + "|" + up + "|" + dn + "|" + DP() + "|" + sym.id + "|" + tf[0] + "|" + brkBox, fresh = sk !== brkSK, pts = t === "kagi" ? brkData : brkData.map(function (x) { return { time: x.time, open: x.open, high: x.high, low: x.low, close: x.close }; });
    var keepV = fresh && brkSK && brkSK.split("|")[0] === t && brkSK.split("|")[4] === sym.id, vr0 = null; if (keepV) try { vr0 = brk2.timeScale().getVisibleLogicalRange(); } catch (e) {}
    if (fresh) { brkPL.forEach(function (pl) { try { (brkC || brkL).removePriceLine(pl); } catch (e) {} }); brkPL = [];
      var oldS = brkC || brkL; brkC = null; brkL = null;
      if (t === "kagi") brkL = brk2.addSeries(LC.LineSeries, { color: up, lineWidth: 2, lineType: 1, priceFormat: pfmt(), lastValueVisible: true, priceLineVisible: false });
      else { var hid = t === "pnf"; brkC = brk2.addSeries(LC.CandlestickSeries, { upColor: hid ? "rgba(0,0,0,0)" : up, downColor: hid ? "rgba(0,0,0,0)" : dn, borderUpColor: hid ? "rgba(0,0,0,0)" : up, borderDownColor: hid ? "rgba(0,0,0,0)" : dn, wickVisible: t === "range", wickUpColor: up, wickDownColor: dn, priceFormat: pfmt(), priceLineVisible: false }); }
      (brkC || brkL).setData(pts); if (oldS) try { brk2.removeSeries(oldS); } catch (e) {} brkSK = sk; brkPrev = pts; if (vr0) try { brk2.timeScale().setVisibleLogicalRange(vr0); } catch (e) {} }
    else { var se1 = brkC || brkL, pv = brkPrev, m0 = pv.length;
      if (m0 && pts.length >= m0 && pts[m0 - 1].time === pv[m0 - 1].time && (m0 < 2 || pts[m0 - 2].time === pv[m0 - 2].time)) { for (var u = m0 - 1; u < pts.length; u++) se1.update(pts[u]); }
      else se1.setData(pts); brkPrev = pts; }
    brkInd(); brkHead(); setTimeout(brkPnf, 30); if (brkNeedFit && brkData.length) { brkNeedFit = false; brkFit(); } return fresh; }
  function brkPnf() { var c = brkCv, cx2 = c.getContext("2d"), r = c.parentNode.getBoundingClientRect(), dpr = window.devicePixelRatio || 1; if (c.width !== Math.round(r.width * dpr)) { c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr); }
    cx2.setTransform(dpr, 0, 0, dpr, 0, 0); cx2.clearRect(0, 0, r.width, r.height); if (BRKON !== "pnf" || !brk2 || !brkC) return; var ts = brk2.timeScale(), bs = ts.options().barSpacing || 8, w = Math.max(4, bs * 0.8), pw = r.width - (brk2.priceScale("right").width() || 0);
    cx2.save(); cx2.beginPath(); cx2.rect(0, 0, pw, r.height); cx2.clip(); cx2.lineWidth = 1.4;
    brkData.forEach(function (col) { var x = ts.timeToCoordinate(col.time); if (x === null || x < -w || x > pw + w) return; cx2.strokeStyle = col.up ? upc() : dnc();
      for (var lv = col.low; lv < col.high - brkBox / 2; lv += brkBox) { var y1 = brkC.priceToCoordinate(lv + brkBox), y2 = brkC.priceToCoordinate(lv); if (y1 === null || y2 === null) continue; var hh = Math.abs(y2 - y1), m = Math.min(w, hh) * 0.42, yc = (y1 + y2) / 2; if (hh < 1.5) { cx2.beginPath(); cx2.moveTo(x - w / 2, yc); cx2.lineTo(x + w / 2, yc); cx2.stroke(); continue; }
        cx2.beginPath(); if (col.up) { cx2.moveTo(x - m, yc - m); cx2.lineTo(x + m, yc + m); cx2.moveTo(x + m, yc - m); cx2.lineTo(x - m, yc + m); } else cx2.arc(x, yc, m, 0, Math.PI * 2); cx2.stroke(); } });
    cx2.restore(); }
  function brkFit() { try { var ts2 = brk2.timeScale(); if (brkData.length < 160) ts2.fitContent(); else { ts2.applyOptions({ barSpacing: 8 }); ts2.scrollToRealTime(); } } catch (e) {} }
  /* remember the open price-only chart (per chart slot) so a page refresh opens it again (Qazi 19 Dec 2026) */
  var brkNeedFit = false;
  function brkRem() { store("qlc-brkon", BRKON || ""); }
  function brkOpen(t) { BRKON = t; brkEl.hidden = false; brkKey = ""; brkNeedFit = true; brkBuild(); if (brk2 && brkData.length) { brkFit(); brkNeedFit = false; } ctPaint(); brkRem(); }
  function brkClose() { BRKON = null; brkEl.hidden = true; ctPaint(); brkRem(); }
  function brkTick() { if (!BRKON || !raw.length) return; var lb = raw[raw.length - 1], k = sym.id + tf[0] + raw.length + ":" + lb.time + ":" + lb.close; if (BRKON === "pnf") brkPnf(); if (k === brkKey || Date.now() - brkT < 500) return; brkKey = k; brkT = Date.now(); brkBuild(); }
  brkHd.addEventListener("click", function (e) { var b = e.target.closest("button"); if (!b) return; var t = b.getAttribute("data-bt"); if (t === "close") brkClose(); else if (t === "line") { brkAdd = !brkAdd; brkHead(); if (brkAdd) toastMsg("Click on the chart where you want the line."); } else if (t === "clr") { BRKS.hl[sym.id] = []; brkSave(); brkKey = ""; brkBuild(); }
    else if (b.hasAttribute("data-bi")) { var bi = b.getAttribute("data-bi"); BRKS.ind[bi] = BRKS.ind[bi] ? 0 : 1; brkSave(); brkKey = ""; brkBuild(); } else if (t) { BRKON = t; brkKey = ""; brkBuild(); brkFit(); ctPaint(); brkRem(); } });
  brkHd.addEventListener("change", function (e) { var k = e.target.getAttribute("data-bk"); if (!k) return; var v = parseFloat(e.target.value); if (k === "box") BRKS.box[BRKON] = v > 0 ? v : 0; else BRKS[k] = v > 0 ? Math.round(v) : 3; try { localStorage.setItem("qlc-brk", JSON.stringify(BRKS)); } catch (x) {} brkKey = ""; brkBuild(); brkFit(); });
  (function () { var t0 = store("qlc-brkon"); if (t0 && BRK.some(function (b) { return b[0] === t0; })) brkOpen(t0); })();
  root.querySelectorAll("[data-brk]").forEach(function (b) { b.addEventListener("click", function () { var m = root.querySelector(".qlc-ctm"); if (m) m.hidden = true; brkOpen(b.getAttribute("data-brk")); }); });
  /* navigation buttons like TradingView: zoom out / in, scroll left / right, reset; shown when the mouse is near the bottom of the chart, hidden again by themselves */
  var navb = document.createElement("div"); navb.className = "qlc-navb"; navb.setAttribute("data-m", SET.navB || "hover"); navb.setAttribute("role", "toolbar"); navb.setAttribute("aria-label", "Chart navigation");
  var NVI = { zo: '<path d="M5 12h14"/>', zi: '<path d="M5 12h14M12 5v14"/>', l: '<path d="M14 6l-6 6 6 6"/>', r: '<path d="M10 6l6 6-6 6"/>', rs: '<path d="M6.5 8.5A7 7 0 1 1 5 13"/><path d="M6 4v5h5"/>' };
  navb.innerHTML = [["zo", "Zoom out"], ["zi", "Zoom in"], 0, ["l", "Scroll to the left"], ["r", "Scroll to the right"], 0, ["rs", "Reset chart view"]].map(function (x) { return x ? '<button type="button" data-nv="' + x[0] + '" title="' + x[1] + '" aria-label="' + x[1] + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + NVI[x[0]] + "</svg></button>" : '<i></i>'; }).join("");
  box.appendChild(navb); var nvT = null, nvRep = null;
  function nvShow() { navb.classList.add("on"); clearTimeout(nvT); nvT = setTimeout(function () { if (!navb.matches(":hover")) navb.classList.remove("on"); }, 1800); }
  function nvPos() { var pw = paneW(), ph = paneH(); navb.style.left = (XO() + pw / 2) + "px"; navb.style.top = Math.max(10, ph - 54) + "px"; }
  function nvDo(a) { var ts = chart.timeScale(), bs = ts.options().barSpacing || 6;
    if (a === "zi" || a === "zo") { var nb = Math.max(0.5, Math.min(60, a === "zi" ? bs * 1.25 : bs / 1.25)); ts.applyOptions({ barSpacing: nb }); }
    else if (a === "l" || a === "r") { var vr = ts.getVisibleLogicalRange(), w = vr ? vr.to - vr.from : 60, st = Math.max(1, Math.round(w / 12)); ts.scrollToPosition(ts.scrollPosition() + (a === "r" ? st : -st), false); }
    else if (a === "rs") { resetScales(); ts.applyOptions({ barSpacing: BS0(), rightOffset: +SET.rOff || 12 }); ts.scrollToRealTime(); }
    dirty = true; }
  box.addEventListener("mousemove", function (e) { if (e.pointerType === "touch") return; var r = box.getBoundingClientRect(), y = e.clientY - r.top, ph = paneH(); if (y > ph - 110 && y < ph + 4) { nvPos(); nvShow(); } });
  box.addEventListener("mouseleave", function () { if (!navb.matches(":hover")) navb.classList.remove("on"); });
  navb.addEventListener("mouseenter", function () { clearTimeout(nvT); navb.classList.add("on"); });
  navb.addEventListener("mouseleave", function () { nvShow(); });
  ["pointerdown", "wheel", "dblclick", "contextmenu", "mousemove"].forEach(function (ev) { navb.addEventListener(ev, function (e) { if (ev !== "mousemove") e.stopPropagation(); }, true); });
  navb.addEventListener("pointerdown", function (e) { var b = e.target.closest("button"); if (!b || e.button > 0) return; e.preventDefault(); var a = b.getAttribute("data-nv"); nvDo(a);
    if (a !== "rs") { clearInterval(nvRep); var t0 = setTimeout(function () { nvRep = setInterval(function () { nvDo(a); }, 90); }, 350); var stop = function () { clearTimeout(t0); clearInterval(nvRep); window.removeEventListener("pointerup", stop); window.removeEventListener("pointercancel", stop); }; window.addEventListener("pointerup", stop); window.addEventListener("pointercancel", stop); } }, true);
  navb.addEventListener("keydown", function (e) { var b = e.target.closest("button"); if (b && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); nvDo(b.getAttribute("data-nv")); } });
  navb.addEventListener("focusin", function () { nvPos(); navb.classList.add("on"); });
  /* deep link: chart.html?ind=smc_tm opens the chart with that indicator added (used by the SMC pages) */
  (function () { var k = qs.get("ind"); if (!k || !SDEF[k]) return; setTimeout(function () { if (!STD.some(function (s) { return s.t === k; })) { STD.push(stNew(k)); stRebuild(); } }, 900); })();
  (function frame() {
    if (pending) { pending = false; if (fullNeeded) { fullNeeded = false; fullData(); } else lastUpdate(); quote(); if (!hover) showLegend(); dirty = true; }
    var ta = (tool !== "cursor" || sel >= 0) ? "none" : ""; if (box.style.touchAction !== ta) box.style.touchAction = ta; /* touch: no page scroll while drawing or moving a selected drawing */
    if (!dirty && (drawings.length || temp || shapesOn())) { var vk = viewKey(); if (vk !== lastVk) dirty = true; }
    if (dirty || temp) { dirty = false; lastVk = viewKey(); render(); if (magOn) { if (tcS && TP) magDraw(TP, true); else if (lastQ) magDraw(lastQ); } }
    ftbSync(); if (raw.length && !sym.tv) setHiLo(); if (BRKON) brkTick();
    var lwl = (XO() + 10) + "px"; if (lw.style.left !== lwl) lw.style.left = lwl;
    if (pending === false && raw.length) { var nowS = Date.now(); if (nowS - cdT > 250) { cdT = nowS; countdown(); } }
    requestAnimationFrame(frame);
  })();

  /* ---------- QFT Chart Analyst: rule-based, educational read of the open chart (no AI, no signals) ---------- */
  (function () {
    var AO = false, aLines = [], aCs = null, aKey = "", aLang = "", aRes = null, showLv = store("qlc-anl") !== "0";
    var ap = document.createElement("aside"); ap.className = "qlc-an"; ap.hidden = true; ap.setAttribute("aria-label", "Chart analysis");
    var bodyEl = $(".qlc-body"); bodyEl.insertBefore(ap, bodyEl.querySelector(".qlc-rstrip"));
    var ICO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>';
    var tb = document.createElement("button"); tb.type = "button"; tb.className = "qlc-anb"; tb.title = "Chart analysis (free, educational)"; tb.innerHTML = ICO + "<span>Analysis</span>";
    var iw = $(".qlc-indw"); if (iw && iw.parentNode) iw.parentNode.insertBefore(tb, iw.nextSibling);
    tb.addEventListener("click", function (e) { e.stopPropagation(); show(!AO); });
    var rs = bodyEl.querySelector(".qlc-rstrip"), rb = null;
    if (rs) { rb = document.createElement("button"); rb.type = "button"; rb.setAttribute("data-rs", "an"); rb.title = "Chart analysis"; rb.setAttribute("aria-label", "Chart analysis"); rb.innerHTML = ICO; rs.insertBefore(rb, rs.children[1] || null);
      rb.addEventListener("click", function (e) { e.stopPropagation(); show(!AO); }); }
    window.__qlcAnHide = function () { if (AO) show(false); };
    var st = document.createElement("style");
    st.textContent = "#qlc .qlc-an{width:300px;flex:none;border-left:1px solid var(--line);background:var(--surface);color:var(--ink);display:flex;flex-direction:column;min-height:0;font:400 13px/1.5 var(--f-body)}#qlc .qlc-an[hidden]{display:none}" +
      "#qlc .qlc-anh{display:flex;align-items:center;gap:6px;padding:8px 10px;border-bottom:1px solid var(--line);font-weight:700}#qlc .qlc-anh b{flex:1}#qlc .qlc-anh button{border:0;background:none;color:var(--ink);cursor:pointer;font-size:16px;width:28px;height:28px;border-radius:6px}#qlc .qlc-anh button:hover{background:color-mix(in srgb,var(--gold) 14%,transparent)}" +
      "#qlc .qlc-anc{overflow:auto;padding:10px 12px 14px;flex:1}#qlc .qlc-anc h5{margin:14px 0 4px;font:600 12px/1.25 var(--f-body);letter-spacing:.01em;opacity:.7}#qlc .qlc-anc[dir=rtl] h5{letter-spacing:0;text-transform:none;font-size:13px}" +
      "#qlc .qlc-bias{border-radius:10px;padding:10px 12px;margin:2px 0 6px;background:color-mix(in srgb,var(--ink) 6%,transparent)}#qlc .qlc-bias strong{display:block;font-size:16px}#qlc .qlc-bias.up{background:color-mix(in srgb,#089981 14%,transparent)}#qlc .qlc-bias.up strong{color:#089981}#qlc .qlc-bias.dn{background:color-mix(in srgb,#f23645 12%,transparent)}#qlc .qlc-bias.dn strong{color:#f23645}" +
      "#qlc .qlc-meter{display:flex;gap:3px;margin-top:6px}#qlc .qlc-meter i{flex:1;height:5px;border-radius:3px;background:color-mix(in srgb,var(--ink) 15%,transparent)}#qlc .qlc-meter i.u{background:#089981}#qlc .qlc-meter i.d{background:#f23645}" +
      "#qlc .qlc-anc ul{list-style:none;margin:0;padding:0}#qlc .qlc-anc li{padding:3px 0;display:flex;gap:6px}#qlc .qlc-anc li em{font-style:normal;opacity:.7;flex:none;min-width:24px}#qlc .qlc-anc .num{font-family:var(--f-mono);direction:ltr;unicode-bidi:isolate;font-weight:600}" +
      "#qlc .qlc-lvt{width:100%;border-collapse:collapse;font-size:12.5px}#qlc .qlc-lvt td{padding:3px 2px;border-bottom:1px dashed var(--line)}#qlc .qlc-lvt td:nth-child(2){text-align:right}#qlc .qlc-lvt .r{color:#f23645;font-weight:700}#qlc .qlc-lvt .s{color:#089981;font-weight:700}#qlc .qlc-lvt .p{color:var(--gold);font-weight:700}" +
      "#qlc .qlc-anc p{margin:4px 0}#qlc .qlc-anc a{color:var(--gold)}#qlc .qlc-anf{font-size:11.5px;opacity:.7;margin-top:12px;border-top:1px solid var(--line);padding-top:8px}#qlc .qlc-ant{display:flex;align-items:center;gap:6px;font-size:12.5px;margin:8px 0 2px;cursor:pointer}" +
      "#qlc .qlc-mtt th{font-size:11px;opacity:.6;text-align:start;font-weight:600;padding:2px}#qlc .qlc-mtt td:nth-child(2){text-align:start}#qlc .qlc-area{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:6px 0}#qlc .qlc-area.b{border-color:color-mix(in srgb,#089981 55%,transparent)}#qlc .qlc-area.s{border-color:color-mix(in srgb,#f23645 55%,transparent)}#qlc .qlc-area strong{display:block}#qlc .qlc-area.b strong{color:#089981}#qlc .qlc-area.s strong{color:#f23645}#qlc .qlc-area li{padding:1px 0;font-size:12.5px}#qlc .qlc-stars{color:var(--gold);letter-spacing:1px}" +
      "#qlc .qlc-anb{display:inline-flex;align-items:center;gap:5px}#qlc .qlc-anb svg{width:17px;height:17px}#qlc .qlc-anb.on2{color:var(--gold)}#qlc.qlc-slot .qlc-anb,#qlc.qlc-slot .qlc-an{display:none!important}" +
      "@media (max-width:760px){#qlc .qlc-anb span{display:none}#qlc .qlc-body{position:relative}" +
      /* Qazi 18 Dec 2026: on phones the panel is a bottom sheet (chart with its zones stays visible above) and scrolls inside */
      "#qlc .qlc-an{position:absolute;left:0;right:0;bottom:0;top:42%;z-index:40;width:auto;max-height:none;border-left:0;border-top:2px solid var(--gold);border-radius:14px 14px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.35)}" +
      "#qlc .qlc-anc{min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;touch-action:pan-y}#qlc .qlc-anh{touch-action:none}#qlc.qlc-ano .qlc-favb{display:none!important}}";
    document.head.appendChild(st);

    var TX = {
      en: { title: "Chart analysis", sub: "Free, rule-based · educational", wait: "Waiting for chart data…", few: "Not enough candles yet. Load a few more bars or pick a higher timeframe.", tv: "Analysis works on charts with our own live data (crypto, gold, forex, oil, DXY). This symbol uses the TradingView widget.",
        based: "Based on the last {n} candles of {s} · {tf}", bias: "Overall picture", bu: "Bullish bias", be: "Bearish bias", ne: "Neutral / range", mild: "mild", strong: "strong", votes: "{k} of 5 checks point the same way",
        trend: "Trend (EMA 21 / 50 / 200)", above: "Price is above", below: "Price is below", slopeU: "EMA 50 is rising", slopeD: "EMA 50 is falling", slopeF: "EMA 50 is flat", stack: "EMA 50 is {x} EMA 200", ab: "above", bl: "below", no200: "(not enough bars for EMA 200)",
        struct: "Market structure (SMC)", hhhl: "Higher highs and higher lows (uptrend structure)", lhll: "Lower highs and lower lows (downtrend structure)", mixed: "Mixed swings (no clean structure)",
        ev: "Last {e} {d} at {p}, {b} candles ago (candle body close).", ev1: "Last {e} {d} at {p}, 1 candle ago (candle body close).", ev0: "Last {e} {d} at {p}, on the last closed candle (candle body close).", evNone: "No body-close break of a swing yet in this window.", up: "upward", dn: "downward",
        levels: "Key levels", res: "Resistance", sup: "Support", price: "Price", touch: "{t} touches", touch1: "1 touch", liq: "Liquidity (equal highs / lows)", eqh: "Equal highs near {p}: buy-side liquidity often rests above.", eql: "Equal lows near {p}: sell-side liquidity often rests below.", liqNone: "No clear equal highs or lows nearby.",
        fvg: "Fair value gaps (unfilled)", fvgU: "Bullish FVG below: {a}", fvgD: "Bearish FVG above: {a}", fvgNone: "No unfilled gap near price.",
        mom: "Momentum and volatility", rsi: "RSI(14) = {v}", rsiOb: "overbought zone (above 70)", rsiOs: "oversold zone (below 30)", rsiU: "above 50: buyers have the edge", rsiD: "below 50: sellers have the edge",
        atr: "ATR(14) = {v} per candle", atrX: "Volatility is expanding (ATR {r}× its recent average).", atrC: "Volatility is contracting (ATR {r}× its recent average); a breakout often follows a squeeze.", atrN: "Volatility is normal.",
        scen: "Scenarios to watch (not a signal)", scU: "If a candle body closes above {r}, the next area to watch is {n}.", scD: "If a candle body closes below {s}, the next area to watch is {n}.", scR: "Between {s} and {r} the market can stay in a range; wait for a clear close outside it.",
        risk: "Risk lesson: a stop loss tighter than about 1× ATR ({a}) is often hit by normal noise on this timeframe. Size your lot from the stop distance and risk 1–2% per trade.",
        mtf: "Multi-timeframe ({a} · {b} · {c})", colTf: "TF", colBias: "Bias", colStr: "Structure", colEv: "Last break", bU: "Up", bD: "Down", bN: "Range", sqU: "HH/HL", sqD: "LH/LL", sqM: "Mixed", open: "(open)", mtfLoad: "Loading {t}…", mtfNo: "no data",
        al_uu: "{h} and {c} both point up. Professionals look for buys at demand or in discount, and avoid selling into strength.", al_dd: "{h} and {c} both point down. Professionals look for sells at supply or in premium, and avoid buying into weakness.",
        al_ud: "{c} is falling inside a {h} uptrend: most likely a pullback. Watch {h} demand; a CHoCH up on {l} there would show the pullback ending.", al_du: "{c} is rising inside a {h} downtrend: most likely a pullback. Watch {h} supply; a CHoCH down on {l} there would show the pullback ending.",
        al_h0: "{h} is ranging: work the range edges, or wait for a clear {h} break.", al_mx: "Mixed picture: {h} has a trend but {c} is not with it yet. Wait for {c} to line up with {h}.",
        areas: "Potential buy / sell areas (not a signal)", buyA: "Potential buy area (demand)", sellA: "Potential sell area (supply)", zoneOn: "{t} zone {a}", score: "Confluence {s} / 7",
        w_hb: "{t} trend agrees", w_ha: "against the {t} trend", w_hz: "zone is on the higher timeframe ({t})", w_fr: "fresh: price has not come back yet", w_bo: "the move from it broke structure (BOS)", w_st: "strong departure (big move away)", w_dc: "in the discount half of the range", w_pm: "in the premium half of the range", w_fv: "an unfilled FVG sits next to it",
        inside: "Price is inside this area now.", away: "Price is {d} ATR away.", conf: "{l} confirmation: {k} in this direction, {a} candles ago.", noconf: "No {l} confirmation yet: professionals wait for a {l} CHoCH inside the area before acting.", inval: "The area fails if a candle body closes beyond {p}.",
        noBuy: "No valid demand zone below price right now.", noSell: "No valid supply zone above price right now.", zonesH: "Supply and demand zones", zD: "Demand", zS: "Supply", fresh: "fresh", tested: "tested {n}×",
        pd: "Price is in the {x} of the last 120 candles ({p}%).", pdD: "discount (lower half)", pdP: "premium (upper half)",
        learn: "Learn the concepts", show: "Show levels on chart", refresh: "Refresh", close: "Close",
        disc: "Educational analysis made by fixed rules from price data. It is not financial advice and not a buy or sell signal. Always confirm on your own chart and manage risk.",
        L: [["smc-market-structure-hh-hl-lh-ll-en.html", "Market structure: HH, HL, LH, LL"], ["smc-bos-break-of-structure-en.html", "BOS (break of structure)"], ["smc-choch-change-of-character-en.html", "CHoCH (change of character)"], ["smc-fair-value-gap-fvg-en.html", "Fair value gap (FVG)"], ["smc-equal-highs-lows-trendline-liquidity-en.html", "Equal highs / lows liquidity"], ["smc-order-block-en.html", "Order block and supply / demand"], ["smc-premium-discount-ote-en.html", "Premium and discount"], ["smc-multi-timeframe-structure-en.html", "Multi-timeframe structure"]] },
      ur: { title: "چارٹ اینالیسس", sub: "فری، رولز پر مبنی · تعلیمی", wait: "چارٹ کا ڈیٹا آ رہا ہے…", few: "ابھی کینڈلز کم ہیں۔ بڑا ٹائم فریم منتخب کریں۔", tv: "اینالیسس اُن چارٹس پر چلتا ہے جن کا لائیو ڈیٹا ہمارا اپنا ہے (کرپٹو، گولڈ، فاریکس، آئل، DXY)۔ یہ سمبل ٹریڈنگ ویو وجٹ پر ہے۔",
        based: "{s} · {tf} کی آخری {n} کینڈلز کی بنیاد پر", bias: "مجموعی تصویر", bu: "بُلش بائس", be: "بیئرش بائس", ne: "نیوٹرل / رینج", mild: "ہلکا", strong: "مضبوط", votes: "پانچ میں سے {k} چیکس ایک ہی سمت بتا رہے ہیں",
        trend: "ٹرینڈ (EMA 21 / 50 / 200)", above: "پرائس اوپر ہے:", below: "پرائس نیچے ہے:", slopeU: "EMA 50 اوپر جا رہی ہے", slopeD: "EMA 50 نیچے جا رہی ہے", slopeF: "EMA 50 فلیٹ ہے", stack: "EMA 50، EMA 200 سے {x} ہے", ab: "اوپر", bl: "نیچے", no200: "(EMA 200 کے لیے کینڈلز کم ہیں)",
        struct: "مارکیٹ سٹرکچر (SMC)", hhhl: "ہائر ہائی اور ہائر لو (اَپ ٹرینڈ سٹرکچر)", lhll: "لوئر ہائی اور لوئر لو (ڈاؤن ٹرینڈ سٹرکچر)", mixed: "سوِنگز ملی جلی ہیں (سٹرکچر صاف نہیں)",
        ev: "آخری {e} ({d}) لیول {p} پر، {b} کینڈلز پہلے (کینڈل باڈی کلوز)۔", evNone: "اس حصے میں ابھی کسی سوِنگ کا باڈی کلوز بریک نہیں ہوا۔", up: "اوپر کی طرف", dn: "نیچے کی طرف",
        levels: "اہم لیولز", res: "ریزسٹنس", sup: "سپورٹ", price: "پرائس", touch: "{t} ٹچ", liq: "لیکویڈیٹی (ایکول ہائیز / لوز)", eqh: "ایکول ہائیز تقریباً {p} پر: ان کے اوپر بائے سائیڈ لیکویڈیٹی ہوتی ہے۔", eql: "ایکول لوز تقریباً {p} پر: ان کے نیچے سیل سائیڈ لیکویڈیٹی ہوتی ہے۔", liqNone: "قریب کوئی واضح ایکول ہائی یا لو نہیں۔",
        fvg: "فیئر ویلیو گیپ (جو ابھی بھرے نہیں)", fvgU: "نیچے بُلش FVG: {a}", fvgD: "اوپر بیئرش FVG: {a}", fvgNone: "پرائس کے قریب کوئی کھلا گیپ نہیں۔",
        mom: "مومینٹم اور والیٹیلیٹی", rsi: "RSI(14) = {v}", rsiOb: "اوور باٹ زون (70 سے اوپر)", rsiOs: "اوور سولڈ زون (30 سے نیچے)", rsiU: "50 سے اوپر: بائرز کا زور ہے", rsiD: "50 سے نیچے: سیلرز کا زور ہے",
        atr: "ATR(14) = {v} فی کینڈل", atrX: "والیٹیلیٹی بڑھ رہی ہے (ATR اپنی حالیہ اوسط کا {r} گنا)۔", atrC: "والیٹیلیٹی کم ہو رہی ہے (ATR اپنی اوسط کا {r} گنا)؛ ایسی خاموشی کے بعد اکثر بریک آؤٹ آتا ہے۔", atrN: "والیٹیلیٹی نارمل ہے۔",
        scen: "دیکھنے والے منظرنامے (سگنل نہیں)", scU: "اگر کوئی کینڈل باڈی {r} کے اوپر کلوز کرے تو اگلا دیکھنے والا ایریا {n} ہے۔", scD: "اگر کوئی کینڈل باڈی {s} کے نیچے کلوز کرے تو اگلا دیکھنے والا ایریا {n} ہے۔", scR: "{s} اور {r} کے درمیان مارکیٹ رینج میں رہ سکتی ہے؛ باہر واضح کلوز کا انتظار کریں۔",
        risk: "رسک کا سبق: اس ٹائم فریم پر تقریباً 1× ATR ({a}) سے چھوٹا سٹاپ لاس عام ہلچل میں ہی لگ جاتا ہے۔ لاٹ سائز سٹاپ کے فاصلے سے نکالیں اور ہر ٹریڈ پر 1–2% رسک رکھیں۔",
        mtf: "ملٹی ٹائم فریم ({a} · {b} · {c})", colTf: "ٹائم فریم", colBias: "بائس", colStr: "سٹرکچر", colEv: "آخری بریک", bU: "اپ", bD: "ڈاؤن", bN: "رینج", sqU: "HH/HL", sqD: "LH/LL", sqM: "ملا جلا", open: "(کھلا)", mtfLoad: "{t} آ رہا ہے…", mtfNo: "ڈیٹا نہیں",
        al_uu: "دونوں ٹائم فریم {h} اور {c} اپ ٹرینڈ دکھا رہے ہیں۔ پروفیشنل ٹریڈرز ڈیمانڈ زون یا ڈسکاؤنٹ میں بائے کے مواقع دیکھتے ہیں، اور مضبوطی میں سیل نہیں کرتے۔", al_dd: "دونوں ٹائم فریم {h} اور {c} ڈاؤن ٹرینڈ دکھا رہے ہیں۔ پروفیشنل ٹریڈرز سپلائی زون یا پریمیم میں سیل کے مواقع دیکھتے ہیں، اور کمزوری میں بائے نہیں کرتے۔",
        al_ud: "بڑے ٹائم فریم {h} کے اپ ٹرینڈ میں {c} نیچے آ رہا ہے: زیادہ امکان ہے کہ یہ پُل بیک ہے۔ {h} کا ڈیمانڈ زون دیکھیں؛ وہاں {l} پر اوپر کا CHoCH بتائے گا کہ پُل بیک ختم ہو رہا ہے۔", al_du: "بڑے ٹائم فریم {h} کے ڈاؤن ٹرینڈ میں {c} اوپر جا رہا ہے: زیادہ امکان ہے کہ یہ پُل بیک ہے۔ {h} کا سپلائی زون دیکھیں؛ وہاں {l} پر نیچے کا CHoCH بتائے گا کہ پُل بیک ختم ہو رہا ہے۔",
        al_h0: "بڑا ٹائم فریم {h} رینج میں ہے: رینج کے کناروں پر کام کریں، یا {h} کے واضح بریک کا انتظار کریں۔", al_mx: "تصویر ملی جلی ہے: {h} میں ٹرینڈ ہے لیکن {c} ابھی اس کے ساتھ نہیں۔ {c} کے {h} کی سمت میں آنے کا انتظار کریں۔",
        areas: "ممکنہ بائے / سیل ایریاز (سگنل نہیں)", buyA: "ممکنہ بائے ایریا (ڈیمانڈ)", sellA: "ممکنہ سیل ایریا (سپلائی)", zoneOn: "زون ({t}): {a}", score: "کنفلوئنس {s} / 7",
        w_hb: "{t} کا ٹرینڈ ساتھ ہے", w_ha: "{t} کے ٹرینڈ کے خلاف ہے", w_hz: "زون بڑے ٹائم فریم ({t}) کا ہے", w_fr: "فریش: پرائس ابھی واپس نہیں آئی", w_bo: "یہاں سے موو نے سٹرکچر بریک کیا (BOS)", w_st: "زون سے بڑی موومنٹ کے ساتھ دور گئی", w_dc: "رینج کے ڈسکاؤنٹ (نچلے) حصے میں ہے", w_pm: "رینج کے پریمیم (اوپری) حصے میں ہے", w_fv: "ساتھ ایک کھلا FVG موجود ہے",
        inside: "پرائس اس وقت اسی ایریا کے اندر ہے۔", away: "پرائس یہاں سے {d} ATR دور ہے۔", conf: "چھوٹے ٹائم فریم ({l}) پر کنفرمیشن: اسی سمت میں {k}، {a} کینڈلز پہلے۔", noconf: "چھوٹے ٹائم فریم ({l}) پر ابھی کنفرمیشن نہیں: پروفیشنل ٹریڈرز ایریا کے اندر {l} پر CHoCH کا انتظار کرتے ہیں۔", inval: "اگر کوئی کینڈل باڈی {p} سے آگے کلوز کرے تو یہ ایریا فیل ہو جاتا ہے۔",
        noBuy: "اس وقت پرائس کے نیچے کوئی درست ڈیمانڈ زون نہیں۔", noSell: "اس وقت پرائس کے اوپر کوئی درست سپلائی زون نہیں۔", zonesH: "سپلائی اور ڈیمانڈ زونز", zD: "ڈیمانڈ", zS: "سپلائی", fresh: "فریش", tested: "{n} بار ٹیسٹ",
        pd: "پرائس پچھلی 120 کینڈلز کی رینج کے {x} میں ہے ({p}%)۔", pdD: "ڈسکاؤنٹ (نچلے حصے)", pdP: "پریمیم (اوپری حصے)",
        learn: "یہ کانسیپٹس سیکھیں", show: "لیولز چارٹ پر دکھائیں", refresh: "ریفریش", close: "بند کریں",
        disc: "یہ تعلیمی اینالیسس پرائس ڈیٹا سے مقررہ رولز کے ذریعے بنا ہے۔ یہ فنانشل ایڈوائس یا بائے/سیل سگنل نہیں۔ ہمیشہ اپنے چارٹ پر خود کنفرم کریں اور رسک مینج کریں۔",
        L: [["smc-market-structure-hh-hl-lh-ll.html", "مارکیٹ سٹرکچر: HH, HL, LH, LL"], ["smc-bos-break-of-structure.html", "BOS (بریک آف سٹرکچر)"], ["smc-choch-change-of-character.html", "CHoCH (چینج آف کیریکٹر)"], ["smc-fair-value-gap-fvg.html", "فیئر ویلیو گیپ (FVG)"], ["smc-equal-highs-lows-trendline-liquidity.html", "ایکول ہائیز / لوز لیکویڈیٹی"], ["smc-order-block.html", "آرڈر بلاک اور سپلائی / ڈیمانڈ"], ["smc-premium-discount-ote.html", "پریمیم اور ڈسکاؤنٹ"], ["smc-multi-timeframe-structure.html", "ملٹی ٹائم فریم سٹرکچر"]] }
    };
    function T(k, o) { var L0 = TX[lang === "ur" ? "ur" : "en"], s = L0[k] != null ? L0[k] : TX.en[k]; if (o) Object.keys(o).forEach(function (x) { s = s.split("{" + x + "}").join(o[x]); }); return s; }
    function N(p) { return '<span class="num">' + fmt(p) + "</span>"; }
    function RG(a, b) { return '<span class="num">' + fmt(Math.min(a, b)) + " – " + fmt(Math.max(a, b)) + "</span>"; }

    function show(on) {
      if (on && root.classList.contains("qlc-slot")) return;
      AO = on; ap.hidden = !on; root.classList.toggle("qlc-ano", on); tb.classList.toggle("on2", on); if (rb) rb.classList.toggle("on2", on);
      if (on) { if (typeof wlOpen !== "undefined" && wlOpen) wlToggle(false); aKey = ""; tick(); } else clearLines();
      dirty = true;
    }
    function clearLines() { if (aCs) aLines.forEach(function (l) { try { aCs.removePriceLine(l); } catch (e) {} }); aLines = []; aCs = null; if (anZ) { anZ = null; dirty = true; } }
    function drawLines() {
      clearLines(); if (!showLv || !aRes || !cs) return; aCs = cs;
      function L(p, c, ttl, ls) { aLines.push(cs.createPriceLine({ price: p + off, color: c, lineStyle: ls, lineWidth: 1, axisLabelVisible: true, title: ttl })); }
      if (aRes.R[0]) L(aRes.R[0].p, "#f23645", "R1", 2); if (aRes.S[0]) L(aRes.S[0].p, "#089981", "S1", 2);
      if (aRes.eqh) L(aRes.eqh, "#f5a623", "EQH", 3); if (aRes.eql) L(aRes.eql, "#f5a623", "EQL", 3);
      /* zones as boxes on the chart: higher timeframe first, then the open timeframe where it does not overlap */
      var Zs = [], M = aRes.M, hr = M && M.tri[0] !== tf[0] ? M.res[0] : null;
      function add(z, l, h) { if (Zs.some(function (q) { return q.d === z.d && z.bot < q.top && z.top > q.bot; })) return;
        var pot = (aRes.buy && aRes.buy.z === z) || (aRes.sell && aRes.sell.z === z);
        Zs.push({ d: z.d, top: z.top, bot: z.bot, t: z.t, h: h, pot: pot, lbl: l + " " + (z.d > 0 ? T("zD") : T("zS")) + (pot ? " · " + T(z.d > 0 ? "buyA" : "sellA") : "") }); }
      if (hr) hr.dz.concat(hr.sz).forEach(function (z) { add(z, lab(M.tri[0]), 1); });
      aRes.dz.concat(aRes.sz).forEach(function (z) { add(z, tf[2], 0); });
      anZ = Zs; dirty = true;
    }

    /* three timeframes for the open one: [higher, middle, lower]; the open timeframe is one of them */
    var TRI = { "1m": ["15m", "5m", "1m"], "3m": ["15m", "3m", "1m"], "5m": ["15m", "5m", "1m"], "15m": ["1h", "15m", "5m"], "30m": ["4h", "30m", "5m"], "1h": ["4h", "1h", "15m"], "2h": ["1d", "2h", "30m"],
      "4h": ["1d", "4h", "1h"], "6h": ["1d", "6h", "1h"], "8h": ["1d", "8h", "1h"], "12h": ["1d", "12h", "4h"], "1d": ["1w", "1d", "4h"], "3d": ["1w", "3d", "1d"], "1w": ["1M", "1w", "1d"] };
    function triad() { var id = tf[0]; if (TRI[id]) return TRI[id]; var s = tf[1];
      if (s < 60) return ["5m", "1m", id]; if (tf[4] || s >= 2629800) return [id, "1w", "1d"];
      var best = null; Object.keys(TRI).forEach(function (k) { var T0 = TFS.filter(function (x) { return x[0] === k; })[0]; if (T0 && (!best || Math.abs(Math.log(T0[1] / s)) < Math.abs(Math.log(best[1] / s)))) best = T0; });
      var t3 = TRI[best[0]].slice(); t3[1] = id; return t3; }
    function tfo(id) { return TFS.filter(function (x) { return x[0] === id; })[0]; }
    function lab(id) { var T0 = tfo(id); return T0 ? T0[2] : id; }

    /* other timeframes are fetched from the same feed as the chart (same price offset), kept for 1-5 minutes */
    var MTF = {}, busy = {};
    function mtfKey(id) { return sym.id + "|" + (sym.bin || sym.der || "") + "|" + id; }
    function mtfGet(id) { var c = MTF[mtfKey(id)], T0 = tfo(id); if (!T0) return null; var age = T0[1] < 3600 ? 60000 : 300000;
      if ((!c || Date.now() - c.t > age) && !busy[mtfKey(id)]) mtfFetch(id); return c ? c.b : null; }
    function mtfDone(k, b) { busy[k] = 0; if (b && b.length) MTF[k] = { t: Date.now(), b: b }; else if (!MTF[k]) MTF[k] = { t: Date.now() - 50000, b: [] }; if (AO) run(); }
    function aggBy(list, T0) { var out = [], sec = T0[1];
      function key(t) { if (T0[4]) { var d = new Date(t * 1000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1) / 1000; } if (T0[0] === "1w") return Math.floor((t - 345600) / 604800) * 604800 + 345600; return Math.floor(t / sec) * sec; }
      list.forEach(function (c) { var k = key(c.time), l = out[out.length - 1]; if (l && l.time === k) { l.high = Math.max(l.high, c.high); l.low = Math.min(l.low, c.low); l.close = c.close; } else out.push({ time: k, open: c.open, high: c.high, low: c.low, close: c.close }); });
      return out; }
    function mtfFetch(id) { var k = mtfKey(id), T0 = tfo(id); if (!T0 || sym.tv || sym.calc) return; busy[k] = 1;
      if (sym.der) { var g = 60; GRAN.forEach(function (x) { if (x <= Math.min(T0[1], 86400) && Math.min(T0[1], 86400) % x === 0) g = x; });
        var cnt = Math.min(5000, Math.ceil(400 * (T0[4] ? 31 : T0[1] / g))), w, done = false;
        var fin = function (b) { if (done) return; done = true; try { w.close(); } catch (e) {} mtfDone(k, b); };
        try { w = new WebSocket(DWS); } catch (e) { return mtfDone(k, null); }
        setTimeout(function () { fin(null); }, 15000);
        w.onopen = function () { w.send(JSON.stringify({ ticks_history: sym.der, style: "candles", granularity: g, count: cnt, end: "latest", adjust_start_time: 1 })); };
        w.onmessage = function (e) { var d = JSON.parse(e.data); if (d.msg_type !== "candles") return fin(null);
          fin(aggBy((d.candles || []).map(function (c) { return { time: +c.epoch, open: +c.open, high: +c.high, low: +c.low, close: +c.close }; }), T0)); };
        w.onerror = function () { fin(null); }; return; }
      if (!sym.bin) return mtfDone(k, null);
      rest("/api/v3/klines?symbol=" + sym.bin + "&interval=" + T0[3] + "&limit=500").then(function (rows) {
        mtfDone(k, rows.map(function (r) { return { time: Math.floor(r[0] / 1000), open: +r[1], high: +r[2], low: +r[3], close: +r[4] }; })); }, function () { mtfDone(k, null); }); }

    /* supply and demand: base (1-3 small candles) followed by an impulsive leg of at least 1.5 ATR; kept while no candle has closed through it and it has been revisited at most twice */
    function zones(B, atrA, evs) { var n = B.length, out = [];
      for (var i = 4; i < n - 1; i++) { var a = atrA[i - 1] || atrA[i]; if (!a) continue;
        var b = B[i], body = b.close - b.open, rng = b.high - b.low, dir = body > 0 ? 1 : -1;
        if (Math.abs(body) < 0.8 * a || Math.abs(body) < 0.55 * rng) continue;
        var e = i; while (e + 1 < n && e - i < 2 && (B[e + 1].close - B[e + 1].open) * dir > 0) e++;
        var move = (B[e].close - B[i].open) * dir; if (move < 1.5 * a) continue;
        var j = i - 1; while (j >= i - 3 && j >= 0 && Math.abs(B[j].close - B[j].open) <= 0.5 * a) j--;
        var bs = Math.min(j + 1, i - 1); if (bs === i - 1 && (B[i - 1].close - B[i - 1].open) * dir > 0.8 * a) continue;
        var lo = Infinity, hi = -Infinity, bt = -Infinity, bb = Infinity, k;
        for (k = bs; k <= i - 1; k++) { lo = Math.min(lo, B[k].low); hi = Math.max(hi, B[k].high); bt = Math.max(bt, B[k].open, B[k].close); bb = Math.min(bb, B[k].open, B[k].close); }
        var z = dir > 0 ? { d: 1, top: bt, bot: lo } : { d: -1, top: hi, bot: bb };
        if (z.top - z.bot < 0.15 * a) { if (dir > 0) z.top = hi; else z.bot = lo; }
        if (z.top - z.bot > 2.5 * a) continue;
        z.t = B[bs].time; z.i = bs; z.str = move / a;
        z.bos = evs.some(function (ev) { return ev.d === dir && ev.i >= i && ev.i <= e + 3; });
        var tests = 0, inT = false, broken = false;
        for (k = e + 1; k < n; k++) { var c = B[k], tch;
          if (dir > 0) { if (k < n - 1 && c.close < z.bot) { broken = true; break; } tch = c.low <= z.top; } else { if (k < n - 1 && c.close > z.top) { broken = true; break; } tch = c.high >= z.bot; }
          if (tch && !inT) tests++; inT = tch; }
        if (broken || tests > 2) continue;
        z.tests = tests; out.push(z); i = e; }
      out.sort(function (x, y) { return y.i - x.i; });
      var keep = []; out.forEach(function (z) { if (!keep.some(function (q) { return q.d === z.d && z.bot < q.top && z.top > q.bot; })) keep.push(z); });
      return keep; }

    function core(Bin) {
      var B = Bin.slice(-600), n = B.length; if (n < 60) return null;
      var C = B.map(function (b) { return b.close; }), H = B.map(function (b) { return b.high; }), Lw = B.map(function (b) { return b.low; });
      var e21 = A_ema(C, 21), e50 = A_ema(C, 50), e200 = n >= 220 ? A_ema(C, 200) : null, rsi = A_rsi(C, 14);
      var tr = H.map(function (h, i) { return i ? Math.max(h - Lw[i], Math.abs(h - C[i - 1]), Math.abs(Lw[i] - C[i - 1])) : h - Lw[i]; }), atrA = A_rma(tr, 14);
      var last = n - 1, px = C[last], atr = atrA[last] || (H[last] - Lw[last]) || px * 0.001;
      var aw = atrA.slice(-60, -10).filter(function (v) { return v != null; }), atrAvg = aw.length ? aw.reduce(function (a, b) { return a + b; }, 0) / aw.length : atr, atrR = atr / atrAvg;
      var K = 3, SW = [], i, j, z;
      for (i = K; i < n - K; i++) { var isH = true, isL = true;
        for (j = 1; j <= K; j++) { if (!(H[i] > H[i - j] && H[i] >= H[i + j])) isH = false; if (!(Lw[i] < Lw[i - j] && Lw[i] <= Lw[i + j])) isL = false; }
        if (isH) SW.push({ i: i, p: H[i], h: 1 }); if (isL) SW.push({ i: i, p: Lw[i], h: 0 }); }
      var state = 0, lH = null, lL = null, evs = [], si = 0;
      for (i = 0; i < n - 1; i++) {
        while (si < SW.length && SW[si].i + K <= i) { if (SW[si].h) lH = { p: SW[si].p, used: false }; else lL = { p: SW[si].p, used: false }; si++; }
        if (lH && !lH.used && C[i] > lH.p) { evs.push({ k: state === -1 ? "CHoCH" : "BOS", d: 1, p: lH.p, i: i }); state = 1; lH.used = true; }
        if (lL && !lL.used && C[i] < lL.p) { evs.push({ k: state === 1 ? "CHoCH" : "BOS", d: -1, p: lL.p, i: i }); state = -1; lL.used = true; }
      }
      var hs = SW.filter(function (s) { return s.h; }), ls = SW.filter(function (s) { return !s.h; }), seq = 0;
      if (hs.length >= 2 && ls.length >= 2) { var hh = hs[hs.length - 1].p > hs[hs.length - 2].p, hl = ls[ls.length - 1].p > ls[ls.length - 2].p; seq = hh && hl ? 1 : !hh && !hl ? -1 : 0; }
      var pts = SW.filter(function (s) { return s.i > n - 400; }).map(function (s) { return { p: s.p, i: s.i }; }).sort(function (a, b) { return a.p - b.p; }), cl = [];
      pts.forEach(function (q) { var c = cl[cl.length - 1]; if (c && q.p - c.loP <= atr * 0.6) { c.sum += q.p; c.t++; c.last = Math.max(c.last, q.i); } else cl.push({ sum: q.p, t: 1, loP: q.p, last: q.i }); });
      cl.forEach(function (c) { c.p = c.sum / c.t; });
      var R = cl.filter(function (c) { return c.p > px + atr * 0.15; }).sort(function (a, b) { return a.p - b.p; }).slice(0, 3);
      var S = cl.filter(function (c) { return c.p < px - atr * 0.15; }).sort(function (a, b) { return b.p - a.p; }).slice(0, 3);
      function eq(list, up) { var best = null; for (var a = list.length - 1; a >= Math.max(1, list.length - 10); a--) for (var b = a - 1; b >= Math.max(0, list.length - 12); b--) {
          if (Math.abs(list[a].p - list[b].p) <= atr * 0.15) { var lvl = up ? Math.max(list[a].p, list[b].p) : Math.min(list[a].p, list[b].p), ok = true;
            for (var q = list[a].i + 1; q < n; q++) if (up ? C[q] > lvl : C[q] < lvl) { ok = false; break; }
            if (ok && (up ? lvl > px : lvl < px) && (!best || Math.abs(lvl - px) < Math.abs(best - px))) best = lvl; } } return best; }
      var eqh = eq(hs, true), eql = eq(ls, false), fU = null, fD = null;
      for (i = Math.max(2, n - 150); i < n; i++) {
        if (Lw[i] > H[i - 2] && Lw[i] - H[i - 2] > atr * 0.2) { var top = Lw[i], bot = H[i - 2], fill = false; for (z = i + 1; z < n; z++) if (Lw[z] <= bot) { fill = true; break; }
          if (!fill && top < px) { var mn = top; for (z = i + 1; z < n; z++) mn = Math.min(mn, Lw[z]); fU = { a: bot, b: Math.min(top, mn) }; } }
        if (H[i] < Lw[i - 2] && Lw[i - 2] - H[i] > atr * 0.2) { var bt = H[i], tp = Lw[i - 2], fl = false; for (z = i + 1; z < n; z++) if (H[z] >= tp) { fl = true; break; }
          if (!fl && bt > px) { var mx = bt; for (z = i + 1; z < n; z++) mx = Math.max(mx, H[z]); fD = { a: Math.max(bt, mx), b: tp }; } }
      }
      /* dealing range of the last 120 candles: below the middle = discount, above = premium */
      var rH = Math.max.apply(null, H.slice(-120)), rL = Math.min.apply(null, Lw.slice(-120)), pos = rH > rL ? (px - rL) / (rH - rL) : 0.5;
      var e50n = e50[last], e50o = e50[last - 10], slope = e50o ? (e50n - e50o) / atr : 0, v = [];
      v.push(px > e50n ? 1 : -1);
      v.push(e200 ? (e50n > e200[last] ? 1 : -1) : (e21[last] > e50n ? 1 : -1));
      v.push(slope > 0.3 ? 1 : slope < -0.3 ? -1 : 0);
      v.push(state || seq);
      v.push(rsi[last] > 55 ? 1 : rsi[last] < 45 ? -1 : 0);
      var sc = v.reduce(function (a, b) { return a + b; }, 0), k = Math.max(v.filter(function (x) { return x > 0; }).length, v.filter(function (x) { return x < 0; }).length);
      var Z = zones(B, atrA, evs);
      return { n: n, px: px, atr: atr, atrR: atrR, e21: e21[last], e50: e50n, e200: e200 ? e200[last] : null, slope: slope, rsi: rsi[last], seq: seq, ev: evs[evs.length - 1] || null, evAgo: evs.length ? last - 1 - evs[evs.length - 1].i : 0,
        R: R, S: S, eqh: eqh, eql: eql, fU: fU, fD: fD, votes: v, sc: sc, k: k, bias: sc >= 2 ? 1 : sc <= -2 ? -1 : 0, rH: rH, rL: rL, pos: pos,
        dz: Z.filter(function (q) { return q.d > 0 && q.bot < px; }).sort(function (a, b) { return b.top - a.top; }).slice(0, 2),
        sz: Z.filter(function (q) { return q.d < 0 && q.top > px; }).sort(function (a, b) { return a.bot - b.bot; }).slice(0, 2) };
    }

    /* the best buy area (demand) and sell area (supply), scored by confluence across the three timeframes */
    function pick(side, cur, htf, ltf, tri) {
      var cands = [];
      (side > 0 ? cur.dz : cur.sz).forEach(function (z) { cands.push({ z: z, tf: tf[0] }); });
      if (htf) (side > 0 ? htf.dz : htf.sz).forEach(function (z) { cands.push({ z: z, tf: tri[0], h: 1 }); });
      var best = null;
      cands.forEach(function (c) { var z = c.z, why = [], s = 0, mid = (z.top + z.bot) / 2;
        if (htf && htf.bias === side) { s++; why.push(["hb", lab(tri[0])]); } else if (htf && htf.bias === -side) { s--; why.push(["ha", lab(tri[0])]); }
        if (c.h) { s++; why.push(["hz", lab(tri[0])]); }
        if (!z.tests) { s++; why.push(["fr"]); }
        if (z.bos) { s++; why.push(["bo"]); }
        if (z.str >= 2.5) { s++; why.push(["st"]); }
        if (side > 0 ? mid < cur.rL + (cur.rH - cur.rL) * 0.5 : mid > cur.rL + (cur.rH - cur.rL) * 0.5) { s++; why.push([side > 0 ? "dc" : "pm"]); }
        var f = side > 0 ? cur.fU : cur.fD; if (f && Math.min(f.a, f.b) <= z.top + cur.atr * 0.5 && Math.max(f.a, f.b) >= z.bot - cur.atr * 0.5) { s++; why.push(["fv"]); }
        var dist = side > 0 ? cur.px - z.top : z.bot - cur.px, inside = cur.px <= z.top && cur.px >= z.bot;
        var o = { z: z, tf: c.tf, h: c.h, s: s, why: why, inside: inside, dist: Math.max(0, dist) / cur.atr };
        if (!best || o.s > best.s || (o.s === best.s && o.dist < best.dist)) best = o; });
      if (best && ltf && ltf.ev && ltf.ev.d === side && ltf.evAgo <= 30) best.conf = { k: ltf.ev.k, ago: ltf.evAgo };
      return best; }

    function html(r) {
      var dir = lang === "ur" ? "rtl" : "ltr", o = [];
      o.push('<p style="opacity:.7;font-size:12px">' + T("based", { n: r.n, s: sym.id, tf: tf[2] }) + "</p>");
      var cls = r.sc >= 2 ? "up" : r.sc <= -2 ? "dn" : "", lbl = r.sc >= 2 ? T("bu") : r.sc <= -2 ? T("be") : T("ne");
      if (cls) lbl += " (" + (Math.abs(r.sc) >= 3 ? T("strong") : T("mild")) + ")";
      o.push("<h5>" + T("bias") + '</h5><div class="qlc-bias ' + cls + '"><strong>' + lbl + "</strong>" + T("votes", { k: r.k }) + '<div class="qlc-meter">' + r.votes.map(function (x) { return "<i class=" + (x > 0 ? "u" : x < 0 ? "d" : "") + "></i>"; }).join("") + "</div></div>");
      if (r.M) o.push(mtfHtml(r));
      o.push(areaHtml(r));
      var tl = [];
      tl.push((r.px > r.e21 ? T("above") : T("below")) + " EMA 21 " + N(r.e21 + off));
      tl.push((r.px > r.e50 ? T("above") : T("below")) + " EMA 50 " + N(r.e50 + off));
      tl.push(r.slope > 0.3 ? T("slopeU") : r.slope < -0.3 ? T("slopeD") : T("slopeF"));
      tl.push(r.e200 != null ? T("stack", { x: r.e50 > r.e200 ? T("ab") : T("bl") }) + " " + N(r.e200 + off) : T("no200"));
      o.push("<h5>" + T("trend") + "</h5><ul>" + tl.map(function (x) { return "<li>• <span>" + x + "</span></li>"; }).join("") + "</ul>");
      o.push("<h5>" + T("zonesH") + "</h5>" + zoneList(r));
      o.push("<h5>" + T("struct") + "</h5><p>" + (r.seq > 0 ? T("hhhl") : r.seq < 0 ? T("lhll") : T("mixed")) + "</p><p>" +
        (r.ev ? T(lang === "ur" || r.evAgo > 1 ? "ev" : "ev" + r.evAgo, { e: "<b>" + r.ev.k + "</b>", d: r.ev.d > 0 ? T("up") : T("dn"), p: N(r.ev.p + off), b: r.evAgo }) : T("evNone")) + "</p>");
      var rows = [];
      r.R.slice().reverse().forEach(function (l, i, a) { rows.push('<tr><td class="r">R' + (a.length - i) + " · " + T("res") + "</td><td>" + N(l.p + off) + ' <small style="opacity:.6">' + (l.t === 1 && lang !== "ur" ? T("touch1") : T("touch", { t: l.t })) + "</small></td></tr>"); });
      rows.push('<tr><td class="p">' + T("price") + "</td><td>" + N(r.px + off) + "</td></tr>");
      r.S.forEach(function (l, i) { rows.push('<tr><td class="s">S' + (i + 1) + " · " + T("sup") + "</td><td>" + N(l.p + off) + ' <small style="opacity:.6">' + (l.t === 1 && lang !== "ur" ? T("touch1") : T("touch", { t: l.t })) + "</small></td></tr>"); });
      o.push("<h5>" + T("levels") + '</h5><table class="qlc-lvt">' + rows.join("") + "</table>");
      o.push('<label class="qlc-ant"><input type="checkbox" data-an="lv"' + (showLv ? " checked" : "") + "> " + T("show") + "</label>");
      var lq = []; if (r.eqh) lq.push(T("eqh", { p: N(r.eqh + off) })); if (r.eql) lq.push(T("eql", { p: N(r.eql + off) }));
      o.push("<h5>" + T("liq") + "</h5><p>" + (lq.length ? lq.join("</p><p>") : T("liqNone")) + "</p>");
      var fv = []; if (r.fD) fv.push(T("fvgD", { a: RG(r.fD.a + off, r.fD.b + off) })); if (r.fU) fv.push(T("fvgU", { a: RG(r.fU.a + off, r.fU.b + off) }));
      o.push("<h5>" + T("fvg") + "</h5><p>" + (fv.length ? fv.join("</p><p>") : T("fvgNone")) + "</p>");
      var rz = r.rsi > 70 ? T("rsiOb") : r.rsi < 30 ? T("rsiOs") : r.rsi >= 50 ? T("rsiU") : T("rsiD");
      o.push("<h5>" + T("mom") + "</h5><p>" + T("rsi", { v: '<span class="num">' + r.rsi.toFixed(1) + "</span>" }) + ": " + rz + "</p><p>" + T("atr", { v: N(r.atr) }) + "</p><p>" +
        (r.atrR > 1.3 ? T("atrX", { r: '<span class="num">' + r.atrR.toFixed(2) + "</span>" }) : r.atrR < 0.75 ? T("atrC", { r: '<span class="num">' + r.atrR.toFixed(2) + "</span>" }) : T("atrN")) + "</p>");
      var sc = [];
      if (r.R[0]) sc.push(T("scU", { r: N(r.R[0].p + off), n: r.R[1] ? N(r.R[1].p + off) : r.eqh ? N(r.eqh + off) : "—" }));
      if (r.S[0]) sc.push(T("scD", { s: N(r.S[0].p + off), n: r.S[1] ? N(r.S[1].p + off) : r.eql ? N(r.eql + off) : "—" }));
      if (r.R[0] && r.S[0]) sc.push(T("scR", { s: N(r.S[0].p + off), r: N(r.R[0].p + off) }));
      o.push("<h5>" + T("scen") + "</h5><ul>" + sc.map(function (x) { return "<li>• <span>" + x + "</span></li>"; }).join("") + "</ul><p>" + T("risk", { a: N(r.atr) }) + "</p>");
      o.push("<h5>" + T("learn") + "</h5><ul>" + T("L").map(function (l) { return '<li>• <a href="/' + l[0] + '" target="_blank" rel="noopener">' + l[1] + "</a></li>"; }).join("") + "</ul>");
      o.push('<p class="qlc-anf">' + T("disc") + "</p>");
      return '<div class="qlc-anc" dir="' + dir + '">' + o.join("") + "</div>";
    }

    function bl(b) { return b > 0 ? '<b style="color:#089981">' + T("bU") + "</b>" : b < 0 ? '<b style="color:#f23645">' + T("bD") + "</b>" : "<b>" + T("bN") + "</b>"; }
    function mtfHtml(r) { var M = r.M, tri = M.tri, rows = tri.map(function (id, x) { var c = M.res[x];
        if (!c) return "<tr><td><b>" + lab(id) + "</b></td><td colspan=3 style='opacity:.6'>" + (M.miss[x] ? T("mtfNo") : T("mtfLoad", { t: lab(id) })) + "</td></tr>";
        return "<tr><td><b>" + lab(id) + "</b>" + (id === tf[0] ? ' <small style="opacity:.6">' + T("open") + "</small>" : "") + "</td><td>" + bl(c.bias) + "</td><td>" + (c.seq > 0 ? T("sqU") : c.seq < 0 ? T("sqD") : T("sqM")) + "</td><td>" +
          (c.ev ? (c.ev.k + (c.ev.d > 0 ? " ▲" : " ▼")) : "–") + "</td></tr>"; });
      var h = M.res[0], c0 = M.res[1], l0 = M.res[2], msg = "", P0 = { h: lab(tri[0]), c: lab(tri[1]), l: lab(tri[2]) };
      if (h && c0) { msg = h.bias > 0 && c0.bias > 0 ? T("al_uu", P0) : h.bias < 0 && c0.bias < 0 ? T("al_dd", P0) : h.bias > 0 && c0.bias < 0 ? T("al_ud", P0) : h.bias < 0 && c0.bias > 0 ? T("al_du", P0) : h.bias === 0 ? T("al_h0", P0) : T("al_mx", P0); }
      return "<h5>" + T("mtf", { a: P0.h, b: P0.c, c: P0.l }) + '</h5><table class="qlc-lvt qlc-mtt"><tr><th>' + T("colTf") + "</th><th>" + T("colBias") + "</th><th>" + T("colStr") + "</th><th>" + T("colEv") + "</th></tr>" + rows.join("") + "</table>" + (msg ? "<p>" + msg + "</p>" : ""); }
    function areaOne(a, side, r) { if (!a) return '<div class="qlc-area"><p>' + T(side > 0 ? "noBuy" : "noSell") + "</p></div>";
      var z = a.z, ltfL = r.M ? lab(r.M.tri[2]) : "", stars = "";
      for (var q = 0; q < 7; q++) stars += q < Math.max(0, a.s) ? "★" : "☆";
      var out = '<div class="qlc-area ' + (side > 0 ? "b" : "s") + '"><strong>' + T(side > 0 ? "buyA" : "sellA") + "</strong>" + "<p>" + T("zoneOn", { t: lab(a.tf), a: RG(z.bot + off, z.top + off) }) + "</p>" +
        '<p><span class="qlc-stars">' + stars + "</span> " + T("score", { s: Math.max(0, a.s) }) + "</p><ul>" +
        a.why.map(function (w) { return "<li>" + (w[0] === "ha" ? "✕" : "✓") + " <span>" + T("w_" + w[0], { t: w[1] || "" }) + "</span></li>"; }).join("") + "</ul>" +
        "<p>" + (a.inside ? T("inside") : T("away", { d: '<span class="num">' + a.dist.toFixed(1) + "</span>" })) + "</p>";
      if (r.M && (a.inside || a.dist < 1.5) && r.M.tri[2] !== tf[0]) out += "<p>" + (a.conf ? "✓ " + T("conf", { l: ltfL, k: a.conf.k, a: a.conf.ago }) : T("noconf", { l: ltfL })) + "</p>";
      return out + '<p style="opacity:.75">' + T("inval", { p: N((side > 0 ? z.bot : z.top) + off) }) + "</p></div>"; }
    function areaHtml(r) { return "<h5>" + T("areas") + "</h5><p>" + T("pd", { x: r.pos < 0.5 ? T("pdD") : T("pdP"), p: '<span class="num">' + Math.round(r.pos * 100) + "</span>" }) + "</p>" + areaOne(r.buy, 1, r) + areaOne(r.sell, -1, r); }
    function zoneList(r) { var L0 = [], M = r.M, hl = M ? lab(M.tri[0]) : "";
      function row(z, t, d) { return "<tr><td class=" + (d > 0 ? "s" : "r") + ">" + t + " " + T(d > 0 ? "zD" : "zS") + "</td><td>" + RG(z.bot + off, z.top + off) + ' <small style="opacity:.6">' + (z.tests ? T("tested", { n: z.tests }) : T("fresh")) + "</small></td></tr>"; }
      if (M && M.res[0] && M.tri[0] !== tf[0]) { M.res[0].sz.forEach(function (z) { L0.push(row(z, hl, -1)); }); }
      var HZ = M && M.res[0] && M.tri[0] !== tf[0] ? M.res[0].dz.concat(M.res[0].sz) : [];
      function dup(z) { return HZ.some(function (q) { return q.d === z.d && z.bot < q.top && z.top > q.bot; }); }
      r.sz.forEach(function (z) { if (!dup(z)) L0.push(row(z, tf[2], -1)); });
      L0.push('<tr><td class="p">' + T("price") + "</td><td>" + N(r.px + off) + "</td></tr>");
      r.dz.forEach(function (z) { if (!dup(z)) L0.push(row(z, tf[2], 1)); });
      if (M && M.res[0] && M.tri[0] !== tf[0]) { M.res[0].dz.forEach(function (z) { L0.push(row(z, hl, 1)); }); }
      return '<table class="qlc-lvt">' + L0.join("") + "</table>"; }
    function paint(msg) {
      ap.innerHTML = '<div class="qlc-anh">' + ICO.replace("<svg", '<svg width="18" height="18"') + "<b>" + T("title") + '<br><small style="font-weight:500;opacity:.65">' + T("sub") + '</small></b><button type="button" data-an="re" title="' + T("refresh") + '">⟳</button><button type="button" data-an="x" title="' + T("close") + '">×</button></div>' +
        (msg ? '<div class="qlc-anc" dir="' + (lang === "ur" ? "rtl" : "ltr") + '"><p>' + msg + '</p><p class="qlc-anf">' + T("disc") + "</p></div>" : html(aRes));
    }
    var aT = 0;
    function run() {
      aT = Date.now(); aLang = lang; aKey = sym.id + "|" + tf[0] + "|" + (raw.length ? raw[raw.length - 1].time : 0);
      if (sym.tv) { aRes = null; clearLines(); return paint(T("tv")); }
      if (!raw.length || curSt === "load") { aRes = null; clearLines(); return paint(T("wait")); }
      try { aRes = core(raw);
        if (aRes) { var tri = triad(), res = [], miss = [];
          tri.forEach(function (id, x) { if (id === tf[0]) { res[x] = aRes; return; } var b = mtfGet(id); res[x] = b && b.length ? core(b) : null; miss[x] = !!(b && !b.length);
            if (res[x]) { var cp = aRes.px; res[x].dz = res[x].dz.filter(function (q) { return q.bot < cp; }); res[x].sz = res[x].sz.filter(function (q) { return q.top > cp; }); } });
          aRes.M = { tri: tri, res: res, miss: miss };
          var htf = tri[0] !== tf[0] ? res[0] : null, ltf = tri[2] !== tf[0] ? res[2] : null;
          aRes.buy = pick(1, aRes, htf, ltf, tri); aRes.sell = pick(-1, aRes, htf, ltf, tri); } }
      catch (e) { aRes = null; if (window.console) console.warn("qlc analysis", e); }
      if (!aRes) { clearLines(); return paint(T("few")); }
      paint(); drawLines();
    }
    function tick() {
      if (!AO) return;
      var key = sym.id + "|" + tf[0] + "|" + (raw.length ? raw[raw.length - 1].time : 0);
      if (key !== aKey || lang !== aLang || (curSt !== "load" && !aRes && raw.length) || (aRes && cs !== aCs && showLv) || Date.now() - aT > 60000) run();
    }
    setInterval(function () { if (!document.hidden) tick(); }, 1500);
    ap.addEventListener("click", function (e) { var b = e.target.closest("[data-an]"); if (!b) return; var a = b.getAttribute("data-an");
      if (a === "x") show(false); else if (a === "re") run(); });
    ap.addEventListener("change", function (e) { if (e.target.getAttribute("data-an") === "lv") { showLv = e.target.checked; store("qlc-anl", showLv ? "1" : "0"); if (showLv) drawLines(); else clearLines(); } });
    if (/[?&]analysis=1/.test(location.search)) setTimeout(function () { show(true); }, 0);
  })();

  applySettings(); setTool("cursor"); setLang(lang);
  if (findSym(want)) { load(); loadList(); }
  else loadList().then(function () { sym = findSym(want) || SYMS[0]; load(); });
})();
