/**
 * Textos, mapas y páginas del manual. El sistema no los distribuye: el director elige su propio PDF, todo se lee en su
 * navegador y se guarda en una carpeta de datos que comparten sus mundos.
 */
import { ID, compendio, slug, t } from "./config.mjs";
import { avisa, campo, casilla, pregunta } from "./tarjetas.mjs";

const CARPETA = `${ID}-manual`, PAGINAS = 250, MEDIO = 260;
/** Entradas con texto propio: prefijo de la clave, compendio y páginas del PDF. */
export const ENTRADAS = [["", "dotes", 19, 23], ["", "magia", 74, 96], ["", "tesoros", 97, 102], ["m:", "bestiario", 104, 135], ["m:", "bestiario", 213, 249]];
/** Diarios: título, páginas del PDF y si es solo del director. */
export const DIARIOS = [[["Manual: reglas básicas", "Rulebook: basic rules"], 8, 52, false], [["Manual: cómo jugar", "Rulebook: how to play"], 53, 71, false], [["Manual: conjuros y magia", "Rulebook: spells and magic"], 72, 96, false], [["Manual: objetos mágicos", "Rulebook: magic items"], 97, 102, true], [["Manual: bestiario", "Rulebook: bestiary"], 103, 136, true], [["Manual: Jundarr y las Tierras Hundidas", "Rulebook: Jundarr and the Sunken Lands"], 137, 157, false], [["Manual: libretos de personaje", "Rulebook: character playbooks"], 158, 212, false], [["Manual: packs de escenario", "Rulebook: scenario packs"], 213, 250, true]];
const MAPAS = [[["Las Tierras Hundidas", "The Sunken Lands"], 139], [["La gran ciudad de Jundarr", "The great city of Jundarr"], 140]];

