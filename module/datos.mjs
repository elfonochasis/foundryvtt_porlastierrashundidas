/** Modelos de datos. */
import * as C from "./config.mjs";
import * as R from "./reglas.mjs";
const F = foundry.data.fields;
const num = (initial = 0, o = {}) => new F.NumberField({ initial, integer: true, nullable: false, ...o });
const nulo = (o = {}) => new F.NumberField({ initial: null, nullable: true, integer: true, ...o });
const txt = (initial = "") => new F.StringField({ initial, blank: true, nullable: false });
const de = (o, initial = "") => new F.StringField({ initial, blank: true, choices: () => ["", ...Object.keys(o)] });
const si = (initial = false) => new F.BooleanField({ initial });
const html = () => new F.HTMLField({ initial: "" });
const grupo = c => new F.SchemaField(c);
const lista = c => new F.ArrayField(c);
const objeto = () => new F.ObjectField({ initial: {} });
const mods = () => grupo(Object.fromEntries(Object.keys(C.MODS).map(k => [k, num()])));
/** Bonificadores que solo valen en una circunstancia: se marcan al tirar. */
const circ = () => lista(grupo({ n: txt(), v: num(), en: txt("atributos") }));

/** Suma lo que aportan objetos puestos, tretas, dotes y efectos. */
function recoge(actor) {
  const total = Object.fromEntries(Object.keys(C.MODS).map(k => [k, []])), fuentes = [];
  for (const i of actor.items) {
    const s = i.system; if (!s.mods || !i.vigente) continue;
    for (const [k, v] of Object.entries(s.mods)) if (v) total[k].push([i.name, v]);
    for (const c of s.circ ?? []) fuentes.push({ label: `${i.name}: ${c.n}`, v: c.v, en: c.en });
  }
  return { total, circ: fuentes, n: k => R.suma(total[k]) };
}
const estadosDe = a => a.items.filter(i => i.type === "estado" && i.system.activo);

