# Diseño de Lindero

## La idea

Un *lindero* es la línea que marca dónde termina un terreno. El sitio toma de
ahí su firma: la línea punteada verde aparece donde hay algo medible o algo que
se puede cambiar (el plano del lote, las palabras de la frase del buscador, el
marco de la foto del inicio) y en ningún otro lado.

## Colores

Tomados de una casa de Hermosillo. Están en `app/globals.css`.

| Nombre | Hex | Uso |
|---|---|---|
| Cal | `#f3f5f0` | Fondo: blanco frío de barda encalada |
| Cal oscura | `#e6eae1` | Fondos de bloque y del plano |
| Tinta | `#1f2a24` | Texto y botones principales |
| Tinta suave | `#4a564f` | Texto secundario |
| Palo verde | `#6e8b3d` | La línea del lindero; solo trazos, no texto chico |
| Palo verde oscuro | `#4f6a26` | Enlaces y filtros activos (contraste suficiente) |
| Cantera | `#c9bca8` | Divisiones y bordes |
| Bugambilia | `#b8336a` | Solo precios y el botón de WhatsApp |
| Sol | `#e09a1b` | Solo el sol del asoleamiento y las paredes que ilumina |

Se descartó a propósito el fondo crema con acento terracota: es el estilo que
más se repite en sitios hechos con plantilla o con IA.

## Tipografía

Una sola familia, **Archivo**, con su eje de ancho:

- `ancho` (125 %): el logotipo, como la rotulación de un plano.
- `semiancho` (112 %): títulos y la frase del buscador.
- Normal: todo el texto.
- `cifras`: precios y medidas con números del mismo ancho, para que se alineen.

Sin etiquetas en mayúsculas sobre los títulos, sin puntos medios para separar
datos y sin flechas en los botones.

## Movimiento

Un solo momento animado: al cargar el inicio, el lindero se traza alrededor de
la foto y la foto aparece dentro. El resto solo se mueve como respuesta a lo
que hace la persona. Con "reducir movimiento" activado no hay animación.

## Textos

Se escribe desde quien busca casa, con verbos claros: "Ver 9 casas",
"Preguntar por WhatsApp", "Quitar filtros". Cuando no hay resultados, la
página dice por qué y ofrece la búsqueda más cercana que sí tiene.
