"use strict";
/* ============ Umumiy yordamchilar ============ */
const $ = id => document.getElementById(id);
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  if (props) for (const [k, v] of Object.entries(props)) {
    if (v === false || v == null) continue;
    if (k === "class") e.className = v;
    else if (k === "text") e.textContent = v;
    else if (k.startsWith("on")) e[k] = v;
    else e.setAttribute(k, v === true ? "" : v);
  }
  for (const c of kids.flat(Infinity)) { if (c == null || c === false) continue; e.append(c.nodeType ? c : document.createTextNode(c)); }
  return e;
}
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = n => Math.floor(Math.random() * n);
const fmt = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const yul = n => "★".repeat(n) + "☆".repeat(5 - n);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
let ac = null;
function ton(f, d = 0.08, tur = "sine", v = 0.08, t0 = 0) {
  if (data.ovoz === false) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = tur; o.frequency.value = f;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + d + 0.02);
  } catch (e) {}
}
const tit = ms => { try { if (data.ovoz !== false && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
const OVOZ = {
  bos: () => ton(700, 0.05, "triangle", 0.05), qoy: () => ton(520, 0.09, "sine", 0.09), yur: () => ton(420, 0.07, "triangle", 0.08),
  ur: () => { ton(300, 0.08, "square", 0.04); ton(190, 0.12, "square", 0.04, 0.07); tit(20); }, xato: () => { ton(160, 0.2, "sawtooth", 0.05); tit(60); },
  juft: () => { ton(784, 0.1, "triangle", 0.08); ton(1047, 0.14, "triangle", 0.08, 0.09); },
  yut: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => ton(f, 0.2, "triangle", 0.09, i * 0.11)); tit([40, 40, 80]); }, yutq: () => { [392, 330, 262].forEach((f, i) => ton(f, 0.25, "sine", 0.08, i * 0.16)); }
};
const wait = ms => new Promise(r => setTimeout(r, ms));

class Soat {
  constructor(el, boshi = 0) { this.ms = boshi; this.el = el; this.t = null; this.last = 0; this.show(); }
  start() { if (this.t) return; this.last = performance.now(); this.t = setInterval(() => { const n = performance.now(); if (!document.hidden) this.ms += Math.min(n - this.last, 1000); this.last = n; this.show(); }, 250); }
  stop() { clearInterval(this.t); this.t = null; }
  show() { if (this.el) this.el.textContent = fmt(this.ms); }
}
function statQator(list) {
  const el = h("div", { class: "stat" }), sp = {};
  for (const [k, lab] of list) { sp[k] = h("b", { text: "0" }); el.append(h("span", { class: "chip2" }, lab + " ", sp[k])); }
  return { el, sp, set: (k, v) => { sp[k].textContent = v; } };
}
function tanlov(nom, variantlar, joriyK, onchange) {
  const wrap = h("div", { class: "tanlov" }, h("div", { class: "yorliq", text: nom }));
  const row = h("div", { class: "turlar" });
  const draw = k => row.replaceChildren(...variantlar.map(v => h("button", { type: "button", "aria-pressed": String(v.k === k), onclick: () => { draw(v.k); onchange(v.k); } }, v.t)));
  draw(joriyK); wrap.append(row);
  return { el: wrap, set: draw };
}
function tasdiqBtn(text, ish, shart = () => true) {
  const b = h("button", { type: "button" }, text); let t = 0;
  b.onclick = () => {
    if (!shart()) { ish(); return; }
    if (Date.now() - t < 3000) { t = 0; b.textContent = text; ish(); return; }
    t = Date.now(); b.textContent = "Aniqmi? Yana bosing";
    setTimeout(() => { if (t && Date.now() - t >= 2900) { b.textContent = text; t = 0; } }, 3000);
  };
  return b;
}

/* ============ Saqlash, reyting ============ */
const KALIT = "qish-oyinlar-v1";
let data = { results: [], jami: 0, soni: 0, eng: {}, sudoku: null, sudS: null, qor: null };
// localStorage'dagi ma'lumotga ishonmaymiz: har bir maydon tekshiriladi
const son = (v, d = 0) => Number.isFinite(v) && v >= 0 ? v : d;
const obj = v => v !== null && typeof v === "object" && !Array.isArray(v);
const sonlar = (a, len, min, max) => Array.isArray(a) && a.length === len && a.every(v => Number.isInteger(v) && v >= min && v <= max);
const sudTogri = s => obj(s) && obj(s.cfg) && [4, 6, 9, 12, 16].includes(s.cfg.n) && [0, 1, 2, 3].includes(s.dar)
  && s.cfg.bq === { 4: 2, 6: 2, 9: 3, 12: 3, 16: 4 }[s.cfg.n] && s.cfg.bq * s.cfg.bu === s.cfg.n
  && ["asl", "taxta", "yechim"].every(k => sonlar(s[k], s.cfg.n * s.cfg.n, 0, s.cfg.n))
  && ["u", "x", "m", "vaqt"].every(k => son(s[k], null) !== null);
const t2048 = s => obj(s) && sonlar(s.b, 16, 0, 2 ** 20) && s.b.every(v => (v & (v - 1)) === 0 && v !== 1) && ["sc", "u", "ms", "q"].every(k => son(s[k], null) !== null);
function tozala(d) {
  if (!obj(d)) return;
  if (Array.isArray(d.results)) data.results = d.results.filter(r => obj(r) && typeof r.o === "string").slice(0, 300);
  data.jami = son(d.jami); data.soni = son(d.soni); data.best2048 = son(d.best2048);
  if (obj(d.eng)) for (const [k, e] of Object.entries(d.eng)) if (/^[a-z0-9-]{1,12}$/.test(k) && obj(e)) data.eng[k] = { b: son(e.b), y: Math.min(5, Math.floor(son(e.y))), t: String(e.t).slice(0, 60) };
  data.results.forEach(r => { r.y = Math.min(5, Math.floor(son(r.y))); r.b = son(r.b); });
  if (sudTogri(d.sudoku)) data.sudoku = d.sudoku;
  if (t2048(d.g2048)) data.g2048 = d.g2048;
  if (obj(d.sudS) && [4, 6, 9, 12, 16].includes(d.sudS.n) && [0, 1, 2, 3].includes(d.sudS.dar)) data.sudS = { n: d.sudS.n, dar: d.sudS.dar, diag: d.sudS.diag === true };
  if ([0, 1, 2].includes(d.qor)) data.qor = d.qor;
  if (typeof d.ovoz === "boolean") data.ovoz = d.ovoz;
}
try { tozala(JSON.parse(localStorage.getItem(KALIT))); } catch (e) {}
const saqla = () => { try { localStorage.setItem(KALIT, JSON.stringify(data)); } catch (e) {} };
const DARAJALAR = [
  { b: 0, nom: "Qor parchasi", e: "❄️" }, { b: 150, nom: "Qorbobo shogirdi", e: "⛄" }, { b: 500, nom: "Archa ustasi", e: "🎄" },
  { b: 1200, nom: "Qishki usta", e: "🧊" }, { b: 2500, nom: "Yangi yil afsonasi", e: "🎆" }
];
const daraja = b => { let i = 0; DARAJALAR.forEach((d, k) => { if (b >= d.b) i = k; }); return i; };
const OYINLAR = {
  sudoku: { e: "🧩", n: "Sudoku", t: "4×4 dan 16×16 gacha, 4 daraja" },
  shaxmat: { e: "♞", n: "Shaxmat", t: "Kompyuterga qarshi yoki ikki kishi" },
  shashka: { e: "⚪", n: "Shashka", t: "Rus shashkasi, majburiy urish" },
  "4-qator": { e: "🔴", n: "4 ketma-ket", t: "Donani tashla, to'rttani tizib chiq" },
  krestik: { e: "❄️", n: "Krestik-nol", t: "3×3 va katta 5×5 taxta" },
  xotira: { e: "🎴", n: "Xotira", t: "Qishki juftliklarni top" },
  "2048": { e: "🔢", n: "Qor 2048", t: "Plitkalarni qo'shib 2048 ga yet" }
};
const TARTIB = ["sudoku", "shaxmat", "shashka", "4-qator", "krestik", "xotira", "2048"];

function rankKarta() {
  const b = data.jami || 0, i = daraja(b), d = DARAJALAR[i], n = DARAJALAR[i + 1];
  const foiz = n ? (b - d.b) / (n.b - d.b) * 100 : 100;
  return h("div", { class: "oyna rank" }, h("div", { class: "e", text: d.e }),
    h("div", { class: "m" }, h("b", { text: d.nom }),
      h("div", { class: "kichik", text: `${b} ball · ${data.soni || 0} ta o'yin` + (n ? ` · keyingi daraja: ${n.nom} (${n.b})` : " · eng yuqori daraja!") }),
      h("div", { class: "bar" }, h("i", { style: `width:${foiz}%` }))));
}
function yakun(o) {
  // o: {oyin,t,natija(1|.5|0),sarlavha,sub,y,b,v,u,x,m,tafsilot,qayta,yoz}
  const eski = data.jami || 0;
  if (o.natija === 1) OVOZ.yut(); else if (o.natija === 0) OVOZ.yutq(); else OVOZ.bos();
  if (o.yoz !== false) {
    data.results.unshift({ o: o.oyin, t: o.t, v: o.v, u: o.u, x: o.x, m: o.m, b: o.b, y: o.y, g: o.natija, s: Date.now() });
    if (data.results.length > 300) data.results.length = 300;
    data.jami = eski + o.b; data.soni = (data.soni || 0) + 1;
    const e = data.eng[o.oyin]; if (!e || o.b > e.b) data.eng[o.oyin] = { b: o.b, y: o.y, t: o.t };
    saqla(); rankChip();
  }
  const d0 = daraja(eski), d1 = daraja(data.jami || 0), nd = DARAJALAR[d1], nx = DARAJALAR[d1 + 1];
  const foiz = nx ? ((data.jami - nd.b) / (nx.b - nd.b)) * 100 : 100;
  const karta = h("div", { class: "karta", role: "dialog", "aria-modal": "true" },
    h("h2", { text: o.sarlavha }), h("p", { class: "sub", text: o.sub || "" }),
    o.yoz === false ? h("p", { class: "kichik", text: "Bu o'yin reytingga kirmaydi." }) : [h("div", { class: "baho", text: yul(o.y) }), h("div", { class: "ball", text: "+" + o.b + " ball" })],
    o.tafsilot && h("div", { class: "det" }, o.tafsilot.map(([k, v]) => [h("span", { text: k }), h("b", { text: String(v) })])),
    o.yoz !== false && h("div", { class: "kichik" }, d1 > d0 ? "🎉 Yangi daraja: " + nd.e + " " + nd.nom : nd.e + " " + nd.nom + " · " + data.jami + " ball", h("div", { class: "bar", style: "margin-top:6px" }, h("i", { style: `width:${foiz}%` }))),
    h("div", { class: "amal" },
      h("button", { class: "asosiy", type: "button", onclick: () => { modalYop(); o.qayta && o.qayta(); } }, "Yana o'ynash"),
      h("button", { type: "button", onclick: () => { modalYop(); location.hash = "#natijalar"; } }, "🏆 Natijalar"),
      h("button", { type: "button", onclick: () => { modalYop(); location.hash = "#bosh"; } }, "Bosh sahifa")));
  $("modal").replaceChildren(karta); $("modal").hidden = false;
  const bt = karta.querySelector("button"); bt && bt.focus();
  if (o.natija === 1) salyut();
}
const modalYop = () => { $("modal").hidden = true; };
function rankChip() { const d = DARAJALAR[daraja(data.jami || 0)]; $("rankChip").textContent = `🏆 ${d.e} ${data.jami || 0}`; }

/* ============ Qor, salyut, bezaklar ============ */
const cv = $("qorlar"), cx = cv.getContext("2d");
const tinch = matchMedia("(prefers-reduced-motion: reduce)").matches;
const QOR = ["Qor: yo'q", "Qor: yengil", "Qor: bo'ron"];
let qorHolat = data.qor == null ? (tinch ? 0 : 1) : data.qor, parcha = [], uchqun = [];
const RANGLAR = ["#ff5d6c", "#ffcb47", "#58c7ff", "#7ee08a"];
function parchaYarat() {
  const n = [0, 70, 220][qorHolat];
  parcha = Array.from({ length: n }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * (qorHolat === 2 ? 3.4 : 2.5), f: Math.random() * 6 }));
  $("qorTugma").textContent = "❄️ " + QOR[qorHolat];
}
$("qorTugma").onclick = () => { qorHolat = (qorHolat + 1) % 3; data.qor = qorHolat; saqla(); parchaYarat(); };
function olcham() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener("resize", olcham); olcham(); parchaYarat();
function salyut() {
  if (tinch) return;
  for (let p = 0; p < 5; p++) {
    const x = cv.width * (0.15 + Math.random() * 0.7), y = cv.height * (0.12 + Math.random() * 0.4);
    for (let i = 0; i < 42; i++) { const a = i / 42 * Math.PI * 2, t = 1.5 + Math.random() * 3; uchqun.push({ x, y, dx: Math.cos(a) * t, dy: Math.sin(a) * t, umr: 80 + Math.random() * 30, rang: RANGLAR[p % 4] }); }
  }
}
(function kadr(ms) {
  cx.clearRect(0, 0, cv.width, cv.height);
  if (parcha.length) {
    cx.fillStyle = "rgba(255,255,255,.7)";
    const shamol = qorHolat === 2 ? 0.0006 : 0;
    for (const s of parcha) {
      s.y += s.r * (qorHolat === 2 ? 0.0011 : 0.0004); s.x += shamol * s.r;
      if (s.y > 1) { s.y = 0; s.x = Math.random(); } if (s.x > 1) s.x = 0;
      cx.beginPath(); cx.arc(s.x * cv.width + Math.sin((ms || 0) / 1000 + s.f) * 10, s.y * cv.height, s.r, 0, 7); cx.fill();
    }
  }
  uchqun = uchqun.filter(u => u.umr-- > 0);
  for (const u of uchqun) { u.x += u.dx; u.y += u.dy; u.dy += 0.04; cx.fillStyle = u.rang; cx.fillRect(u.x, u.y, 3, 3); }
  requestAnimationFrame(kadr);
})();
for (let i = 0; i < 60; i++) { const s = h("i"); s.style.cssText = `left:${Math.random() * 100}%;top:${Math.random() * 70}%;animation-delay:${Math.random() * 3}s;opacity:${0.3 + Math.random() * 0.6}`; $("yulduzlar").append(s); }
function kunMatn() {
  const t = new Date(), bugun = new Date(t.getFullYear(), t.getMonth(), t.getDate());
  const kun = Math.round((new Date(t.getFullYear() + 1, 0, 1) - bugun) / 864e5);
  return t.getMonth() === 0 && t.getDate() <= 7 ? "Yangi yil muborak! 🎊" : `Yangi yilgacha ${kun} kun qoldi 🎄`;
}

