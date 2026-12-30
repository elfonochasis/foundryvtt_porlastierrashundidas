// Genera lang/es.json y lang/en.json: lo que Foundry traduce por clave. El resto de la interfaz va en pares [es, en]. Uso: node tools/idiomas.mjs
import fs from "node:fs";
import * as C from "../module/config.mjs";
const AJUSTES = {
  danoAutomatico: [["Automatizar a las criaturas", "Automate creatures"], ["El daño, los efectos y las salvaciones de las criaturas marcadas se resuelven solos y se pueden deshacer. Los personajes siempre deciden con un botón.", "Damage, effects and saves for targeted creatures resolve by themselves and can be undone. Characters always decide with a button."]],
  tirarPG: [["Tirar los PG al colocar una criatura", "Roll HP when placing a creature"], ["Cada ficha sin vincular tira sus dados de golpe. Si no, usa la media del manual.", "Each unlinked token rolls its Hit Dice. Otherwise it uses the book's average."]],
  dotes: [["Opcional: dotes", "Optional: traits"], ["Una al crear el personaje y otra a los niveles 5 y 9 (pág. 18).", "One at creation and another at 5th and 9th level (p. 18)."]],
  posturas: [["Opcional: posturas de combate", "Optional: combat stances"], ["Agresiva, defensiva, protectora y de mando (pág. 48).", "Aggressive, defensive, protective and commanding (p. 48)."]],
  dosArmas: [["Opcional: luchar con dos armas", "Optional: fighting with two weapons"], ["Página 48.", "Page 48."]],
  fortuna: [["Fortuna tras un fallo", "Fortune after a failure"], ["Repetir la tirada (pág. 31), sumar +5 (pág. 49) o las dos.", "Reroll (p. 31), add +5 (p. 49) or both."]],
  salvacionesSimples: [["Opcional: tres salvaciones", "Optional: three saving throws"], ["Fortaleza, Reflejos y Voluntad en lugar de las cinco habituales (pág. 47).", "Fortitude, Reflex and Will instead of the usual five (p. 47)."]],
  tirarAlto: [["Opcional: tirar siempre alto", "Optional: always roll high"], ["Las tiradas de atributo suman el modificador y pasan con 12 o más (pág. 47).", "Ability checks add the modifier and pass on 12 or more (p. 47)."]],
  mejoras: [["Opcional: mejoras a los niveles 3 y 7", "Optional: improvements at 3rd and 7th level"], ["+1 a dos atributos o una habilidad nueva (pág. 43).", "+1 to two ability scores or a new skill (p. 43)."]]
};
const VARIOS = { "op.no": ["No", "No"], "op.ataques": ["Dos ataques a −5", "Two attacks at −5"], "op.versatilidad": ["+1 al ataque o a la CA", "+1 to hit or to AC"], "op.repetir": ["Repetir la tirada", "Reroll"], "op.mas5": ["Sumar +5", "Add +5"], "op.ambas": ["Las dos", "Both"], "hoja.personaje": ["Personaje", "Character"], "hoja.criatura": ["Criatura", "Creature"], "hoja.objeto": ["Objeto", "Item"], "importar.n": ["Importar de tus PDF", "Import from your PDFs"], "importar.l": ["Elegir PDF", "Choose PDF"], "importar.h": ["Saca del manual, los libretos y los mapas en PDF que tengas los textos íntegros, las escenas y las páginas. El sistema solo trae resúmenes.", "Takes full texts, scenes and pages from your own rulebook, playbook and map PDFs. The system itself only ships summaries."] };
const par = l => ({
  TYPES: { Actor: { personaje: ["Personaje", "Character"][l], criatura: ["Criatura o PNJ", "Creature or NPC"][l] }, Item: Object.fromEntries(Object.entries(C.TIPOS).map(([k, n]) => [k, n[l]])) },
  PLTH: { estado: Object.fromEntries(Object.entries(C.ESTADOS).map(([k, e]) => [k, e.n[l]])), ajuste: Object.fromEntries(Object.entries(AJUSTES).map(([k, [n, h]]) => [k, { n: n[l], h: h[l] }])), ...Object.entries(VARIOS).reduce((o, [k, v]) => { const [a, b] = k.split("."); (o[a] ??= {})[b] = v[l]; return o; }, {}) }
});
fs.mkdirSync("lang", { recursive: true });
["es", "en"].forEach((n, l) => fs.writeFileSync(`lang/${n}.json`, `${JSON.stringify(par(l), null, 2)}\n`));
