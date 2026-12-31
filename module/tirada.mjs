/** Tiradas de atributo, salvaciones, ataques, daño, fortuna y botones de las tarjetas. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { modoActual, opcionesDeModo } from "./modos.mjs";
import { avisa, campo, casilla, enMano, lista, miPersonaje, nota, numero, objetivos, pintar, pregunta, tira } from "./tarjetas.mjs";
import { botonesMuerte } from "./documentos.mjs";
const { ID, t, L } = C, S = R.signo;

/** Botones de las tarjetas: reciben (datos, mensaje). Devuelven null si no se ha hecho nada. */
export const ACCIONES = {};
/** Lo que pasa tras una tirada: reciben (actor, resultado, datos) y devuelven {lineas, botones, flags}. */
export const TRAS = {};
const desglose = l => l.filter(([, v]) => v).map(([n, v]) => `${n} ${S(v)}`).join(", ");
const suelta = async uuid => { const d = await fromUuid(uuid); return d?.actor ?? d; };

/* ---------------- Circunstancias y ayudas ---------------- */

/** Ayudas ofrecidas a este personaje que nadie ha gastado todavía (28, 31). */
function ayudas(actor) {
  const l = game.messages.contents.slice(-60), gastadas = new Set(l.flatMap(m => m.flags?.[ID]?.gasta ?? []));
  return l.filter(m => m.flags?.[ID]?.ayuda?.para === actor.uuid && !gastadas.has(m.id)).map(m => ({ label: m.flags[ID].ayuda.texto, v: m.flags[ID].ayuda.v, puesta: true, ayuda: m.id }));
}
/** Casillas del diálogo: circunstancias de dotes y objetos, efectos de un solo uso y nombre verdadero. */
function extrasDe(actor, tipos, { nombre = false } = {}) {
  const l = actor.system.mods.circ.filter(c => tipos.includes(c.en)).map(c => ({ ...c, puesta: false }));
  for (const e of actor.estados(s => s.una)) { const v = tipos.map(k => e.system.mods[k]).find(Boolean); if (v) l.push({ label: e.name, v, puesta: true, estado: e.id }); }
  if (nombre) l.push({ label: t("Pronuncia su nombre verdadero", "Speaks its true name"), v: 5, puesta: false });
  return l;
}

/**
 * Pregunta los detalles de una tirada. o: {titulo, partes, extras, habilidades, habilidad, dificultad, rapido, campos(html), modo}
 * Devuelve {partes, usadas, r, modo} o null.
 */
async function detalles(actor, { titulo, partes, extras = [], habilidades = null, habilidad = "", dificultad = null, rapido, campos = "", base = null, etiqueta = "" }) {
  let r = { habilidad, dif: String(dificultad ?? 0), mod: 0, modo: modoActual(), extra: extras.map((e, i) => (e.puesta ? i : -1)).filter(i => i >= 0) };
  if (!rapido) {
    const v = await pregunta({ titulo: `${titulo}, ${actor.name}`, ok: t("Tirar", "Roll"), icono: "fa-solid fa-dice-d20", contenido: await pintar("dialogo-tirada", {
      base: base === null ? S(R.suma(partes)) : base, etiqueta, desglose: desglose(partes), extras: extras.map((e, i) => ({ ...e, i, v: S(e.v) })), habilidades, habilidad, dificultades: dificultad === null ? null : C.opciones(C.DIFICULTADES), dificultad: String(dificultad ?? 0), campos, modos: opcionesDeModo(), modo: r.modo }) });
    if (!v) return null;
    r = { ...v, mod: Math.trunc(Number(v.mod)) || 0, extra: [].concat(v.extra ?? []).map(Number) };
  }
  const usadas = r.extra.map(i => extras[i]).filter(Boolean);
  return { r, usadas, modo: r.modo, partes: [...partes, ...usadas.map(e => [e.label, e.v]), [t("Dificultad", "Difficulty"), Number(r.dif) || 0], [t("Otros", "Other"), r.mod]].filter(([, v]) => v) };
}
/** Borra los efectos que solo valían para esta tirada y apunta las ayudas gastadas. */
async function gasta(actor, usadas) { for (const e of usadas) if (e.estado) await actor.items.get(e.estado)?.delete(); return usadas.map(e => e.ayuda).filter(Boolean); }

/* ---------------- La tirada común ---------------- */

/**
 * Tira 1d20 y publica el resultado. p es un objeto que cabe en la tarjeta, para poder repetirla con fortuna:
 * {clase: "atributo"|"salvacion"|"ataque", titulo, partes, base, meta, metaTexto, tras: [nombre, datos], lineas, modo, contra}
 */
