/**
 * Textos, mapas y páginas del manual, de los libretos sueltos y de los mapas en PDF. El sistema no los distribuye: el
 * director elige sus propios archivos, todo se lee en su navegador y se guarda en una carpeta de datos que comparten sus mundos.
 */
import { ID, L, compendio, enIngles, slug, t } from "./config.mjs";
import { LIBRETOS } from "./libretos.mjs";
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
/** Lleva un trozo a las medidas de página del manual: los libretos sueltos son la misma página en A4. */
const alManual = ([x0, y0, x1]) => i => { const k = 482 / (x1 - x0), m = [...i.transform]; m[4] = 21 + (m[4] - x0) * k; m[5] = 20.4 + (m[5] - y0) * k; return { ...i, transform: m, width: i.width * k, height: i.height * k }; };
/** Presentación y filas de las tablas de un libreto, de sus tres primeras páginas: [{items, view}]. */
export function filasDe(paginas) {
  const tablas = []; let intro = "";
  for (const [n, { items, view }] of paginas.entries()) {
    const it = items.map(alManual(view)), numeros = renglones(it, 0, 74), cabezas = numeros.filter(r => /^1d\d+$/.test(r.t)), texto = renglones(it, 74, 370).filter(r => r.alto < 9.5 && r.y > 56);
    if (!n && cabezas[0]) intro = unir(renglones(it, 0, 482).filter(r => r.y > cabezas[0].y + 12 && r.alto < 9.5).map(r => r.t));
    cabezas.forEach((c, j) => {
      const suelo = cabezas[j + 1]?.y ?? 0, nums = numeros.filter(r => /^\d+$/.test(r.t) && r.y < c.y && r.y > suelo), filas = nums.map(() => []);
      for (const r of texto) { if (r.y > c.y - 8 || r.y < suelo + 10) continue; const d = nums.map(q => Math.abs(q.y - r.y)), m = Math.min(...d); if (m < 18) filas[d.indexOf(m)].push(r.t); }
      tablas.push(filas.map(unir));
    });
  }
  return { intro, tablas };
}
/** Claves de texto de un libreto: l:clave la presentación y l:clave:tabla:fila cada fila. */
export function textosDeLibreto(k, paginas) {
  const { intro, tablas } = filasDe(paginas), b = LIBRETOS[k].tablas, r = {};
  if (tablas.length < b.length || b.some((x, i) => tablas[i].length !== x.filas.length)) return r;
  if (intro) r[`l:${k}`] = intro;
  b.forEach((x, i) => tablas[i].forEach((f, n) => { if (f) r[`l:${k}:${i}:${n}`] = f; }));
  return r;
}
/** Qué libreto es un PDF, por su primera página. El título viene partido a media palabra: se compara sin espacios. */
export const libretoDe = texto => { const junta = x => slug(x).replaceAll("-", ""), s = junta(texto); return Object.keys(LIBRETOS).find(k => s.includes(junta(LIBRETOS[k].n[0]))); };
const CLAVES = /(Alcance|Duración|Salvación|Dados? de golpe|CA|Ataque|Alineamiento|PX|Notas):/g;
const html = s => `<p>${foundry.utils.escapeHTML(s).replace(CLAVES, "<br><strong>$1:</strong>").replace(/^<br>/, "")}</p>`;

let textos = {};
/** Texto íntegro de una entrada, si se ha importado. */
export const textoDelManual = doc => { const k = doc.getFlag(ID, "manual"); return k && textos[k] ? html(textos[k]) : ""; };
/** Redacción del manual para una fila de un libreto, o para su presentación. Está en español. */
export const textoDeLibreto = (...k) => (enIngles() ? "" : textos[["l", ...k].join(":")] ?? "");
export async function cargarTextos() {
  const v = game.settings.get(ID, "textos"); if (!v) return;
  textos = await fetch(`${CARPETA}/textos.json?v=${v}`).then(r => (r.ok ? r.json() : {})).catch(() => ({}));
}

