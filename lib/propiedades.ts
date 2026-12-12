/**
 * El inventario de muestra. En la fase 1 vive aquí, sin base de datos, para
 * que el sitio se pueda publicar gratis como estático; en la fase 2 lo
 * reemplaza el panel de los asesores.
 */

export type Operacion = "venta" | "renta";
export type Tipo = "casa" | "departamento" | "terreno";
/** Hacia dónde mira la fachada, es decir, de qué lado queda la calle. */
export type Orientacion = "norte" | "sur" | "oriente" | "poniente";

export type Extra =
  | "alberca"
  | "minisplits"
  | "paneles-solares"
  | "cochera-techada"
  | "jardin"
  | "seguridad"
  | "estudio";

export const EXTRAS: Record<Extra, string> = {
  alberca: "Alberca",
  minisplits: "Minisplits",
  "paneles-solares": "Paneles solares",
  "cochera-techada": "Cochera techada",
  jardin: "Jardín",
  seguridad: "Privada con vigilancia",
  estudio: "Estudio",
};

export type Colonia = {
  slug: string;
  nombre: string;
  /** Una línea para la página de la colonia. */
  descripcion: string;
  /** Centro aproximado de la colonia. */
  lat: number;
  lng: number;
  /**
   * Precio de referencia por m² construido de una casa de 5 a 15 años en buen
   * estado. Lo usa la calculadora de "¿Cuánto vale tu casa?".
   */
  m2Referencia: number;
};

export const COLONIAS: Colonia[] = [
  {
    slug: "pitic",
    nombre: "Pitic",
    descripcion: "Calles arboladas y casas amplias en una de las colonias más tradicionales de la ciudad.",
    lat: 29.0905,
    lng: -110.9575,
    m2Referencia: 20500,
  },
  {
    slug: "los-lagos",
    nombre: "Los Lagos",
    descripcion: "Privadas con vigilancia, áreas verdes y casas de dos y tres plantas.",
    lat: 29.0935,
    lng: -111.0125,
    m2Referencia: 20500,
  },
  {
    slug: "country-club",
    nombre: "Country Club",
    descripcion: "Junto al campo de golf, con lotes grandes y casas de autor.",
    lat: 29.0985,
    lng: -110.9445,
    m2Referencia: 21500,
  },
  {
    slug: "valle-grande",
    nombre: "Valle Grande",
    descripcion: "Casas nuevas al norte de la ciudad, buscadas por familias que compran su primera casa.",
    lat: 29.1355,
    lng: -110.9805,
    m2Referencia: 18500,
  },
  {
    slug: "la-encantada",
    nombre: "La Encantada",
    descripcion: "Privadas tranquilas con casas recientes y lotes listos para construir.",
    lat: 29.1235,
    lng: -111.0245,
    m2Referencia: 17500,
  },
  {
    slug: "puerta-real",
    nombre: "Puerta Real",
    descripcion: "Privadas con acceso controlado y parques, con casas a precios accesibles.",
    lat: 29.1275,
    lng: -111.0405,
    m2Referencia: 17000,
  },
  {
    slug: "centenario",
    nombre: "Centenario",
    descripcion: "Colonia consolidada cerca del centro, con terrenos amplios y árboles grandes.",
    lat: 29.0845,
    lng: -110.9685,
    m2Referencia: 16500,
  },
  {
    slug: "san-benito",
    nombre: "San Benito",
    descripcion: "Céntrica, con escuelas, comercios y hospitales a pocos minutos.",
    lat: 29.0965,
    lng: -110.9695,
    m2Referencia: 17500,
  },
  {
    slug: "modelo",
    nombre: "Modelo",
    descripcion: "A unos pasos de la Universidad de Sonora; de las más buscadas para rentar.",
    lat: 29.0835,
    lng: -110.9525,
    m2Referencia: 16500,
  },
];

export function coloniaPorSlug(slug: string): Colonia | undefined {
  return COLONIAS.find((c) => c.slug === slug);
}

export function nombreColonia(slug: string): string {
  return COLONIAS.find((c) => c.slug === slug)?.nombre ?? slug;
}

