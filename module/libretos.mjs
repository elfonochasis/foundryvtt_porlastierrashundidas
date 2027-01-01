import { registraDatos, D } from "./i18n.mjs";
/**
 * Los trece libretos (160-211). Cada fila lleva un resumen propio [es, en]; la redacción íntegra sale del PDF del jugador.
 * Beneficio: «sab2» +2 a Sabiduría, «h:x» habilidad, «a:x» arma especializada, «t:x» treta, «m:x» magia, «p:n» platas,
 * «amigo:x» el jugador de la derecha gana +1. El cuarto elemento es un objeto y el quinto, "aliado" si es un compañero.
 */
const T = (d, q, filas, x = {}) => ({ d, q, filas, ...x });
const LEJANAS = T(12, ["¿De qué tierra procedes?", "What land do you hail from?"], [
  [["Reino próspero y en expansión del continente meridional", "Rich, growing kingdom on the southern continent"], "car2 int2 h:rumores"],
  [["Hijo de nómadas en un barco de los mares del norte", "Child of nomads on a ship of the northern seas"], "des2 con1 sab1 h:navegar"],
  [["Isla recién conquistada por la gran ciudad", "Island newly conquered by the great city"], "sab2 int1 fue1 con1"],
  [["En catamarán, entre las islas del gran archipiélago", "By outrigger among the isles of the great archipelago"], "des2 fue1 con1 h:atletismo"],
  [["Tribu guerrera: las armas de tu padre", "Warrior tribe: your father's weapons"], "fue2 con2 car1"],
  [["Tierra de interior bajo crueles sacerdotes del cielo", "Inland country under cruel priests of the sky"], "sab2 fue1 con1 car1"],
  [["Otra gran ciudad, de crimen y pobreza", "Another great city, of crime and poverty"], "des2 car2 h:sigilo"],
  [["La biblioteca amurallada de una ciudad estado del sur", "The walled library of a southern city-state"], "int2 des1 sab1 h:*conocimiento"],
  [["Ciudad estado orgullosa de sus armas y alianzas", "City-state proud of its arms and alliances"], "fue2 int2 car1"],
  [["Junto a un río fértil, bajo el gobierno de un Dios-Rey", "By a fertile river, under a God-King"], "fue1 con1 int1 sab1 h:etiqueta"],
  [["Tierra de grandes gremios de mercaderes", "Land of great merchant guilds"], "car2 sab1 des1 h:regatear"],
  [["El distante oriente, de costumbres muy distintas", "The distant east, with very different customs"], "des1 con1 int1 sab1 car1"]
], { comparte: "lejanas", mapa: "lugar" });
const CIUDAD = T(12, ["¿A qué se dedicaba tu familia en la ciudad?", "What did your family do in the city?"], [
  [["Una taberna próspera junto al puerto", "A thriving tavern by the docks"], "car2 des1 int1 h:rumores"],
  [["Nadie: te criaste solo en las calles", "No one: you raised yourself on the streets"], "fue1 des1 con1 int1 sab1"],
  [["Servían en la guardia de la ciudad", "They served in the city guard"], "fue2 con2 car1"],
  [["Un oficio, que aprendiste de niño", "A trade you learnt as a child"], "des2 int1 car1 h:*oficio"],
  [["Sirvientes en casas ricas", "Servants in richer households"], "con2 car2 sab1"],
  [["Tu madre, poco honrada, te enseñó lo suyo", "Your none-too-honest mother taught you all she knew"], "des2 con1 car1 h:carterismo"],
  [["Mercaderes venidos a menos", "Merchants who lost their fortune"], "sab2 car2 h:mendigar"],
  [["Refugiados de una guerra o un desastre", "Refugees from war or disaster"], "con2 sab2 h:supervivencia"],
  [["Una de las grandes casas: ocio y estudio", "One of the great houses: leisure and study"], "int2 sab2 car1"],
  [["Padre marinero, casi siempre ausente", "A sailor father, seldom seen"], "fue1 des1 int1 sab1 h:*oficio"],
  [["Dicen que tu madre fue aventurera", "They say your mother was a great adventurer"], "fue2 car1 sab1 h:rumores"],
  [["Devotos de uno de los templos", "Devotees of one of the temples"], "sab2 int1 con1 h:religioso"]
], { comparte: "ciudad", mapa: "lugar" });
const CONFIN = T(12, ["¿Dónde están tus tierras ancestrales?", "Where are your ancestral lands?"], [
  [["Montañas frías del noroeste", "Cold mountains to the northwest"], "con2 fue1 des1 h:montanismo"],
  [["Arenas abrasadoras del sur", "Scorching southern sands"], "sab2 con1 int1 car1"],
  [["Isla de junglas y bestias", "Island of jungles and beasts"], "sab2 fue1 des1 con1"],
  [["Isla oculta de pastores armados", "Hidden island of armed herders"], "fue2 des1 car1 h:animales"],
  [["Archipiélago en guerra consigo mismo", "Archipelago at war with itself"], "car2 des1 int1 h:navegar"],
  [["Colinas yermas que empujan a la piratería", "Barren hills that drive folk to piracy"], "des2 fue1 int1 car1"],
  [["Pantanos llenos de criaturas temidas", "Swamps full of dreaded creatures"], "con2 fue1 des1 sab1"],
  [["Marismas rocosas del oeste, entre tormentas", "Rocky western marshes, beset by storms"], "int2 fue1 des1 h:sigilo"],
  [["Isla de bosques con cosas olvidadas", "Forest island of forgotten things"], "sab2 des1 int1 h:caza"],
  [["Tierra verde que se disputan tres reyes", "Green land fought over by three kings"], "car2 con1 int1 h:mando"],
  [["Tierra de hierro meteórico y lugares sagrados", "Land of sky-iron and holy places"], "fue2 int2 des1"],
  [["La tundra helada del noreste", "The frozen northeastern tundra"], "con2 fue1 sab1 h:supervivencia"]
], { comparte: "confin", mapa: "lugar" });
const ARCANA = T(12, ["¿De qué familia arcana desciendes?", "What arcane family are you descended from?"], [
  [["Soñadores en una isla de fincas decadentes", "Dreamers on an isle of decaying estates"], "int2 car2 con1"],
  [["Un padre viajero que te llevó con él", "A wandering father who took you along"], "fue1 des1 con1 sab1 car1"],
  [["Aspirantes al trono imperial en ruinas", "Claimants to the ruined imperial throne"], "car2 con2 fue1 h:mando"],
  [["Una de las últimas señoras de los dragones", "One of the last ladies of dragons"], "fue2 con1 int1 h:animales"],
  [["La última metrópolis, que aún se cree dueña del mundo", "The last metropolis, still sure it rules the world"], "fue1 des1 int1 sab1 car1"],
  [["Un taller de cosas bellas e inútiles", "A workshop of lovely, useless things"], "des2 con1 int1 h:gemas"],
  [["Una torre lejana, a solas con tus estudios", "A faraway tower, alone with your studies"], "int2 sab2 h:historia"],
  [["Huérfano que aprendió a defenderse", "An orphan who learnt to fend for themself"], "con2 sab2 h:supervivencia"],
  [["Amo de la casa desde muy joven", "Master of the house from an early age"], "int2 sab2 des1"],
  [["Los señores de los caballos mágicos", "The lords of the magic horses"], "des2 con1 int1 sab1 h:montar"],
  [["Criado por un sirviente demoníaco", "Raised by a bound demonic servant"], "fue1 des1 int1 car1 h:secretos"],
  [["Padres que comerciaban con mortales", "Parents who traded with mortals"], "sab2 con1 car1 h:folclore"]
], { comparte: "arcano", mapa: "lugar" });
const NINEZ = T(8, ["¿Cómo te distinguías de niño?", "How did you stand out as a child?"], [
  [["Nunca perdías una pelea", "You never lost a fight"], "fue2 sab1"], [["Ganabas a cualquier juego", "You won at any game"], "des2 int1"], [["Eras el más duro", "You were the toughest"], "con2 car1"], [["No se te escapaba un secreto", "No secret escaped you"], "int2 des1"],
  [["Te gustaba irte lejos, solo", "You liked to wander off alone"], "sab2 con1"], [["Le caías bien a todo el mundo", "Everybody liked you"], "car2 fue1"], [["Ya buscabas aventuras", "You already sought adventure"], "fue1 con1 car1"], [["Aprendías un poco de todos", "You learnt a little from everyone"], "des1 int1 sab1"]
]);
/* Contactos en la gran ciudad: se repiten entre libretos. */
const K = {
  capitan: [["Un capitán de la guardia que te cuenta sus guerras", "A guard captain who swaps war stories"], "fue1 sab1 car1"], bailarin: [["Un bailarín del gran mercado", "A dancer from the great market"], "des2 sab1"], aristocrata: [["Un aristócrata aficionado a los tugurios", "An aristocrat fond of low dives"], "con1 int1 car1"],
  biblioteca: [["Un asistente de la Gran Biblioteca", "An assistant at the Great Library"], "int2 des1"], jardin: [["Un hombre rico con un gran jardín", "A rich man with an elaborate garden"], "sab2 des1"], posada: [["El dueño de una posada sospechosa", "The owner of a shady inn"], "car2 con1"],
  erudito: [["Un sabio de tierras lejanas", "A learned sage from far lands"], "con1 int1 sab1"], pozo: [["El amo de un pozo de lucha ilegal", "The master of an illegal fighting pit"], "fue1 con1 car1"], prometido: [["Estás prometido con el hijo o la hija de un rico mercader", "You are betrothed to a rich merchant's child"], "sab2 fue1"],
  veterano: [["Un veterano retirado de cien batallas", "A retired veteran of a hundred battles"], "con1 int1 sab1"], sacerdote: [["El sacerdote de uno de los muchos dioses", "A priest of one of the many gods"], "sab2 int1"], retirado: [["Un capitán pirata retirado", "A retired pirate captain"], "fue1 des1 car1"],
  aprendiz: [["El aprendiz de un hechicero, que vende secretos", "A sorcerer's apprentice who trades secrets"], "int2 car1"], rival: [["Un capitán rival con quien compartes historias", "A rival captain with whom you trade boasts"], "sab2 con1"], ladron: [["Un ladrón de talento", "A talented thief"], "des1 con1 int1"],
  tribu: [["Un guerrero de una tribu rival", "A warrior from a rival tribe"], "fue1 des1 con1"], teologo: [["Un sacerdote de otro dios con quien debates", "Another god's priest, for theological debate"], "con1 int1 sab1"], perista: [["Un perista que siempre tiene comprador", "A fence who always knows a buyer"], "des1 int1 car1"],
  gremio: [["Un rival del gremio, entre historias e insultos", "A guild rival, all tales and insults"], "con1 int1 car1"], guardia: [["Un guardia a sueldo tuyo, y buen bebedor", "A city guard on your payroll, and good drinking company"], "fue1 con1 sab1"], arcano: [["Otro arcano que vive entre mortales", "Another arcane one living among mortals"], "des1 int1 car1"]
};
const contacto = ks => T(8, ["¿Quién es tu contacto más valioso en la gran ciudad?", "Who is your most valued contact in the great city?"], ks.split(" ").map(k => K[k]), { mapa: "pnj", contactos: true });
const DEJASTE = T(6, ["¿Qué te hizo dejar a tu pueblo?", "What made you leave your people?"], [
  [["Solo tú sobreviviste a una larga guerra", "You alone survived a long war"], "des2 h:sigilo"], [["Comerciabas con el secreto del acero", "You traded on the secret of steel"], "fue2 h:forja"], [["Una cacería sin fin, guiada por los signos", "An endless hunt, ordained by the signs"], "con2 h:caza"],
  [["La ira de los dioses dispersó a los tuyos", "The gods' wrath scattered your folk"], "sab2 h:supervivencia"], [["Cautivo de piratas, acabaste de capitán", "Captured by pirates, you became their captain"], "car2 h:intimidacion"], [["Vengaste tu hogar destruido", "You avenged your ruined home"], "int2 h:alerta"]
]);
const amigo = (q, filas) => T(6, q, filas, { amigo: true });