async function resolver(actor, p, { dado = null, mas = 0, gastadas = [], motivo = "" } = {}) {
  const roll = dado === null ? await tira("1d20") : null; dado ??= roll.total;
  const partes = mas ? [...p.partes, [t("Fortuna", "Fortune"), mas]] : p.partes, bono = R.suma(partes), alto = p.clase !== "atributo" || C.ajuste("tirarAlto");
  const objetivo = p.clase === "atributo" ? Math.max(0, p.base + bono) : p.meta;
  const res = { dado, ...(p.clase === "atributo" ? R.prueba(dado, objetivo, alto) : p.meta === null ? { exito: null, margen: 0 } : R.contra(dado, bono, p.meta)) };
  res.total = alto ? dado + (p.clase === "atributo" ? objetivo : bono) : dado;
  let resultado, clase;
  if (p.contra) {
    const gana = res.exito && (!p.contra.exito || res.margen > p.contra.margen), pierde = p.contra.exito && (!res.exito || p.contra.margen > res.margen);
    [clase, resultado] = gana ? ["exito", t(`Gana ${actor.name} por ${res.margen - (p.contra.exito ? p.contra.margen : 0)}`, `${actor.name} wins by ${res.margen - (p.contra.exito ? p.contra.margen : 0)}`)] : pierde ? ["fallo", t(`Gana ${p.contra.nombre}`, `${p.contra.nombre} wins`)] : ["", t("Nadie lo consigue", "No one prevails")];
  } else if (res.exito === null) [clase, resultado] = ["", t(`Total ${res.total}`, `Total ${res.total}`)];
  else [clase, resultado] = res.exito ? ["exito", p.clase === "ataque" ? t("Impacta", "Hit") : res.margen ? t(`Éxito por ${res.margen}`, `Success by ${res.margen}`) : t("Éxito por los pelos", "Success, barely")] : ["fallo", p.clase === "ataque" ? t("Falla", "Miss") : t(`Fallo por ${-res.margen}`, `Failure by ${-res.margen}`)];
  const tras = p.tras ? await TRAS[p.tras[0]](actor, res, p.tras[1]) ?? {} : {}, botones = [...(tras.botones ?? [])];
  // Segunda oportunidad (31) o bonificador de +5 (49).
  const f = C.ajuste("fortuna");
  if (actor.esPJ && res.exito === false && actor.system.fortuna.value > 0) {
    if (f !== "mas5") botones.push({ accion: "repetir", para: "dueno", uuid: actor.uuid, p, icono: "fa-solid fa-clover", texto: t("Repetir (1 de fortuna)", "Reroll (1 fortune)") });
    if (f !== "repetir" && !mas && dado !== (alto ? 1 : 20) && res.margen >= -5) botones.push({ accion: "mas5", para: "dueno", uuid: actor.uuid, p, dado, icono: "fa-solid fa-clover", texto: t("Sumar +5 (1 de fortuna)", "Add +5 (1 fortune)") });
  }
  if (actor.esPJ && res.exito === false && actor.estados(s => s.nota && s.sube.repite).length) { const e = actor.estados(s => s.sube.repite)[0]; botones.push({ accion: "prever", para: "dueno", uuid: actor.uuid, p, item: e.id, icono: "fa-solid fa-eye", texto: `${e.name} (${e.system.sube.repite})` }); }
  if (p.clase === "atributo" && p.enfrentada && !p.contra) botones.push({ accion: "responder", una: false, at: p.at, exito: res.exito, margen: res.margen, nombre: actor.name, icono: "fa-solid fa-people-arrows", texto: t("Responder", "Oppose") });
  await nota(actor, { titulo: p.titulo, dado, natural: dado === 20 || dado === 1, meta: p.clase === "atributo" && !alto ? t(`${objetivo} o menos`, `${objetivo} or less`) : p.metaTexto ?? "", desglose: p.clase === "atributo" ? [`${t("Valor", "Score")} ${alto ? S(p.base) : p.base}`, desglose(partes)].filter(Boolean).join(", ") : desglose(partes), clase, resultado, lineas: [motivo, ...(p.lineas ?? []), ...(tras.lineas ?? [])], botones, pag: p.pag }, { flags: { gasta: gastadas, prueba: { clase: p.clase, at: p.at, exito: res.exito, margen: res.margen }, ...(tras.flags ?? {}) }, rolls: [roll, ...(tras.rolls ?? [])].filter(Boolean), modo: p.modo });
  return res;
}
const otraVez = extra => async (d, m) => {
  const a = await suelta(d.uuid); if (!await a.gastarFortuna()) return avisa(t(`A ${a.name} no le quedan puntos de fortuna.`, `${a.name} has no fortune points left.`));
  return resolver(a, d.p, extra(d, a)) ?? m;
};
ACCIONES.repetir = otraVez((d, a) => ({ motivo: t(`Segunda oportunidad: le quedan ${a.system.fortuna.value} de fortuna.`, `Second chance: ${a.system.fortuna.value} fortune left.`) }));
ACCIONES.mas5 = otraVez(d => ({ dado: d.dado, mas: 5 }));
ACCIONES.prever = async d => {
  const a = await suelta(d.uuid), e = a.items.get(d.item); if (!e) return avisa(t("Ese efecto ya ha terminado.", "That effect has ended."));
  const n = e.system.sube.repite - 1; if (n > 0) await e.update({ "system.sube.repite": n }); else await e.delete();
  return resolver(a, d.p, { motivo: t(`${e.name}: repite la tirada.`, `${e.name}: rerolls.`) });
};