/* ============ Bosh sahifa va natijalar ============ */
let joriy = null;
let kutPrompt = null;
const ilovami = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
function ornatKarta() {
  if (ilovami()) return null;
  return h("details", { class: "oyna ornat" }, h("summary", { text: "📲 Ilova sifatida o'rnatish (telefon va kompyuter)" }),
    h("ul", null,
      h("li", { text: "Android (Chrome): ⋮ menyu, keyin «Ilovani o'rnatish» yoki «Bosh ekranga qo'shish»." }),
      h("li", { text: "iPhone (Safari): pastdagi «Ulashish» tugmasi, keyin «Bosh ekranga qo'shish»." }),
      h("li", { text: "Kompyuter (Chrome yoki Edge): manzil satrining o'ng chetidagi o'rnatish belgisi, keyin «O'rnatish»." }),
      h("li", { text: "O'rnatilgach, o'yin o'z belgisi bilan ochiladi va internetsiz ham ishlaydi." })));
}
function bosh(root) {
  const gir = h("div", { id: "girlyanda" });
  for (let i = 0; i < 18; i++) { const l = h("i"); l.style.setProperty("--c", RANGLAR[i % 4]); l.style.animationDelay = (i % 4) * 0.4 + "s"; gir.append(l); }
  root.append(gir, h("section", { class: "hero" }, h("h1", { text: "MindX" }), h("p", { class: "sub", text: kunMatn() })), rankKarta(),
    h("div", { class: "oyinlar" }, TARTIB.map(k => {
      const e = data.eng[k], o = OYINLAR[k];
      return h("a", { class: "kt", href: "#" + k }, h("div", { class: "e", text: o.e }), h("b", { text: o.n }), h("span", { text: o.t }),
        h("em", { text: e ? `Eng yaxshi: ${yul(e.y)} ${e.b} ball` : "Hali o'ynalmagan" }));
    })), ornatKarta());
}
const sana = t => { const d = new Date(t); return String(d.getDate()).padStart(2, "0") + "." + String(d.getMonth() + 1).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
function natijalar(root) {
  root.append(h("h2", { text: "Natijalar" }), rankKarta());
  const eng = TARTIB.map(k => [k, OYINLAR[k]]).filter(([k]) => data.eng[k]);
  root.append(h("div", { class: "oyna" }, h("div", { class: "yorliq", text: "Eng yaxshi natijalar" }),
    eng.length ? eng.map(([k, o]) => h("div", { class: "qator" }, h("div", { class: "e", text: o.e }), h("div", { class: "m" }, h("b", { text: o.n }), h("span", { class: "kichik", text: data.eng[k].t })), h("div", { class: "o" }, h("b", { text: data.eng[k].b + " ball" }), h("i", { text: yul(data.eng[k].y) })))) : h("p", { class: "kichik", text: "Hali natija yo'q. Biror o'yinni yakunlang." })));
  const tarix = data.results.slice(0, 40);
  root.append(h("div", { class: "oyna" }, h("div", { class: "yorliq", text: "Oxirgi o'yinlar" }),
    tarix.length ? tarix.map(r => { const o = OYINLAR[r.o] || { e: "🎮", n: r.o };
      const nat = r.g === 1 ? "Yutuq" : r.g === 0.5 ? "Durang" : r.g === 0 ? "Mag'lubiyat" : "";
      const bo = [r.v != null ? "⏱ " + fmt(r.v) : "", r.u != null ? "🎯 " + r.u + " urinish" : "", r.x ? "❌ " + r.x + " xato" : "", r.m ? "🎅 " + r.m + " maslahat" : ""].filter(Boolean).join(" · ");
      return h("div", { class: "qator" }, h("div", { class: "e", text: o.e }), h("div", { class: "m" }, h("b", { text: `${o.n} · ${r.t}${nat ? " · " + nat : ""}` }), h("span", { class: "kichik", text: bo + (bo ? " · " : "") + sana(r.s) })), h("div", { class: "o" }, h("b", { text: "+" + r.b }), h("i", { text: yul(r.y) })));
    }) : h("p", { class: "kichik", text: "Tarix bo'sh." })));
  root.append(h("div", { class: "amal" }, tasdiqBtn("Natijalarni tozalash", () => { data.results = []; data.jami = 0; data.soni = 0; data.eng = {}; saqla(); rankChip(); yol(); })));
}

/* ============ SUDOKU ============ */
const SUD_DAR = [
  { k: 0, nom: "Oson", f: 1, ber: { 4: 11, 6: 25, 9: 44, 12: 104, 16: 200 } },
  { k: 1, nom: "O'rta", f: 1.5, ber: { 4: 9, 6: 21, 9: 36, 12: 92, 16: 180 } },
  { k: 2, nom: "Qiyin", f: 2, ber: { 4: 7, 6: 17, 9: 31, 12: 82, 16: 165 } },
  { k: 3, nom: "Ekspert", f: 3, ber: { 4: 6, 6: 14, 9: 26, 12: 72, 16: 150 } }
];
const SUD_BLOK = { 4: [2, 2], 6: [2, 3], 9: [3, 3], 12: [3, 4], 16: [4, 4] };
const SHRIFT = { 4: "38px", 6: "30px", 9: "clamp(16px,5.4vw,25px)", 12: "clamp(12px,4vw,20px)", 16: "clamp(9px,3vw,15px)" };
const RAQ = "123456789ABCDEFG";
const BELGI = ["🎄", "🎅", "🎁", "⭐", "⛄", "🔔", "🍊", "🦌", "🍪", "❄️", "🧦", "🕯️", "🛷", "🧣", "🍷", "🎿"];
const geomKesh = {};
function geom(cfg) {
  const key = cfg.n + (cfg.diag ? "d" : ""); if (geomKesh[key]) return geomKesh[key];
  const { n, bq, bu } = cfg, N = n * n, qa = new Int8Array(N), ua = new Int8Array(N), ba = new Int8Array(N), d1 = new Uint8Array(N), d2 = new Uint8Array(N);
  for (let i = 0; i < N; i++) { const q = (i / n) | 0, u = i % n; qa[i] = q; ua[i] = u; ba[i] = ((q / bq) | 0) * (n / bu) + ((u / bu) | 0); d1[i] = cfg.diag && q === u ? 1 : 0; d2[i] = cfg.diag && q + u === n - 1 ? 1 : 0; }
  const peers = Array.from({ length: N }, (_, i) => { const r = []; for (let j = 0; j < N; j++) if (j !== i && (qa[i] === qa[j] || ua[i] === ua[j] || ba[i] === ba[j] || (d1[i] && d1[j]) || (d2[i] && d2[j]))) r.push(j); return r; });
  return geomKesh[key] = { n, N, bq, bu, qa, ua, ba, d1, d2, peers };
}
const popc = x => { x = x - ((x >> 1) & 0x55555555); x = (x & 0x33333333) + ((x >> 2) & 0x33333333); return Math.imul((x + (x >> 4)) & 0x0F0F0F0F, 0x01010101) >>> 24; };
// Bitmask yechuvchi: yechimlarni "chegara"gacha sanaydi
function sanash(t, G, chegara, limit, rndm, out) {
  const { n, N, qa, ua, ba, d1, d2 } = G, full = (1 << n) - 1;
  const R = new Int32Array(n), C = new Int32Array(n), B = new Int32Array(n); let D1 = 0, D2 = 0;
  const a = Array.from(t);
  for (let i = 0; i < N; i++) { const v = a[i]; if (v) { const bit = 1 << (v - 1); R[qa[i]] |= bit; C[ua[i]] |= bit; B[ba[i]] |= bit; if (d1[i]) D1 |= bit; if (d2[i]) D2 |= bit; } }
  let cnt = 0, nodes = 0, over = false;
  (function rec() {
    if (++nodes > limit) { over = true; return; }
    let best = -1, bm = 0, bn = 99;
    for (let i = 0; i < N; i++) {
      if (a[i]) continue;
      const m = full & ~(R[qa[i]] | C[ua[i]] | B[ba[i]] | (d1[i] ? D1 : 0) | (d2[i] ? D2 : 0)), k = popc(m);
      if (k < bn) { bn = k; best = i; bm = m; if (k < 2) break; }
    }
    if (best < 0) { cnt++; if (out && !out.s) out.s = a.slice(); return; }
    if (!bn) return;
    const vals = []; for (let v = 0; v < n; v++) if ((bm >> v) & 1) vals.push(v);
    if (rndm) shuffle(vals);
    const q = qa[best], u = ua[best], b = ba[best], e1 = d1[best], e2 = d2[best];
    for (const v of vals) {
      const bit = 1 << v; R[q] |= bit; C[u] |= bit; B[b] |= bit; if (e1) D1 |= bit; if (e2) D2 |= bit; a[best] = v + 1;
      rec();
      a[best] = 0; R[q] &= ~bit; C[u] &= ~bit; B[b] &= ~bit; if (e1) D1 &= ~bit; if (e2) D2 &= ~bit;
      if (cnt >= chegara || over) return;
    }
  })();
  return { soni: cnt, over };
}
function toliqYechim(cfg, G) {
  if (cfg.diag) { const o = {}; while (!o.s) sanash(Array(G.N).fill(0), G, 1, 100000, true, o); return o.s; }
  const { n, bq, bu } = cfg, rows = [], cols = [];
  for (const b of shuffle([...Array(n / bq).keys()])) for (const r of shuffle([...Array(bq).keys()])) rows.push(b * bq + r);
  for (const s of shuffle([...Array(n / bu).keys()])) for (const c of shuffle([...Array(bu).keys()])) cols.push(s * bu + c);
  const nums = shuffle([...Array(n).keys()].map(x => x + 1)), res = [];
  for (const r of rows) for (const c of cols) res.push(nums[(bu * (r % bq) + ((r / bq) | 0) + c) % n]);
  return res;
}
function jumboq(cfg, dar) {
  const G = geom(cfg), yechim = toliqYechim(cfg, G), t = yechim.slice(), target = dar.ber[cfg.n], t0 = performance.now(), cap = cfg.n >= 12 ? 2500 : 1500, limit = cfg.n >= 12 ? 4000 : 20000;
  let qolgan = G.N;
  for (const i of shuffle([...Array(G.N).keys()])) {
    if (qolgan <= target || performance.now() - t0 > cap) break;
    const eski = t[i]; t[i] = 0;
    const r = sanash(t, G, 2, limit, false);
    if (r.soni === 1 && !r.over) qolgan--; else t[i] = eski;
  }
  return { asl: t, yechim };
}
const Sudoku = (() => {
  let root, st = null, soat = null, stat = null, sz = Object.assign({ n: 9, dar: 1, diag: false }, data.sudS), belgi = false, xab = null;
  const maqtov = ["Ajoyib, davom eting! ✨", "Zo'r! ❄️", "Barakalla! 🎄", "Ketma-ket! 🎁"];
  function ochish(r) { root = r; sozlamaEkrani(); }
  function yopish() { if (soat) soat.stop(); saqlaHolat(); st = null; soat = null; }
  function saqlaHolat() { if (st && !st.tugadi && soat) { data.sudoku = { cfg: st.cfg, dar: st.dar, asl: st.asl, taxta: st.taxta, yechim: st.yechim, u: st.u, x: st.x, m: st.m, vaqt: soat.ms }; saqla(); } }
  function sozlamaEkrani() {
    if (soat) soat.stop(); st = null; root.replaceChildren();
    const info = h("p", { class: "kichik" }), diagWrap = h("div");
    const yangila = () => { const [bq, bu] = SUD_BLOK[sz.n]; info.textContent = `Taxta ${sz.n}×${sz.n}, bloklar ${bq}×${bu}, boshlang'ich raqamlar taxminan ${SUD_DAR[sz.dar].ber[sz.n]} ta.` + (sz.n >= 12 ? " Katta taxta tayyorlanishi bir necha soniya oladi." : ""); tur.el.hidden = sz.n !== 9; if (sz.n !== 9) sz.diag = false; tur.set(sz.diag); };
    const razm = tanlov("O'lcham", [4, 6, 9, 12, 16].map(n => ({ k: n, t: n + "×" + n })), sz.n, k => { sz.n = k; yangila(); });
    const dar = tanlov("Daraja", SUD_DAR.map(d => ({ k: d.k, t: d.nom })), sz.dar, k => { sz.dar = k; yangila(); });
    const tur = tanlov("Tur", [{ k: false, t: "Klassik" }, { k: true, t: "Diagonal ✕" }], sz.diag, k => { sz.diag = k; });
    const btn = h("button", { class: "asosiy", type: "button" }, "🎄 Boshlash");
    btn.onclick = () => { btn.disabled = true; btn.textContent = "Taxta tayyorlanmoqda…"; setTimeout(boshla, 40); };
    root.append(h("h2", { text: "Sudoku" }), h("div", { class: "oyna sozlama" }, razm.el, dar.el, tur.el, info, h("div", { class: "amal" }, btn)));
    const s = data.sudoku;
    if (s && s.asl && s.asl.length === s.cfg.n * s.cfg.n) {
      const foiz = Math.round(s.asl.filter((v, i) => !v && s.taxta[i]).length / Math.max(1, s.asl.filter(v => !v).length) * 100);
      root.append(h("div", { class: "oyna" }, h("p", { class: "kichik", text: `Tugallanmagan o'yin: ${s.cfg.n}×${s.cfg.n}${s.cfg.diag ? " ✕" : ""} · ${SUD_DAR[s.dar].nom} · ${fmt(s.vaqt)} · ${foiz}%` }),
        h("div", { class: "amal", style: "margin-top:8px" }, h("button", { type: "button", onclick: davom }, "▶ Davom ettirish"))));
    }
    yangila();
  }
  function davom() { const s = data.sudoku; st = { tarix: [], cfg: s.cfg, dar: s.dar, asl: s.asl, taxta: s.taxta.slice(), yechim: s.yechim, u: s.u, x: s.x, m: s.m, t: Math.max(0, s.asl.indexOf(0)), tugadi: false }; oyinEkrani(s.vaqt); }
  function boshla() {
    const [bq, bu] = SUD_BLOK[sz.n], cfg = { n: sz.n, bq, bu, diag: sz.diag && sz.n === 9 };
    const { asl, yechim } = jumboq(cfg, SUD_DAR[sz.dar]);
    st = { tarix: [], cfg, dar: sz.dar, asl, taxta: asl.slice(), yechim, u: 0, x: 0, m: 0, t: Math.max(0, asl.indexOf(0)), tugadi: false };
    data.sudS = { n: sz.n, dar: sz.dar, diag: sz.diag }; saqla();
    oyinEkrani(0);
  }
  function oyinEkrani(boshVaqt) {
    const { n } = st.cfg, G = geom(st.cfg); st.G = G; root.replaceChildren();
    stat = statQator([["v", "⏱"], ["u", "🎯 Urinish"], ["x", "❌ Xato"], ["m", "🎅 Maslahat"]]);
    soat = new Soat(stat.sp.v, boshVaqt); soat.start();
    const taxta = h("div", { class: "sud", style: `--n:${n};--shrift:${SHRIFT[n]}` });
    const [bq, bu] = [st.cfg.bq, st.cfg.bu];
    st.k = st.asl.map((v, i) => {
      const q = G.qa[i], u = G.ua[i], k = h("input", { readonly: true, inputmode: "none", "aria-label": `${q + 1}-qator, ${u + 1}-ustun` });
      if (v) k.classList.add("asl"); if ((u + 1) % bu === 0 && u < n - 1) k.classList.add("ong"); if ((q + 1) % bq === 0 && q < n - 1) k.classList.add("past");
      if (u === n - 1) k.classList.add("chet"); if (q === n - 1) k.classList.add("tag"); if (st.cfg.diag && (q === u || q + u === n - 1)) k.classList.add("diag");
      k.addEventListener("focus", () => { st.t = i; chiz(); }); taxta.append(k); return k;
    });
    st.taxtaEl = taxta; st.lamp = h("div", { class: "lamp" }, Array.from({ length: 24 }, (_, i) => { const l = h("i"); l.style.setProperty("--c", RANGLAR[i % 4]); return l; }));
    xab = h("p", { class: "xabar", role: "status" });
    const pad = h("div", { class: "pad", style: `--pc:${n <= 9 ? n : n / 2}` }, Array.from({ length: n }, (_, i) => h("button", { type: "button", "aria-label": "Raqam " + RAQ[i], onclick: () => qoy(i + 1) }, RAQ[i])));
    st.pad = pad;
    const bb = h("button", { type: "button", "aria-pressed": "false", onclick: e => { belgi = !belgi; e.currentTarget.setAttribute("aria-pressed", belgi); taxta.classList.toggle("belgili", belgi); [...pad.children].forEach((b, i) => b.textContent = belgi ? BELGI[i] : RAQ[i]); chiz(); } }, "🎄 Belgilar");
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: `Sudoku ${n}×${n}${st.cfg.diag ? " ✕" : ""}` }), h("span", { class: "chip2", text: SUD_DAR[st.dar].nom })), stat.el, st.lamp, taxta, xab, pad,
      h("div", { class: "amal" }, h("button", { type: "button", onclick: () => qoy(0) }, "O'chirish"), h("button", { type: "button", onclick: qaytar }, "↶ Qaytarish"), h("button", { type: "button", onclick: maslahat }, "🎅 Maslahat"), bb,
        tasdiqBtn("Qayta boshlash", () => { st.taxta = st.asl.slice(); st.u = st.x = st.m = 0; st.tarix = []; soat.ms = 0; chiz(); msg("O'yin qaytadan boshlandi."); }, () => st.taxta.some((v, i) => v !== st.asl[i])),
        h("button", { type: "button", onclick: () => { saqlaHolat(); sozlamaEkrani(); } }, "⚙ Sozlamalar")),
      h("p", { class: "kichik", style: "text-align:center", text: "Klaviatura: raqamlar" + (n > 9 ? " va A–" + RAQ[n - 1] : "") + " harflari, Backspace o'chiradi, Z qaytaradi, strelkalar bilan yuring." }));
    msg("Bo'sh katakni tanlang va to'ldiring."); chiz(); st.k[st.t].focus({ preventScroll: true });
  }
  const msg = (t, c = "") => { xab.textContent = t; xab.className = "xabar " + c; };
  const zid = i => st.taxta[i] !== 0 && st.G.peers[i].some(j => st.taxta[j] === st.taxta[i]);
  const yechildi = () => st.taxta.every((v, i) => v && !zid(i));
  const kor = v => v ? (belgi ? BELGI[v - 1] : RAQ[v - 1]) : "";
  function tahmin() {
    const bosh = st.asl.filter(v => !v).length, par = bosh * 7000, tp = clamp((soat.ms / par - 1) * 0.15, 0, 0.3);
    const q = clamp(1 - 0.08 * st.x - 0.12 * st.m - tp, 0.2, 1);
    const szF = { 4: 1, 6: 2, 9: 4, 12: 7, 16: 11 }[st.cfg.n] * (st.cfg.diag ? 1.3 : 1);
    return { q, b: Math.round(10 * szF * SUD_DAR[st.dar].f * q), y: q >= 0.9 ? 5 : q >= 0.75 ? 4 : q >= 0.6 ? 3 : q >= 0.45 ? 2 : 1 };
  }
  function chiz() {
    const G = st.G, tv = st.taxta[st.t], yaqin = new Set(G.peers[st.t]);
    st.k.forEach((k, i) => { const v = st.taxta[i]; k.value = kor(v); k.classList.toggle("tanlangan", i === st.t); k.classList.toggle("yaqin", yaqin.has(i)); k.classList.toggle("bir", v !== 0 && v === tv); k.classList.toggle("xato", zid(i)); });
    const jami = st.asl.filter(v => !v).length, tayyor = st.asl.filter((v, i) => !v && st.taxta[i] && !zid(i)).length, yon = Math.floor(tayyor / jami * st.lamp.children.length);
    [...st.lamp.children].forEach((c, i) => c.classList.toggle("y", i < yon));
    stat.set("u", st.u); stat.set("x", st.x); stat.set("m", st.m);
  }
  function qoy(v) {
    if (!st || st.tugadi) return;
    const i = st.t; if (v > st.cfg.n) return;
    if (st.asl[i]) return msg("Xato: Bu katak boshlang'ich raqam, o'zgartirib bo'lmaydi!", "xato");
    if (v === 0) { if (st.taxta[i]) { st.tarix.push([i, st.taxta[i]]); st.taxta[i] = 0; msg("Katak o'chirildi."); } }
    else { if (st.taxta[i] === v) return; st.tarix.push([i, st.taxta[i]]); st.taxta[i] = v; st.u++; if (zid(i)) { st.x++; OVOZ.xato(); msg("Xato: Bu raqam Sudoku qoidasini buzadi!", "xato"); } else { OVOZ.qoy(); msg(maqtov[rnd(4)]); } }
    chiz(); saqlaHolat(); if (yechildi()) yutuq();
  }
  function qaytar() {
    if (!st || st.tugadi) return;
    const q = st.tarix.pop(); if (!q) return msg("Qaytaradigan yurish yo'q.");
    st.t = q[0]; st.taxta[q[0]] = q[1]; chiz(); saqlaHolat(); msg("Oxirgi yurish qaytarildi."); st.k[st.t].focus({ preventScroll: true });
  }
  function maslahat() {
    if (!st || st.tugadi) return;
    const yomon = i => st.taxta[i] !== st.yechim[i];
    const i = !st.asl[st.t] && yomon(st.t) ? st.t : st.taxta.findIndex((_, j) => !st.asl[j] && yomon(j));
    if (i < 0) return msg("Hamma katak to'g'ri to'ldirilgan.");
    st.t = i; st.tarix.push([i, st.taxta[i]]); st.taxta[i] = st.yechim[i]; st.m++; chiz(); saqlaHolat();
    if (yechildi()) return yutuq();
    msg(`Qorbobodan sovg'a: ${st.G.qa[i] + 1}-qator, ${st.G.ua[i] + 1}-ustun, ${kor(st.yechim[i])}`); st.k[i].focus({ preventScroll: true });
  }
  function yutuq() {
    st.tugadi = true; soat.stop(); data.sudoku = null; saqla();
    const e = tahmin(), aniq = st.u ? Math.round((st.u - st.x) / st.u * 100) : 100, c = st.cfg, dn = SUD_DAR[st.dar].nom;
    yakun({ oyin: "sudoku", t: `${c.n}×${c.n}${c.diag ? " ✕" : ""} · ${dn}`, natija: 1, sarlavha: "Yangi yilingiz bilan! 🎉", sub: `Sudoku ${c.n}×${c.n} yechildi`, y: e.y, b: e.b, v: soat.ms, u: st.u, x: st.x, m: st.m,
      tafsilot: [["Vaqt", fmt(soat.ms)], ["Urinishlar", st.u], ["Xatolar", st.x], ["Aniqlik", aniq + "%"], ["Maslahatlar", st.m]], qayta: sozlamaEkrani });
  }
  function tugma(e) {
    if (!st || st.tugadi || !st.k) return;
    const n = st.cfg.n, yol = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (yol) { e.preventDefault(); st.t = (st.t + yol + n * n) % (n * n); st.k[st.t].focus({ preventScroll: true }); return; }
    if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") { e.preventDefault(); return qoy(0); }
    if (e.key === "z" || e.key === "Z") return qaytar();
    const m = e.key.length === 1 ? RAQ.indexOf(e.key.toUpperCase()) : -1;
    if (m >= 0 && m < n) qoy(m + 1);
  }
  return { ochish, yopish, tugma };
})();

