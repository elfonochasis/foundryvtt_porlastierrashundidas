/** Creación con libreto (53-58, 160-211), por el método rápido (11) o con clase a medida (49). */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { leer, LIBRETOS } from "./libretos.mjs";
import { indice, itemHabilidad, itemTreta } from "./descanso.mjs";
import { textoDeLibreto } from "./manual.mjs";
import { avisa, confirma, miPersonaje, nota, tira } from "./tarjetas.mjs";
const { ID, RUTA, t, L } = C, { ApplicationV2, HandlebarsApplicationMixin } = foundry.applications.api;
const ATS = Object.keys(C.ATRIBUTOS);

/** Suma las tablas de un libreto. r: resultado por tabla (o null); el: elecciones; amigo: atributo que regala el compañero. */
export function montar(clave, r, el = {}, amigo = "") {
  const b = LIBRETOS[clave], f = { at: Object.fromEntries(ATS.map(k => [k, b.base.includes(k) ? 10 : 8])), h: [], a: [], t: [], m: [], p: 0, lealtad: "", cosas: b.cosas.map(L), aliados: b.aliado ? [L(b.aliado)] : [], elige: [], amigo: "", historia: [] };
  const mete = (txt, i) => {
    const x = leer(txt); for (const [k, v] of Object.entries(x.at)) f.at[k] += v;
    for (const [n, h] of x.h.entries()) { if (!h.startsWith("*")) { f.h.push(h); continue; } const id = `h${i}-${n}`; f.elige.push({ id, tipo: h.slice(1), valor: el[id] ?? "" }); if (el[id]) f.h.push(el[id]); }
    f.a.push(...x.a); f.t.push(...x.t); f.m.push(...x.m); f.p += x.p; if (x.amigo) f.amigo = x.amigo; if (x.lealtad) f.lealtad = x.lealtad;
  };
  mete(b.da, "da");
  b.tablas.forEach((tb, i) => { const fila = tb.filas[r[i]]; if (!fila) return; mete(fila[1], i); f.historia.push({ q: L(tb.q), r: textoDeLibreto(clave, i, r[i]) || L(fila[0]) }); if (fila[2]) (fila[3] === "aliado" ? f.aliados : f.cosas).push(L(fila[2])); });
  if (amigo) f.at[amigo] += 1;
  for (const k of ATS) f.at[k] = Math.min(19, f.at[k]); // el tope inicial es 19 (54)
  f.m = [...new Set(f.m)];
  return f;
}

export class Creacion extends HandlebarsApplicationMixin(ApplicationV2) {
  static DEFAULT_OPTIONS = {
    id: "plth-creacion-{id}", tag: "form", classes: [ID, "plth-creacion"], position: { width: 980, height: 820 }, window: { resizable: true, icon: "fa-solid fa-scroll" }, form: { submitOnChange: false, closeOnSubmit: false },
    actions: {
      elegir(ev, el) { this.modo = el.dataset.libreto ? "libreto" : "rapido"; this.libreto = el.dataset.libreto ?? ""; if (this.libreto) { const n = LIBRETOS[this.libreto].tablas.length; this.r = Array(n).fill(null); this.el = {}; } return this.render(); },
      volver() { this.modo = ""; return this.render(); },
      async tirar(ev, el) { const i = Number(el.dataset.i), tb = LIBRETOS[this.libreto].tablas[i]; this.r[i] = (await tira(`1d${tb.filas.length}`)).total - 1; return this.render(); },
      async todo() { const l = LIBRETOS[this.libreto].tablas; for (let i = 0; i < l.length; i++) this.r[i] ??= (await tira(`1d${l[i].filas.length}`)).total - 1; return this.render(); },
      async atributos() { this.dados = []; for (let i = 0; i < 6; i++) this.dados.push((await tira("4d6dl1")).total); this.dados.sort((a, b) => b - a); this.reparto = Object.fromEntries(ATS.map((k, i) => [k, i])); return this.render(); },
      terminar() { return this.terminar(); }
    }
  };
  static PARTS = { cuerpo: { template: `${RUTA}/templates/creacion.hbs`, scrollable: [".plth-tablas", ".plth-suma"] } };
  constructor(actor, o = {}) { super({ id: `plth-creacion-${actor.id}`, ...o }); this.actor = actor; Object.assign(this, { modo: "", libreto: "", r: [], el: {}, dados: [], reparto: {}, v: { nombre: actor.name, alineamiento: "neutral", nivel: "2", clase: "guerrero", amigo: "", arma: "", especial: "espadalarga", treta: "defensivo", dote: "", h1: "alerta", h2: "atletismo", h3: "", h4: "", arcano: false } }); }
  get title() { return t(`Crear a ${this.actor.name}`, `Create ${this.actor.name}`); }

