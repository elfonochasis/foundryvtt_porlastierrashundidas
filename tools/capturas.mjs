// Pinta las plantillas reales con datos de los compendios y hace las capturas de docs/capturas/.
// Uso: node tools/capturas.mjs [carpeta]   (Playwright con Chromium; rutas opcionales en PLAYWRIGHT, CHROMIUM y FA (Font Awesome))
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { ajustes, cargar, director, jugador, pintar, sim } from "../tests/simulador.mjs";
import { PACKS, documentos } from "./contenido.mjs";

const raiz = path.resolve(new URL("..", import.meta.url).pathname);
const salida = path.resolve(process.argv[2] ?? `${raiz}/docs/capturas`);
fs.mkdirSync(salida, { recursive: true });
const { chromium } = createRequire(process.env.PLAYWRIGHT ?? import.meta.url)("playwright");
const B = await cargar();
const todo = PACKS.flatMap(documentos);
const de = (n, x = {}) => { const { _id, _key, folder, ownership, effects, ...d } = structuredClone(todo.find(y => y.name === n) ?? (() => { throw new Error(n); })()); Object.assign(d.system, x); return d; };

// Lo que el CSS de Foundry aplica a formularios y ventanas, para ver que las hojas aguantan.
const nucleo = `@layer core { *{box-sizing:border-box} body{margin:0;background:#3b3d40;font:14px Signika,sans-serif;color:#eee}
 button{display:flex;align-items:center;justify-content:center;gap:4px;height:32px;width:100%;padding:0 8px;background:#333;color:#eee;border:1px solid #777;border-radius:4px;font-size:14px;line-height:1}
 input[type=text],input[type=number],select{height:32px;width:100%;padding:0 8px;background:rgba(0,0,0,.2);color:#eee;border:1px solid #777;border-radius:4px}
 h1,h2,h3{margin:0 0 .5rem;font-weight:bold;border-bottom:1px solid #999} ul,ol{margin:.5em 0;padding-left:20px} li{margin-bottom:.5em} p{margin:.5em 0} img{border:1px solid #000;max-width:100%} table{border:1px solid #888;background:rgba(0,0,0,.1);width:100%;margin:.5rem 0} tr:nth-child(even){background:rgba(0,0,0,.1)} fieldset{border:1px solid #999;border-radius:4px;padding:8px}
 .application{display:flex;flex-direction:column;position:relative;border-radius:6px} .window-header{display:flex;align-items:center;height:36px;padding:0 8px;flex:none} .window-title{flex:1} .window-content{flex:1;display:flex;flex-direction:column;padding:16px;overflow:hidden;min-height:0} .form-footer{display:flex} prose-mirror{display:block}
 .chat{width:300px;display:grid;gap:10px;align-content:start} .chat-message{background:#e2ded1;color:#222;padding:8px;border-radius:4px;font-size:14px} }`;
const css = `<link rel="stylesheet" href="/styles/porlastierrashundidas.css"><link rel="stylesheet" href="/fa/css/all.min.css">`;
const url = h => h.replaceAll("systems/porlastierrashundidas/", "/");
const ventana = (clases, titulo, cuerpo, w, h) => `<div class="application porlastierrashundidas ${clases}" style="width:${w}px;${h ? `height:${h}px` : ""}"><header class="window-header"><h4 class="window-title" style="margin:0">${titulo}</h4><button class="header-control" style="width:24px"><i class="fa-solid fa-xmark"></i></button></header><section class="window-content">${cuerpo}</section></div>`;
const parte = h => h; // Foundry usa como parte la raíz de la plantilla
const dialogo = (o, w = 440) => ventana("dialog plth-dialogo", o.window.title, `<form class="dialog-form"><div class="dialog-content standard-form">${o.content}</div><footer class="form-footer">${o.buttons.map(b => `<button type="button"><i class="${b.icon ?? ""}"></i><span>${b.label}</span></button>`).join("")}</footer></form>`, w);
const servidor = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split("?")[0]);
  const f = u.startsWith("/fa/") ? path.join(process.env.FA ?? raiz, u.slice(3)) : u.startsWith("/_") ? salida + u : raiz + u;
  if (!fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": { ".css": "text/css", ".svg": "image/svg+xml", ".html": "text/html", ".webp": "image/webp", ".woff2": "font/woff2" }[path.extname(f)] ?? "application/octet-stream" });
  r.end(fs.readFileSync(f));
}).listen(0);
const nav = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
async function foto(nombre, html, ancho, alto, antes) {
  const p = await nav.newPage({ viewport: { width: ancho, height: alto }, deviceScaleFactor: 1.5 });
  const f = `${salida}/_${nombre}.html`;
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${nucleo}</style>${css}<body>${url(html)}`);
  await p.goto(`http://127.0.0.1:${servidor.address().port}/_${nombre}.html`);
  await p.waitForTimeout(400);
  await antes?.(p);
  const malos = await p.evaluate(() => {
    const fuera = [...document.querySelectorAll(".porlastierrashundidas *, .plth-chat *")].filter(e => e.scrollWidth > e.clientWidth + 2 && e.clientWidth && getComputedStyle(e).display !== "inline" && !e.matches("select, section, .plth-col, .plth-escena, .plth-escena *, .plth-fortuna *")).map(e => `${e.tagName}.${e.className}: ${String(e.value || e.textContent).trim().slice(0, 40)}`);
    const chicos = [...document.querySelectorAll(".porlastierrashundidas *, .plth-chat *")].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim()) && parseFloat(getComputedStyle(e).fontSize) < 12).map(e => `letra pequeña: ${e.textContent.trim().slice(0, 20)}`);
    return [...fuera, ...chicos];
  });
  if (malos.length) console.log(nombre, "→", [...new Set(malos)].slice(0, 8));
  await p.screenshot({ path: `${salida}/${nombre}.jpg`, type: "jpeg", quality: 84, fullPage: true });
  await p.close(); fs.unlinkSync(f);
}

