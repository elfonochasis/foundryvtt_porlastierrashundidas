// Una partida sobre el Foundry simulado, con permisos de jugador y de director.
import test from "node:test";
import assert from "node:assert/strict";
import { ajustes, cargar, director, jugador, pintar, pulsar, sim, ver } from "./simulador.mjs";
import { PACKS, documentos } from "../tools/contenido.mjs";

const B = await cargar(), todo = PACKS.filter(p => !p.l).flatMap(p => documentos(p).filter(d => !d._key.startsWith("!folders")));
const de = (n, tipo, x = {}) => { const { _id, _key, folder, ownership, effects, ...d } = structuredClone(todo.find(y => y.name === n && (!tipo || y.type === tipo)) ?? assert.fail(`falta ${n}`)); Object.assign(d.system, x); return d; };
const con = u => { game.user = u; };
const pj = (clase = "guerrero", items = [], system = {}) => { const a = new B.PLActor({ name: "Tehar", type: "personaje", items, system: { clase, nivel: 2, creado: true, pg: { value: 12, max: 16 }, fortuna: { value: 3 }, ...system, atributos: { fue: 10, des: 10, con: 10, int: 10, sab: 10, car: 10, ...system.atributos } } }); a.dueno = jugador; jugador.character = a; return a; };
const bicho = n => new B.PLActor(de(n, "criatura"));
const apunta = (...l) => { for (const u of [director, jugador]) { u.targets.clear(); for (const a of l) u.targets.add({ actor: a, name: a.name }); } };
const ultimo = (n = 1) => game.messages.contents.at(-n), texto = m => m._source.content.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const R0 = { rapido: true };
test.beforeEach(() => { con(jugador); apunta(); sim.dados = []; sim.respuestas = []; sim.avisos = []; canvas.tokens.controlled = []; for (const [k, v] of Object.entries({ dotes: false, posturas: false, dosArmas: "no", fortuna: "repetir", salvacionesSimples: false, tirarAlto: false, mejoras: false, danoAutomatico: true })) ajustes.set(k, v); game.i18n.lang = "es"; });

