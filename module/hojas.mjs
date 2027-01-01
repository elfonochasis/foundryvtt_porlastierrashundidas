/** Hojas de personaje, criatura y objeto. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { ACCIONES, atacar, atacarDos, ayudar, curar, describir, encajar, formulaDano, salvar, tirarAtributo } from "./tirada.mjs";
import { aprender, conjuroListo, lanzar } from "./magia.mjs";
import { derrochar, descansar, lealtad, nuevaAventura, subirNivel } from "./descanso.mjs";
import { Creacion } from "./creacion.mjs";
import { botonesMuerte } from "./documentos.mjs";
import { textoDelManual } from "./manual.mjs";
import { avisa, campo, confirma, esc, miPersonaje, nota, numero, objetivos, pregunta, tira } from "./tarjetas.mjs";

import { delFormulario, listaViva } from "./guardado.mjs";
const { ID, RUTA, t, L } = C, S = R.signo;
const { HandlebarsApplicationMixin } = foundry.applications.api, { ActorSheetV2, ItemSheetV2 } = foundry.applications.sheets;
const enriquecer = (doc, v) => foundry.applications.ux.TextEditor.implementation.enrichHTML(v ?? "", { relativeTo: doc, secrets: doc.isOwner });
const lineas = l => l.map(([n, v]) => `${n} ${S(v)}`).join(", ");
export const modsTexto = m => Object.entries(m ?? {}).filter(([, v]) => v).map(([k, v]) => `${L(C.MODS[k])} ${S(v)}`).join(", ");
const EXTERNA = /assets\/iconos\/|mystery-man/;

async function elegirImagen() {
  if (!this.isEditable) return;
  return new (foundry.applications.apps.FilePicker.implementation)({ type: "image", current: this.document.img, callback: img => this.document.update({ img }) }).browse();
}
/** «-5» resta, «+5» suma y «5» fija. */
export function relativo(texto, actual) { const x = String(texto).trim().replace("−", "-"), n = Number(x); return x === "" || Number.isNaN(n) ? null : Math.trunc(/^[+-]/.test(x) ? actual + n : n); }

/** Foundry desactiva todos los botones de una hoja que no se puede editar, como las de un compendio: estos no cambian el documento. */
const libera = hoja => { for (const b of hoja.element.querySelectorAll('button:is([data-action="comprar"], [data-action="aprender"], [data-action="contar"], [data-action="abrir"], [data-action="ir"], [data-action="compendio"])')) b.disabled = false; };

