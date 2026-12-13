import { enlaceWhatsApp } from "@/lib/negocio";

/**
 * En el celular, el WhatsApp queda a la mano; en pantallas grandes está en el
 * encabezado. Al bajar se esconde con el encabezado para no tapar botones.
 */
export function BotonWhatsApp() {
  return (
    <aside aria-label="Contacto rápido" className="sm:hidden">
      <a
        href={enlaceWhatsApp("Hola, vi su página y quiero información.")}
        className="fixed right-4 bottom-4 z-20 rounded-full transition-transform duration-300 ease-out motion-reduce:transition-none [html[data-encabezado=oculto]_&]:translate-y-[calc(100%+2rem)] bg-bugambilia px-5 py-3 font-medium text-white shadow-[0_6px_20px_-6px_rgb(31_42_36/0.45)] hover:bg-bugambilia-oscura"
      >
        Escríbenos por WhatsApp
      </a>
    </aside>
  );
}
