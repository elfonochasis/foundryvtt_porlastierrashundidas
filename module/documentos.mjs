/** Actores, objetos y combate. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
import { nota } from "./tarjetas.mjs";
const { ID, t } = C;

export class PLActor extends Actor {
  static getDefaultArtwork(d) { const img = C.icono(d.type === "criatura" ? "act-criatura" : "act-personaje"); return { img, texture: { src: img } }; }
  get esPJ() { return this.type === "personaje"; }
  get nivelMagico() { return this.esPJ ? this.system.nivel : Math.max(1, this.system.magia.nivel); }
  dote(clave) { return this.items.find(i => i.type === "dote" && i.system.clave === clave); }
  estados(f = () => true) { return this.items.filter(i => i.type === "estado" && i.system.activo && f(i.system)); }
  /** Pelea a cuchillo (21): dos dagas en las manos. */
  get dosDagas() { return !!this.dote("pelea-a-cuchillo") && this.items.filter(i => i.type === "arma" && i.system.puesta && i.system.clave === "daga").reduce((n, i) => n + i.system.cantidad, 0) >= 2; }

  async _preCreate(datos, opciones, usuario) {
    if (await super._preCreate(datos, opciones, usuario) === false) return false;
    const pj = this.esPJ;
    if (!datos.prototypeToken) this.updateSource({ prototypeToken: { actorLink: pj, disposition: pj ? 1 : -1, sight: { enabled: pj }, bar1: { attribute: "pg" }, displayBars: pj ? 20 : 40, displayName: pj ? 30 : 20, texture: { src: this.img } } });
  }
  getRollData() {
    const s = this.system, d = { ...super.getRollData(), nivel: this.nivelMagico };
    // La 14 lo pide antes de calcular los derivados.
    if (this.esPJ) for (const [k, v] of Object.entries(s.at ?? {})) d[k] = v.mod; else d.dg = s.dados;
    return d;
  }
  /**
   * Cambia los PG y ajusta el estado: a 0 o menos, un personaje queda moribundo y a -10 muere (33); una criatura muere a 0.
   * Devuelve {antes, ahora, muerto, cae}.
   */
  async cambiarPG(delta) {
    const pg = this.system.pg, antes = pg.value, ahora = Math.max(this.esPJ ? -10 : 0, Math.min(pg.max, antes + delta));
    await this.update({ "system.pg.value": ahora });
    const muerto = ahora <= (this.esPJ ? -10 : 0), fuera = !muerto && ahora <= 0;
    const pon = (s, active, overlay) => (active === this.statuses.has(s) ? null : this.toggleStatusEffect(s, { active, overlay }));
    await pon("dead", muerto, true);
    if (this.esPJ) {
      if (!fuera || delta < 0) await pon("estable", false);
      await pon("moribundo", fuera && !this.statuses.has("estable"));
    }
    if (delta < 0 && this.statuses.has("dormido")) { await pon("dormido", false); for (const e of this.estados(x => x.st === "dormido")) await e.delete(); }
    return { antes, ahora, muerto, cae: fuera && antes > 0 };
  }
  async estabilizar(pg = 0) {
    await this.update({ "system.pg.value": pg });
    await this.toggleStatusEffect("moribundo", { active: false }); await this.toggleStatusEffect("estable", { active: pg <= 0 });
  }
  async gastarFortuna() {
    const f = this.system.fortuna.value; if (f < 1) return false;
    await this.update({ "system.fortuna.value": f - 1 }); return true;
  }
  /** Pone un efecto. Si ya lo tenía, lo renueva. */
  async ponEstado(e) {
    const ya = this.items.find(i => i.type === "estado" && i.name === e.name); if (ya) await ya.delete();
    await this.createEmbeddedDocuments("Item", [e]);
  }
}

export class PLItem extends Item {
  static getDefaultArtwork(d) { return { img: C.icono(`tipo-${d.type}`) }; }
  /** ¿Cuentan sus modificadores? Lo que se gasta en una sola tirada se ofrece al tirar. */
  get vigente() {
    const s = this.system;
    if (this.type === "estado") return s.activo && !s.una;
    if (this.type === "dote") return !s.conmuta || s.activa;
    return this.type === "treta" || !!s.puesta;
  }
  async _onCreate(datos, opciones, usuario) {
    super._onCreate(datos, opciones, usuario);
    if (usuario === game.user.id && this.type === "estado" && this.system.st && this.actor) await this.actor.toggleStatusEffect(this.system.st, { active: true });
  }
  async _onDelete(opciones, usuario) {
    super._onDelete(opciones, usuario);
    const st = this.system.st, a = this.actor;
    if (usuario === game.user.id && this.type === "estado" && st && a && game.actors && !a.items.some(i => i.id !== this.id && i.type === "estado" && i.system.st === st)) await a.toggleStatusEffect(st, { active: false });
  }
}