/* ============ SHAXMAT ============ */
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KD = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = KD.filter(d => d[0] && d[1]), ORTH = KD.filter(d => !d[0] || !d[1]);
const CR = new Int8Array(64).fill(15); CR[60] = 12; CR[63] = 14; CR[56] = 13; CR[4] = 3; CR[7] = 11; CR[0] = 7;
const VAL = [0, 100, 320, 330, 500, 900, 0];
const GLIF = { 1: "♟\uFE0E", 2: "♞\uFE0E", 3: "♝\uFE0E", 4: "♜\uFE0E", 5: "♛\uFE0E", 6: "♚\uFE0E" };
const sqn = i => "abcdefgh"[i & 7] + (8 - (i >> 3));
function shStart() {
  const b = new Int8Array(64), back = [4, 2, 3, 5, 6, 3, 2, 4];
  for (let c = 0; c < 8; c++) { b[c] = -back[c]; b[8 + c] = -1; b[48 + c] = 1; b[56 + c] = back[c]; }
  return { b, side: 1, castle: 15, ep: -1, half: 0, full: 1, k: [60, 4] };
}
function attacked(b, sq, by) {
  const r = sq >> 3, c = sq & 7, pr = by === 1 ? r + 1 : r - 1;
  if (pr >= 0 && pr < 8) for (const dc of [-1, 1]) { const cc = c + dc; if (cc >= 0 && cc < 8 && b[pr * 8 + cc] === by) return true; }
  for (const [dr, dc] of KN) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * 2) return true; }
  for (const [dr, dc] of KD) { const rr = r + dr, cc = c + dc; if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && b[rr * 8 + cc] === by * 6) return true; }
  for (const [dr, dc] of KD) {
    const diag = dr && dc; let rr = r + dr, cc = c + dc;
    while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) { const p = b[rr * 8 + cc]; if (p) { if (p === by * 5 || p === by * (diag ? 3 : 4)) return true; break; } rr += dr; cc += dc; }
  }
  return false;
}
function gen(S, kaps) {
  const b = S.b, s = S.side, mv = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p || (p > 0) !== (s > 0)) continue;
    const t = p < 0 ? -p : p, r = i >> 3, c = i & 7;
    if (t === 1) {
      const nr = r - s; if (nr < 0 || nr > 7) continue;
      const last = nr === 0 || nr === 7, f1 = nr * 8 + c;
      if (!b[f1]) {
        if (last) for (const q of [5, 4, 3, 2]) mv.push({ f: i, t: f1, p: q, fl: 0 });
        else if (!kaps) { mv.push({ f: i, t: f1, p: 0, fl: 0 }); if (r === (s === 1 ? 6 : 1) && !b[(r - 2 * s) * 8 + c]) mv.push({ f: i, t: (r - 2 * s) * 8 + c, p: 0, fl: 4 }); }
      }
      for (const dc of [-1, 1]) {
        const cc = c + dc; if (cc < 0 || cc > 7) continue;
        const to = nr * 8 + cc, q = b[to];
        if (q && (q > 0) !== (s > 0)) { if (last) for (const pp of [5, 4, 3, 2]) mv.push({ f: i, t: to, p: pp, fl: 0 }); else mv.push({ f: i, t: to, p: 0, fl: 0 }); }
        else if (!q && to === S.ep) mv.push({ f: i, t: to, p: 0, fl: 1 });
      }
    } else if (t === 2 || t === 6) {
      for (const [dr, dc] of (t === 2 ? KN : KD)) {
        const rr = r + dr, cc = c + dc; if (rr < 0 || rr > 7 || cc < 0 || cc > 7) continue;
        const to = rr * 8 + cc, q = b[to]; if (q && (q > 0) === (s > 0)) continue; if (kaps && !q) continue;
        mv.push({ f: i, t: to, p: 0, fl: 0 });
      }
      if (t === 6 && !kaps) {
        const by = -s;
        if (s === 1 && i === 60) {
          if ((S.castle & 1) && !b[61] && !b[62] && b[63] === 4 && !attacked(b, 60, by) && !attacked(b, 61, by) && !attacked(b, 62, by)) mv.push({ f: 60, t: 62, p: 0, fl: 2 });
          if ((S.castle & 2) && !b[59] && !b[58] && !b[57] && b[56] === 4 && !attacked(b, 60, by) && !attacked(b, 59, by) && !attacked(b, 58, by)) mv.push({ f: 60, t: 58, p: 0, fl: 3 });
        } else if (s === -1 && i === 4) {
          if ((S.castle & 4) && !b[5] && !b[6] && b[7] === -4 && !attacked(b, 4, by) && !attacked(b, 5, by) && !attacked(b, 6, by)) mv.push({ f: 4, t: 6, p: 0, fl: 2 });
          if ((S.castle & 8) && !b[3] && !b[2] && !b[1] && b[0] === -4 && !attacked(b, 4, by) && !attacked(b, 3, by) && !attacked(b, 2, by)) mv.push({ f: 4, t: 2, p: 0, fl: 3 });
        }
      }
    } else {
      for (const [dr, dc] of (t === 3 ? DIAG : t === 4 ? ORTH : KD)) {
        let rr = r + dr, cc = c + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const to = rr * 8 + cc, q = b[to];
          if (q) { if ((q > 0) !== (s > 0)) mv.push({ f: i, t: to, p: 0, fl: 0 }); break; }
          if (!kaps) mv.push({ f: i, t: to, p: 0, fl: 0 });
          rr += dr; cc += dc;
        }
      }
    }
  }
  return mv;
}
function make(S, m) {
  const b = S.b, s = S.side, p = b[m.f], u = { m, cap: b[m.t], castle: S.castle, ep: S.ep, half: S.half, p, epc: 0 };
  b[m.f] = 0;
  if (m.fl === 1) { const cs = m.t + (s === 1 ? 8 : -8); u.epc = b[cs]; b[cs] = 0; }
  b[m.t] = m.p ? s * m.p : p;
  if (m.fl === 2) { b[m.f + 1] = b[m.f + 3]; b[m.f + 3] = 0; } else if (m.fl === 3) { b[m.f - 1] = b[m.f - 4]; b[m.f - 4] = 0; }
  if (p === 6 * s) S.k[s === 1 ? 0 : 1] = m.t;
  S.castle &= CR[m.f] & CR[m.t]; S.ep = m.fl === 4 ? (m.f + m.t) >> 1 : -1;
  S.half = (p === s || u.cap) ? 0 : S.half + 1; if (s === -1) S.full++; S.side = -s;
  return u;
}
function unmake(S, u) {
  const m = u.m, b = S.b; S.side = -S.side; const s = S.side; if (s === -1) S.full--;
  b[m.f] = u.p; b[m.t] = u.cap;
  if (m.fl === 1) b[m.t + (s === 1 ? 8 : -8)] = u.epc;
  else if (m.fl === 2) { b[m.f + 3] = b[m.f + 1]; b[m.f + 1] = 0; } else if (m.fl === 3) { b[m.f - 4] = b[m.f - 1]; b[m.f - 1] = 0; }
  if (u.p === 6 * s) S.k[s === 1 ? 0 : 1] = m.f;
  S.castle = u.castle; S.ep = u.ep; S.half = u.half;
}
function legal(S, kaps) {
  const out = [];
  for (const m of gen(S, kaps)) { const u = make(S, m), mover = -S.side; if (!attacked(S.b, S.k[mover === 1 ? 0 : 1], S.side)) out.push(m); unmake(S, u); }
  return out;
}
function perft(S, d) { if (!d) return 1; let n = 0; for (const m of legal(S)) { const u = make(S, m); n += perft(S, d - 1); unmake(S, u); } return n; }
function baho(S) {
  let sc = 0; const b = S.b;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const t = p < 0 ? -p : p, r = i >> 3, c = i & 7, d = Math.abs(c - 3.5) + Math.abs(r - 3.5); let v = VAL[t];
    if (t === 1) { const pr = p > 0 ? 6 - r : r - 1; v += pr * 8 + (c === 3 || c === 4 ? pr * 3 : 0); }
    else if (t === 2 || t === 3) v += (7 - d) * 4;
    else if (t === 5) v += (7 - d) * 1.5;
    else if (t === 6) v += p > 0 ? (r === 7 ? 12 : -(7 - r) * 8) : (r === 0 ? 12 : -r * 8);
    sc += p > 0 ? v : -v;
  }
  return S.side === 1 ? sc : -sc;
}
const TIMEOUT = { t: 1 }; let nodes = 0;
function tartib(ms, b) { for (const m of ms) { const q = b[m.t]; m.o = (q ? 10 * VAL[q < 0 ? -q : q] - VAL[Math.abs(b[m.f])] / 10 : 0) + (m.p ? VAL[m.p] : 0) + (m.fl === 1 ? 1000 : 0); } ms.sort((x, y) => y.o - x.o); }
function qs(S, al, be, dd) {
  const st = baho(S); if (st >= be) return be; if (st > al) al = st; if (dd >= 6) return al;
  const ms = legal(S, true); tartib(ms, S.b);
  for (const m of ms) { const u = make(S, m); const v = -qs(S, -be, -al, dd + 1); unmake(S, u); if (v >= be) return be; if (v > al) al = v; }
  return al;
}
function srch(S, d, al, be, ply, dl) {
  if ((++nodes & 511) === 0 && performance.now() > dl) throw TIMEOUT;
  if (S.half >= 100) return 0;
  if (d === 0) return qs(S, al, be, 0);
  const ms = legal(S); if (!ms.length) return attacked(S.b, S.k[S.side === 1 ? 0 : 1], -S.side) ? -99000 + ply : 0;
  tartib(ms, S.b);
  for (const m of ms) { const u = make(S, m); const v = -srch(S, d - 1, -be, -al, ply + 1, dl); unmake(S, u); if (v >= be) return be; if (v > al) al = v; }
  return al;
}
const SH_DAR = [{ d: 1, ms: 400, noise: 140 }, { d: 2, ms: 1200, noise: 20 }, { d: 4, ms: 2500, noise: 0 }];
function aiTanla(S0, cfg) {
  const S = { b: S0.b.slice(), side: S0.side, castle: S0.castle, ep: S0.ep, half: S0.half, full: S0.full, k: S0.k.slice() };
  const root = legal(S); if (!root.length) return null; tartib(root, S.b);
  const dl = performance.now() + cfg.ms, nz = new Map(root.map(m => [m, Math.random() * cfg.noise])); nodes = 0; let best = root[0];
  try {
    for (let d = 1; d <= cfg.d; d++) {
      let bv = -Infinity, bm = null, al = -Infinity; const sc = new Map();
      for (const m of root) {
        const u = make(S, m), v = -srch(S, d - 1, -Infinity, cfg.noise ? Infinity : -al, 1, dl); unmake(S, u);
        const w = v + nz.get(m); sc.set(m, w); if (w > bv) { bv = w; bm = m; } if (v > al) al = v;
      }
      best = bm; root.sort((x, y) => sc.get(y) - sc.get(x));
    }
  } catch (e) { if (e !== TIMEOUT) throw e; }
  return best;
}
const kamMat = b => { const l = []; for (let i = 0; i < 64; i++) if (b[i] && Math.abs(b[i]) !== 6) l.push(Math.abs(b[i])); return !l.length || (l.length === 1 && (l[0] === 2 || l[0] === 3)); };
const vsBall = (nat, dar, ur, tez) => {
  const base = [60, 120, 220][dar], b = nat === 1 ? base + Math.max(0, tez - ur) * [1, 2, 3][dar] : nat === 0.5 ? Math.round(base * 0.3) : 5;
  return { b: Math.round(b), y: nat === 1 ? Math.min(5, 3 + (dar >= 1 ? 1 : 0) + (ur <= tez ? 1 : 0)) : nat === 0.5 ? 2 : 1 };
};
const DARNOM = ["Oson", "O'rta", "Qiyin"];
// Har bir qaytarish ballni 15% ga kamaytiradi (kamida 40% qoladi), 5 yulduz berilmaydi
const jarima = (e, q) => q ? { b: Math.round(e.b * Math.max(0.4, 1 - 0.15 * q)), y: Math.min(e.y, 4) } : e;
const Shaxmat = (() => {
  let root, ch = null, soat = null, sz = { mode: "ai", dar: 1, rang: 1 };
  function ochish(r) { root = r; setup(); }
  function yopish() { if (soat) soat.stop(); ch = null; soat = null; }
  function setup() {
    yopish(); root.replaceChildren();
    const mode = tanlov("Rejim", [{ k: "ai", t: "Kompyuterga qarshi" }, { k: "2", t: "Ikki o'yinchi" }], sz.mode, k => { sz.mode = k; ai.el.hidden = rang.el.hidden = k !== "ai"; });
    const ai = tanlov("Daraja", DARNOM.map((t, k) => ({ k, t })), sz.dar, k => { sz.dar = k; });
    const rang = tanlov("Siz", [{ k: 1, t: "♔ Oq (birinchi)" }, { k: -1, t: "♚ Qora" }], sz.rang, k => { sz.rang = k; });
    ai.el.hidden = rang.el.hidden = sz.mode !== "ai";
    root.append(h("h2", { text: "Shaxmat" }), h("div", { class: "oyna sozlama" }, mode.el, ai.el, rang.el, h("div", { class: "amal" }, h("button", { class: "asosiy", type: "button", onclick: boshla }, "♞ Boshlash"))));
  }
  function boshla() {
    ch = { S: shStart(), mode: sz.mode, dar: sz.dar, oq: sz.mode === "ai" ? sz.rang : 1, tanl: -1, last: null, tugadi: false, moves: [], rep: new Map(), u: 0, ai: false, kut: null, tarix: [], q: 0 };
    ch.legal = legal(ch.S); ch.rep.set(poz(ch.S), 1);
    root.replaceChildren();
    const stat = statQator([["v", "⏱"], ["u", "🎯 Yurish"]]); ch.stat = stat; soat = new Soat(stat.sp.v);
    ch.xab = h("p", { class: "xabar", role: "status" }); ch.board = h("div", { class: "t8" }); ch.ro = h("div", { class: "yurishlar" }); ch.pr = h("div", { class: "promo", hidden: true });
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: "Shaxmat" }), h("span", { class: "chip2", text: ch.mode === "ai" ? DARNOM[ch.dar] : "2 kishi" })), stat.el, ch.xab, ch.board, ch.pr, ch.ro,
      h("div", { class: "amal" }, h("button", { type: "button", onclick: qaytar }, "↶ Qaytarish"), tasdiqBtn("🏳 Taslim bo'lish", () => tugat(ch.mode === "ai" ? { g: -ch.oq, sabab: "Taslim bo'ldingiz" } : { g: -ch.S.side, sabab: "Taslim" }), () => !ch.tugadi), h("button", { type: "button", onclick: setup }, "⚙ Sozlamalar")));
    chiz(); if (ch.mode === "ai" && ch.S.side !== ch.oq) aiKut();
  }
  const poz = S => Array.prototype.join.call(S.b, ",") + "|" + S.side + S.castle + S.ep;
  function chiz() {
    const S = ch.S, flip = ch.mode === "ai" && ch.oq === -1, chk = attacked(S.b, S.k[S.side === 1 ? 0 : 1], -S.side);
    const maq = ch.tanl >= 0 ? ch.legal.filter(m => m.f === ch.tanl) : [], yo = new Map(maq.map(m => [m.t, m]));
    ch.board.replaceChildren();
    for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
      const r = flip ? 7 - vr : vr, c = flip ? 7 - vc : vc, i = r * 8 + c, p = S.b[i];
      const k = h("button", { type: "button", class: "k", "aria-label": sqn(i) + (p ? " " + (p > 0 ? "oq" : "qora") + " " + ["", "piyoda", "ot", "fil", "rux", "vazir", "shoh"][Math.abs(p)] : "") });
      if ((r + c) % 2) k.classList.add("q");
      if (ch.last && (ch.last[0] === i || ch.last[1] === i)) k.classList.add("son");
      if (i === ch.tanl) k.classList.add("tn");
      if (p === 6 * S.side && chk) k.classList.add("shoh");
      if (yo.has(i)) { k.classList.add("yo"); if (p || yo.get(i).fl === 1) k.classList.add("ol"); }
      if (vc === 0) k.append(h("span", { class: "rk", text: String(8 - r) })); if (vr === 7) k.append(h("span", { class: "fl", text: "abcdefgh"[c] }));
      if (p) k.append(h("span", { class: p > 0 ? "oq" : "qr", text: GLIF[Math.abs(p)] }));
      k.onclick = () => klik(i); ch.board.append(k);
    }
    ch.stat.set("u", ch.u); ch.ro.textContent = ch.moves.map((m, j) => (j % 2 ? "" : (j / 2 + 1) + ". ") + m).join("  ");
    ch.ro.scrollTop = 1e6;
    if (!ch.tugadi) { const kim = S.side === 1 ? "Oq" : "Qora"; ch.xab.textContent = ch.ai ? "Kompyuter o'ylayapti…" : (chk ? "Shoh! " : "") + (ch.mode === "ai" ? "Sizning yurishingiz" : kim + " yuradi"); ch.xab.className = "xabar" + (chk ? " xato" : ""); }
  }
  function klik(i) {
    if (ch.tugadi || ch.ai || ch.kut || (ch.mode === "ai" && ch.S.side !== ch.oq)) return;
    const p = ch.S.b[i], own = p && (p > 0) === (ch.S.side > 0);
    if (ch.tanl >= 0) {
      const ms = ch.legal.filter(m => m.f === ch.tanl && m.t === i);
      if (ms.length) { if (ms.length > 1) return promo(ms); return yur(ms[0]); }
    }
    if (own && ch.legal.some(m => m.f === i)) ch.tanl = ch.tanl === i ? -1 : i; else ch.tanl = -1;
    chiz();
  }
  function promo(ms) {
    ch.kut = ms; ch.pr.hidden = false;
    ch.pr.replaceChildren(h("span", { class: "kichik", text: "Piyoda o'rniga:" }), ...ms.map(m => h("button", { type: "button", onclick: () => { ch.kut = null; ch.pr.hidden = true; yur(m); } }, GLIF[m.p])));
  }
  function nom(m, cap) {
    if (m.fl === 2) return "O-O"; if (m.fl === 3) return "O-O-O";
    return sqn(m.f) + (cap ? "×" : "–") + sqn(m.t) + (m.p ? "=" + "?PNBRQ"[m.p] : "");
  }
  function yur(m) {
    const S = ch.S, mover = S.side, cap = S.b[m.t] !== 0 || m.fl === 1; if (cap) OVOZ.ur(); else OVOZ.yur();
    if (ch.mode !== "ai" || mover === ch.oq) ch.tarix.push({ S: { ...S, b: S.b.slice(), k: S.k.slice() }, n: ch.moves.length, last: ch.last, rep: new Map(ch.rep), u: ch.u });
      ch.moves.push(nom(m, cap)); ch.last = [m.f, m.t]; ch.tanl = -1; soat.start();
    make(S, m); if (ch.mode !== "ai" || mover === ch.oq) ch.u++;
    const k = poz(S); ch.rep.set(k, (ch.rep.get(k) || 0) + 1);
    ch.legal = legal(S);
    const chk = attacked(S.b, S.k[S.side === 1 ? 0 : 1], -S.side); let nat = null;
    if (!ch.legal.length) nat = chk ? { g: -S.side, sabab: "Mat!" } : { g: 0, sabab: "Pat: durang" };
    else if (S.half >= 100) nat = { g: 0, sabab: "50 yurish qoidasi: durang" };
    else if (ch.rep.get(k) >= 3) nat = { g: 0, sabab: "Uch marta takror: durang" };
    else if (kamMat(S.b)) nat = { g: 0, sabab: "Material yetarli emas: durang" };
    chiz(); if (nat) return tugat(nat);
    if (ch.mode === "ai" && S.side !== ch.oq) aiKut();
  }
  function qaytar() {
    if (!ch || ch.tugadi || ch.ai || ch.kut || !ch.tarix.length) return;
    const t = ch.tarix.pop(); ch.S = t.S; ch.moves.length = t.n; ch.last = t.last; ch.rep = t.rep; ch.u = t.u; ch.tanl = -1; ch.q++; ch.legal = legal(ch.S); chiz();
  }
  async function aiKut() { ch.ai = true; chiz(); const oyin = ch; await wait(80); if (ch !== oyin || ch.tugadi) return; const m = aiTanla(ch.S, SH_DAR[ch.dar]); ch.ai = false; if (m && ch && !ch.tugadi) yur(m); }
  function tugat(nat) {
    if (ch.tugadi) return; ch.tugadi = true; soat.stop(); ch.xab.textContent = nat.sabab; ch.xab.className = "xabar";
    const nom2 = nat.g === 1 ? "Oq yutdi" : nat.g === -1 ? "Qora yutdi" : "Durang";
    if (ch.mode !== "ai") return yakun({ oyin: "shaxmat", t: "2 kishi", natija: nat.g === 0 ? 0.5 : 1, sarlavha: nom2 + "!", sub: nat.sabab, yoz: false, tafsilot: [["Yurishlar", ch.moves.length], ["Vaqt", fmt(soat.ms)]], qayta: boshla });
    const natija = nat.g === 0 ? 0.5 : nat.g === ch.oq ? 1 : 0, e = jarima(vsBall(natija, ch.dar, ch.u, 30), ch.q);
    yakun({ oyin: "shaxmat", t: DARNOM[ch.dar], natija, sarlavha: natija === 1 ? "G'alaba! ♞" : natija === 0.5 ? "Durang" : "Mag'lub bo'ldingiz", sub: nat.sabab, y: e.y, b: e.b, v: soat.ms, u: ch.u, x: 0, m: 0, tafsilot: [["Yurishlar (siz)", ch.u], ["Vaqt", fmt(soat.ms)], ["Daraja", DARNOM[ch.dar]], ["Qaytarishlar", ch.q]], qayta: boshla });
  }
  return { ochish, yopish };
})();

