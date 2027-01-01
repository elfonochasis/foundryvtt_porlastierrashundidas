import { registraDatos } from "./i18n.mjs";
/** Datos de reglas. Los textos van en pares [español, inglés]; entre paréntesis, la página impresa del manual. */
export const ID = "porlastierrashundidas";
export const RUTA = `systems/${ID}`;
export const icono = n => `${RUTA}/assets/iconos/${n}.svg`;
export const slug = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** Lengua de la interfaz: español (y catalán, gallego...) o inglés. */
export const enIngles = () => !/^(es|ca|gl|eu|ast)/.test(globalThis.game?.i18n?.lang ?? "es");
/** Elige la lengua de un par. */
/** Hash del texto español de un par [español, inglés]: su clave es «porlastierrashundidas.Par.<hash>» en lang/*.json. */
const hashPar = s => { let h = 0x811c9dc5; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };
const parTraducido = p => { const k = `porlastierrashundidas.Par.${hashPar(p[0])}`; return globalThis.game?.i18n?.has?.(k, false) ? game.i18n.localize(k) : null; };
export const L = p => (Array.isArray(p) && parTraducido(p)) || (Array.isArray(p) ? p[enIngles() ? 1 : 0] : p ?? "");
/** Texto de la interfaz en las dos lenguas. */
export const t = (es, en) => parTraducido([es, en]) ?? (enIngles() ? en : es);
/** Compendio en la lengua de la interfaz. */
export const compendio = n => game.packs.get(`${ID}.${n}${enIngles() ? "-en" : ""}`);
export const ajuste = k => game.settings.get(ID, k);
/** {clave: par} → {clave: texto}, para los desplegables. */
export const opciones = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, L(v.n ?? v)]));

/* ---------------- Personaje (7-10) ---------------- */
export const ATRIBUTOS = { fue: ["Fuerza", "Strength"], des: ["Destreza", "Dexterity"], con: ["Constitución", "Constitution"], int: ["Inteligencia", "Intelligence"], sab: ["Sabiduría", "Wisdom"], car: ["Carisma", "Charisma"] };
export const ABREV = { fue: ["FUE", "STR"], des: ["DES", "DEX"], con: ["CON", "CON"], int: ["INT", "INT"], sab: ["SAB", "WIS"], car: ["CAR", "CHA"] };
export const PISTAS = { fue: ["golpe y daño cuerpo a cuerpo", "melee to-hit and damage"], des: ["ataque a distancia, CA, iniciativa", "ranged attack, AC, initiative"], con: ["puntos de golpe por nivel", "hit points per level"], int: ["idiomas conocidos", "known languages"], sab: ["salvaciones contra control mental", "saves against mind control"], car: ["n.º máximo de aliados", "maximum number of allies"] };
export const ALINEAMIENTOS = { legal: ["Legal", "Lawful"], neutral: ["Neutral", "Neutral"], caotico: ["Caótico", "Chaotic"] };
export const ALINEAMIENTOS_CRIATURA = { ...ALINEAMIENTOS, cualquiera: ["Cualquiera", "Any"] };
export const LEALTADES = { "": ["Sin lealtad jurada", "No sworn allegiance"], legal: ["Campeón de la Ley", "Champion of Law"], neutral: ["Campeón del Equilibrio", "Champion of Balance"], caotico: ["Campeón del Caos", "Champion of Chaos"] };
export const SALVACIONES = { veneno: ["Veneno", "Poison"], aliento: ["Arma de aliento", "Breath weapon"], polimorfismo: ["Polimorfismo", "Polymorph"], conjuro: ["Conjuro", "Spell"], objeto: ["Objeto mágico", "Magic item"] };
/** Regla opcional: tres salvaciones (47). */
export const SIMPLES = { fortaleza: ["Fortaleza", "Fortitude"], reflejos: ["Reflejos", "Reflex"], voluntad: ["Voluntad", "Will"] };
export const A_SIMPLE = { veneno: "fortaleza", polimorfismo: "fortaleza", aliento: "reflejos", conjuro: "voluntad", objeto: "voluntad" };
export const BUENA = [15, 15, 13, 13, 11, 11, 9, 9, 7, 7], MALA = [16, 16, 15, 15, 14, 14, 13, 13, 12, 12];

