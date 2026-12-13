"use client";

import Link from "next/link";
import { diasEntre, fechaLarga, fechaRelativa, horaEnHermosillo, sumarDias } from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import {
  ETAPAS,
  ETAPAS_ABIERTAS,
  ORIGENES,
  asesorPorId,
  estadoDe,
  type Origen,
  type Prospecto,
} from "@/lib/panel/datos";
import { PROPIEDADES, propiedadPorSlug } from "@/lib/propiedades";
import { titulo } from "@/lib/formato";
import {
  Cargando,
  EtiquetaEtapa,
  EtiquetaVisita,
  primerNombre,
  queBusca,
  useHoy,
  whatsappDe,
} from "@/components/panel/comun";

function saludo(): string {
  const h = Number(horaEnHermosillo().slice(0, 2));
  return h < 12 ? "Buenos días" : h < 19 ? "Buenas tardes" : "Buenas noches";
}

function Indicador({
  etiqueta,
  valor,
  detalle,
  href,
}: {
  etiqueta: string;
  valor: number;
  detalle: string;
  href: string;
}) {
  return (
    <Link href={href} className="block rounded-2xl border border-cantera p-4 hover:border-tinta sm:p-5">
      <span className="block text-[14px] text-tinta-suave">{etiqueta}</span>
      <span className="cifras semiancho mt-1 block text-4xl font-semibold sm:text-5xl">{valor}</span>
      <span className="mt-1 block text-[13px] text-tinta-suave">{detalle}</span>
    </Link>
  );
}

/** Una fila con nombre, barra y cifra. La barra es de un solo color: mide, no distingue. */
function Barra({ nombre, valor, maximo }: { nombre: string; valor: number; maximo: number }) {
  return (
    <li className="grid grid-cols-[minmax(0,9rem)_minmax(0,1fr)_2.5rem] items-center gap-3 py-1.5">
      <span className="text-[14px]">{nombre}</span>
      <span className="h-2 rounded-full bg-cal-oscura">
        <span
          className="block h-2 rounded-full bg-palo"
          style={{ width: `${maximo ? (valor / maximo) * 100 : 0}%` }}
        />
      </span>
      <span className="cifras text-right text-[14px] font-medium">{valor}</span>
    </li>
  );
}

function Pendiente({ p, hoy, motivo }: { p: Prospecto; hoy: string; motivo: string }) {
  return (
    <li className="flex items-center gap-3 border-t border-cantera py-3 first:border-t-0">
      <div className="min-w-0 flex-1">
        <Link href={`/panel/prospectos#${p.id}`} className="font-medium hover:underline underline-offset-4">
          {p.nombre}
        </Link>
        <p className="truncate text-[14px] text-tinta-suave">
          {motivo} · {queBusca(p)}
        </p>
      </div>
      <span className="hidden sm:block">
        <EtiquetaEtapa etapa={p.etapa} />
      </span>
      <a
        href={whatsappDe(p)}
        className="shrink-0 rounded-full border border-cantera px-3 py-1.5 text-[14px] font-medium hover:border-tinta"
        aria-label={`Escribir a ${p.nombre} por WhatsApp`}
      >
        WhatsApp
      </a>
      {/* El día solo se usa para ordenar; se muestra en el motivo. */}
      <span className="sr-only">{fechaRelativa(p.seguimiento ?? hoy, hoy)}</span>
    </li>
  );
}