/* ============ SHASHKA (rus shashkasi) ============ */
const SD = [[-1, -1], [-1, 1], [1, -1], [1, 1]], inb = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
function shaStart() { const b = new Int8Array(64); for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2 === 1) { if (r < 3) b[r * 8 + c] = -1; else if (r > 4) b[r * 8 + c] = 1; } return b; }
function canCap(b, pos, king, side, capd) {
  for (const [dr, dc] of SD) {
    let r = (pos >> 3) + dr, c = (pos & 7) + dc;
    if (king) while (inb(r, c) && b[r * 8 + c] === 0) { r += dr; c += dc; }
    if (!inb(r, c)) continue;
    const q = r * 8 + c; if (b[q] * side < 0 && !capd.includes(q)) { const r2 = r + dr, c2 = c + dc; if (inb(r2, c2) && b[r2 * 8 + c2] === 0) return true; }
  }
  return false;
}
function shaCaps(b, sq, side) {
  const p = b[sq], out = []; b[sq] = 0;
  (function dfs(pos, king, capd, path) {
    let any = false;
    for (const [dr, dc] of SD) {
      let r = (pos >> 3) + dr, c = (pos & 7) + dc;
      if (!king) {
        if (!inb(r, c)) continue; const q = r * 8 + c;
        if (b[q] * side < 0 && !capd.includes(q)) { const r2 = r + dr, c2 = c + dc; if (inb(r2, c2) && b[r2 * 8 + c2] === 0) { any = true; capd.push(q); dfs(r2 * 8 + c2, side === 1 ? r2 === 0 : r2 === 7, capd, path + 1); capd.pop(); } }
      } else {
        while (inb(r, c) && b[r * 8 + c] === 0) { r += dr; c += dc; }
        if (!inb(r, c)) continue; const q = r * 8 + c; if (!(b[q] * side < 0) || capd.includes(q)) continue;
        const lands = []; let r2 = r + dr, c2 = c + dc; while (inb(r2, c2) && b[r2 * 8 + c2] === 0) { lands.push(r2 * 8 + c2); r2 += dr; c2 += dc; }
        if (!lands.length) continue; any = true; capd.push(q);
        const wc = lands.filter(l => canCap(b, l, true, side, capd));
        for (const l of (wc.length ? wc : lands)) dfs(l, true, capd, path + 1); capd.pop();
      }
    }
    if (!any && path) out.push({ f: sq, t: pos, caps: capd.slice(), k: king, cap: true });
  })(sq, Math.abs(p) === 2, [], 0);
  b[sq] = p; return out;
}
function shaGen(b, side) {
  const caps = []; for (let i = 0; i < 64; i++) if (b[i] * side > 0) caps.push(...shaCaps(b, i, side));
  if (caps.length) return caps;
  const q = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (p * side <= 0) continue; const king = Math.abs(p) === 2, r = i >> 3, c = i & 7;
    for (const [dr, dc] of SD) {
      if (!king) { if (dr !== -side) continue; const rr = r + dr, cc = c + dc; if (inb(rr, cc) && !b[rr * 8 + cc]) q.push({ f: i, t: rr * 8 + cc, caps: [], k: side === 1 ? rr === 0 : rr === 7 }); }
      else { let rr = r + dr, cc = c + dc; while (inb(rr, cc) && !b[rr * 8 + cc]) { q.push({ f: i, t: rr * 8 + cc, caps: [], k: true }); rr += dr; cc += dc; } }
    }
  }
  return q;
}
function shaApply(b, m, side) { const nb = b.slice(); nb[m.f] = 0; for (const q of m.caps) nb[q] = 0; nb[m.t] = m.k ? 2 * side : side; return nb; }
function shaBaho(b) {
  let s = 0;
  for (let i = 0; i < 64; i++) { const p = b[i]; if (!p) continue; const r = i >> 3, c = i & 7, a = Math.abs(p); let v = a === 2 ? 330 : 100 + (p > 0 ? 7 - r : r) * 5; if (a === 1 && (c === 0 || c === 7)) v += 2; if (a === 1 && ((p > 0 && r === 7) || (p < 0 && r === 0))) v += 8; s += p > 0 ? v : -v; }
  return s;
}
function shaNeg(b, side, d, al, be, ply, dl) {
  if ((++nodes & 255) === 0 && performance.now() > dl) throw TIMEOUT;
  const ms = shaGen(b, side); if (!ms.length) return -10000 + ply;
  if (d <= 0) { if (ms[0].cap && ply < 16) d = 1; else return side * shaBaho(b); }
  for (const m of ms) { const v = -shaNeg(shaApply(b, m, side), -side, d - 1, -be, -al, ply + 1, dl); if (v >= be) return be; if (v > al) al = v; }
  return al;
}
const SA_DAR = [{ d: 2, ms: 400, noise: 40 }, { d: 4, ms: 1200, noise: 8 }, { d: 8, ms: 2200, noise: 0 }];
function shaAi(b, side, cfg) {
  const root = shaGen(b, side); if (!root.length) return null;
  const nz = new Map(root.map(m => [m, Math.random() * cfg.noise])), dl = performance.now() + cfg.ms; nodes = 0; let best = root[0];
  try {
    for (let d = 1; d <= cfg.d; d++) {
      let bv = -Infinity, bm = null; const sc = new Map();
      for (const m of root) { const v = -shaNeg(shaApply(b, m, side), -side, d - 1, -Infinity, Infinity, 1, dl) + nz.get(m); sc.set(m, v); if (v > bv) { bv = v; bm = m; } }
      best = bm; root.sort((x, y) => sc.get(y) - sc.get(x));
    }
  } catch (e) { if (e !== TIMEOUT) throw e; }
  return best;
}
const Shashka = (() => {
  let root, g = null, soat = null, sz = { mode: "ai", dar: 1 };
  function ochish(r) { root = r; setup(); }
  function yopish() { if (soat) soat.stop(); g = null; soat = null; }
  function setup() {
    yopish(); root.replaceChildren();
    const mode = tanlov("Rejim", [{ k: "ai", t: "Kompyuterga qarshi" }, { k: "2", t: "Ikki o'yinchi" }], sz.mode, k => { sz.mode = k; ai.el.hidden = k !== "ai"; });
    const ai = tanlov("Daraja", DARNOM.map((t, k) => ({ k, t })), sz.dar, k => { sz.dar = k; }); ai.el.hidden = sz.mode !== "ai";
    root.append(h("h2", { text: "Shashka" }), h("div", { class: "oyna sozlama" }, mode.el, ai.el, h("p", { class: "kichik", text: "Rus shashkasi: urish majburiy, oddiy dona orqaga ham uradi, dama uzoqqa yuradi. Siz oq donalar bilan pastdan boshlaysiz." }), h("div", { class: "amal" }, h("button", { class: "asosiy", type: "button", onclick: boshla }, "⚪ Boshlash"))));
  }
  function boshla() {
    g = { b: shaStart(), side: 1, mode: sz.mode, dar: sz.dar, tanl: -1, last: null, tugadi: false, u: 0, kc: 0, ai: false, tarix: [], q: 0 };
    g.ms = shaGen(g.b, 1); root.replaceChildren();
    const stat = statQator([["v", "⏱"], ["u", "🎯 Yurish"]]); g.stat = stat; soat = new Soat(stat.sp.v);
    g.xab = h("p", { class: "xabar", role: "status" }); g.board = h("div", { class: "t8" });
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: "Shashka" }), h("span", { class: "chip2", text: g.mode === "ai" ? DARNOM[g.dar] : "2 kishi" })), stat.el, g.xab, g.board,
      h("div", { class: "amal" }, h("button", { type: "button", onclick: qaytar }, "↶ Qaytarish"), tasdiqBtn("🏳 Taslim bo'lish", () => tugat(g.mode === "ai" ? -1 : -g.side, "Taslim bo'ldingiz"), () => !g.tugadi), h("button", { type: "button", onclick: setup }, "⚙ Sozlamalar")));
    chiz();
  }
  function chiz() {
    const must = g.ms.length && g.ms[0].cap, from = new Set(g.ms.map(m => m.f)), tg = new Map(g.ms.filter(m => m.f === g.tanl).map(m => [m.t, m]));
    g.board.replaceChildren();
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const i = r * 8 + c, p = g.b[i], k = h("button", { type: "button", class: "k", "aria-label": `${"abcdefgh"[c]}${8 - r}` });
      if ((r + c) % 2) k.classList.add("q"); if (g.last && (g.last[0] === i || g.last[1] === i)) k.classList.add("son"); if (i === g.tanl) k.classList.add("tn");
      if (tg.has(i)) { k.classList.add("yo"); if (tg.get(i).cap) k.classList.add("ol"); }
      if (p) { const d = h("span", { class: "dona " + (p > 0 ? "oq" : "qr"), text: Math.abs(p) === 2 ? "♛\uFE0E" : "" }); k.append(d); if (must && from.has(i) && (g.mode === "2" || g.side === 1)) k.classList.add("maj"); }
      k.onclick = () => klik(i); g.board.append(k);
    }
    g.stat.set("u", g.u);
    if (!g.tugadi) { g.xab.textContent = g.ai ? "Kompyuter o'ylayapti…" : (must ? "Majburiy urish! " : "") + (g.mode === "ai" ? "Sizning yurishingiz" : (g.side === 1 ? "Oq" : "Qizil") + " yuradi"); g.xab.className = "xabar"; }
  }
  function klik(i) {
    if (g.tugadi || g.ai || (g.mode === "ai" && g.side !== 1)) return;
    if (g.tanl >= 0) { const ms = g.ms.filter(m => m.f === g.tanl && m.t === i); if (ms.length) return yur(ms.sort((a, b) => b.caps.length - a.caps.length)[0]); }
    if (g.ms.some(m => m.f === i)) g.tanl = g.tanl === i ? -1 : i; else { g.tanl = -1; if (g.b[i] * g.side > 0 && g.ms.length && g.ms[0].cap) { chiz(); g.xab.textContent = "Majburiy urish! Boshqa dona bilan urishingiz kerak."; g.xab.className = "xabar xato"; return; } }
    chiz();
  }
  function yur(m) {
    const mover = g.side, qirol = Math.abs(g.b[m.f]) === 2; soat.start(); if (g.mode === "2" || mover === 1) g.tarix.push({ b: g.b, side: g.side, last: g.last, u: g.u, kc: g.kc }); if (m.cap) OVOZ.ur(); else OVOZ.yur();
    g.b = shaApply(g.b, m, mover); g.last = [m.f, m.t]; g.tanl = -1; g.kc = (qirol && !m.cap) ? g.kc + 1 : 0;
    if (g.mode === "2" || mover === 1) g.u++;
    g.side = -mover; g.ms = shaGen(g.b, g.side); chiz();
    if (!g.ms.length) return tugat(mover, mover === 1 ? "Qizil donalar qolmadi yoki yura olmaydi" : "Oq donalar yura olmaydi");
    if (g.kc >= 30) return tugat(0, "Dama yurishlari: durang");
    if (g.mode === "ai" && g.side === -1) aiKut();
  }
  function qaytar() {
    if (!g || g.tugadi || g.ai || !g.tarix.length) return;
    Object.assign(g, g.tarix.pop()); g.tanl = -1; g.q++; g.ms = shaGen(g.b, g.side); chiz();
  }
  async function aiKut() { g.ai = true; chiz(); const oyin = g; await wait(80); if (g !== oyin || g.tugadi) return; const m = shaAi(g.b, -1, SA_DAR[g.dar]); g.ai = false; if (m && g && !g.tugadi) yur(m); }
  function tugat(g0, sabab) {
    if (g.tugadi) return; g.tugadi = true; soat.stop(); g.xab.textContent = sabab;
    if (g.mode !== "ai") return yakun({ oyin: "shashka", t: "2 kishi", natija: g0 === 0 ? 0.5 : 1, sarlavha: g0 === 0 ? "Durang" : (g0 === 1 ? "Oq yutdi!" : "Qizil yutdi!"), sub: sabab, yoz: false, tafsilot: [["Vaqt", fmt(soat.ms)]], qayta: boshla });
    const natija = g0 === 0 ? 0.5 : g0 === 1 ? 1 : 0, e = jarima(vsBall(natija, g.dar, g.u, 25), g.q);
    yakun({ oyin: "shashka", t: DARNOM[g.dar], natija, sarlavha: natija === 1 ? "G'alaba! ⚪" : natija === 0.5 ? "Durang" : "Mag'lub bo'ldingiz", sub: sabab, y: e.y, b: e.b, v: soat.ms, u: g.u, x: 0, m: 0, tafsilot: [["Yurishlar (siz)", g.u], ["Vaqt", fmt(soat.ms)], ["Daraja", DARNOM[g.dar]], ["Qaytarishlar", g.q]], qayta: boshla });
  }
  return { ochish, yopish };
})();

