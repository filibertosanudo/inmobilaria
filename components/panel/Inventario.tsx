"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { diasEntre } from "@/lib/fechas";
import { precio as formatoPrecio, titulo } from "@/lib/formato";
import { cambiarPropiedad, usePanel } from "@/lib/panel/almacen";
import { coincidencias, mensajeCoincidencia } from "@/lib/panel/coincidencias";
import {
  asesorPorId,
  ESTADOS_PROPIEDAD,
  estadoDe,
  type DatosPanel,
  type EstadoPropiedad,
} from "@/lib/panel/datos";
import { PROPIEDADES, nombreColonia, type Propiedad } from "@/lib/propiedades";
import { Cargando, EtiquetaEtapa, Titulo, useHoy, whatsappDe } from "@/components/panel/comun";
import { Hoja } from "@/components/panel/Hoja";

const pesos = new Intl.NumberFormat("es-MX");
const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

function estadosPara(p: Propiedad): EstadoPropiedad[] {
  return ["activa", "apartada", p.operacion === "venta" ? "vendida" : "rentada", "pausada"];
}

/** El precio se edita en su lugar: se escribe, y al salir del campo se guarda. */
function Precio({ p, datos }: { p: Propiedad; datos: DatosPanel }) {
  const id = useId();
  const actual = datos.propiedades[p.slug]?.precio ?? p.precio;
  const [texto, setTexto] = useState<string | null>(null);
  const guardar = () => {
    if (texto === null) return;
    const n = Number(texto.replace(/\D/g, ""));
    if (n > 0 && n !== actual) cambiarPropiedad(p.slug, { precio: n });
    setTexto(null);
  };
  const cambio = actual !== p.precio;
  return (
    <div>
      <label htmlFor={id} className="sr-only">
        Precio de {titulo(p)} {p.folio}
      </label>
      <div className="flex items-center gap-1">
        <span className="text-tinta-suave">$</span>
        <input
          id={id}
          inputMode="numeric"
          value={texto ?? pesos.format(actual)}
          onFocus={() => setTexto(String(actual))}
          onChange={(e) => setTexto(e.target.value)}
          onBlur={guardar}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          className="cifras w-32 rounded-md border border-transparent bg-transparent px-1.5 py-1 font-medium hover:border-cantera focus:border-tinta"
        />
        {p.operacion === "renta" && <span className="text-[13px] text-tinta-suave">al mes</span>}
      </div>
      {cambio && (
        <p className="cifras pl-3 text-[12px] text-tinta-suave">
          Antes {formatoPrecio(p.precio, p.operacion).replace(" al mes", "")}
          {actual < p.precio && ` · bajó ${Math.round((1 - actual / p.precio) * 100)} %`}
        </p>
      )}
    </div>
  );
}

function Estado({ p, datos }: { p: Propiedad; datos: DatosPanel }) {
  const estado = estadoDe(datos, p.slug);
  return (
    <label>
      <span className="sr-only">
        Estado de {titulo(p)} {p.folio}
      </span>
      <select
        value={estado}
        onChange={(e) => cambiarPropiedad(p.slug, { estado: e.target.value as EstadoPropiedad })}
        className={`rounded-full border px-3 py-1.5 text-[14px] ${
          estado === "activa" ? "border-palo-oscuro text-palo-oscuro" : "border-cantera"
        }`}
      >
        {estadosPara(p).map((e) => (
          <option key={e} value={e}>
            {ESTADOS_PROPIEDAD[e]}
          </option>
        ))}
      </select>
    </label>
  );
}

function Foto({ p }: { p: Propiedad }) {
  return p.fotos[0] ? (
    <Image
      src={p.fotos[0]}
      alt=""
      width={96}
      height={64}
      className="h-14 w-20 shrink-0 rounded-lg object-cover"
    />
  ) : (
    <span className="grid h-14 w-20 shrink-0 place-items-center rounded-lg bg-cal-oscura text-[12px] text-tinta-suave">
      Terreno
    </span>
  );
}

