// Comprueba que existe todo lo que se cita: manifiesto, plantillas, iconos, acciones y claves de idioma. Y que las dos lenguas van a la par.
import fs from "node:fs";
import Handlebars from "handlebars";
import * as C from "../module/config.mjs";
import { LIBRETOS } from "../module/libretos.mjs";
import { DEF, PACKS, documentos } from "./contenido.mjs";
const m = JSON.parse(fs.readFileSync("system.json", "utf8")), faltan = [...m.esmodules, ...m.styles, ...m.languages.map(l => l.path), m.license].filter(f => !fs.existsSync(f));
for (const p of PACKS) if (!m.packs.some(x => x.name === p.name && x.type === p.type && x.label === p.label)) faltan.push(`compendio ${p.name}`);
if (m.packs.length !== PACKS.length) faltan.push("compendios de más");
const texto = d => fs.readdirSync(d, { withFileTypes: true }).map(e => (e.isDirectory() ? texto(`${d}/${e.name}`) : fs.readFileSync(`${d}/${e.name}`, "utf8"))).join("\n");
const js = texto("module") + fs.readFileSync("porlastierrashundidas.mjs", "utf8"), hbs = texto("templates");
for (const [, t] of js.matchAll(/templates\/([\w-]+)\.hbs/g)) if (!fs.existsSync(`templates/${t}.hbs`)) faltan.push(`templates/${t}.hbs`);
for (const [, t] of js.matchAll(/pintar\("([\w-]+)"/g)) if (!fs.existsSync(`templates/${t}.hbs`)) faltan.push(`templates/${t}.hbs`);
const docs = PACKS.flatMap(documentos), iconos = [...JSON.stringify(docs).matchAll(/assets\/iconos\/([\w-]+)\.svg/g)].map(x => x[1]);
iconos.push(...Object.keys(LIBRETOS).map(k => `lib-${k}`), ...Object.keys(C.CLASES).map(k => `clase-${k}`), ...Object.keys(C.TIPOS).map(k => `tipo-${k}`), ...Object.keys(C.ESTADOS).map(k => `est-${k}`), ...Object.keys(C.POSTURAS).map(k => `pos-${k}`), ...Object.keys(C.ATRIBUTOS).map(k => `at-${k}`), ...Object.keys(C.RASGOS).map(k => `rasgo-${k}`), ...Object.keys(C.TRETAS).map(k => `treta-${k}`), ...Object.keys(C.HABILIDADES).map(k => `hab-${k}`), "act-personaje", "act-criatura", "g-punch");
for (const i of new Set(iconos)) if (!fs.existsSync(`assets/iconos/${i}.svg`)) faltan.push(`icono ${i}`);
for (const [, u] of fs.readFileSync("styles/porlastierrashundidas.css", "utf8").matchAll(/url\("\.\.\/([^"]+)"\)/g)) if (!fs.existsSync(u)) faltan.push(u);
for (const t of fs.readdirSync("templates")) Handlebars.precompile(fs.readFileSync(`templates/${t}`, "utf8"));
for (const [, a] of hbs.matchAll(/data-action="(\w+)"/g)) if (!new RegExp(`\\b${a}\\b\\s*[:(,}]`).test(js)) faltan.push(`acción ${a}`);
for (const [, a] of js.matchAll(/accion: "(\w+)"/g)) if (!js.includes(`ACCIONES.${a} =`)) faltan.push(`botón ${a}`);
for (const [, a] of js.matchAll(/tras: \["(\w+)"/g)) if (!js.includes(`TRAS.${a} =`)) faltan.push(`consecuencia ${a}`);
const [es, en] = ["es", "en"].map(l => JSON.parse(fs.readFileSync(`lang/${l}.json`, "utf8"))), claves = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? claves(v, `${p}${k}.`) : [`${p}${k}`])), ce = claves(es), ci = new Set(claves(en));
for (const k of ce) if (!ci.has(k)) faltan.push(`en.json ${k}`);
for (const [, k] of js.matchAll(/"PLTH\.([\w.]+)"/g)) if (!ci.has(`PLTH.${k}`)) faltan.push(`clave ${k}`);
// Paridad: mismos documentos y ningún texto español olvidado en los compendios ingleses.
for (const d of DEF) { const [a, b] = PACKS.filter(p => p.name.replace("-en", "") === d.name).map(documentos); if (a.length !== b.length) faltan.push(`paridad ${d.name}`); const ids = new Set(b.map(x => x._id)); if (ids.size !== b.length) faltan.push(`ids repetidos en ${d.name}-en`); if (new Set(a.map(x => x._id)).size !== a.length) faltan.push(`ids repetidos en ${d.name}`); for (const x of b) { const s = JSON.stringify({ ...x, flags: 0, _key: 0, items: 0, system: { ...x.system, datos: 0 } }); const mal = s.match(/[^"]{0,20}(?:[áíóúñ¿¡]| del? | que | con | los )[^"]{0,20}/); if (mal && !/façade|Hussring/.test(mal[0])) faltan.push(`español en ${x.name}: ${mal[0]}`); } }
if (faltan.length) { console.error("Faltan:", [...new Set(faltan)].join("\n")); process.exit(1); }
console.log(`Todo en orden: ${docs.length} documentos, ${new Set(iconos).size} iconos en uso, ${ce.length} claves por idioma`);