/* ---------------- Tiradas de atributo (27-30) ---------------- */

const habilidadesDe = a => a.items.filter(i => i.type === "habilidad").sort((x, y) => x.name.localeCompare(y.name));
/** o: {habilidad: clave o nombre, dificultad, titulo, extras, tras, rapido, enfrentada, contra, partes, tipos} */
export async function tirarAtributo(actor, at, o = {}) {
  if (!actor?.isOwner) return avisa(t("No controlas a este personaje.", "You do not control this character."));
  const pj = actor.esPJ, s = actor.system, alto = C.ajuste("tirarAlto"), habs = habilidadesDe(actor), h0 = habs.find(i => i.system.clave === o.habilidad || i.name === o.habilidad || [].concat(o.sugiere ?? []).includes(i.system.clave));
  const m = s.mods, fijos = pj ? [...m.total.atributos, [t("Ajuste", "Adjustment"), s.ajustes.atributos], ...m.total[at], [t("Ajuste", "Adjustment"), s.ajustes[at]]] : m.total.atributos;
  const valor = pj ? (alto ? s.at[at].mod : s.at[at].valor) : at === "int" && s.magia.nivel ? s.magia.int : at === "sab" && s.magia.nivel ? s.magia.sab : 10;
  const partes = [...fijos, ...(o.partes ?? [])].filter(([, v]) => v), extras = [...extrasDe(actor, ["atributos", at, ...(o.tipos ?? [])]), ...(o.extras ?? []), ...ayudas(actor)];
  const titulo = o.titulo ?? L(C.ATRIBUTOS[at]);
  const v = await detalles(actor, { titulo, partes, extras, rapido: o.rapido, base: pj ? (alto ? S(valor) : valor) : null, etiqueta: L(C.ATRIBUTOS[at]), dificultad: o.dificultad ?? 0, habilidad: h0?.id ?? "", habilidades: pj && habs.length ? { "": t("Sin habilidad", "No skill"), ...Object.fromEntries(habs.map(i => [i.id, `${i.name} ${S(2 * i.system.rango)}`])) } : null,
    campos: `${pj ? "" : campo(t("Valor del atributo", "Ability score"), numero("valor", valor))}${o.campos ?? ""}${o.contra || o.tras || o.simple ? "" : casilla("enfrentada", t("Tirada enfrentada", "Opposed check"), !!o.enfrentada)}` });
  if (!v) return null;
  const h = actor.items.get(v.r.habilidad), gastadas = await gasta(actor, v.usadas);
  if (o.antes && await o.antes(v) === false) return null;
  return resolver(actor, { clase: "atributo", at, titulo: h ? `${titulo}: ${h.name}` : titulo, base: Number(v.r.valor ?? valor) || valor, partes: h ? [[h.name, 2 * h.system.rango], ...v.partes] : v.partes, enfrentada: !!v.r.enfrentada, contra: o.contra, tras: o.tras, modo: v.modo, pag: o.pag ?? 27 }, { gastadas });
}
ACCIONES.responder = async d => {
  const a = enMano()[0]; if (!a) return avisa(t("Selecciona la ficha de quien responde.", "Select the token of whoever opposes."));
  const v = await pregunta({ titulo: t("Responder", "Oppose"), contenido: campo(t("Atributo", "Ability"), lista("at", C.opciones(C.ATRIBUTOS), d.at)) });
  return v ? tirarAtributo(a, v.at, { contra: { exito: d.exito, margen: d.margen, nombre: d.nombre } }) : null;
};
/** ¡Ayuda! (28): con una habilidad, su bonificador; sin ella, un punto de fortuna da +2 (31). */
export async function ayudar(actor, para) {
  if (!actor) return avisa(t("Selecciona la ficha de tu personaje.", "Select your character's token."));
  const companeros = game.actors.filter(a => a.type === "personaje" && a.id !== actor.id && (a.hasPlayerOwner || a.isOwner)); para ??= (objetivos().find(x => companeros.includes(x)) ?? companeros[0])?.uuid;
  if (!para) return avisa(t("No hay compañeros a los que ayudar.", "There is no companion to help."));
  const habs = habilidadesDe(actor), f = actor.system.fortuna.value, gran = actor.dote("gran-asistente"), op = { ...Object.fromEntries(habs.map(i => [i.id, `${i.name} ${S(2 * i.system.rango)}`])), ...(f ? { fortuna: t(`Un punto de fortuna ${S(gran ? 4 : 2)} (quedan ${f})`, `A fortune point ${S(gran ? 4 : 2)} (${f} left)`) } : {}) };
  if (!Object.keys(op).length) return avisa(t("Sin habilidad aplicable ni fortuna, no puede ayudar.", "With no fitting skill and no fortune, no help is possible."));
  const v = await pregunta({ titulo: t(`Ayuda de ${actor.name}`, `${actor.name} helps`), ok: t("Ayudar", "Help"), icono: "fa-solid fa-hands-helping", contenido: `${campo(t("A quién", "Whom"), lista("para", Object.fromEntries(companeros.map(a => [a.uuid, a.name])), para))}${campo(t("Cómo", "How"), lista("como", op))}${casilla("nombre", t("Pronuncia su nombre verdadero: +1", "Speaks their true name: +1"))}` });
  if (!v) return null;
  if (v.como === "fortuna" && !await actor.gastarFortuna()) return null;
  const h = actor.items.get(v.como), n = (h ? 2 * h.system.rango : gran ? 4 : 2) + (v.nombre ? 1 : 0), quien = await suelta(v.para);
  return nota(actor, { titulo: t("¡Ayuda!", "Help!"), texto: t(`${actor.name} da ${S(n)} a la próxima tirada de atributo de ${quien.name}${h ? `, con ${h.name}` : ", con un punto de fortuna"}.`, `${actor.name} grants ${S(n)} to ${quien.name}'s next ability check${h ? `, with ${h.name}` : ", with a fortune point"}.`), pag: h ? 28 : 31 }, { flags: { ayuda: { para: v.para, v: n, texto: t(`Ayuda de ${actor.name}`, `Help from ${actor.name}`) } } });
}
ACCIONES.ayudar = d => ayudar(miPersonaje(), d.uuid);
ACCIONES.pedida = async d => {
  const a = d.uuid ? await suelta(d.uuid) : miPersonaje(); if (!a) return avisa(t("Selecciona la ficha de tu personaje.", "Select your character's token."));
  return d.salvacion ? salvar(a, d.salvacion, { partes: d.mod ? [[t("Dificultad", "Difficulty"), d.mod]] : [] }) : tirarAtributo(a, d.at, { habilidad: d.habilidad, dificultad: d.mod });
};