/* ============ 4 KETMA-KET ============ */
function c4Drop(b, col, p) { for (let r = 5; r >= 0; r--) if (!b[r * 7 + col]) { b[r * 7 + col] = p; return r; } return -1; }
function c4Win(b, p) {
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = []; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr > 5 || cc < 0 || cc > 6 || b[rr * 7 + cc] !== p) break; cells.push(rr * 7 + cc); }
    if (cells.length === 4) return cells;
  }
  return null;
}
function c4Baho(b, p) {
  let s = 0; for (let r = 0; r < 6; r++) if (b[r * 7 + 3] === p) s += 3; else if (b[r * 7 + 3] === -p) s -= 3;
  for (let r = 0; r < 6; r++) for (let c = 0; c < 7; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    let a = 0, o = 0, ok = true; for (let k = 0; k < 4; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr > 5 || cc < 0 || cc > 6) { ok = false; break; } const v = b[rr * 7 + cc]; if (v === p) a++; else if (v === -p) o++; }
    if (!ok || (a && o)) continue; if (a === 3) s += 5; else if (a === 2) s += 2; if (o === 3) s -= 6; else if (o === 2) s -= 2;
  }
  return s;
}
const c4Cols = [3, 2, 4, 1, 5, 0, 6];
function c4Neg(b, p, d, al, be) {
  if (c4Win(b, -p)) return -100000 - d; if (!b.includes(0)) return 0; if (d === 0) return c4Baho(b, p);
  for (const c of c4Cols) { if (b[c]) continue; const r = c4Drop(b, c, p); const v = -c4Neg(b, -p, d - 1, -be, -al); b[r * 7 + c] = 0; if (v >= be) return be; if (v > al) al = v; }
  return al;
}
function c4Ai(b, dar) {
  const free = c4Cols.filter(c => !b[c]);
  if (dar === 0 && Math.random() < 0.3) return free[rnd(free.length)];
  for (const p of (dar === 0 && Math.random() < 0.5 ? [] : [2, 1])) for (const c of free) { const nb = b.slice(); c4Drop(nb, c, p); if (c4Win(nb, p)) return c; }
  let best = free[0], bv = -Infinity; const depth = [2, 4, 6][dar];
  for (const c of free) { const nb = b.slice(); c4Drop(nb, c, 2); const v = -c4Neg(nb, 1, depth - 1, -Infinity, Infinity) + (dar < 2 ? Math.random() * 3 : 0); if (v > bv) { bv = v; best = c; } }
  return best;
}
const Qator4 = (() => {
  let root, g = null, soat = null, sz = { dar: 1 };
  function ochish(r) { root = r; setup(); } function yopish() { if (soat) soat.stop(); g = null; soat = null; }
  function setup() {
    yopish(); root.replaceChildren();
    const ai = tanlov("Daraja", DARNOM.map((t, k) => ({ k, t })), sz.dar, k => { sz.dar = k; });
    root.append(h("h2", { text: "4 ketma-ket" }), h("div", { class: "oyna sozlama" }, ai.el, h("p", { class: "kichik", text: "Ustunni tanlang, dona pastga tushadi. Gorizontal, vertikal yoki diagonal bo'yicha to'rtta qizil dona tizing. Siz qizil bilan boshlaysiz." }), h("div", { class: "amal" }, h("button", { class: "asosiy", type: "button", onclick: boshla }, "🔴 Boshlash"))));
  }
  function boshla() {
    g = { b: new Array(42).fill(0), dar: sz.dar, u: 0, tugadi: false, ai: false, win: [], yangi: -1 }; root.replaceChildren();
    const stat = statQator([["v", "⏱"], ["u", "🎯 Urinish"]]); g.stat = stat; soat = new Soat(stat.sp.v); g.xab = h("p", { class: "xabar", role: "status" }); g.board = h("div", { class: "c4" });
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: "4 ketma-ket" }), h("span", { class: "chip2", text: DARNOM[g.dar] })), stat.el, g.xab, g.board, h("div", { class: "amal" }, h("button", { type: "button", onclick: setup }, "⚙ Sozlamalar")));
    chiz();
  }
  function chiz() {
    g.board.replaceChildren();
    for (let c = 0; c < 7; c++) {
      const btn = h("button", { type: "button", "aria-label": (c + 1) + "-ustun", disabled: g.tugadi || g.ai || !!g.b[c], onclick: () => klik(c) });
      for (let r = 0; r < 6; r++) { const v = g.b[r * 7 + c], u = h("span", { class: "u" + (v ? " p" + v : "") + (g.win.includes(r * 7 + c) ? " g" : "") + (r * 7 + c === g.yangi ? " n" : "") }); btn.append(u); }
      g.board.append(btn);
    }
    g.stat.set("u", g.u); if (!g.tugadi) { g.xab.textContent = g.ai ? "Kompyuter o'ylayapti…" : "Sizning yurishingiz"; g.xab.className = "xabar"; }
  }
  function klik(c) {
    if (g.tugadi || g.ai || g.b[c]) return; soat.start();
    const r = c4Drop(g.b, c, 1); OVOZ.qoy(); g.u++; g.yangi = r * 7 + c; if (tek(1)) return; g.ai = true; chiz();
    const oyin = g; setTimeout(() => { if (g !== oyin) return; const col = c4Ai(g.b, g.dar), rr = c4Drop(g.b, col, 2); g.yangi = rr * 7 + col; g.ai = false; OVOZ.yur(); if (!tek(2)) chiz(); }, 350);
  }
  function tek(p) {
    const w = c4Win(g.b, p); g.win = w || [];
    if (w) { chiz(); tugat(p === 1 ? 1 : 0); return true; }
    if (!g.b.includes(0)) { chiz(); tugat(0.5); return true; } return false;
  }
  function tugat(natija) {
    g.tugadi = true; soat.stop(); const e = vsBall(natija, g.dar, g.u, 12);
    yakun({ oyin: "4-qator", t: DARNOM[g.dar], natija, sarlavha: natija === 1 ? "G'alaba! 🔴" : natija === 0.5 ? "Durang" : "Mag'lub bo'ldingiz", sub: natija === 1 ? "To'rtta dona tizildi" : natija === 0 ? "Kompyuter to'rttani tizdi" : "Taxta to'ldi", y: e.y, b: e.b, v: soat.ms, u: g.u, x: 0, m: 0, tafsilot: [["Tashlangan donalar", g.u], ["Vaqt", fmt(soat.ms)]], qayta: boshla });
  }
  return { ochish, yopish };
})();

