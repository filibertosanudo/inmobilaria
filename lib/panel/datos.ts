import { sumarDias } from "@/lib/fechas";

/**
 * Lo que manejan los asesores: prospectos, visitas y el estado de cada
 * propiedad. En la demo vive en el navegador de quien la prueba (ver
 * almacen.ts); con un cliente real, estas mismas formas van a la base de datos.
 */

export type Etapa = "nuevo" | "contactado" | "visita" | "oferta" | "cerrado" | "perdido";

export const ETAPAS: { valor: Etapa; nombre: string; siguiente: string }[] = [
  { valor: "nuevo", nombre: "Nuevo", siguiente: "Escribirle hoy" },
  { valor: "contactado", nombre: "Contactado", siguiente: "Proponer una visita" },
  { valor: "visita", nombre: "Visita", siguiente: "Preguntar qué le pareció" },
  { valor: "oferta", nombre: "Oferta", siguiente: "Negociar y apartar" },
  { valor: "cerrado", nombre: "Cerrado", siguiente: "Pedirle una recomendación" },
  { valor: "perdido", nombre: "Perdido", siguiente: "Volver a escribirle en un mes" },
];
/** Las etapas en curso: las que se ven como columnas del tablero. */
export const ETAPAS_ABIERTAS: Etapa[] = ["nuevo", "contactado", "visita", "oferta"];

export function nombreEtapa(e: Etapa): string {
  return ETAPAS.find((x) => x.valor === e)!.nombre;
}

export type Origen = "visita" | "valuador" | "credito" | "alerta" | "whatsapp" | "portal" | "referido";
export const ORIGENES: Record<Origen, string> = {
  visita: "Agendó visita en el sitio",
  valuador: "Valuador del sitio",
  credito: "Calculadora de crédito del sitio",
  alerta: "Aviso de búsqueda del sitio",
  whatsapp: "WhatsApp",
  portal: "Portal inmobiliario",
  referido: "Recomendación",
};

export type Interes = "comprar" | "rentar" | "vender";
export const INTERESES: Record<Interes, string> = { comprar: "Comprar", rentar: "Rentar", vender: "Vender" };

export type Asesor = { id: string; nombre: string; iniciales: string };
export const ASESORES: Asesor[] = [
  { id: "mariana", nombre: "Mariana Félix", iniciales: "MF" },
  { id: "jorge", nombre: "Jorge Valenzuela", iniciales: "JV" },
  { id: "ana", nombre: "Ana Lucía Robles", iniciales: "AR" },
];
export function asesorPorId(id: string): Asesor {
  return ASESORES.find((a) => a.id === id) ?? ASESORES[0];
}

export type Nota = {
  id: string;
  /** AAAA-MM-DD */
  dia: string;
  /** "16:20" */
  hora: string;
  texto: string;
  /** Las que escribe el sistema: cambios de etapa, visitas agendadas. */
  sistema?: boolean;
};

export type Prospecto = {
  id: string;
  nombre: string;
  telefono: string;
  interes: Interes;
  origen: Origen;
  /** La propiedad que preguntó, si fue por una. */
  propiedad: string | null;
  /** Para quien compra o renta: hasta cuánto. Para quien vende: lo que estimó el valuador. */
  presupuesto: number | null;
  etapa: Etapa;
  asesor: string;
  /** Cuándo llegó, AAAA-MM-DD. */
  creado: string;
  /** Cuándo toca volver a escribirle, AAAA-MM-DD. */
  seguimiento: string | null;
  notas: Nota[];
  /** Si pidió aviso: la búsqueda que guardó, como URL del buscador. */
  busqueda?: string;
  /** Lo dio de alta quien prueba la demo, desde el sitio o el panel. */
  propio?: boolean;
};

export type EstadoVisita = "pendiente" | "confirmada" | "realizada" | "cancelada";
export const ESTADOS_VISITA: Record<EstadoVisita, string> = {
  pendiente: "Por confirmar",
  confirmada: "Confirmada",
  realizada: "Realizada",
  cancelada: "Cancelada",
};

export type Visita = {
  id: string;
  prospecto: string;
  propiedad: string;
  dia: string;
  hora: string;
  estado: EstadoVisita;
  asesor: string;
  propio?: boolean;
};

