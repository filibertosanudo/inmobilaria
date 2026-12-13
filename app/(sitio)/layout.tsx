import { BotonWhatsApp } from "@/components/BotonWhatsApp";
import { CabeceraFija } from "@/components/CabeceraFija";
import { Encabezado } from "@/components/Encabezado";
import { PiePagina } from "@/components/PiePagina";

/** El sitio público: encabezado, pie y el botón de WhatsApp. El panel tiene el suyo. */
export default function LayoutSitio({ children }: LayoutProps<"/">) {
  return (
    <>
      <CabeceraFija>
        <Encabezado />
      </CabeceraFija>
      <main className="flex-1">{children}</main>
      <PiePagina />
      <BotonWhatsApp />
    </>
  );
}
