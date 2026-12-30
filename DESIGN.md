# Diseño

**Qué es la hoja:** un grabado a gubia de dos tintas, como los que ilustran el manual, con la hoja oficial debajo. Tinta azul noche sobre papel frío. Nada de pergamino, dorados ni brillos.

**La pieza protagonista:** el grabado del velero de la cabecera. El mar sube al perder puntos de golpe, deja fuera la punta de la vela a 0 y lo cubre todo a −10, cuando el personaje muere. Bajo el agua se ve el mismo grabado en negativo, así que no hace falta otra lámina. El mar se une a la tira de datos, que es la línea de flotación y no se mueve de arriba al desplazar la hoja. Todo lo demás es sobrio para que eso destaque.

**Láminas:** solo grabados que ya existen (Vintage Art, CC0, de la biblioteca). Se encuadran, voltean y tiñen; no se dibuja ni se genera arte nuevo. `barco` para los personajes, `vientos` para las criaturas y `silueta` para la creación, las bandas de los títulos y el filo del agua. El tinte va siempre debajo de la línea: cielo en verdín pálido, sol y vela en papel.

| Color | Valor | Uso |
|---|---|---|
| Tinta | `#071a3b` | texto, mar, trazos, lo activo |
| Papel | `#fdfefe` | fondo |
| Niebla | `#ecf1f4` | filas alternas, como en la hoja oficial |
| Banda | `#d5dee0` | la ciudad detrás de los títulos |
| Verdín | `#2f6452` | éxito, foco, enlaces |
| Cielo | `#a8bfb4` | el cielo del grabado y la línea bajo el agua |
| Brasa | `#a52f1c` | daño, fallo, peligro. Nada más |

**Tipografía:** Caesar Dressing, tallada a cuchillo, para nombres, títulos y cifras grandes. Sus cifras salen de Federant, porque su 8 parece una X. Gelasio para leer, con cifras alineadas. Nunca por debajo de 13 px.

**Formas de la hoja oficial:** escudo para la CA, rombos para la fortuna, círculos para las salvaciones, La gota es un conjuro del día.

**Reglas**
- Una sola página con desplazamiento vertical. Dos columnas que pasan a una por debajo de 760 px. Prueba a 960, 700 y 460.
- Esquinas rectas y trazo de 2 px. Sin sombras dentro de la hoja.
- Lo pulsable se invierte a tinta al pasar por encima. El foco es un contorno verdín de 3 px.
- El estado no depende solo del color: texto, icono o relleno lo acompañan.
- Solo se mueve el mar, y se queda quieto con `prefers-reduced-motion`.
- Los textos van en pares `t("español", "inglés")` en el código y `{{plt "español" "inglés"}}` en las plantillas.
