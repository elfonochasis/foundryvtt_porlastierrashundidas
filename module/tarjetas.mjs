/** Tarjetas de chat, diálogos y tiradas sueltas. */
import { ID, RUTA, t } from "./config.mjs";
import { aplicarModo } from "./modos.mjs";

export const pintar = (plantilla, datos) => foundry.applications.handlebars.renderTemplate(`${RUTA}/templates/${plantilla}.hbs`, datos);
export const tira = async (formula, datos = {}) => new Roll(String(formula), datos).evaluate();
export const esc = s => foundry.utils.escapeHTML(String(s ?? ""));
export const avisa = texto => { ui.notifications.warn(texto); return null; };

/** Botón de tarjeta: {accion, icono, texto, para: "dj"|"dueno", una: solo se pulsa una vez, uuid, ...datos}. */
export async function nota(actor, datos, { flags = {}, modo, rolls } = {}) {
  // Los datos de los botones van en las banderas: al guardar un mensaje, Foundry corta cualquier atributo que lleve «[[».
  const datosBotones = [], botones = (datos.botones ?? []).filter(Boolean).map(({ accion, icono, texto, para = "", una = true, ...resto }) => { datosBotones.push(JSON.stringify(resto)); return { accion, icono, texto, para, una }; });
  const lineas = (datos.lineas ?? []).filter(Boolean);
  const mensaje = { speaker: ChatMessage.getSpeaker(actor ? { actor } : {}), content: await pintar("chat", { ...datos, lineas, botones, retrato: actor?.img, quien: actor?.name }), flags: { [ID]: { actor: actor?.uuid ?? null, botones: datosBotones, ...flags } } };
  if (rolls?.length) Object.assign(mensaje, { rolls, sound: CONFIG.sounds?.dice });
  return ChatMessage.create(aplicarModo(mensaje, modo));
}

export function miPersonaje() {
  const pj = game.user.character ?? canvas.tokens?.controlled[0]?.actor;
  if (pj?.type === "personaje" && pj.isOwner) return pj;
  const mios = game.actors.filter(a => a.type === "personaje" && a.isOwner);
  return mios.length === 1 ? mios[0] : null;
}
export const objetivos = () => [...(game.user.targets ?? [])].map(x => x.actor).filter(Boolean);
export const enMano = () => { const l = (canvas.tokens?.controlled ?? []).map(x => x.actor).filter(a => a?.isOwner); return l.length ? l : [miPersonaje()].filter(Boolean); };

/** Diálogo con el aspecto del sistema. Devuelve los datos del formulario, o null si se cancela. */
export async function pregunta({ titulo, contenido, ok = t("Aceptar", "OK"), icono = "fa-solid fa-check", ancho = 440, render }) {
  const v = await foundry.applications.api.DialogV2.wait({
    window: { title: titulo }, classes: [ID, "plth-dialogo"], position: { width: ancho }, rejectClose: false, content: contenido, render,
    buttons: [{ action: "ok", label: ok, icon: icono, default: true, callback: (ev, boton) => Object.fromEntries([...new FormData(boton.form)].reduce((m, [k, x]) => m.set(k, m.has(k) ? [].concat(m.get(k), x) : x), new Map())) }]
  });
  return v && typeof v === "object" ? v : null;
}
export const confirma = async (titulo, texto) => !!await foundry.applications.api.DialogV2.confirm({ window: { title: titulo }, classes: [ID, "plth-dialogo"], rejectClose: false, content: `<p>${texto}</p>` });
export const campo = (label, control) => `<label class="plth-campo"><span>${label}</span>${control}</label>`;
export const opcs = (o, puesto) => Object.entries(o).map(([k, v]) => `<option value="${esc(k)}" ${String(k) === String(puesto) ? "selected" : ""}>${esc(v)}</option>`).join("");
export const lista = (name, o, puesto) => `<select name="${name}">${opcs(o, puesto)}</select>`;
export const numero = (name, value = 0, x = "") => `<input type="number" name="${name}" value="${value}" ${x}>`;
export const casilla = (name, label, puesta = false, value = "on") => `<label class="plth-check"><input type="checkbox" name="${name}" value="${value}" ${puesta ? "checked" : ""}><span>${label}</span></label>`;