  /** Lo que lleva el personaje según lo elegido hasta ahora. */
  ficha() {
    const v = this.v;
    if (this.modo === "libreto") return { ...montar(this.libreto, this.r, this.el, v.amigo), clase: LIBRETOS[this.libreto].clase, b: LIBRETOS[this.libreto] };
    const c = v.clase === "medida" ? R.clase({ clase: "medida", medida: this.actor.system.medida }) : C.CLASES[v.clase], f = { at: Object.fromEntries(ATS.map(k => [k, this.dados[this.reparto[k]] ?? 10])), h: [v.h1, v.h2, ...(c.rasgos.includes("habilidoso") ? [v.h3, v.h4] : [])].filter(Boolean), a: c.rasgos.includes("arma") ? [v.especial] : [], t: c.rasgos.includes("tretas") ? [v.treta] : [], m: Object.entries(v).filter(([k, x]) => /^m\d$/.test(k) && x).map(([, x]) => x), p: 0, lealtad: "", cosas: [t("Ropa simple y lo que piden sus habilidades", "Simple clothes and whatever the skills call for"), t("Yesca, pedernal, cuerda, botella de agua y piedra de amolar", "Tinder, flint, rope, water bottle and whetstone")], aliados: [], elige: [], historia: [], clase: v.clase, b: { equipo: c.rasgos.includes("arma") ? "especializada" : "", dinero: "4d6", arcano: v.arcano, dotes: [] } };
    f.m = [...new Set(f.m)]; return f;
  }
  async _prepareContext() {
    const ctx = { modo: this.modo, v: this.v, L: { alineamientos: C.opciones(C.ALINEAMIENTOS) } };
    ctx.libretos = Object.entries(LIBRETOS).map(([k, b]) => ({ k, n: L(b.n), origen: L(b.origen), img: C.icono(`lib-${k}`) }));
    if (!this.modo) return ctx;
    const f = this.ficha(), c = f.clase === "medida" ? R.clase({ clase: "medida", medida: this.actor.system.medida }) : C.CLASES[f.clase], habs = C.opciones(C.HABILIDADES), dotes = C.ajuste("dotes") || f.b.campeon ? await indice("dotes") : [], magias = await indice("magia"), nm = Object.fromEntries(magias.map(m => [m.system.clave, m.name]));
    const buenas = dotes.filter(d => d.type === "dote"), faltan = this.modo === "libreto" ? this.r.filter(x => x === null).length : this.dados.length ? 0 : 1;
    Object.assign(ctx, {
      f, titulo: this.modo === "libreto" ? L(f.b.n) : t("Método rápido", "Quick method"), origen: L(f.b.origen) ?? "", intro: this.modo === "libreto" ? textoDeLibreto(this.libreto) : "", img: C.icono(this.libreto ? `lib-${this.libreto}` : `clase-${C.CLASES[f.clase] ? f.clase : "guerrero"}`), pag: this.modo === "libreto" ? f.b.pag : 11, faltan, listo: !faltan && f.elige.every(e => e.valor) && !(f.b.equipo.includes("eleccion") && !this.v.arma),
      atributos: ATS.map(k => ({ k, n: L(C.ATRIBUTOS[k]), a: L(C.ABREV[k]), v: f.at[k], mod: R.signo(R.mod(f.at[k])) })), clase: L(c.n), dg: c.dg,
      habilidades: Object.entries(f.h.reduce((m, h) => ({ ...m, [h]: (m[h] ?? 0) + 2 }), {})).map(([k, n]) => `${habs[k] ?? k} +${n}`), armas: f.a.map(a => `${t("Especialista", "Specialist")}: ${L(C.ARMAS_TIPO[a])}`), tretas: f.t.map(k => L(C.TRETAS[k].n)), hayArmas: f.a.length + f.t.length > 0, magias: f.m.map(k => nm[k] ?? k), equipo: f.b.equipo.split(" ").filter(Boolean).map(k => (k === "eleccion" ? L(C.ARMAS_TIPO[this.v.arma]) || t("Arma a tu elección", "Weapon of your choice") : k === "especializada" ? L(C.ARMAS_TIPO[f.a[0]]) : L(C.ARMAS_TIPO[k]) || { cota: t("Cota de mallas", "Chain mail"), coraza: t("Mallas y placa pectoral", "Mail and breastplate"), cuero: t("Cuero o pieles", "Leather or hides") }[k])).filter(Boolean),
      hayArma: f.b.equipo.includes("eleccion"), armasTipo: C.opciones(C.ARMAS_TIPO), atsAmigo: { "": t("Nadie todavía", "No one yet"), ...C.opciones(C.ATRIBUTOS) }, amigoDa: f.amigo ? L(C.ATRIBUTOS[f.amigo]) : "",
      elige: f.elige.map(e => ({ ...e, label: e.tipo === "oficio" ? t("Habilidad de oficio", "Trade skill") : t("Habilidad de conocimiento", "Knowledge skill"), op: { "": "...", ...habs } })), niveles: { 2: t("Nivel 2, con 2500 PX", "Level 2, with 2,500 XP"), 1: t("Nivel 1, con 0 PX", "Level 1, with 0 XP") },
      dotes: buenas.length ? { "": t("Ninguna", "None"), ...Object.fromEntries(buenas.filter(d => (f.b.dotes[0] === "*alineamiento" ? d.system.grupo === "alineamiento" : true)).sort((a, b) => f.b.dotes.includes(b.system.clave) - f.b.dotes.includes(a.system.clave)).map(d => [d.uuid, f.b.dotes.includes(d.system.clave) ? `★ ${d.name}` : d.name])) } : null
    });
    if (this.modo === "libreto") ctx.tablas = f.b.tablas.map((tb, i) => ({ i, n: i + 1, q: L(tb.q), d: tb.filas.length, valor: this.r[i] ?? "", op: { "": t("Tira o elige", "Roll or choose"), ...Object.fromEntries(tb.filas.map((x, n) => [n, `${n + 1}. ${L(x[0])}`])) }, texto: this.r[i] === null ? "" : textoDeLibreto(this.libreto, i, this.r[i]), da: this.r[i] === null ? "" : describe(tb.filas[this.r[i]], habs, nm) }));
    else Object.assign(ctx, { clases: { ...C.opciones(Object.fromEntries(Object.entries(C.CLASES).filter(([k]) => ["guerrero", "picaro", "mago"].includes(k)))), medida: t("A medida (se define en la hoja)", "Custom (set on the sheet)") }, tiradas: this.dados, asigna: ATS.map(k => ({ k, n: L(C.ATRIBUTOS[k]), valor: this.reparto[k], op: Object.fromEntries(this.dados.map((d, i) => [i, d])) })), habs: { "": "...", ...habs }, tretasTodas: C.opciones(C.TRETAS), con: { arma: c.rasgos.includes("arma"), tretas: c.rasgos.includes("tretas"), mas: c.rasgos.includes("habilidoso") },
      casillas: [["truco", 2], ["conjuro", 2], ["ritual", 1]].filter(([k]) => c.magia.includes(k)).flatMap(([k, n]) => Array.from({ length: n }, (_, i) => ({ tipo: k, n: `${L(C.MAGIAS[k])} ${n > 1 ? i + 1 : ""}` }))).map((x, i) => ({ ...x, id: `m${i}`, valor: this.v[`m${i}`] ?? "", op: { "": "...", ...Object.fromEntries(magias.filter(m => m.system.tipo === x.tipo && (x.tipo !== "ritual" || m.system.nivel <= 1)).map(m => [m.system.clave, m.name])) } })) });
    return ctx;
  }
  async _onRender(ctx, o) {
    await super._onRender(ctx, o);
    this.element.addEventListener("submit", ev => ev.preventDefault());
    if (this._oye) return; this._oye = true;
    this.element.addEventListener("change", ev => {
      const e = ev.target, k = e.name; if (!k) return;
      if (k.startsWith("tabla.")) this.r[Number(k.slice(6))] = e.value === "" ? null : Number(e.value);
      else if (k.startsWith("el.")) this.el[k.slice(3)] = e.value;
      else if (k.startsWith("at.")) { const a = k.slice(3), n = Number(e.value), otro = ATS.find(x => this.reparto[x] === n); if (otro) this.reparto[otro] = this.reparto[a]; this.reparto[a] = n; }
      else this.v[k] = e.type === "checkbox" ? e.checked : e.value;
      if (k !== "nombre") this.render();
    });
  }