/* ---------------- Clases (13-15, 49-51 y última página de cada libreto) ---------------- */
const rep = l => l.flatMap(([n, f]) => Array(n).fill(f));
/** Salvaciones por nivel: veneno, aliento, polimorfismo, conjuro, objeto. La de guerrero llega a 20 para los monstruos (103). */
export const TABLA_SALVACION = {
  guerrero: rep([[2, [14, 17, 15, 17, 16]], [2, [13, 16, 14, 14, 15]], [2, [11, 14, 12, 12, 13]], [2, [10, 13, 11, 11, 12]], [2, [8, 11, 9, 9, 10]], [2, [7, 10, 8, 8, 9]], [2, [5, 8, 6, 5, 7]], [2, [4, 7, 5, 4, 6]], [4, [3, 6, 4, 4, 5]]]),
  picaro: rep([[4, [13, 16, 13, 15, 14]], [4, [12, 15, 11, 13, 12]], [2, [11, 14, 9, 11, 10]]]),
  mago: rep([[5, [14, 15, 13, 12, 11]], [5, [13, 13, 11, 10, 9]]])
};
export const TABLA_ATAQUE = { guerrero: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], picaro: [0, 1, 1, 2, 3, 3, 4, 5, 5, 6], mago: [0, 1, 1, 2, 2, 3, 3, 4, 4, 5] };
export const TABLA_PX = { guerrero: [0, 2000, 4000, 8000, 16000, 32000, 64000, 120000, 240000, 360000], picaro: [0, 1500, 3000, 6000, 12000, 25000, 50000, 100000, 200000, 300000], mago: [0, 2500, 5000, 10000, 20000, 40000, 80000, 150000, 300000, 450000] };
/** Pesos de armadura, de la más ligera a la más pesada: cada clase lleva hasta uno. */
export const PESOS = { 0: ["Ninguna", "None"], 1: ["Cuero o pieles", "Leather or hides"], 2: ["Cota de mallas", "Chain mail"], 3: ["Mallas y placa pectoral", "Mail and breastplate"], 4: ["Placas completas", "Full plate"] };
export const RASGOS = {
  arma: { n: ["Arma especializada", "Weapon specialisation"], t: ["+1 a golpear y +2 al daño con el arma elegida.", "+1 to hit and +2 damage with the chosen weapon."], g: "sword-brandish", pag: 13 },
  tretas: { n: ["Tretas", "Knacks"], t: ["Una treta a nivel 1 y otra a los niveles 3, 6 y 9. Se acumulan.", "One knack at 1st level and another at 3rd, 6th and 9th. They stack."], g: "sword-clash", pag: 13 },
  afortunado: { n: ["Afortunado", "Fortune's favour"], t: ["Cinco puntos de fortuna en lugar de tres.", "Five fortune points instead of three."], g: "clover", pag: 14 },
  habilidoso: { n: ["Habilidoso", "Highly skilled"], t: ["Dos habilidades más a nivel 1 y otra en cada nivel impar, que puede mejorar una que ya tenga.", "Two more skills at 1st level and another at every odd level, which may improve one already known."], g: "skills", pag: 14 },
  conjuros: { n: ["Lanzamiento de conjuros", "Spellcasting"], t: ["Puede lanzar la magia que permite su clase.", "Can cast the kinds of magic the class allows."], g: "spell-book", pag: 15 },
  sentir: { n: ["Sentir la magia", "Sense magic"], t: ["Con concentración y unos minutos, sabe si una persona, lugar u objeto es mágico.", "With concentration and a few minutes, knows whether a person, place or thing is magical."], g: "third-eye", pag: 15 },
  arcano: { n: ["Sangre arcana", "Arcane blood"], t: ["+1 a Carisma con espíritus, demonios y elementales; conoce Exorcismo; inmune a enfermedades y venenos no mágicos; un punto de fortuna menos, y un nombre verdadero que otros pueden usar contra él.", "+1 Charisma with spirits, demons and elementals; knows Banishment; immune to disease and non-magical poison; one fortune point less, and a true name others may use against them."], g: "elf-ear", pag: 50 }
};
/** Tipos de magia: truco, conjuro, ritual. */
const cl = (n, dg, ini, peso, ataque, salva, px, rasgos, magia, buena, glifo, pag) => ({ n, dg, ini, peso, ataque, salva, px, rasgos, magia, buena, glifo, pag });
export const CLASES = {
  guerrero: cl(["Guerrero", "Warrior"], 10, 1, 4, "guerrero", "guerrero", "guerrero", ["arma", "tretas"], [], "fortaleza", "crossed-swords", 13),
  picaro: cl(["Pícaro", "Rogue"], 8, 2, 3, "picaro", "picaro", "picaro", ["afortunado", "habilidoso"], [], "reflejos", "hood", 14),
  mago: cl(["Mago", "Mage"], 6, 0, 0, "mago", "mago", "mago", ["conjuros", "sentir"], ["truco", "conjuro", "ritual"], "voluntad", "wizard-staff", 15),
  aventurero: cl(["Guerrero-pícaro (aventurero)", "Warrior-rogue (adventurer)"], 8, 1, 4, "guerrero", "picaro", "guerrero", ["arma", "afortunado"], [], "reflejos", "treasure-map", 167),
  pirata: cl(["Guerrero-pícaro (capitán pirata)", "Warrior-rogue (pirate captain)"], 10, 1, 3, "picaro", "picaro", "guerrero", ["tretas", "habilidoso"], [], "reflejos", "pirate-captain", 175),
  ladron: cl(["Pícaro-mago", "Rogue-mage"], 8, 2, 2, "picaro", "mago", "guerrero", ["habilidoso", "conjuros", "sentir"], ["conjuro"], "voluntad", "cloak-dagger", 187),
  principe: cl(["Guerrero-pícaro (príncipe)", "Warrior-rogue (prince)"], 8, 2, 4, "picaro", "picaro", "picaro", ["arma", "habilidoso"], [], "reflejos", "crown", 199),
  brujo: cl(["Guerrero-mago", "Warrior-mage"], 8, 1, 4, "guerrero", "mago", "mago", ["arma", "conjuros", "sentir"], ["truco", "ritual"], "voluntad", "crowned-skull", 51),
  bestias: cl(["Guerrero-pícaro (señor de las bestias)", "Warrior-rogue (beastmaster)"], 10, 1, 1, "guerrero", "guerrero", "guerrero", ["tretas", "afortunado"], ["truco"], "fortaleza", "wolf-head", 211)
};
/** Clase a medida (49-50): se elige cada parte. */
export const DADOS = { 6: "d6", 8: "d8", 10: "d10" };
export const FORTUNA = 3;

