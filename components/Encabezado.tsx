import Link from "next/link";
import { EnlaceGuardadas } from "@/components/BotonGuardar";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";

export function Encabezado() {
  return (
    <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-5 py-4 sm:px-8">
      <Link
        href="/"
        className="ancho text-lg font-bold tracking-wide"
        aria-label={`${negocio.nombre}, inicio`}
      >
        LINDERO
      </Link>
      <nav aria-label="Principal" className="flex items-center gap-5 text-[15px] sm:gap-7">
        <Link href="/propiedades" className="hover:underline underline-offset-4">
          Comprar
        </Link>
        <Link href="/propiedades?op=renta" className="hover:underline underline-offset-4">
          Rentar
        </Link>
        <Link href="/credito" className="hidden hover:underline underline-offset-4 md:inline">
          Crédito
        </Link>
        <Link href="/vender" className="hidden hover:underline underline-offset-4 md:inline">
          Vender
        </Link>
        <EnlaceGuardadas />
        <a
          href={enlaceWhatsApp("Hola, vi su página y quiero información.")}
          className="hidden rounded-full bg-bugambilia px-4 py-2 font-medium text-white hover:bg-bugambilia-oscura sm:inline-block"
        >
          Escríbenos
        </a>
      </nav>
    </header>
  );
}
