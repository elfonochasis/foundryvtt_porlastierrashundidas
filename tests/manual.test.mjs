import test from "node:test";
import assert from "node:assert/strict";
import { ajustes, cargar } from "./simulador.mjs";
const B = await cargar();
const trozo = (str, x, y, k = 1) => ({ str, transform: [1, 0, 0, 1, 21 + (x - 21) * k, 20.4 + (y - 20.4) * k], width: str.length * 4 * k, height: 8 * k, fontName: "a" });
const pagina = k => ({ view: [21, 20.4, 21 + 482 * k, 20.4 + 680 * k], items: [trozo("Presentación.", 50, 600, k), trozo("1d6", 55, 500, k), trozo("¿Qué?", 78, 500, k), trozo("1", 60, 480, k), trozo("Una fila par-", 78, 485, k), trozo("tida.", 78, 475, k), trozo("+2 FUE", 395, 480, k), trozo("2", 60, 455, k), trozo("Otra.", 78, 455, k)] });
test("lee las tablas de un libreto a cualquier escala", () => { for (const k of [1, 1.2346]) assert.deepEqual(B.filasDe([pagina(k)]), { intro: "Presentación.", tablas: [["Una fila partida.", "Otra."]] }); });
test("reconoce el libreto aunque el título venga partido", () => { assert.equal(B.libretoDe("El conquist ador bárbaro"), "conquistador"); assert.equal(B.libretoDe("Otra cosa"), undefined); });
test("si el PDF no cuadra con las tablas, no guarda nada", () => assert.deepEqual(B.textosDeLibreto("ladron", [pagina(1)]), {}));
test("la historia usa la redacción importada, y el resumen si falta o en inglés", async () => {
  const antes = globalThis.fetch, valor = ajustes.textos; globalThis.fetch = async () => ({ ok: true, json: async () => ({ "l:ladron:0:0": "Texto del manual." }) });
  const get = game.settings.get; game.settings.get = (i, k) => (k === "textos" ? 1 : get.call(game.settings, i, k));
  try {
    await B.cargarTextos(); const r = Array(7).fill(null); r[0] = 0; r[1] = 0;
    const h = B.montar("ladron", r).historia; assert.equal(h[0].r, "Texto del manual."); assert.equal(h[1].r, "Nunca perdías una pelea");
    game.i18n.lang = "en"; assert.notEqual(B.montar("ladron", r).historia[0].r, "Texto del manual.");
  } finally { game.i18n.lang = "es"; globalThis.fetch = antes; game.settings.get = get; ajustes.textos = valor; }
});