/** Junta los trozos de una columna en renglones {x, y, t, alto, tipo}. */
export function renglones(items, x0, x1) {
  const l = [];
  for (const i of items) {
    const x = i.transform[4], y = i.transform[5]; if (!i.str.trim() || x < x0 || x >= x1 || y < 45) continue;
    let r = l.find(q => Math.abs(q.y - y) < 3); if (!r) l.push(r = { y, p: [] });
    r.p.push({ x, w: i.width, s: i.str, alto: i.height, tipo: i.fontName });
  }
  return l.sort((a, b) => b.y - a.y).map(r => { r.p.sort((a, b) => a.x - b.x); let s = "", fin = null; for (const q of r.p) { if (fin !== null && q.x - fin > 1 && !s.endsWith(" ") && !q.s.startsWith(" ")) s += " "; s += q.s; fin = q.x + q.w; } return { y: r.y, t: s.replace(/\s+/g, " ").trim(), alto: Math.max(...r.p.map(q => q.alto)), tipo: r.p[0].tipo }; });
}
/** Une renglones deshaciendo los guiones de final de línea. */
export const unir = l => l.reduce((s, x) => { x = x.replaceAll("\u00ad", "-"); return /[a-záéíóúñü]-$/i.test(s) && /^[a-záéíóúñ]/.test(x) ? s.slice(0, -1) + x : s ? `${s} ${x}` : x; }, "");
/** Nombres que el manual escribe de otra forma. */
export const ALIAS = { curacion: "pocion-de-curacion", energia: "pocion-de-energia", fuerza: "pocion-de-fuerza", "vision-verdadera": "pocion-de-vision-verdadera", "vision-nocturna": "pocion-de-vision-nocturna", "guerreros-de-las-profundidades": "hombre-pez-guerrero-de-las-profundidades", "lider-de-guerra": "hombre-pez-lider-de-guerra", "sacerdote-acuatico": "hombre-pez-sacerdote-acuatico", "los-inferiores": "inferior-del-caos", "los-tocados": "tocado-por-el-caos", "el-aspirante": "aspirante-del-caos", "los-dotados": "dotado-del-caos" };
const singular = k => k.split("-").map(p => p.replace(/(es|s|e)$/, "")).join("-"), sinArticulo = k => k.replace(/^(el|la|los|las)-/, "").replace(/-(ley|caos|equilibrio|ley-o-caos)$/, "");
/** Texto de cada entrada: empieza en su título, en letra mayor, y acaba en el siguiente. */
export function entradasDe(paginas, nombres) {
  const reales = new Map(); for (const k of nombres) for (const v of [k, sinArticulo(k), singular(sinArticulo(k))]) if (!reales.has(v)) reales.set(v, k);
  const busca = s => { const k = slug(s.replace(/\(.*?\)/g, "")); return reales.get(ALIAS[k] ?? k) ?? reales.get(sinArticulo(k)) ?? reales.get(singular(sinArticulo(k))); };
  const r = {}; let actual = null;
  for (const items of paginas) for (const [a, b] of [[0, MEDIO], [MEDIO, 482]]) {
    const l = renglones(items, a, b);
    for (let i = 0; i < l.length; i++) {
      if (/^\(\p{L}+\)$/u.test(l[i].t)) continue; // el atributo de un ritual, en su propio renglón
      if (l[i].alto >= 9.7 && !/^(Alcance|Duración|Salvación):/.test(l[i].t)) {
        let titulo = l[i].t, j = i + 1; const tipo = l[i].tipo;
        while (j < l.length && l[j].tipo === tipo && l[j - 1].y - l[j].y < 16 && !busca(titulo)) titulo = unir([titulo, l[j++].t]);
        actual = busca(titulo) ?? null; if (actual) { r[actual] ??= []; i = j - 1; } continue;
      }
      if (actual) r[actual].push(l[i].t);
    }
  }
  return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, unir(v)]).filter(([, v]) => v.length > 20));
}
const CLAVES = /(Alcance|Duración|Salvación|Dados? de golpe|CA|Ataque|Alineamiento|PX|Notas):/g;
const html = s => `<p>${foundry.utils.escapeHTML(s).replace(CLAVES, "<br><strong>$1:</strong>").replace(/^<br>/, "")}</p>`;

let textos = {};
/** Texto íntegro de una entrada, si se ha importado. */
export const textoDelManual = doc => { const k = doc.getFlag(ID, "manual"); return k && textos[k] ? html(textos[k]) : ""; };
export async function cargarTextos() {
  const v = game.settings.get(ID, "textos"); if (!v) return;
  textos = await fetch(`${CARPETA}/textos.json?v=${v}`).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
}