export function Resumen() {
  const datos = usePanel();
  const hoy = useHoy();
  if (!datos || !hoy) return <Cargando filas={4} />;

  const { prospectos, visitas } = datos;
  const abiertos = prospectos.filter((p) => ETAPAS_ABIERTAS.includes(p.etapa));
  const nuevosSemana = prospectos.filter((p) => diasEntre(p.creado, hoy) < 7).length;
  const nuevosAntes = prospectos.filter((p) => {
    const n = diasEntre(p.creado, hoy);
    return n >= 7 && n < 14;
  }).length;
  const proximas = visitas
    .filter((v) => v.estado !== "cancelada" && v.dia >= hoy && v.dia <= sumarDias(hoy, 6))
    .sort((a, b) => (a.dia + a.hora).localeCompare(b.dia + b.hora));
  const ofertas = prospectos.filter((p) => p.etapa === "oferta").length;
  const publicadas = PROPIEDADES.filter((p) => estadoDe(datos, p.slug) === "activa").length;

  // Para hoy: los seguimientos que vencen hoy o ya se pasaron, los nuevos primero.
  const pendientes = abiertos
    .filter((p) => p.seguimiento && p.seguimiento <= hoy)
    .sort(
      (a, b) =>
        Number(b.etapa === "nuevo") - Number(a.etapa === "nuevo") ||
        a.seguimiento!.localeCompare(b.seguimiento!),
    );
  const visitasHoy = proximas.filter((v) => v.dia === hoy);

  const porEtapa = ETAPAS.map((e) => ({ ...e, n: prospectos.filter((p) => p.etapa === e.valor).length }));
  const ultimos30 = prospectos.filter((p) => diasEntre(p.creado, hoy) < 30);
  const porOrigen = (Object.keys(ORIGENES) as Origen[])
    .map((o) => ({ origen: o, n: ultimos30.filter((p) => p.origen === o).length }))
    .sort((a, b) => b.n - a.n);
  const delSitio = ultimos30.filter(
    (p) =>
      p.origen === "visita" || p.origen === "valuador" || p.origen === "credito" || p.origen === "alerta",
  ).length;

  const diferencia = nuevosSemana - nuevosAntes;
  const comparacion =
    diferencia === 0
      ? "igual que la semana pasada"
      : `${diferencia > 0 ? "+" : "−"}${Math.abs(diferencia)} contra la semana pasada`;

  return (
    <div className="mx-auto max-w-6xl">
      <p className="text-tinta-suave first-letter:uppercase">{fechaLarga(hoy)}</p>
      <h1 className="semiancho mt-1 text-3xl font-semibold sm:text-4xl">{saludo()}, Mariana</h1>
      <p className="mt-2 text-tinta-suave">
        {pendientes.length === 0 && visitasHoy.length === 0
          ? "No tienes pendientes para hoy."
          : `Hoy tienes ${pendientes.length} ${pendientes.length === 1 ? "seguimiento" : "seguimientos"} y ${visitasHoy.length} ${visitasHoy.length === 1 ? "visita" : "visitas"}.`}
      </p>

      <h2 className="sr-only">Indicadores</h2>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Indicador
          etiqueta="Prospectos nuevos"
          valor={nuevosSemana}
          detalle={`Últimos 7 días, ${comparacion}`}
          href="/panel/prospectos"
        />
        <Indicador
          etiqueta="Visitas"
          valor={proximas.length}
          detalle="En los próximos 7 días"
          href="/panel/agenda"
        />
        <Indicador
          etiqueta="En oferta"
          valor={ofertas}
          detalle="Negociando precio"
          href="/panel/prospectos"
        />
        <Indicador
          etiqueta="Publicadas"
          valor={publicadas}
          detalle={`De ${PROPIEDADES.length} en el inventario`}
          href="/panel/propiedades"
        />
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <section aria-labelledby="hoy">
          <h2 id="hoy" className="text-xl font-semibold">
            Para hoy
          </h2>
          {visitasHoy.length > 0 && (
            <ul className="mt-3 space-y-2">
              {visitasHoy.map((v) => {
                const p = prospectos.find((x) => x.id === v.prospecto);
                const prop = propiedadPorSlug(v.propiedad);
                return (
                  <li key={v.id} className="flex items-center gap-3 rounded-xl bg-cal-oscura px-4 py-3">
                    <span className="cifras w-12 font-semibold">{v.hora}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">Visita con {p?.nombre ?? "prospecto"}</span>
                      <span className="block truncate text-[14px] text-tinta-suave">
                        {prop ? `${titulo(prop)} · ${prop.folio}` : "Propiedad"} ·{" "}
                        {primerNombre(asesorPorId(v.asesor).nombre)}
                      </span>
                    </span>
                    <EtiquetaVisita estado={v.estado} />
                  </li>
                );
              })}
            </ul>
          )}
          {pendientes.length > 0 ? (
            <ul className="mt-3">
              {pendientes.map((p) => (
                <Pendiente
                  key={p.id}
                  p={p}
                  hoy={hoy}
                  motivo={
                    p.etapa === "nuevo"
                      ? `Llegó ${fechaRelativa(p.creado, hoy)}, sin contestar`
                      : p.seguimiento! < hoy
                        ? `Seguimiento vencido desde ${fechaRelativa(p.seguimiento!, hoy)}`
                        : ETAPAS.find((e) => e.valor === p.etapa)!.siguiente
                  }
                />
              ))}
            </ul>
          ) : (
            visitasHoy.length === 0 && <p className="mt-3 text-tinta-suave">Todo al día.</p>
          )}

          <h2 className="mt-10 text-xl font-semibold">Próximas visitas</h2>
          {proximas.filter((v) => v.dia > hoy).length === 0 ? (
            <p className="mt-3 text-tinta-suave">No hay visitas en los próximos días.</p>
          ) : (
            <ul className="mt-3">
              {proximas
                .filter((v) => v.dia > hoy)
                .slice(0, 5)
                .map((v) => {
                  const p = prospectos.find((x) => x.id === v.prospecto);
                  const prop = propiedadPorSlug(v.propiedad);
                  return (
                    <li
                      key={v.id}
                      className="flex items-baseline gap-3 border-t border-cantera py-2.5 first:border-t-0"
                    >
                      <span className="w-28 shrink-0 text-[14px] text-tinta-suave first-letter:uppercase">
                        {fechaRelativa(v.dia, hoy)}, <span className="cifras">{v.hora}</span>
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {p?.nombre} · <span className="text-tinta-suave">{prop ? titulo(prop) : ""}</span>
                      </span>
                    </li>
                  );
                })}
            </ul>
          )}
        </section>

        <div className="space-y-10">
          <section aria-labelledby="embudo">
            <h2 id="embudo" className="text-xl font-semibold">
              Prospectos por etapa
            </h2>
            <ul className="mt-3">
              {porEtapa.map((e) => (
                <Barra
                  key={e.valor}
                  nombre={e.nombre}
                  valor={e.n}
                  maximo={Math.max(...porEtapa.map((x) => x.n))}
                />
              ))}
            </ul>
          </section>

          <section aria-labelledby="origen">
            <h2 id="origen" className="text-xl font-semibold">
              De dónde llegan
            </h2>
            <p className="mt-1 text-[14px] text-tinta-suave">
              Últimos 30 días. El sitio trajo {delSitio} de {ultimos30.length}: los que agendaron visita,
              usaron el valuador o la calculadora de crédito, o pidieron aviso de una búsqueda.
            </p>
            <ul className="mt-3">
              {porOrigen.map((o) => (
                <Barra
                  key={o.origen}
                  nombre={ORIGENES[o.origen]}
                  valor={o.n}
                  maximo={Math.max(...porOrigen.map((x) => x.n))}
                />
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
