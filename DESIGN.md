# Diseño

**La escena:** el héroe llega al anochecer a una ciudad en ruinas que el mar se está tragando. **El eje es el descenso:** la ficha es una sola bajada, del cielo al fondo del mar.

**El lugar, no un cartel.** El arte es un solo cuadro que está detrás de la primera pantalla y se disuelve en el fondo. No hay franja de cabecera, marcos, bandas de título ni recuadros blancos. Masas tranquilas, nunca líneas: el grabado se probó dos veces y metía ruido.

**Datos que se ven, siempre con su cifra**
- **PG:** la marea. Sube y ahoga la ciudad; a 0 queda una franja de cielo y a −10 lo cubre todo.
- **Atributos:** sondas que cuelgan de la tira de datos. Más largas cuanto más valen.
- **Fortuna** y **conjuros del día:** rombos y gotas, como en la hoja oficial.

| Color | Valor | Uso |
|---|---|---|
| Noche | `#071630` | barra de la ventana, tira fijada, sombras del cuadro |
| Fondo | `#0a2044` | la página; baja hasta `#040d1f` |
| Luz | `#e8f0ee` | texto y botón principal |
| Bruma | `#a9c0c6` | texto secundario |
| Cielo | `#7fa3a0` | subtítulos, aros, modificadores |
| Verdín | `#8fd0b4` | éxito, foco, valor cambiado |
| Brasa | `#ff9f86` | daño, fallo, peligro. Nada más |

**Arte:** `ciudad.webp` para los personajes y la creación, `ola.webp` para criaturas, objetos y libretos. Duotono de `#071630` a `#8fb3ae`. Solo obra que ya existe en la biblioteca; no se dibuja ni se genera. Los iconos son glifo claro sobre tinta, para que el recuadro se funda.

**Retrato:** sin marco, deshecho por los bordes y con el tono de la escena. Al señalarlo recupera sus colores.

**Tipografía:** Caesar Dressing, tallada a cuchillo, para nombres, títulos y cifras grandes. Sus cifras salen de Federant, porque su 8 parece una X. Gelasio para leer, con cifras alineadas. Nunca por debajo de 13 px.

**Reglas**
- El nombre es lo más grande y va en el cielo, a la derecha de las columnas.
- Las listas son tranquilas: sin cajas ni filas alternas, solo una raya fina entre filas.
- Un borde se gana: lo llevan lo que se pulsa y los avisos.
- La tira de datos no tiene fondo hasta que se queda fijada arriba.
- Una página con desplazamiento vertical; una columna por debajo de 760 px. Prueba a 960, 700 y 460, y con un retrato de verdad.
- El estado no depende solo del color. Foco verdín de 3 px. Sin movimiento con `prefers-reduced-motion`.
- Los textos van en pares `t("español", "inglés")` en el código y `{{plt "español" "inglés"}}` en las plantillas.
