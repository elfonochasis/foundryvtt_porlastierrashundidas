/** Descanso, experiencia, niveles y aventuras (33, 43). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { ACCIONES, tirarAtributo, TRAS } from "./tirada.mjs";
import { avisa, campo, casilla, lista, nota, numero, opcs, pregunta, tira } from "./tarjetas.mjs";
const { t, L } = C;

/** Una noche: 1 PG, o 2 con cuidados o Recuperación rápida; un día entero de reposo da otro más. Vuelven la magia y los conjuros. */
export async function descansar(actor, o = null) {
  const v = o ?? await pregunta({ titulo: t(`Descanso de ${actor.name}`, `${actor.name} rests`), ok: t("Dormir", "Sleep"), icono: "fa-solid fa-bed", contenido: `${campo(t("Noches", "Nights"), numero("noches", 1, 'min="1"'))}${casilla("guardia", t("Hace guardia: no descansa por completo", "Stands watch: no full rest"))}${casilla("cuidado", t("Lo atiende alguien con una habilidad apropiada", "Tended by someone with a fitting skill"))}${casilla("dia", t("Reposa también durante el día", "Rests through the day too"))}` });
  if (!v) return null;
  const n = Math.max(1, Math.trunc(Number(v.noches)) || 1), s = actor.system, garras = actor.items.some(i => i.type === "estado" && i.system.sube.garras);
  const noche = v.guardia || garras ? 0 : (v.cuidado || actor.dote("recuperacion-rapida") ? 2 : 1) + (v.dia ? 1 : 0), r = noche ? await actor.cambiarPG(noche * n) : { antes: s.pg.value, ahora: s.pg.value };
  const lineas = [];
  if (!v.guardia) {
    if (s.conjuros.usados) { await actor.update({ "system.conjuros.usados": 0 }); lineas.push(t("Recupera sus conjuros.", "Spells return.")); }
    if (actor.statuses.has("agotado")) { await actor.toggleStatusEffect("agotado", { active: false }); lineas.push(t("Recupera la energía mágica.", "Magic returns.")); }
    for (const i of actor.items.filter(x => x.system.usada || (x.type === "dote" && x.system.dia && x.system.usos))) await i.update(i.type === "dote" ? { "system.usos": 0 } : { "system.usada": false });
  }
  return nota(actor, { titulo: t("Descanso", "Rest"), texto: t(`${actor.name} recupera ${r.ahora - r.antes} PG (${r.ahora} de ${s.pg.max}).`, `${actor.name} regains ${r.ahora - r.antes} HP (${r.ahora} of ${s.pg.max}).`), lineas, pag: 33 });
}
export async function nuevaAventura(actor) {
  await actor.update({ "system.fortuna.value": actor.system.fortuna.max });
  return nota(actor, { titulo: t("Nueva aventura", "New adventure"), texto: t(`${actor.name} empieza con ${actor.system.fortuna.max} puntos de fortuna.`, `${actor.name} starts with ${actor.system.fortuna.max} fortune points.`), pag: 33 });
}
export async function ganarPx(actor, n, motivo = "") {
  await actor.update({ "system.px": Math.max(0, actor.system.px + n) });
  return nota(actor, { titulo: t("Experiencia", "Experience"), texto: `${actor.name}: ${R.signo(n)} ${t("PX", "XP")} (${actor.system.px}).`, lineas: [motivo, actor.system.sube && t("Puede subir de nivel.", "Ready to gain a level.")], pag: 43 });
}
/** Gastar riqueza sin beneficio da 1 PX por plata (43). */
export async function derrochar(actor) {
  const v = await pregunta({ titulo: t("Derrochar", "Squander"), ok: t("Gastar", "Spend"), icono: "fa-solid fa-coins", contenido: `<p>${t("Cada plata gastada sin beneficio material da 1 PX. El director decide si cuenta.", "Each silver spent for no material gain grants 1 XP. The GM decides whether it counts.")}</p>${campo(t("Platas", "Silver"), numero("n", 10, 'min="1"'))}${campo(t("En qué", "On what"), `<input type="text" name="que">`)}` });
  if (!v) return null;
  const n = Math.max(1, Math.trunc(Number(v.n)) || 1), bolsa = R.pagar(actor.system.monedas, n * 10); if (!bolsa) return avisa(t("No le llega el dinero.", "Not enough money."));
  await actor.update({ "system.monedas": bolsa }); return ganarPx(actor, n, v.que ? `${t("Derrocha en", "Squandered on")} ${foundry.utils.escapeHTML(v.que)}.` : "");
}