class HojaActor extends HandlebarsApplicationMixin(ActorSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = {
    classes: [ID, "plth-hoja"], window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: {
      elegirImagen, editar() { this.edicion = !this.edicion; return this.render(); },
      abrir(ev, el) { return this.item(el)?.sheet.render({ force: true }); },
      async borrar(ev, el) { const i = this.item(el); if (i && (ev.shiftKey || i.type === "estado" || await confirma(t(`Eliminar ${i.name}`, `Delete ${i.name}`), t(`¿Eliminar «${esc(i.name)}» de ${esc(this.actor.name)}?`, `Delete “${esc(i.name)}” from ${esc(this.actor.name)}?`)))) return i.delete(); },
      async contar(ev, el) { const i = this.item(el); return nota(this.actor, { titulo: i.name, texto: textoPlano(textoDelManual(i) || i.system.descripcion), pag: i.system.pagina }); },
      quitarEstado(ev, el) { return this.actor.toggleStatusEffect(el.dataset.estado, { active: false }); }, ponerEstado(ev, el) { return this.actor.toggleStatusEffect(el.dataset.estado); },
      salvacion(ev, el) { return salvar(this.actor, el.dataset.k, { rapido: ev.shiftKey }); }, atributo(ev, el) { return tirarAtributo(this.actor, el.dataset.k, { rapido: ev.shiftKey }); },
      pg(ev, el) { return this.actor.cambiarPG(Number(el.dataset.d) * (ev.shiftKey ? 5 : 1)); },
      lanzar(ev, el) { return lanzar(this.actor, this.item(el), { rapido: ev.shiftKey }); }, compendio(ev, el) { return C.compendio(el.dataset.pack)?.render({ force: true }); }
    }
  };
  edicion = false;
  _toggleDisabled(d) { super._toggleDisabled(d); libera(this); }
  /** Un doble clic no tira, lanza ni gasta dos veces. */
  async _onFirstRender(c, o) {
    await super._onFirstRender(c, o); const una = "atributo salvacion habilidad atacar dosArmas lanzar usar dote descansar subir nuevo ayudar derrochar poder".split(" ");
    this.element.addEventListener("click", ev => { if (ev.detail > 1 && una.includes(ev.target.closest("[data-action]")?.dataset.action)) { ev.stopPropagation(); ev.preventDefault(); } }, true);
  }
  get actor() { return this.document; }
  item(el) { return this.actor.items.get(el.closest("[data-item-id]")?.dataset.itemId); }
  comun() {
    const a = this.actor;
    return { actor: a, s: a.system, fuente: a._source.system, edicion: this.isEditable && this.edicion, editable: this.isEditable, gm: game.user.isGM, muerto: a.statuses.has("dead"),
      condiciones: Object.entries(C.ESTADOS).map(([k, e]) => ({ k, n: L(e.n), img: C.icono(`est-${k}`), puesta: a.statuses.has(k) })), hayCondiciones: [...a.statuses].some(k => C.ESTADOS[k]),
      efectos: a.items.filter(i => i.type === "estado").map(i => ({ id: i.id, n: i.name, img: i.img, activo: i.system.activo, detalle: [modsTexto(i.system.mods), i.system.nota, ...Object.entries(i.system.sube).filter(([k]) => C.ATRIBUTOS[k]).map(([k, v]) => `${L(C.ATRIBUTOS[k])} ${S(v)}`), i.system.rondas !== null && t(`${i.system.rondas} rondas`, `${i.system.rondas} rounds`), i.system.aguante && t(`aguanta ${i.system.aguante}`, `${i.system.aguante} left`), i.system.una && t("una tirada", "one roll"), i.system.conc && t("concentración", "concentration"), i.system.duracion].filter(Boolean).join(", ") })) };
  }
  magias() {
    const a = this.actor, l = a.items.filter(i => i.type === "magia").sort((x, y) => x.system.nivel - y.system.nivel || x.name.localeCompare(y.name));
    return Object.entries({ truco: ["Trucos", "Cantrips"], conjuro: ["Conjuros", "Spells"], ritual: ["Rituales", "Rituals"] }).map(([k, n]) => ({ k, n: L(n), l: l.filter(i => i.system.tipo === k).map(i => ({ id: i.id, n: i.name, img: i.img, nivel: k === "ritual" ? i.system.nivel : "", at: i.system.atributo && L(C.ABREV[i.system.atributo]), detalle: [i.system.alcance && L(C.ALCANCES[i.system.alcance]), i.system.duracion, i.system.salva && t("salvación", "save"), i.system.bono && S(i.system.bono), !i.system.aprendida && t("sin aprender", "unlearned"), i.system.innata && t("innata", "innate")].filter(Boolean).join(", "), texto: textoPlano(i.system.descripcion), gastado: k === "conjuro" && !conjuroListo(a, i) })) })).filter(g => g.l.length);
  }
  async _onRender(ctx, o) {
    await super._onRender(ctx, o);
    const html = this.element;
    html.querySelectorAll("[data-campo]").forEach(el => el.addEventListener("change", ev => { ev.stopPropagation(); this.item(el)?.update({ [el.dataset.campo]: el.type === "checkbox" ? el.checked : el.type === "number" ? Math.trunc(Number(el.value)) || 0 : el.value }); }));
    html.querySelectorAll("[data-relativo]").forEach(el => el.addEventListener("change", async ev => {
      ev.stopPropagation(); const ruta = el.dataset.relativo, actual = foundry.utils.getProperty(this.actor, ruta), n = relativo(el.value, actual);
      if (n !== null) { if (ruta === "system.pg.value") await this.actor.cambiarPG(n - actual); else await this.actor.update({ [ruta]: Math.max(0, n) }); }
      return this.render();
    }));
    html.querySelectorAll("[data-item-id][draggable='true']").forEach(el => el.addEventListener("dragstart", ev => { const i = this.item(el); if (i) { ev.stopPropagation(); ev.dataTransfer.setData("text/plain", JSON.stringify(i.toDragData())); } }));
    // La marea parte de donde estaba: Foundry repinta la hoja entera.
    const mar = html.querySelector(".plth-mar"), antes = this.marea; this.marea = ctx.marea;
    if (mar && antes !== undefined && antes !== ctx.marea) { mar.style.setProperty("--marea", antes); mar.getBoundingClientRect(); mar.style.setProperty("--marea", ctx.marea); }
  }
}
export const textoPlano = h => String(h ?? "").replace(/<\/p>\s*<p>/g, " ").replace(/<[^>]+>/g, "").trim();
/** Altura del mar, de 0 a 1: en calma con todos los PG, al cuello a 0 y por encima de todo a -10. */
export const marea = (v, max) => (v > 0 ? 0.12 + 0.58 * (1 - Math.min(1, v / max)) : 0.72 + 0.28 * Math.min(1, -v / 10));