/* ============ KRESTIK-NOL ============ */
const KN_TUR = { 3: { s: 3, k: 3, nom: "3×3" }, 5: { s: 5, k: 4, nom: "5×5 (4 ta)" } };
function knWin(b, S, K, p) {
  for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = []; for (let k = 0; k < K; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= S || cc < 0 || cc >= S || b[rr * S + cc] !== p) break; cells.push(rr * S + cc); }
    if (cells.length === K) return cells;
  }
  return null;
}
function knMinimax(b, p, S, K) {
  if (knWin(b, S, K, 2)) return 1; if (knWin(b, S, K, 1)) return -1; if (!b.includes(0)) return 0;
  let best = p === 2 ? -2 : 2;
  for (let i = 0; i < b.length; i++) if (!b[i]) { b[i] = p; const v = knMinimax(b, 3 - p, S, K); b[i] = 0; if (p === 2 ? v > best : v < best) best = v; }
  return best;
}
function knAi(b, S, K, dar) {
  const free = b.map((v, i) => v ? -1 : i).filter(i => i >= 0);
  if (dar === 0 && Math.random() < 0.5) return free[rnd(free.length)];
  if (dar === 2 && S === 3) {
    let best = [], bv = -2; for (const i of free) { b[i] = 2; const v = knMinimax(b, 1, S, K); b[i] = 0; if (v > bv) { bv = v; best = [i]; } else if (v === bv) best.push(i); } return best[rnd(best.length)];
  }
  const w = [0.5, 1, 8, 80, 800, 8000], sc = new Array(b.length).fill(0);
  for (let r = 0; r < S; r++) for (let c = 0; c < S; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
    const cells = []; let a = 0, o = 0, ok = true;
    for (let k = 0; k < K; k++) { const rr = r + dr * k, cc = c + dc * k; if (rr < 0 || rr >= S || cc < 0 || cc >= S) { ok = false; break; } cells.push(rr * S + cc); const v = b[rr * S + cc]; if (v === 2) a++; else if (v === 1) o++; }
    if (!ok || (a && o)) continue; const val = a ? w[a] : w[o] * 0.95;
    for (const i of cells) if (!b[i]) sc[i] += val;
  }
  const j = dar === 1 ? 0.35 : 0.1; let best = free[0], bv = -1;
  for (const i of free) { const v = sc[i] * (1 + Math.random() * j) + (Math.abs(i % S - (S - 1) / 2) + Math.abs(((i / S) | 0) - (S - 1) / 2) < 1.2 ? 0.3 : 0); if (v > bv) { bv = v; best = i; } }
  return best;
}
const Krestik = (() => {
  let root, g = null, soat = null, sz = { tur: 3, dar: 1 };
  function ochish(r) { root = r; setup(); } function yopish() { if (soat) soat.stop(); g = null; soat = null; }
  function setup() {
    yopish(); root.replaceChildren();
    const tur = tanlov("Taxta", [3, 5].map(k => ({ k, t: KN_TUR[k].nom })), sz.tur, k => { sz.tur = k; });
    const ai = tanlov("Daraja", DARNOM.map((t, k) => ({ k, t })), sz.dar, k => { sz.dar = k; });
    root.append(h("h2", { text: "Krestik-nol" }), h("div", { class: "oyna sozlama" }, tur.el, ai.el, h("p", { class: "kichik", text: "Siz ❄️ bilan o'ynaysiz, kompyuter 🎄 bilan. 3×3 da uchta, 5×5 da to'rtta belgini qator tizing." }), h("div", { class: "amal" }, h("button", { class: "asosiy", type: "button", onclick: boshla }, "❄️ Boshlash"))));
  }
  function boshla() {
    const T = KN_TUR[sz.tur]; g = { S: T.s, K: T.k, b: new Array(T.s * T.s).fill(0), dar: sz.dar, u: 0, tugadi: false, win: [], nom: T.nom }; root.replaceChildren();
    const stat = statQator([["v", "⏱"], ["u", "🎯 Urinish"]]); g.stat = stat; soat = new Soat(stat.sp.v); g.xab = h("p", { class: "xabar", role: "status" }); g.board = h("div", { class: "kn", style: `--s:${g.S}` });
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: "Krestik-nol" }), h("span", { class: "chip2", text: g.nom + " · " + DARNOM[g.dar] })), stat.el, g.xab, g.board, h("div", { class: "amal" }, h("button", { type: "button", onclick: setup }, "⚙ Sozlamalar")));
    chiz();
  }
  function chiz() {
    g.board.replaceChildren(...g.b.map((v, i) => h("button", { type: "button", class: (v ? "p" + v : "") + (g.win.includes(i) ? " g" : ""), disabled: g.tugadi || !!v, "aria-label": `${(i / g.S | 0) + 1}-qator, ${i % g.S + 1}-ustun`, onclick: () => klik(i) }, v === 1 ? "❄" : v === 2 ? "🎄" : "")));
    g.stat.set("u", g.u); if (!g.tugadi) { g.xab.textContent = "Sizning yurishingiz"; g.xab.className = "xabar"; }
  }
  function tek(p) { const w = knWin(g.b, g.S, g.K, p); g.win = w || []; if (w) { chiz(); tugat(p === 1 ? 1 : 0); return true; } if (!g.b.includes(0)) { chiz(); tugat(0.5); return true; } return false; }
  function klik(i) {
    if (g.tugadi || g.b[i]) return; soat.start(); g.b[i] = 1; OVOZ.qoy(); g.u++; if (tek(1)) return;
    g.b[knAi(g.b, g.S, g.K, g.dar)] = 2; OVOZ.yur(); if (!tek(2)) chiz();
  }
  function tugat(natija) {
    g.tugadi = true; soat.stop(); const e = vsBall(natija, g.dar, g.u, g.S === 3 ? 5 : 8);
    yakun({ oyin: "krestik", t: `${g.nom} · ${DARNOM[g.dar]}`, natija, sarlavha: natija === 1 ? "G'alaba! ❄️" : natija === 0.5 ? "Durang" : "Mag'lub bo'ldingiz", sub: natija === 1 ? "Belgilar qatorga tizildi" : natija === 0 ? "Kompyuter qator tizdi" : "Bo'sh katak qolmadi", y: e.y, b: e.b, v: soat.ms, u: g.u, x: 0, m: 0, tafsilot: [["Yurishlar", g.u], ["Vaqt", fmt(soat.ms)]], qayta: boshla });
  }
  return { ochish, yopish };
})();

