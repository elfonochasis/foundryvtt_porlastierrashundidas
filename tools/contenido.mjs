/** Los compendios, en español y en inglés, a partir de los datos de tools/ y module/. */
import crypto from "node:crypto";
import * as C from "../module/config.mjs";
import * as R from "../module/reglas.mjs";
import { LIBRETOS } from "../module/libretos.mjs";
import { TODOS } from "../module/espiritus.mjs";
import { MAGIA } from "./magia.mjs";
import { GRUPOS, MONSTRUOS } from "./monstruos.mjs";
import { ARMAS, ARMADURAS, DOTES, EQUIPO, GRUPOS_MAGICOS, MAGICOS } from "./objetos.mjs";
import { DIARIO } from "./diario.mjs";
const { slug, icono } = C, ABC = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
export const idDe = s => [...crypto.createHash("sha256").update(s).digest().subarray(0, 16)].map(b => ABC[b % 62]).join("");
const p = s => (s ? `<p>${s}</p>` : "");
const limpio = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
/** Glifo → archivo: un icono por glifo, compartido. */
export const GLIFOS = new Set(); const ic = g => { GLIFOS.add(g); return icono(`g-${g}`); };

const magia = (m, l) => ({ name: m.n[l], type: "magia", img: ic(m.g), system: { clave: slug(m.n[0]), pagina: m.pag ?? 0, descripcion: p(m.t[l]), tipo: m.tipo, nivel: m.nivel, atributo: m.atributo, alcance: m.alcance, duracion: m.dur[l], componentes: m.comp?.[l] ?? "", salva: !!m.s, datos: limpio(Object.fromEntries(["quien", "o", "e", "siSalva", "f", "c", "m", "ps", "conc", "tira", "fuego", "dardos", "rescata", "repite", "garras", "piedras", "pociones", "atrib", "tiraCar"].map(k => [k, m[k]]))) } });
const comun = (x, l) => limpio({ pagina: x.pag ?? 16, descripcion: p(x.t?.[l]), precio: x.precio, magico: x.magico, mods: x.mods, circ: x.circ?.map(c => ({ n: c.n[l], v: c.v, en: c.en })), nota: x.nota?.[l] });
const arma = (x, l) => ({ name: x.n[l], type: "arma", img: ic(x.g), system: { ...comun(x, l), ...limpio({ clave: x.clave, dano: x.dano, distancia: x.distancia, alcance: x.alcance, manos: x.manos, municion: x.municion, ataque: x.ataque, danoExtra: x.danoExtra, multiplica: x.multiplica }) } });
const armadura = (x, l) => ({ name: x.n[l], type: "armadura", img: ic(x.g), system: { ...comun(x, l), ...limpio({ clave: x.clave, ca: x.ca, magia: x.magia, peso: x.peso, escudo: x.escudo }) } });
const equipo = (x, l) => ({ name: x.n[l], type: "equipo", img: ic(x.g), system: { ...comun(x, l), ...limpio({ clave: slug(x.n[0]), grupo: x.grupo ?? "equipo", cantidad: x.cantidad, municion: x.municion, servicio: x.servicio, usar: x.usar, consumible: x.consumible, efecto: x.efecto, fuego: x.fuego, penalSalva: x.penalSalva }) } });
const DE = { arma, armadura, equipo }, cosa = (x, l) => DE[x.tipo](x, l);
const dote = (x, l) => ({ name: x.n[l], type: "dote", img: ic(x.g), system: limpio({ clave: slug(x.n[0]), pagina: x.pag, descripcion: p(x.t[l]), grupo: x.grupo, fortuna: x.f, dia: x.dia, conmuta: x.conmuta, mods: x.mods, circ: x.circ?.map(c => ({ n: c.n[l], v: c.v, en: c.en })), datos: limpio({ al: x.al, cura: x.cura, aOtro: x.aOtro, umbral: x.umbral, efecto: x.efecto, ataque: x.ataque }) }) });
const habilidad = ([k, n], l) => ({ name: n[l], type: "habilidad", img: icono(`hab-${k}`), system: { clave: k, pagina: 27 } });
const treta = ([k, x], l) => ({ name: x.n[l], type: "treta", img: icono(`treta-${k}`), system: { clave: k, pagina: 13, descripcion: p(x.t[l]), mods: x.mods ?? {} } });
const empleado = ([k, [n, coste]], l) => ({ name: n[l], type: "aliado", img: icono("tipo-aliado"), system: { clave: k, aliado: false, oficio: n[l], coste, pagina: 25 } });
const poder = (x, l) => { const [n, t, e] = typeof x === "string" ? [TODOS[x].n, TODOS[x].t, TODOS[x]] : x; return { k: typeof x === "string" ? x : "", n: n[l], t: t[l], salva: e?.salva ?? (e?.aliento ? "aliento" : ""), dano: e?.dano ?? (e?.aliento ? "1d12 + 2 * @dg" : ""), m: !!(e?.m || e?.aliento) }; };
const criatura = (m, l) => {
  const conoce = (m.conoce ?? []).map(n => magia(MAGIA.find(x => x.n[0] === n) ?? (() => { throw new Error(`magia ${n}`); })(), l));
  return { name: m.n[l], type: "criatura", img: ic(m.g), system: limpio({ grupo: m.grupo, alineamiento: m.al, dg: m.dg, pg: { value: m.pg, max: m.pg }, ca: m.ca, caDist: m.caDist, ataque: m.ataque, px: m.px, ini: m.ini, clave: slug(m.n[0]), pagina: m.pag, ataques: m.ataques.map(([n, dano, veces]) => ({ n: n[l], dano, veces, distancia: /arco|honda|jabalina|dardo|proyectil/i.test(n[0]) })), poderes: m.poderes.map(x => poder(x, l)), magia: m.magia ? { nivel: m.magia[0], int: m.magia[1] ?? 10, sab: m.magia[2] ?? 10 } : undefined }), items: conoce.map((i, n) => ({ ...i, _id: idDe(`${m.n[0]}${n}${l}`), effects: [] })) };
};
const tablaLibreto = (k, b, i, tb, l) => ({ name: `${b.n[l]} ${i + 1}. ${tb.q[l]}`, img: icono(`lib-${k}`), formula: `1d${tb.filas.length}`, description: p(`${b.n[l]}, ${l ? "p." : "pág."} ${b.pag}`), results: tb.filas.map((f, n) => ({ type: "text", name: "", description: f[0][l], weight: 1, range: [n + 1, n + 1] })) });