/** Quién de los prospectos busca algo así, con el WhatsApp para mandársela. */
function BuscanAlgoAsi({ p, datos }: { p: Propiedad; datos: DatosPanel }) {
  const precio = datos.propiedades[p.slug]?.precio ?? p.precio;
  const lista = coincidencias(datos, p, precio);
  if (!lista.length) {
    return <p className="text-tinta-suave">Ningún prospecto abierto busca algo así por ahora.</p>;
  }
  const origen = typeof window === "undefined" ? "" : window.location.origin;
  return (
    <>
      <p className="text-tinta-suave">
        {precio < p.precio
          ? "Bajó de precio: buen momento para avisarles."
          : "Mándasela antes de que la vean en un portal."}
      </p>
      <ul className="mt-4">
        {lista.map(({ prospecto: x, porque }) => (
          <li key={x.id} className="border-t border-cantera py-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Link href={`/panel/prospectos#${x.id}`} className="font-medium underline underline-offset-4">
                {x.nombre}
              </Link>
              <EtiquetaEtapa etapa={x.etapa} />
            </div>
            <p className="mt-1 text-[15px] text-tinta-suave">{porque}</p>
            <a
              href={whatsappDe(x, mensajeCoincidencia(x, p, precio, origen, asesorPorId(x.asesor).nombre))}
              target="_blank"
              rel="noopener"
              className="mt-2 inline-block rounded-full bg-bugambilia px-4 py-2 text-[15px] font-medium text-white hover:bg-bugambilia-oscura"
            >
              Mandársela por WhatsApp
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}

export function Inventario() {
  const datos = usePanel();
  const hoy = useHoy();
  const [filtro, setFiltro] = useState<"todas" | EstadoPropiedad | "cerradas">("todas");
  const [mandar, setMandar] = useState<Propiedad | null>(null);

  if (!datos || !hoy) {
    return (
      <div className="mx-auto max-w-7xl">
        <Titulo>Propiedades</Titulo>
        <div className="mt-6">
          <Cargando filas={5} />
        </div>
      </div>
    );
  }

  const conteo = (e: EstadoPropiedad) => PROPIEDADES.filter((p) => estadoDe(datos, p.slug) === e).length;
  const filtros: { valor: typeof filtro; nombre: string; n: number }[] = [
    { valor: "todas", nombre: "Todas", n: PROPIEDADES.length },
    { valor: "activa", nombre: "Publicadas", n: conteo("activa") },
    { valor: "apartada", nombre: "Apartadas", n: conteo("apartada") },
    { valor: "cerradas", nombre: "Vendidas y rentadas", n: conteo("vendida") + conteo("rentada") },
    { valor: "pausada", nombre: "Pausadas", n: conteo("pausada") },
  ];
  const lista = PROPIEDADES.filter((p) => {
    const e = estadoDe(datos, p.slug);
    return filtro === "todas" || (filtro === "cerradas" ? e === "vendida" || e === "rentada" : e === filtro);
  });
  const interesados = (slug: string) =>
    datos.prospectos.filter((x) => x.propiedad === slug && x.etapa !== "perdido").length;
  const visitas = (slug: string) =>
    datos.visitas.filter((v) => v.propiedad === slug && v.estado !== "cancelada").length;
  const buscan = (p: Propiedad) =>
    estadoDe(datos, p.slug) === "activa"
      ? coincidencias(datos, p, datos.propiedades[p.slug]?.precio ?? p.precio).length
      : 0;
  const botonBuscan = (p: Propiedad, n: number) => (
    <button
      type="button"
      onClick={() => setMandar(p)}
      className="cifras rounded-full border border-palo-oscuro px-3 py-1 text-[14px] font-medium text-palo-oscuro hover:bg-palo-oscuro hover:text-cal"
    >
      {cuantos(n, "busca algo así", "buscan algo así")}
      <span className="sr-only">
        {" "}
        ({titulo(p)} {p.folio})
      </span>
    </button>
  );

  return (
    <div className="mx-auto max-w-7xl">
      <Titulo>Propiedades</Titulo>
      <p className="mt-2 max-w-2xl text-tinta-suave">
        Cambia el estado o el precio y míralo en el sitio: las apartadas y vendidas llevan su aviso en la
        ficha y en el buscador.
      </p>

      <div role="group" aria-label="Mostrar" className="mt-6 flex flex-wrap gap-1.5">
        {filtros.map((f) => (
          <button
            key={f.valor}
            type="button"
            aria-pressed={filtro === f.valor}
            onClick={() => setFiltro(f.valor)}
            className={`rounded-full border px-4 py-1.5 text-[14px] ${
              filtro === f.valor ? "border-tinta bg-tinta text-cal" : "border-cantera hover:border-tinta"
            }`}
          >
            {f.nombre} <span className="cifras">{f.n}</span>
          </button>
        ))}
      </div>

      {/* Computadora: tabla */}
      <table className="mt-6 hidden w-full text-left text-[15px] lg:table">
        <thead className="text-[13px] text-tinta-suave">
          <tr className="border-b border-cantera">
            <th scope="col" className="py-2 font-normal">
              Propiedad
            </th>
            <th scope="col" className="py-2 font-normal">
              Precio
            </th>
            <th scope="col" className="py-2 font-normal">
              Estado
            </th>
            <th scope="col" className="py-2 font-normal">
              Para avisar
            </th>
            <th scope="col" className="py-2 text-right font-normal">
              Interesados
            </th>
            <th scope="col" className="py-2 text-right font-normal">
              Visitas
            </th>
            <th scope="col" className="py-2 text-right font-normal">
              Publicada
            </th>
          </tr>
        </thead>
        <tbody>
          {lista.map((p) => (
            <tr key={p.slug} className="border-b border-cantera">
              <td className="py-3 pr-4">
                <div className="flex items-center gap-3">
                  <Foto p={p} />
                  <div className="min-w-0">
                    <Link
                      href={`/propiedades/${p.slug}`}
                      className="font-medium hover:underline underline-offset-4"
                    >
                      {titulo(p)}
                    </Link>
                    <p className="cifras text-[13px] text-tinta-suave">
                      {p.folio} · en {p.operacion}
                    </p>
                  </div>
                </div>
              </td>
              <td className="py-3 pr-4">
                <Precio p={p} datos={datos} />
              </td>
              <td className="py-3 pr-4">
                <Estado p={p} datos={datos} />
              </td>
              <td className="py-3 pr-4">{buscan(p) > 0 && botonBuscan(p, buscan(p))}</td>
              <td className="cifras py-3 text-right">{interesados(p.slug)}</td>
              <td className="cifras py-3 text-right">{visitas(p.slug)}</td>
              <td className="cifras py-3 text-right text-tinta-suave">
                hace {Math.max(0, diasEntre(p.publicada, hoy))} d
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Celular: tarjetas */}
      <ul className="mt-6 space-y-3 lg:hidden">
        {lista.map((p) => (
          <li key={p.slug} className="rounded-2xl border border-cantera p-3">
            <div className="flex items-center gap-3">
              <Foto p={p} />
              <div className="min-w-0">
                <Link
                  href={`/propiedades/${p.slug}`}
                  className="font-medium hover:underline underline-offset-4"
                >
                  {titulo(p)}
                </Link>
                <p className="cifras text-[13px] text-tinta-suave">
                  {p.folio} · {nombreColonia(p.colonia)} · en {p.operacion}
                </p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <Precio p={p} datos={datos} />
              <Estado p={p} datos={datos} />
            </div>
            <p className="cifras mt-2 text-[13px] text-tinta-suave">
              {cuantos(interesados(p.slug), "interesado", "interesados")} ·{" "}
              {cuantos(visitas(p.slug), "visita", "visitas")} · publicada hace{" "}
              {cuantos(Math.max(0, diasEntre(p.publicada, hoy)), "día", "días")}
            </p>
            {buscan(p) > 0 && <div className="mt-2">{botonBuscan(p, buscan(p))}</div>}
          </li>
        ))}
      </ul>

      <Hoja
        abierta={Boolean(mandar)}
        alCerrar={() => setMandar(null)}
        titulo={mandar ? `Quién busca algo como ${titulo(mandar).toLowerCase()}` : "Quién busca algo así"}
      >
        {mandar && (
          <div>
            <h2 className="text-2xl font-semibold">Quién busca algo así</h2>
            <p className="mt-1 font-medium">
              {titulo(mandar)},{" "}
              {formatoPrecio(datos.propiedades[mandar.slug]?.precio ?? mandar.precio, mandar.operacion)}
            </p>
            <div className="mt-4">
              <BuscanAlgoAsi p={mandar} datos={datos} />
            </div>
          </div>
        )}
      </Hoja>
    </div>
  );
}
