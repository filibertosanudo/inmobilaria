# Lindero · sitio para una inmobiliaria

Sitio de una inmobiliaria de Hermosillo para buscar casas, departamentos y
terrenos en venta y renta. **Lindero es un cliente ficticio**: el sitio se hizo
como pieza de portafolio, para enseñar lo que se le puede construir a una
inmobiliaria real.

Hecho por [Filiberto Sañudo](https://github.com/filibertosanudo). Es el tercer
sistema de la serie por giro de negocio, después de
[Marea](https://github.com/filibertosanudo/marea-restaurant) (restaurantes) y
[Voltio](https://github.com/filibertosanudo/voltio) (talleres de reparación).

<p align="center">
  <img src="docs/capturas/inicio.jpg" alt="El inicio, con el buscador escrito como frase" width="70%">
  <img src="docs/capturas/movil-inicio.jpg" alt="El inicio en el celular" width="24%">
</p>

<details>
<summary>Más pantallas</summary>
<p align="center">
  <img src="docs/capturas/buscador.jpg" alt="Resultados con filtros" width="70%">
  <img src="docs/capturas/movil-buscador.jpg" alt="El buscador en el celular" width="24%">
  <img src="docs/capturas/ficha.jpg" alt="La ficha de una casa, con el plano del lote" width="70%">
  <img src="docs/capturas/movil-recientes.jpg" alt="Propiedades recientes en el celular" width="24%">
  <img src="docs/capturas/asoleamiento.jpg" alt="Cómo le pega el sol a la casa a cada hora" width="70%">
  <img src="docs/capturas/movil-asoleamiento.jpg" alt="El asoleamiento en el celular" width="24%">
  <img src="docs/capturas/credito.jpg" alt="La calculadora de crédito" width="70%">
  <img src="docs/capturas/luz.jpg" alt="Cuánto pagarías de luz en julio" width="70%">
</p>
</details>

## Qué tiene

- **Un buscador escrito como frase.** *"Busco una casa en venta en Pitic,
  hasta $5 millones."* Cada parte es un menú, y el botón cuenta en vivo cuántas
  propiedades hay. Si no hay ninguna, sugiere la búsqueda más amplia que sí
  tiene resultados.
- **Resultados con filtros:** recámaras, baños y lo que en Hermosillo importa:
  alberca, minisplits, paneles solares, cochera techada. Los filtros viven en
  la URL, así que una búsqueda se comparte por WhatsApp tal cual.
- **El plano del lote** en cada propiedad: frente, fondo y hacia dónde mira la
  fachada, dibujado a escala. Los terrenos, que no tienen fotos, se muestran
  con su plano.
- **Ficha de cada propiedad** con galería, datos y un botón de WhatsApp con el
  mensaje ya escrito y el folio. En el celular las fotos se deslizan con el
  dedo y llevan contador; al tocarlas se abren a pantalla completa, con
  flechas y teclado en la computadora.
- **La foto viaja de la tarjeta a la ficha.** Al abrir una propiedad, su foto
  crece hasta su lugar en la ficha (View Transitions de React 19). Se apaga
  con "reducir movimiento".
- **Cómo le pega el sol.** La casa vista desde arriba, con la trayectoria real
  del sol en Hermosillo. Se mueve la hora y la época del año (junio, marzo y
  septiembre, diciembre) y se ve qué lados reciben sol; además dice a qué horas
  le pega a cada lado. En una ciudad de 45 °C es lo que más pregunta quien
  compra. Cálculo en `lib/sol.ts`.
- **Cuánto pagarías de luz en verano.** El recibo de julio estimado con la
  tarifa 1F de CFE, según los m² construidos, el sol que reciben el frente y el
  fondo (del mismo cálculo del asoleamiento), el termostato, las personas, la
  alberca y los paneles solares. Lo compara con la misma casa en otra
  orientación y, si tiene paneles, sin ellos. Modelo en `lib/luz.ts`.
- **Cuánto pagarías al mes.** Calculadora de crédito bancario con enganche,
  plazo y tasa: pago mensual, gastos de escrituración, lo que se necesita para
  empezar y el ingreso que suelen pedir los bancos. En las rentas, lo que se
  paga al firmar.
- **¿Hasta cuánto te alcanza?** En `/credito`, quien todavía no busca casa
  escribe en una frase cuánto gana, cuánto tiene ahorrado, si tiene saldo en
  el Infonavit y a cuántos años pagaría. Sale el precio tope, el crédito, la
  mensualidad, el enganche y la escrituración; qué es lo que pone el tope (el
  ingreso o el ahorro) y qué hacer para subirlo; y las casas en venta que ya le
  alcanzan. Con su nombre y WhatsApp entra al panel como prospecto con su
  presupuesto, para que un asesor le ayude a sacar el crédito.
- **Cada tarjeta dice su lote:** medidas y hacia dónde mira la fachada, junto
  al dibujo del plano.
- **Mapa de propiedades.** En el buscador, cambia de lista a mapa: cada
  propiedad es un precio sobre el mapa y al tocarlo aparece su tarjeta. La
  ubicación es aproximada, como en cualquier portal. Leaflet con mapa base de
  CARTO y OpenStreetMap, sin llaves ni costo.
- **Guardadas y comparador.** El marcador de cada tarjeta guarda la propiedad
  en el navegador del visitante, sin cuenta. Desde Guardadas se eligen hasta 3
  para verlas lado a lado: precio por m², frente y fondo, sol en la fachada,
  extras y pago mensual estimado.
- **Ver todas en una sola salida.** Con dos o más guardadas, se elige el día y
  si es en la mañana o en la tarde, y el sitio arma el recorrido en el orden
  que menos se maneja, con la hora de llegada a cada casa y los minutos de una
  a otra. Llega al panel como un prospecto con todas sus visitas en la agenda.
- **Lo que cuesta vivir aquí.** En cada ficha, lo que se paga al mes además de
  la mensualidad o la renta: la luz promedio del año (sale del mismo cálculo
  del recibo de julio), el agua, el gas, el predial, la cuota de la privada y
  la alberca, con y sin crédito.
- **Una página por colonia** con su descripción, rangos de precio, precio
  promedio por m², mapa y propiedades, y un índice de colonias con mapa
  numerado. Son las páginas que mejor posicionan en Google ("casas en venta en
  Pitic").
- **¿Cuánto vale tu casa?** En `/vender`, el dueño describe su casa en una
  frase (colonia, metros, antigüedad, estado) y ve al momento un rango de
  precio y cómo se calculó. El botón le escribe a la inmobiliaria por WhatsApp
  con todos los datos: así llegan casas para vender. Cálculo en
  `lib/valuacion.ts`, con un precio de referencia por m² en cada colonia.
- **Agendar visita** desde la ficha: el visitante elige día y hora dentro del
  horario de la oficina (hora de Hermosillo) y se abre WhatsApp con el mensaje
  y el folio.
- **Vista previa al compartir.** Cada propiedad, colonia y el inicio tienen su
  propia imagen para WhatsApp y redes, con foto, precio y el plano del lote. Se
  generan al construir el sitio (`opengraph-image.tsx`).
- **Mapa sin precios encimados:** los que chocan se juntan en "4 casas" y al
  tocarlo el mapa se acerca.
- **SEO:** título y descripción por página, datos estructurados
  (`RealEstateAgent`, `BreadcrumbList`), `sitemap.xml` y `robots.txt`, imágenes optimizadas.
- **Pensado para el celular:** menús nativos, botón de WhatsApp siempre a la
  mano, respeta "reducir movimiento".
- **Revisado:** axe sin problemas de accesibilidad en todas las páginas;
  Lighthouse en celular con 100 en accesibilidad y SEO. Página 404 propia.

## Panel de asesores (fase 2)

En `/panel`, lo que usa la inmobiliaria por dentro. En la demo no pide
contraseña y los datos viven en el navegador de quien la prueba
(`lib/panel/almacen.ts`): cada visitante tiene su propia copia, la puede mover
sin romper la de nadie y la reinicia con un botón. Con un cliente real, las
mismas formas de datos (`lib/panel/datos.ts`) van a una base de datos con
cuentas por asesor.

- **El sitio da de alta a los prospectos.** Agendar visita, el valuador y la
  calculadora de lo que te alcanza piden
  nombre y WhatsApp: el prospecto entra al panel con la visita o la casa que
  quiere vender, se asigna al asesor con menos pendientes y se abre WhatsApp
  con el mensaje listo. En la demo, la confirmación trae el enlace para verse
  llegar al panel.
- **Resumen del día:** prospectos nuevos de la semana, visitas próximas, los
  seguimientos que tocan hoy o se vencieron y de dónde llegan los prospectos
  (cuántos trajo el sitio).
- **Prospectos por etapa:** nuevo, contactado, visita, oferta, cerrado y
  perdido. Cada uno con su ficha: botón de WhatsApp y llamada, etapa, asesor,
  próximo seguimiento, la propiedad que preguntó, sus visitas y sus notas.
- **Agenda** de los próximos seis días hábiles: confirmar, marcar realizada,
  cancelar y mandar el recordatorio por WhatsApp ya escrito.
- **Propiedades:** estado (publicada, apartada, vendida, rentada, pausada) y
  precio editable. Lo que cambia aquí se ve en el sitio: aviso en la ficha y
  sello en la tarjeta.
- **Quién busca algo así.** Cada propiedad publicada dice cuántos prospectos
  abiertos buscan algo parecido: por la búsqueda que guardaron, por otra casa
  que preguntaron o por su presupuesto. Al abrirla sale la lista con el
  porqué de cada uno y el WhatsApp ya escrito con el enlace a la ficha; si la
  propiedad bajó de precio, el mensaje lo dice.
- **Avisos de búsqueda.** En el buscador, quien no encuentra lo que busca deja
  su WhatsApp y su búsqueda queda guardada. En el panel, su ficha dice qué
  propiedades la cumplen hoy y trae el mensaje listo para mandárselas.
- **Otras que te pueden interesar** al final de cada ficha, para que quien
  llega a una casa vendida no se vaya.

<p>
  <img src="docs/capturas/panel-resumen.jpg" alt="Resumen del día en el panel" width="70%">
  <img src="docs/capturas/movil-panel.jpg" alt="El panel en el celular" width="24%">
  <img src="docs/capturas/panel-prospectos.jpg" alt="Prospectos por etapa" width="70%">
  <img src="docs/capturas/movil-visita-enviada.jpg" alt="Visita agendada desde la ficha" width="24%">
  <img src="docs/capturas/panel-prospecto.jpg" alt="Ficha de un prospecto con notas y visitas" width="70%">
  <img src="docs/capturas/panel-agenda.jpg" alt="Agenda de visitas" width="70%">
  <img src="docs/capturas/panel-propiedades.jpg" alt="Estado y precio de cada propiedad" width="70%">
</p>

## Próximos pasos

- [x] Ficha completa: asoleamiento y calculadora de crédito.
- [x] Mapa de propiedades con OpenStreetMap.
- [x] Favoritos y comparador.
- [x] Una página por colonia.
- [x] Fase 2 en demo: panel para los asesores, con los prospectos del sitio.
- [ ] Fase 2 con cliente real: base de datos, cuentas por asesor, alta de
      propiedades con fotos y avisos por correo de cada prospecto nuevo.

## Desarrollo

Next.js 16 (App Router), TypeScript y Tailwind CSS 4. En esta fase no hay base
de datos: las propiedades están en `lib/propiedades.ts`, y el sitio se genera
completo como estático, así que se puede publicar gratis en Vercel.

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # compila y genera las páginas
npm run lint
```

| Ruta | Qué es |
|---|---|
| `lib/propiedades.ts` | El inventario de muestra, las colonias y los extras |
| `lib/busqueda.ts` | Filtros, lectura y escritura de la URL, orden |
| `lib/negocio.ts` | Nombre, teléfono, WhatsApp y dirección del cliente |
| `components/FraseBusqueda.tsx` | La frase del buscador |
| `components/PlanoLote.tsx` | El plano del lote a escala |
| `lib/sol.ts`, `components/Asoleamiento.tsx` | Posición del sol y el diagrama de asoleamiento |
| `lib/credito.ts`, `components/CalculadoraCredito.tsx` | La calculadora de crédito |
| `components/MapaPropiedades.tsx`, `components/MapaColonias.tsx` | Los mapas |
| `lib/guardadas.ts`, `components/Comparador.tsx` | Guardadas (en `localStorage`) y el comparador |
| `app/colonias/` | Índice y páginas por colonia |
| `lib/valuacion.ts`, `components/Valuador.tsx` | "¿Cuánto vale tu casa?" |
| `components/AgendarVisita.tsx` | Elegir día y hora de visita |
| `lib/og.tsx`, `app/**/opengraph-image.tsx` | Imágenes al compartir |
| `docs/DISENO.md` | Colores, tipografía y reglas de diseño |

Para adaptarlo a un cliente real se cambian `lib/negocio.ts`, el inventario y
las fotos de `public/fotos`.

## Créditos

Las fotos son de [Unsplash](https://unsplash.com) y se usan bajo su licencia.
La tipografía es [Archivo](https://fonts.google.com/specimen/Archivo), de Omnibus-Type.
