// El arranque real con los estados de v13, en lista, y de v14, por clave.
import test from "node:test";
import assert from "node:assert/strict";
import { cargar, director } from "./simulador.mjs";
await cargar();
const ganchos = {}, hojas = [], ajustes = {}, menus = {};
Hooks.once = Hooks.on = (h, f) => { (ganchos[h] ??= []).push(f); };
Object.assign(game.settings, { register: (id, k, o) => { ajustes[k] = o; }, registerMenu: (id, k, o) => { menus[k] = o; } });
foundry.applications.apps.DocumentSheetConfig = { registerSheet: (d, id, c, o) => hojas.push(...o.types) }; foundry.applications.handlebars.loadTemplates = async () => {};
globalThis.Handlebars = { registerHelper() {} }; Object.assign(CONFIG, { Combat: {}, time: {} });
await import("../porlastierrashundidas.mjs");
for (const [v, estados] of [["v13", [{ id: "dead" }, { id: "blind" }]], ["v14", { dead: { id: "dead" }, blind: { id: "blind" } }]]) test(`init en ${v}`, async () => {
  CONFIG.statusEffects = estados; hojas.length = 0; for (const f of ganchos.init) await f();
  const l = Object.values(CONFIG.statusEffects).map(e => e.id); assert.ok(l.includes("dead") && l.includes("moribundo") && !l.includes("blind"));
  assert.equal(hojas.length, 11); assert.ok(ajustes.danoAutomatico && ajustes.fortuna.choices.mas5 && menus.importarManual);
});
test("solo se ven los compendios de la lengua de la interfaz", () => {
  const p = ["magia", "magia-en"].map(name => ({ metadata: { packageName: "porlastierrashundidas", name }, get visible() { return true; } })); game.packs = p;
  for (const f of ganchos.setup) f(); assert.deepEqual(p.map(x => x.visible), [true, false]);
});
test("controles de escena e iniciativa fija", async () => {
  const c = { tokens: { tools: {} } }; game.user = director; for (const f of ganchos.getSceneControlButtons) f(c); assert.ok(c.tokens.tools.plthMesa.visible);
  let puesta = null; for (const f of ganchos.createCombatant) f({ initiative: null, actor: { system: { iniciativa: 7 } }, update: d => { puesta = d.initiative; } }, {}, director.id); assert.equal(puesta, 7);
});