class PersonajeData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      clase: de({ ...C.CLASES, medida: 1 }), libreto: txt(), alineamiento: de(C.ALINEAMIENTOS, "neutral"), lealtad: de(C.LEALTADES), arcano: si(), nombreVerdadero: txt(), concepto: txt(),
      nivel: num(2, { min: 1, max: 10 }), px: num(2500, { min: 0 }), creado: si(),
      atributos: grupo(Object.fromEntries(Object.keys(C.ATRIBUTOS).map(k => [k, num(10, { min: 1 })]))),
      pg: grupo({ value: num(8), max: num(8, { min: 1 }) }), fortuna: grupo({ value: num(3, { min: 0 }) }), conjuros: grupo({ usados: num(0, { min: 0 }) }),
      postura: new F.StringField({ initial: "normal", choices: () => Object.keys(C.POSTURAS) }), parada: si(), protege: txt(),
      monedas: grupo({ oro: num(0, { min: 0 }), plata: num(0, { min: 0 }), cobre: num(0, { min: 0 }) }), idiomas: txt(), ajustes: mods(), fortunaExtra: num(), pgPermanentes: num(),
      medida: grupo({ nombre: txt(), dg: txt("8"), ini: num(1), peso: num(3), ataque: txt("picaro"), salva: txt("picaro"), px: txt("guerrero"), ...Object.fromEntries([...Object.keys(C.RASGOS).filter(k => k !== "arcano"), ...Object.keys(C.MAGIAS)].map(k => [k, si()])) }),
      historia: lista(grupo({ q: txt(), r: txt() })), falladas: objeto(), notas: html()
    };
  }
  prepareDerivedData() {
    const a = this.parent, c = R.clase(this) ?? C.CLASES.guerrero, m = recoge(a), est = estadosDe(a), dote = k => a.dote(k), nv = this.nivel;
    this.tabla = c; this.mods = m;
    const sube = {}, fija = {}; for (const e of est) { for (const [k, v] of Object.entries(e.system.sube)) sube[k] = (sube[k] ?? 0) + v; for (const [k, v] of Object.entries(e.system.fija)) fija[k] = v; }
    this.at = Object.fromEntries(Object.keys(C.ATRIBUTOS).map(k => { const v = Math.max(1, (fija[k] ?? this.atributos[k]) + (sube[k] ?? 0)); return [k, { valor: v, mod: R.mod(v) }]; }));
    const M = k => this.at[k].mod, aj = this.ajustes;
    const parte = (...l) => l.filter(([, v]) => v);
    // Clase de armadura (9): vale la armadura mejor puesta y un escudo.
    const puestas = a.items.filter(i => i.type === "armadura" && i.system.puesta), mejor = l => l.sort((x, y) => y.system.ca + y.system.magia - x.system.ca - x.system.magia)[0];
    const arm = mejor(puestas.filter(i => !i.system.escudo)), esc = mejor(puestas.filter(i => i.system.escudo)), post = C.POSTURAS[this.postura];
    const partesCA = parte([arm?.name, arm ? arm.system.ca + arm.system.magia : 0], [esc?.name, esc ? esc.system.ca + esc.system.magia : 0], dote("luchador-confuso") ? [C.L(C.ABREV.car), M("car")] : [C.L(C.ABREV.des), M("des")], [dote("gracil-como-una-pantera")?.name, dote("gracil-como-una-pantera") && !arm ? 3 : 0], ...m.total.ca, [C.L(post.n), post.ca], [C.t("Parada con la otra mano", "Off-hand parry"), this.parada ? 1 : 0], [C.t("Ajuste", "Adjustment"), aj.ca], [C.t("Pelea a cuchillo", "Knife fighting"), a.dosDagas ? 1 : 0]);
    this.ca = { total: 10 + R.suma(partesCA), partes: partesCA, pesada: !!arm && arm.system.peso > this.pesoMax, armadura: arm ?? null, escudo: esc ?? null };
    const base = R.enTabla(C.TABLA_ATAQUE[c.ataque], nv), atq = [...m.total.ataque, [C.L(post.n), post.ataque ?? 0], [C.t("Ajuste", "Adjustment"), aj.ataque]].filter(([, v]) => v);
    this.ataque = { base, puede: post.ataque !== null, partes: atq, cc: base + (dote("reflejos-de-combate") ? M("des") : M("fue")) + R.suma(atq), dist: base + M("des") + R.suma(atq) };
    const partesIni = parte([C.t("Nivel", "Level"), nv], [C.L(C.ABREV.des), M("des")], [C.L(c.n), c.ini], ...m.total.iniciativa, [C.t("Ajuste", "Adjustment"), aj.iniciativa]);
    this.iniciativa = R.suma(partesIni); this.partesIniciativa = partesIni;
    const simples = C.ajuste("salvacionesSimples");
    this.salvaciones = R.salvaciones(c.salva, c.buena, nv, simples);
    this.partesSalvacion = parte(...m.total.salvaciones, [C.t("Ajuste", "Adjustment"), aj.salvaciones]);
    const ley = this.lealtad === "legal", afort = c.rasgos.includes("afortunado");
    this.fortuna.max = Math.max(0, (afort ? 5 : C.FORTUNA) - (this.arcano ? 1 : 0) - (ley ? 1 : 0) + this.fortunaExtra);
    this.aliadosMax = Math.max(0, 4 + M("car"));
    this.idiomasExtra = Math.max(0, M("int")); if (dote("linguista")) this.idiomasExtra = 2 * (2 + this.idiomasExtra) - 2;
    const puede = c.magia.includes("conjuro") || this.arcano;
    this.conjuros.max = puede ? Math.max(0, nv + m.n("conjuros") + aj.conjuros) : 0; this.conjuros.quedan = Math.max(0, this.conjuros.max - this.conjuros.usados);
    this.magico = c.magia.length > 0 || this.arcano || a.items.some(i => i.type === "magia");
    const tabla = C.TABLA_PX[c.px]; this.sig = tabla[nv] ?? null; this.pctPx = this.sig ? Math.max(0, Math.min(100, Math.round((this.px - tabla[nv - 1]) / (this.sig - tabla[nv - 1]) * 100))) : 100; this.sube = this.sig !== null && this.px >= this.sig;
  }
  /** El saqueador bárbaro lleva hasta cota de mallas, como el ladrón conjurador (187, 207). */
  get pesoMax() { return this.libreto === "saqueador" ? 2 : (this.tabla ?? R.clase(this))?.peso ?? 4; }
}

