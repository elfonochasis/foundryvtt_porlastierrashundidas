// Genera assets/iconos/ con glifos de game-icons.net (CC BY 3.0). Uso: node tools/iconos.mjs
import { createRequire } from "node:module";
import fs from "node:fs";
import * as C from "../module/config.mjs";
import { LIBRETOS } from "../module/libretos.mjs";
import { GLIFOS, PACKS, documentos } from "./contenido.mjs";
const { icons } = createRequire(import.meta.url)("@iconify-json/game-icons/icons.json");
export const TIPO_GLIFO = { arma: "broadsword", armadura: "breastplate", equipo: "knapsack", magia: "spell-book", habilidad: "skills", treta: "sword-clash", dote: "laurel-crown", aliado: "shaking-hands", estado: "hourglass" };
PACKS.forEach(documentos);
const desde = (o, pre, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [`${pre}-${k}`, f(v, k)]));
// Glifo claro sobre la tinta de la ficha: el recuadro se funde con el fondo y no compite con los datos.
const PAPEL = "#e8f0ee", TINTA = "#071a3b", oscuro = g => [g, PAPEL, TINTA];
const MAPA = {
  ...Object.fromEntries([...GLIFOS].map(g => [`g-${g}`, oscuro(g)])), ...desde(C.HABILIDADES, "hab", (_, k) => oscuro(C.GLIFO_HAB[k])), ...desde(C.TRETAS, "treta", x => oscuro(x.g)), ...desde(TIPO_GLIFO, "tipo", oscuro),
  ...desde(LIBRETOS, "lib", x => oscuro(x.glifo)), ...desde(C.CLASES, "clase", x => oscuro(x.glifo)), "act-personaje": oscuro("cloak-dagger"), "act-criatura": oscuro("sea-serpent"),
  ...desde(C.ESTADOS, "est", x => [x.g, "#fff", null]), ...desde(C.POSTURAS, "pos", x => [x.g, PAPEL, null]), ...desde(C.GLIFO_ATRIBUTO, "at", g => [g, PAPEL, null]), ...desde(C.RASGOS, "rasgo", x => [x.g, PAPEL, null])
};
const faltan = Object.entries(MAPA).filter(([, [g]]) => !icons[g]);
if (faltan.length) { console.error("Glifos inexistentes:", [...new Set(faltan.map(([k, [g]]) => `${k}→${g}`))].join(", ")); process.exit(1); }
const base = new URL("../assets/iconos/", import.meta.url).pathname; fs.rmSync(base, { recursive: true, force: true }); fs.mkdirSync(base, { recursive: true });
for (const [n, [g, tinta, fondo]] of Object.entries(MAPA)) { const c = icons[g].body.replaceAll("currentColor", tinta); fs.writeFileSync(`${base}${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${fondo ? `<path fill="${fondo}" d="M6 10 250 4l256 7-3 246 4 248-252 4-248-5 5-250Z"/><g transform="translate(46 46) scale(.82)">${c}</g>` : c}</svg>\n`); }
console.log(`${Object.keys(MAPA).length} iconos`);