export type Propiedad = {
  folio: string;
  slug: string;
  tipo: Tipo;
  operacion: Operacion;
  colonia: string;
  /** En pesos. En renta, lo que se paga al mes. */
  precio: number;
  recamaras: number;
  banos: number;
  estacionamientos: number;
  /** m² de terreno; en departamentos, null. */
  terreno: number | null;
  /** m² construidos; en terrenos, null. */
  construccion: number | null;
  /** Medidas del lote en metros: frente a la calle y fondo. */
  frente: number | null;
  fondo: number | null;
  orientacion: Orientacion;
  /** Años de construida; en terrenos, null. */
  antiguedad: number | null;
  extras: Extra[];
  /** Rutas bajo /public. Un terreno sin fotos se muestra con su plano. */
  fotos: string[];
  descripcion: string;
  /** Fecha de publicación, AAAA-MM-DD. */
  publicada: string;
};

export const PROPIEDADES: Propiedad[] = [
  {
    folio: "LIN-0142",
    slug: "casa-pitic-lin-0142",
    tipo: "casa",
    operacion: "venta",
    colonia: "pitic",
    precio: 7_450_000,
    recamaras: 4,
    banos: 3.5,
    estacionamientos: 2,
    terreno: 450,
    construccion: 380,
    frente: 15,
    fondo: 30,
    orientacion: "norte",
    antiguedad: 12,
    extras: ["alberca", "minisplits", "jardin", "cochera-techada"],
    fotos: ["/fotos/casa-05.jpg", "/fotos/int-01.jpg", "/fotos/int-03.jpg"],
    descripcion:
      "Dos plantas con la sala a doble altura y ventanales hacia el patio. La fachada mira al norte, así que el frente no recibe sol de tarde. Alberca con terraza techada y cuarto de servicio con baño.",
    publicada: "2026-12-09",
  },
  {
    folio: "LIN-0139",
    slug: "casa-los-lagos-lin-0139",
    tipo: "casa",
    operacion: "venta",
    colonia: "los-lagos",
    precio: 5_980_000,
    recamaras: 3,
    banos: 3,
    estacionamientos: 2,
    terreno: 300,
    construccion: 290,
    frente: 12,
    fondo: 25,
    orientacion: "sur",
    antiguedad: 6,
    extras: ["alberca", "minisplits", "paneles-solares", "seguridad"],
    fotos: ["/fotos/casa-01.jpg", "/fotos/int-02.jpg", "/fotos/int-04.jpg"],
    descripcion:
      "Tres niveles con roof garden y vista al lago de la privada. Doce paneles solares cubren casi todo el consumo de los minisplits en verano.",
    publicada: "2026-12-07",
  },
  {
    folio: "LIN-0137",
    slug: "casa-country-club-lin-0137",
    tipo: "casa",
    operacion: "venta",
    colonia: "country-club",
    precio: 12_800_000,
    recamaras: 5,
    banos: 5.5,
    estacionamientos: 4,
    terreno: 900,
    construccion: 620,
    frente: 25,
    fondo: 36,
    orientacion: "norte",
    antiguedad: 4,
    extras: ["alberca", "jardin", "paneles-solares", "estudio", "minisplits", "cochera-techada"],
    fotos: ["/fotos/casa-09.jpg", "/fotos/int-05.jpg", "/fotos/int-06.jpg"],
    descripcion:
      "Arcos de cantera, alberca con jacuzzi y una terraza que da al poniente para ver el atardecer. Recámara principal en planta baja con vestidor y baño completo.",
    publicada: "2026-12-05",
  },
  {
    folio: "LIN-0136",
    slug: "casa-valle-grande-lin-0136",
    tipo: "casa",
    operacion: "venta",
    colonia: "valle-grande",
    precio: 2_890_000,
    recamaras: 3,
    banos: 2,
    estacionamientos: 2,
    terreno: 160,
    construccion: 140,
    frente: 8,
    fondo: 20,
    orientacion: "sur",
    antiguedad: 3,
    extras: ["minisplits", "cochera-techada"],
    fotos: ["/fotos/casa-08.jpg", "/fotos/int-07.jpg"],
    descripcion:
      "Casa de dos plantas casi nueva, con las tres recámaras arriba y patio trasero con espacio para asador. Acepta crédito Infonavit y bancario.",
    publicada: "2026-12-03",
  },
  {
    folio: "LIN-0134",
    slug: "casa-puerta-real-lin-0134",
    tipo: "casa",
    operacion: "venta",
    colonia: "puerta-real",
    precio: 2_350_000,
    recamaras: 3,
    banos: 2,
    estacionamientos: 2,
    terreno: 144,
    construccion: 125,
    frente: 8,
    fondo: 18,
    orientacion: "oriente",
    antiguedad: 5,
    extras: ["minisplits", "seguridad"],
    fotos: ["/fotos/casa-10.jpg", "/fotos/int-03.jpg"],
    descripcion:
      "En privada con acceso controlado y parque al centro. Cocina integral nueva y minisplits en las tres recámaras.",
    publicada: "2026-11-30",
  },
  {
    folio: "LIN-0131",
    slug: "casa-centenario-lin-0131",
    tipo: "casa",
    operacion: "venta",
    colonia: "centenario",
    precio: 4_200_000,
    recamaras: 4,
    banos: 3,
    estacionamientos: 3,
    terreno: 400,
    construccion: 280,
    frente: 16,
    fondo: 25,
    orientacion: "poniente",
    antiguedad: 28,
    extras: ["jardin", "cochera-techada", "estudio", "alberca"],
    fotos: ["/fotos/casa-04.jpg", "/fotos/int-02.jpg"],
    descripcion:
      "Casa estilo hacienda de los años noventa, remodelada en 2024: instalación eléctrica, impermeabilizante y cocina. Portal de arcos frente a la alberca y árboles grandes que dan sombra.",
    publicada: "2026-11-28",
  },
  {
    folio: "LIN-0129",
    slug: "casa-los-lagos-lin-0129",
    tipo: "casa",
    operacion: "renta",
    colonia: "los-lagos",
    precio: 32_000,
    recamaras: 3,
    banos: 2.5,
    estacionamientos: 2,
    terreno: 250,
    construccion: 240,
    frente: 10,
    fondo: 25,
    orientacion: "norte",
    antiguedad: 8,
    extras: ["alberca", "minisplits", "seguridad"],
    fotos: ["/fotos/casa-07.jpg", "/fotos/int-01.jpg"],
    descripcion:
      "Se renta sin muebles, con línea blanca y minisplits. Contrato mínimo de un año, con depósito de un mes.",
    publicada: "2026-11-26",
  },
  {
    folio: "LIN-0128",
    slug: "casa-pitic-lin-0128",
    tipo: "casa",
    operacion: "renta",
    colonia: "pitic",
    precio: 45_000,
    recamaras: 4,
    banos: 4.5,
    estacionamientos: 3,
    terreno: 600,
    construccion: 450,
    frente: 20,
    fondo: 30,
    orientacion: "norte",
    antiguedad: 10,
    extras: ["alberca", "jardin", "minisplits", "estudio"],
    fotos: ["/fotos/casa-11.jpg", "/fotos/int-05.jpg"],
    descripcion:
      "Ideal para una familia que llega a Hermosillo por trabajo: estudio con entrada independiente, alberca y jardín con riego automático. Se renta amueblada o sin muebles.",
    publicada: "2026-11-24",
  },
  {
    folio: "LIN-0126",
    slug: "departamento-modelo-lin-0126",
    tipo: "departamento",
    operacion: "renta",
    colonia: "modelo",
    precio: 14_500,
    recamaras: 2,
    banos: 2,
    estacionamientos: 1,
    terreno: null,
    construccion: 95,
    frente: null,
    fondo: null,
    orientacion: "sur",
    antiguedad: 2,
    extras: ["minisplits", "seguridad"],
    fotos: ["/fotos/int-04.jpg", "/fotos/int-07.jpg"],
    descripcion:
      "Tercer piso con elevador, a cinco minutos de la Universidad de Sonora caminando. Incluye un cajón techado y bodega.",
    publicada: "2026-11-21",
  },
  {
    folio: "LIN-0125",
    slug: "casa-san-benito-lin-0125",
    tipo: "casa",
    operacion: "venta",
    colonia: "san-benito",
    precio: 3_650_000,
    recamaras: 3,
    banos: 2.5,
    estacionamientos: 2,
    terreno: 250,
    construccion: 210,
    frente: 10,
    fondo: 25,
    orientacion: "oriente",
    antiguedad: 15,
    extras: ["alberca", "minisplits", "jardin", "paneles-solares"],
    fotos: ["/fotos/casa-03.jpg", "/fotos/int-03.jpg"],
    descripcion:
      "Una sola planta, sin escaleras. La sala abre completa hacia la alberca con puertas corredizas.",
    publicada: "2026-11-19",
  },
  {
    folio: "LIN-0123",
    slug: "terreno-country-club-lin-0123",
    tipo: "terreno",
    operacion: "venta",
    colonia: "country-club",
    precio: 4_800_000,
    recamaras: 0,
    banos: 0,
    estacionamientos: 0,
    terreno: 800,
    construccion: null,
    frente: 20,
    fondo: 40,
    orientacion: "norte",
    antiguedad: null,
    extras: [],
    fotos: [],
    descripcion:
      "Terreno plano y bardeado con frente al norte, con servicios de agua, luz y drenaje en la banqueta. Escrituras en orden.",
    publicada: "2026-11-17",
  },
  {
    folio: "LIN-0121",
    slug: "casa-la-encantada-lin-0121",
    tipo: "casa",
    operacion: "venta",
    colonia: "la-encantada",
    precio: 3_980_000,
    recamaras: 3,
    banos: 3,
    estacionamientos: 2,
    terreno: 220,
    construccion: 230,
    frente: 10,
    fondo: 22,
    orientacion: "sur",
    antiguedad: 4,
    extras: ["minisplits", "seguridad", "paneles-solares"],
    fotos: ["/fotos/casa-06.jpg", "/fotos/int-01.jpg"],
    descripcion:
      "Fachada de madera y concreto aparente, con cada recámara con su baño. Privada de 40 casas con alberca común.",
    publicada: "2026-11-14",
  },
  {
    folio: "LIN-0116",
    slug: "casa-los-lagos-lin-0116",
    tipo: "casa",
    operacion: "venta",
    colonia: "los-lagos",
    precio: 8_900_000,
    recamaras: 4,
    banos: 4.5,
    estacionamientos: 3,
    terreno: 520,
    construccion: 460,
    frente: 16,
    fondo: 32.5,
    orientacion: "norte",
    antiguedad: 2,
    extras: ["alberca", "paneles-solares", "minisplits", "estudio", "seguridad"],
    fotos: ["/fotos/casa-02.jpg", "/fotos/int-05.jpg", "/fotos/int-06.jpg"],
    descripcion:
      "Diseño de autor con cancelería de piso a techo hacia el jardín interior. Cocina con isla de cuarzo y cava.",
    publicada: "2026-11-10",
  },
  {
    folio: "LIN-0113",
    slug: "terreno-la-encantada-lin-0113",
    tipo: "terreno",
    operacion: "venta",
    colonia: "la-encantada",
    precio: 1_650_000,
    recamaras: 0,
    banos: 0,
    estacionamientos: 0,
    terreno: 200,
    construccion: null,
    frente: 10,
    fondo: 20,
    orientacion: "sur",
    antiguedad: null,
    extras: ["seguridad"],
    fotos: [],
    descripcion:
      "Lote en privada con vigilancia, listo para construir. El reglamento permite hasta dos plantas.",
    publicada: "2026-11-06",
  },
  {
    folio: "LIN-0110",
    slug: "departamento-pitic-lin-0110",
    tipo: "departamento",
    operacion: "venta",
    colonia: "pitic",
    precio: 3_400_000,
    recamaras: 2,
    banos: 2,
    estacionamientos: 2,
    terreno: null,
    construccion: 110,
    frente: null,
    fondo: null,
    orientacion: "norte",
    antiguedad: 1,
    extras: ["minisplits", "seguridad", "alberca"],
    fotos: ["/fotos/int-02.jpg", "/fotos/int-07.jpg"],
    descripcion:
      "Departamento en torre de seis pisos con alberca y gimnasio en la azotea. Dos cajones de estacionamiento techados.",
    publicada: "2026-11-02",
  },
];

export function propiedadPorSlug(slug: string): Propiedad | undefined {
  return PROPIEDADES.find((p) => p.slug === slug);
}

/**
 * Ubicación aproximada de una propiedad: el centro de su colonia, movido unos
 * cientos de metros según su folio. Como en cualquier portal, la dirección
 * exacta se da al agendar la visita.
 */
export function ubicacion(p: Propiedad): { lat: number; lng: number } {
  const c = coloniaPorSlug(p.colonia)!;
  // FNV-1a con mezcla final: folios casi iguales ("LIN-0142", "LIN-0141") caen lejos uno del otro.
  let h = 0x811c9dc5;
  for (const ch of p.folio) h = Math.imul(h ^ ch.charCodeAt(0), 0x01000193);
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  h = (h ^ (h >>> 16)) >>> 0;
  const dLat = ((h & 0xffff) / 0xffff - 0.5) * 0.008;
  const dLng = ((h >>> 16) / 0xffff - 0.5) * 0.008;
  return { lat: c.lat + dLat, lng: c.lng + dLng };
}