/* Personajes */
const crear = (name, items, system, img) => { const a = new B.PLActor({ name, type: "personaje", img: img ?? B.icono(`lib-${system.libreto}`), items, system: { creado: true, nivel: 2, px: 2500, ...system } }); a.dueno = jugador; return a; };
const baja = n => p => p.evaluate(y => { document.querySelector(".plth-pagina").scrollTop = y; }, n), lengua = l => { game.i18n.lang = l; };
const hoja = async (a, ed) => { a.preparar(); const h = new B.HojaPersonaje(a); h.edicion = !!ed; return pintar("templates/personaje.hbs", await h._prepareContext({})); };
const V = async (a, w, h, ed) => ventana("plth-hoja plth-personaje", a.name, await hoja(a, ed), w, h);
const hab = (...l) => l.map(([k, n]) => B.itemHabilidad(k, n));
const elena = lengua => { const e = lengua === "en", x = (es, en) => (e ? en : es); return crear("Calista de Yrk", [de(x("Cayado", "Staff"), { puesta: true }), de(x("Daga", "Dagger"), { puesta: true }), ...hab(["secretos", 2], ["herboristeria"], ["navegar"]), ...(e ? ["Hex", "Mage Light", "False Friend", "Flash of Brilliance", "Veil of Sleep", "Mage Armour", "Foresight", "Summoning"] : ["Maldición", "Luz del mago", "Falso amigo", "Fogonazo", "Velo de sueño", "Armadura de mago", "Previsión", "Invocación"]).map(n => de(n)), de(x("Amigo de los espíritus", "Friend of spirits")), de(x("Agudeza", "Insight")), de(x("Poción de curación", "Potion of healing"), { cantidad: 2 }), de(x("Capa arcana", "Arcane cloak"), { puesta: true }), de(x("Antorchas", "Torches")), de(x("Pergamino, pluma y tinta", "Parchment, quill and ink")), { type: "aliado", name: x("Cuervo familiar", "Raven familiar"), img: B.icono("g-raven"), system: { habilidades: x("alerta", "alertness") } }, { ...de(x("Porteador", "Porter")) }], { libreto: "cabalista", clase: "mago", alineamiento: "neutral", atributos: { fue: 9, des: 12, con: 13, int: 17, sab: 16, car: 11 }, pg: { value: 9, max: 11 }, fortuna: { value: 2 }, conjuros: { usados: 1 }, monedas: { oro: 0, plata: 14, cobre: 6 }, historia: B.LIBRETOS.cabalista.tablas.slice(0, 5).map((t, i) => ({ q: B.L(t.q), r: B.L(t.filas[i % t.filas.length][0]) })) }); };
game.user = jugador;
const calista = elena("es"); jugador.character = calista; ajustes.set("dotes", true);
await calista.ponEstado({ type: "estado", name: "Armadura de mago", img: calista.items.find(i => i.name === "Armadura de mago").img, system: { mods: { ca: 4 }, aguante: 10, duracion: "1 mes" } });
await foto("hoja", await V(calista, 960, 900), 960, 900); await foto("hoja-medio", await V(calista, 960, 900), 960, 900, baja(560)); await foto("hoja-final", await V(calista, 960, 900), 960, 900, baja(5000));
const tehar = crear("Tehar, hijo de la tormenta", [de("Espadón", { puesta: true }), de("Arco largo", { puesta: true }), de("Daga"), de("Cota de mallas", { puesta: true }), B.itemTreta("arma", "espadon"), B.itemTreta("golpe"), ...hab(["alerta"], ["rastrear"], ["supervivencia"]), de("Reservas de fuerza"), de("Duelista"), de("Flechas")], { libreto: "conquistador", clase: "guerrero", alineamiento: "caotico", lealtad: "caotico", nivel: 3, px: 8200, atributos: { fue: 17, des: 10, con: 16, int: 9, sab: 12, car: 13 }, pg: { value: -3, max: 31 }, fortuna: { value: 1 }, monedas: { oro: 3, plata: 2, cobre: 0 } });
await tehar.toggleStatusEffect("moribundo", { active: true }); ajustes.set("posturas", true); ajustes.set("dosArmas", "versatilidad");
await foto("hoja-moribundo", await V(tehar, 960, 900), 960, 900); await foto("hoja-edicion", await V(tehar, 960, 900, true), 960, 900, baja(5000)); await foto("hoja-edicion-alto", await V(tehar, 960, 1500, true), 960, 1500);
await foto("media", await V(calista, 700, 900), 700, 900); await foto("estrecha", await V(calista, 460, 900), 460, 900);
lengua("en"); const eng = elena("en"); await foto("sheet-en", await V(eng, 960, 1700), 960, 1700); lengua("es");

