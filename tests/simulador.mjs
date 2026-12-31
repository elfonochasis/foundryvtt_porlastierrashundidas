// Imitación mínima de Foundry para ejecutar el sistema fuera del navegador. Solo lo que usa este sistema.
import fs from "node:fs";
import Handlebars from "handlebars";
import { JSDOM } from "jsdom";

const raiz = new URL("..", import.meta.url).pathname;
const { window } = new JSDOM("<!doctype html>");
const get = (o, r) => r.split(".").reduce((a, k) => a?.[k], o);
const set = (o, r, v) => { const p = r.split("."), u = p.pop(); let a = o; for (const k of p) a = a[k] ??= {}; a[u] = v; };
const esObj = v => v && typeof v === "object" && !Array.isArray(v);
const mezclar = (a, b) => { for (const [k, v] of Object.entries(b)) { if (k.includes(".")) { const e = {}; set(e, k, v); mezclar(a, e); } else if (esObj(v) && esObj(a[k])) mezclar(a[k], v); else a[k] = v; } return a; };
const clon = v => structuredClone(v);

class Campo { constructor(o = {}) { this.o = o; } inicial() { return clon(this.o.initial); } limpia(v) { return v === undefined ? this.inicial() : v; } }
class Numero extends Campo { limpia(v) { if (v === undefined) return this.inicial(); if (v === null && this.o.nullable) return null; if (typeof v !== "number" || Number.isNaN(v)) throw new Error(`no es un número: ${JSON.stringify(v)}`); if ((this.o.min !== undefined && v < this.o.min) || (this.o.max !== undefined && v > this.o.max) || (this.o.integer && !Number.isInteger(v))) throw new Error(`fuera de rango: ${v}`); return v; } }
class Texto extends Campo { limpia(v) { v ??= this.inicial(); if (typeof v !== "string") throw new Error(`no es texto: ${JSON.stringify(v)}`); const c = this.o.choices?.(); if (c && !c.includes(v)) throw new Error(`opción no válida: ${v}`); return v; } }
class Esquema extends Campo { constructor(c) { super(); this.c = c; } limpia(v = {}) { for (const k of Object.keys(v)) if (!(k in this.c)) throw new Error(`campo desconocido: ${k}`); return Object.fromEntries(Object.entries(this.c).map(([k, f]) => { try { return [k, f.limpia(v[k])]; } catch (e) { throw new Error(`${k}: ${e.message}`); } })); } }
class Lista extends Campo { constructor(c) { super(); this.c = c; } limpia(v = []) { return v.map(x => this.c.limpia(x)); } }
class Objeto extends Campo { limpia(v = {}) { return v; } }
class TypeDataModel {}
class Coleccion extends Map {
  filter(f) { return [...this.values()].filter(f); } find(f) { return this.filter(f)[0]; } map(f) { return [...this.values()].map(f); } some(f) { return this.filter(f).length > 0; } reduce(f, i) { return [...this.values()].reduce(f, i); }
  get contents() { return [...this.values()]; } [Symbol.iterator]() { return this.values(); }
}
let cuenta = 0;
const nuevoId = () => `id${String(++cuenta).padStart(14, "0")}`;
const registro = new Map();
class Documento {
  constructor(d, padre = null) { this.id = d._id ?? nuevoId(); this.parent = padre; this._source = clon(d); this._source.flags ??= {}; this._source.system ??= {}; this._source.img ??= this.constructor.getDefaultArtwork?.(d).img; this.preparar(); registro.set(this.uuid, this); }
  get uuid() { return `${this.parent ? `${this.parent.uuid}.` : ""}${this.documentName}.${this.id}`; }
  get name() { return this._source.name; } get type() { return this._source.type; } get img() { return this._source.img; } get flags() { return this._source.flags; } get sort() { return 0; }
  get isOwner() { return game.user.isGM || this.dueno === game.user || !!this.parent?.isOwner; }
  getFlag(a, k) { return get(this.flags, `${a}.${k}`); } async setFlag(a, k, v) { return this.update({ [`flags.${a}.${k}`]: v }); } async unsetFlag(a, k) { delete this.flags[a]?.[k]; }
  toObject() { return clon(this._source); }
  preparar() { const M = CONFIG[this.documentName]?.dataModels?.[this.type]; if (!M) return; this._source.system = new Esquema(M.defineSchema()).limpia(this._source.system); this.system = Object.assign(new M(), clon(this._source.system)); this.system.parent = this; this.getRollData?.(); /* Foundry 14 la pide antes de los datos derivados. */ if (this.listo !== false) this.system.prepareDerivedData?.(); }
  async update(d) { if (!this.isOwner) throw new Error(`sin permiso: ${this.name}`); mezclar(this._source, clon(d)); this.preparar(); this.parent?.preparar?.(); return this; }
  async delete() { (this.parent?.items ?? game.messages).delete(this.id); this.parent?.preparar(); await this._onDelete?.({}, game.user.id); return this; }
}
class Item extends Documento { _onCreate() {} _onDelete() {} get documentName() { return "Item"; } get actor() { return this.parent; } sheet = { render() {} }; }
class Actor extends Documento {
  listo = false;
  constructor(d) { super({ ...d, items: undefined }); this.items = new Coleccion(); this.statuses = new Set(); this.listo = true; for (const i of d.items ?? []) this.#mete(i); this.preparar(); game.actors.set(this.id, this); }
  preparar() { if (this.items) super.preparar(); }
  get documentName() { return "Actor"; } sheet = { render() {} };
  #mete(i) { const x = new CONFIG.Item.documentClass(i, this); this.items.set(x.id, x); return x; }
  get itemTypes() { return Object.fromEntries(Object.keys(CONFIG.Item.dataModels).map(t => [t, this.items.filter(i => i.type === t)])); }
  getRollData() { return {}; }
  async createEmbeddedDocuments(_, l) { const r = l.map(i => this.#mete(i)); this.preparar(); for (const x of r) await x._onCreate({}, {}, game.user.id); return r; }
  async updateEmbeddedDocuments(_, l) { for (const { _id, ...d } of l) await this.items.get(_id).update(d); }
  async deleteEmbeddedDocuments(_, l) { const f = l.map(i => this.items.get(i)); l.forEach(i => this.items.delete(i)); this.preparar(); for (const x of f) await x._onDelete({}, game.user.id); }
  async toggleStatusEffect(s, { active }) { if (!this.isOwner) throw new Error("sin permiso"); active ? this.statuses.add(s) : this.statuses.delete(s); }
  getActiveTokens() { return this.ficha ? [this.ficha] : []; } get hasPlayerOwner() { return !!this.dueno; }
  static async create(d) { return new CONFIG.Actor.documentClass(d); }
}
class ChatMessage extends Documento {
  constructor(d) { super(d); this.author = game.user; this.speaker = d.speaker ?? {}; }
  get documentName() { return "ChatMessage"; } get isOwner() { return game.user.isGM || this.author === game.user; }
  static getSpeaker({ actor } = {}) { return { alias: actor?.name }; }
  static async create(d) { /* Foundry corta los atributos con «[[» al guardar. */ const m = new ChatMessage({ ...d, content: d.content.replace(/(="[^"]*?\[\[)[^"]*"/g, '$1"') }); game.messages.set(m.id, m); await comoGM(async () => { for (const f of sim.alCrear) await f(m); }); return m; }
  static applyRollMode() {}
}
class Combatiente { constructor(d) { Object.assign(this, { flags: {}, initiative: null }, d); } get actorId() { return this.actor.id; } get isOwner() { return this.actor.isOwner; } getFlag(a, k) { return this.flags[k]; } async setFlag(a, k, v) { this.flags[k] = v; } }
class Combatant {}
class Combat { constructor(l) { this.combatants = new Coleccion(); for (const d of l) { const c = new Combatiente(d); c.parent = this; this.combatants.set(c.id, c); } this.round = 0; this.turn = 0; this.setupTurns(); } get started() { return this.round > 0; } get combatant() { return this.turns[this.turn]; } setupTurns() { this.turns = this.combatants.contents.sort((a, b) => this._sortCombatants(a, b)); return this.turns; } async updateEmbeddedDocuments(_, l) { for (const { _id, ...d } of l) Object.assign(this.combatants.get(_id), d); this.setupTurns(); } _onUpdate() {} async startCombat() { this.round = 1; this.turn = 0; return this; } async nextTurn() { if (++this.turn >= this.turns.length) { this.turn = 0; this.round++; this._onUpdate({ round: this.round }); await comoGM(async () => { for (const f of sim.alCombate) await f(this, { round: this.round }, {}); }); } return this; } }

/** Los hooks del director se ejecutan en su cliente. */
async function comoGM(f) { const u = game.user; game.user = director; try { await f(); } finally { game.user = u; } }
export const sim = { dados: [], respuestas: [], avisos: [], socket: [], dialogos: [], alCrear: [], alCombate: [] };
class Roll {
  constructor(f, d = {}) { this.formula = String(f).replace(/@(\w+)/g, (_, k) => { if (!(k in d)) throw new Error(`sin dato @${k}`); return d[k]; }); }
  async evaluate() {
    this.dice = []; const expr = this.formula.replace(/\((\d+)\)d/g, "$1d").replace(/(\d+)d(\d+)(r1|dl1)?/g, (_, n, c, x) => {
      const t = { faces: Number(c), results: [] };
      for (let i = 0; i < Number(n); i++) { let v; do { v = sim.dados.shift() ?? 1 + Math.floor(Math.random() * c); if (v > c) throw new Error(`dado ${v} en d${c}`); } while (x === "r1" && v === 1); t.results.push({ result: v }); }
      this.dice.push(t); const l = t.results.map(r => r.result); return l.reduce((s, r) => s + r, 0) - (x === "dl1" ? Math.min(...l) : 0);
    });
    if (/[^\d+\-* ()]/.test(expr)) throw new Error(`fórmula no válida: ${this.formula}`);
    this.total = Function(`return ${expr}`)(); return this;
  }
}
export const director = { id: "gm", name: "Director", isGM: true, targets: new Set(), character: null };
export const jugador = { id: "pj", name: "Jugador", isGM: false, targets: new Set(), character: null };
class Hoja { constructor(d) { this.document = d; this.isEditable = true; this.element = null; } get item() { return this.document; } async _prepareContext() { return {}; } async _onRender() {} render() { return this; } async close() {} async _onDropItem(e, i) { return this.document.createEmbeddedDocuments("Item", [i.toObject()]); } }
export const ajustes = new Map(Object.entries({ textos: 0, batalla: {}, danoAutomatico: true, tirarPG: false, dotes: false, posturas: false, dosArmas: "no", fortuna: "repetir", salvacionesSimples: false, tirarAlto: false, mejoras: false }));
Number.isNumeric = v => v !== null && v !== "" && !Number.isNaN(Number(v));

Object.assign(globalThis, {
  document: window.document, FormData: window.FormData, Item, Actor, ChatMessage, Roll, Combat, Combatant, Hooks: { on() {}, once() {} },
  fromUuidSync: u => registro.get(u) ?? null, fromUuid: async u => registro.get(u) ?? null,
  canvas: { tokens: { controlled: [] }, grid: { measurePath: ([a, b]) => ({ distance: Math.hypot(a.x - b.x, a.y - b.y) }) } },
  ui: { notifications: { warn: t => { sim.avisos.push(t); return { message: t }; }, info: t => { sim.avisos.push(t); }, error: t => { sim.avisos.push(t); } } },
  CONFIG: { Actor: { dataModels: {} }, Item: { dataModels: {} }, Dice: { rollModes: { publicroll: "Pública", gmroll: "Privada para el DJ", blindroll: "Oculta para el DJ", selfroll: "Solo para mí" } }, sounds: {} },
  game: { socket: { emit: (c, d) => { sim.socket.push(d); }, on() {} }, user: director, combat: null, actors: new Coleccion(), items: new Coleccion(), messages: new Coleccion(), packs: new Map(), i18n: { lang: "es", localize: x => x }, users: { activeGM: director }, settings: { get: (a, k) => (k === "rollMode" ? "publicroll" : clon(ajustes.get(k))), set: async (a, k, v) => ajustes.set(k, v) } },
  foundry: {
    abstract: { TypeDataModel }, data: { fields: { NumberField: Numero, StringField: Texto, BooleanField: Campo, HTMLField: Texto, SchemaField: Esquema, ArrayField: Lista, ObjectField: Objeto } },
    utils: { getProperty: get, debounce: f => f, escapeHTML: s => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c])) },
    applications: {
      api: { DialogV2: { wait: async o => { sim.dialogos.push(o); const r = sim.respuestas.shift(); return typeof r === "function" ? r(o) : r ?? null; }, confirm: async () => true }, ApplicationV2: Hoja, HandlebarsApplicationMixin: B => B },
      sheets: { ActorSheetV2: Hoja, ItemSheetV2: Hoja }, ux: { TextEditor: { implementation: { enrichHTML: async v => v } } }, apps: {}, handlebars: { renderTemplate: async (r, d) => pintar(r.replace(/^systems\/porlastierrashundidas\//, ""), d) }
    }
  }
});

const H = Handlebars.create();
H.registerHelper({ plt: (es, en) => (game.i18n.lang === "es" ? es : en), eq: (a, b) => a === b, gt: (a, b) => a > b, or: (...a) => a.slice(0, -1).some(Boolean), checked: v => (v ? "checked" : ""), numberFormat: (v, o) => (o.hash.sign && v >= 0 ? `+${v}` : `${v}`), selectOptions: (o, { hash }) => new H.SafeString((hash.blank !== undefined ? `<option value="">${hash.blank}</option>` : "") + Object.entries(o).map(([k, v]) => `<option value="${k}" ${String(k) === String(hash.selected) ? "selected" : ""}>${H.escapeExpression(v)}</option>`).join("")) });
for (const p of ["parte-estados", "parte-magias"]) H.registerPartial(`systems/porlastierrashundidas/templates/${p}.hbs`, fs.readFileSync(`${raiz}templates/${p}.hbs`, "utf8"));
const cache = new Map();
export function pintar(ruta, datos) { if (!cache.has(ruta)) cache.set(ruta, H.compile(fs.readFileSync(raiz + ruta, "utf8"))); return cache.get(ruta)(datos, { allowProtoPropertiesByDefault: true, allowProtoMethodsByDefault: true }); }

export async function cargar() {
  const { PersonajeData, CriaturaData, ITEMS } = await import("../module/datos.mjs"), { PLActor, PLItem } = await import("../module/documentos.mjs");
  CONFIG.Actor.documentClass = PLActor; CONFIG.Item.documentClass = PLItem; PLActor.implementation = PLActor;
  Object.assign(CONFIG.Actor.dataModels, { personaje: PersonajeData, criatura: CriaturaData }); Object.assign(CONFIG.Item.dataModels, ITEMS); globalThis.Actor.implementation = PLActor;
  const m = {}; for (const f of ["documentos", "tirada", "magia", "descanso", "creacion", "hojas", "mesa", "config", "reglas", "tarjetas", "libretos", "manual"]) Object.assign(m, await import(`../module/${f}.mjs`));
  m.ACCIONES.regalo = m.regalo; m.tirarBatalla = null;
  sim.alCrear.push(m.alCrearMensaje); sim.alCombate.push(m.alCambiarCombate);
  // Los compendios de verdad, con el índice que piden los módulos.
  const { PACKS, documentos } = await import("../tools/contenido.mjs");
  for (const p of PACKS.filter(x => x.type === "Item")) { const docs = documentos(p).filter(d => !d._key.startsWith("!folders")).map(({ _key, folder, ownership, effects, sort, ...d }) => { const i = new PLItem(d); i.uuidPack = `C.${p.name}.${i.id}`; return i; }); game.packs.set(`${m.ID}.${p.name}`, { getIndex: async () => docs.map(i => ({ uuid: i.uuid, name: i.name, type: i.type, system: i.system })), render() {} }); }
  return m;
}
/** Pulsa un botón de una tarjeta como el usuario actual, por la misma vía que en el chat. */
export async function pulsar(B, mensaje, accion, cual = 0) {
  const li = ver(B, mensaje);
  const b = li.querySelectorAll(`[data-plth="${accion}"]`)[cual];
  if (!b) throw new Error(`sin botón ${accion} para ${game.user.name}: ${[...li.querySelectorAll("[data-plth]")].map(x => x.dataset.plth)}`);
  b.dispatchEvent(new window.Event("click", { bubbles: true, cancelable: true }));
  await new Promise(r => setTimeout(r, 30));
}
export function ver(B, m) { const li = document.createElement("li"); li.innerHTML = m._source.content; B.prepararMensaje(m, li); return li; }
