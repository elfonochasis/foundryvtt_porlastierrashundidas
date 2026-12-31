/** Mesa del director: compañía, tiradas pedidas, experiencia, encuentros, espíritus y batallas. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { NATURALEZAS, PLANTILLAS, PODERES_ESPIRITU, RAPIDOS } from "./espiritus.mjs";
import { TRAS, encajar, tirarAtributo } from "./tirada.mjs";
import { descansar, ganarPx, nuevaAventura } from "./descanso.mjs";
import { avisa, campo, casilla, enMano, esc, lista, nota, numero, objetivos, pregunta, tira } from "./tarjetas.mjs";
const { ID, RUTA, t, L } = C, S = R.signo, { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;

export const compania = () => { const l = game.actors.filter(a => a.type === "personaje" && a.hasPlayerOwner); return (l.length ? l : game.actors.filter(a => a.type === "personaje")).sort((a, b) => b.system.iniciativa - a.system.iniciativa); };
/** PX de las criaturas vencidas en el combate en curso. */
const pxCombate = () => (game.combat?.combatants.contents ?? []).filter(c => c.actor?.type === "criatura" && c.actor.statuses.has("dead")).reduce((n, c) => n + c.actor.system.px, 0);
const quienes = (vacio = false) => ({ ...(vacio ? { "": t("Cada uno el suyo", "Each their own") } : {}), ...Object.fromEntries(compania().map(a => [a.uuid, a.name])) });

export class Mesa extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "plth-mesa", classes: [ID, "plth-panel"], position: { width: 620, height: 760 }, window: { resizable: true, icon: "fa-solid fa-compass" },
    actions: {
      abrir(ev, el) { return fromUuidSync(el.dataset.uuid)?.sheet.render({ force: true }); }, pedir() { return pedir(); }, repartir() { return repartir(); }, reaccion() { return reaccion(); }, viaje() { return viaje(); }, dano() { return entorno(); }, espiritu() { return espiritu(); }, batalla() { return new Batalla().render({ force: true }); }, compendio(ev, el) { return C.compendio(el.dataset.pack)?.render({ force: true }); },
      async descanso() { const v = await pregunta({ titulo: t("Descansa la compañía", "The company rests"), ok: t("Descansar", "Rest"), icono: "fa-solid fa-bed", contenido: `${campo(t("Noches", "Nights"), numero("noches", 1, 'min="1"'))}${casilla("cuidado", t("Los atiende alguien con una habilidad apropiada", "Tended by someone with a fitting skill"))}${casilla("dia", t("Reposan también durante el día", "Rest through the day too"))}<fieldset><legend>${t("Hacen guardia", "On watch")}</legend>${compania().map(a => casilla("guardia", a.name, false, a.id)).join("")}</fieldset>` }); if (v) for (const a of compania()) await descansar(a, { noches: v.noches, cuidado: v.cuidado, dia: v.dia, guardia: [].concat(v.guardia ?? []).includes(a.id) }); },
      async aventura() { for (const a of compania()) await nuevaAventura(a); for (const a of compania().filter(x => x.system.lealtad === "caotico")) { const r = await tira("1d100"), hay = r.total <= 25; await nota(a, { titulo: t("La maldición del Caos", "The curse of Chaos"), clase: hay ? "fallo" : "", texto: hay ? t(`Un demonio se entromete en los asuntos de ${a.name}.`, `A demon meddles in ${a.name}'s affairs.`) : t("Esta vez, ningún demonio se entromete.", "No demon meddles this time."), lineas: [`${r.total} ${t("de 25", "vs 25")}`], pag: 24 }, { modo: "gm", rolls: [r] }); } }
    }
  };
  static PARTS = { cuerpo: { template: `${RUTA}/templates/mesa.hbs`, scrollable: [""] } };
  get title() { return t("Mesa del director", "GM's table"); }
  async _prepareContext() {
    return { gente: compania().map(a => { const s = a.system; return { uuid: a.uuid, n: a.name, img: a.img, pg: { value: String(s.pg.value).replace("-", "−"), max: s.pg.max }, pct: Math.max(0, Math.round(s.pg.value / s.pg.max * 100)), ca: s.ca.total, ini: S(s.iniciativa), fortuna: `${s.fortuna.value}/${s.fortuna.max}`, conjuros: s.conjuros.max ? `${s.conjuros.quedan}/${s.conjuros.max}` : "", sube: s.sube, mal: s.pg.value <= 0, estados: Object.entries(C.ESTADOS).filter(([k]) => a.statuses.has(k)).map(([, e]) => L(e.n)).join(", ") }; }), px: pxCombate() };
  }
}
let mesa; export const abrirMesa = () => (mesa ??= new Mesa()).render({ force: true });
export const refrescarMesa = foundry.utils.debounce(() => mesa?.rendered && mesa.render(), 150);