export type EstadoPropiedad = "activa" | "apartada" | "vendida" | "rentada" | "pausada";
export const ESTADOS_PROPIEDAD: Record<EstadoPropiedad, string> = {
  activa: "Publicada",
  apartada: "Apartada",
  vendida: "Vendida",
  rentada: "Rentada",
  pausada: "Pausada",
};

/** Lo que el panel cambia de una propiedad del inventario. */
export type CambioPropiedad = { estado?: EstadoPropiedad; precio?: number };

export type DatosPanel = {
  version: 1;
  /** El día en que se sembraron los datos de muestra; sirve para recorrerlos. */
  sembrado: string;
  prospectos: Prospecto[];
  visitas: Visita[];
  propiedades: Record<string, CambioPropiedad>;
};

// Los teléfonos de muestra empiezan con 662 000: no existen.
type Semilla = Omit<Prospecto, "creado" | "seguimiento" | "notas"> & {
  creado: number;
  seguimiento: number | null;
  notas: [number, string, string][];
};

const SEMILLAS: Semilla[] = [
  {
    id: "p01",
    nombre: "Daniela Ochoa",
    telefono: "662 000 0112",
    interes: "comprar",
    origen: "visita",
    propiedad: "casa-pitic-lin-0142",
    presupuesto: 8_000_000,
    etapa: "visita",
    asesor: "mariana",
    creado: -6,
    seguimiento: 1,
    notas: [
      [-6, "10:12", "Pidió la visita desde la ficha. Viene de Monterrey por trabajo, se muda en febrero."],
      [-5, "12:40", "Le escribí; tiene crédito Banorte preaprobado por 6.5 M."],
      [-2, "17:30", "Vio la casa con su esposo. Les gustó la alberca; preguntan por el recibo de luz."],
    ],
  },
  {
    id: "p02",
    nombre: "Ramón Encinas",
    telefono: "662 000 0147",
    interes: "comprar",
    origen: "portal",
    propiedad: "casa-los-lagos-lin-0139",
    presupuesto: 6_000_000,
    etapa: "oferta",
    asesor: "jorge",
    creado: -18,
    seguimiento: 0,
    notas: [
      [-18, "09:05", "Llegó por el portal. Busca privada con vigilancia, dos hijos chicos."],
      [-11, "18:00", "Visita realizada. Le preocupa que el fondo da al sur."],
      [-3, "13:15", "Ofreció 5.6 M. El dueño pide 5.85 M."],
    ],
  },
  {
    id: "p03",
    nombre: "Lucía Moreno",
    telefono: "662 000 0158",
    interes: "rentar",
    origen: "whatsapp",
    propiedad: "departamento-modelo-lin-0126",
    presupuesto: 15_000,
    etapa: "nuevo",
    asesor: "ana",
    creado: 0,
    seguimiento: 0,
    notas: [[0, "08:47", "Escribió por WhatsApp: ¿acepta mascotas? Tiene un perro chico."]],
  },
  {
    id: "p04",
    nombre: "Héctor Gámez",
    telefono: "662 000 0163",
    interes: "vender",
    origen: "valuador",
    propiedad: null,
    presupuesto: 4_100_000,
    etapa: "contactado",
    asesor: "mariana",
    creado: -3,
    seguimiento: 2,
    notas: [
      [-3, "21:10", "Usó el valuador: casa en Centenario, 200 m², de 15 a 30 años."],
      [-2, "10:00", "Le llamé. Quiere vender para comprar algo más chico en Los Lagos."],
    ],
  },
  {
    id: "p05",
    nombre: "Paola Siqueiros",
    telefono: "662 000 0171",
    interes: "comprar",
    origen: "visita",
    propiedad: "casa-valle-grande-lin-0136",
    presupuesto: 3_000_000,
    etapa: "visita",
    asesor: "ana",
    creado: -4,
    seguimiento: 2,
    notas: [[-4, "19:22", "Agendó desde el sitio. Primera casa, crédito Infonavit más banco."]],
  },
  {
    id: "p06",
    nombre: "Fernando Aguayo",
    telefono: "662 000 0184",
    interes: "comprar",
    origen: "referido",
    propiedad: "casa-country-club-lin-0137",
    presupuesto: 13_000_000,
    etapa: "contactado",
    asesor: "jorge",
    creado: -9,
    seguimiento: -1,
    notas: [
      [-9, "11:30", "Lo recomendó el notario Ruiz. Busca casa de un piso, recámara principal abajo."],
      [-7, "16:45", "Le mandé la ficha de Country Club y la de Los Lagos 0116."],
    ],
  },
  {
    id: "p07",
    nombre: "Karla Bojórquez",
    telefono: "662 000 0192",
    interes: "rentar",
    origen: "portal",
    propiedad: "casa-pitic-lin-0128",
    presupuesto: 45_000,
    etapa: "visita",
    asesor: "mariana",
    creado: -5,
    seguimiento: 3,
    notas: [[-5, "13:05", "Gerente de planta, la empresa paga la renta. Necesita contrato a 12 meses."]],
  },
  {
    id: "p08",
    nombre: "Óscar Valdez",
    telefono: "662 000 0205",
    interes: "comprar",
    origen: "whatsapp",
    propiedad: "casa-puerta-real-lin-0134",
    presupuesto: 2_400_000,
    etapa: "nuevo",
    asesor: "jorge",
    creado: -1,
    seguimiento: 0,
    notas: [[-1, "22:14", "Preguntó por WhatsApp si la de Puerta Real sigue disponible."]],
  },
  {
    id: "p09",
    nombre: "Mónica Durazo",
    telefono: "662 000 0213",
    interes: "comprar",
    origen: "visita",
    propiedad: "casa-san-benito-lin-0125",
    presupuesto: 3_700_000,
    etapa: "cerrado",
    asesor: "ana",
    creado: -34,
    seguimiento: null,
    notas: [
      [-34, "10:40", "Agendó visita desde el sitio."],
      [-20, "12:00", "Firmó la promesa de compraventa en 3.6 M."],
    ],
  },
  {
    id: "p10",
    nombre: "Alejandro Ríos",
    telefono: "662 000 0226",
    interes: "comprar",
    origen: "portal",
    propiedad: "casa-centenario-lin-0131",
    presupuesto: 3_500_000,
    etapa: "perdido",
    asesor: "mariana",
    creado: -25,
    seguimiento: 5,
    notas: [
      [-25, "15:20", "Le gustó la casa pero no le alcanza el crédito."],
      [-15, "11:00", "Compró en otra zona. Volver a escribirle si busca invertir."],
    ],
  },
  {
    id: "p11",
    nombre: "Sofía Leyva",
    telefono: "662 000 0238",
    interes: "vender",
    origen: "valuador",
    propiedad: null,
    presupuesto: 6_200_000,
    etapa: "nuevo",
    asesor: "ana",
    creado: 0,
    seguimiento: 0,
    notas: [[0, "07:58", "Usó el valuador: casa en Los Lagos, 300 m², de 5 a 15 años, con alberca."]],
  },
  {
    id: "p12",
    nombre: "Gerardo Félix",
    telefono: "662 000 0241",
    interes: "comprar",
    origen: "referido",
    propiedad: "terreno-country-club-lin-0123",
    presupuesto: 5_000_000,
    etapa: "oferta",
    asesor: "jorge",
    creado: -14,
    seguimiento: 1,
    notas: [
      [-14, "09:45", "Arquitecto, quiere construir su casa."],
      [-4, "17:10", "Ofreció 4.6 M de contado. El dueño lo está pensando."],
    ],
  },
  {
    id: "p13",
    nombre: "Itzel Navarro",
    telefono: "662 000 0257",
    interes: "rentar",
    origen: "whatsapp",
    propiedad: "casa-los-lagos-lin-0129",
    presupuesto: 32_000,
    etapa: "contactado",
    asesor: "ana",
    creado: -2,
    seguimiento: 1,
    notas: [[-2, "18:35", "Le mandé fotos extra de la cocina. Pregunta si el jardín tiene riego."]],
  },
  {
    id: "p14",
    nombre: "Rubén Corral",
    telefono: "662 000 0262",
    interes: "comprar",
    origen: "alerta",
    propiedad: null,
    presupuesto: 4_000_000,
    busqueda: "/propiedades?colonia=la-encantada&max=4000000&rec=3",
    etapa: "nuevo",
    asesor: "mariana",
    creado: -1,
    seguimiento: 0,
    notas: [
      [
        -1,
        "20:31",
        "Pidió aviso: una casa en venta en La Encantada, hasta $4 millones, con 3 recámaras o más.",
      ],
    ],
  },
];