  /** Un doble clic no crea el equipo dos veces. */
  async terminar() {
    if (this.ocupada) return null; this.ocupada = true;
    try { return await this.crear(); } finally { this.ocupada = false; }
  }
  async crear() {
    const a = this.actor, v = this.v, f = this.ficha(), b = f.b, nv = Number(v.nivel), c = f.clase === "medida" ? R.clase({ clase: "medida", medida: a.system.medida }) : C.CLASES[f.clase];
    if (this.modo === "libreto" && (this.r.includes(null) || f.elige.some(e => !e.valor) || (b.equipo.includes("eleccion") && !v.arma))) return avisa(t("Quedan tablas o elecciones por completar.", "Some tables or choices are still open."));
    if (this.modo === "rapido" && !this.dados.length) return avisa(t("Tira los atributos primero.", "Roll the ability scores first."));
    if (a.items.size && !await confirma(this.title, t("Se cambiarán los atributos y todo lo que lleva la hoja. ¿Seguir?", "Ability scores and everything on the sheet will be replaced. Go on?"))) return null;
    const items = [], toma = async (pack, clave, x = {}) => { const e = (await indice(pack)).find(i => i.system.clave === clave), d = e && (await fromUuid(e.uuid))?.toObject(); if (!d) return; delete d._id; delete d.folder; Object.assign(d.system, x); items.push(d); };
    for (const [k, n] of Object.entries(f.h.reduce((m, h) => ({ ...m, [h]: (m[h] ?? 0) + 1 }), {}))) items.push(itemHabilidad(k, n));
    for (const k of f.a) items.push(itemTreta("arma", k)); for (const k of f.t) items.push(itemTreta(k));
    for (const k of f.m) await toma("magia", k);
    if (b.arcano && !f.m.includes("exorcismo")) await toma("magia", "exorcismo");
    for (const k of b.equipo.split(" ").filter(Boolean)) {
      const arma = k === "eleccion" ? v.arma : k === "especializada" ? f.a[0] : k;
      if (["cuero", "cota", "coraza"].includes(k)) await toma("equipo", k, { puesta: true }); else await toma("equipo", arma, { puesta: true });
    }
    if (items.some(i => i.system.municion && i.type === "arma")) await toma("equipo", "flechas");
    for (const n of f.cosas) items.push({ type: "equipo", name: n, system: { grupo: "libreto", pagina: b.pag ?? 11 } });
    for (const n of f.aliados) items.push({ type: "aliado", name: n, system: { aliado: true, pagina: b.pag } });
    if (v.dote) { const d = (await fromUuid(v.dote))?.toObject(); if (d) { delete d._id; delete d.folder; items.push(d); } }
    const con = R.mod(f.at.con), tenaz = items.some(i => i.system.clave === "tenaz") ? 1 : 0; let pg = Math.max(1, c.dg + con + tenaz); const rolls = [];
    if (nv === 2) { const r = await tira(`1d${c.dg}r1`); rolls.push(r); pg += Math.max(1, r.total + con + tenaz); }
    const plata = await tira(b.dinero); if (plata.dice?.length) rolls.push(plata);
    await a.deleteEmbeddedDocuments("Item", a.items.map(i => i.id));
    const lealtad = f.lealtad, reg = { name: v.nombre || a.name, "prototypeToken.name": v.nombre || a.name, "system.clase": f.clase, "system.libreto": this.libreto, "system.alineamiento": lealtad || v.alineamiento, "system.lealtad": lealtad, "system.arcano": !!b.arcano, "system.nivel": nv, "system.px": nv === 2 ? 2500 : 0, "system.atributos": f.at, "system.pg": { value: pg, max: pg }, "system.monedas": { oro: 0, plata: plata.total + f.p, cobre: 0 }, "system.historia": f.historia, "system.creado": true, "system.conjuros.usados": 0, "system.concepto": this.modo === "libreto" ? L(b.n) : "" };
    if (/assets\/iconos\/(act|lib|clase)-|mystery-man/.test(a.img)) { reg.img = C.icono(this.libreto ? `lib-${this.libreto}` : `clase-${C.CLASES[f.clase] ? f.clase : "guerrero"}`); reg["prototypeToken.texture.src"] = reg.img; }
    await a.update(reg); await a.createEmbeddedDocuments("Item", items); await a.update({ "system.fortuna.value": a.system.fortuna.max });
    await nota(a, { titulo: L(b.n) || L(c.n), texto: t(`${a.name} llega a la gran ciudad con ${pg} PG y ${plata.total + f.p} platas.`, `${a.name} arrives in the great city with ${pg} HP and ${plata.total + f.p} silver.`), lineas: [f.amigo && t(`El personaje a su derecha gana +1 a ${L(C.ATRIBUTOS[f.amigo])}.`, `The character to the right gains +1 ${L(C.ATRIBUTOS[f.amigo])}.`)], botones: [f.amigo && { accion: "regalo", at: f.amigo, icono: "fa-solid fa-gift", texto: t("Recibir el +1", "Take the +1") }], pag: b.pag ?? 11 }, { rolls });
    await this.close(); return a.sheet.render({ force: true });
  }
}
/** Beneficio de una fila en palabras. */
export function describe([, txt, cosa, ali], habs = C.opciones(C.HABILIDADES), nm = {}) {
  const x = leer(txt); return [...Object.entries(x.at).map(([k, n]) => `+${n} ${L(C.ABREV[k])}`), ...x.h.map(h => (h[0] === "*" ? t("habilidad a elegir", "skill of choice") : habs[h])), ...x.a.map(a => L(C.ARMAS_TIPO[a])), ...x.t.map(k => L(C.TRETAS[k].n)), ...x.m.map(m => nm[m] ?? m), x.p && `${x.p} ${t("platas", "silver")}`, x.lealtad && L(C.LEALTADES[x.lealtad]), x.amigo && t(`tu compañero, +1 ${L(C.ABREV[x.amigo])}`, `your companion, +1 ${L(C.ABREV[x.amigo])}`), cosa && L(cosa) + (ali ? ` (${t("aliado", "ally")})` : "")].filter(Boolean).join(", ");
}
export async function regalo(d) {
  const a = miPersonaje(); if (!a) return avisa(t("Selecciona la ficha de tu personaje.", "Select your character's token."));
  if (a.system.atributos[d.at] >= 19) return avisa(t("Ya está en 19.", "Already at 19."));
  await a.update({ [`system.atributos.${d.at}`]: a.system.atributos[d.at] + 1 }); return nota(a, { titulo: L(C.ATRIBUTOS[d.at]), texto: `${a.name}: ${L(C.ATRIBUTOS[d.at])} ${a.system.atributos[d.at]}.` });
}
