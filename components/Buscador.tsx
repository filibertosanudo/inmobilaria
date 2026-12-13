"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AvisoBusqueda } from "@/components/AvisoBusqueda";
import { FraseBusqueda } from "@/components/FraseBusqueda";
import { MapaPropiedades } from "@/components/MapaPropiedades";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
import {
  FILTROS_INICIALES,
  ORDENES,
  contar,
  describir,
  filtrar,
  leerFiltros,
  urlBusqueda,
  type Filtros,
} from "@/lib/busqueda";
import { EXTRAS, type Extra } from "@/lib/propiedades";

/** Lee los filtros de la URL y los escribe de vuelta al cambiar algo. */
export function BuscadorConUrl() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const filtros = leerFiltros(new URLSearchParams(params.toString()));
  return (
    <Buscador
      filtros={filtros}
      onChange={(f) => {
        const url = urlBusqueda(f);
        router.replace(url.replace("/propiedades", pathname), {
          scroll: false,
        });
      }}
    />
  );
}

/** Lo que se ve mientras se leen los filtros de la URL: la búsqueda de entrada. */
export function BuscadorEnEspera() {
  return <Buscador filtros={FILTROS_INICIALES} onChange={() => {}} />;
}

const MINIMOS = [0, 1, 2, 3, 4];

function Minimo({
  etiqueta,
  valor,
  onChange,
}: {
  etiqueta: string;
  valor: number;
  onChange: (n: number) => void;
}) {
  return (
    <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <legend className="sr-only">{etiqueta}</legend>
      <span aria-hidden="true" className="text-tinta-suave">
        {etiqueta}
      </span>
      <div className="flex overflow-hidden rounded-full border border-cantera">
        {MINIMOS.map((n) => (
          <label key={n} className="cifras cursor-pointer">
            <input
              type="radio"
              className="peer sr-only"
              checked={valor === n}
              onChange={() => onChange(n)}
              name={etiqueta}
            />
            <span
              className={`block px-2.5 py-1.5 min-[360px]:px-3 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${valor === n ? "bg-tinta text-cal" : ""}`}
            >
              {n === 0 ? "Todas" : `${n}+`}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Buscador({ filtros, onChange }: { filtros: Filtros; onChange: (f: Filtros) => void }) {
  const resultados = filtrar(filtros);
  const cambiar = (parcial: Partial<Filtros>) => onChange({ ...filtros, ...parcial });
  const conCuartos = filtros.tipo !== "terreno";
  const alternarExtra = (e: Extra) =>
    cambiar({
      extras: filtros.extras.includes(e) ? filtros.extras.filter((x) => x !== e) : [...filtros.extras, e],
    });
  // A un terreno solo le aplica estar en privada; lo demás se construye.
  const extrasDisponibles = conCuartos ? (Object.keys(EXTRAS) as Extra[]) : (["seguridad"] as Extra[]);
  const hayFiltrosExtra = filtros.recamaras > 0 || filtros.banos > 0 || filtros.extras.length > 0;

  return (
    <div>
      <FraseBusqueda
        como="h1"
        filtros={filtros}
        onChange={onChange}
        className="semiancho max-w-5xl text-[clamp(1.6rem,3.6vw,2.6rem)] leading-[1.22] text-balance"
      />

      <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4 border-y border-cantera py-5 text-[15px]">
        {conCuartos && (
          <>
            <Minimo
              etiqueta="Recámaras"
              valor={filtros.recamaras}
              onChange={(n) => cambiar({ recamaras: n })}
            />
            <Minimo etiqueta="Baños" valor={filtros.banos} onChange={(n) => cambiar({ banos: n })} />
          </>
        )}
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Que tenga</legend>
          {extrasDisponibles.map((e) => (
            <label key={e} className="cursor-pointer">
              <input
                type="checkbox"
                className="peer sr-only"
                checked={filtros.extras.includes(e)}
                onChange={() => alternarExtra(e)}
              />
              <span
                className={`block rounded-full border px-3 py-1.5 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${filtros.extras.includes(e) ? "border-palo-oscuro bg-palo-oscuro text-cal" : "border-cantera"}`}
              >
                {EXTRAS[e]}
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="mt-6 flex flex-wrap items-baseline justify-between gap-4">
        {/* Es el título de la lista de resultados: las tarjetas llevan h3. */}
        <h2 className="cifras font-normal text-tinta-suave" aria-live="polite">
          {resultados.length === 0
            ? "Ninguna propiedad cumple con todo eso."
            : `${contar(resultados.length, filtros.tipo)} en ${filtros.operacion}`}
        </h2>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[15px]">
          <fieldset className="flex items-center">
            <legend className="sr-only">Ver como</legend>
            <div className="flex overflow-hidden rounded-full border border-cantera">
              {(["lista", "mapa"] as const).map((v) => (
                <label key={v} className="cursor-pointer">
                  <input
                    type="radio"
                    name="vista"
                    className="peer sr-only"
                    checked={filtros.vista === v}
                    onChange={() => cambiar({ vista: v })}
                  />
                  <span
                    className={`block px-4 py-1.5 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${filtros.vista === v ? "bg-tinta text-cal" : ""}`}
                  >
                    {v === "lista" ? "Lista" : "Mapa"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2">
            <span className="text-tinta-suave">Ordenar por</span>
            <select
              value={filtros.orden}
              onChange={(e) => cambiar({ orden: e.target.value as Filtros["orden"] })}
              className="rounded-md border border-cantera bg-transparent px-2 py-1"
            >
              {ORDENES.map((o) => (
                <option key={o.valor} value={o.valor}>
                  {o.etiqueta}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {resultados.length > 0 && filtros.vista === "mapa" ? (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="lg:sticky lg:top-[calc(var(--encabezado,0px)+1.5rem)] lg:self-start lg:transition-[top] lg:duration-300 motion-reduce:transition-none">
            <MapaPropiedades propiedades={resultados} className="h-[65vh] lg:h-[calc(100vh-3rem)]" />
            <p className="mt-2 text-[14px] text-tinta-suave">
              Ubicaciones aproximadas; la dirección exacta se da al agendar la visita.
            </p>
          </div>
          {/* En el celular, la tarjeta del marcador hace las veces de la lista. */}
          <ul className="hidden gap-y-12 lg:grid">
            {resultados.map((p) => (
              <li key={p.slug}>
                <TarjetaPropiedad p={p} sizes="360px" />
              </li>
            ))}
          </ul>
        </div>
      ) : resultados.length > 0 ? (
        <ul className="mt-6 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {resultados.map((p) => (
            <li key={p.slug}>
              <TarjetaPropiedad p={p} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 max-w-xl">
          <p>
            Prueba quitando{" "}
            {hayFiltrosExtra ? "algunos de los filtros de arriba" : "la colonia o el precio de la frase"}.
          </p>
          <button
            type="button"
            onClick={() =>
              onChange({
                ...FILTROS_INICIALES,
                tipo: filtros.tipo,
                operacion: filtros.operacion,
                vista: filtros.vista,
              })
            }
            className="mt-5 rounded-full bg-tinta px-6 py-3 font-medium text-cal hover:bg-palo-oscuro"
          >
            Quitar filtros
          </button>
        </div>
      )}

      {/* La clave fuerza un aviso nuevo cuando cambia la búsqueda. */}
      <AvisoBusqueda key={describir(filtros)} filtros={filtros} sinResultados={resultados.length === 0} />
    </div>
  );
}