/** name, etiquetas [es, en], tipo de documento, quién lo ve, documentos(lengua) → [carpeta, doc]. */
export const DEF = [
  { name: "magia", n: ["Magia: trucos, conjuros y rituales", "Magic: cantrips, spells and rituals"], type: "Item", ve: "OBSERVER", carpetas: { truco: ["Trucos", "Cantrips"], conjuro: ["Conjuros", "Spells"], ...Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => [`r${n}`, [`Rituales de nivel ${n}`, `Level ${n} rituals`]])) }, docs: l => MAGIA.map(m => [m.tipo === "ritual" ? `r${m.nivel}` : m.tipo, magia(m, l)]) },
  { name: "equipo", n: ["Armas, armaduras y equipo", "Weapons, armour and gear"], type: "Item", ve: "OBSERVER", carpetas: { armas: ["Armas", "Weapons"], armaduras: ["Armaduras y escudos", "Armour and shields"], equipo: ["Equipo de aventuras", "Adventuring gear"], transporte: ["Transporte", "Transport"], vida: ["Vida y servicios", "Living and services"], empleados: ["Empleados, por día", "Hirelings, per day"] }, docs: l => [...ARMAS.map(x => ["armas", arma(x, l)]), ...ARMADURAS.map(x => ["armaduras", armadura(x, l)]), ...EQUIPO.map(x => [x.grupo ?? "equipo", equipo(x, l)]), ...Object.entries(C.EMPLEADOS).map(x => ["empleados", empleado(x, l)])] },
  { name: "dotes", n: ["Dotes, tretas y habilidades", "Traits, knacks and skills"], type: "Item", ve: "OBSERVER", carpetas: { ...C.GRUPOS_DOTE, tretas: ["Tretas de guerrero", "Warrior knacks"], habilidades: ["Habilidades", "Skills"] }, docs: l => [...DOTES.map(x => [x.grupo, dote(x, l)]), ...Object.entries(C.TRETAS).map(x => ["tretas", treta(x, l)]), ...Object.entries(C.HABILIDADES).map(x => ["habilidades", habilidad(x, l)])] },
  { name: "tesoros", n: ["Objetos mágicos y artefactos", "Magic items and artefacts"], type: "Item", ve: "NONE", carpetas: GRUPOS_MAGICOS, docs: l => MAGICOS.map(x => [x.grupo, cosa(x, l)]) },
  { name: "bestiario", n: ["Bestiario", "Bestiary"], type: "Actor", ve: "NONE", carpetas: GRUPOS, docs: l => MONSTRUOS.map(m => [m.grupo, criatura(m, l)]) },
  { name: "tablas", n: ["Tablas", "Tables"], type: "RollTable", ve: "OBSERVER", carpetas: Object.fromEntries(Object.entries(LIBRETOS).map(([k, b]) => [k, b.n])), docs: l => [["", { name: ["Obstáculos de viaje", "Voyage obstacles"][l], img: ic("big-wave"), formula: "1d6", description: p(["Montaje de viaje, pág. 40", "Travel montage, p. 40"][l]), results: C.OBSTACULOS.map((o, n) => ({ type: "text", name: "", description: o[l], weight: 1, range: [n + 1, n + 1] })) }], ...Object.entries(LIBRETOS).flatMap(([k, b]) => b.tablas.map((tb, i) => [k, tablaLibreto(k, b, i, tb, l)]))] },
  { name: "reglas", n: ["Reglas en la mesa", "Rules at the table"], type: "JournalEntry", ve: "OBSERVER", carpetas: {}, docs: l => DIARIO(l, { C, R, icono }).map(x => ["", x]) }
];
export const PACKS = DEF.flatMap(d => [0, 1].map(l => ({ ...d, name: l ? `${d.name}-en` : d.name, label: d.n[l], l })));

