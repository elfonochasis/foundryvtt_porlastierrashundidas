[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/B0B83H7BQ)

# Por las Tierras Hundidas para Foundry VTT

> **No oficial.** Sistema hecho por un aficionado, sin relación con la editorial. *Por las Tierras Hundidas* y sus textos pertenecen a sus autores y editoriales; para jugar necesitas los manuales originales. El sistema lo recuerda al iniciar un mundo.

[![Última versión](https://img.shields.io/github/v/release/elfonochasis/foundryvtt_porlastierrashundidas?label=versi%C3%B3n)](https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/releases/latest)
![Foundry v13–v14](https://img.shields.io/badge/Foundry-v13%20%E2%80%93%20v14-orange)
[![Descargas](https://img.shields.io/github/downloads/elfonochasis/foundryvtt_porlastierrashundidas/total?label=descargas)](https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/releases)

Sistema no oficial para jugar a *Por las Tierras Hundidas y otras aventuras*, el juego de espada y brujería de Flatland Games, en **Foundry VTT v14**, compatible con v13. Interfaz y compendios en **español e inglés**, según la edición de Outremer. Hace falta el manual.

> **English:** an unofficial system for the Spanish edition of *Through Sunken Lands*. The whole interface and every compendium come in Spanish and English, following your Foundry language. English names of spells, creatures and playbooks are this project's translations and may differ from the original book.

![Hoja de personaje](docs/capturas/hoja.jpg)

## Instalación

En Foundry VTT: **Configuración → Sistemas de juego → Instalar sistema** y pega la URL de manifiesto:

```
https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/releases/latest/download/system.json
```

Cada commit en `main` publica una versión nueva y Foundry avisa de la actualización.

La [wiki](https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/blob/main/docs/wiki/Home.md) explica cómo se usa, página a página.

La [wiki](https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/wiki) explica cómo se usa el sistema en Foundry: la hoja, las tiradas, las herramientas del director y los ajustes.

## La hoja

Una sola bajada: cielo, ciudad en ruinas y un mar cada vez más hondo. **El mar sube cuando pierdes puntos de golpe** y ahoga la ciudad del fondo: a 0 solo queda una franja de cielo y a −10 lo cubre todo. Los atributos son sondas: cuelgan más cuanto más valen. El retrato toma el tono de la escena y recupera sus colores al señalarlo. Los PG, la CA, la iniciativa, los ataques, la fortuna y los conjuros del día quedan siempre arriba al desplazar la hoja. Las decisiones están en [`DESIGN.md`](DESIGN.md).

![A las puertas de la muerte](docs/capturas/hoja-moribundo.jpg)

- **Clic** en un atributo, salvación, habilidad, arma o magia para tirar. **Mayús+clic** tira sin preguntar.
- **PG, monedas y PX:** escribe `-5` para restar, `+5` para sumar o un número para fijarlos.
- Al pasar el ratón por la CA, la iniciativa o un arma se ve **de dónde sale cada punto**.
- **Comprar** desde el compendio descuenta el precio. Los servicios solo se pagan.
- **Arrastra** armas y magia a la barra de macros.

## Crear un personaje

![Libreto del ladrón conjurador](docs/capturas/creacion-libreto.jpg)

- **Los trece libretos**, con sus ocho tablas. Se tira una a una, todas a la vez o se elige el resultado. La hoja sale con atributos, habilidades, magia, equipo, contactos e historia, y el +1 para el compañero de la derecha se reparte con un botón.
- **Método rápido** (pág. 11): 4d6 sin el peor, clase, habilidades, magia y dinero.
- **Clase a medida** (pág. 49) y **personajes arcanos** (pág. 50).

## En la mesa

![Tarjetas de chat](docs/capturas/chat.jpg)

- **Tiradas de atributo** con dificultad, habilidad y margen; enfrentadas, con botón para responder.
- **¡Ayuda!** Un compañero presta su habilidad o gasta fortuna, y el bonificador aparece ya marcado en la siguiente tirada.
- **Fortuna** en la propia tarjeta del fallo: repetir, sumar +5 o engañar a la muerte.
- **Combate:** iniciativa fija que se coloca sola y desempata a favor de los personajes, especialización, flechas que se gastan, alcance en yardas y daño automático a las criaturas, que se puede deshacer.
- **Moribundos:** pierden 1 PG por ronda en su turno, mueren a −10 y se pueden atender.
- **Magia:** los trucos fallidos agotan o salen mal, los rituales fallidos ocurren con un giro, y los conjuros se descuentan. Las salvaciones, los efectos por rondas y la concentración se llevan solos. Aprender magia pide semanas y una tirada.
- **Descanso, niveles y aventuras:** cada uno aplica lo que toca, con sus tretas, habilidades y dotes.

![Diálogos](docs/capturas/dialogos.jpg)

## Mesa del director

![Mesa y batalla](docs/capturas/mesa.jpg)

En los controles de token: estado de la compañía, petición de tiradas, reparto de experiencia, descanso de todos, reacciones, viajes por mar con sus obstáculos, caídas y fuego, el **forjador de espíritus** (pág. 120) y las **batallas** de las páginas 34 a 39, con sus cuentas hechas.

## Compendios

En español y en inglés; solo ves los de tu lengua. 9 trucos, 60 conjuros y 54 rituales; 53 dotes, 5 tretas y 41 habilidades; 85 armas, protecciones, objetos, servicios y empleados; 45 objetos mágicos, barcos y artefactos; 113 criaturas; las tablas de los libretos; y un diario de reglas. Cada entrada indica su página. Los efectos están resumidos: el texto completo está en el manual.

![Bestiario y objetos](docs/capturas/bestiario.jpg)

## Reglas opcionales

En los ajustes del sistema: dotes, posturas de combate, dos armas, +5 de fortuna, tres salvaciones, tirar siempre alto y mejoras a los niveles 3 y 7. Vienen apagadas.

## Textos y mapas de tus PDF

El sistema no reparte la prosa del manual, sus ilustraciones ni sus mapas. Si tienes los PDF en español, en **Configurar ajustes → Por las Tierras Hundidas → Importar de tus PDF** eliges uno o varios a la vez (el manual, los trece libretos sueltos, los mapas) y se saca de ellos, en tu ordenador:

- el texto íntegro de la magia, las dotes, los objetos mágicos y las criaturas, que aparece en su ficha;
- la presentación de cada libreto y la redacción de sus tablas, que aparecen al crear el personaje y pasan a su historia. Sirven tanto el manual como los libretos sueltos;
- los mapas, como escenas: los dos del manual y los sueltos, con texto o sin él. La escena toma el nombre del archivo;
- si quieres, las páginas del manual y de los libretos como diarios. El bestiario y los packs de escenario quedan solo para el director.

## Cómo resuelve el sistema lo que el manual deja abierto

- **Ladrón conjurador:** su iniciativa es +1 en la página 186 y +2 en la 187; se usa +2.
- **Saqueador bárbaro:** a nivel 4 salva contra polimorfismo con 14, peor que a nivel 3; se usa 13, como en la tabla del pícaro.
- **«Más ligera que placas y mallas»** (ladrón y saqueador) se lee como hasta cota de mallas; **«más ligera que placas»** (pícaro y pirata), hasta mallas y placa pectoral.
- **El campeón de la Ley:** pone 1d10 con 65 PG; se usa 10d12.
- **Hongo errante:** no tiene ataque en su perfil.
- **Habilidades con dos nombres:** Animales es Trato animal y Conocimiento cósmico es Saber cósmico. Repetir una habilidad la sube otro +2.
- **Magia con dos nombres:** Represión del hechicero es Reprimenda del mago. El hechicero sombrío cita un ritual, Santuario oculto, que no está en el manual.
- **Parálisis:** salva contra veneno, como dice la página 9.
- **Criaturas a 0 PG:** quedan vencidas. Solo los personajes se desangran.
- **Exorcismo de los arcanos:** se lanza tantas veces al día como el nivel, aunque su clase no lance conjuros.

## Traducir

Todo el texto del sistema está en `lang/es.json`. Para traducirlo, copia ese archivo como `lang/xx.json` (con el código del idioma), traduce los textos sin tocar las claves ni lo que va entre llaves, como `{nombre}`, y añádelo a `languages` en `system.json`. Los pasos y detalles están en la [wiki](https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/wiki/Traducir). Las traducciones son bienvenidas como *pull request*.

## Soporte y otros sistemas

En **Configurar ajustes → Por las Tierras Hundidas → Soporte y otros sistemas**, o en la sección **Soporte y comunidad** de la barra lateral:

- **Informar de un error:** abre una [incidencia en GitHub](https://github.com/elfonochasis/foundryvtt_porlastierrashundidas/issues) o un correo con el diagnóstico ya relleno.
- **Otros sistemas y módulos:** la lista del [recopilatorio](https://github.com/elfonochasis/recopilatorio_foundryvtt), con lo que ya tienes instalado.

## Desarrollo

```bash
npm install
npm run check   # integridad y paridad entre idiomas
npm test        # reglas y una partida sobre un Foundry simulado
npm run packs   # compila los compendios en packs/
```

## Licencia

Código MIT. El juego es de Flatland Games y su edición española, de Outremer; ver [`LICENSE.txt`](LICENSE.txt) y [`assets/CREDITOS.md`](assets/CREDITOS.md).
