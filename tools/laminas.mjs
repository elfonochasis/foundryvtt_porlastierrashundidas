/**
 * Prepara los grabados de la biblioteca (Vintage Art, WelshPixie, CC0): encuadra, voltea y aligera. No dibuja nada.
 * Uso: node tools/laminas.mjs <carpeta assets de la biblioteca>
 */
import fs from "node:fs";
import path from "node:path";
const [biblioteca] = process.argv.slice(2), destino = new URL("../assets/", import.meta.url).pathname;
if (!biblioteca) { console.error("Falta la carpeta de la biblioteca."); process.exit(1); }
/** nombre: [archivo, encuadre x y ancho alto, voltear en horizontal]. */
const LAMINAS = {
  barco: ["ornamentos/separadores/divider47.svg", [2.1, 0, 161.6, 66.9], true], // sin el marco de los lados ni el de abajo
  vientos: ["ornamentos/adornos/ornament40.svg", null, false],
  silueta: ["ornamentos/separadores/divider12.svg", [1.5, 0, 300, 48.17], false]
};
for (const [n, [archivo, caja, voltear]] of Object.entries(LAMINAS)) {
  const s = fs.readFileSync(path.join(biblioteca, archivo), "utf8"), [, , w, h] = s.match(/viewBox="([^"]+)"/)[1].split(" ").reduce((a, x) => [...a, Number(x)], []);
  const [x, y, ancho, alto] = caja ?? [0, 0, w, h], mueve = s.match(/transform="(translate[^"]+)"/)[1], d = s.match(/\sd="([^"]+)"/)[1].replace(/-?\d*\.\d+(e-?\d+)?/g, v => String(Number(Number(v).toFixed(3))));
  const grupo = voltear ? `<g transform="matrix(-1 0 0 1 ${2 * x + ancho} 0)">` : "<g>";
  fs.writeFileSync(`${destino}${n}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" viewBox="${x} ${y} ${ancho} ${alto}" width="${Math.round(ancho * 10)}" height="${Math.round(alto * 10)}" fill="#071a3b">${grupo}<path transform="${mueve}" d="${d}"/></g></svg>\n`);
  console.log(n, `${Math.round(fs.statSync(`${destino}${n}.svg`).size / 1024)} KB`);
}