test("atributo: 14 con Alerta y Sabiduría 12, como en el ejemplo de la página 28", async () => {
  const a = pj("guerrero", [B.itemHabilidad("alerta")], { atributos: { sab: 12 } });
  sim.dados.push(14); let r = await B.tirarAtributo(a, "sab", { ...R0, habilidad: "alerta" }); assert.deepEqual([r.exito, r.margen], [true, 0]);
  sim.dados.push(15); r = await B.tirarAtributo(a, "sab", { ...R0, habilidad: "alerta" }); assert.deepEqual([r.exito, r.margen], [false, -1]);
  assert.match(texto(ultimo()), /14 o menos/);
});
test("fortuna: repetir gasta un punto, y el botón no se puede volver a pulsar", async () => {
  const a = pj(); sim.dados.push(19); await B.tirarAtributo(a, "fue", R0); const m = ultimo();
  sim.dados.push(3); await pulsar(B, m, "repetir");
  assert.equal(a.system.fortuna.value, 2); assert.match(texto(ultimo()), /Éxito por 7/);
  await assert.rejects(async () => { if (ver(B, m).querySelector('[data-plth="repetir"]').disabled) throw new Error("usado"); });
  ajustes.set("fortuna", "mas5"); sim.dados.push(13); await B.tirarAtributo(a, "fue", R0); await pulsar(B, ultimo(), "mas5"); assert.match(texto(ultimo()), /Éxito por 2/);
});
test("fortuna: también se repite una tirada con bonificadores", async () => {
  const a = pj("guerrero", [B.itemHabilidad("alerta")]); sim.dados.push(20); await B.tirarAtributo(a, "sab", { ...R0, habilidad: "alerta" });
  sim.dados.push(1); await pulsar(B, ultimo(), "repetir"); assert.match(texto(ultimo()), /Éxito/);
});
test("ayuda: con habilidad o fortuna suma a la siguiente tirada del compañero, una sola vez", async () => {
  const b = pj("picaro", [B.itemHabilidad("sigilo")]), a = pj(); a.dueno = null; b.dueno = jugador; jugador.character = b;
  sim.respuestas.push({ para: a.uuid, como: "fortuna" }); await B.ayudar(b, a.uuid); assert.equal(b.system.fortuna.value, 2);
  a.dueno = jugador; sim.dados.push(12, 12); let r = await B.tirarAtributo(a, "des", R0); assert.equal(r.exito, true); r = await B.tirarAtributo(a, "des", R0); assert.equal(r.exito, false);
});
test("ataque: la especialización suma +1 y +2, y el director aplica el daño a la criatura", async () => {
  const a = pj("guerrero", [de("Espada larga"), B.itemTreta("arma", "espadalarga")], { atributos: { fue: 16 } }), k = bicho("Lobo"); apunta(k);
  const antes = k.system.pg.value; sim.dados.push(k.system.caTotal - 5, 1);
  const r = await B.atacar(a, a.items.contents[0], R0); assert.equal(r.exito, true);
  assert.equal(k.system.pg.value, Math.max(0, antes - 5)); // 1 del dado, 2 de Fuerza y 2 de especialización
  await assert.rejects(k.update({ name: "x" }));
});
test("un personaje aplica su daño, queda moribundo, se desangra y engaña a la muerte", async () => {
  const a = pj(), k = bicho("Lobo"); con(director); apunta(a); sim.dados.push(20, 4); await B.atacar(k, k.system.ataques[0], R0);
  assert.equal(a.system.pg.value, 12); con(jugador); await pulsar(B, ultimo(), "herir"); assert.equal(a.system.pg.value, 8);
  await B.encajar(a, 10); assert.equal(a.system.pg.value, -2); assert.ok(a.statuses.has("moribundo"));
  const c = new Combat([{ id: "a", actor: a }]); con(director); await c.startCombat(); await B.alCambiarCombate(c, { turn: 0 }); assert.equal(a.system.pg.value, -3);
  con(jugador); await pulsar(B, ultimo(), "enganar"); assert.deepEqual([a.system.pg.value, a.system.fortuna.value, a.statuses.has("moribundo"), a.statuses.has("estable")], [0, 2, false, true]);
  await B.encajar(a, 4); await pulsar(B, ultimo(), "deshacer"); assert.deepEqual([a.system.pg.value, a.statuses.has("moribundo"), a.statuses.has("estable")], [0, false, true]);
  await B.encajar(a, 10); assert.ok(a.statuses.has("dead"));
});
test("dos golpes a la vez se suman", async () => { const a = pj(); await Promise.all([B.encajar(a, 5), B.encajar(a, 4)]); assert.equal(a.system.pg.value, 3); });
test("un golpe se deshace, y Esquivar el filo lo anula", async () => {
  const a = pj(); await B.encajar(a, 5); await pulsar(B, ultimo(), "deshacer"); assert.equal(a.system.pg.value, 12);
  await a.ponEstado({ type: "estado", name: "Filo", system: { golpe: true } }); await B.encajar(a, 5); assert.equal(a.system.pg.value, 12); await B.encajar(a, 5); assert.equal(a.system.pg.value, 7);
});
test("conjuro: gasta uno del día, la criatura salva sola y la bola de fuego hace la mitad", async () => {
  const a = pj("mago", [de("Escudo místico"), de("Manos ardientes")]), k = bicho("Kraken"); apunta(k);
  await B.lanzar(a, a.items.contents[0]); assert.equal(a.system.ca.total, 16); assert.equal(a.estados()[0].system.rondas, 10); assert.equal(a.system.conjuros.quedan, 1);
  const antes = k.system.pg.value; sim.dados.push(2, 20); await B.lanzar(a, a.items.find(i => i.name === "Manos ardientes")); assert.equal(antes - k.system.pg.value, 3); // 1d3+4 = 6
  await B.lanzar(a, a.items.contents[0]); assert.match(sim.avisos.at(-1), /no le quedan conjuros/);
});
test("truco fallido: sin energía mágica hasta dormir; el ritual fallido ocurre con un giro", async () => {
  const a = pj("mago", [de("Luz del mago"), de("Armadura de mago")]); sim.dados.push(19); await B.lanzar(a, a.items.contents[0], R0); await pulsar(B, ultimo(), "agotarse"); assert.ok(a.statuses.has("agotado"));
  assert.equal(await B.lanzar(a, a.items.contents[0], R0), null);
  await B.descansar(a, { noches: 1 }); assert.ok(!a.statuses.has("agotado"));
  sim.dados.push(19); await B.lanzar(a, a.items.contents[1], R0); assert.equal(a.system.ca.total, 10); await pulsar(B, ultimo(), "giro"); assert.equal(a.system.ca.total, 14);
  await B.encajar(a, 4); assert.equal(a.estados()[0].system.aguante, 6); assert.equal(a.system.pg.value, 9); await B.encajar(a, 6); assert.equal(a.system.ca.total, 10);
});
test("aprender: la clase manda, y un fallo cierra la puerta hasta el nivel siguiente", async () => {
  const a = pj("mago"), [i] = [new B.PLItem(de("Amigos"))], j = new B.PLItem(de("Falso amigo"));
  assert.equal(await B.aprender(a, i), null); assert.match(sim.avisos.at(-1), /nivel 3/);
  sim.dados.push(18); sim.respuestas.push({ habilidad: "", dif: "0", mod: "0" }); await B.aprender(a, j); assert.equal(await B.aprender(a, j), null);
  await a.update({ "system.nivel": 3 }); sim.dados.push(2); sim.respuestas.push({ habilidad: "", dif: "0", mod: "0" }); await B.aprender(a, j); assert.ok(a.items.some(x => x.name === "Falso amigo" && x.system.aprendida));
  assert.equal(await B.aprender(pj("ladron"), i), null);
});
test("criatura con salvación contra Velo de sueño: duerme y despierta al recibir daño", async () => {
  const a = pj("mago", [de("Velo de sueño")]), k = bicho("Lobo"); apunta(k); sim.dados.push(4, 4, 2); await B.lanzar(a, a.items.contents[0]);
  assert.ok(k.statuses.has("dormido")); con(director); await B.encajar(k, 1); assert.ok(!k.statuses.has("dormido"));
});
test("subir de nivel: PG sin unos, habilidad del pícaro y dote con la regla opcional", async () => {
  const a = pj("picaro", [B.itemHabilidad("sigilo")], { px: 3000, atributos: { con: 13 } }); assert.ok(a.system.sube);
  sim.dados.push(1, 4); sim.respuestas.push({ habilidad: `+${a.items.contents[0].id}` }); await B.subirNivel(a);
  assert.deepEqual([a.system.nivel, a.system.pg.max, a.items.contents[0].system.rango], [3, 21, 2]);
});
test("los trece libretos se completan, sin pasar de 19 y con todo lo que prometen", async () => {
  for (const [k, l] of Object.entries(B.LIBRETOS)) {
    const a = pj(), c = new B.Creacion(a); c.modo = "libreto"; c.libreto = k; c.r = l.tablas.map(() => 0); c.el = {};
    for (const e of c.ficha().elige) c.el[e.id] = "forja"; Object.assign(c.v, { arma: "arco", nombre: k }); sim.respuestas = [];
    foundry.applications.api.DialogV2.confirm = async () => true; const f = c.ficha(), html = pintar("templates/creacion.hbs", await c._prepareContext()); assert.match(html, /Entrar en la ciudad/, k);
    await c.terminar(); const s = a.system; assert.equal(s.clase, l.clase); assert.ok(Math.max(...Object.values(a._source.system.atributos)) <= 19); assert.equal(s.fortuna.value, s.fortuna.max);
    assert.equal(a.items.filter(i => i.type === "magia").length, f.m.length + (l.arcano && !f.m.includes("exorcismo") ? 1 : 0), k); assert.ok(!s.ca.pesada, `${k}: armadura`); assert.ok(a.items.some(i => i.type === "arma"), k);
  }
});
test("método rápido y clase a medida", async () => {
  const a = pj(), c = new B.Creacion(a); c.modo = "rapido"; c.dados = [17, 15, 13, 12, 10, 8]; c.reparto = { fue: 5, des: 1, con: 2, int: 0, sab: 3, car: 4 }; Object.assign(c.v, { clase: "mago", m0: "luz-del-mago", m1: "maldicion", m2: "falso-amigo", m3: "telarana", m4: "prevision" });
  pintar("templates/creacion.hbs", await c._prepareContext()); await c.terminar(); assert.equal(a.items.filter(i => i.type === "magia").length, 5); assert.equal(a._source.system.atributos.int, 17);
  const b = pj("medida", [], { medida: { nombre: "Místico", dg: "8", ataque: "guerrero", salva: "mago", px: "mago", conjuros: true, conjuro: true } }); assert.equal(b.system.ataque.base, 2); assert.equal(b.system.conjuros.max, 2);
});
test("fortuna máxima: pícaro, arcano y campeón de la Ley", () => {
  assert.equal(pj("picaro").system.fortuna.max, 5); assert.equal(pj("picaro", [], { arcano: true }).system.fortuna.max, 4); assert.equal(pj("guerrero", [], { lealtad: "legal" }).system.fortuna.max, 2);
});
test("reglas opcionales: tres salvaciones, tirar alto y posturas", async () => {
  ajustes.set("salvacionesSimples", true); const a = pj("guerrero", [], { atributos: { fue: 16 } }); assert.deepEqual(a.system.salvaciones, { fortaleza: 15, reflejos: 16, voluntad: 16 });
  ajustes.set("tirarAlto", true); sim.dados.push(10); const r = await B.tirarAtributo(a, "fue", R0); assert.deepEqual([r.exito, r.margen], [true, 0]);
  await a.update({ "system.postura": "agresiva" }); assert.deepEqual([a.system.ca.total, a.system.ataque.cc], [6, 6]); await a.update({ "system.postura": "mando" }); assert.equal(await B.atacar(a, null, R0), null);
});
test("objetos mágicos: la armadura, los modificadores y las circunstancias llegan a la hoja", () => {
  const a = pj("guerrero", [de("Cascarón arcano", null, { puesta: true }), de("El tejeculpas", null, { puesta: true }), de("La perdición de los dioses", null, { puesta: true })]);
  assert.equal(a.system.ca.total, 10 + 11 + 4); assert.equal(a.system.iniciativa, 2 + 1 + 10); assert.ok(a.system.mods.circ.some(c => /agua y refugio/.test(c.label) && c.v === 3)); assert.equal(B.formulaDano(B.describir(a, a.items.contents[2])), "1d10 + 5");
});
test("las hojas se pintan en las dos lenguas, sin claves sueltas ni español en la inglesa", async () => {
  ajustes.set("posturas", true); const a = pj("brujo", [de("Espada larga", null, { puesta: true }), de("Maldición"), de("Previsión"), de("Exorcismo"), de("Poción de curación"), de("Líder de hombres"), B.itemTreta("veloz")], { arcano: true, historia: [{ q: "a", r: "b" }] }), k = bicho("Laestryn, la boca del volcán");
  for (const lang of ["es", "en"]) {
    game.i18n.lang = lang; a.preparar(); const h = new B.HojaPersonaje(a); h.edicion = true; const x = pintar("templates/personaje.hbs", await h._prepareContext({})), y = new B.HojaCriatura(k); y.edicion = true; const z = pintar("templates/criatura.hbs", await y._prepareContext({}));
    const o = a.items.map(i => i).concat(new B.PLItem({ name: "x", type: "aliado" }), new B.PLItem({ name: "x", type: "estado" }), new B.PLItem({ name: "x", type: "habilidad" }), new B.PLItem({ name: "x", type: "armadura" })), t = []; for (const i of o) t.push(pintar("templates/objeto.hbs", await new B.HojaObjeto(i)._prepareContext({})));
    const m = pintar("templates/mesa.hbs", await new B.Mesa()._prepareContext()), b = pintar("templates/batalla.hbs", await new B.Batalla()._prepareContext());
    for (const [n, html] of Object.entries({ personaje: x, criatura: z, objetos: t.join(""), mesa: m, batalla: b })) { assert.doesNotMatch(html, /undefined|\[object|NaN|PLTH\./, n); if (lang === "en" && ["mesa", "batalla"].includes(n)) assert.doesNotMatch(html, /[áéíóúñ¿¡]/, n); }
  }
});
test("batalla: el ejemplo de las páginas 34 a 37 da +2 a los mercenarios", () => {
  for (let i = 0; i < 3; i++) pj(); const n = [...game.actors].filter(a => a.type === "personaje" && a.hasPlayerOwner).length;
  ajustes.set("batalla", { a: { margenes: "-2 9 3", unidades: 3, terreno: ["alto"], otros: 0, sorpresa: false, tirada: "4", escenas: 2 }, b: { margenes: "", unidades: 0, terreno: [], otros: 8 - Math.floor(n / 2), sorpresa: false, tirada: "-1", escenas: 0 } });
  const c = new B.Batalla().cuentas(); assert.equal(c.a.total, "+10"); assert.equal(c.b.total, "+8"); assert.equal(c.final, "+2"); assert.deepEqual(c.a.sec, [3, 1]); assert.deepEqual(c.b.sec, [1, 2]);
});
test("un mensaje falso no puede dañar a un personaje ni usar un botón ajeno", async () => {
  const a = pj(); await ChatMessage.create({ content: "", flags: { porlastierrashundidas: { golpes: [{ uuid: a.uuid, n: 9 }] } } }); assert.equal(a.system.pg.value, 12);
  const k = bicho("Lobo"); apunta(k); sim.dados.push(20, 1); await B.atacar(a, null, R0); con({ id: "otro", isGM: false, targets: new Set() }); assert.equal(ver(B, ultimo()).querySelectorAll('[data-para="dueno"]').length, 0);
});
