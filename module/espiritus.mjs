/** Crear espíritus (128-133), poderes de monstruosidad (123) y poderes comunes de las criaturas, resumidos. */
const p = (es, en, tes, ten, x = {}) => ({ n: [es, en], t: [tes, ten], ...x });
/** Poderes que se eligen al crear un espíritu. px: puntos de experiencia que añade. */
export const PODERES_ESPIRITU = {
  aliento: p("Arma de aliento", "Breath Weapon", "Cada 5 rondas, 1d12 + 2 por DG a quienes tenga delante y cerca. Salvación contra arma de aliento: mitad.", "Every 5 rounds, 1d12 + 2 per HD to those in front and near. Save against breath weapon for half.", { aliento: true }),
  furioso: p("Ataque furioso", "Furious Attack", "Ataca dos veces por ronda.", "Attacks twice per round.", { veces: 2 }),
  ayuda: p("Ayuda espiritual", "Spirit Aid", "Puede llamar a 1d4 espíritus de pocos DG, que llegan en 2d6 rondas.", "May call 1d4 spirits of low HD, arriving in 2d6 rounds."),
  carisma: p("Carisma sobrenatural", "Unearthly Charisma", "Carisma 20, y ayuda a los suyos como si tuviera habilidades sociales.", "Charisma 20, and helps allies as if it had social skills."),
  conjurador: p("Conjurador", "Spellcaster", "Conoce tres conjuros y lanza cada uno una vez al día.", "Knows three spells and casts each once a day."),
  conocimiento: p("Conocimiento antinatural", "Unnatural Knowledge", "Sabe casi cualquier cosa, a juicio del DJ.", "Knows nearly anything, at the GM's discretion."),
  clima: p("Control del clima", "Weather Control", "Cambia el tiempo local, incluso de forma extrema.", "Changes the local weather, even drastically."),
  dirigir: p("Controlar y dirigir", "Control and Command", "Como acción: salvación contra polimorfismo o controla al objetivo una ronda, o dos minutos fuera de combate.", "As an action: save against polymorph or it controls the target for a round, or two minutes outside combat.", { salva: "polimorfismo" }),
  hechicero: p("Hechicero", "Sorcerer", "Lanza trucos, conjuros y rituales como un mago de nivel igual a sus DG, con INT y SAB 14.", "Casts cantrips, spells and rituals as a mage of level equal to its HD, with INT and WIS 14.", { px: 50, magia: true }),
  incorporeo: p("Incorpóreo", "Incorporeal", "Puede dejar su forma física: entonces es inmune a armas corrientes y no puede dañar a nadie.", "May shed its physical form: it is then immune to ordinary weapons and cannot harm anyone.", { px: 50 }),
  inmunidad: p("Inmunidad", "Immunity", "Solo lo hieren armas mágicas o de materiales inusuales: plata, hierro frío, pedernal.", "Harmed only by magic weapons or unusual materials: silver, cold iron, flint.", { px: 50 }),
  invisible: p("Invisible", "Invisible", "Se vuelve invisible a voluntad.", "Turns invisible at will.", { px: 50 }),
  emociones: p("Leer emociones", "Read Emotions", "Quien esté delante pasa Carisma o revela sus pensamientos: +5 al espíritu en tratos y para resistir órdenes.", "Those present pass a Charisma check or reveal their thoughts: the spirit gains +5 to bargain and resist commands."),
  maestria: p("Maestría del combate", "Combat Mastery", "+2 a golpear y al daño.", "+2 to hit and damage.", { ataque: 2, dano: 2 }),
  ritual: p("Magia ritual", "Ritual Magic", "Lanza rituales como un mago de su nivel, con INT y SAB 14.", "Casts rituals as a mage of its level, with INT and WIS 14.", { magia: true }),
  miedo: p("Miedo", "Fear", "Los cercanos salvan contra conjuro o huyen 1d4 rondas.", "Those nearby save against spells or flee for 1d4 rounds.", { salva: "conjuro" }),
  posesion: p("Posesión", "Possession", "Hasta tres veces al día. Salvación contra polimorfismo, sumando SAB, o controla el cuerpo. Si salva, el espíritu sufre 1d8 y no puede repetir.", "Up to three times a day. Save against polymorph, adding WIS, or it controls the body. On a success the spirit takes 1d8 and cannot retry.", { salva: "polimorfismo" }),
  presencia: p("Presencia peligrosa", "Dangerous Presence", "Si no ataca, 1 de daño por ronda a los cercanos, o 1d4+1 a tantos objetivos como DG tenga.", "When not attacking, 1 damage per round to those near, or 1d4+1 to as many targets as it has HD.", { px: 50 }),
  resistencia: p("Resistencia mágica", "Magic Resistance", "Resiste la magia el 15 % de las veces.", "Resists magic 15% of the time."),
  retribucion: p("Retribución", "Retribution", "1d4 a quien lo golpee cuerpo a cuerpo, salvo salvación contra arma de aliento.", "1d4 to anyone who strikes it in melee, unless they save against breath weapon.", { salva: "aliento" }),
  trucos: p("Trucos", "Cantrips", "Conoce uno o dos trucos, con INT y SAB 14.", "Knows one or two cantrips, with INT and WIS 14.", { magia: true }),
  venenoso: p("Venenoso", "Poisonous", "Quien reciba un golpe salva contra veneno o sufre 1 de daño por ronda durante 1d8 rondas.", "Those struck save against poison or take 1 damage per round for 1d8 rounds.", { salva: "veneno" }),
  volar: p("Vuelo", "Flight", "Puede volar.", "Can fly.")
};
/** Naturaleza y alineamiento que impone. */
export const NATURALEZAS = {
  ley: { a: "legal", ...p("Espíritu de la Ley", "Spirit of Law", "Una vez al día, una tirada suya da el número que quiera. La magia ajena a la Ley falla el 15 % de las veces en su presencia.", "Once a day, one of its rolls comes up as it wishes. Magic not aligned with Law fails 15% of the time in its presence.") },
  equilibrio: { a: "neutral", ...p("Fuerza del Equilibrio", "Force of Balance", "Los poderes de la Ley y del Caos fallan contra ella el 50 % de las veces. +5 a salvar contra lo que la expulse, y cura 1d4 PG por ronda.", "Powers of Law and Chaos fail against it 50% of the time. +5 to saves against banishment, and it heals 1d4 HP per round.") },
  caos: { a: "caotico", ...p("Demonio del Caos", "Demon of Chaos", "Quien lo ve salva contra polimorfismo o queda aturdido 1d4 rondas. Trucos y rituales, +3 en su presencia; la magia que daña o cura, 1d6 más.", "Those who see it save against polymorph or are stunned for 1d4 rounds. Cantrips and rituals gain +3 in its presence; harming or healing magic, 1d6 more.", { salva: "polimorfismo" }) },
  aire: { a: "neutral", ...p("Elemental de aire", "Air Elemental", "Se mueve por el aire y lo controla según sus DG.", "Moves through air and controls it according to its HD.") },
  fuego: { a: "neutral", ...p("Elemental de fuego", "Fire Elemental", "Se mueve por el fuego y lo controla según sus DG.", "Moves through fire and controls it according to its HD.") },
  tierra: { a: "neutral", ...p("Elemental de tierra", "Earth Elemental", "Se mueve por la tierra y la controla según sus DG.", "Moves through earth and controls it according to its HD.") },
  agua: { a: "neutral", ...p("Elemental de agua", "Water Elemental", "Se mueve por el agua y la controla según sus DG.", "Moves through water and controls it according to its HD.") }
};
/** Espíritus rápidos (133): dos poderes según la naturaleza. */
export const RAPIDOS = { ley: ["resistencia", "retribucion"], equilibrio: ["inmunidad", "emociones"], caos: ["maestria", "conjurador"], aire: ["clima", "incorporeo"], fuego: ["maestria", "incorporeo"], tierra: ["furioso", "inmunidad"], agua: ["inmunidad", "retribucion"] };
const pl = (n, dg, pg, ca, ataque, dano, px, poderes) => ({ n, dg, pg, ca, ataque, dano, px, poderes });
export const PLANTILLAS = {
  infimo: pl(["Espíritu ínfimo", "Least spirit"], "1d8", 5, 12, 1, "1d6", 35, 1), comun: pl(["Espíritu común", "Common spirit"], "2d8", 9, 14, 2, "1d6", 80, 1), menor: pl(["Espíritu menor", "Lesser spirit"], "3d8", 14, 15, 3, "1d6", 155, 2),
  inferior: pl(["Espíritu inferior", "Minor spirit"], "5d8", 23, 17, 5, "1d6", 430, 2), noble: pl(["Espíritu noble", "Noble spirit"], "8d8", 36, 19, 8, "1d8", 2000, 3), mayor: pl(["Espíritu mayor", "Major spirit"], "10d10", 55, 20, 10, "1d10", 4200, 4),
  superior: pl(["Espíritu superior", "Greater spirit"], "13d10", 72, 23, 13, "1d10", 8350, 4), senor: pl(["Señor de los espíritus", "Spirit lord"], "16d10", 88, 27, 16, "1d10+2", 14200, 5), dios: pl(["Dios menor", "Lesser god"], "20d12", 130, 30, 20, "1d12+6", 26800, 6)
};
export const PODERES_MONSTRUO = {
  acido: p("Ácido", "Acid", "Al morir, su sangre rocía a quien esté cuerpo a cuerpo: salvación contra arma de aliento o 1d10.", "On death its blood sprays those in melee: save against breath weapon or 1d10.", { salva: "aliento" }),
  anfibio: p("Anfibio", "Amphibious", "Igual de eficaz en el agua que en tierra.", "As capable in water as on land."),
  soplo: p("Arma de aliento", "Breath Weapon", "Una vez al día, fuego o humo venenoso a los cercanos: salvación contra arma de aliento o el daño de su mordisco.", "Once a day, fire or poison smoke to those near: save against breath weapon or take its bite damage.", { salva: "aliento" }),
  cola: p("Cola afilada", "Bladed Tail", "Un ataque más por ronda, con el daño de la garra, contra quien tenga detrás.", "One more attack per round, with claw damage, against someone behind it."),
  mirada: p("Mirada paralizante", "Paralysing Gaze", "En vez de atacar: salvación contra polimorfismo o inmóvil 1d6 rondas.", "Instead of attacking: save against polymorph or be held for 1d6 rounds.", { salva: "polimorfismo" }),
  puas: p("Púas", "Spikes", "Quien la golpee cuerpo a cuerpo pasa Destreza o sufre 1d4.", "Whoever strikes it in melee passes a Dexterity check or takes 1d4."),
  rugido: p("Rugido terrible", "Terrible Roar", "Una vez por combate: salvación contra conjuro o huir o achantarse 1d4 rondas.", "Once per fight: save against spells or flee or cower for 1d4 rounds.", { salva: "conjuro" }),
  ponzona: p("Veneno", "Poison", "Al golpear con la garra: salvación contra veneno o 1 de daño por ronda durante 1d8 rondas.", "On a claw hit: save against poison or 1 damage per round for 1d8 rounds.", { salva: "veneno" })
};
/** Comunes a muchas criaturas del bestiario. */
export const COMUNES = {
  vuelo: p("Vuelo", "Flight", "Puede volar.", "Can fly."),
  veloz: p("Veloz", "Swift", "Puede atacar a varios enemigos por ronda, un ataque a cada uno, hasta los que indica su perfil.", "May attack several enemies per round, one attack each, up to those listed."),
  espectral: p("Incorpóreo", "Incorporeal", "Solo le afectan las armas mágicas y de plata.", "Affected only by magic and silver weapons."),
  amorfo: p("Amorfo", "Amorphous", "Cambia de forma a voluntad.", "Changes shape at will."),
  nombre: p("Nombre verdadero", "True Name", "Quien lo conozca y lo pronuncie gana +5 contra él.", "Whoever knows and speaks it gains +5 against the creature."),
  dosveces: p("Dos ataques", "Two Attacks", "Ataca dos veces por ronda, al mismo enemigo o a dos.", "Attacks twice per round, at one enemy or two."),
  nomuerto: p("Muerto e inconsciente", "Dead and Mindless", "Inmune al sueño y al encantamiento.", "Immune to sleep and charm.")
};
export const TODOS = { ...PODERES_ESPIRITU, ...PODERES_MONSTRUO, ...COMUNES, ...Object.fromEntries(Object.entries(NATURALEZAS).map(([k, v]) => [`nat-${k}`, v])) };
