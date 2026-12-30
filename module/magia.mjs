/** Trucos, conjuros y rituales (44-46, 73-95). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { ACCIONES, TRAS, cortar, reparto, salvar, suelta, tirarAtributo } from "./tirada.mjs";
import { avisa, confirma, enMano, nota, objetivos, tira } from "./tarjetas.mjs";
const { t, L } = C;

export const conjuroListo = (a, i) => (i.system.innata && i.system.tipo === "conjuro" ? !i.system.usada : a.system.conjuros.max > a.system.conjuros.usados);

export async function lanzar(actor, item, { rapido = false } = {}) {
  if (!actor?.isOwner) return avisa(t("No controlas a este personaje.", "You do not control this character."));
  const s = item.system;
  if (actor.statuses.has("agotado")) return avisa(t(`${actor.name} está sin energía mágica hasta que descanse una noche.`, `${actor.name} is out of magic until a full night's rest.`));
  if (s.tipo === "conjuro") return lanzarConjuro(actor, item);
  if (s.tipo === "ritual" && !s.innata && s.nivel > actor.nivelMagico) return avisa(t(`Es un ritual de nivel ${s.nivel}: aún no puede intentarlo.`, `It is a level ${s.nivel} ritual: out of reach for now.`));
  const o = s.datos.o ?? [], extras = o.map(([n, v], i) => ({ label: L(n), v, puesta: false, i }));
  if (s.tipo === "ritual" && !s.aprendida) extras.push({ label: t("Ritual sin aprender, con el texto delante", "Unlearned ritual, reading from the text"), v: -10, puesta: true });
  const ritual = s.tipo === "ritual", at = s.atributo || "int";
  let marcadas = [];
  return tirarAtributo(actor, at, {
    titulo: item.name, rapido, extras, tipos: ["magia"], partes: s.bono ? [[t("Bonificador", "Bonus"), s.bono]] : [], tras: ["magia", { item: item.uuid, marcadas }], pag: s.pagina,
    antes: v => { marcadas.push(...v.usadas.map(e => e.i).filter(Number.isInteger)); return true; },
    campos: ritual ? `<p class="plth-pista">${t(`Lleva ${s.nivel} ${s.nivel === 1 ? "hora" : "horas"}.`, `Takes ${s.nivel} ${s.nivel === 1 ? "hour" : "hours"}.`)} ${s.componentes ? `${t("Hace falta", "Needs")}: ${s.componentes}.` : ""}</p>` : ""
  });
}
async function lanzarConjuro(actor, item) {
  const lineas = []; let ultimo = false;
  if (!conjuroListo(actor, item)) {
    if (!actor.dote?.("encantamiento-definitivo") || actor.system.pg.value <= 0) return avisa(item.system.innata ? t(`${item.name} ya se ha usado hoy.`, `${item.name} has been used today.`) : t(`A ${actor.name} no le quedan conjuros hoy.`, `${actor.name} has no spells left today.`));
    if (!await confirma(item.name, t("No le quedan conjuros. Con Encantamiento definitivo puede lanzar uno más, pero caerá a 0 PG. ¿Seguir?", "No spells left. Final Enchantment allows one more, at the cost of dropping to 0 HP. Go on?"))) return null;
    ultimo = true; lineas.push(t("Encantamiento definitivo: cae a 0 PG, inconsciente.", "Final Enchantment: drops to 0 HP, unconscious."));
  } else if (item.system.innata) await item.update({ "system.usada": true });
  else { await actor.update({ "system.conjuros.usados": actor.system.conjuros.usados + 1 }); lineas.push(t(`Le quedan ${actor.system.conjuros.max - actor.system.conjuros.usados} conjuros hoy.`, `${actor.system.conjuros.max - actor.system.conjuros.usados} spells left today.`)); }
  const e = await efecto(actor, item, []);
  await nota(actor, { ...cabecera(item), ...e, lineas: [...e.lineas, ...lineas] }, e);
  if (ultimo) await actor.cambiarPG(-actor.system.pg.value);
  return true;
}
const cabecera = i => ({ titulo: i.name, magia: [L(C.MAGIAS[i.system.tipo]), i.system.alcance && L(C.ALCANCES[i.system.alcance]), i.system.duracion].filter(Boolean).join(", "), texto: i.system.descripcion.replace(/<[^>]+>/g, " ").trim(), pag: i.system.pagina });

/** Efecto listo para guardar en una ficha. */
async function objetoEstado(actor, item, e, rolls, mas = {}) {
  const datos = { nivel: actor.nivelMagico }, valor = async f => { const r = await tira(f, datos); if (r.dice?.length) rolls.push(r); return r.total; };
  return { type: "estado", name: item.name, img: item.img, system: { clave: item.system.clave, pagina: item.system.pagina, descripcion: item.system.descripcion, mods: { ...e.mods }, rondas: e.r ? await valor(e.r) : null, duracion: e.r ? "" : item.system.duracion, una: !!e.una, aguante: e.aguante ? await valor(e.aguante) : 0, golpe: !!e.golpe, conc: !!(e.conc || item.system.datos.conc), st: e.st ?? "", origen: actor.uuid, nota: L(e.nota), sube: {}, fija: {}, ...mas } };
}
/** Qué hace la magia lanzada: daño, curación, efectos y salvaciones. Devuelve {lineas, botones, flags, rolls}. */
async function efecto(actor, item, marcadas = []) {
  const d = item.system.datos, rolls = [], lineas = [], botones = [], flags = { golpes: [], estados: [], salvan: [] }, nivel = actor.nivelMagico, esPJ = actor.esPJ;
  const marcados = objetivos(), quienes = d.quien === "propio" ? [actor] : d.quien === "aliados" ? [...new Set([actor, ...marcados])] : d.quien === "objetivo" ? marcados : [];
  if (d.quien === "objetivo" && !quienes.length) lineas.push(t("Sin objetivo marcado: aplica el resultado a mano o marca y repite el botón.", "No target marked: apply the result by hand, or target and press the button."));
  if (d.tira) { const r = await tira(d.tira, { nivel }); rolls.push(r); lineas.push(`${d.tira.replace("@nivel", nivel)} = <b>${r.total}</b>`); }
  // Daño. El proyectil mágico da un dardo más a los niveles 3, 6 y 9.
  let dano = 0;
  if (d.f) {
    const n = d.dardos ? 1 + [3, 6, 9].filter(x => nivel >= x).length : 1, guerra = esPJ && actor.dote("brujo-de-guerra") ? nivel : 0;
    for (let i = 0; i < n; i++) { const r = await tira(d.f, { nivel }); rolls.push(r); dano += r.total; }
    dano += guerra;
    if (d.fuego && actor.items.some(i => i.system.fuego && i.system.puesta)) dano *= 2;
    lineas.push(`<b class="plth-dano">${dano}</b> ${t("de daño", "damage")} <small>${n > 1 ? `${n} × ` : ""}${d.f.replaceAll("@nivel", nivel)}${guerra ? ` + ${guerra}` : ""}</small>`);
  }
  // Los efectos de bendición y maldición suben con la opción elegida.
  const e = d.e ? structuredClone(d.e) : null;
  if (e && item.system.clave === "bendicion") { const v = marcadas.includes(1) ? 4 : marcadas.includes(0) ? 3 : 2; for (const k of Object.keys(e.mods)) e.mods[k] = v; }
  if (e && item.system.clave === "maldicion") { if (marcadas.includes(0)) for (const k of Object.keys(e.mods)) e.mods[k] = -2; if (marcadas.includes(1)) e.una = 0; }
  const mas = {};
  if (d.atrib) { const r = await tira(d.atrib[1]); rolls.push(r); mas.sube = { [d.atrib[0]]: r.total }; lineas.push(`${L(C.ATRIBUTOS[d.atrib[0]])} +${r.total}`); }
  if (d.repite) mas.sube = { repite: nivel };
  if (d.garras) mas.sube = { garras: 1 };
  const est = e || d.atrib ? await objetoEstado(actor, item, e ?? { mods: {} }, rolls, mas) : null;
  if (est?.system.rondas) lineas.push(t(`Dura ${est.system.rondas} rondas.`, `Lasts ${est.system.rondas} rounds.`));
  const si = d.siSalva ? await objetoEstado(actor, item, d.siSalva, rolls) : null;

  if (item.system.salva && d.quien !== "propio") {
    const penal = -(d.ps === "nivel" ? nivel : d.ps ?? 0) - (esPJ && actor.dote("magia-potente") && item.system.tipo === "conjuro" ? 2 : 0) - (actor.items.some(i => i.system.penalSalva && i.system.puesta) ? 1 : 0);
    const partes = penal ? [[item.name, penal]] : [], tras = uuid => ["resistir", { uuid, dano, mitad: !!d.m, est, si }], titulo = t(`Salvación contra ${item.name}`, `Save against ${item.name}`);
    for (const a of quienes) { if (!a.esPJ && C.ajuste("danoAutomatico")) flags.salvan.push({ uuid: a.uuid, k: "conjuro", titulo, partes, tras: tras(a.uuid) }); else botones.push({ accion: "salvar", para: "dueno", uuid: a.uuid, k: "conjuro", titulo, partes, tras: tras(a.uuid), icono: "fa-solid fa-shield", texto: t(`Salvación: ${a.name}`, `Save: ${a.name}`) }); }
    if (!quienes.length) botones.push({ accion: "salvar", una: false, k: "conjuro", titulo, partes, tras: tras(null), icono: "fa-solid fa-shield", texto: t("Salvación contra conjuro", "Save against spells") });
  } else {
    for (const a of quienes) {
      if (dano) { const r = reparto(actor, a.uuid, dano, true); flags.golpes.push(...r.flags.golpes ?? []); botones.push(...r.botones); }
      if (est) { if (a.isOwner) await a.ponEstado(est); else flags.estados.push({ uuid: a.uuid, item: est }); lineas.push(t(`Afecta a ${a.name}.`, `Affects ${a.name}.`)); }
    }
    if (dano && !quienes.length) botones.push(...reparto(actor, null, dano, false).botones);
    if (est && !quienes.length) botones.push({ accion: "poner", una: false, item: est, icono: "fa-solid fa-wand-sparkles", texto: t("Aplicar a los marcados", "Apply to targets") });
  }
  if (d.c) { const f = d.c.replaceAll("@nivel", nivel).replace(/\((\d+)\)d/, "$1d"); for (const a of quienes.length ? quienes : [null]) botones.push({ accion: "curar", para: a ? "dueno" : "", una: !!a, uuid: a?.uuid, formula: f, titulo: item.name, pag: item.system.pagina, icono: "fa-solid fa-heart-pulse", texto: a ? t(`Curar a ${a.name} (${f})`, `Heal ${a.name} (${f})`) : `${t("Curar", "Heal")} (${f})` }); }
  if (d.rescata) for (const a of quienes) botones.push({ accion: "rescatar", para: "dueno", uuid: a.uuid, icono: "fa-solid fa-heart-pulse", texto: t(`${a.name} vuelve con 1 PG`, `${a.name} returns with 1 HP`) });
  if (d.garras) await actor.createEmbeddedDocuments("Item", [{ type: "arma", name: item.name, img: item.img, system: { clave: "garras", dano: "1d6", ataque: 1, puesta: true, magico: true, pagina: item.system.pagina, nota: t("Cada herida devuelve 1 PG", "Each wound restores 1 HP") } }]);
  if (d.piedras) await actor.createEmbeddedDocuments("Item", [{ type: "arma", name: item.name, img: item.img, system: { clave: "honda", dano: "2d6", ataque: 1, cantidad: 6, distancia: true, alcance: 50, magico: true, puesta: true, pagina: item.system.pagina, nota: t("Seis piedras: descuenta las que gastes", "Six stones: tick them off as used") } }]);
  if (d.pociones) await actor.createEmbeddedDocuments("Item", [{ type: "equipo", name: t("Poción de Bebida curativa", "Healing Draught potion"), img: item.img, system: { usar: "1d8", consumible: true, cantidad: nivel, magico: true, pagina: item.system.pagina } }]);
  if (d.garras || d.piedras || d.pociones) lineas.push(t("Queda apuntado en su equipo.", "Added to their gear."));
  if (d.tiraCar) botones.push({ accion: "vinculo", para: "dueno", una: false, uuid: actor.uuid, icono: "fa-solid fa-link", texto: t("Carisma para vincularlo", "Charisma to bind it") });
  return { lineas, botones, rolls, flags };
}
/** Un truco o ritual ya tirado. El ritual fallido también surte efecto, con un giro (45). */
TRAS.magia = async (actor, res, d) => {
  const item = await fromUuid(d.item); if (!item) return {};
  const ritual = item.system.tipo === "ritual";
  if (!res.exito && !ritual) {
    const lineas = [t("Si no repite la tirada, elige: se queda sin energía mágica o la magia se le va de las manos.", "Unless rerolled, choose: run out of magic, or lose control of it.")];
    return { lineas, botones: [{ accion: "agotarse", para: "dueno", uuid: actor.uuid, icono: "fa-solid fa-battery-empty", texto: t("Sin energía mágica", "Out of magic") }, { accion: "descontrol", para: "dueno", uuid: actor.uuid, item: item.name, icono: "fa-solid fa-burst", texto: t("La magia sale mal", "The magic goes wrong") }] };
  }
  if (!res.exito) return { lineas: [t("Si no repite la tirada, el ritual ocurre con un giro que decide el director.", "Unless rerolled, the ritual works with a twist decided by the GM.")], botones: [{ accion: "giro", para: "dueno", uuid: actor.uuid, item: d.item, marcadas: d.marcadas, icono: "fa-solid fa-hurricane", texto: t("Completar con un giro", "Complete with a twist") }] };
  const e = await efecto(actor, item, d.marcadas);
  return { ...e, lineas: [cabecera(item).texto, ...e.lineas] };
};
ACCIONES.giro = async d => { const a = await suelta(d.uuid), i = await fromUuid(d.item), e = await efecto(a, i, d.marcadas); return nota(a, { ...cabecera(i), clase: "fallo", resultado: t("Con un giro", "With a twist"), lineas: [t("El director decide qué sale mal.", "The GM decides what goes wrong."), ...e.lineas], botones: e.botones }, e); };
/** Sin energía mágica hasta dormir: cesa su magia en curso, salvo la permanente (44). */
ACCIONES.agotarse = async d => {
  const a = await suelta(d.uuid); await a.toggleStatusEffect("agotado", { active: true }); await cortar(a);
  const fin = []; for (const x of game.actors.filter(y => y.isOwner)) for (const e of x.estados(s => s.origen === a.uuid && !/Permanente|Permanent/.test(s.duracion))) { fin.push(e.name); await e.delete(); }
  return nota(a, { titulo: t("Sin energía mágica", "Out of magic"), clase: "fallo", texto: t(`${a.name} no puede usar magia hasta descansar toda una noche.`, `${a.name} cannot use magic until after a full night's rest.`), lineas: fin.length ? [`${t("Termina", "Ends")}: ${fin.join(", ")}.`] : [], pag: 44 });
};
ACCIONES.descontrol = async d => { const a = await suelta(d.uuid); await cortar(a); return nota(a, { titulo: t("La magia sale mal", "The magic goes wrong"), clase: "fallo", texto: t(`${d.item} se vuelve contra ${a.name} y los suyos. El director decide cómo.`, `${d.item} turns on ${a.name} and friends. The GM decides how.`), pag: 44 }); };
ACCIONES.salvar = async d => { const a = d.uuid ? await suelta(d.uuid) : objetivos().find(x => x.isOwner) ?? enMano()[0]; if (!a) return avisa(t("Selecciona a quien salva.", "Select whoever saves.")); return salvar(a, d.k, { titulo: d.titulo, partes: d.partes, tras: d.tras }); };
/** Resultado de una salvación contra magia o poderes. */
TRAS.resistir = async (actor, res, d) => {
  const est = res.exito ? d.si : d.est, n = res.exito ? (d.mitad ? Math.floor(d.dano / 2) : 0) : d.dano, lineas = [], flags = {}, botones = [];
  // Un jugador puede repetir la salvación: en su ficha, el efecto se aplica con un botón.
  if (n) { const r = reparto(actor, actor.uuid, n, true); lineas.push(`<b class="plth-dano">${n}</b> ${t("de daño", "damage")}`); flags.golpes = r.flags.golpes; botones.push(...r.botones); }
  if (est) { if (actor.esPJ) botones.push({ accion: "poner", para: "dueno", uuid: actor.uuid, item: est, icono: "fa-solid fa-wand-sparkles", texto: t(`Sufrir ${est.name}`, `Suffer ${est.name}`) }); else flags.estados = [{ uuid: actor.uuid, item: est }]; }
  if (res.exito && !n && !est) lineas.push(t("Resiste.", "Resists."));
  return { lineas, botones, flags };
};
ACCIONES.poner = async d => { const l = (d.uuid ? [await suelta(d.uuid)] : objetivos().length ? objetivos() : enMano()).filter(a => a?.isOwner); if (!l.length) return avisa(t("Marca a quien afecta, y que sea tuyo.", "Target whoever is affected, under your control.")); for (const a of l) await a.ponEstado(d.item); return true; };
ACCIONES.rescatar = async d => { const a = await suelta(d.uuid); await a.toggleStatusEffect("dead", { active: false }); await a.estabilizar(1); return true; };
ACCIONES.vinculo = async d => { const a = await suelta(d.uuid); return tirarAtributo(a, "car", { titulo: t("Vincular un espíritu", "Bind a spirit"), extras: a.system.arcano ? [{ label: t("Pactos antiguos", "Ancient pacts"), v: 1, puesta: true }] : [], tras: ["vinculo", {}], pag: 89 }); };
TRAS.vinculo = (a, res) => ({ lineas: [res.exito ? t("Si el espíritu falla su salvación, sirve al mago. Descuenta un punto de un atributo y apúntalo como aliado.", "If the spirit fails its save, it serves the mage. Take a point off an ability score and note it as an ally.") : t("El espíritu no se somete.", "The spirit does not submit.")] });