/* Creación */
const c = new B.Creacion(new B.PLActor({ name: "Imoryl", type: "personaje" })), crea = async () => ventana("plth-creacion", "Crear a Imoryl", pintar("templates/creacion.hbs", await c._prepareContext()), 980, 820);
await foto("creacion", await crea(), 980, 820); c.modo = "libreto"; c.libreto = "ladron"; c.r = [6, 3, 1, 2, null, 0, 4, null]; c.el = {}; await foto("creacion-libreto", await crea(), 980, 820);
c.modo = "rapido"; c.dados = [16, 14, 13, 12, 10, 9]; c.reparto = { fue: 0, des: 1, con: 2, int: 3, sab: 4, car: 5 }; c.v.clase = "mago"; await foto("creacion-rapida", await crea(), 980, 820);

/* Criaturas y objetos */
game.user = director;
const cri = async (n, ed) => { const a = new B.PLActor(de(n)), h = new B.HojaCriatura(a); h.edicion = !!ed; return ventana("plth-hoja plth-criatura", a.name, pintar("templates/criatura.hbs", await h._prepareContext({})), 640, 780); };
const obj = async (n, w = 560, h = 780) => ventana("plth-objeto", n, pintar("templates/objeto.hbs", await new B.HojaObjeto(new B.PLItem(de(n)))._prepareContext({})), w, h);
await foto("bestiario", `<div style="display:flex;gap:16px;align-items:start">${await cri("Kraken")}${await obj("La perdición de los dioses")}</div>`, 1216, 780);
await foto("criatura-edicion", await cri("Laestryn, la boca del volcán", true), 640, 780); await foto("magia", await obj("Bola de fuego"), 560, 780);

/* Chat y diálogos */
const kraken = new B.PLActor(de("Kraken")), blanco = a => { for (const u of [director, jugador]) { u.targets.clear(); if (a) u.targets.add({ actor: a, name: a.name }); } }, M = (n = 1) => game.messages.contents.at(-n), R0 = { rapido: true };
game.user = jugador; await tehar.update({ "system.pg.value": 20 }); await tehar.toggleStatusEffect("moribundo", { active: false }); const arma = n => tehar.items.find(i => i.name === n);
sim.dados.push(19); await B.tirarAtributo(tehar, "des", R0); const fallo = M(); blanco(kraken); sim.dados.push(20, 7); await B.atacar(tehar, arma("Espadón"), R0); const golpe = game.messages.contents.findLast(m => m._source.content.includes("Impacta"));
sim.dados.push(18); await B.lanzar(calista, calista.items.find(i => i.name === "Luz del mago"), R0); const truco = M(); blanco(tehar); await B.lanzar(calista, calista.items.find(i => i.name === "Velo de sueño")); const sueno = game.messages.contents.findLast(m => m._source.content.includes("Velo de sueño"));
await B.encajar(tehar, 25); const cae = M(); blanco(null);
const msg = m => `<li class="chat-message" style="list-style:none"><div class="message-content">${m._source.content}</div></li>`;
await foto("chat", `<div style="display:flex;gap:18px;padding:16px;align-items:start">${[[fallo, golpe], [truco, cae], [sueno]].map(l => `<ol class="chat" style="padding:0;margin:0">${l.map(msg).join("")}</ol>`).join("")}</div>`, 970, 640);
sim.dialogos.length = 0; blanco(kraken); await B.tirarAtributo(calista, "car"); await B.atacar(tehar, arma("Espadón")); const [d1, d2] = sim.dialogos;
await foto("dialogos", `<div style="display:flex;gap:18px;padding:16px;align-items:start">${dialogo(d1)}${dialogo(d2)}</div>`, 940, 620);

/* Mesa y batalla */
game.user = director; for (const a of [...game.actors]) if (![calista, tehar].includes(a) && a.type === "personaje") a.dueno = null;
ajustes.set("batalla", { a: { margenes: "-2 9 3", unidades: 3, terreno: ["alto"], otros: 0, sorpresa: false, tirada: "4", escenas: 2 }, b: { margenes: "", unidades: 3, terreno: [], otros: 1, sorpresa: false, tirada: "-1", escenas: 0 } });
await foto("mesa", `<div style="display:flex;gap:16px;align-items:start">${ventana("plth-panel", "Mesa del director", pintar("templates/mesa.hbs", await new B.Mesa()._prepareContext()), 620, 860)}${ventana("plth-panel plth-batalla", "Batalla", pintar("templates/batalla.hbs", await new B.Batalla()._prepareContext()), 720, 860)}</div>`, 1356, 860);
await nav.close(); servidor.close();
