/**
 * Los datos de la inmobiliaria. Lindero es ficticia: es el cliente de muestra
 * con el que se enseña el sitio. Un cliente real cambia este archivo.
 */
export const negocio = {
  nombre: "Lindero",
  nombreLegal: "Lindero Bienes Raíces",
  ciudad: "Hermosillo",
  estado: "Sonora",
  direccion: "Blvd. Kino 1000, local 4, Hermosillo, Son.",
  telefono: "662 000 0000",
  /** Número de WhatsApp en formato internacional, sin signos. */
  whatsapp: "526620000000",
  correo: "hola@lindero.example",
  horario: "Lunes a viernes de 9:00 a 19:00, sábados de 9:00 a 14:00",
  // En Vercel toma sola el dominio de producción; así los enlaces del sitemap
  // y las imágenes al compartir apuntan al sitio publicado.
  urlSitio: process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://lindero.example",
  codigoFuente: "https://github.com/filibertosanudo/inmobilaria",
} as const;

/** Enlace a WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}

/**
 * Datos de Open Graph para una página. Una página que define `openGraph`
 * reemplaza el del layout completo, por eso se repiten el sitio y el idioma.
 * La imagen sale del archivo opengraph-image más cercano.
 */
export function compartir(titulo?: string, descripcion?: string) {
  return {
    siteName: negocio.nombreLegal,
    locale: "es_MX",
    type: "website" as const,
    ...(titulo && { title: titulo }),
    ...(descripcion && { description: descripcion }),
  };
}