/** [prospecto, propiedad, días desde hoy, hora, asesor] */
const VISITAS: [string, string, number, string, string][] = [
  ["p01", "casa-pitic-lin-0142", -2, "17:00", "mariana"],
  ["p02", "casa-los-lagos-lin-0139", -11, "18:00", "jorge"],
  ["p05", "casa-valle-grande-lin-0136", 1, "10:00", "ana"],
  ["p07", "casa-pitic-lin-0128", 0, "17:00", "mariana"],
  ["p01", "casa-los-lagos-lin-0116", 2, "11:00", "mariana"],
  ["p13", "casa-los-lagos-lin-0129", 3, "16:00", "ana"],
  ["p06", "casa-country-club-lin-0137", 4, "12:00", "jorge"],
  ["p12", "terreno-country-club-lin-0123", -6, "09:00", "jorge"],
  ["p09", "casa-san-benito-lin-0125", -30, "10:00", "ana"],
  ["p08", "casa-puerta-real-lin-0134", 0, "13:00", "jorge"],
];

/** Los datos de muestra, con las fechas puestas alrededor de `hoy`. */
export function sembrar(hoy: string): DatosPanel {
  const prospectos: Prospecto[] = SEMILLAS.map((s) => ({
    ...s,
    creado: sumarDias(hoy, s.creado),
    seguimiento: s.seguimiento === null ? null : sumarDias(hoy, s.seguimiento),
    notas: s.notas.map(([d, hora, texto], i) => ({
      id: `${s.id}-n${i}`,
      dia: sumarDias(hoy, d),
      hora,
      texto,
    })),
  }));
  const visitas: Visita[] = VISITAS.map(([prospecto, propiedad, d, hora, asesor], i) => ({
    id: `v${String(i + 1).padStart(2, "0")}`,
    prospecto,
    propiedad,
    dia: sumarDias(hoy, d),
    hora,
    asesor,
    estado: d < 0 ? "realizada" : d <= 1 ? "confirmada" : "pendiente",
  }));
  return {
    version: 1,
    sembrado: hoy,
    prospectos,
    visitas,
    propiedades: {
      "casa-san-benito-lin-0125": { estado: "vendida" },
      "terreno-country-club-lin-0123": { estado: "apartada" },
    },
  };
}