/* ============ XOTIRA ============ */
const XO_BELGI = ["🎄", "🎅", "🎁", "⭐", "⛄", "🔔", "🍊", "🦌", "🍪", "❄️", "🧦", "🕯️", "🛷", "🧣", "🍷", "🎿", "🧤", "🏔️"];
const XO_TUR = { 6: { c: 4, r: 3, nom: "4×3" }, 8: { c: 4, r: 4, nom: "4×4" }, 15: { c: 6, r: 5, nom: "6×5" }, 18: { c: 6, r: 6, nom: "6×6" } };
const Xotira = (() => {
  let root, g = null, soat = null, sz = { p: 8 };
  function ochish(r) { root = r; setup(); } function yopish() { if (soat) soat.stop(); g = null; soat = null; }
  function setup() {
    yopish(); root.replaceChildren();
    const t = tanlov("Taxta", Object.keys(XO_TUR).map(k => ({ k: +k, t: XO_TUR[k].nom + " (" + k + " juft)" })), sz.p, k => { sz.p = k; });
    root.append(h("h2", { text: "Xotira" }), h("div", { class: "oyna sozlama" }, t.el, h("p", { class: "kichik", text: "Kartalarni juft-juft och. Urinishlar qancha kam bo'lsa, reyting shuncha yuqori." }), h("div", { class: "amal" }, h("button", { class: "asosiy", type: "button", onclick: boshla }, "🎴 Boshlash"))));
  }
  function boshla() {
    const P = sz.p, T = XO_TUR[P], kartalar = shuffle([...XO_BELGI.slice(0, P), ...XO_BELGI.slice(0, P)]);
    g = { P, k: kartalar, och: [], top: new Set(), u: 0, kilit: false, tugadi: false, nom: T.nom }; root.replaceChildren();
    const stat = statQator([["v", "⏱"], ["u", "🎯 Urinish"], ["j", "✅ Juft"]]); g.stat = stat; soat = new Soat(stat.sp.v);
    g.board = h("div", { class: "xo", style: `--c:${T.c}` }, kartalar.map((v, i) => h("button", { type: "button", "aria-label": "Karta " + (i + 1), onclick: () => klik(i) }, h("span", { class: "ich" }, h("b", { class: "orqa", text: "❄" }), h("b", { class: "yuz", text: v })))));
    g.btns = [...g.board.children]; g.stat.set("j", "0/" + P);
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: "Xotira" }), h("span", { class: "chip2", text: T.nom })), stat.el, g.board, h("div", { class: "amal" }, h("button", { type: "button", onclick: setup }, "⚙ Sozlamalar")));
  }
  function klik(i) {
    if (g.kilit || g.tugadi || g.och.includes(i) || g.top.has(i)) return; soat.start();
    g.och.push(i); g.btns[i].classList.add("och"); OVOZ.bos();
    if (g.och.length < 2) return;
    g.u++; g.stat.set("u", g.u); const [a, b] = g.och;
    if (g.k[a] === g.k[b]) { OVOZ.juft(); g.top.add(a); g.top.add(b); g.btns[a].classList.add("top"); g.btns[b].classList.add("top"); g.och = []; g.stat.set("j", g.top.size / 2 + "/" + g.P); if (g.top.size === g.P * 2) setTimeout(tugat, 500); }
    else { g.kilit = true; OVOZ.xato(); setTimeout(() => { if (!g) return; g.btns[a].classList.remove("och"); g.btns[b].classList.remove("och"); g.och = []; g.kilit = false; }, 800); }
  }
  function tugat() {
    g.tugadi = true; soat.stop(); const r = g.u / g.P, y = r <= 1.4 ? 5 : r <= 1.9 ? 4 : r <= 2.5 ? 3 : r <= 3.3 ? 2 : 1, b = Math.round(g.P * (2 + y * 2));
    yakun({ oyin: "xotira", t: g.nom, natija: 1, sarlavha: "Hammasi topildi! 🎴", sub: g.P + " ta juftlik", y, b, v: soat.ms, u: g.u, x: g.u - g.P, m: 0, tafsilot: [["Urinishlar", g.u], ["Eng yaxshi (ideal)", g.P], ["Xato urinishlar", g.u - g.P], ["Vaqt", fmt(soat.ms)]], qayta: boshla });
  }
  return { ochish, yopish };
})();

