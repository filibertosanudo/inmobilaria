import Link from "next/link";
import { negocio } from "@/lib/negocio";
import { COLONIAS } from "@/lib/propiedades";

export function PiePagina() {
  return (
    <footer className="mt-24 border-t border-cantera bg-cal-oscura">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-12 pb-24 sm:px-8 sm:pb-12 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <p className="ancho text-lg font-bold tracking-wide">LINDERO</p>
          <p className="mt-3 text-tinta-suave">
            {negocio.direccion}
            <br />
            Tel. {negocio.telefono}
            <br />
            {negocio.horario}
          </p>
        </div>
        <div>
          <h2 className="font-semibold">
            <Link href="/colonias" className="hover:underline underline-offset-4">
              Colonias
            </Link>
          </h2>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-tinta-suave">
            {COLONIAS.map((c) => (
              <li key={c.slug}>
                <Link href={`/colonias/${c.slug}`} className="hover:text-tinta hover:underline">
                  {c.nombre}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold">Sitio de demostración</h2>
          <p className="mt-3 text-tinta-suave">
            Lindero es una inmobiliaria ficticia. Las propiedades, los precios y los teléfonos no son reales.
            Sitio hecho por{" "}
            <a href="https://filibertosanudo.dev" className="text-tinta underline underline-offset-2">
              Filiberto Sañudo
            </a>
            ;{" "}
            <a href={negocio.codigoFuente} className="text-tinta underline underline-offset-2">
              ver el código
            </a>
            .
          </p>
          <p className="mt-3">
            <Link href="/panel" className="font-medium text-palo-oscuro underline underline-offset-2">
              Entrar al panel de asesores
            </Link>
            <span className="text-tinta-suave">: prospectos, agenda y propiedades, sin contraseña.</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