/** Tipos de arma (16), para la especialización. */
export const ARMAS_TIPO = { daga: ["Daga", "Dagger"], honda: ["Honda", "Sling"], porra: ["Porra", "Club"], espadapractica: ["Espada de práctica", "Practice sword"], lanza: ["Lanza", "Spear"], cayado: ["Cayado", "Staff"], maza: ["Maza", "Mace"], arco: ["Arco", "Bow"], espadacorta: ["Espada corta", "Short sword"], hachuela: ["Hachuela", "Hatchet"], espadalarga: ["Espada larga", "Longsword"], hachabatalla: ["Hacha de batalla", "Battleaxe"], arcolargo: ["Arco largo", "Longbow"], espadon: ["Espadón", "Greatsword"], granhacha: ["Gran hacha", "Greataxe"], lanzacaballeria: ["Lanza de caballería", "Lance"], alabarda: ["Alabarda", "Halberd"] };

/* ---------------- Tretas, posturas y tiradas ---------------- */
export const TRETAS = {
  arma: { n: ["Arma especializada adicional", "Additional weapon specialisation"], t: ["Arma especializada con otra arma: +1 a golpear y +2 al daño.", "Weapon specialisation with another weapon: +1 to hit and +2 damage."], g: "sword-brandish" },
  golpe: { n: ["Golpe poderoso", "Great strike"], t: ["+1 al daño con todas las armas.", "+1 damage with all weapons."], g: "sword-wound", mods: { dano: 1 } },
  defensivo: { n: ["Luchador defensivo", "Defensive fighter"], t: ["+1 a la CA.", "+1 to AC."], g: "shield-reflect", mods: { ca: 1 } },
  resistente: { n: ["Resistente", "Resilience"], t: ["+1 a todas las salvaciones.", "+1 to all saving throws."], g: "stone-wall", mods: { salvaciones: 1 } },
  veloz: { n: ["Veloz", "Fleet"], t: ["+1 a la iniciativa.", "+1 to initiative."], g: "wingfoot", mods: { iniciativa: 1 } }
};
export const POSTURAS = {
  normal: { n: ["Normal", "Normal"], t: ["Sin cambios", "No changes"], ataque: 0, ca: 0, g: "sword-in-stone" },
  agresiva: { n: ["Agresiva", "Aggressive"], t: ["+2 a golpear, -4 a la CA", "+2 to hit, -4 AC"], ataque: 2, ca: -4, g: "sword-slice" },
  defensiva: { n: ["Defensiva", "Defensive"], t: ["+2 a la CA, -4 a golpear", "+2 AC, -4 to hit"], ataque: -4, ca: 2, g: "shield" },
  protectora: { n: ["Protectora", "Protective"], t: ["+2 a la CA, no ataca y puede recibir el golpe de un amigo", "+2 AC, no attacks, may take a friend's blow"], ataque: null, ca: 2, g: "shield-reflect" },
  mando: { n: ["De mando", "Commanding"], t: ["-6 a la CA, no ataca y con Carisma da +2 a golpear a los suyos", "-6 AC, no attacks, a Charisma check gives companions +2 to hit"], ataque: null, ca: -6, g: "flying-flag" }
};
export const DIFICULTADES = { 2: ["Fácil (+2)", "Easy (+2)"], 0: ["Normal (+0)", "Normal (+0)"], "-2": ["Difícil (-2)", "Hard (-2)"], "-5": ["Muy difícil (-5)", "Very hard (-5)"], "-10": ["Casi imposible (-10)", "Nearly impossible (-10)"] };
/** Reacciones (30): modificadores y lectura del margen. */
export const REACCIONES = [[6, ["Acabas de salvar su aldea", "You just saved their village"]], [4, ["Festín en su honor o regalo exquisito", "A feast in their honour or an exquisite gift"]], [2, ["Buena reputación o ropas magníficas", "Good reputation or splendid clothes"]], [-2, ["Vas armado o tienes fama de pendenciero", "Armed among strangers, or known as a brawler"]], [-4, ["Enemigos reconocidos, o entras armado sin anunciarte", "Known enemies, or entering armed and unannounced"]], [-6, ["Te encuentran en su casa sin invitación", "Found uninvited in their home"]]];
export const REACCION = { granExito: ["Hospitalidad y confianza: los enemigos dejan de ser hostiles.", "Hospitality and trust: enemies stop being hostile."], exito: ["Trato amigable: comercian, cuentan historias y los enemigos escuchan.", "Friendly: they trade, tell stories, and enemies listen."], fallo: ["Desconfianza y prisa por acabar: los enemigos se vuelven hostiles.", "Distrust and haste to be done: enemies turn hostile."], granFallo: ["Se marchan o te echan: los enemigos atacan.", "They leave or throw you out: enemies attack."] };
/** Daño del entorno (33). */
export const CAIDAS = { 0: ["1,5 m (5 pies): nada", "5 feet: nothing"], "1d6": ["3 m (10 pies): 1d6", "10 feet: 1d6"], "3d6": ["6 m (20 pies): 3d6", "20 feet: 3d6"], "6d6": ["9 m (30 pies): 6d6", "30 feet: 6d6"] };
export const FUEGOS = { a: ["Antorcha: 1d6", "Torch: 1d6", "1d6"], b: ["Aceite en llamas: 1d6", "Burning oil: 1d6", "1d6"], c: ["Hoguera: 3d6", "Bonfire: 3d6", "3d6"], d: ["Arder en la estaca: 6d6", "Burning at the stake: 6d6", "6d6"] };
/** Montaje de viaje (40). Filas: éxito 6+, éxito, fallo, fallo 6+. */
export const VIAJES = { corto: ["Corto, hasta una semana", "Short, up to a week"], medio: ["Medio, hasta dos semanas", "Medium, up to two weeks"], largo: ["Largo", "Long"] };
export const VIAJE_TABLA = { corto: [0, 0, 1, 2], medio: [0, 1, 2, 3], largo: [1, 2, 3, 4] };
export const OBSTACULOS = [["Monstruo: una bestia con tantos dados de golpe como la suma de niveles del grupo.", "Monster: a beast with Hit Dice equal to the party's total levels."], ["Clima: tirada de atributo para no perder suministros, sufrir daño o perder empleados.", "Weather: an ability check to avoid losing supplies, taking damage or losing hirelings."], ["Humanos: piratas, recaudadores de impuestos, barcos de placer.", "Humans: pirates, tax collectors, pleasure barges."], ["Humanos: piratas desesperados, gente en apuros, un mercader modesto.", "Humans: desperate pirates, people in distress, a lowly merchant."], ["Sobrenatural: mares embrujados, elementales de agua, barcos fantasma.", "Supernatural: haunted seas, water elementals, ghost ships."], ["Geografía: arrecifes, corrientes fuertes, fiordos angostos.", "Geography: reefs, strong currents, narrow fjords."]];
/** Costes de empleados en cobres al día (25). */
export const EMPLEADOS = { porteador: [["Porteador", "Porter"], 2], animales: [["Encargado de animales", "Animal handler"], 3], soldado: [["Soldado armado", "Armed soldier"], 5], artesano: [["Herrero o artesano", "Smith or artisan"], 10], herborista: [["Herborista", "Herbalist"], 20], escriba: [["Escriba", "Scribe"], 30], sabio: [["Sabio instruido", "Learned sage"], 100] };
export const IDIOMAS = [["Lengua común de Jundarr", "Common tongue of Jundarr"], ["Oestrés", "Western tongue"], ["Lengua meridional", "Southern tongue"], ["Lengua arcana", "Arcane tongue"], ["Signos antiguos", "Ancient signs"], ["Lengua de los hombres pez", "Fishfolk tongue"], ["Lengua de los gigantes de Jutholm", "Tongue of the giants of Jutholm"]];

