import * as C from "./module/config.mjs";
import { CriaturaData, ITEMS, PersonajeData } from "./module/datos.mjs";
import { alCambiarCombate, PLActor, PLCombat, PLItem } from "./module/documentos.mjs";
import { ACCIONES, alCrearMensaje, alRecibir, atacar, ayudar, prepararMensaje, salvar, tirarAtributo } from "./module/tirada.mjs";
import { lanzar } from "./module/magia.mjs";
import { descansar } from "./module/descanso.mjs";
import { Creacion, regalo } from "./module/creacion.mjs";
import { HojaCriatura, HojaObjeto, HojaPersonaje } from "./module/hojas.mjs";
import { abrirMesa, refrescarMesa } from "./module/mesa.mjs";
import { cargarTextos, importarManual } from "./module/manual.mjs";
import { avisa, miPersonaje } from "./module/tarjetas.mjs";
import { registrarSoporte } from "./module/soporte.mjs";
import { D } from "./module/i18n.mjs";

const { ID, RUTA, t } = C;
registrarSoporte({ id: ID, tipo: "system", titulo: D("porlastierrashundidas.Datos._.PorLasTierrasHundidas", "Por las Tierras Hundidas"), repo: "https://github.com/elfonochasis/foundryvtt_porlastierrashundidas" });
ACCIONES.regalo = regalo;

Hooks.once("init", () => {
  game.tierrashundidas = { config: C, tirarAtributo, salvar, atacar, lanzar, descansar, ayudar, abrirMesa, crear: a => new Creacion(a).render({ force: true }), macro };
  CONFIG.Actor.documentClass = PLActor; CONFIG.Item.documentClass = PLItem; CONFIG.Combat.documentClass = PLCombat;
  Object.assign(CONFIG.Actor.dataModels, { personaje: PersonajeData, criatura: CriaturaData });
  Object.assign(CONFIG.Item.dataModels, ITEMS);
  CONFIG.Actor.trackableAttributes = { personaje: { bar: ["pg"], value: ["ca.total", "fortuna.value", "px", "iniciativa"] }, criatura: { bar: ["pg"], value: ["caTotal", "px", "iniciativa"] } };

  // Estados propios más «muerto». v13 los guarda en una lista y v14, por clave.
  const propios = Object.keys(C.ESTADOS).map(id => ({ id, name: `PLTH.estado.${id}`, img: C.icono(`est-${id}`) }));
  if (Array.isArray(CONFIG.statusEffects)) CONFIG.statusEffects = [...CONFIG.statusEffects.filter(e => e.id === "dead"), ...propios];
  else { for (const k of Object.keys(CONFIG.statusEffects)) if (k !== "dead") delete CONFIG.statusEffects[k]; for (const e of propios) CONFIG.statusEffects[e.id] = e; }
  Object.assign(CONFIG.specialStatusEffects ??= {}, { INVISIBLE: "invisible", BLIND: "cegado" });

  const { DocumentSheetConfig } = foundry.applications.apps, hoja = (doc, clase, types, label) => DocumentSheetConfig.registerSheet(doc, ID, clase, { types, makeDefault: true, label });
  hoja(Actor, HojaPersonaje, ["personaje"], "PLTH.hoja.personaje"); hoja(Actor, HojaCriatura, ["criatura"], "PLTH.hoja.criatura"); hoja(Item, HojaObjeto, Object.keys(ITEMS), "PLTH.hoja.objeto");

  const ajuste = (k, x) => game.settings.register(ID, k, { scope: "world", config: true, name: `PLTH.ajuste.${k}.n`, hint: `PLTH.ajuste.${k}.h`, onChange: repinta, ...x }), si = d => ({ type: Boolean, default: d }), op = (d, ...l) => ({ type: String, default: d, choices: Object.fromEntries(l.map(k => [k, `PLTH.op.${k}`])) });
  ajuste("danoAutomatico", si(true)); ajuste("tirarPG", si(false)); ajuste("fortuna", op("repetir", "repetir", "mas5", "ambas"));
  for (const k of ["dotes", "posturas", "salvacionesSimples", "tirarAlto", "mejoras"]) ajuste(k, si(false));
  ajuste("dosArmas", op("no", "no", "ataques", "versatilidad"));
  game.settings.register(ID, "textos", { scope: "world", config: false, type: Number, default: 0 });
  game.settings.register(ID, "batalla", { scope: "world", config: false, type: Object, default: {} });
  game.settings.registerMenu(ID, "importarManual", { name: "PLTH.importar.n", label: "PLTH.importar.l", hint: "PLTH.importar.h", icon: "fa-solid fa-book-open", restricted: true, type: class extends foundry.applications.api.ApplicationV2 { async render() { importarManual(); return this; } } });
  Handlebars.registerHelper("plt", (es, en) => t(es, en));
  return foundry.applications.handlebars.loadTemplates(["parte-estados", "parte-magias"].map(n => `${RUTA}/templates/${n}.hbs`));
});
/** Cambiar una regla opcional recalcula a todos. */
function repinta() { if (!game.ready) return; for (const a of game.actors) { a.prepareData(); if (a.sheet?.rendered) a.sheet.render(); } refrescarMesa(); }