/* ---------------- Salvaciones (31) ---------------- */

/** o: {partes, tras, rapido, titulo, mental} */
export async function salvar(actor, k, o = {}) {
  if (!actor?.isOwner) return avisa(t(`No controlas a ${actor?.name}.`, `You do not control ${actor?.name}.`));
  const s = actor.system, simples = C.ajuste("salvacionesSimples"); if (simples && k in C.SALVACIONES) k = C.A_SIMPLE[k];
  const meta = s.salvaciones[k], n = L((simples ? C.SIMPLES : C.SALVACIONES)[k]), titulo = o.titulo ?? t(`Salvación: ${n}`, `Save: ${n}`);
  const partes = [...s.partesSalvacion, ...(o.partes ?? [])].filter(([, v]) => v), extras = extrasDe(actor, ["salvaciones"], { nombre: true });
  if (actor.esPJ && s.at.sab.mod) extras.push({ label: t("Contra control mental (SAB)", "Against mind control (WIS)"), v: s.at.sab.mod, puesta: !!o.mental });
  const v = await detalles(actor, { titulo, partes, extras, rapido: o.rapido, etiqueta: t(`${meta} o más`, `${meta} or more`) });
  if (!v) return null;
  const gastadas = await gasta(actor, v.usadas);
  return resolver(actor, { clase: "salvacion", titulo, partes: v.partes, meta, metaTexto: t(`${meta} o más`, `${meta} or more`), tras: o.tras, modo: v.modo, pag: 31 }, { gastadas });
}

/* ---------------- Ataques y daño (33) ---------------- */