async function pedir() {
  const v = await pregunta({ titulo: t("Pedir una tirada", "Call for a roll"), ok: t("Pedir", "Call"), icono: "fa-solid fa-bullhorn", contenido: `${campo(t("Quién tira", "Who rolls"), lista("quien", quienes(true)))}
    ${campo(t("Qué", "What"), `<select name="que"><optgroup label="${t("Atributos", "Abilities")}">${Object.entries(C.ATRIBUTOS).map(([k, n]) => `<option value="${k}">${L(n)}</option>`).join("")}</optgroup><optgroup label="${t("Salvaciones", "Saves")}">${Object.entries(C.ajuste("salvacionesSimples") ? C.SIMPLES : C.SALVACIONES).map(([k, n]) => `<option value="s:${k}">${L(n)}</option>`).join("")}</optgroup></select>`)}
    ${campo(t("Habilidad", "Skill"), lista("hab", { "": t("Cualquiera", "Any"), ...C.opciones(C.HABILIDADES) }))}${campo(t("Dificultad", "Difficulty"), lista("dif", C.opciones(C.DIFICULTADES), 0))}${campo(t("Motivo", "Reason"), `<input type="text" name="motivo">`)}` });
  if (!v) return null;
  const salva = v.que.startsWith("s:"), k = salva ? v.que.slice(2) : v.que, n = L((salva ? { ...C.SALVACIONES, ...C.SIMPLES } : C.ATRIBUTOS)[k]), a = v.quien ? await fromUuid(v.quien) : null, mod = Number(v.dif) || 0;
  return nota(null, { titulo: salva ? t(`Salvación: ${n}`, `Save: ${n}`) : t(`Tirada de ${n}`, `${n} check`), texto: v.motivo, lineas: [a && esc(a.name), !salva && v.hab && L(C.HABILIDADES[v.hab]), mod && L(C.DIFICULTADES[mod])], botones: [{ accion: "pedida", una: false, para: a ? "dueno" : "", uuid: a?.uuid, icono: "fa-solid fa-dice-d20", texto: t("Tirar", "Roll"), ...(salva ? { salvacion: k } : { at: k, habilidad: v.hab }), mod }, !salva && { accion: "ayudar", una: false, uuid: a?.uuid, icono: "fa-solid fa-hands-helping", texto: t("Ayudar", "Help") }] });
}
async function repartir() {
  const gente = compania(), v = await pregunta({ titulo: t("Repartir experiencia", "Award experience"), ok: t("Repartir", "Award"), icono: "fa-solid fa-star", contenido: `${campo(t("PX", "XP"), numero("n", pxCombate(), 'min="0"'))}${casilla("divide", t("Dividir entre los presentes, como al vencer criaturas", "Divide among those present, as for beaten creatures"), true)}<p class="plth-pista">${t("Una historia resuelta: 500 a cada uno. Una hazaña mayor: 1000. Una buena idea: de 50 a 100.", "A resolved story: 500 each. A greater deed: 1,000. A clever idea: 50 to 100.")}</p><fieldset><legend>${t("Presentes", "Present")}</legend>${gente.map(a => casilla("quien", a.name, true, a.id)).join("")}</fieldset>${campo(t("Motivo", "Reason"), `<input type="text" name="motivo">`)}` });
  if (!v) return; const l = gente.filter(a => [].concat(v.quien ?? []).includes(a.id)), n = Math.max(0, Math.trunc(Number(v.n)) || 0); if (!l.length || !n) return;
  for (const a of l) await ganarPx(a, v.divide ? Math.floor(n / l.length) : n, esc(v.motivo));
}
const portavoz = pista => campo(t("Quién", "Who"), lista("quien", quienes())) + `<p class="plth-pista">${pista}</p>`;
async function reaccion() {
  if (!compania().length) return avisa(t("No hay personajes.", "There are no characters."));
  const v = await pregunta({ titulo: t("Reacción", "Reaction"), ok: t("Tirar Carisma", "Roll Charisma"), icono: "fa-solid fa-comments", contenido: portavoz(t("Tira el portavoz del grupo.", "The party's spokesperson rolls.")) + C.REACCIONES.map(([n, x], i) => casilla("m", `${L(x)} <b>${S(n)}</b>`, false, i)).join("") });
  if (!v) return null; return tirarAtributo(await fromUuid(v.quien), "car", { titulo: t("Reacción", "Reaction"), partes: [].concat(v.m ?? []).map(i => [L(C.REACCIONES[i][1]), C.REACCIONES[i][0]]), tras: ["reaccion", {}], pag: 30 });
}
TRAS.reaccion = (a, res) => ({ lineas: [L(C.REACCION[R.reaccion(res.exito, res.margen)])] });
async function viaje() {
  if (!compania().length) return avisa(t("No hay personajes.", "There are no characters."));
  const v = await pregunta({ titulo: t("Montaje de viaje", "Travel montage"), ok: t("Zarpar", "Set sail"), icono: "fa-solid fa-ship", contenido: portavoz(t("Tira Sabiduría el capitán o el navegante.", "The captain or navigator rolls Wisdom.")) + campo(t("Travesía", "Voyage"), lista("largo", C.opciones(C.VIAJES))) + campo(t("Aguas", "Waters"), lista("dif", C.opciones(C.DIFICULTADES), 0)) });
  if (!v) return null; return tirarAtributo(await fromUuid(v.quien), "sab", { titulo: t("Montaje de viaje", "Travel montage"), sugiere: ["navegar"], dificultad: Number(v.dif), tras: ["viaje", { largo: v.largo }], pag: 40 });
}
TRAS.viaje = async (a, res, d) => { const n = R.obstaculos(d.largo, res.margen), rolls = [], l = []; for (let i = 0; i < n; i++) { const r = await tira("1d6"); rolls.push(r); l.push(`${r.total}. ${L(C.OBSTACULOS[r.total - 1])}`); } return { rolls, lineas: n ? [t(`Obstáculos: ${n}`, `Obstacles: ${n}`), ...l] : [t("Viaje seguro.", "A safe voyage.")] }; };
async function entorno() {
  const l = objetivos().length ? objetivos() : enMano(); if (!l.length) return avisa(t("Marca o selecciona a quien sufre el daño.", "Target or select whoever takes the damage."));
  const v = await pregunta({ titulo: t("Caídas y fuego", "Falls and fire"), ok: t("Tirar daño", "Roll damage"), icono: "fa-solid fa-fire", contenido: `<p>${l.map(a => esc(a.name)).join(", ")}</p>${campo(t("Origen", "Source"), `<select name="f"><optgroup label="${t("Caída", "Fall")}">${Object.entries(C.CAIDAS).filter(([k]) => k !== "0").map(([k, n]) => `<option value="${k}">${L(n)}</option>`).join("")}</optgroup><optgroup label="${t("Fuego, por ronda", "Fire, per round")}">${Object.values(C.FUEGOS).map(f => `<option value="${f[2]}">${L(f)}</option>`).join("")}</optgroup></select>`)}` });
  if (v) for (const a of l) { const r = await tira(v.f); await nota(a, { titulo: t("Caídas y fuego", "Falls and fire"), lineas: [`<b class="plth-dano">${r.total}</b> ${t("de daño", "damage")} <small>${v.f}</small>`], pag: 33 }, { rolls: [r] }); await encajar(a, r.total); }
}