const webp = (c, nombre) => new Promise((r, no) => c.toBlob(b => (b ? r(new File([b], nombre, { type: "image/webp" })) : no(new Error(nombre))), "image/webp", 0.85));
export async function importarManual() {
  const v = await pregunta({ titulo: t("Importar de tu manual", "Import from your rulebook"), ok: t("Importar", "Import"), icono: "fa-solid fa-book-open", ancho: 480, contenido: `<p>${t("Elige tu PDF de Por las Tierras Hundidas. Se lee en este ordenador y se guarda en tu carpeta de datos.", "Choose your PDF of Por las Tierras Hundidas (the Spanish edition). It is read on this computer and stored in your data folder.")}</p>${campo("PDF", `<input type="file" name="pdf" accept="application/pdf">`)}${casilla("textos", t("Texto íntegro de magia, dotes, objetos mágicos y criaturas", "Full text of magic, traits, magic items and creatures (in Spanish)"), true)}${casilla("mapas", t("Los dos mapas, como escenas", "Both maps, as scenes"), true)}${casilla("paginas", t("El manual entero, como diarios de páginas", "The whole book, as page journals"))}` });
  if (!(v?.pdf instanceof File) || !v.pdf.size) return null;
  const lib = await import("../lib/pdfjs/pdf.min.mjs"); lib.GlobalWorkerOptions.workerSrc = new URL("../lib/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  const url = URL.createObjectURL(v.pdf), tarea = lib.getDocument({ url, verbosity: 0 }), FP = foundry.applications.apps.FilePicker.implementation;
  const barra = ui.notifications.info(t("Abriendo el manual", "Opening the rulebook"), { progress: true }), paso = (pct, message) => barra.update?.({ pct, message });
  try {
    const pdf = await tarea.promise;
    if (pdf.numPages !== PAGINAS) return avisa(t(`${v.pdf.name} no parece el manual: se esperaban ${PAGINAS} páginas y tiene ${pdf.numPages}.`, `${v.pdf.name} does not look like the rulebook: expected ${PAGINAS} pages, found ${pdf.numPages}.`));
    await FP.createDirectory("data", CARPETA).catch(() => { /* ya existe */ });
    const sube = async f => { const r = await FP.upload("data", CARPETA, f, {}, { notify: false }); if (!r?.path) throw new Error(t(`No se pudo guardar ${f.name}. Comprueba que tu usuario puede subir archivos.`, `Could not save ${f.name}. Check that your user may upload files.`)); return r.path; };
    const pinta = async (n, escala, rotation = 0) => { const p = await pdf.getPage(n), vista = p.getViewport({ scale: escala, rotation }), c = Object.assign(document.createElement("canvas"), { width: Math.round(vista.width), height: Math.round(vista.height) }); await p.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: vista }).promise; p.cleanup(); return c; };
    if (v.textos) {
      paso(0.05, t("Leyendo los textos", "Reading the texts")); const todo = {};
      for (const [pre, pack, a, b] of ENTRADAS) {
        const nombres = [...(await compendio(pack).getIndex({ fields: [`flags.${ID}.manual`] }))].map(e => e.flags?.[ID]?.manual).filter(Boolean).map(k => k.replace("m:", "")), pags = [];
        for (let n = a; n <= b; n++) { const p = await pdf.getPage(n); pags.push((await p.getTextContent()).items); p.cleanup(); }
        for (const [k, x] of Object.entries(entradasDe(pags, nombres))) todo[pre + k] ??= x;
      }
      await sube(new File([JSON.stringify(todo)], "textos.json", { type: "application/json" })); await game.settings.set(ID, "textos", Date.now()); await cargarTextos();
    }
    if (v.mapas) for (const [i, [titulo, n]] of MAPAS.entries()) {
      paso(0.15 + 0.05 * i, t(...titulo)); const c = await pinta(n, 4, 90), src = await sube(await webp(c, `mapa-${i + 1}.webp`));
      if (!game.scenes.getName(t(...titulo))) await Scene.implementation.create({ name: t(...titulo), width: c.width, height: c.height, padding: 0, background: { src }, grid: { type: 0 }, tokenVision: false, fog: { exploration: false } });
    }
    if (v.paginas) {
      const total = DIARIOS.reduce((s, [, a, b]) => s + b - a + 1, 0); let hechas = 0;
      for (const [titulo, a, b, secreto] of DIARIOS) {
        const pages = []; for (let n = a; n <= b; n++) { pages.push({ name: `${t("Página", "Page")} ${n - 1}`, type: "image", src: await sube(await webp(await pinta(n, 2.2), `pag-${String(n).padStart(3, "0")}.webp`)), title: { show: false }, sort: n * 1000 }); paso(0.25 + 0.75 * ++hechas / total, t(...titulo)); }
        await JournalEntry.implementation.create({ name: t(...titulo), pages, ownership: { default: secreto ? 0 : 2 } });
      }
    }
    ui.notifications.info(t("Manual importado.", "Rulebook imported.")); return true;
  } catch (err) { console.error("Por las Tierras Hundidas |", err); ui.notifications.error(err.message); return null; }
  finally { ui.notifications.remove?.(barra); await tarea.destroy(); URL.revokeObjectURL(url); }
}