export const LIBRETOS = {
  cabalista: {
    n: ["El alto cabalista", "The high cabalist"], origen: ["Mago de tierras lejanas", "Mage from distant lands"], clase: "mago", pag: 160, base: ["int", "sab"], glifo: "pentacle", dotes: ["conjurador-habilidoso", "amigo-de-los-espiritus"],
    da: "h:secretos m:mano-de-voluntad m:refugio-oculto", equipo: "daga", cosas: [["Túnicas elaboradas", "Elaborate robes"], ["Componentes de rituales", "Ritual components"], ["Libro de conjuros", "Spell book"], ["Apartamento con refugio escondido", "Apartment with a hidden sanctum"]], dinero: "4d6",
    tablas: [LEJANAS, NINEZ, T(6, ["¿Cómo aprendiste las artes arcanas?", "How did you learn the arcane arts?"], [
      [["Con una secta de adoradores del fuego", "With a sect of fire worshippers"], D("porlastierrashundidas.Datos._.Int2Con1HSupervivenciaMSegunda", "int2 con1 h:supervivencia m:segunda-vista m:desafiar-a-las-llamas m:encantar-las-llamas")], [["Último de un linaje de brujas y hechiceros", "Last of a line of witches and sorcerers"], D("porlastierrashundidas.Datos._.Sab2Des1HEnganoMMaldicion", "sab2 des1 h:engano m:maldicion m:plaga-de-la-soledad m:baculo-de-fuerza")], [["De un invocador de demonios, antes de matarlo", "From a demon summoner, before you slew him"], D("porlastierrashundidas.Datos._.Int2Car1HSecretosMSegunda", "int2 car1 h:secretos m:segunda-vista m:circulo-de-proteccion m:invocacion")],
      [["En una sociedad secreta de verdades ocultas", "In a secret society of hidden truths"], D("porlastierrashundidas.Datos._.Int2Des1HSecretosMLuz", "int2 des1 h:secretos m:luz-del-mago m:palabra-de-coraje m:experimento-arcano")], [["En una cábala que buscaba la inmortalidad", "In a cabal seeking immortality"], D("porlastierrashundidas.Datos._.Sab2Con1HHerboristeriaMBendicion", "sab2 con1 h:herboristeria m:bendicion m:reanimar-a-los-muertos m:sueno-del-inocente")], [["De un hechicero errante, vendedor de baratijas", "From a wandering sorcerer who sold trinkets"], D("porlastierrashundidas.Datos._.Sab2Con1HNavegarMFascinacion", "sab2 con1 h:navegar m:fascinacion m:gobernar-los-elementos m:amigo-de-las-olas")]
    ], { mapa: "lugar" }), T(6, ["¿Cómo llegaste a la gran ciudad?", "How did you come to the great city?"], [
      [["Huyendo de un aquelarre", "Fleeing a coven"], D("porlastierrashundidas.Datos._.Con2MLlamarLaTormenta", "con2 m:llamar-la-tormenta")], [["Buscando a un mago rival, al que venciste", "Seeking a rival mage, whom you beat"], D("porlastierrashundidas.Datos._.Fue2MManoDeLaArpia", "fue2 m:mano-de-la-arpia")], [["Un guerrero bárbaro descubrió tu refugio", "A barbarian warrior found your sanctum"], D("porlastierrashundidas.Datos._.Int2MLlamarALaBruma", "int2 m:llamar-a-la-bruma")],
      [["Un sacerdote te invitó en un código secreto", "A priest invited you in secret code"], "sab2 m:prevision"], [["Como mago de corte de un aristócrata", "As an aristocrat's court mage"], "car2 m:vincular-familiar"], [["Por un contacto en el gremio de ladrones", "Through a contact in the thieves' guild"], "des2 m:sirviente-invisible"]
    ]), contacto("capitan bailarin aristocrata biblioteca jardin posada erudito pozo"), amigo(["¿Qué pasó cuando retasteis a un hechicero de la ciudad?", "What happened when you two challenged a sorcerer of the city?"], [
      [["Perdidos en túneles de ilusiones", "Lost in tunnels of illusion"], "sab2 m:ilusion-mayor amigo:sab"], [["Perdidos entre ilusiones extrañas", "Lost among strange illusions"], "int2 m:exorcismo amigo:int"], [["Un matón a sueldo hirió a tu amigo", "A hired guard badly hurt your friend"], D("porlastierrashundidas.Datos._.Con2MToqueCurativoAmigoCon", "con2 m:toque-curativo amigo:con")],
      [["Un duelo arcano, con tu amigo de distracción", "An arcane duel, your friend the distraction"], "sab2 m:contraconjuro amigo:sab"], [["Os separó, pero tu amigo volvió", "He split you up, but your friend came back"], D("porlastierrashundidas.Datos._.Int2MLasVocesIntersticialesAmigo", "int2 m:las-voces-intersticiales amigo:int")], [["Temblaba ante ti; tu amigo puso la daga", "He quailed before you; your friend held the dagger"], "des2 m:presencia-aterradora amigo:des"]
    ]), T(6, ["¿Qué tesoro arcano tienes?", "What arcane treasure do you own?"], [
      [["Una daga de metal de otro mundo", "A dagger of otherworldly metal"], "des2", ["Daga mágica", "Magic dagger"]], [["Un libro de historia con mapas", "A history book with many maps"], "sab2", ["Gran tomo", "Great tome"]], [["El favor de una hechicera sureña", "The favour of a southern sorceress"], "car2", ["Carta pintada", "Painted card"]],
      [["Una vara de tejo tallada", "A carved yew staff"], "fue2", ["Vara de mago", "Mage's staff"]], [["Una piedra de visión de un culto oriental", "A seeing stone from an eastern cult"], "int2", ["Bola de cristal", "Crystal ball"]], [["Una pintura de ritos mistéricos", "A painting of mystery rites"], "con2", ["Extraña pintura", "Strange painting"]]
    ])]
  },
  aventurero: {
    n: ["El aventurero arrojado", "The daring adventurer"], origen: ["Guerrero-pícaro de la gran ciudad", "Warrior-rogue from the great city"], clase: "aventurero", pag: 164, base: ["sab", "des"], glifo: "treasure-map", dotes: ["gran-valor", "tenaz"],
    da: "h:buscar", equipo: "daga cota", cosas: [["Colección de recuerdos", "Collection of mementoes"], ["Tres pistas de futuras aventuras", "Three leads to future adventures"], ["Casita propia", "Small private house"]], dinero: "4d6",
    tablas: [CIUDAD, NINEZ, T(6, ["¿Cómo entrenaste para tu primera aventura?", "How did you train for your first adventure?"], [
      [["Con el séquito de una noble", "In a noblewoman's retinue"], "fue2 car1 a:espadon"], [["De la mano de una anciana aventurera", "Under an old adventuress"], "des2 int1 a:espadalarga"], [["En los muros del puerto, con la guardia", "On the harbour walls, with the guard"], "des2 con1 a:arcolargo"],
      [["En la infantería de unos mercenarios", "In a mercenary company's infantry"], "con2 fue1 a:lanza"], [["Con cazadores de las islas del sur", "With hunters from the southern isles"], "con2 sab1 a:arco"], [["Un bárbaro te llevó para reírse", "A barbarian took you along for a laugh"], "fue2 des1 a:hachabatalla"]
    ], { mapa: "lugar" }), T(6, ["¿Qué has aprendido en tus aventuras?", "What have you learnt on your adventures?"], [
      [["A trabajar en toda clase de navíos", "To work on ships of every kind"], "sab2 h:navegar"], [["El pasado del mundo y sus secretos", "The world's past and its secrets"], "int2 h:historia"], [["A no dejarte ver", "To go unseen"], "des2 h:sigilo"],
      [["A escalar y saltar entre tejados", "To climb and leap across rooftops"], "fue2 h:atletismo"], [["A vivir lejos de toda comodidad", "To live far from any comfort"], "con2 h:supervivencia"], [["A callar a tiempo y salirte con la tuya", "To hold your tongue and get your way"], "car2 h:engano"]
    ]), contacto("capitan bailarin aristocrata biblioteca prometido posada veterano pozo"), amigo(["¿Qué pasó en tu última aventura con un amigo?", "What happened on your last adventure with a friend?"], [
      [["Escapasteis de un templo enterrado", "You two escaped a buried temple"], "des2 amigo:des"], [["Robasteis en la torre de dos hechiceras", "You robbed the tower of two sorceresses"], "fue2 amigo:fue"], [["Luchasteis en una guerra de una isla oriental", "You fought in an eastern island war"], D("porlastierrashundidas.Datos._.Con2AmigoCon", "con2 amigo:con")],
      [["Expulsasteis a unos esclavistas del oeste", "You drove slavers out of the west"], "fue2 amigo:fue"], [["Buscasteis un manantial mágico en las estepas", "You sought a magic spring on the steppe"], D("porlastierrashundidas.Datos._.Con2AmigoCon", "con2 amigo:con")], [["Derrocasteis a un tirano campeón de la Ley", "You overthrew a tyrant champion of Law"], "des2 amigo:des"]
    ]), T(6, ["¿Qué tesoro trajiste?", "What treasure did you bring back?"], [
      [["Un cofre con una fortuna robada", "A chest holding a stolen fortune"], "des2 p:550"], [["Un corcel de establos reales", "A steed from royal stables"], "sab2", ["Corcel de estirpe inusual", "Steed of unusual breeding"], "aliado"], [["Las vestiduras de un noble extranjero", "A foreign noble's vestments"], "car2", ["Ropajes inusuales", "Unusual clothing"]],
      [["Un tomo mágico que no sabes leer", "A magic tome you cannot read"], "sab2", ["Libro de conjuros", "Spell book"]], [["Un compañero de tierras lejanas", "A companion from distant lands"], "int2", ["Compañero de viaje", "Travelling companion"], "aliado"], [["El arma de un enemigo vencido", "A fallen foe's weapon"], "con2", ["Arma inusual", "Unusual weapon"]]
    ])]
  },
  campeon: {
    n: ["El campeón cósmico", "The cosmic champion"], origen: ["Guerrero de tierras lejanas", "Warrior from distant lands"], clase: "guerrero", pag: 168, base: ["fue", "sab"], glifo: "eclipse-flare", dotes: ["*alineamiento"], campeon: true,
    da: "h:cosmico", equipo: "daga coraza especializada", cosas: [["Símbolo de tu poder cósmico", "Symbol of your cosmic power"], ["Mochila con provisiones para varias semanas", "Pack with several weeks' provisions"]], dinero: "0",
    tablas: [LEJANAS, NINEZ, T(6, ["¿En qué bando entraste en la guerra eterna?", "Which side did you join in the eternal war?"], [
      [["Te llamaron en sueños a defender otros planos", "Dreams called you to defend other planes"], "int2 con1 a:espadalarga ley"], [["Una banda extraña cayó sobre tu tierra", "A strange warband fell upon your homeland"], "fue2 con1 a:hachabatalla equilibrio"], [["Subiste una noche a un barco del destino", "One night you boarded a ship of fate"], "sab2 des1 a:espadalarga caos"],
      [["Un hechicero te llevó contra su rival", "A sorcerer led you against his rival"], "fue2 car1 a:espadon ley"], [["Una diosa del Caos te crio para su guerra", "A Chaos goddess raised you for her war"], "con2 int1 a:espadalarga caos"], [["Festejaste con los dioses en una ciudad eterna", "You feasted with gods in an eternal city"], "con2 car1 a:lanza caos"]
    ], { mapa: "lugar" }), T(6, ["¿Qué te trajo a la gran ciudad?", "What brought you to the great city?"], [
      [["El mar, tras una gran batalla naval", "The sea, after a great naval battle"], "fue2 h:mando"], [["La flota imperial te halló abandonado", "The imperial fleet found you marooned"], "con2 h:supervivencia"], [["Un sacerdote te invocó y te aloja", "A priest summoned you and gives you lodging"], "int2 h:cosmico"],
      [["Una noble que se cree jugadora", "A noblewoman who thinks she is a player"], "car2 h:etiqueta"], [["Devolviste a casa a un ladrón perdido", "You brought a lost thief home"], "sab2 h:direccion"], [["Los sueños, tras un campeón rival", "Dreams, on a rival champion's trail"], "int2 h:investigacion"]
    ]), contacto("capitan bailarin aristocrata sacerdote retirado posada veterano pozo"), amigo(["¿Qué pasó cuando retasteis a un hechicero de la ciudad?", "What happened when you two challenged a sorcerer of the city?"], [
      [["Combatisteis demonios en otro mundo", "You fought demons on another world"], "fue2 t:resistente amigo:fue"], [["Un dios jugó contigo y mataste a un inocente", "A god toyed with you and you slew an innocent"], D("porlastierrashundidas.Datos._.Con2TGolpeAmigoCon", "con2 t:golpe amigo:con")], [["Disteis muerte a una hechicera ancestral", "You slew an ancient sorceress"], D("porlastierrashundidas.Datos._.Con2TVelozAmigoCon", "con2 t:veloz amigo:con")],
      [["Vencisteis a un señor de la guerra del oeste", "You beat a western warlord"], "des2 t:golpe amigo:des"], [["Destruiste tres templos en una noche", "You razed three temples in one night"], "des2 t:resistente amigo:des"], [["Un portal de obsidiana en el sótano de una posada", "An obsidian portal beneath an inn"], "fue2 t:arma amigo:fue"]
    ]), T(6, ["¿Qué signo de la pugna portas?", "What sign of the struggle do you bear?"], [
      [["Un estandarte con un signo cósmico", "A banner with a cosmic sign"], "car2", ["Estandarte", "Banner"]], [["Un arma encantada de origen extraño", "An enchanted weapon of strange origin"], "des2", ["Arma mágica", "Magic weapon"]], [["Armadura con los signos de tu lealtad", "Armour showing your allegiance"], "con2", ["Armadura ornada", "Ornate armour"]],
      [["Un barco que navega a otros mundos", "A small boat that sails to other worlds"], "sab2", ["Esquife de otro mundo", "Otherworldly skiff"]], [["La mano de un dios muerto", "The hand of a dead god"], "fue2", ["Guantelete enjoyado", "Jewelled gauntlet"]], [["Un corcel de ocho patas", "An eight-legged steed"], "int2", ["Corcel de ocho patas", "Eight-legged steed"], "aliado"]
    ])]
  },
  pirata: {
    n: ["El capitán pirata", "The pirate captain"], origen: ["Guerrero-pícaro de tierras lejanas", "Warrior-rogue from distant lands"], clase: "pirata", pag: 172, base: ["sab", "car"], glifo: "pirate-captain", dotes: ["duelista", "lider-de-hombres"],
    da: "h:navegar", equipo: "daga cuero eleccion", cosas: [["Barco pequeño y rápido", "Small, fast ship"], ["Tripulación de una docena, casi toda leal", "Mostly loyal crew of about a dozen"]], dinero: "5d6 + 20",
    tablas: [LEJANAS, NINEZ, T(6, ["¿Por qué te hiciste pirata?", "Why did you turn pirate?"], [
      [["Un gobernante os acusó de un crimen", "A ruler accused you of a crime"], "des2 sab1 h:sigilo"], [["Las flotas de la ciudad os lo quitaron todo", "The city's fleets took everything you had"], "con2 int1 h:rebuscar"], [["Liberaste un cargamento de esclavos", "You freed a cargo of slaves"], "car2 fue1 h:mando"],
      [["Tu captor pirata acabó de mentor", "Your pirate captor became your mentor"], "car2 des1 h:mando"], [["Por los tesoros de los grandes barcos", "For the treasures of the great ships"], "fue2 int1 h:tasar"], [["Unos piratas te salvaron de la guerra", "Pirates rescued you from war"], "sab2 con1 h:navegar"]
    ], { mapa: "lugar" }), T(6, ["¿Cómo llegaste a capitán?", "How did you rise to captain?"], [
      [["Pusiste la mayor parte para comprar el barco", "You paid the largest share for the ship"], "sab2 h:regatear"], [["Tu capitán te retó, borracho, a duelo", "Your drunken captain challenged you"], "fue2 h:intimidacion"], [["Lideraste un motín", "You led a mutiny"], "con2 h:engano"],
      [["Te llevaste el barco tú solo, de noche", "You stole the ship alone by night"], "des2 h:sigilo"], [["La tripulación te eligió tras la batalla", "The crew chose you after a battle"], "car2 h:mando"], [["Fue el pago de un señor elemental", "It was an elemental lord's payment"], "int2 h:secretos"]
    ]), contacto("capitan bailarin aristocrata aprendiz rival posada veterano pozo"), amigo(["¿Qué pasó en tu misión con un amigo en los mares?", "What happened on a mission at sea with a friend?"], [
      [["Escapasteis por los bajíos de un barco mayor", "You slipped a bigger ship through the shoals"], "sab2 t:resistente h:alerta amigo:sab"], [["Un demonio tentacular quiso hundiros", "A tentacled demon tried to sink you"], "fue2 t:golpe h:atletismo amigo:fue"], [["Encallasteis de tanto oro", "You ran aground, too heavy with gold"], "des2 t:veloz h:carpinteria amigo:des"],
      [["Saqueasteis la ciudad de un tirano", "You sacked a tyrant's city"], "int2 t:veloz h:estrategia amigo:int"], [["Os atacó una cruel dama arcana", "A cruel arcane lady attacked you"], D("porlastierrashundidas.Datos._.Con2TDefensivoHAlertaAmigo", "con2 t:defensivo h:alerta amigo:con")], [["Parlamentasteis con el rey de los hombres pez", "You parleyed with the king of the fishfolk"], "car2 t:resistente h:etiqueta amigo:car"]
    ]), T(6, ["¿Quién es tu segundo al mando?", "Who is your second-in-command?"], [
      [["Un guerrero bárbaro devoto", "A devoted barbarian warrior"], "fue2", ["Guerrero bárbaro", "Barbarian warrior"], "aliado"], [["Un aprendiz fracasado que habla con los vientos", "A failed apprentice who speaks with winds"], "sab2", ["Aprendiz fracasado", "Failed apprentice"], "aliado"], [["Un viejo lobo de mar", "An old sea dog"], "car2", ["Viejo lobo de mar", "Old sea dog"], "aliado"],
      [["Un joven que te imita", "A youth who copies you"], "des2", ["Joven entusiasta", "Eager youth"], "aliado"], [["Un hombre frío que mejora tus planes", "A cold man who improves your plans"], "int2", ["Estratega desapasionado", "Dispassionate planner"], "aliado"], [["Un esclavo liberado con ansias de venganza", "A freed slave bent on revenge"], "con2", ["Esclavo liberado", "Freed slave"], "aliado"]
    ])]
  },
  conquistador: {
    n: ["El conquistador bárbaro", "The barbarian conqueror"], origen: ["Guerrero del confín del mundo", "Warrior from the world's edge"], clase: "guerrero", pag: 176, base: ["fue", "con"], glifo: "barbarian", dotes: ["reservas-de-fuerza", "combate-desarmado"],
    da: "h:alerta", equipo: "daga especializada", cosas: [["Habitación en una pequeña posada", "Room in a small inn"]], dinero: "4d6",
    tablas: [CONFIN, NINEZ, T(6, ["¿Cómo llegó el filo a tu mano?", "How did the blade first come to your hand?"], [
      [["Defendiendo tu pueblo de unas criaturas", "Defending your village from creatures"], "fue2 car1 a:hachabatalla"], [["Tu abuelo te enseñó a forjarlo", "Your grandfather taught you to forge it"], "des2 fue1 a:espadalarga"], [["Cazando grandes rebaños", "Hunting the great herds"], "con2 sab1 a:lanza"],
      [["En tu primera incursión, muy joven", "On your first raid, very young"], "fue2 int1 a:espadon"], [["Compitiendo contra otras tribus", "Competing against other tribes"], "des2 car1 a:lanza"], [["Velando contra cien espíritus", "Keeping vigil against a hundred spirits"], "con2 sab1 a:espadalarga"]
    ], { mapa: "lugar" }), DEJASTE, contacto("capitan bailarin ladron tribu retirado posada veterano pozo"), amigo(["¿Por qué os desterraron de una ciudad del sur?", "Why were you two banished from a southern city?"], [
      [["Matar allí, aun defendiéndose, es exilio", "Killing there, even in self-defence, means exile"], "des2 t:golpe amigo:des"], [["Matasteis al hechicero que la explotaba", "You slew the sorcerer who preyed on it"], "sab2 t:resistente amigo:sab"], [["Robasteis un ídolo, riendo", "You stole an idol, laughing"], D("porlastierrashundidas.Datos._.Con2TVelozAmigoCon", "con2 t:veloz amigo:con")],
      [["Rompiste el corazón de un heredero", "You broke an heir's heart"], "fue2 t:defensivo amigo:fue"], [["Ajusticiasteis a un mercader timador", "You executed a cheating merchant"], "fue2 t:golpe amigo:fue"], [["Una fiesta, una resaca y una orden de arresto", "A party, a hangover and an arrest warrant"], D("porlastierrashundidas.Datos._.Con2TResistenteAmigoCon", "con2 t:resistente amigo:con")]
    ]), T(6, ["¿Qué tesoro valoras más?", "What treasure do you value most?"], [
      [["La gema de la Torre de las Serpientes", "The gem from the Tower of Serpents"], "con2", ["Gran gema", "Great gem"]], [["Tu filo ancestral", "Your ancestral blade"], "fue2", ["Arma antigua", "Ancient weapon"]], [["Una tela tomada a un rico mercader", "Cloth taken from a rich merchant"], "des2", ["Sedas delicadas y caras", "Fine, costly silks"]],
      [["Una bestia salvaje y fiel", "A wild and faithful beast"], "sab2", ["Bestia salvaje", "Wild beast"], "aliado"], [["Un cofre de monedas saqueadas", "A chest of plundered coin"], "int2 p:400"], [["Un brazalete con runas", "A rune-graven bracelet"], "car2", ["Brazalete mágico", "Magic bracelet"]]
    ])]
  },
  guardian: {
    n: ["El guardián del templo", "The temple keeper"], origen: ["Mago de la gran ciudad", "Mage from the great city"], clase: "mago", pag: 180, base: ["int", "sab"], glifo: "greek-temple", dotes: ["agudeza", "ritualista-flexible"],
    da: "h:religioso m:bendicion m:aura-de-poder", equipo: "eleccion", cosas: [["Túnicas sacerdotales", "Priestly robes"], ["El templo y sus empleados", "The temple and its staff"]], aliado: ["Sacerdote asistente", "Assistant priest"], dinero: "4d6",
    tablas: [CIUDAD, NINEZ, T(6, ["¿A qué dios sigues?", "Which god do you follow?"], [
      [["Un señor o dama elemental", "An elemental lord or lady"], D("porlastierrashundidas.Datos._.Int2Con1HAtletismoMSegunda", "int2 con1 h:atletismo m:segunda-vista m:gobernar-los-elementos m:soportar-los-elementos")], [["Un príncipe demonio del Caos", "A demon prince of Chaos"], D("porlastierrashundidas.Datos._.Int2Fue1HSecretosMSegunda", "int2 fue1 h:secretos m:segunda-vista m:exorcismo m:mano-de-la-arpia")], [["Una infalible dama de la Ley", "An unerring lady of Law"], "int2 con1 h:investigacion m:segunda-vista m:vision-clara m:exorcismo"],
      [["Un dios extranjero e impopular", "An unpopular foreign god"], D("porlastierrashundidas.Datos._.Sab2Int1HEnganoMConjurar", "sab2 int1 h:engano m:conjurar-sonido m:plaga-de-la-soledad m:baculo-de-fuerza")], [["Un señor de las bestias", "A lord of beasts"], "sab2 con1 h:supervivencia m:comprension-animal m:llamada-salvaje m:vincular-familiar"], [["El Equilibrio Cósmico", "The Cosmic Balance"], D("porlastierrashundidas.Datos._.Int2Con1HAlertaMLuz", "int2 con1 h:alerta m:luz-del-mago m:vision-clara m:refugio-oculto")]
    ], { mapa: "lugar" }), T(6, ["¿Qué tipo de templo atiendes?", "What kind of temple do you tend?"], [
      [["Magnífico, con patrones ricos", "Magnificent, with rich patrons"], "car2 m:prevision"], [["Oculto en una casa, posada o tienda", "Hidden in a house, inn or shop"], D("porlastierrashundidas.Datos._.Des2MCentinelaDeLaBruja", "des2 m:centinela-de-la-bruja")], [["Un altar a cielo abierto", "An altar under the open sky"], D("porlastierrashundidas.Datos._.Con2MArmaduraDeMago", "con2 m:armadura-de-mago")],
      [["Compartido con tres dioses rivales", "Shared with three rival gods"], "fue2 m:bendecir-alimentos"], [["De mármol, sencillo y hermoso", "Of marble, plain and lovely"], "int2 m:piedras-magicas"], [["El de un dios caído y olvidado", "That of a fallen, forgotten god"], D("porlastierrashundidas.Datos._.Sab2MCirculoDeProteccion", "sab2 m:circulo-de-proteccion")]
    ]), contacto("teologo bailarin aristocrata biblioteca jardin posada veterano pozo"), amigo(["¿Adónde te llevó una visión de tu dios?", "Where did your god's vision lead you?"], [
      [["A otro mundo, a encerrar a un rival divino", "To another world, to imprison a divine rival"], D("porlastierrashundidas.Datos._.Car2MPalabraDeMandoAmigo", "car2 m:palabra-de-mando amigo:car")], [["A construir en una isla olvidada", "To build on a forgotten isle"], "int2 m:gran-resistencia amigo:int"], [["A combatir al campeón de otro dios", "To fight another god's champion"], "car2 m:inspiracion amigo:car"],
      [["Tras una piedra con el origen de tu dios", "After a stone bearing your god's origin"], D("porlastierrashundidas.Datos._.Int2MSantuarioDePazAmigo", "int2 m:santuario-de-paz amigo:int")], [["A traer adoradores desde el sur", "To bring worshippers from the south"], "sab2 m:paso-rapido amigo:sab"], [["Al bosque de un sacerdote herido", "To a wounded priest's forest"], "sab2 m:toque-curativo amigo:sab"]
    ]), T(6, ["¿Qué símbolo de tu dios portas?", "What symbol of your god do you bear?"], [
      [["Una vara de mando", "A rod of office"], "sab2", ["Gran vara", "Great rod"]], [["Una daga ritual", "A ritual dagger"], "int2", ["Arma ornamentada", "Ornate weapon"]], [["Un broche de platino puro", "A brooch of pure platinum"], "car2", ["Broche valioso", "Valuable brooch"]],
      [["Un anillo con su sello", "A ring with their seal"], "fue2", ["Anillo de oro", "Gold ring"]], [["Un amuleto desconocido", "An amulet of unknown origin"], "con2", ["Extraño collar", "Strange necklace"]], [["Ropas claramente sagradas", "Plainly sacred garments"], "des2", ["Ropas de calidad", "Fine clothes"]]
    ])]
  },
  ladron: {
    n: ["El ladrón conjurador", "The spell-stealing thief"], origen: ["Pícaro-mago de la gran ciudad", "Rogue-mage from the great city"], clase: "ladron", pag: 184, base: ["int", "des"], glifo: "cloak-dagger", dotes: ["toque-fantasmal", "linguista"],
    da: "h:cerraduras", equipo: "daga daga cuero eleccion", cosas: [["Ropa oscura", "Dark clothes"], ["Herramientas de ladrón", "Thieves' tools"], ["Pequeño tesoro de origen desconocido", "Small treasure of unknown origin"], ["Alojamiento en una posada de poca monta", "Lodgings in a cheap inn"]], dinero: "4d6",
    tablas: [CIUDAD, NINEZ, T(6, ["¿Cómo aprendiste tu oficio?", "How did you learn your trade?"], [
      [["Aprendiz fallido de un hechicero", "A sorcerer's failed apprentice"], "int2 con1 h:investigacion m:silencio"], [["Buscando secretos arcanos en el gremio", "Seeking arcane secrets through the guild"], "int2 des1 h:secretos m:neblina-demoniaca"], [["Un espíritu del Caos te susurraba", "A spirit of Chaos whispered to you"], "car2 con1 h:secretos m:presencia-aterradora"],
      [["Un forastero vio tu potencial, borracho", "A stranger saw your promise over drinks"], "car2 sab1 h:geografia m:falso-amigo"], [["Volviste indemne de una torre oscura", "You came back unharmed from a dark tower"], "des2 fue1 h:atletismo m:golpe-verdadero"], [["El fantasma de un gran ladrón te manda recados", "A great thief's ghost sends you on errands"], D("porlastierrashundidas.Datos._.Des2Car1HAlertaMVelo", "des2 car1 h:alerta m:velo-de-sueno")]
    ], { mapa: "lugar" }), T(6, ["¿Qué catástrofe evitaste por poco?", "What catastrophe did you narrowly avoid?"], [
      [["Resbalaste en la ventana de un mercader", "You slipped at a merchant's window"], "fue2 h:atletismo m:alas-negras"], [["Un ídolo te habló, y aún lo oyes", "An idol spoke to you, and you still hear it"], D("porlastierrashundidas.Datos._.Int2HSecretosMElAullido", "int2 h:secretos m:el-aullido")], [["Un hechicero te pilló en su santuario", "A sorcerer caught you in his sanctum"], "des2 h:investigacion m:contraconjuro"],
      [["La guardia te sorprendió vendiendo", "The watch caught you selling the goods"], "sab2 h:sigilo m:conjurar-tinieblas"], [["Algo te siguió desde una tumba", "Something followed you out of a tomb"], D("porlastierrashundidas.Datos._.Con2HSecretosMEvitarA", "con2 h:secretos m:evitar-a-los-muertos")], [["Una pitonisa te pilló en sus cofres", "A seeress caught you in her coffers"], "car2 h:engano m:enmascarar"]
    ]), contacto("perista bailarin aristocrata biblioteca prometido posada erudito pozo"), amigo(["¿Qué trabajo peligroso hicisteis en una tierra lejana?", "What dangerous job did you two do in a distant land?"], [
      [["La gema de Thry’karr, entre trampas", "The gem of Thry'karr, amid traps"], D("porlastierrashundidas.Datos._.Sab2HTrampasMOjosDe", "sab2 h:trampas m:ojos-de-la-eternidad amigo:sab")], [["Las joyas del Dios Gato, que ahora te vela", "The Cat God's jewels; he watches over you now"], D("porlastierrashundidas.Datos._.Des2HSigiloMSuerteDel", "des2 h:sigilo m:suerte-del-contrabandista amigo:des")], [["La gema de la tumba de un campeón del Caos", "The gem from a Chaos champion's tomb"], "int2 h:secretos m:exorcismo amigo:int"],
      [["La diadema de la esposa de un reyezuelo", "The diadem of a petty king's wife"], D("porlastierrashundidas.Datos._.Car2HDisfrazMSuerteDel", "car2 h:disfraz m:suerte-del-contrabandista amigo:car")], [["Un libro de un cónclave de eruditos", "A book from a conclave of scholars"], "int2 h:carterismo m:paso-rapido amigo:int"], [["Una montaña de grandes simios", "A mountain of great apes"], D("porlastierrashundidas.Datos._.Des2HAtletismoMEscaladaDe", "des2 h:atletismo m:escalada-de-arana amigo:des")]
    ]), T(6, ["¿Qué trajiste de ese trabajo?", "What did you bring back from that job?"], [
      [["Un amuleto enjoyado", "A jewelled amulet"], "sab2", ["Amuleto protector", "Protective amulet"]], [["Una pequeña hoja de obsidiana", "A small obsidian blade"], "fue2", ["Daga de obsidiana", "Obsidian dagger"]], [["El diario de un mago, con dos conjuros", "A mage's diary holding two spells"], "int2", ["Librito con dos conjuros", "Little book with two spells"]],
      [["Una caja con 40 monedas de oro antiguas", "A strongbox with 40 ancient gold coins"], "des2 p:400"], [["Una cuerda de seda negra", "A black silk rope"], "con2", ["Cuerda especial", "Special rope"]], [["Un anillo de historia olvidada", "A ring with a forgotten history"], "car2", ["Anillo de oro de aspecto normal", "Ordinary-looking gold ring"]]
    ])]
  },
  mercenario: {
    n: ["El mercenario consumado", "The veteran mercenary"], origen: ["Guerrero de la gran ciudad", "Warrior from the great city"], clase: "guerrero", pag: 188, base: ["fue", "car"], glifo: "swords-emblem", dotes: ["gran-valor", "maestro-del-combate"],
    da: "h:regatear", equipo: "daga cota especializada", cosas: [["Contactos con bandas de mercenarios", "Contacts with mercenary bands"], ["Habitación sobre las tiendas", "Room above the shops"]], dinero: "4d6", caballo: true,
    tablas: [CIUDAD, NINEZ, T(6, ["¿Dónde entrenaste?", "Where did you first train?"], [
      [["En los pozos de lucha, como hombre libre", "In the fighting pits, as a free man"], "fue2 car1 a:hachabatalla"], [["En la caballería de un noble", "In a noble's cavalry"], "des2 sab1 a:lanzacaballeria"], [["Con los arqueros de la ciudad", "With the city's archers"], "des2 con1 a:arcolargo"],
      [["Con un viejo maestro espadachín", "With an old swordmaster"], "fue2 int1 a:espadalarga"], [["Con los piqueros de la guardia", "With the pikemen of the watch"], "con2 sab1 a:lanza"], [["En familia: talento natural", "At home: natural talent"], "con2 car1 a:espadalarga"]
    ], { mapa: "lugar" }), T(6, ["¿Cuál fue tu mayor batalla?", "What was your greatest battle?"], [
      [["Matasteis a un general en su campamento", "You slew a general in his camp"], "des2 h:sigilo"], [["Venciste con una táctica inesperada", "You won with an unexpected tactic"], "int2 h:tactica"], [["Tomaste el mando al caer tu capitán", "You took command when your captain fell"], "car2 h:mando"],
      [["Derrotaste al campeón enemigo", "You beat the enemy champion"], "fue2 h:intimidacion"], [["Sacaste a los tuyos de tierra enemiga", "You led your company out of enemy land"], "con2 h:supervivencia"], [["Una maniobra naval contra la nave insignia", "A naval manoeuvre against the flagship"], "sab2 h:navegar"]
    ]), contacto("capitan bailarin aristocrata biblioteca prometido posada veterano pozo"), amigo(["¿Qué pasó cuando un rico os contrató?", "What happened when a rich man hired you two?"], [
      [["Rescatasteis a su hija de un culto", "You rescued his daughter from a cult"], "sab2 t:resistente amigo:sab"], [["Asaltasteis la isla-fortaleza de un rival", "You stormed a rival's island fortress"], "fue2 t:golpe amigo:fue"], [["Cazasteis a un saqueador en el desierto", "You hunted a raider in the desert"], "des2 t:defensivo amigo:des"],
      [["Escoltasteis su caravana por el este", "You escorted his caravan through the east"], "des2 t:veloz amigo:des"], [["Frustrasteis una conjura en una isla oculta", "You foiled a plot on a hidden isle"], D("porlastierrashundidas.Datos._.Con2TDefensivoAmigoCon", "con2 t:defensivo amigo:con")], [["Os vendió a los pozos de lucha", "He sold you to the fighting pits"], "fue2 t:arma amigo:fue"]
    ]), T(6, ["¿Qué recuerdo guardas?", "What memento do you keep?"], [
      [["Un mapa de reinos insulares en guerra", "A map of warring island kingdoms"], "con2", ["Mapa", "Map"]], [["Tu último y mayor pago", "Your last and largest pay"], "sab2 p:400"], [["El arma que derrotó a un campeón", "The weapon that beat a champion"], "fue2", ["Buena arma", "Fine weapon"]],
      [["El favor de un viejo amor", "An old love's favour"], "car2", ["Mechón de pelo", "Lock of hair"]], [["Un símbolo de tu valentía", "A token of your courage"], "des2", ["Yelmo abollado", "Dented helm"]], [["Un libro de batallas y contactos", "A book of battles and contacts"], "int2", ["Diario", "Diary"]]
    ])]
  },
  picaro: {
    n: ["El pícaro con licencia", "The licensed rogue"], origen: ["Pícaro de la gran ciudad", "Rogue from the great city"], clase: "picaro", pag: 192, base: ["des", "car"], glifo: "hood", dotes: ["reflejos-de-combate", "trepador-dotado"],
    da: "h:sigilo", equipo: "daga cuero eleccion", cosas: [["Muchos tipos de ropa", "Many kinds of clothing"], ["Herramientas de ladrón", "Thieves' tools"], ["Marca de miembro del gremio", "Guild membership mark"], ["Buena habitación en una posada", "Good room at an inn"]], dinero: "4d6",
    tablas: [CIUDAD, NINEZ, T(6, ["¿Cómo fue tu primer trabajo?", "What was your first job?"], [
      [["Espiar una reunión de mercaderes, de niño", "Spying on merchants, as a child"], "des2 int1 h:sigilo"], [["Robaste la bolsa equivocada", "You cut the wrong purse"], "des2 sab1 h:carterismo"], [["Colocabas mercancía en los mercados", "You moved goods through the markets"], "int2 car1 h:tasar"],
      [["Primero en entrar en criptas olvidadas", "First into forgotten crypts"], "int2 des1 h:trampas"], [["Allanador de alturas vertiginosas", "Second-storey burglar"], "des2 fue1 h:atletismo"], [["Vigía de los miembros con licencia", "Lookout for licensed members"], "sab2 con1 h:alerta"]
    ], { mapa: "lugar" }), T(6, ["¿Cómo conseguiste tu licencia?", "How did you earn your licence?"], [
      [["Buscaste a un traidor bajo la ciudad", "You hunted a traitor beneath the city"], "con2 h:investigacion"], [["Plantaste cara a unos bárbaros en el puerto", "You faced down barbarians at the docks"], "fue2 h:atletismo"], [["Dejaste sin bolsa a un hombre del emperador", "You took the purse of an emperor's man"], "des2 h:carterismo"],
      [["Engañaste a unos guardias para soltar a un jefe", "You tricked guards into freeing a guildmaster"], "car2 h:engano"], [["Robaste un tomo de la Gran Biblioteca", "You stole a tome from the Great Library"], "int2 h:historia"], [["Liberaste una galera de cautivos", "You freed a galley of captives"], "sab2 h:cerraduras"]
    ]), contacto("perista bailarin aristocrata biblioteca prometido posada gremio guardia"), amigo(["¿Qué trabajo del gremio hicisteis juntos?", "What guild job did you two pull off?"], [
      [["Las cámaras del tesoro de un príncipe mercader", "A merchant prince's treasure vaults"], "des2 h:cerraduras amigo:des"], [["Los ojos enjoyados de un ídolo del desierto", "The jewelled eyes of a desert idol"], D("porlastierrashundidas.Datos._.Con2HSupervivenciaAmigoCon", "con2 h:supervivencia amigo:con")], [["Una isla perdida, tras un acertijo", "A lost island, behind a riddle"], "int2 h:historia amigo:int"],
      [["Vender lo invendible en una tierra lejana", "Selling the unsellable in a far land"], "car2 h:tasar amigo:car"], [["Una pirámide perdida del sur", "A lost pyramid of the south"], "des2 h:trampas amigo:des"], [["El tomo de un poderoso hechicero", "A mighty sorcerer's tome"], "sab2 h:alerta amigo:sab"]
    ]), T(6, ["¿Qué tesoro robado tienes?", "What stolen treasure do you hold?"], [
      [["Una pesada bolsa de monedas", "A heavy bag of coins"], "con2", ["Monedas de platino", "Platinum coins"]], [["Una bolsa que contiene más de lo que debería", "A bag that holds more than it should"], "sab2", ["Inusual bolsa negra", "Unusual black bag"]], [["El filo de un diplomático", "A foreign diplomat's blade"], "fue2", ["Buena arma", "Fine weapon"]],
      [["La fortuna de un viudo: 60 monedas de oro", "A widower's fortune: 60 gold coins"], "des2 p:600"], [["Información sobre un aristócrata", "Dirt on a rich aristocrat"], "int2", ["Favor pendiente", "Favour owed"]], [["El colgante de una prima del emperador", "The pendant of the emperor's cousin"], "car2", ["Elaborado colgante", "Elaborate pendant"]]
    ])]
  },
  principe: {
    n: ["El príncipe exiliado", "The exiled prince"], origen: ["Guerrero-pícaro de tierras lejanas", "Warrior-rogue from distant lands"], clase: "principe", pag: 196, base: ["fue", "car"], glifo: "crown", dotes: ["lider-de-hombres", "toque-de-realengo"],
    da: "h:mando h:etiqueta", equipo: "daga cota especializada", cosas: [["Ropajes caros hechos polvo", "Costly clothes, now in tatters"], ["Habitación en casa de un noble amigo", "Room in a friendly noble's house"]], dinero: "10",
    tablas: [LEJANAS, NINEZ, T(6, ["¿Cómo es tu linaje?", "What is your lineage?"], [
      [["Altos cargos militares del reino", "The realm's highest military posts"], "fue2 int1 h:tactica"], [["Protectores de la familia real", "Protectors of the royal family"], "con2 sab1 h:alerta"], [["Espiritistas y augures", "Spiritualists and augurs"], "sab2 des1 m:segunda-vista"],
      [["Ennoblecidos por su fortuna", "Ennobled by their fortune"], "int2 sab1 h:regatear"], [["Se susurra que hay sangre arcana", "Arcane blood, it is whispered"], "car2 int1 m:fascinacion"], [["Nobles ambiciosos y arrogantes", "Ambitious, arrogant nobles"], "fue2 car1 h:mando"]
    ], { mapa: "lugar" }), T(6, ["¿Qué te condujo al exilio?", "What drove you into exile?"], [
      [["Conocimientos prohibidos", "Forbidden knowledge"], "int2 h:secretos"], [["Una campaña fracasada", "A failed campaign"], "fue2 h:tactica"], [["Dejaste en evidencia a un príncipe real", "You embarrassed a royal prince"], "con2 h:etiqueta"],
      [["Chivo expiatorio de una trama", "Scapegoat in a larger plot"], "sab2 h:rumores"], [["Tu propia red de intrigas, al descubierto", "Your own web of intrigue, exposed"], "car2 h:engano"], [["Mataste a un rival en duelo legal", "You killed a rival in a lawful duel"], "des2 h:alerta"]
    ]), contacto("capitan bailarin aristocrata biblioteca jardin posada erudito pozo"), amigo(["¿Cómo intentaron matarte durante tu huida?", "How did they try to kill you as you fled?"], [
      [["Un asesino mientras dormías", "An assassin as you slept"], "fue2 amigo:fue"], [["Veneno en tu copa", "Poison in your cup"], "sab2 amigo:sab"], [["Una trampa en tu habitación", "A trap in your room"], "des2 amigo:des"],
      [["Una banda de matones en el camino", "A gang of thugs on the road"], D("porlastierrashundidas.Datos._.Con2AmigoCon", "con2 amigo:con")], [["Una emboscada que supiste prever", "An ambush you foresaw"], "int2 amigo:int"], [["Un viajero asesino, al que te ganaste", "A travelling assassin you won over"], "car2 amigo:car"]
    ]), T(6, ["¿Qué arma familiar cogiste?", "Which family weapon did you take?"], [
      [["Una pesada maza de mando", "A heavy mace of command"], "con2 a:maza"], [["Un arco largo de cuerno de dragón", "A longbow of dragon horn"], "int2 a:arcolargo"], [["Una bella espada pasada de moda", "A handsome, old-fashioned sword"], "car2 a:espadalarga"],
      [["Una espada ligera, fácil de ocultar", "A light sword, easy to hide"], "sab2 a:espadacorta"], [["La alabarda de tus guardias", "Your guards' halberd"], "fue2 a:alabarda"], [["Tu usado arco de caza", "Your worn hunting bow"], "des2 a:arcolargo"]
    ])]
  },
  brujo: {
    n: ["El rey brujo arcano", "The arcane witch-king"], origen: ["Guerrero-mago de los arcanos", "Warrior-mage of the arcane ones"], clase: "brujo", pag: 200, base: ["fue", "car"], glifo: "crowned-skull", dotes: ["reflejos-de-combate", "tocado-por-la-magia"], arcano: true,
    da: "h:mando m:segunda-vista m:invocacion", equipo: "especializada coraza", cosas: [["Sello enjoyado", "Jewelled signet"], ["Componentes de rituales", "Ritual components"], ["Apartamento caro en la ciudad", "Expensive apartment in the city"]], dinero: "4d6",
    tablas: [ARCANA, NINEZ, T(6, ["¿Dónde comenzaste tus estudios?", "Where did you begin your studies?"], [
      [["En una torre negra", "In a black tower"], D("porlastierrashundidas.Datos._.Int2Sab1HInvestigacionMLuz", "int2 sab1 h:investigacion m:luz-del-mago m:experimento-arcano m:vincular-familiar")], [["Con un aspirante al trono arcano", "With a claimant to the arcane throne"], D("porlastierrashundidas.Datos._.Int2Car1HEtiquetaMTejer", "int2 car1 h:etiqueta m:tejer-el-glamur m:corcel-del-hechicero m:circulo-de-proteccion")], [["Con el familiar demoníaco de un ancestro", "With an ancestor's demonic familiar"], D("porlastierrashundidas.Datos._.Int2Con1HSecretosMConjurar", "int2 con1 h:secretos m:conjurar-sonido m:vincular-familiar m:circulo-de-proteccion")],
      [["Con un manual y un jardín", "With a manual and a garden"], D("porlastierrashundidas.Datos._.Sab2Con1HHerboristeriaMMaldicion", "sab2 con1 h:herboristeria m:maldicion m:prevision m:sueno-del-inocente")], [["Con una bruja solitaria", "With a lonely witch"], D("porlastierrashundidas.Datos._.Sab2Int1HEnganoMFascinacion", "sab2 int1 h:engano m:fascinacion m:prevision m:centinela-de-la-bruja")], [["En la biblioteca de una isla secreta", "In the library of a secret isle"], D("porlastierrashundidas.Datos._.Int2Con1HSecretosMTejer", "int2 con1 h:secretos m:tejer-el-glamur m:llamar-a-la-bruma m:corcel-del-hechicero")]
    ], { mapa: "lugar" }), T(6, ["¿Cómo llegaste a la gran ciudad?", "How did you come to the great city?"], [
      [["Preso de unos piratas, luego compañero", "A pirates' captive, then their comrade"], "des2 a:arcolargo"], [["Cansado de una vida de sueños", "Weary of a life of dreams"], "con2 a:espadalarga"], [["Con una compañía mercenaria arcana", "With an arcane mercenary company"], "fue2 a:espadon"],
      [["Tras las pistas de unos artefactos", "On the trail of ancient artefacts"], "int2 a:espadon"], [["En nombre de un aspirante al trono", "On behalf of a claimant to the throne"], "car2 a:espadalarga"], [["A estudiar a los mortales", "To study mortals"], "sab2 a:espadacorta"]
    ]), contacto("arcano bailarin sacerdote biblioteca retirado posada erudito pozo"), amigo(["¿Qué misiones mágicas afrontasteis?", "What magical missions did you two face?"], [
      [["Un templo perdido del Mar Arcano", "A lost temple in the Arcane Sea"], D("porlastierrashundidas.Datos._.Int2MLlamarLaTormentaAmigo", "int2 m:llamar-la-tormenta amigo:int")], [["Un culto oculto de la Ley", "A hidden cult of Law"], D("porlastierrashundidas.Datos._.Des2MHojaDelCaosAmigo", "des2 m:hoja-del-caos amigo:des")], [["Un palacio hundido de tu gente", "A sunken palace of your people"], D("porlastierrashundidas.Datos._.Sab2MAmigoDeLasOlas", "sab2 m:amigo-de-las-olas amigo:sab")],
      [["Un pirata que no hacía ofrendas", "A pirate who made no offerings"], D("porlastierrashundidas.Datos._.Sab2MAmigoDeLasOlas", "sab2 m:amigo-de-las-olas amigo:sab")], [["El señor nigromante de una isla del sur", "The necromancer lord of a southern isle"], D("porlastierrashundidas.Datos._.Int2MLlamarLaTormentaAmigo", "int2 m:llamar-la-tormenta amigo:int")], [["El tirano de una isla insignificante", "The tyrant of a trifling isle"], D("porlastierrashundidas.Datos._.Des2MHojaDelCaosAmigo", "des2 m:hoja-del-caos amigo:des")]
    ]), T(6, ["¿Qué recuerdo de las tierras arcanas llevas?", "What memento of the arcane lands do you carry?"], [
      [["El ídolo de una deidad incomprensible", "The idol of an unfathomable god"], "con2", ["Ídolo de bronce", "Bronze idol"]], [["La corona de tus tierras", "The crown of your lands"], "car2", ["Corona", "Crown"]], [["Un libro de rituales", "A book of rituals"], "int2", ["Tomo de cuero", "Leather tome"]],
      [["Un manto de sedas de otro mundo", "A mantle of otherworldly silk"], "des2", ["Telas arcanas", "Arcane cloth"]], [["El cuerno de un dragón", "A dragon's horn"], "fue2", ["Cuerno", "Horn"]], [["El signo del Equilibrio Cósmico", "The sign of the Cosmic Balance"], "sab2", ["Colgante", "Pendant"]]
    ])]
  },
  saqueador: {
    n: ["El saqueador bárbaro", "The barbarian raider"], origen: ["Pícaro del confín del mundo", "Rogue from the world's edge"], clase: "picaro", pag: 204, base: ["fue", "des"], glifo: "hooded-assassin", dotes: ["dificil-de-ver", "tiro-poderoso"], peso: 2,
    da: "h:sigilo", equipo: "daga cuero eleccion", cosas: [["Ganzúa rudimentaria", "Crude lockpick"], ["Cuerda", "Rope"], ["Habitación en una posada de mala muerte", "Room in a dismal inn"]], dinero: "2d6",
    tablas: [CONFIN, NINEZ, T(6, ["¿Qué te hizo desear la riqueza civilizada?", "What made you crave civilised wealth?"], [
      [["Un mercader opulento", "An opulent merchant"], "car2 int1 h:tasar"], [["Mendigar viendo pasar a los capitanes", "Begging while captains strode by"], "con2 car1 h:mendigar"], [["Los atavíos de unos mercenarios", "A mercenary band's finery"], "fue2 con1 h:intimidacion"],
      [["Fuiste esclavo en una gran casa", "You were a slave in a great house"], "int2 car1 h:etiqueta"], [["Unos contrabandistas, primero captores", "Smugglers, captors at first"], "sab2 des1 h:cerraduras"], [["Unas ruinas llenas de riqueza", "Ruins full of riches"], "des2 sab1 h:trampas"]
    ], { mapa: "lugar" }), T(6, ["¿Qué truco bárbaro te distingue?", "What barbarian trick sets you apart?"], [
      [["Los pasos ligeros", "Light feet"], "des2 h:sigilo"], [["Un buen puñetazo a tiempo", "A well-timed punch"], "fue2 h:intimidacion"], [["La velocidad", "Speed"], "con2 h:atletismo"], [["El instinto", "Instinct"], "sab2 h:alerta"], [["Aparentar que tu palabra vale", "Seeming to be good for your word"], "car2 h:engano"], [["Las historias de tus ancestros", "Your ancestors' stories"], "int2 h:historia"]
    ]), contacto("capitan bailarin ladron tribu retirado posada veterano pozo"), amigo(["¿Qué hallasteis en una ruina maldita?", "What did you two find in a cursed ruin?"], [
      [["Contrabandistas a los que estafar", "Smugglers to swindle"], "car2 h:engano amigo:car"], [["Un montón de trampas antiguas", "A heap of ancient traps"], "sab2 h:trampas amigo:sab"], [["Una bestia oscura que esquivar", "A dark beast to slip past"], "des2 h:alerta amigo:des"],
      [["Mutantes prehumanos", "Prehuman mutants"], "fue2 h:intimidacion amigo:fue"], [["Acertijos ante la sala del tesoro", "Riddles before the treasure room"], "int2 h:investigacion amigo:int"], [["El templo se os vino encima", "The temple came down around you"], D("porlastierrashundidas.Datos._.Con2HAtletismoAmigoCon", "con2 h:atletismo amigo:con")]
    ]), T(6, ["¿En qué gastaste el botín?", "What did you spend the loot on?"], [
      [["Una juerga que no recuerdas", "A binge you cannot remember"], "con2", ["Tatuaje que parece un mapa", "Tattoo that looks like a map"]], [["La deuda de juego de un amigo", "A friend's gambling debt"], "int2", ["Favor de un ladrón", "A thief's favour"]], [["Una capa de seda y pieles exóticas", "A cloak of silk and exotic furs"], "car2", ["Capa extravagante", "Extravagant cloak"]],
      [["Una diadema con runas", "A diadem with runes"], "sab2", ["Diadema de los arcanos", "Arcane diadem"]], [["Un arma bella y ostentosa", "A lovely, gaudy weapon"], "fue2", ["Arma muy llamativa", "Very showy weapon"]], [["Un anillo con compartimento", "A ring with a hidden compartment"], "des2", ["Anillo de espía", "Spy's ring"]]
    ])]
  },
  bestias: {
    n: ["El señor de las bestias bárbaro", "The barbarian beastmaster"], origen: ["Guerrero-pícaro del confín del mundo", "Warrior-rogue from the world's edge"], clase: "bestias", pag: 208, base: ["fue", "sab"], glifo: "wolf-head", dotes: ["gracil-como-una-pantera", "superviviente"],
    da: "h:animales m:comprension-animal", equipo: "daga eleccion", cosas: [["Estancia en los establos de una posada", "Lodging in an inn's stables"]], aliado: ["Segundo aliado animal, a tu elección", "Second animal ally, your choice"], dinero: "4d6",
    tablas: [CONFIN, NINEZ, T(6, ["¿Cómo descubriste tu don?", "How did you discover your gift?"], [
      [["Un nido de serpientes te siguió a casa", "A nest of snakes followed you home"], "des2 sab1"], [["Los lobos te aceptaron en la manada", "The wolves took you into the pack"], "sab2 fue1"], [["Convenciste a un oso de marcharse", "You talked a bear into leaving"], "sab2 con1"],
      [["Los buitres curaron tus heridas", "Vultures healed your wounds"], "con2 sab1"], [["Calmaste a un jabalí enloquecido", "You calmed a maddened boar"], "fue2 sab1"], [["Los cuervos velaron contigo", "Ravens kept vigil with you"], "sab2 des1"]
    ], { mapa: "lugar" }), DEJASTE, contacto("capitan bailarin ladron tribu retirado posada veterano pozo"), amigo(["¿Cómo detuvisteis a un hechicero extranjero?", "How did you two stop a foreign sorcerer?"], [
      [["Lo matasteis entre sus muertos", "You slew him amid his dead"], "fue2 t:golpe amigo:fue"], [["De frente, sin cautela", "Head-on, without caution"], D("porlastierrashundidas.Datos._.Con2TResistenteAmigoCon", "con2 t:resistente amigo:con")], [["En secreto, en su propia casa", "In secret, in his own home"], "des2 t:resistente amigo:des"],
      [["Tus bestias lo hicieron pedazos", "Your beasts tore him apart"], "sab2 t:defensivo amigo:sab"], [["Envió marineros mientras dormías", "He sent sailors while you slept"], "fue2 t:defensivo amigo:fue"], [["Lo acorralasteis en un callejón", "You cornered him in an alley"], "des2 t:veloz amigo:des"]
    ]), T(6, ["¿Qué animal lleva más tiempo contigo?", "Which animal has been with you longest?"], [
      [["Un gran oso", "A great bear"], "con2", ["Oso negro o pardo", "Black or brown bear"], "aliado"], [["Un ave de presa", "A bird of prey"], "int2", ["Ave de presa", "Bird of prey"], "aliado"], [["Una rata o un hurón", "A rat or ferret"], "car2", ["Astuto roedor", "Clever rodent"], "aliado"],
      [["Una serpiente o un lagarto", "A snake or lizard"], "sab2", ["Serpiente o pequeño lagarto", "Snake or small lizard"], "aliado"], [["Un enorme cocodrilo", "A huge crocodile"], "fue2", ["Cocodrilo escamoso", "Scaly crocodile"], "aliado"], [["Un gran felino o un lobo", "A big cat or a wolf"], "des2", ["Gran felino o lobo", "Big cat or wolf"], "aliado"]
    ])]
  }
};

/** Lee un beneficio. */
export function leer(txt) {
  const r = { at: {}, h: [], a: [], t: [], m: [], p: 0, amigo: "", lealtad: "" };
  for (const x of txt.split(" ").filter(Boolean)) {
    const [k, v] = x.split(":"), at = k.match(/^(fue|des|con|int|sab|car)(\d)$/);
    if (at) r.at[at[1]] = Number(at[2]); else if (k === "p") r.p += Number(v); else if (k === "amigo") r.amigo = v;
    else if (["ley", "caos", "equilibrio"].includes(k)) r.lealtad = { ley: "legal", caos: "caotico", equilibrio: "neutral" }[k]; else r[k].push(v);
  }
  return r;
}

registraDatos({ LIBRETOS });