/** Lo que se elige al llegar a un nivel. */
export function gananciasDe(s, n) {
  const c = s.tabla;
  return { treta: c.rasgos.includes("tretas") && [1, 3, 6, 9].includes(n), habilidad: c.rasgos.includes("habilidoso") && n > 1 && n % 2 === 1, dote: C.ajuste("dotes") && [5, 9].includes(n), mejora: C.ajuste("mejoras") && [3, 7].includes(n) };
}
export async function subirNivel(actor) {
  const s = actor.system, n = s.nivel + 1; if (n > 10) return avisa(t("El manual llega hasta el nivel 10.", "The rulebook stops at level 10."));
  if (!s.sube && !game.user.isGM) return avisa(t(`Le faltan ${s.sig - s.px} PX.`, `${s.sig - s.px} XP to go.`));
  const g = gananciasDe(s, n), habs = actor.items.filter(i => i.type === "habilidad"), dotes = g.dote ? (await indice("dotes")).filter(d => !actor.dote(d.system.clave)) : [], con = s.at.con.mod, tenaz = actor.dote("tenaz") ? 1 : 0;
  const cat = C.opciones(C.HABILIDADES), selHab = (name, vacio) => `<select name="${name}">${vacio ? `<option value="">${vacio}</option>` : ""}<optgroup label="${t("Mejorar +2", "Improve +2")}">${habs.map(i => `<option value="+${i.id}">${i.name}</option>`).join("")}</optgroup><optgroup label="${t("Nueva", "New")}">${opcs(Object.fromEntries(Object.entries(cat).filter(([k]) => !habs.some(i => i.system.clave === k))))}</optgroup></select>`;
  const at = C.opciones(C.ATRIBUTOS);
  const v = await pregunta({ titulo: t(`${actor.name}, nivel ${n}`, `${actor.name}, level ${n}`), ok: t("Subir de nivel", "Gain the level"), icono: "fa-solid fa-angles-up", contenido: `<p>${t("Puntos de golpe", "Hit points")}: 1d${s.tabla.dg}${con + tenaz ? ` ${R.signo(con + tenaz)}` : ""}. ${t("Los 1 se repiten.", "Ones are rerolled.")}</p>
    ${g.treta ? campo(t("Treta", "Knack"), lista("treta", C.opciones(C.TRETAS))) + campo(t("Arma, si es especializada", "Weapon, if specialising"), await listaArmas("arma")) : ""}
    ${g.habilidad ? campo(t("Habilidad", "Skill"), selHab("habilidad")) : ""}
    ${g.dote ? campo(t("Dote", "Trait"), lista("dote", Object.fromEntries(dotes.map(d => [d.uuid, d.name])))) : ""}
    ${g.mejora ? `${campo(t("+1 a", "+1 to"), lista("m1", at, "fue"))}${campo(t("+1 a", "+1 to"), lista("m2", at, "des"))}${campo(t("O una habilidad nueva", "Or a new skill"), selHab("mhab", t("No", "No")))}` : ""}` });
  if (!v) return null;
  const roll = await tira(`1d${s.tabla.dg}r1`), pg = Math.max(1, roll.total + con + tenaz), cambios = { "system.nivel": n, "system.pg.max": s.pg.max + pg, "system.pg.value": s.pg.value + pg, "system.px": Math.max(s.px, C.TABLA_PX[s.tabla.px][n - 1]) }, lineas = [`+${pg} ${t("PG", "HP")}`];
  if (g.mejora && !v.mhab) for (const k of [v.m1, v.m2]) { cambios[`system.atributos.${k}`] = (cambios[`system.atributos.${k}`] ?? s.atributos[k]) + 1; lineas.push(`${at[k]} +1`); }
  await actor.update(cambios);
  for (const h of [v.habilidad, v.mhab].filter(Boolean)) lineas.push(await ganaHabilidad(actor, h));
  if (v.treta) { const i = itemTreta(v.treta, v.arma); await actor.createEmbeddedDocuments("Item", [i]); lineas.push(i.name); }
  if (v.dote) { const d = await fromUuid(v.dote), o = d.toObject(); delete o._id; await actor.createEmbeddedDocuments("Item", [o]); lineas.push(d.name); }
  return nota(actor, { titulo: t(`Nivel ${n}`, `Level ${n}`), clase: "exito", texto: t(`${actor.name} sube de nivel.`, `${actor.name} gains a level.`), lineas, pag: 43 }, { rolls: [roll] });
}
/** «+id» mejora una habilidad; una clave la añade. */
export async function ganaHabilidad(actor, h) {
  if (h.startsWith("+")) { const i = actor.items.get(h.slice(1)); await i.update({ "system.rango": i.system.rango + 1 }); return `${i.name} +${2 * i.system.rango}`; }
  const ya = actor.items.find(i => i.type === "habilidad" && i.system.clave === h); if (ya) return ganaHabilidad(actor, `+${ya.id}`);
  const i = itemHabilidad(h); await actor.createEmbeddedDocuments("Item", [i]); return `${i.name} +2`;
}
export const itemHabilidad = (k, rango = 1, nombre = "") => ({ type: "habilidad", name: nombre || L(C.HABILIDADES[k]) || k, img: C.icono(C.HABILIDADES[k] ? `hab-${k}` : "tipo-habilidad"), system: { clave: C.HABILIDADES[k] ? k : "", rango, pagina: 27 } });
export function itemTreta(k, arma = "") { const x = C.TRETAS[k], n = k === "arma" && arma ? `${t("Arma especializada", "Weapon specialisation")}: ${L(C.ARMAS_TIPO[arma])}` : L(x.n); return { type: "treta", name: n, img: C.icono(`treta-${k}`), system: { clave: k, arma: k === "arma" ? arma : "", pagina: 13, mods: x.mods ?? {}, descripcion: `<p>${L(x.t)}</p>` } }; }
export const listaArmas = async (name, puesta) => lista(name, C.opciones(C.ARMAS_TIPO), puesta);
export const indice = async p => [...(await C.compendio(p)?.getIndex({ fields: ["system.clave", "system.tipo", "system.nivel", "system.grupo", "type"] }) ?? [])].sort((a, b) => a.name.localeCompare(b.name));

/** Lealtad de empleados (25): Carisma del patrón. */
export const lealtad = (actor, item) => tirarAtributo(actor, "car", { titulo: t(`Lealtad de ${item.name}`, `Loyalty of ${item.name}`), tras: ["lealtad", { n: item.name }], pag: 25 });
TRAS.lealtad = (a, res, d) => ({ lineas: [res.exito ? t(`${d.n} sigue fiel.`, `${d.n} stays loyal.`) : t(`La lealtad de ${d.n} flaquea.`, `${d.n}'s loyalty wavers.`)] });
ACCIONES.subir = async d => { const a = await fromUuid(d.uuid); return subirNivel(a); };
