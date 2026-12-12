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
  urlSitio: "https://lindero.example",
  codigoFuente: "https://github.com/filibertosanudo/inmobilaria",
} as const;

/** Enlace a WhatsApp con el mensaje ya escrito. */
export function enlaceWhatsApp(mensaje: string): string {
  return `https://wa.me/${negocio.whatsapp}?text=${encodeURIComponent(mensaje)}`;
}