/* ---------------- Espíritus (120-126) ---------------- */
async function espiritu() {
  const op = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, L(x.n)])), v = await pregunta({ titulo: t("Forjar un espíritu", "Forge a spirit"), ancho: 520, ok: t("Crear", "Create"), icono: "fa-solid fa-ghost", contenido: `${campo(t("Nombre", "Name"), `<input type="text" name="nombre" placeholder="${t("Espíritu", "Spirit")}">`)}${campo(t("Poder", "Power"), `<select name="p">${Object.entries(PLANTILLAS).map(([k, x]) => `<option value="${k}">${L(x.n)}: ${x.dg}, ${t("CA", "AC")} ${x.ca}, ${x.poderes} ${x.poderes === 1 ? t("poder", "power") : t("poderes", "powers")}</option>`).join("")}</select>`)}${campo(t("Naturaleza", "Nature"), lista("nat", op(NATURALEZAS)))}<fieldset class="plth-muchos"><legend>${t("Poderes: elige, o deja en blanco para los habituales de su naturaleza", "Powers: pick, or leave blank for those usual to its nature")}</legend>${Object.entries(PODERES_ESPIRITU).map(([k, x]) => casilla("pod", L(x.n), false, k)).join("")}</fieldset>` });
  if (!v) return null;
  const x = PLANTILLAS[v.p], n = NATURALEZAS[v.nat]; let pod = [].concat(v.pod ?? []);
  if (!pod.length) pod = (RAPIDOS[v.nat] ?? []).slice(0, x.poderes);
  if (pod.length > x.poderes) ui.notifications.info(t(`Lleva ${pod.length} poderes; su rango da ${x.poderes}.`, `It has ${pod.length} powers; its rank grants ${x.poderes}.`));
  const poder = (k, y) => ({ k, n: L(y.n), t: L(y.t), salva: y.salva ?? (y.aliento ? "aliento" : ""), dano: y.dano ?? (y.aliento ? "1d12 + 2 * @dg" : ""), m: !!(y.m || y.aliento) }); const mas = k => pod.reduce((n, q) => n + (PODERES_ESPIRITU[q][k] ?? 0), 0), veces = pod.map(k => PODERES_ESPIRITU[k].veces).find(Boolean) ?? 1;
  const a = await Actor.implementation.create({ name: v.nombre || L(x.n), type: "criatura", system: { grupo: "caos", alineamiento: n.a ?? "neutral", dg: x.dg, pg: { value: x.pg, max: x.pg }, ca: x.ca + mas("ca"), ataque: x.ataque + mas("ataque"), px: x.px, ataques: [{ n: t("Ataque", "Attack"), dano: mas("dano") ? `${x.dano} + ${mas("dano")}` : x.dano, veces }], poderes: [poder(`nat-${v.nat}`, n), ...pod.map(k => poder(k, PODERES_ESPIRITU[k]))], pagina: 120 } });
  return a.sheet.render({ force: true });
}