/* ---------------- Batallas (34-39) ---------------- */
export const TERRENOS = { rio: [["Atacar a través de un río", "Attacking across a river"], -2], alto: [["Mantener el terreno elevado", "Holding the high ground"], 2], desembarco: [["Desembarcar", "Landing from ships"], -3], castillo4: [["Mantener un castillo (+4)", "Holding a castle (+4)"], 4], castillo6: [["Mantener un castillo (+6)", "Holding a castle (+6)"], 6], castillo8: [["Mantener un castillo (+8)", "Holding a castle (+8)"], 8], flanco: [["Flanquear", "Flanking"], 1], vuelo: [["Volar contra enemigos en tierra", "Flying against grounded enemies"], 3] };
export const UNIDADES = [["1000 legionarios", "1,000 legionaries"], ["3000 guerreros bárbaros", "3,000 barbarian warriors"], ["2000 hombres pez", "2,000 fishfolk"], ["1000 bárbaros de élite", "1,000 elite barbarians"], ["6000 plebeyos aterrados", "6,000 terrified commoners"], ["4000 soldados bajo presión", "4,000 pressed soldiers"], ["10 jinetes de dragón arcanos", "10 arcane dragon riders"], ["500 guerreros arcanos", "500 arcane warriors"], ["1000 guerreros sagrados de las Llamas danzantes", "1,000 holy warriors of the Dancing Flames"], ["1 nigromante y su horda", "1 necromancer and horde"], ["500 jinetes de élite", "500 elite cavalry"], ["1500 jinetes", "1,500 cavalry"], ["2000 arqueros con arco largo", "2,000 longbow archers"], ["1 demonio mayor y su séquito", "1 greater demon and retinue"], ["3000 vástagos del Caos", "3,000 Chaos spawn"]];
export const SECUELAS = { exitos: [["Hacer daño", "Deal damage"], ["Poner en fuga al enemigo", "Rout the enemy"], ["Tomar rehenes", "Take hostages"], ["Rescatar", "Rescue"], ["Reclamar territorio", "Claim territory"], ["Saqueo", "Plunder"], ["Daño colateral", "Collateral damage"], ["Proteger de daño colateral", "Protect from collateral damage"]], fracasos: [["Recibir daño", "Take damage"], ["Puesto en fuga", "Routed"], ["Perder territorio", "Lose territory"], ["Perder saqueo", "Lose plunder"], ["Perder prisioneros o rehenes", "Lose prisoners or hostages"]] };

