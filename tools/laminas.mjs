/**
 * Dibuja las láminas del sistema, como un grabado a gubia de dos tintas: la ciudad que se hunde, los tentáculos, las olas,
 * el trazo de brocha y la banda rasgada. Uso: node tools/laminas.mjs
 */
import fs from "node:fs";
const base = new URL("../assets/", import.meta.url).pathname; fs.mkdirSync(base, { recursive: true });
const TINTA = "#071a3b", PAPEL = "#fdfefe", CIELO = "#a8bfb4", CIELO2 = "#c5d3c8";
let semilla = 7; const rnd = () => ((semilla = (semilla * 16807) % 2147483647) - 1) / 2147483646, azar = (a, b) => a + (b - a) * rnd();
const f = n => Math.round(n * 10) / 10, P = l => l.map(([x, y], i) => `${i ? "L" : "M"}${f(x)} ${f(y)}`).join("") + "Z";
/** Una muesca de gubia: huso afilado entre dos puntos. */
function muesca(x1, y1, x2, y2, g = 2) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * g / 2, ny = dx / l * g / 2, mx = x1 + dx * azar(.35, .65), my = y1 + dy * azar(.35, .65); return `M${f(x1)} ${f(y1)}Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)}Q${f(mx - nx)} ${f(my - ny)} ${f(x1)} ${f(y1)}Z`; }
const tinta = d => `<path fill="${TINTA}" d="${d}"/>`, luz = d => `<path fill="${PAPEL}" d="${d}"/>`;
const tosco = (l, t = 1) => l.map(([x, y]) => [x + azar(-t, t), y + azar(-t, t)]);
const bloque = (pts, relleno = PAPEL, g = 2.6) => `<path fill="${relleno}" stroke="${TINTA}" stroke-width="${g}" stroke-linejoin="round" d="${P(tosco(pts))}"/>`;
/** Rayado de sombra dentro de un rectángulo. */
const sombra = (x, y, w, h, paso = 5, g = 2.4) => { let d = ""; for (let i = y + 3; i < y + h - 1; i += paso) d += muesca(x + azar(0, w * .35), i, x + w, i + azar(-1, 1), g); return tinta(d); };

