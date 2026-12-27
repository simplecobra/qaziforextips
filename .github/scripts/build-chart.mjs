/* Builds the live chart (27 Dec 2026):
     qft-live-chart.js  ->  qft-live-chart.min.js            what every visitor needs to see the chart
                        ->  qft-live-chart-2-<hash>.min.js   code used only after a click (menus, tools, rare indicators); it loads by itself right after the chart
   How to run (from the repo root):  npm i --no-save acorn@8 eslint-scope@8 magic-string terser@5 && node .github/scripts/build-chart.mjs
   Which functions go to part 2: chart-lazy.json (hashes of function source, measured in a real browser). A function that is new or was edited is not in the
   list, so it simply stays in part 1: nothing can break by editing. The old one-line build (terser on the whole file) also still works.
   How part 2 works: each moved function leaves a one-line stand-in that calls the moved copy; if it is needed before part 2 has arrived, it is fetched at once. */
import fs from "node:fs"; import crypto from "node:crypto"; import { createRequire } from "node:module";
const req = createRequire(process.env.QLC_NM ? process.env.QLC_NM + "/x.js" : process.cwd() + "/x.js");
const acorn = req("acorn"), { analyze } = req("eslint-scope"), MS = req("magic-string"), { minify } = req("terser"); const MagicString = MS.default || MS;
const SRC = "qft-live-chart.js", OUT = "qft-live-chart.min.js", LIST = ".github/scripts/chart-lazy.json", KEEP = 5;
export const fh = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 10);
export function units(S) { /* functions written directly in the chart's main function */
  const A = acorn.parse(S, { ecmaVersion: 2022, ranges: true }), sm = analyze(A, { ecmaVersion: 2022 }), par = new Map();
  (function walk(n, p) { par.set(n, p); for (const k in n) { if (k === "range") continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => x && x.type && walk(x, n)); else if (v && v.type) walk(v, n); } })(A, null);
  const main = sm.scopes.filter((s) => s.type === "function").sort((a, b) => (b.block.end - b.block.start) - (a.block.end - a.block.start))[0], news = new Set(), out = [];
  for (const n of par.keys()) if (n.type === "NewExpression" && n.callee.type === "Identifier") news.add(n.callee.name);
  for (const s of sm.scopes) { if (s.type !== "function" || s === main) continue; const b = s.block; if (b.type === "ArrowFunctionExpression" || b.async || b.generator) continue;
    let u = s.upper; if (u.type === "function-expression-name") u = u.upper; let mainOnly = true; while (u !== main) { if (!u || u.type === "function" || u.variables.length) { mainOnly = false; break; } u = u.upper; } if (!mainOnly) continue;
    const p = par.get(b); if (p.type === "MethodDefinition" || (p.type === "Property" && (p.method || p.kind !== "init")) || (p.type === "CallExpression" && p.callee === b)) continue; /* not: run-once blocks */
    if (b.id && b.type === "FunctionDeclaration" && (news.has(b.id.name) || p !== main.block.body)) continue;
    out.push({ b, s, h: fh(S.slice(b.start, b.end)) }); }
  return { A, main, par, out }; }