/* ============ 2048 ============ */
function s48(line) { const a = line.filter(x => x); let sc = 0; for (let i = 0; i < a.length - 1; i++) if (a[i] === a[i + 1]) { a[i] *= 2; sc += a[i]; a.splice(i + 1, 1); } while (a.length < 4) a.push(0); return { a, sc }; }
const Q2048 = (() => {
  let root, g = null, soat = null, bx = 0, by = 0;
  function ochish(r) { root = r; boshla(data.g2048); }
  function saqlaHolat() { if (g && !g.tugadi && g.u) { data.g2048 = { b: g.b, sc: g.sc, u: g.u, ms: soat.ms, q: g.q }; saqla(); } }
  function yopish() { saqlaHolat(); if (soat) soat.stop(); g = null; soat = null; }
  function yangi() { data.g2048 = null; g = null; if (soat) soat.stop(); saqla(); boshla(); }
  function boshla(s) {
    yopish(); g = { b: s ? s.b.slice() : new Array(16).fill(0), sc: s ? s.sc : 0, u: s ? s.u : 0, q: s ? s.q : 0, oldin: null, tugadi: false, yozildi: false, katta: false }; if (s) g.katta = g.b.some(v => v >= 2048); root.replaceChildren();
    const stat = statQator([["v", "⏱"], ["u", "🎯 Yurish"], ["s", "⭐ Hisob"], ["r", "🏅 Rekord"]]); g.stat = stat; soat = new Soat(stat.sp.v, s ? s.ms : 0);
    g.board = h("div", { class: "g48", tabindex: "0", "aria-label": "2048 taxtasi, strelkalar yoki surish bilan boshqaring" });
    g.xab = h("p", { class: "xabar", role: "status", text: "Strelkalar yoki surish bilan plitkalarni birlashtiring." });
    g.board.addEventListener("pointerdown", e => { bx = e.clientX; by = e.clientY; });
    g.board.addEventListener("pointerup", e => { const dx = e.clientX - bx, dy = e.clientY - by; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; yur(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 0) : (dy > 0 ? 3 : 2)); });
    root.append(h("div", { class: "sarlavhaQator" }, h("h2", { text: "Qor 2048" })), stat.el, g.xab, g.board,
      h("div", { class: "amal" }, h("button", { type: "button", onclick: qaytar }, "↶ Qaytarish"), h("button", { type: "button", onclick: () => tugat(true) }, "✔ Tugatish va saqlash"), tasdiqBtn("Yangi o'yin", yangi, () => g.u > 0 && !g.yozildi)));
    if (!s) { qosh(); qosh(); } chiz();
  }
  function qaytar() {
    if (!g || g.tugadi || !g.oldin) return;
    g.b = g.oldin.b; g.sc = g.oldin.sc; g.u = g.oldin.u; g.oldin = null; g.q++; chiz(); saqlaHolat();
  }
  function qosh() { const e = g.b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (e.length) g.b[e[rnd(e.length)]] = Math.random() < 0.9 ? 2 : 4; }
  function chiz() {
    g.board.replaceChildren(...g.b.map(v => h("div", { "data-v": v || null, class: v > 2048 ? "katta" : "" }, v ? String(v) : "")));
    g.stat.set("u", g.u); g.stat.set("s", g.sc); g.stat.set("r", Math.max(data.best2048 || 0, g.sc));
  }
  function yur(d) {
    if (!g || g.tugadi) return; const nb = g.b.slice(); let sc = 0;
    for (let k = 0; k < 4; k++) {
      const idx = d < 2 ? [0, 1, 2, 3].map(j => k * 4 + j) : [0, 1, 2, 3].map(j => j * 4 + k); if (d === 1 || d === 3) idx.reverse();
      const { a, sc: s } = s48(idx.map(i => g.b[i])); sc += s; idx.forEach((i, j) => nb[i] = a[j]);
    }
    if (nb.every((v, i) => v === g.b[i])) return; soat.start();
    g.oldin = { b: g.b, sc: g.sc, u: g.u }; g.b = nb; g.sc += sc; g.u++; if (sc) OVOZ.qoy(); else OVOZ.bos(); qosh(); chiz();
    if (!g.katta && g.b.includes(2048)) { g.katta = true; g.xab.textContent = "2048 ga yetdingiz! 🎉 Davom eting yoki saqlang."; salyut(); }
    const qol = g.b.includes(0) || g.b.some((v, i) => { const r = i >> 2, c = i & 3; return (c < 3 && g.b[i + 1] === v) || (r < 3 && g.b[i + 4] === v); });
    saqlaHolat(); if (!qol) tugat(false);
  }
  function tugat(qoldan) {
    if (!g || g.tugadi || g.yozildi || g.u === 0) return; g.tugadi = true; g.yozildi = true; soat.stop(); data.g2048 = null; saqla();
    const mx = Math.max(...g.b), y = mx >= 2048 ? 5 : mx >= 1024 ? 4 : mx >= 512 ? 3 : mx >= 256 ? 2 : 1, b = jarima({ b: Math.round(g.sc / 25), y }, g.q).b;
    if (g.sc > (data.best2048 || 0)) { data.best2048 = g.sc; saqla(); }
    yakun({ oyin: "2048", t: "Eng katta plitka " + mx, natija: mx >= 2048 ? 1 : 0.5, sarlavha: mx >= 2048 ? "2048! 🎉" : "O'yin tugadi", sub: qoldan ? "Siz o'yinni o'zingiz yakunladingiz" : "Yurish qolmadi", y, b, v: soat.ms, u: g.u, x: 0, m: 0, tafsilot: [["Hisob", g.sc], ["Eng katta plitka", mx], ["Yurishlar", g.u], ["Vaqt", fmt(soat.ms)]], qayta: () => boshla() });
  }
  function tugma(e) {
    const d = { ArrowLeft: 0, ArrowRight: 1, ArrowUp: 2, ArrowDown: 3, a: 0, d: 1, w: 2, s: 3 }[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (d === undefined) return; e.preventDefault(); yur(d);
  }
  return { ochish, yopish, tugma };
})();

/* ============ Yo'naltirish ============ */
const MODUL = { sudoku: Sudoku, shaxmat: Shaxmat, shashka: Shashka, "4-qator": Qator4, krestik: Krestik, xotira: Xotira, "2048": Q2048 };
function yol() {
  const nom = location.hash.slice(1) || "bosh", root = $("korinish"), oyin = Object.hasOwn(MODUL, nom) ? MODUL[nom] : null;
  if (joriy && joriy.yopish) joriy.yopish(); joriy = null; modalYop(); root.replaceChildren(); root.className = "joy" + (oyin || nom === "natijalar" ? "" : " keng");
  if (oyin) { joriy = oyin; joriy.ochish(root); }
  else if (nom === "natijalar") natijalar(root); else bosh(root);
  $("orqaga").hidden = !(oyin || nom === "natijalar"); rankChip(); scrollTo(0, 0);
}
addEventListener("hashchange", yol);
addEventListener("keydown", e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "Escape") modalYop(); if (joriy && joriy.tugma) joriy.tugma(e); });
addEventListener("pagehide", () => { if (joriy === Sudoku || joriy === Q2048) joriy.yopish(); });
/* Ovoz, o'rnatish, to'liq ekran, offlayn */
const ovozYangila = () => { $("ovozTugma").textContent = data.ovoz === false ? "🔇" : "🔊"; };
$("ovozTugma").onclick = () => { data.ovoz = data.ovoz === false; saqla(); ovozYangila(); OVOZ.qoy(); };
ovozYangila();
if (document.fullscreenEnabled && !ilovami()) { $("toliq").hidden = false; $("toliq").onclick = () => { (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {}); }; }
addEventListener("beforeinstallprompt", e => { e.preventDefault(); kutPrompt = e; $("ornat").hidden = false; });
addEventListener("appinstalled", () => { $("ornat").hidden = true; kutPrompt = null; });
$("ornat").onclick = async () => { if (!kutPrompt) return; kutPrompt.prompt(); try { await kutPrompt.userChoice; } catch (e) {} kutPrompt = null; $("ornat").hidden = true; };
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
yol();