const NUEVOS = { habilidad: ["Habilidad nueva", "New skill"], arma: ["Arma nueva", "New weapon"], armadura: ["Armadura nueva", "New armour"], equipo: ["Objeto nuevo", "New item"], magia: ["Magia nueva", "New magic"], dote: ["Dote nueva", "New trait"], treta: ["Treta nueva", "New knack"], aliado: ["Aliado nuevo", "New ally"], estado: ["Efecto nuevo", "New effect"] };
const crearItem = (a, tipo) => a.createEmbeddedDocuments("Item", [{ name: L(NUEVOS[tipo]), type: tipo }]).then(([i]) => i.sheet.render({ force: true }));

export class HojaPersonaje extends HojaActor {
  static DEFAULT_OPTIONS = {
    classes: ["plth-personaje"], position: { width: 960, height: 900 },
    actions: {
      crear() { return new Creacion(this.actor).render({ force: true }); }, nuevo(ev, el) { return crearItem(this.actor, el.dataset.tipo); },
      ir(ev, el) { this.element.querySelector(`[data-seccion="${el.dataset.a}"]`)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); },
      habilidad(ev, el) { return elegirAtributo(this.actor, this.item(el)); }, ayudar() { return ayudar(this.actor); },
      atacar(ev, el) { return atacar(this.actor, this.item(el) ?? null, { rapido: ev.shiftKey }); }, dosArmas() { return atacarDos(this.actor); },
      parada() { return this.actor.update({ "system.parada": !this.actor.system.parada }); }, async impulso() { const l = this.actor.items.filter(i => i.type === "arma" && i.system.puesta); if (l.length < 2 && !(l[0]?.system.cantidad > 1)) return avisa(t("Empuña dos armas.", "Wield two weapons.")); return this.actor.ponEstado({ type: "estado", name: t("Dos armas: +1 al ataque", "Two weapons: +1 to hit"), img: C.icono("tipo-arma"), system: { mods: { ataque: 1 }, una: true, pagina: 48 } }); },
      postura(ev, el) { return postura(this.actor, el.dataset.k); },
      poner(ev, el) { const i = this.item(el); return i.update({ "system.puesta": !i.system.puesta }); },
      usar(ev, el) { return usar(this.actor, this.item(el)); }, dote(ev, el) { return usarDote(this.actor, this.item(el)); },
      fortuna(ev, el) { const n = Number(el.dataset.n), f = this.actor.system.fortuna.value; return this.actor.update({ "system.fortuna.value": n === f ? n - 1 : n }); },
      conjuro(ev, el) { const n = Number(el.dataset.n), u = this.actor.system.conjuros.max - this.actor.system.conjuros.usados; return this.actor.update({ "system.conjuros.usados": this.actor.system.conjuros.max - (n === u ? n - 1 : n) }); },
      muerte(ev, el) { return ACCIONES[el.dataset.que]({ uuid: this.actor.uuid }); }, sentir() { return nota(this.actor, { titulo: L(C.RASGOS.sentir.n), texto: t(`${this.actor.name} se concentra unos minutos para saber si hay magia.`, `${this.actor.name} concentrates for a few minutes to sense magic.`), pag: 15 }); },
      descansar() { return descansar(this.actor); }, subir() { return subirNivel(this.actor); }, aventura() { return nuevaAventura(this.actor); }, derrochar() { return derrochar(this.actor); }, lealtad(ev, el) { return lealtad(this.actor, this.item(el)); },
      async pagarEmpleados() { const l = this.actor.items.filter(i => i.type === "aliado" && i.system.coste), n = l.reduce((x, i) => x + i.system.coste, 0), v = await pregunta({ titulo: t("Pagar a los empleados", "Pay the hirelings"), ok: t("Pagar", "Pay"), icono: "fa-solid fa-coins", contenido: `<p>${l.map(i => esc(i.name)).join(", ")}: ${R.precio(n)} ${t("al día", "per day")}.</p>${campo(t("Días", "Days"), numero("d", 1, 'min="1"'))}` }); if (!v) return; const d = Math.max(1, Math.trunc(Number(v.d)) || 1), b = R.pagar(this.actor.system.monedas, n * d); if (!b) return avisa(t("No le llega el dinero.", "Not enough money.")); await this.actor.update({ "system.monedas": b }); return nota(this.actor, { titulo: t("Salarios", "Wages"), texto: t(`${this.actor.name} paga ${R.precio(n * d)} por ${d} días.`, `${this.actor.name} pays ${R.precio(n * d)} for ${d} days.`), pag: 25 }); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/personaje.hbs`, scrollable: [""] } };

  async _prepareContext(o) {
    const ctx = Object.assign(await super._prepareContext(o), this.comun()), a = this.actor, s = a.system, c = s.tabla, alto = C.ajuste("tirarAlto"), dos = C.ajuste("dosArmas");
    const de = (tipo, f = () => true) => a.items.filter(i => i.type === tipo && f(i)).sort((x, y) => (x.sort ?? 0) - (y.sort ?? 0) || x.name.localeCompare(y.name));
    const fila = i => ({ id: i.id, n: i.name, img: i.img, s: i.system, tipo: i.type, texto: textoPlano(i.system.descripcion), mods: modsTexto(i.system.mods) });
    const armas = [...de("arma").map(i => { const w = describir(a, i); return { ...fila(i), bono: S(R.suma(w.partes)), partes: lineas(w.partes), dano: formulaDano(w), detalle: [w.alcance && w.distancia ? `${w.alcance} ${t("yardas", "yards")}` : "", w.manos === 2 ? t("dos manos", "two hands") : "", i.system.nota].filter(Boolean).join(", ") }; }).sort((x, y) => y.s.puesta - x.s.puesta)], punos = describir(a, null);
    const oculta = EXTERNA.test(a.img), m = marea(s.pg.value, s.pg.max);
    return Object.assign(ctx, {
      marea: m, bajo: s.pg.value <= 0, retrato: a.img, glifo: oculta, clase: L(c.n), dg: c.dg, subtitulo: [s.clase ? L(c.n) : t("Sin clase", "No class"), t(`nivel ${s.nivel}`, `level ${s.nivel}`), s.arcano && t("arcano", "arcane one"), L(C.ALINEAMIENTOS[s.alineamiento])?.toLowerCase()].filter(Boolean).join(", "), lealtad: s.lealtad ? L(C.LEALTADES[s.lealtad]) : "",
      sinCrear: !s.creado && this.isEditable, moribundo: s.pg.value <= 0 && !ctx.muerto, estable: a.statuses.has("estable"), muerte: botonesMuerte(a).filter(Boolean).map(b => ({ que: b.accion, icono: b.icono, texto: b.texto })),
      atributos: Object.entries(C.ATRIBUTOS).map(([k, n]) => ({ k, n: L(n), a: L(C.ABREV[k]), pista: L(C.PISTAS[k]), img: C.icono(`at-${k}`), valor: s.at[k].valor, base: a._source.system.atributos[k], mod: S(s.at[k].mod), cambiado: s.at[k].valor !== a._source.system.atributos[k] })), alto,
      salvaciones: Object.entries(C.ajuste("salvacionesSimples") ? C.SIMPLES : C.SALVACIONES).map(([k, n]) => ({ k, n: L(n), v: Math.max(1, s.salvaciones[k] - R.suma(s.partesSalvacion)), detalle: s.partesSalvacion.length ? `${s.salvaciones[k]} (${lineas(s.partesSalvacion)})` : "" })),
      ca: { ...s.ca, partes: `10${s.ca.partes.map(([n, v]) => `, ${n} ${S(v)}`).join("")}` }, ini: { v: S(s.iniciativa), partes: lineas(s.partesIniciativa) }, cc: S(s.ataque.cc), dist: S(s.ataque.dist), base: S(s.ataque.base),
      rombos: Array.from({ length: Math.min(200, s.fortuna.max) }, (_, i) => ({ n: i + 1, lleno: i < s.fortuna.value })), velas: Array.from({ length: Math.min(20, s.conjuros.max) }, (_, i) => ({ n: i + 1, lleno: i < s.conjuros.quedan })),
      habilidades: de("habilidad").map(i => ({ ...fila(i), bono: S(2 * i.system.rango) })).sort((x, y) => x.n.localeCompare(y.n)),
      posturas: C.ajuste("posturas") ? Object.entries(C.POSTURAS).map(([k, p]) => ({ k, n: L(p.n), t: L(p.t), img: C.icono(`pos-${k}`), puesta: s.postura === k })) : null, dosAtaques: dos === "ataques", versatil: dos === "versatilidad",
      armas, punos: { bono: S(R.suma(punos.partes)), dano: formulaDano(punos) }, protecciones: de("armadura").map(i => ({ ...fila(i), valor: S(i.system.ca + i.system.magia) })), pesoMax: L(C.PESOS[s.pesoMax]).toLowerCase(),
      grupos: this.magias(), sentir: c.rasgos.includes("sentir"), esMago: s.magico, agotado: a.statuses.has("agotado"),
      rasgos: c.rasgos.filter(k => k !== "conjuros").concat(s.arcano ? ["arcano"] : []).map(k => ({ n: L(C.RASGOS[k].n), t: L(C.RASGOS[k].t), img: C.icono(`rasgo-${k}`) })), tretas: de("treta").map(fila), dotes: de("dote").map(i => ({ ...fila(i), usable: !!(i.system.fortuna || i.system.dia || i.system.conmuta || i.system.datos.umbral || i.system.datos.ataque || i.system.datos.cura), coste: i.system.fortuna ? t("fortuna", "fortune") : i.system.dia ? t(`${i.system.dia - i.system.usos} hoy`, `${i.system.dia - i.system.usos} today`) : i.system.conmuta ? (i.system.activa ? t("activa", "active") : t("inactiva", "inactive")) : "" })),
      equipo: de("equipo").map(i => ({ ...fila(i), usable: !!(i.system.usar || i.system.consumible || i.system.efecto?.mods), ponible: i.system.magico && !!(i.system.mods && Object.values(i.system.mods).some(Boolean) || i.system.circ.length || i.system.fuego || i.system.penalSalva) })), aliados: de("aliado").map(i => ({ ...fila(i), coste: i.system.coste ? `${R.precio(i.system.coste)} ${t("al día", "per day")}` : "" })), cuentaAliados: a.items.filter(i => i.type === "aliado" && i.system.aliado).length, hayEmpleados: a.items.some(i => i.type === "aliado" && i.system.coste),
      idiomasPista: s.idiomasExtra ? t(`Habla la lengua común, la suya y ${s.idiomasExtra} más.`, `Speaks the common tongue, their own and ${s.idiomasExtra} more.`) : t("Habla la lengua común y la suya.", "Speaks the common tongue and their own."), px: { v: s.px, sig: s.sig, pct: s.pctPx },
      opClase: { ...C.opciones(C.CLASES), medida: t("A medida (pág. 49)", "Custom (p. 49)") }, opAl: C.opciones(C.ALINEAMIENTOS), opLe: C.opciones(C.LEALTADES), ajustes: Object.entries(C.MODS).map(([k, n]) => ({ k, n: L(n), v: a._source.system.ajustes[k] })), medida: s.clase === "medida", opDg: C.DADOS, opPeso: C.opciones(C.PESOS), opTabla: C.opciones(Object.fromEntries(["guerrero", "picaro", "mago"].map(k => [k, C.CLASES[k]]))), rasgosMedida: [...Object.entries(C.RASGOS).filter(([k]) => k !== "arcano"), ...Object.entries(C.MAGIAS)].map(([k, x]) => ({ k, n: L(x.n ?? x), v: s.medida[k] })),
      monedas: Object.entries({ oro: ["oro", "gold"], plata: ["plata", "silver"], cobre: ["cobre", "copper"] }).map(([k, n]) => ({ k, n: L(n), v: s.monedas[k] })), tiposNuevos: ["arma", "armadura", "magia", "dote", "treta", "estado"].map(k => ({ k, n: L(C.TIPOS[k]) })), notasHTML: await enriquecer(a, s.notas)
    });
  }
  /** Las cosas iguales se amontonan, y la magia de su clase se puede aprender. */
  async _onDropItem(ev, item) {
    if (item.parent === this.actor || !this.isEditable) return super._onDropItem(ev, item);
    if (item.type === "equipo") { const ya = this.actor.items.find(i => i.type === "equipo" && i.name === item.name && !i.system.magico); if (ya) return ya.update({ "system.cantidad": ya.system.cantidad + item.system.cantidad }); }
    if (item.type === "habilidad") { const ya = this.actor.items.find(i => i.type === "habilidad" && i.name === item.name); if (ya) return ya.update({ "system.rango": ya.system.rango + 1 }); }
    if (item.type === "magia" && this.actor.system.creado && this.actor.system.tabla.magia.includes(item.system.tipo)) {
      const v = await pregunta({ titulo: item.name, ok: t("Seguir", "Go on"), contenido: `<p>${t("¿Cómo llega a su libro?", "How does it enter the book?")}</p>${campo(t("Forma", "Way"), `<select name="c"><option value="estudia">${t("Estudia y tira Inteligencia", "Studies and rolls Intelligence")}</option><option value="ya">${t("Ya lo conoce", "Already knows it")}</option>${item.system.tipo === "ritual" ? `<option value="texto">${t("Solo tiene el texto, sin aprender", "Has the text only, unlearned")}</option>` : ""}</select>`)}` });
      if (!v) return null; if (v.c === "estudia") return aprender(this.actor, item);
      const d = item.toObject(); delete d._id; d.system.aprendida = v.c === "ya"; return this.actor.createEmbeddedDocuments("Item", [d]);
    }
    if (item.type === "magia") { const d = item.toObject(); delete d._id; d.system.innata = true; return this.actor.createEmbeddedDocuments("Item", [d]); }
    return super._onDropItem(ev, item);
  }
}
async function elegirAtributo(a, i) {
  const v = await pregunta({ titulo: i.name, ok: t("Seguir", "Go on"), contenido: `<p>${t("¿Con qué atributo?", "With which ability?")}</p><div class="plth-elige">${Object.entries(C.ATRIBUTOS).map(([k, n], x) => `<label><input type="radio" name="at" value="${k}" ${x ? "" : "checked"}><span>${L(n)}</span></label>`).join("")}</div>` });
  return v ? tirarAtributo(a, v.at, { habilidad: i.name }) : null;
}
async function postura(a, k) {
  await a.update({ "system.postura": k }); if (k === "normal") return;
  const p = C.POSTURAS[k];
  if (k !== "mando") return nota(a, { titulo: t(`Postura ${L(p.n).toLowerCase()}`, `${L(p.n)} stance`), texto: L(p.t) + ".", pag: 48 });
  return tirarAtributo(a, "car", { titulo: t("Postura de mando", "Commanding stance"), sugiere: ["mando"], tras: ["mando", {}], pag: 48 });
}
/** Usa un objeto: cura, pone su efecto y se gasta. */
async function usar(a, i) {
  const s = i.system; if (s.consumible) { if (s.cantidad < 1) return avisa(t(`No le queda ${i.name}.`, `No ${i.name} left.`)); await i.update({ "system.cantidad": s.cantidad - 1 }); }
  if (s.usar) return curar(a, s.usar, i.name, { pag: s.pagina });
  if (s.efecto?.mods) { const e = s.efecto; await a.ponEstado({ type: "estado", name: i.name, img: i.img, system: { mods: { ...e.mods }, fija: e.fija ?? {}, sube: {}, rondas: e.r ? Number(e.r) : null, nota: textoPlano(s.descripcion), pagina: s.pagina } }); }
  return nota(a, { titulo: i.name, texto: textoPlano(s.descripcion), pag: s.pagina });
}
async function usarDote(a, i) {
  const s = i.system, d = s.datos;
  if (s.conmuta) return i.update({ "system.activa": !s.activa });
  if (s.fortuna && !await a.gastarFortuna()) return avisa(t("No le queda fortuna.", "No fortune left."));
  if (s.dia) { if (s.usos >= s.dia) return avisa(t(`${i.name} ya se ha usado hoy.`, `${i.name} has been used today.`)); await i.update({ "system.usos": s.usos + 1 }); }
  const lineasD = [s.fortuna && t(`Le quedan ${a.system.fortuna.value} de fortuna.`, `${a.system.fortuna.value} fortune left.`)], rolls = []; let clase = "", resultado = "", botones = [];
  if (d.umbral) { const r = await tira(d.umbral[0]); rolls.push(r); const ok = r.total <= d.umbral[1]; clase = ok ? "exito" : "fallo"; resultado = `${r.total}: ${ok ? t("sí", "yes") : t("no", "no")}`; }
  if (d.ataque) return atacar(a, { name: i.name, type: "arma", system: { dano: d.ataque.replace("@nivel", a.system.nivel), distancia: false, clave: "", ataque: 0, danoExtra: 0, multiplica: 1, alcance: 0 } });
  if (d.cura) { if (!d.aOtro) return curar(a, d.cura, i.name, { pag: s.pagina }); botones = [{ accion: "curar", formula: d.cura, titulo: i.name, pag: s.pagina, icono: "fa-solid fa-heart-pulse", texto: t("Curar al marcado", "Heal the target") }]; }
  if (d.efecto) botones.push({ accion: "poner", una: false, icono: "fa-solid fa-wand-sparkles", texto: t("Aplicar a los marcados", "Apply to targets"), item: { type: "estado", name: i.name, img: i.img, system: { mods: d.efecto.mods, rondas: d.efecto.r ? Number(d.efecto.r) : null, pagina: s.pagina } } });
  return nota(a, { titulo: i.name, texto: textoPlano(s.descripcion), lineas: lineasD, clase, resultado, botones, pag: s.pagina }, { rolls });
}

export class HojaCriatura extends HojaActor {
  static DEFAULT_OPTIONS = {
    classes: ["plth-criatura"], position: { width: 640, height: 760 },
    actions: {
      atacar(ev, el) { return atacar(this.actor, this.item(el) ?? this.actor.system.ataques[Number(el.dataset.i)], { rapido: ev.shiftKey }); },
      poder(ev, el) { return poder(this.actor, this.actor.system.poderes[Number(el.dataset.i)]); },
      async mas(ev, el) { const k = el.dataset.lista, l = listaViva(this, `system.${k}`); l.push(k === "ataques" ? { n: t("Ataque", "Attack"), dano: "1d6" } : { n: t("Poder", "Power") }); return this.actor.update({ [`system.${k}`]: l }); },
      async menos(ev, el) { const k = el.dataset.lista, l = listaViva(this, `system.${k}`); l.splice(Number(el.dataset.i), 1); return this.actor.update({ [`system.${k}`]: l }); },
      async tirarPG() { const r = await tira(this.actor.system.dg); await this.actor.update({ "system.pg": { value: Math.max(1, r.total), max: Math.max(1, r.total) } }); }, golpear() { return pregunta({ titulo: t(`Daño a ${this.actor.name}`, `Damage ${this.actor.name}`), contenido: campo(t("Puntos", "Points"), numero("n", 1, 'min="0"')) }).then(v => v && encajar(this.actor, Math.max(0, Math.trunc(Number(v.n)) || 0))); }
    }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/criatura.hbs`, scrollable: [""] } };
  async _prepareContext(o) {
    const ctx = Object.assign(await super._prepareContext(o), this.comun()), a = this.actor, s = a.system, bruto = a.toObject().system;
    return Object.assign(ctx, {
      marea: marea(s.pg.value, s.pg.max), al: L(C.ALINEAMIENTOS_CRIATURA[s.alineamiento]), opAl: C.opciones(C.ALINEAMIENTOS_CRIATURA), ini: S(s.iniciativa), glifo: EXTERNA.test(a.img),
      ataques: s.ataques.map((x, i) => ({ ...x, i, bono: S(s.ataqueTotal), detalle: [x.veces > 1 && t(`${x.veces} por ronda`, `${x.veces} per round`), x.distancia && t("a distancia", "ranged")].filter(Boolean).join(", ") })), armas: a.items.filter(i => i.type === "arma").map(i => ({ id: i.id, n: i.name, img: i.img, bono: S(s.ataqueTotal + i.system.ataque), dano: i.system.dano })),
      poderes: s.poderes.map((x, i) => ({ ...x, i, activo: !!(x.salva || x.dano), sal: x.salva ? L(C.SALVACIONES[x.salva]) : "" })), bruto, opSalva: { "": t("Sin salvación", "No save"), ...C.opciones(C.SALVACIONES) },
      salvaciones: Object.entries(C.ajuste("salvacionesSimples") ? C.SIMPLES : C.SALVACIONES).map(([k, n]) => ({ k, n: L(n), v: Math.max(1, s.salvaciones[k] - R.suma(s.partesSalvacion)) })), grupos: this.magias(), manual: await enriquecer(a, textoDelManual(a)), notasHTML: await enriquecer(a, s.notas)
    });
  }
}
/** Un poder con salvación: pide la tirada a los marcados y aplica el daño, o la mitad. */
async function poder(a, p) {
  const rolls = []; let dano = 0;
  if (p.dano) { const r = await tira(p.dano, a.getRollData()); rolls.push(r); dano = r.total; }
  const l = objetivos(), titulo = `${p.n}: ${L(C.SALVACIONES[p.salva])}`, base = { accion: "salvar", k: p.salva, titulo, partes: [], tras: ["resistir", { dano, mitad: p.m }], icono: "fa-solid fa-shield" };
  return nota(a, { titulo: p.n, texto: p.t, lineas: [dano && `<b class="plth-dano">${dano}</b> ${t("de daño", "damage")} <small>${p.dano}</small>`], pag: a.system.pagina, botones: !p.salva ? [] : l.length ? l.map(x => ({ ...base, para: "dueno", uuid: x.uuid, texto: `${L(C.SALVACIONES[p.salva])}: ${x.name}` })) : [{ ...base, una: false, texto: L(C.SALVACIONES[p.salva]) }] }, { rolls });
}