/* ---------------- Objetos ---------------- */
export const TIPOS = { arma: ["Arma", "Weapon"], armadura: ["Protección", "Armour"], equipo: ["Equipo", "Gear"], magia: ["Magia", "Magic"], habilidad: ["Habilidad", "Skill"], treta: ["Treta", "Knack"], dote: ["Dote", "Trait"], aliado: ["Empleado o aliado", "Hireling or ally"], estado: ["Efecto", "Effect"] };
export const MAGIAS = { truco: ["Truco", "Cantrip"], conjuro: ["Conjuro", "Spell"], ritual: ["Ritual", "Ritual"] };
export const ALCANCES = { "": ["-", "-"], personal: ["Personal", "Personal"], toque: ["Toque", "Touch"], cerca: ["Cerca", "Near"], lejos: ["Lejos", "Far"], cosmico: ["Cósmico", "Cosmic"] };
export const GRUPOS_DOTE = { general: ["Generales", "General"], alineamiento: ["De alineamiento", "Alignment"], combate: ["De combate", "Combat"], magica: ["Mágicas", "Magical"], sobrenatural: ["Sobrenaturales", "Supernatural"] };
/** Lo que un efecto, treta, dote u objeto puesto puede cambiar. */
export const MODS = { ataque: ["Ataque", "Attack"], dano: ["Daño", "Damage"], ca: ["CA", "AC"], salvaciones: ["Salvaciones", "Saves"], iniciativa: ["Iniciativa", "Initiative"], atributos: ["Tiradas de atributo", "Ability checks"], conjuros: ["Conjuros al día", "Spells per day"], fue: ["Fuerza", "Strength"], des: ["Destreza", "Dexterity"], con: ["Constitución", "Constitution"], int: ["Inteligencia", "Intelligence"], sab: ["Sabiduría", "Wisdom"], car: ["Carisma", "Charisma"] };
export const ESTADOS = {
  moribundo: { n: ["Moribundo", "Dying"], g: "half-dead" }, estable: { n: ["Estabilizado", "Stabilised"], g: "bandage-roll" }, inconsciente: { n: ["Inconsciente", "Unconscious"], g: "knocked-out-stars" }, sorprendido: { n: ["Sorprendido", "Surprised"], g: "surprised" }, concentrado: { n: ["Concentrado", "Concentrating"], g: "meditation" }, agotado: { n: ["Sin energía mágica", "Out of magic"], g: "candle-skull" }, aturdido: { n: ["Aturdido", "Stunned"], g: "stoned-skull" }, asustado: { n: ["Asustado", "Frightened"], g: "terror" }, envenenado: { n: ["Envenenado", "Poisoned"], g: "poison-bottle" }, dormido: { n: ["Dormido", "Asleep"], g: "night-sleep" }, inmovil: { n: ["Inmóvil", "Held"], g: "manacles" }, cegado: { n: ["Cegado", "Blinded"], g: "blindfold" }, derribado: { n: ["En el suelo", "Prone"], g: "falling" }, invisible: { n: ["Invisible", "Invisible"], g: "invisible" }, poseido: { n: ["Poseído", "Possessed"], g: "bad-gnome" }, volando: { n: ["Volando", "Flying"], g: "feathered-wing" }
};

