import type { Metadata, Viewport } from "next";
import { Archivo } from "next/font/google";
import { BotonWhatsApp } from "@/components/BotonWhatsApp";
import { CabeceraFija } from "@/components/CabeceraFija";
import { Encabezado } from "@/components/Encabezado";
import { PiePagina } from "@/components/PiePagina";
import { compartir, negocio } from "@/lib/negocio";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(negocio.urlSitio),
  title: {
    default: `Casas en venta y renta en ${negocio.ciudad} | ${negocio.nombreLegal}`,
    template: `%s | ${negocio.nombre}`,
  },
  description: `Casas, departamentos y terrenos en venta y renta en ${negocio.ciudad}, ${negocio.estado}. Cada propiedad con su plano, sus medidas y hacia dónde mira la fachada.`,
  openGraph: compartir(),
};

export const viewport: Viewport = {
  themeColor: "#f3f5f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${archivo.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <CabeceraFija>
          <Encabezado />
        </CabeceraFija>
        <main className="flex-1">{children}</main>
        <PiePagina />
        <BotonWhatsApp />
      </body>
    </html>
  );
}
