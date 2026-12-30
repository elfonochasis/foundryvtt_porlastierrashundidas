# Diseño

**Qué es la hoja:** un grabado a gubia de dos tintas, como los que ilustran el manual, con la hoja oficial debajo. Tinta azul noche sobre papel frío. Nada de pergamino, dorados ni brillos.

**La pieza protagonista:** la ciudad de la cabecera se hunde. El mar sube al perder puntos de golpe, pasa por encima de los templos a 0 y lo cubre todo a −10, cuando el personaje muere. Al bajar de la mitad asoman los tentáculos. El mar se une a la tira de datos, que es la línea de flotación y no se mueve de arriba al desplazar la hoja. Todo lo demás es sobrio para que eso destaque.

| Color | Valor | Uso |
|---|---|---|
| Tinta | `#071a3b` | texto, mar, trazos, lo activo |
| Papel | `#fdfefe` | fondo |
| Niebla | `#ecf1f4` | filas alternas, como en la hoja oficial |
| Banda | `#d5dee0` | títulos sobre papel rasgado |
| Verdín | `#2f6452` | éxito, foco, enlaces |
| Cielo | `#a8bfb4` | el cielo de la cubierta |
| Brasa | `#a52f1c` | daño, fallo, peligro. Nada más |

**Tipografía:** Caesar Dressing, tallada a cuchillo, para nombres, títulos y cifras grandes. Sus cifras salen de Federant, porque su 8 parece una X. Gelasio para leer, con cifras alineadas. Nunca por debajo de 13 px.

**Formas de la hoja oficial:** escudo para la CA, rombos para la fortuna, círculos para las salvaciones, trazo de brocha como separador. La gota es un conjuro del día.

**Reglas**
- Una sola página con desplazamiento vertical. Dos columnas que pasan a una por debajo de 760 px. Prueba a 960, 700 y 460.
- Esquinas rectas y trazo de 2 px. Sin sombras dentro de la hoja.
- Lo pulsable se invierte a tinta al pasar por encima. El foco es un contorno verdín de 3 px.
- El estado no depende solo del color: texto, icono o relleno lo acompañan.
- Solo se mueve el mar, y se queda quieto con `prefers-reduced-motion`.
- Los textos van en pares `t("español", "inglés")` en el código y `{{plt "español" "inglés"}}` en las plantillas.