export const caDe = (a, { distancia = false } = {}) => (a.esPJ ? a.system.ca.total : (distancia && a.system.caDist !== null ? a.system.caDist + a.system.mods.n("ca") : a.system.caTotal));
/** El arma, el ataque de una criatura o los puños, en una forma común. */
export function describir(actor, x) {
  const s = actor.system;
  if (!actor.esPJ && x && !x.system) return { n: x.n, dano: x.dano, distancia: x.distancia, veces: x.veces, partes: [[t("Ataque", "Attack"), s.ataque], ...s.mods.total.ataque], partesDano: s.mods.total.dano };
  const w = x?.system ?? { dano: actor.dote?.("combate-desarmado") ? "1d4" : "1", distancia: false, clave: "", ataque: 0, danoExtra: 0, multiplica: 1, alcance: 0 };
  if (!actor.esPJ) return { ...w, n: x?.name ?? t("Sin armas", "Unarmed"), partes: [[t("Ataque", "Attack"), s.ataque + w.ataque], ...s.mods.total.ataque], partesDano: [[t("Arma", "Weapon"), w.danoExtra], ...s.mods.total.dano], item: x };
  const at = w.distancia || actor.dote("reflejos-de-combate") ? "des" : "fue", esp = w.clave ? actor.items.filter(i => i.type === "treta" && i.system.clave === "arma" && i.system.arma === w.clave).length : 0;
  const cuch = actor.dosDagas && w.clave === "daga" && !w.distancia;
  return { ...w, item: x, n: x?.name ?? t("Sin armas", "Unarmed"), dano: cuch ? w.dano.replace(/^1d4/, "2d4") : w.dano, alcance: w.distancia && actor.dote("tiro-poderoso") && w.municion ? w.alcance + 100 : w.alcance,
    partes: [[t("Base", "Base"), s.ataque.base], [L(C.ABREV[at]), s.at[at].mod], [t("Arma especializada", "Specialisation"), esp], [x?.name, w.ataque], [t("Pelea a cuchillo", "Knife fighting"), cuch ? 1 : 0], ...s.ataque.partes].filter(([, v]) => v),
    partesDano: [[L(C.ABREV.fue), w.distancia ? 0 : s.at.fue.mod], [t("Arma especializada", "Specialisation"), 2 * esp], [x?.name, w.danoExtra], ...s.mods.total.dano, [t("Ajuste", "Adjustment"), s.ajustes.dano]].filter(([, v]) => v) };
}
/** Fórmula de daño lista para tirar. */
export function formulaDano(w) { const n = R.suma(w.partesDano), f = `${w.dano}${n ? ` ${n < 0 ? "-" : "+"} ${Math.abs(n)}` : ""}`; return w.multiplica > 1 ? `(${f}) * ${w.multiplica}` : f; }
/** Distancia en yardas, que es como mide el manual, sea cual sea la unidad de la escena. */
const medir = (a, b) => {
  const [x, y] = [a, b].map(z => z?.getActiveTokens?.()[0]); if (!x?.center || !y?.center || !canvas.grid?.measurePath) return null;
  const u = canvas.scene?.grid?.units ?? "", k = /^(ft|pies|feet)/i.test(u) ? 1 / 3 : /^m/i.test(u) ? 1.094 : 1;
  return Math.round(canvas.grid.measurePath([x.center, y.center]).distance * k);
};