const ataque = () => grupo({ n: txt(), dano: txt(), veces: num(1, { min: 1 }), distancia: si() });
class CriaturaData extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    return {
      grupo: txt("monstruos"), alineamiento: de(C.ALINEAMIENTOS_CRIATURA, "neutral"), dg: txt("1d8"), pg: grupo({ value: num(5), max: num(5, { min: 1 }) }), ca: num(12), caDist: nulo(), ataque: num(1), px: num(0, { min: 0 }), ini: nulo(),
      ataques: lista(ataque()), poderes: lista(grupo({ k: txt(), n: txt(), t: txt(), salva: txt(), dano: txt(), m: si() })),
      magia: grupo({ nivel: num(0, { min: 0 }), int: num(10), sab: num(10) }), conjuros: grupo({ usados: num(0, { min: 0 }) }), nombreVerdadero: txt(), pagina: num(), clave: txt(), notas: html()
    };
  }
  prepareDerivedData() {
    const m = recoge(this.parent), n = R.dados(this.dg); this.mods = m; this.dados = n;
    this.salvaciones = R.salvaciones("guerrero", "fortaleza", n, C.ajuste("salvacionesSimples")); this.partesSalvacion = m.total.salvaciones;
    this.iniciativa = (this.ini ?? n) + m.n("iniciativa"); this.caTotal = this.ca + m.n("ca"); this.ataqueTotal = this.ataque + m.n("ataque"); this.conjuros.max = this.magia.nivel;
  }
}

const base = () => ({ clave: txt(), pagina: num(), descripcion: html() });
const cosa = () => ({ precio: num(0, { min: 0 }), cantidad: num(1, { min: 0 }), magico: si(), mods: mods(), circ: circ(), nota: txt() });
const modelo = f => class extends foundry.abstract.TypeDataModel { static defineSchema() { return { ...base(), ...f() }; } };
const ITEMS = {
  arma: modelo(() => ({ ...cosa(), dano: txt("1d6"), distancia: si(), alcance: num(0), manos: num(1), municion: si(), ataque: num(), danoExtra: num(), multiplica: num(1, { min: 1 }), puesta: si() })),
  armadura: modelo(() => ({ ...cosa(), ca: num(2), magia: num(), peso: num(1, { min: 0, max: 4 }), escudo: si(), puesta: si() })),
  equipo: modelo(() => ({ ...cosa(), grupo: txt(), municion: si(), servicio: si(), consumible: si(), puesta: si(), usar: txt(), efecto: objeto(), fuego: si(), penalSalva: num() })),
  magia: modelo(() => ({ tipo: de(C.MAGIAS, "conjuro"), nivel: num(0, { min: 0 }), atributo: de({ int: 1, sab: 1, car: 1 }), alcance: de(C.ALCANCES), duracion: txt(), componentes: txt(), salva: si(), bono: num(), aprendida: si(true), innata: si(), usada: si(), datos: objeto() })),
  habilidad: modelo(() => ({ rango: num(1, { min: 1 }) })),
  treta: modelo(() => ({ arma: txt(), mods: mods() })),
  dote: modelo(() => ({ grupo: txt("general"), fortuna: num(), dia: num(), usos: num(0, { min: 0 }), conmuta: si(), activa: si(), eleccion: txt(), mods: mods(), circ: circ(), datos: objeto() })),
  aliado: modelo(() => ({ aliado: si(true), oficio: txt(), coste: num(0, { min: 0 }), habilidades: txt(), ficha: txt() })),
  estado: modelo(() => ({ activo: si(true), mods: mods(), circ: circ(), rondas: nulo({ min: 0 }), duracion: txt(), una: si(), aguante: num(0, { min: 0 }), golpe: si(), conc: si(), st: txt(), origen: txt(), nota: txt(), sube: objeto(), fija: objeto() }))
};
export { PersonajeData, CriaturaData, ITEMS };