export class PLCombat extends Combat {
  /** La iniciativa es fija (32): no se tira. */
  async rollInitiative(ids) {
    const l = [].concat(ids).map(id => this.combatants.get(id)).filter(c => c?.isOwner).map(c => ({ _id: c.id, initiative: c.actor?.system.iniciativa ?? 0 }));
    if (l.length) await this.updateEmbeddedDocuments("Combatant", l);
    return this;
  }
  /** En caso de empate, un personaje va antes que los demás (32). */
  _sortCombatants(a, b) {
    const pj = c => (c.actor?.type === "personaje" ? 1 : 0), i = c => (Number.isNumeric(c.initiative) ? c.initiative : -Infinity);
    return i(b) - i(a) || pj(b) - pj(a) || (a.id > b.id ? 1 : -1);
  }
}

/** Al llegar el turno de alguien: vuelve a la postura normal, corre el tiempo de sus efectos y, si está moribundo, pierde 1 PG. */
export async function alCambiarCombate(combate, cambios) {
  if (game.user !== game.users.activeGM || !("turn" in cambios || "round" in cambios) || !combate.started) return;
  const p = combate.previous; if (p && (p.round > combate.round || (p.round === combate.round && p.turn > combate.turn))) return;
  if ("round" in cambios && combate.round === 1) for (const x of new Set(combate.combatants.map(c => c.actor))) if (x?.esPJ && x.system.lealtad === "neutral") await nota(x, { titulo: t("La maldición del Equilibrio", "The curse of Balance"), clase: "fallo", texto: t(`${x.name} sufrirá alguna herida en esta batalla.`, `${x.name} will suffer some wound in this battle.`), pag: 24, botones: [{ accion: "equilibrio", para: "dueno", uuid: x.uuid, icono: "fa-solid fa-clover", texto: t("Evitarla (1 de fortuna)", "Avoid it (1 fortune)") }] });
  if ("round" in cambios && combate.round === 2) for (const c of combate.combatants) if (c.actor?.statuses.has("sorprendido")) await c.actor.toggleStatusEffect("sorprendido", { active: false });
  const a = combate.combatant?.actor; if (!a) return;
  if (a.esPJ && (a.system.postura !== "normal" || a.system.parada)) await a.update({ "system.postura": "normal", "system.parada": false, "system.protege": "" });
  for (const e of a.estados(s => s.rondas !== null)) {
    if (e.system.rondas > 1) { await e.update({ "system.rondas": e.system.rondas - 1 }); continue; }
    const n = e.name; await e.delete(); await nota(a, { titulo: n, texto: t(`Termina el efecto sobre ${a.name}.`, `The effect on ${a.name} ends.`) });
  }
  if (a.statuses.has("moribundo")) {
    const r = await a.cambiarPG(-1);
    await nota(a, { titulo: r.muerto ? t("Muere", "Dies") : t("Se desangra", "Bleeding out"), clase: "fallo", texto: r.muerto ? t(`${a.name} llega a −10 y muere.`, `${a.name} reaches −10 and dies.`) : t(`${a.name} pierde 1 PG y queda en ${R.signo(r.ahora)}. Muere a −10.`, `${a.name} loses 1 HP, down to ${R.signo(r.ahora)}. Death comes at −10.`), pag: 33, botones: r.muerto ? [] : botonesMuerte(a) });
  }
}
/** Lo que puede hacerse por un moribundo: engañar a la muerte (31) o que otro lo atienda (33). */
export const botonesMuerte = a => [
  a.system.fortuna.value > 0 && { accion: "enganar", para: "dueno", uuid: a.uuid, icono: "fa-solid fa-clover", texto: t("Engañar a la muerte (1 de fortuna)", "Cheat death (1 fortune)") },
  { accion: "atender", una: false, uuid: a.uuid, icono: "fa-solid fa-hand-holding-medical", texto: t("Atender (Sabiduría)", "Tend (Wisdom)") }
];