export async function atacar(actor, arma, o = {}) {
  if (!actor?.isOwner) return avisa(t("No controlas a este personaje.", "You do not control this character."));
  if (actor.esPJ && !actor.system.ataque.puede) return avisa(t("Con esta postura no puede atacar.", "No attacks are possible in this stance."));
  const w = describir(actor, arma), diana = objetivos()[0] ?? null, lejos = medir(actor, diana), lineas = [];
  if (w.municion && w.distancia) { const f = actor.items.find(i => i.type === "equipo" && i.system.municion && i.system.cantidad > 0); if (!f) return avisa(t("No quedan flechas.", "No arrows left.")); await f.update({ "system.cantidad": f.system.cantidad - 1 }); lineas.push(t(`${f.name}: quedan ${f.system.cantidad}.`, `${f.name}: ${f.system.cantidad} left.`)); }
  if (w.distancia && w.alcance && lejos > w.alcance) lineas.push(t(`Fuera de alcance: ${lejos} de ${w.alcance} yardas.`, `Out of range: ${lejos} of ${w.alcance} yards.`));
  if (w.nota) lineas.push(w.nota);
  const extras = extrasDe(actor, ["ataque"], { nombre: true });
  if (o.dos) extras.push({ label: t("Dos ataques", "Two attacks"), v: -5, puesta: true });
  const meta = diana ? caDe(diana, w) : null, titulo = w.n;
  const v = await detalles(actor, { titulo, partes: w.partes, extras, rapido: o.rapido, etiqueta: diana ? t(`contra ${diana.name}, CA ${meta}`, `against ${diana.name}, AC ${meta}`) : t("sin objetivo marcado", "no target marked"), campos: diana ? "" : campo(t("CA del objetivo", "Target's AC"), numero("ca", "", `placeholder="${t("sin fijar", "unset")}"`)) });
  if (!v) return null;
  const ca = meta ?? (v.r.ca ? Number(v.r.ca) : null), gastadas = await gasta(actor, v.usadas);
  for (const e of actor.estados(x => ["invisibilidad", "santuario-de-paz"].includes(x.clave))) { lineas.push(t(`${e.name} termina al atacar.`, `${e.name} ends on attacking.`)); await e.delete(); }
  return resolver(actor, { clase: "ataque", titulo, partes: v.partes, meta: ca, metaTexto: ca === null ? "" : `${t("CA", "AC")} ${ca}`, lineas, modo: v.modo, pag: 33, tras: ["dano", { formula: formulaDano(w), w: w.n, garras: w.clave === "garras", diana: diana?.uuid ?? null, nombre: diana?.name ?? "" }] }, { gastadas });
}
/** Dos armas (48): un ataque con cada una y -5 a ambos. */
export async function atacarDos(actor) {
  const l = actor.items.filter(i => i.type === "arma" && i.system.puesta && !i.system.distancia); if (l.length === 1 && l[0].system.cantidad > 1) l.push(l[0]);
  if (l.length < 2) return avisa(t("Empuña dos armas cuerpo a cuerpo.", "Wield two melee weapons."));
  for (const i of l.slice(0, 2)) await atacar(actor, i, { dos: true, rapido: true });
}
TRAS.dano = async (actor, res, d) => {
  if (res.exito === false) return {};
  if (!d.formula || d.formula === "0") return {};
  const roll = await tira(d.formula, actor.getRollData()), n = Math.max(0, roll.total);
  const garras = d.garras && n > 0 && actor.system.pg.value < actor.system.pg.max; if (garras) await actor.cambiarPG(1);
  return { rolls: [roll], lineas: [`<b class="plth-dano">${n}</b> ${t("de daño", "damage")} <small>${d.formula}</small>`, garras && t("La herida le devuelve 1 PG.", "The wound restores 1 HP.")], ...reparto(actor, d.diana, n, res.exito !== null, { mas: true }) };
};
/** Prepara el daño: a una criatura lo aplica el director al llegar el mensaje; a un personaje, su jugador con el botón. */
function reparto(actor, uuid, n, seguro, { mas = false } = {}) {
  const f = C.ajuste("fortuna"), d = uuid ? fromUuidSync(uuid) : null, auto = seguro && d && !(d.actor ?? d).esPJ && C.ajuste("danoAutomatico");
  return { flags: auto ? { golpes: [{ uuid, n }] } : {}, botones: [!auto && { accion: "herir", para: uuid && seguro ? "dueno" : "", una: !!uuid, uuid, n, icono: "fa-solid fa-droplet", texto: t(`Aplicar ${n}`, `Apply ${n}`) }, mas && f !== "repetir" && actor.esPJ && actor.system.fortuna.value > 0 && { accion: "danoMas5", para: "dueno", uuid: actor.uuid, a: uuid, icono: "fa-solid fa-clover", texto: t("+5 al daño (1 de fortuna)", "+5 damage (1 fortune)") }] };
}
ACCIONES.danoMas5 = async d => {
  const a = await suelta(d.uuid); if (!await a.gastarFortuna()) return null;
  return nota(a, { titulo: t("Fortuna", "Fortune"), lineas: [`<b class="plth-dano">5</b> ${t("de daño más", "more damage")}`], pag: 49, ...reparto(a, d.a, 5, true) }, { flags: reparto(a, d.a, 5, true).flags });
};
ACCIONES.herir = async d => {
  const l = d.uuid ? [await suelta(d.uuid)] : objetivos().length ? objetivos() : enMano(), mios = l.filter(a => a?.isOwner);
  if (!mios.length) return avisa(t("Marca o selecciona a quien recibe el daño, y que sea tuyo.", "Target or select someone you control to take the damage."));
  for (const a of mios) await encajar(a, d.n);
  return true;
};
/** Aplica el daño: lo que anula un golpe, los PG y la magia que se gasta al recibirlo. Quien recibe un golpe pierde la concentración (45). */
const colas = new Map();
export function encajar(actor, n) { // de uno en uno: dos golpes a la vez leerían los mismos PG
  const turno = (colas.get(actor.uuid) ?? Promise.resolve()).catch(() => {}).then(() => golpe(actor, n)); colas.set(actor.uuid, turno); return turno;
}
async function golpe(actor, n) {
  const lineas = [], anula = actor.estados(s => s.golpe)[0]; let queda = n;
  if (n > 0 && anula) { lineas.push(t(`${anula.name} anula el golpe.`, `${anula.name} negates the blow.`)); await anula.delete(); queda = 0; }
  for (const e of actor.estados(s => s.aguante > 0)) { if (!queda) break; if (queda >= e.system.aguante) { await e.delete(); lineas.push(t(`${e.name} se disipa.`, `${e.name} fades.`)); } else { await e.update({ "system.aguante": e.system.aguante - queda }); lineas.push(t(`${e.name} aguantará ${e.system.aguante} de daño más.`, `${e.name} will last ${e.system.aguante} more damage.`)); } }
  const antes = actor.system.pg.value, estable = actor.statuses.has("estable"), r = await actor.cambiarPG(-queda);
  if (queda > 0) await cortar(actor, lineas);
  const fin = r.muerto && antes > r.ahora ? (actor.esPJ ? t("Ha muerto.", "Dead.") : t("Cae vencida.", "Defeated.")) : r.cae ? t("Queda fuera de combate y pierde 1 PG por ronda.", "Out of the fight, losing 1 HP per round.") : "";
  const escudo = queda > 0 && actor.esPJ && actor.dote("lucha-con-escudo") && actor.system.ca.escudo;
  await nota(actor, { titulo: t("Daño", "Damage"), clase: queda ? "fallo" : "", texto: `${t(`${actor.name} pierde ${Math.max(0, antes - r.ahora)} PG.`, `${actor.name} loses ${Math.max(0, antes - r.ahora)} HP.`)} ${fin}`, lineas, botones: [escudo && { accion: "romperEscudo", para: "dueno", uuid: actor.uuid, item: escudo.id, pg: antes, estable, icono: "fa-solid fa-shield-halved", texto: t("Romper el escudo e ignorarlo", "Break the shield, ignore it") }, { accion: "deshacer", para: "dueno", uuid: actor.uuid, pg: antes, estable, icono: "fa-solid fa-rotate-left", texto: t("Deshacer", "Undo") }, ...(r.cae && actor.esPJ ? botonesMuerte(actor) : [])] });
  return r;
}
/** Termina la magia que un lanzador mantenía con su concentración, la lleve quien la lleve. */
export async function cortar(lanzador, lineas = []) {
  const todos = new Set([...game.actors, ...(canvas.tokens?.placeables ?? []).map(x => x.actor)].filter(a => a?.isOwner));
  let hubo = false; for (const a of todos) for (const e of a.estados(s => s.conc && s.origen === lanzador.uuid)) { hubo = true; await e.delete(); }
  if (hubo) lineas.push(t(`${lanzador.name} pierde la concentración.`, `${lanzador.name} loses concentration.`));
}
ACCIONES.deshacer = async d => { const a = await suelta(d.uuid); await a.update({ "system.pg.value": d.pg }); await a.toggleStatusEffect("dead", { active: false }); if (d.estable) await a.estabilizar(d.pg); else await a.cambiarPG(0); return true; };
ACCIONES.romperEscudo = async d => { const a = await suelta(d.uuid), i = a.items.get(d.item); if (!i) return null; await i.delete(); await ACCIONES.deshacer(d); return nota(a, { titulo: t("Escudo roto", "Broken shield"), texto: t(`${i.name} se parte y ${a.name} no recibe daño.`, `${i.name} splits and ${a.name} takes no damage.`), pag: 20 }); };
ACCIONES.enganar = async d => {
  const a = await suelta(d.uuid); if (!a.statuses.has("moribundo") || !await a.gastarFortuna()) return null;
  await a.estabilizar(0); return nota(a, { titulo: t("Engaña a la muerte", "Cheats death"), clase: "exito", texto: t(`${a.name} se estabiliza a 0 PG. Sin cuidados, volverá a desangrarse en 24 horas.`, `${a.name} stabilises at 0 HP. Without care, the bleeding resumes in 24 hours.`), pag: 31 });
};
ACCIONES.equilibrio = async d => { const a = await suelta(d.uuid); return await a.gastarFortuna() ? nota(a, { titulo: t("La maldición del Equilibrio", "The curse of Balance"), clase: "exito", texto: t(`${a.name} la elude en este combate.`, `${a.name} eludes it for this fight.`), pag: 24 }) : null; };
ACCIONES.atender = async d => { const quien = enMano()[0], a = await suelta(d.uuid); if (!quien) return avisa(t("Selecciona la ficha de quien atiende.", "Select the token of whoever tends.")); return tirarAtributo(quien, "sab", { titulo: t(`Atender a ${a.name}`, `Tend ${a.name}`), sugiere: ["sanacion", "herboristeria"], tras: ["atender", { uuid: d.uuid }], pag: 33 }); };
TRAS.atender = (actor, res, d) => (res.exito ? { flags: { estabiliza: d.uuid }, lineas: [t("Deja de perder puntos de golpe.", "Stops losing hit points.")] } : { lineas: [t("Sigue desangrándose.", "Still bleeding out.")] });