async function build() {
  const S = fs.readFileSync(SRC, "utf8"), lazy = new Set(process.env.QLC_ALL ? [] : JSON.parse(fs.readFileSync(LIST, "utf8"))), U = units(S), m = new MagicString(S), use = new Map(), parts = [];
  const pick = U.out.filter((x) => process.env.QLC_ALL ? x.b.end - x.b.start > 250 : lazy.has(x.h)), inside = (r) => pick.some((x) => x !== r && r.b.start > x.b.start && r.b.end < x.b.end), P = pick.filter((x) => !inside(x));
  const kind = (v) => { if (use.has(v)) return use.get(v); const w = v.references.filter((r) => r.isWrite()), fd = v.defs.some((d) => d.type === "FunctionName");
    const top = (r) => { let s = r.from; while (s.type !== "function") s = s.upper; return s === U.main; };
    const inLoopOrLate = w.some((r) => !top(r)); const fix = !inLoopOrLate; /* written only while the main function runs = never changes later */ const o = { n: "$" + use.size.toString(36), fix, name: v.name, fd }; use.set(v, o); return o; };
  P.forEach((x, i) => { const b = x.b, c = new MagicString(S.slice(b.start, b.end)), refs = []; (function all(s) { refs.push(...s.references); s.childScopes.forEach(all); })(x.s);
    for (const r of refs) { if (!r.resolved || r.resolved.scope !== U.main) continue; const id = r.identifier, k = kind(r.resolved), a = id.start - b.start, z = id.end - b.start, p = U.par.get(id); let t = k.fix ? k.n : "$." + k.n;
      if (!k.fix && p.type === "CallExpression" && p.callee === id) t = "(0," + t + ")"; if (p.type === "Property" && p.shorthand) t = id.name + ":" + t; c.overwrite(a, z, t); }
    if (b.type === "FunctionDeclaration") { c.overwrite(b.id.start - b.start, b.id.end - b.start, "f$" + i); }
    parts.push("L[" + i + "]=" + c.toString() + ";");
    m.overwrite(b.start, b.end, "function" + (b.type === "FunctionDeclaration" ? " " + b.id.name : "") + "(){return QL$(" + i + ").apply(this,arguments)}"); });
  const K = [...use.values()], fx = K.filter((k) => k.fix), gt = K.filter((k) => !k.fix);
  const p2 = 'window.__qlc2=function($){"use strict";var L=[]' + fx.map((k) => "," + k.n + "=$." + k.n).join("") + ";" + parts.join("\n") + "return L};";
  const opt = { compress: true, mangle: true }, m2 = (await minify(p2, opt)).code, h2 = crypto.createHash("sha256").update(m2).digest("hex").slice(0, 16), f2 = "qft-live-chart-2-" + h2 + ".min.js";
  const link = "function QL$(i){var l=QL$.l;if(!l){if(!window.__qlc2){var x=new XMLHttpRequest;x.open('GET',QL$.u,false);x.send();if(x.status!==200)throw new Error('chart part 2');(0,eval)(x.responseText);window.__qlcSync=(window.__qlcSync||0)+1}l=window.__qlc2({" +
    fx.map((k) => k.n + ":" + k.name).concat(gt.map((k) => "get " + k.n + "(){return " + k.name + "},set " + k.n + "(v){" + k.name + "=v}")).join(",") + "});if(QL$.d)QL$.l=l}return l[i]}" +
    "QL$.u='/" + f2 + "?h=" + h2 + "';(function(){var go=function(){setTimeout(function(){if(window.__qlc2)return;var s=document.createElement('script');s.async=true;s.src=QL$.u;document.head.appendChild(s)},400)};if(document.readyState==='complete')go();else window.addEventListener('load',go)})();";
  const body = U.main.block.body, first = body.body.find((n) => !(n.type === "ExpressionStatement" && n.directive) && !(n.type === "VariableDeclaration" && n.start < body.start + 400) && n.type !== "IfStatement");
  m.appendLeft(first.start, link); m.appendLeft(body.end - 1, ";QL$.d=1;");
  const m1 = (await minify(m.toString(), opt)).code; fs.writeFileSync(OUT, m1); fs.writeFileSync(f2, m2);
  const old = fs.readdirSync(".").filter((f) => /^qft-live-chart-2-[0-9a-f]{16}\.min\.js$/.test(f) && f !== f2), L = ".github/scripts/chart-parts.json"; let hist = []; try { hist = JSON.parse(fs.readFileSync(L, "utf8")); } catch (e) {}
  hist = [f2].concat(hist.filter((f) => f !== f2)).slice(0, KEEP); fs.writeFileSync(L, JSON.stringify(hist)); old.forEach((f) => { if (!hist.includes(f)) fs.unlinkSync(f); }); /* pages still open on the last few versions find their part 2 */
  console.log("moved", P.length, "functions; shared", fx.length, "fixed +", gt.length, "live; part 1", m1.length, "part 2", m2.length, f2);
}
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) await build();