/**
 * Recorre las fechas de los datos de muestra para que la demo siempre se vea
 * al día: si se sembró hace cinco días, todo se mueve cinco días. Lo que dio
 * de alta quien prueba la demo se queda donde lo puso.
 */
export function recorrer(datos: DatosPanel, hoy: string): DatosPanel {
  const [a, m, d] = datos.sembrado.split("-").map(Number);
  const [a2, m2, d2] = hoy.split("-").map(Number);
  const n = Math.round((Date.UTC(a2, m2 - 1, d2) - Date.UTC(a, m - 1, d)) / 86_400_000);
  if (n <= 0) return datos;
  const mover = (dia: string) => sumarDias(dia, n);
  return {
    ...datos,
    sembrado: hoy,
    prospectos: datos.prospectos.map((p) =>
      p.propio
        ? p
        : {
            ...p,
            creado: mover(p.creado),
            seguimiento: p.seguimiento && mover(p.seguimiento),
            notas: p.notas.map((x) => ({ ...x, dia: mover(x.dia) })),
          },
    ),
    visitas: datos.visitas.map((v) => (v.propio ? v : { ...v, dia: mover(v.dia) })),
  };
}

/** El estado de una propiedad con lo que cambió el panel encima. */
export function estadoDe(datos: DatosPanel | null, slug: string): EstadoPropiedad {
  return datos?.propiedades[slug]?.estado ?? "activa";
}