const webp = (c, nombre) => new Promise((r, no) => c.toBlob(b => (b ? r(new File([b], nombre, { type: "image/webp" })) : no(new Error(nombre))), "image/webp", 0.85));
const tituloMapa = nombre => nombre.normalize("NFC").replace(/\.pdf$/i, "").replace(/,\s*A\d(?=\))/i, "").trim();
export async function importarManual() {
  const v = await pregunta({ titulo: t("Importar de tus PDF", "Import from your PDFs"), ok: t("Importar", "Import"), icono: "fa-solid fa-book-open", ancho: 480, contenido: `<p>${t("Elige el manual de Por las Tierras Hundidas, los libretos sueltos o los mapas. Puedes marcar varios. Se leen en este ordenador y se guardan en tu carpeta de datos.", "Choose the Por las Tierras Hundidas rulebook (the Spanish edition), the loose playbooks or the maps. You may pick several. They are read on this computer and stored in your data folder.")}</p>${campo("PDF", `<input type="file" name="pdf" accept="application/pdf" multiple>`)}${casilla("textos", t("Texto íntegro de magia, dotes, objetos mágicos, criaturas y libretos", "Full text of magic, traits, magic items, creatures and playbooks (in Spanish)"), true)}${casilla("mapas", t("Los mapas, como escenas", "Maps, as scenes"), true)}${casilla("paginas", t("Las páginas, como diarios", "Pages, as journals"))}` });
  const archivos = [v?.pdf].flat().filter(f => f instanceof File && f.size);
  if (!archivos.length) return null;
  const lib = await import("../lib/pdfjs/pdf.min.mjs"); lib.GlobalWorkerOptions.workerSrc = new URL("../lib/pdfjs/pdf.worker.min.mjs", import.meta.url).href;
  const FP = foundry.applications.apps.FilePicker.implementation, barra = ui.notifications.info(t("Abriendo los PDF", "Opening the PDFs"), { progress: true }), nuevos = {}, raros = [];
  let hecho = 0; const paso = (pct, message) => barra.update?.({ pct: (hecho + pct) / archivos.length, message });
  const sube = async f => { const r = await FP.upload("data", CARPETA, f, {}, { notify: false }); if (!r?.path) throw new Error(t(`No se pudo guardar ${f.name}. Comprueba que tu usuario puede subir archivos.`, `Could not save ${f.name}. Check that your user may upload files.`)); return r.path; };
  const escena = async (titulo, c, archivo) => { const src = await sube(await webp(c, archivo)); if (!game.scenes.getName(titulo)) await Scene.implementation.create({ name: titulo, width: c.width, height: c.height, padding: 0, background: { src }, levels: [{ name: titulo, background: { src } }] /* la 14 lo lee del nivel; la 13, de la escena */, grid: { type: 0 }, tokenVision: false, fog: { exploration: false } }); };
  try {
    await FP.createDirectory("data", CARPETA).catch(() => { /* ya existe */ });
    for (const archivo of archivos) {
      const url = URL.createObjectURL(archivo), tarea = lib.getDocument({ url, verbosity: 0 });
      try {
        const pdf = await tarea.promise;
        const pinta = async (n, escala, gira = 0) => { const p = await pdf.getPage(n), vista = p.getViewport({ scale: escala, rotation: (p.rotate + gira) % 360 }), c = Object.assign(document.createElement("canvas"), { width: Math.round(vista.width), height: Math.round(vista.height) }); await p.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: vista }).promise; p.cleanup(); return c; };
        const lee = async (a, b) => { const l = []; for (let n = a; n <= b; n++) { const p = await pdf.getPage(n); l.push({ items: (await p.getTextContent()).items, view: p.view }); p.cleanup(); } return l; };
        const diario = async (titulo, a, b, prefijo, secreto, avance) => {
          const pages = []; for (let n = a; n <= b; n++) { pages.push({ name: `${t("Página", "Page")} ${prefijo === "pag" ? n - 1 : n}`, type: "image", src: await sube(await webp(await pinta(n, 2.2), `${prefijo}-${String(n).padStart(3, "0")}.webp`)), title: { show: false }, sort: n * 1000 }); avance(); }
          if (!game.journal.getName(titulo)) await JournalEntry.implementation.create({ name: titulo, pages, ownership: { default: secreto ? 0 : 2 } });
        };
        if (pdf.numPages === PAGINAS) {
          if (v.textos) {
            paso(0.05, t("Leyendo los textos", "Reading the texts"));
            for (const [pre, pack, a, b] of ENTRADAS) {
              const nombres = [...(await compendio(pack).getIndex({ fields: [`flags.${ID}.manual`] }))].map(e => e.flags?.[ID]?.manual).filter(Boolean).map(k => k.replace("m:", ""));
              for (const [k, x] of Object.entries(entradasDe((await lee(a, b)).map(p => p.items), nombres))) nuevos[pre + k] ??= x;
            }
            for (const [k, b] of Object.entries(LIBRETOS)) Object.assign(nuevos, textosDeLibreto(k, await lee(b.pag + 1, b.pag + 3)));
          }
          if (v.mapas) for (const [i, [titulo, n]] of MAPAS.entries()) { paso(0.15 + 0.05 * i, t(...titulo)); await escena(t(...titulo), await pinta(n, 4, 90), `mapa-${i + 1}.webp`); }
          if (v.paginas) { const total = DIARIOS.reduce((s, [, a, b]) => s + b - a + 1, 0); let n = 0; for (const [titulo, a, b, secreto] of DIARIOS) await diario(t(...titulo), a, b, "pag", secreto, () => paso(0.25 + 0.75 * ++n / total, t(...titulo))); }
        } else {
          const pags = await lee(1, Math.min(3, pdf.numPages)), k = pdf.numPages === 4 && libretoDe(pags[0].items.map(i => i.str).join(" "));
          if (k) {
            paso(0.1, L(LIBRETOS[k].n)); if (v.textos) Object.assign(nuevos, textosDeLibreto(k, pags));
            if (v.paginas) await diario(L(LIBRETOS[k].n), 1, 4, `libreto-${k}`, false, () => paso(0.5, L(LIBRETOS[k].n)));
          } else if (pdf.numPages === 1) { const titulo = tituloMapa(archivo.name); paso(0.2, titulo); if (v.mapas) await escena(titulo, await pinta(1, 2600 / pags[0].view[3]), `${slug(titulo)}.webp`); }
          else raros.push(archivo.name);
        }
      } catch (err) { if (err.name !== "InvalidPDFException") throw err; raros.push(archivo.name); } finally { await tarea.destroy(); URL.revokeObjectURL(url); }
      hecho++;
    }
    if (Object.keys(nuevos).length) { await sube(new File([JSON.stringify({ ...textos, ...nuevos })], "textos.json", { type: "application/json" })); await game.settings.set(ID, "textos", Date.now()); await cargarTextos(); }
    if (raros.length) avisa(t(`No son el manual, un libreto ni un mapa: ${raros.join(", ")}.`, `Not the rulebook, a playbook or a map: ${raros.join(", ")}.`));
    if (raros.length === archivos.length) return null;
    ui.notifications.info(t("PDF importados.", "PDFs imported.")); return true;
  } catch (err) { console.error("Por las Tierras Hundidas |", err); ui.notifications.error(err.message); return null; }
  finally { ui.notifications.remove?.(barra); }
}