Hooks.once("setup", () => {
  // Cada compendio viene en español y en inglés: se esconde el de la otra lengua.
  for (const p of game.packs) if (p.metadata.packageName === ID && p.metadata.name.endsWith("-en") !== C.enIngles()) Object.defineProperty(p, "visible", { get: () => false, configurable: true });
});
Hooks.once("ready", async () => {
  game.socket.on(`system.${ID}`, alRecibir); await cargarTextos();
});
Hooks.on("renderChatMessageHTML", prepararMensaje);
Hooks.on("createChatMessage", alCrearMensaje);
Hooks.on("updateCombat", alCambiarCombate);
/** La iniciativa es fija: quien entra en combate ya la tiene. */
Hooks.on("createCombatant", (c, o, usuario) => { if (usuario === game.user.id && c.initiative === null && c.actor) c.update({ initiative: c.actor.system.iniciativa }); });
for (const h of ["updateActor", "createActor", "deleteActor", "createItem", "deleteItem", "updateCombat"]) Hooks.on(h, refrescarMesa);
Hooks.on("createToken", async (ficha, o, usuario) => { const a = ficha.actor; if (usuario !== game.user.id || a?.type !== "criatura" || ficha.actorLink || !C.ajuste("tirarPG")) return; const r = await new Roll(a.system.dg).evaluate(), n = Math.max(1, r.total); await a.update({ "system.pg": { value: n, max: n } }); });

Hooks.on("getSceneControlButtons", controles => {
  const h = controles.tokens?.tools; if (!h) return;
  const boton = (name, title, icon, order, visible, onChange) => { h[name] = { name, title, icon, order, button: true, visible, onChange }; }, mio = f => () => { const a = miPersonaje(); return a ? f(a) : avisa(t("Selecciona la ficha de tu personaje.", "Select your character's token.")); };
  boton("plthMesa", t("Mesa del director", "GM's table"), "fa-solid fa-compass", 90, game.user.isGM, () => abrirMesa());
  boton("plthAyudar", t("Ayudar a un compañero", "Help a companion"), "fa-solid fa-hands-helping", 91, true, mio(a => ayudar(a)));
  boton("plthDescansar", t("Descansar", "Rest"), "fa-solid fa-bed", 92, true, mio(a => descansar(a)));
});

/** Usa un objeto desde la barra de macros. */
function macro(tipo, nombre) {
  const a = miPersonaje(); if (!a) return avisa(t("Selecciona la ficha de tu personaje.", "Select your character's token."));
  const i = a.items.find(x => x.type === tipo && x.name === nombre); if (!i) return avisa(t(`${a.name} no tiene «${nombre}».`, `${a.name} does not have “${nombre}”.`));
  return tipo === "arma" ? atacar(a, i) : tipo === "magia" ? lanzar(a, i) : i.sheet.render({ force: true });
}
Hooks.on("hotbarDrop", (barra, datos, hueco) => {
  const item = datos.type === "Item" ? fromUuidSync(datos.uuid) : null; if (!item?.actor) return;
  Macro.implementation.create({ name: item.name, type: "script", img: item.img, command: `game.tierrashundidas.macro(${JSON.stringify(item.type)}, ${JSON.stringify(item.name)});` }).then(m => game.user.assignHotbarMacro(m, hueco));
  return false;
});