/** Compra desde un compendio o el directorio: descuenta el precio; los servicios solo se pagan. */
async function comprar() {
  const a = miPersonaje(), i = this.item; if (!a) return avisa(t("Selecciona la ficha de quien compra.", "Select the token of the buyer."));
  const v = await pregunta({ titulo: t(`Comprar ${i.name}`, `Buy ${i.name}`), ok: t("Pagar", "Pay"), icono: "fa-solid fa-coins", contenido: `<p>${t(`${esc(a.name)} tiene ${R.precio(R.enCobres(a.system.monedas))}. Cuesta ${R.precio(i.system.precio)}.`, `${esc(a.name)} has ${R.precio(R.enCobres(a.system.monedas))}. It costs ${R.precio(i.system.precio)}.`)}</p>${campo(t("Cuántos", "How many"), numero("n", 1, 'min="1"'))}` });
  if (!v) return null;
  const n = Math.max(1, Math.trunc(Number(v.n)) || 1), bolsa = R.pagar(a.system.monedas, i.system.precio * n); if (!bolsa) return avisa(t("No le llega el dinero.", "Not enough money."));
  await a.update({ "system.monedas": bolsa });
  if (!i.system.servicio) { const d = i.toObject(), c = (d.system.cantidad || 1) * n, ya = i.type === "equipo" && a.items.find(x => x.type === "equipo" && x.name === i.name); delete d._id; if (ya) await ya.update({ "system.cantidad": ya.system.cantidad + c }); else await a.createEmbeddedDocuments("Item", [{ ...d, system: { ...d.system, cantidad: c } }]); }
  return nota(a, { titulo: t("Compra", "Purchase"), texto: t(`${a.name} paga ${R.precio(i.system.precio * n)} por ${i.name}${n > 1 ? ` ×${n}` : ""}.`, `${a.name} pays ${R.precio(i.system.precio * n)} for ${i.name}${n > 1 ? ` ×${n}` : ""}.`), pag: i.system.pagina });
}
export class HojaObjeto extends HandlebarsApplicationMixin(ItemSheetV2) {
  /** Lo que el esquema rechazaría se ajusta o se queda como estaba: un solo valor malo no puede dejar la hoja sin guardar. */
  _processFormData(ev, form, fd) { return delFormulario(this, super._processFormData(ev, form, fd)); }
  static DEFAULT_OPTIONS = {
    classes: [ID, "plth-objeto"], position: { width: 560, height: 640 }, window: { resizable: true }, form: { submitOnChange: true, closeOnSubmit: false },
    actions: { elegirImagen, comprar, aprender() { const a = miPersonaje(); return a ? aprender(a, this.item) : avisa(t("Selecciona la ficha de tu personaje.", "Select your character's token.")); }, contar() { return nota(this.item.actor, { titulo: this.item.name, texto: textoPlano(textoDelManual(this.item) || this.item.system.descripcion), pag: this.item.system.pagina }); },
      circMas() { const l = listaViva(this, "system.circ"); return this.item.update({ "system.circ": [...l, { n: "", v: 1, en: "atributos" }] }); }, circMenos(ev, el) { const l = listaViva(this, "system.circ"); l.splice(Number(el.dataset.i), 1); return this.item.update({ "system.circ": l }); } }
  };
  static PARTS = { hoja: { template: `${RUTA}/templates/objeto.hbs`, scrollable: [""] } };
  _toggleDisabled(d) { super._toggleDisabled(d); libera(this); }
  async _prepareContext(o) {
    const ctx = await super._prepareContext(o), i = this.item, s = i.system, y = i.type, precio = "precio" in s;
    return Object.assign(ctx, {
      item: i, s, fuente: i._source.system, editable: this.isEditable, tipo: L(C.TIPOS[y]), es: { [y]: true, cosa: precio, fisico: ["arma", "armadura", "equipo"].includes(y) }, precio: precio && s.precio ? R.precio(s.precio) : "", compra: precio && s.precio > 0 && !i.actor, aprende: y === "magia" && !i.actor,
      op: { magias: C.opciones(C.MAGIAS), alcances: C.opciones(C.ALCANCES), ats: { "": "-", int: L(C.ATRIBUTOS.int), sab: L(C.ATRIBUTOS.sab), car: L(C.ATRIBUTOS.car) }, armas: { "": "-", ...C.opciones(C.ARMAS_TIPO) }, pesos: C.opciones(C.PESOS), grupos: C.opciones(C.GRUPOS_DOTE), estados: { "": "-", ...C.opciones(C.ESTADOS) }, habs: { "": t("Propia", "Your own"), ...C.opciones(C.HABILIDADES) }, en: { atributos: t("Atributos", "Abilities"), ...C.opciones(C.ATRIBUTOS), salvaciones: t("Salvaciones", "Saves"), ataque: t("Ataque", "Attack"), magia: t("Magia", "Magic") }, manos: { 1: "1", 2: "2" } },
      mods: s.mods ? Object.entries(C.MODS).map(([k, n]) => ({ k, n: L(n), v: i._source.system.mods[k] })) : null, circ: s.circ ? i._source.system.circ.map((c, n) => ({ ...c, i: n })) : null, resumen: [modsTexto(s.mods), ...(s.circ ?? []).map(c => `${c.n} ${S(c.v)}`)].filter(Boolean).join(", "),
      descHTML: await enriquecer(i, s.descripcion), manual: await enriquecer(i, textoDelManual(i)), opciones: (s.datos?.o ?? []).map(([n, v]) => `${L(n)}: ${S(v)}`)
    });
  }
}