/* ---------------- Aprender (45-46) ---------------- */

/** Aprende un truco, conjuro o ritual del compendio o de un libro. */
export async function aprender(actor, item) {
  const s = item.system, c = actor.system.tabla, clave = s.clave || C.slug(item.name);
  if (!c.magia.includes(s.tipo)) return avisa(t(`Su clase no aprende este tipo de magia: ${L(C.MAGIAS[s.tipo]).toLowerCase()}.`, `This class does not learn that kind of magic: ${L(C.MAGIAS[s.tipo]).toLowerCase()}.`));
  if (actor.items.some(i => i.type === "magia" && i.system.clave === clave && i.system.aprendida)) return avisa(t(`Ya conoce ${item.name}.`, `Already knows ${item.name}.`));
  if (s.tipo === "ritual" && s.nivel > actor.system.nivel) return avisa(t(`Hace falta nivel ${s.nivel}.`, `Requires level ${s.nivel}.`));
  if (actor.system.falladas[clave] >= actor.system.nivel) return avisa(t("Ya falló a este nivel: debe esperar al siguiente.", "Already failed at this level: wait for the next one."));
  const n = R.semanas(s), datos = item.toObject(); delete datos._id; Object.assign(datos.system, { aprendida: true, clave });
  return tirarAtributo(actor, "int", { titulo: t(`Aprender ${item.name}`, `Learn ${item.name}`), campos: `<p class="plth-pista">${s.tipo === "truco" ? t("Aprender un truco lleva mucho estudio, a discreción del director.", "Learning a cantrip takes long study, at the GM's discretion.") : t(`${n} ${n === 1 ? "semana" : "semanas"} de estudio.`, `${n} ${n === 1 ? "week" : "weeks"} of study.`)}</p>`, tras: ["aprender", { datos, clave }], pag: 45 });
}
TRAS.aprender = async (actor, res, d) => {
  if (!res.exito) { await actor.update({ [`system.falladas.${d.clave}`]: actor.system.nivel }); return { lineas: [t("No podrá volver a intentarlo hasta subir de nivel.", "No further attempt until gaining a level.")] }; }
  const ya = actor.items.find(i => i.type === "magia" && i.system.clave === d.clave); if (ya) await ya.delete();
  await actor.createEmbeddedDocuments("Item", [d.datos]); await actor.update({ [`system.falladas.${d.clave}`]: 0 });
  return { lineas: [t(`${d.datos.name} queda en su libro.`, `${d.datos.name} enters the spell book.`)] };
};