/* ---------------- Batallas (34-39) ---------------- */
const VACIO = { margenes: "", unidades: 0, terreno: [], otros: 0, sorpresa: false, tirada: "", escenas: 0 };
const suma = b => (b.sorpresa ? -4 : margenes(b).reduce((n, m) => n + R.empuje(m), 0)) + 2 * b.unidades + b.terreno.reduce((n, k) => n + C.TERRENOS[k][1], 0) + b.otros;
const margenes = b => b.margenes.replaceAll("−", "-").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite);
export class Batalla extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "plth-batalla", tag: "form", classes: [ID, "plth-panel", "plth-batalla"], position: { width: 720, height: 760 }, window: { resizable: true, icon: "fa-solid fa-flag" }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: {
      async ultimo(ev, el) { const m = game.messages.contents.findLast(x => x.flags?.[ID]?.prueba?.clase === "atributo"); if (!m) return avisa(t("No hay tiradas de atributo en el chat.", "No ability checks in the chat.")); const d = this.datos, b = d[el.dataset.b]; if (el.dataset.campo === "tirada") b.tirada = String(m.flags[ID].prueba.margen); else b.margenes = `${b.margenes} ${m.flags[ID].prueba.margen}`.trim(); return this.guarda(d); },
      limpiar() { return this.guarda({ a: structuredClone(VACIO), b: structuredClone(VACIO) }); }, chat() { return this.contar(); }, caidos() { return caidos(); }
    }
  };
  static PARTS = { cuerpo: { template: `${RUTA}/templates/batalla.hbs`, scrollable: [""] } };
  get title() { return t("Batalla", "Battle"); }
  get datos() { const d = C.ajuste("batalla"); return { a: { ...structuredClone(VACIO), ...d.a }, b: { ...structuredClone(VACIO), ...d.b } }; }
  async guarda(d) { await game.settings.set(ID, "batalla", d); return this.render(); }
  cuentas() {
    const d = this.datos, n = compania().length, extra = Math.floor(n / 2), sa = suma(d.a), sb = suma(d.b) + (d.a.sorpresa ? 0 : extra), final = sa - sb;
    const lado = (b, tot, mio) => { const m = b.tirada === "" ? null : Number(String(b.tirada).replace("−", "-")) + 2 * b.escenas; return { ...b, total: S(tot), modificador: mio ? S(final) : "", margen: m === null ? "" : S(m), sec: m === null ? null : R.secuelas(m) }; };
    return { a: lado(d.a, sa, final >= 0), b: lado(d.b, sb, false), extra, final: S(Math.abs(final)), ventaja: final > 0 ? "a" : final < 0 ? "b" : "" };
  }
  async _prepareContext() {
    const c = this.cuentas(), lado = (k, n) => ({ k, n, ...c[k], terrenos: Object.entries(C.TERRENOS).map(([q, [x, v]]) => ({ k: q, n: L(x), v: S(v), puesto: c[k].terreno.includes(q) })) });
    return { lados: [lado("a", t("Los personajes", "The characters")), lado("b", t("El enemigo", "The enemy"))], extra: c.extra, final: c.final, ventaja: c.ventaja === "a" ? t("a favor de los personajes", "for the characters") : c.ventaja === "b" ? t("a favor del enemigo", "for the enemy") : t("igualado", "even"), unidades: C.UNIDADES.map(L), exitos: C.SECUELAS.exitos.map(L), fracasos: C.SECUELAS.fracasos.map(L) };
  }
  async _onRender(c, o) {
    await super._onRender(c, o); if (this._oye) return; this._oye = true;
    this.element.addEventListener("submit", ev => ev.preventDefault());
    this.element.addEventListener("change", ev => { const [b, k] = ev.target.name?.split(".") ?? []; if (!k) return; const d = this.datos; if (k === "terreno") d[b].terreno = ev.target.checked ? [...d[b].terreno, ev.target.value] : d[b].terreno.filter(x => x !== ev.target.value); else d[b][k] = ev.target.type === "checkbox" ? ev.target.checked : ev.target.type === "number" ? Math.trunc(Number(ev.target.value)) || 0 : ev.target.value; return this.guarda(d); });
  }
  contar() { const c = this.cuentas(), f = (n, x) => x.sec ? t(`${n}: margen ${x.margen}, escoge ${x.sec[0]} ${x.sec[0] === 1 ? "éxito" : "éxitos"} y ${x.sec[1]} ${x.sec[1] === 1 ? "fracaso" : "fracasos"}.`, `${n}: margin ${x.margen}, picks ${x.sec[0]} ${x.sec[0] === 1 ? "success" : "successes"} and ${x.sec[1]} ${x.sec[1] === 1 ? "failure" : "failures"}.`) : null; return nota(null, { titulo: t("Batalla", "Battle"), texto: `${t("Empuje de batalla final", "Final battle edge")}: ${c.final}, ${c.ventaja === "b" ? t("para el enemigo", "for the enemy") : t("para los personajes", "for the characters")}.`, lineas: [f(t("Los personajes", "The characters"), c.a), f(t("El enemigo", "The enemy"), c.b)], pag: 36 }); }
}
/** Muerte en batalla (38): cada PNJ marcado tira por debajo de su CA. */
async function caidos() {
  const l = (objetivos().length ? objetivos() : enMano()).filter(a => a.type === "criatura"); if (!l.length) return avisa(t("Marca o selecciona a los PNJ notables.", "Target or select the notable NPCs."));
  for (const a of l) { const r = await tira("1d20"), m = a.system.caTotal - r.total, antes = a.system.pg.value, q = R.caido(m, antes); await a.cambiarPG((q ?? 0) - antes); await nota(a, { titulo: t("Muerte en batalla", "Death in battle"), dado: r.total, clase: q === null ? "fallo" : "", texto: q === null ? t(`${a.name} muere.`, `${a.name} dies.`) : t(`${a.name} queda con ${q} PG.`, `${a.name} is left with ${q} HP.`), pag: 38 }, { rolls: [r] }); }
}