const TIPO = { Item: "items", Actor: "actors", RollTable: "tables", JournalEntry: "journal" };
export function documentos({ name, type, carpetas: cs, docs, l }) {
  const r = Object.entries(cs).map(([k, n], i) => ({ _id: idDe(`f${name}${k}`), _key: `!folders!${idDe(`f${name}${k}`)}`, name: n[l], type, sorting: type === "Item" && name.startsWith("equipo") ? "m" : "a", sort: (i + 1) * 1000, color: "#0a1c3c", folder: null, description: "", flags: {} }));
  const es = docs(0), libro = ["magia", "dotes", "tesoros", "bestiario"].includes(name.replace("-en", ""));
  docs(l).forEach(([k, d], i) => {
    const _id = idDe(`${name}${k}${d.name}`), doc = { ...d, _id, _key: `!${TIPO[type]}!${_id}`, folder: k ? idDe(`f${name}${k}`) : null, sort: (i + 1) * 1000, ownership: { default: 0 }, flags: libro ? { [C.ID]: { manual: `${type === "Actor" ? "m:" : ""}${slug(es[i][1].name)}` } } : {}, effects: type === "Item" || type === "Actor" ? [] : undefined };
    if (doc.items) doc.items = doc.items.map(x => ({ ...x, _key: `!actors.items!${_id}.${x._id}` }));
    if (doc.results) { doc.replacement = true; doc.displayRoll = true; doc.results = doc.results.map((x, n) => { const rid = idDe(`${_id}${n}`); return { ...x, _id: rid, _key: `!tables.results!${_id}.${rid}`, img: null, drawn: false }; }); }
    if (doc.pages) doc.pages = doc.pages.map((x, n) => { const pid = idDe(`${_id}${n}`); return { ...x, _id: pid, _key: `!journal.pages!${_id}.${pid}`, sort: (n + 1) * 1000 }; });
    r.push(limpio(doc));
  });
  return r;
}
