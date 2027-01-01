/** Cálculos puros del manual, sin Foundry. */
import * as C from "./config.mjs";
import { t } from "./i18n.mjs";

export const signo = n => (n < 0 ? `−${-n}` : `+${n}`);
export const suma = l => l.reduce((s, [, v]) => s + v, 0);
/** Modificador de atributo (7). */
export const mod = v => (v >= 18 ? 3 : v >= 16 ? 2 : v >= 13 ? 1 : v >= 9 ? 0 : v >= 6 ? -1 : v >= 4 ? -2 : v >= 2 ? -3 : -4);
export const enTabla = (tabla, nivel) => tabla[Math.min(tabla.length, Math.max(1, nivel)) - 1];
/** Número de dados de golpe: «7d8» → 7. */
export const dados = dg => Math.max(1, parseInt(dg) || 1);

/** Clase del personaje; la clase a medida (49-50) toma cada parte de lo elegido. */
export function clase(s) {
  if (s.clase !== "medida") return C.CLASES[s.clase] ?? null;
  const m = s.medida;
  return { n: [m.nombre || t("porlastierrashundidas.UI.ClaseAMedida"), m.nombre || t("porlastierrashundidas.UI.CustomClass")], dg: Number(m.dg), ini: m.ini, peso: m.peso, ataque: m.ataque, salva: m.salva, px: m.px, rasgos: Object.keys(C.RASGOS).filter(k => m[k]), magia: Object.keys(C.MAGIAS).filter(k => m[k]), buena: { guerrero: "fortaleza", picaro: "reflejos", mago: "voluntad" }[m.salva], glifo: "skills", pag: 49 };
}
/** Número de cada salvación: cinco (9) o las tres simplificadas (47). */
export function salvaciones(tabla, buena, nivel, simples) {
  if (simples) return Object.fromEntries(Object.keys(C.SIMPLES).map(k => [k, enTabla(k === buena ? C.BUENA : C.MALA, nivel)]));
  const f = enTabla(C.TABLA_SALVACION[tabla], nivel);
  return Object.fromEntries(Object.keys(C.SALVACIONES).map((k, i) => [k, f[i]]));
}
export const nivelPorPx = (tabla, px) => C.TABLA_PX[tabla].filter(n => px >= n).length;

/** Tirada de atributo: igualar o sacar menos; 1 siempre pasa y 20 siempre falla (27). Con «tirar siempre alto», 12 o más (47). */
export function prueba(dado, objetivo, alto = false) {
  const margen = alto ? dado + objetivo - 12 : objetivo - dado, exito = alto ? margen >= 0 : dado === 1 || (dado !== 20 && margen >= 0);
  return { exito, margen: exito ? Math.max(0, margen) : Math.min(-1, margen) };
}
/** Ataque o salvación: igualar o superar; 20 siempre pasa y 1 siempre falla (31, 33). */
export function contra(dado, bono, meta) {
  const margen = dado + bono - meta, exito = dado === 20 || (dado !== 1 && margen >= 0);
  return { exito, margen: exito ? Math.max(0, margen) : Math.min(-1, margen) };
}

/* ---------------- Monedas (16) ---------------- */
export const enCobres = m => m.oro * 100 + m.plata * 10 + m.cobre;
export function precio(c) {
  const [oro, plata, cobre] = [Math.floor(c / 100), Math.floor((c % 100) / 10), c % 10], u = C.enIngles() ? ["gp", "sp", "cp"] : ["mo", "mp", "mc"];
  return [[oro, u[0]], [plata, u[1]], [cobre, u[2]]].filter(([n]) => n).map(([n, x]) => `${n} ${x}`).join(" ") || `0 ${u[2]}`;
}
/** Paga en cobres y devuelve la bolsa, o null si no llega. Gasta primero las monedas pequeñas. */
export function pagar(bolsa, coste) {
  if (enCobres(bolsa) < coste) return null;
  const b = { oro: bolsa.oro, plata: bolsa.plata, cobre: bolsa.cobre - coste };
  if (b.cobre < 0) { const n = Math.ceil(-b.cobre / 10); b.plata -= n; b.cobre += n * 10; }
  if (b.plata < 0) { const n = Math.ceil(-b.plata / 10); b.oro -= n; b.plata += n * 10; }
  return b;
}

/* ---------------- Mesa del director ---------------- */
/** Tirada de preparación → empuje de batalla (34). */
export const empuje = m => (m <= -10 ? -4 : m <= -6 ? -2 : m < 0 ? -1 : m <= 5 ? 1 : m <= 9 ? 2 : 4);
/** Margen de la tirada de batalla → [éxitos, fracasos] que se escogen (37). */
export const secuelas = m => (m <= -10 ? [0, 3] : m <= -6 ? [1, 3] : m < 0 ? [1, 2] : m === 0 ? [1, 1] : m <= 5 ? [2, 1] : m <= 9 ? [3, 1] : [3, 0]);
/** Muerte en batalla (38): margen sobre la CA y PG actuales → PG que quedan, o null si muere. */
export const caido = (m, pg) => (m >= 10 ? pg : m > 0 ? pg - 1 : m >= -4 ? Math.floor(pg / 2) : m >= -9 ? Math.min(1, pg) : null);
/** Obstáculos de un montaje de viaje (40). */
export const obstaculos = (largo, m) => C.VIAJE_TABLA[largo][m >= 6 ? 0 : m >= 0 ? 1 : m > -6 ? 2 : 3];
export const reaccion = (exito, m) => (exito ? (m >= 5 ? "granExito" : "exito") : m <= -5 ? "granFallo" : "fallo");
/** Aprender magia (45-46): semanas de estudio. */
export const semanas = m => (m.tipo === "ritual" ? m.nivel : 1);