/** Cura y, si estaba caído, lo levanta. */
export async function curar(actor, formula, titulo, { datos, extra = 0, pag } = {}) {
  if (!actor.isOwner) return avisa(t(`No controlas a ${actor.name}: que pulse su jugador.`, `You do not control ${actor.name}: let their player press it.`));
  if (actor.items.some(i => i.type === "estado" && i.system.sube.garras)) return avisa(t(`${actor.name} solo se cura hiriendo con las garras.`, `${actor.name} heals only by wounding with the claws.`));
  const r = await tira(formula, datos ?? actor.getRollData()), v = await actor.cambiarPG(Math.max(0, r.total + extra));
  return nota(actor, { titulo, clase: "exito", texto: t(`${actor.name} recupera ${v.ahora - v.antes} PG (${v.ahora} de ${actor.system.pg.max}).`, `${actor.name} regains ${v.ahora - v.antes} HP (${v.ahora} of ${actor.system.pg.max}).`), lineas: [`${r.formula}${extra ? ` + ${extra}` : ""} = ${r.total + extra}`], pag }, { rolls: [r] });
}
ACCIONES.curar = async d => {
  const l = d.uuid ? [await suelta(d.uuid)] : objetivos().length ? objetivos() : enMano(); if (!l.length) return avisa(t("Marca o selecciona a quien quieres curar.", "Target or select whom to heal."));
  let r = null; for (const a of l) r = await curar(a, d.formula, d.titulo, { datos: { nivel: d.nivel ?? 1, receptor: a.esPJ ? a.system.nivel : a.system.dados }, pag: d.pag }) ?? r;
  return r;
};