/** Habilidades que cita el manual. */
export const HABILIDADES = { alerta: ["Alerta", "Alertness"], atletismo: ["Atletismo", "Athletics"], cerraduras: ["Abrir cerraduras", "Open Locks"], animales: ["Trato animal", "Animal Ken"], buscar: ["Buscar", "Searching"], carpinteria: ["Carpintería", "Carpentry"], carterismo: ["Carterismo", "Pick Pockets"], caza: ["Caza", "Hunting"], cocinar: ["Cocinar", "Cooking"], conocimiento: ["Conocimiento perdido", "Lost Lore"], cosmico: ["Saber cósmico", "Cosmic Lore"], direccion: ["Sentido de la dirección", "Direction Sense"], disfraz: ["Disfraz", "Disguise"], engano: ["Engaño", "Deceit"], estrategia: ["Estrategia", "Strategy"], etiqueta: ["Etiqueta", "Etiquette"], folclore: ["Folclore", "Folklore"], forja: ["Forja", "Smithing"], gemas: ["Gemas artesanales", "Gem Cutting"], geografia: ["Geografía", "Geography"], herboristeria: ["Herboristería", "Herbalism"], historia: ["Historia antigua", "Ancient History"], intimidacion: ["Intimidación", "Intimidation"], investigacion: ["Investigación", "Research"], mando: ["Mando", "Command"], mendigar: ["Mendigar", "Begging"], montanismo: ["Montañismo", "Mountaineering"], montar: ["Montar", "Riding"], navegar: ["Navegar", "Sailing"], rastrear: ["Rastrear", "Tracking"], rebuscar: ["Rebuscar", "Scavenging"], regatear: ["Regatear", "Haggling"], religioso: ["Conocimiento religioso", "Religious Lore"], rumores: ["Rumores", "Gossip"], sanacion: ["Sanación", "Healing"], secretos: ["Secretos prohibidos", "Forbidden Secrets"], sigilo: ["Sigilo", "Stealth"], supervivencia: ["Supervivencia", "Survival"], tactica: ["Táctica", "Tactics"], tasar: ["Tasar", "Appraisal"], trampas: ["Trampas", "Traps"] };
/** Glifos de game-icons.net. */
export const GLIFO_HAB = { alerta: "eye-target", atletismo: "run", cerraduras: "lockpicks", animales: "horse-head", buscar: "magnifying-glass", carpinteria: "hand-saw", carterismo: "snatch", caza: "deer-track", cocinar: "camp-cooking-pot", conocimiento: "scroll-unfurled", cosmico: "star-swirl", direccion: "compass", disfraz: "domino-mask", engano: "double-face-mask", estrategia: "chess-knight", etiqueta: "ample-dress", folclore: "campfire", forja: "anvil", gemas: "cut-diamond", geografia: "treasure-map", herboristeria: "herbs-bundle", historia: "stone-tablet", intimidacion: "angry-eyes", investigacion: "book-pile", mando: "bugle-call", mendigar: "receive-money", montanismo: "mountain-climbing", montar: "cavalry", navegar: "ship-wheel", rastrear: "footprint", rebuscar: "chest", regatear: "trade", religioso: "ionic-column", rumores: "conversation", sanacion: "healing", secretos: "evil-book", sigilo: "cloaked-figure-on-horseback", supervivencia: "camping-tent", tactica: "battle-gear", tasar: "gems", trampas: "wolf-trap" };
export const GLIFO_ATRIBUTO = { fue: "biceps", des: "acrobatic", con: "heart-organ", int: "brain", sab: "owl", car: "imperial-crown" };

registraDatos({ FUEGOS });