function zigurat(x, w, h, n, y = 300) {
  let s = ""; const alto = h / n;
  for (let i = 0; i < n; i++) { const a = w * (1 - i / (n + .6)), x0 = x + (w - a) / 2, y0 = y - alto * (i + 1), v = 5; s += bloque([[x0 + v, y0], [x0 + a - v, y0], [x0 + a, y0 + alto], [x0, y0 + alto]]) + sombra(x0 + a * .56, y0, a * .42, alto) + tinta(muesca(x0 + 3, y0 + 5, x0 + a * .5, y0 + 5, 1.6)); }
  const c = x + w / 2, sw = w * .09; s += bloque([[c - sw, y - h], [c + sw, y - h], [c + sw * 1.5, y], [c - sw * 1.5, y]]);
  let d = ""; for (let i = y - h + 5; i < y; i += 5.5) d += muesca(c - sw * 1.2, i, c + sw * 1.2, i, 1.8); s += tinta(d);
  const cw = w * .13; return s + bloque([[c - cw, y - h], [c - cw * .85, y - h - 20], [c + cw * .85, y - h - 20], [c + cw, y - h]]) + tinta(P([[c - 5, y - h], [c - 5, y - h - 13], [c + 5, y - h - 13], [c + 5, y - h]]));
}
function templo(x, w, h, col, y = 300, roto = 9) {
  let s = bloque([[x - 8, y - 12], [x + w + 8, y - 12], [x + w + 12, y], [x - 12, y]]); const p = w / col, top = y - h;
  s += tinta(P([[x, top], [x + w, top], [x + w, y - 12], [x, y - 12]]));
  for (let i = 0; i < col; i++) { const cx = x + p * (i + .5), g = p * .27, t = i === roto ? top + h * .45 : top; s += bloque([[cx - g * .85, t], [cx + g * .85, t + (i === roto ? 7 : 0)], [cx + g, y - 12], [cx - g, y - 12]], PAPEL, 1.6); let d = ""; for (const k of [-.1, .3, .62]) d += muesca(cx + g * k, t + 6, cx + g * k, y - 14, 1.5); s += tinta(d); }
  if (roto > 8) s += bloque([[x - 9, top - 12], [x + w + 9, top - 12], [x + w + 6, top], [x - 6, top]]) + bloque([[x - 9, top - 12], [x + w / 2, top - 12 - w * .2], [x + w + 9, top - 12]]) + tinta(P([[x + w * .18, top - 15], [x + w / 2, top - 7 - w * .165], [x + w * .82, top - 15]])) + luz(Array.from({ length: 9 }, (_, i) => muesca(x + w * (.26 + i * .06), top - 17, x + w * (.36 + i * .035), top - 20 - (4 - Math.abs(4 - i)) * w * .02, 1.8)).join(""));
  else s += bloque([[x - 9, top - 12], [x + p * roto, top - 12], [x + p * roto - 8, top], [x - 6, top]]);
  return s;
}
function torre(x, w, h, y = 300) {
  let s = bloque([[x, y - h + 8], [x + w * .3, y - h - 6], [x + w * .55, y - h + 12], [x + w * .8, y - h - 2], [x + w, y - h + 16], [x + w + 5, y], [x - 5, y]]) + sombra(x + w * .55, y - h + 18, w * .48, h - 18, 5.2);
  let d = ""; for (let i = 0; i < 4; i++) d += P([[x + w * .22, y - h + 32 + i * 34], [x + w * .22, y - h + 22 + i * 34], [x + w * .3, y - h + 17 + i * 34], [x + w * .38, y - h + 22 + i * 34], [x + w * .38, y - h + 32 + i * 34]]); return s + tinta(d);
}
function arcos(x, w, h, n, y = 300) { const p = w / n; let s = bloque([[x, y - h], [x + w, y - h], [x + w, y], [x, y]]) + tinta(muesca(x + 4, y - h + 8, x + w - 4, y - h + 9, 2.4)); for (let i = 0; i < n; i++) { const a = x + p * i + p * .18, b = x + p * (i + 1) - p * .18, m = (a + b) / 2, t = y - h + 18; s += tinta(`M${f(a)} ${y}V${f(t + (b - a) / 2)}Q${f(a)} ${f(t)} ${f(m)} ${f(t)}Q${f(b)} ${f(t)} ${f(b)} ${f(t + (b - a) / 2)}V${y}Z`) + luz(muesca(a + 3, y - 4, a + 3, t + (b - a) / 2, 1.6)); } return s; }
/** El coloso que alza la media luna. */
function coloso(x, y, e) {
  const q = l => l.map(([a, b]) => [x + a * e, y - b * e]);
  let s = bloque(q([[-34, 0], [34, 0], [30, 14], [-30, 14]]), PAPEL, 2.8);
  s += bloque(q([[-19, 14], [21, 14], [16, 50], [21, 88], [15, 101], [-15, 101], [-21, 88], [-15, 50]]), TINTA, 2);
  s += bloque(q([[-15, 99], [-27, 103], [-33, 126], [-27, 148], [-20, 147], [-23, 126], [-17, 113], [-8, 108]]), TINTA, 2) + bloque(q([[15, 99], [27, 103], [33, 126], [27, 148], [20, 147], [23, 126], [17, 113], [8, 108]]), TINTA, 2);
  s += `<ellipse cx="${x}" cy="${f(y - 113 * e)}" rx="${f(8.5 * e)}" ry="${f(11 * e)}" fill="${TINTA}"/>` + bloque(q([[-9, 116], [-7, 127], [0, 131], [7, 127], [9, 116], [4, 121], [-4, 121]]), PAPEL, 1.8);
  const g = (a, b, c, d, w = 2) => muesca(x + a * e, y - b * e, x + c * e, y - d * e, w); let d = "";
  for (let i = 0; i < 7; i++) d += g(-13 + i * 3.4, 18, -11 + i * 3.4, 60 - Math.abs(3 - i) * 4, 2.4); for (let i = 0; i < 6; i++) d += g(-14, 66 + i * 5, -2 + i, 68 + i * 5, 2.2); d += g(-30, 126, -24, 144, 2.4) + g(29, 124, 23, 143, 2.4) + g(-24, 106, -30, 122, 2) + g(3, 108, 5, 117, 2);
  s += luz(d);
  return s + `<path fill="${PAPEL}" stroke="${TINTA}" stroke-width="2.6" stroke-linejoin="round" d="M${f(x - 34 * e)} ${f(y - 171 * e)}Q${f(x)} ${f(y - 118 * e)} ${f(x + 34 * e)} ${f(y - 171 * e)}Q${f(x)} ${f(y - 142 * e)} ${f(x - 34 * e)} ${f(y - 171 * e)}Z"/>`;
}
function montes(y, h, w, x0 = -20) { let l = [[x0, y]], x = x0; const cimas = []; while (x < w) { const a = azar(60, 130), t = azar(.5, 1) * h; l.push([x + a * .45, y - t], [x + a, y - t * azar(.25, .5)]); cimas.push([x + a * .45, y - t, a, t]); x += a; } l.push([w + 40, y]); let d = ""; for (const [cx, cy, a, t] of cimas) for (let i = 1; i < 9; i++) d += muesca(cx + a * .02 * i, cy + t * .1 * i, cx + a * .055 * i + 6, cy + t * .1 * i + 12, 2.2); return `<path fill="${CIELO2}" stroke="${TINTA}" stroke-width="1.8" d="${P(l)}"/>` + tinta(d); }
/** Tentáculo: una espina que se riza, con grosor que se afila y ventosas. */
function tentaculo(x, y, largo, grosor, rizo, lado = 1, giro = 0) {
  const n = 64, pts = []; let ang = -Math.PI / 2 + giro, px = x, py = y; const paso = largo / n;
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([px, py, ang, grosor * Math.pow(1 - t, .8) + .6]); ang += lado * (Math.sin(t * 5.2) * .035 + rizo * t * t * t * .42); px += Math.cos(ang) * paso * (1 - t * .45); py += Math.sin(ang) * paso * (1 - t * .45); }
  const ofs = s => pts.map(([a, b, g, w]) => [a + Math.cos(g + Math.PI / 2) * w * s, b + Math.sin(g + Math.PI / 2) * w * s]);
  const d = P([...ofs(1), ...ofs(-1).reverse()]); let v = "", r = "";
  pts.forEach(([a, b, g, w], i) => { if (w < 1.6) return; if (i % 3 === 1) v += `<circle cx="${f(a + Math.cos(g + Math.PI / 2) * w * .5 * lado)}" cy="${f(b + Math.sin(g + Math.PI / 2) * w * .5 * lado)}" r="${f(w * .3)}"/>`; if (i % 2) r += muesca(a - Math.cos(g + Math.PI / 2) * w * .9 * lado, b - Math.sin(g + Math.PI / 2) * w * .9 * lado, a - Math.cos(g + Math.PI / 2) * w * .1 * lado, b - Math.sin(g + Math.PI / 2) * w * .1 * lado, 1.7); });
  return `<path d="${d}" fill="${TINTA}" stroke="${PAPEL}" stroke-width="2.2" stroke-linejoin="round"/>` + luz(r) + `<g fill="${TINTA}" stroke="${PAPEL}" stroke-width="1.5">${v}</g>`;
}
const svg = (w, h, d, x = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" ${x}>${d}</svg>\n`;
const guarda = (n, t) => { fs.writeFileSync(`${base}${n}.svg`, t); console.log(`${n}.svg ${(t.length / 1024).toFixed(0)} KB`); };

/* La ciudad: el astro, las gubias del cielo y las ruinas. Va recortada por abajo y por la derecha según el ancho. */
{
  const W = 1200, H = 300, ax = 742, ay = 92; let cielo = "";
  for (let y = 10; y < 205; y += 8.5) for (let x = -20; x < W; ) { const l = azar(40, 170); if (Math.hypot(x + l / 2 - ax, y - ay) > 88 + l / 2 && rnd() > .22) cielo += muesca(x, y + azar(-1.5, 1.5), x + l, y + azar(-1.5, 1.5), azar(1.6, 3.2)); x += l + azar(8, 30); }
  let rayos = ""; for (let i = 0; i < 46; i++) { const a = i / 46 * Math.PI * 2, r = azar(74, 104); rayos += muesca(ax + Math.cos(a) * 62, ay + Math.sin(a) * 62, ax + Math.cos(a) * r, ay + Math.sin(a) * r, 3.4); }
  let aves = ""; for (const [x, y, e] of [[610, 60, 1], [640, 78, .7], [585, 86, .6], [905, 54, .9], [930, 70, .6]]) aves += `M${x} ${y}q${9 * e} ${-9 * e} ${16 * e} 0q${7 * e} ${-9 * e} ${17 * e} ${-1 * e}q${-9 * e} ${-3 * e} ${-16 * e} ${8 * e}q${-7 * e} ${-8 * e} ${-17 * e} ${-7 * e}Z`;
  guarda("ciudad", svg(W, H, `<rect width="${W}" height="${H}" fill="${CIELO}"/>` + luz(cielo) + `<circle cx="${ax}" cy="${ay}" r="54" fill="${PAPEL}"/>` + luz(rayos) + tinta(aves) + montes(262, 96, W) +
    zigurat(20, 230, 150, 5) + arcos(236, 190, 74, 4) + templo(330, 118, 120, 5, 300) + torre(462, 46, 178) + zigurat(520, 150, 92, 4) + coloso(742, 300, 1.32) + templo(800, 92, 86, 4, 300, 3) + zigurat(880, 250, 168, 5) + torre(1112, 40, 140) + arcos(1140, 90, 60, 2), 'preserveAspectRatio="xMidYMax slice"'));
}
/* Lo que sube con la marea. */
semilla = 21;
guarda("abismo", svg(1200, 340, [[60, 250, 13, 1, 1, .2], [190, 330, 17, 1.05, -1, -.1], [330, 200, 11, 1.2, 1, .1], [455, 300, 15, 1, 1, .15], [590, 240, 12, 1.1, -1, -.2], [735, 345, 19, 1, -1, .05], [880, 260, 13, 1.1, 1, .1], [1010, 320, 16, 1, -1, -.12], [1140, 230, 12, 1.15, -1, 0]].map(([x, l, g, r, s, k]) => tentaculo(x, 348, l, g, r, s, k)).join(""), 'preserveAspectRatio="xMidYMax slice"'));
/* Cresta de olas: se repite en horizontal cada 180. */
{ semilla = 5; const y = 24, c = [0, 60, 120]; let d = `M0 34`, e = ""; for (const x of c) { d += `V${y}C${x + 14} ${y} ${x + 24} 14 ${x + 30} 5C${x + 34} 1 ${x + 43} 3 ${x + 45} 9C${x + 40} 7 ${x + 35} 10 ${x + 37} 15C${x + 41} 22 ${x + 52} ${y} ${x + 60} ${y}`; e += muesca(x + 8, 28, x + 31, 11, 2.2) + muesca(x + 18, 30, x + 35, 17, 2) + muesca(x + 40, 26, x + 58, 30, 2); }
  guarda("olas", svg(180, 34, `<path d="${d}V34Z" fill="${TINTA}"/><path d="${e}" fill="${PAPEL}"/>`)); }
/* Trazo de brocha y banda rasgada, como los de la hoja y los títulos del manual. */
semilla = 11;
{ const a = [], b = []; for (let x = 0; x <= 600; x += 6) { const t = x / 600, g = 3.6 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.06 + .02)), .35); a.push([x, 6 - g * azar(.65, 1.1)]); b.push([x, 6 + g * azar(.6, 1.1)]); } guarda("brocha", svg(600, 12, tinta(P([...a, ...b.reverse()])), 'preserveAspectRatio="none"')); }
{ const a = [], b = []; for (let x = 0; x <= 900; x += 9) { a.push([x, azar(1, 5)]); b.push([x, azar(43, 47)]); } let m = ""; for (let i = 0; i < 60; i++) { const x = azar(0, 880), y = azar(5, 43); m += muesca(x, y, x + azar(12, 60), y + azar(-1, 1), azar(.8, 2)); } guarda("banda", svg(900, 48, `<path fill="#d5dee0" d="${P([...a, ...b.reverse()])}"/><path fill="#c3cfd3" d="${m}"/>`, 'preserveAspectRatio="none"')); }