/* ---------------- Mensajes: botones, efectos del director y uso único ---------------- */

const marcar = (m, clave) => (m.isOwner ? m.setFlag(ID, `usados.${clave}`, true) : game.socket.emit(`system.${ID}`, { usado: [m.id, clave] }));
export function alRecibir(d) { if (game.user === game.users.activeGM && Array.isArray(d?.usado) && /^b\d+$/.test(d.usado[1])) { const m = game.messages.get(d.usado[0]); if (m?.flags?.[ID]) m.setFlag(ID, `usados.${d.usado[1]}`, true); } }
export function prepararMensaje(m, html) {
  const caja = html.querySelector(".plth-chat"); if (!caja) return;
  const usados = m.getFlag(ID, "usados") ?? {}, datos = m.getFlag(ID, "botones") ?? [];
  caja.querySelectorAll("[data-plth]").forEach((b, i) => {
    const d = JSON.parse(datos[i] ?? "{}"), clave = `b${i}`, doc = d.uuid ? fromUuidSync(d.uuid) : null, a = doc?.actor ?? doc;
    if ((b.dataset.para === "dj" && !game.user.isGM) || (b.dataset.para === "dueno" && d.uuid && !a?.isOwner)) return void b.remove();
    if (usados[clave] || datos[i] === undefined) { b.disabled = true; return; }
    b.addEventListener("click", async ev => {
      ev.preventDefault(); if (d.uuid && !await suelta(d.uuid)) return avisa(t("Ese personaje o criatura ya no existe.", "That character or creature no longer exists."));
      if (b.disabled) return; b.disabled = true;
      let r = null; try { r = await ACCIONES[b.dataset.plth](d, m); } finally { if (r === null || r === undefined || b.dataset.una !== "true") b.disabled = false; }
      if (r !== null && r !== undefined && b.dataset.una === "true") await marcar(m, clave);
    });
  });
}
/** El director aplica en su cliente lo que un jugador no puede cambiar: daño y efectos sobre criaturas, y auxilio a moribundos. */
export async function alCrearMensaje(m) {
  const f = m.flags?.[ID]; if (!f || game.user !== game.users.activeGM) return;
  for (const g of (f.golpes ?? []).slice(0, 40)) { const a = await suelta(g.uuid); if (a && !a.esPJ && Number.isInteger(g.n) && g.n >= 0) await encajar(a, g.n); }
  for (const e of (f.estados ?? []).slice(0, 40)) { const a = await suelta(e.uuid); if (a && e.item?.type === "estado") await a.ponEstado(e.item); }
  if (f.estabiliza) { const a = await suelta(f.estabiliza); if (a?.esPJ && a.system.pg.value <= 0 && !a.statuses.has("dead")) await a.estabilizar(Math.max(a.system.pg.value, -9)); }
  for (const x of (f.salvan ?? []).slice(0, 40)) { const a = await suelta(x.uuid); if (a && !a.esPJ && C.ajuste("danoAutomatico")) await salvar(a, x.k, { rapido: true, titulo: x.titulo, partes: x.partes, tras: x.tras }); }
}
export { reparto, suelta, extrasDe, resolver };
/** Postura de mando (48): si pasa, los suyos ganan +2 a golpear esa ronda. */
TRAS.mando = (a, res) => (res.exito ? { lineas: [t("Compañeros y seguidores ganan +2 a golpear esta ronda.", "Companions and followers gain +2 to hit this round.")], botones: [{ accion: "poner", una: false, icono: "fa-solid fa-flag", texto: t("Aplicar a los marcados", "Apply to targets"), item: { type: "estado", name: t("Voz de mando", "Commanding voice"), img: C.icono("treta-golpe"), system: { mods: { ataque: 2 }, rondas: 1, pagina: 48 } } }] } : {});
