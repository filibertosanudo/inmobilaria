"use client";

import Link from "next/link";
import { useState } from "react";
import { aFecha, diaDeLaSemana, fechaLarga, semanaCorta, sumarDias } from "@/lib/fechas";
import { titulo } from "@/lib/formato";
import { cambiarEstadoVisita, usePanel } from "@/lib/panel/almacen";
import { asesorPorId, type DatosPanel, type Visita } from "@/lib/panel/datos";
import { propiedadPorSlug } from "@/lib/propiedades";
import { Cargando, EtiquetaVisita, Iniciales, Titulo, useHoy, whatsappDe } from "@/components/panel/comun";
import { Hoja } from "@/components/panel/Hoja";

const MES = new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", month: "long" });

/** "sáb 12 al vie 18 de diciembre" o "lun 29 de diciembre al sáb 3 de enero". */
function rango(desde: string, hasta: string): string {
  const a = aFecha(desde);
  const b = aFecha(hasta);
  const inicio = `${semanaCorta(desde)} ${a.getUTCDate()}`;
  const fin = `${semanaCorta(hasta)} ${b.getUTCDate()} de ${MES.format(b)}`;
  return a.getUTCMonth() === b.getUTCMonth()
    ? `${inicio} al ${fin}`
    : `${inicio} de ${MES.format(a)} al ${fin}`;
}

const DIAS_POR_PAGINA = 6;

/**
 * Los días hábiles (sin domingos) de una página de la agenda. La página 0
 * empieza hoy: a un asesor le importa lo que viene, no el lunes que ya pasó.
 */
function diasDePagina(hoy: string, pagina: number): string[] {
  let dia = hoy;
  const paso = pagina < 0 ? -1 : 1;
  // Recorre tantas jornadas hábiles como páginas se movió.
  for (let saltos = Math.abs(pagina) * DIAS_POR_PAGINA; saltos > 0; ) {
    dia = sumarDias(dia, paso);
    if (diaDeLaSemana(dia) !== 0) saltos--;
  }
  const dias: string[] = [];
  for (let d = dia; dias.length < DIAS_POR_PAGINA; d = sumarDias(d, 1)) {
    if (diaDeLaSemana(d) !== 0) dias.push(d);
  }
  return dias;
}

const minutos = (h: string) => {
  const [hh, mm] = h.split(":").map(Number);
  return hh * 60 + mm;
};

function TarjetaVisita({ v, datos, abrir }: { v: Visita; datos: DatosPanel; abrir: () => void }) {
  const p = datos.prospectos.find((x) => x.id === v.prospecto);
  const prop = propiedadPorSlug(v.propiedad);
  const asesor = asesorPorId(v.asesor);
  return (
    <li>
      <button
        type="button"
        onClick={abrir}
        className={`block w-full rounded-xl border bg-cal p-3 text-left hover:border-tinta ${
          v.estado === "cancelada" ? "border-dashed border-cantera opacity-70" : "border-cantera"
        }`}
      >
        <span className="flex items-center justify-between gap-2">
          <span className="cifras font-semibold">{v.hora}</span>
          <Iniciales texto={asesor.iniciales} chico />
        </span>
        <span className="mt-1 block font-medium leading-snug">{p?.nombre ?? "Prospecto"}</span>
        <span className="block text-[13px] leading-snug text-tinta-suave">
          {prop ? `${titulo(prop)}` : "Propiedad"}
        </span>
        <span className="mt-2 block">
          <EtiquetaVisita estado={v.estado} />
        </span>
        <span className="sr-only">, con {asesor.nombre}</span>
      </button>
    </li>
  );
}

function DetalleVisita({ v, datos, hoy }: { v: Visita; datos: DatosPanel; hoy: string }) {
  const p = datos.prospectos.find((x) => x.id === v.prospecto);
  const prop = propiedadPorSlug(v.propiedad);
  const direccion = prop ? `${titulo(prop)} (${prop.folio})` : "la propiedad";
  const recordatorio = p
    ? `Hola ${p.nombre.split(" ")[0]}, te escribe ${asesorPorId(v.asesor).nombre.split(" ")[0]} de Lindero. Te confirmo la visita a ${direccion} el ${fechaLarga(v.dia)} a las ${v.hora}. ¿Sigue en pie?`
    : "";
  return (
    <div>
      <EtiquetaVisita estado={v.estado} />
      <h2 className="semiancho mt-2 text-3xl font-semibold first-letter:uppercase">
        {fechaLarga(v.dia)}, <span className="cifras">{v.hora}</span>
      </h2>
      <p className="mt-1 text-tinta-suave">Con {asesorPorId(v.asesor).nombre}</p>

      <dl className="mt-6 space-y-4">
        <div>
          <dt className="text-[14px] text-tinta-suave">Prospecto</dt>
          <dd>
            {p ? (
              <Link href={`/panel/prospectos#${p.id}`} className="font-medium underline underline-offset-4">
                {p.nombre}
              </Link>
            ) : (
              "Sin datos"
            )}
            {p && <span className="cifras block text-tinta-suave">{p.telefono}</span>}
          </dd>
        </div>
        <div>
          <dt className="text-[14px] text-tinta-suave">Propiedad</dt>
          <dd>
            {prop ? (
              <Link href={`/propiedades/${prop.slug}`} className="font-medium underline underline-offset-4">
                {titulo(prop)} · {prop.folio}
              </Link>
            ) : (
              "Sin propiedad"
            )}
          </dd>
        </div>
      </dl>

      <div className="mt-8 flex flex-wrap gap-2">
        {p && v.estado !== "cancelada" && v.estado !== "realizada" && (
          <a
            href={whatsappDe(p, recordatorio)}
            className="rounded-full bg-bugambilia px-5 py-2.5 font-medium text-white hover:bg-bugambilia-oscura"
          >
            Mandar recordatorio
          </a>
        )}
        {v.estado === "pendiente" && (
          <button
            type="button"
            onClick={() => cambiarEstadoVisita(v.id, "confirmada")}
            className="rounded-full bg-tinta px-5 py-2.5 font-medium text-cal hover:bg-palo-oscuro"
          >
            Confirmar
          </button>
        )}
        {(v.estado === "pendiente" || v.estado === "confirmada") && v.dia <= hoy && (
          <button
            type="button"
            onClick={() => cambiarEstadoVisita(v.id, "realizada")}
            className="rounded-full bg-tinta px-5 py-2.5 font-medium text-cal hover:bg-palo-oscuro"
          >
            Marcar realizada
          </button>
        )}
        {v.estado !== "cancelada" && v.estado !== "realizada" && (
          <button
            type="button"
            onClick={() => cambiarEstadoVisita(v.id, "cancelada")}
            className="rounded-full border border-cantera px-5 py-2.5 font-medium hover:border-tinta"
          >
            Cancelar
          </button>
        )}
        {v.estado === "cancelada" && (
          <button
            type="button"
            onClick={() => cambiarEstadoVisita(v.id, "pendiente")}
            className="rounded-full border border-cantera px-5 py-2.5 font-medium hover:border-tinta"
          >
            Reactivar
          </button>
        )}
      </div>
    </div>
  );
}

export function Agenda() {
  const datos = usePanel();
  const hoy = useHoy();
  const [semana, setSemana] = useState(0);
  const [abierta, setAbierta] = useState<string | null>(null);

  if (!datos || !hoy) {
    return (
      <div className="mx-auto max-w-7xl">
        <Titulo>Agenda</Titulo>
        <div className="mt-6">
          <Cargando />
        </div>
      </div>
    );
  }

  const dias = diasDePagina(hoy, semana);
  const deDia = (d: string) =>
    datos.visitas.filter((v) => v.dia === d).sort((a, b) => minutos(a.hora) - minutos(b.hora));
  const total = dias.reduce((n, d) => n + deDia(d).filter((v) => v.estado !== "cancelada").length, 0);
  const visita = datos.visitas.find((v) => v.id === abierta);
  const esDomingo = diaDeLaSemana(hoy) === 0;

  return (
    <div className="mx-auto max-w-7xl">
      <Titulo>Agenda</Titulo>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-lg">
          <span className="font-semibold first-letter:uppercase">
            {rango(dias[0], dias[dias.length - 1])}
          </span>
          <span className="text-tinta-suave">
            {" "}
            · {total} {total === 1 ? "visita" : "visitas"}
          </span>
        </p>
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setSemana((s) => s - 1)}
            className="rounded-full border border-cantera px-4 py-2 text-[14px] hover:border-tinta"
          >
            ← Anterior
          </button>
          <button
            type="button"
            onClick={() => setSemana(0)}
            disabled={semana === 0}
            className="rounded-full border border-cantera px-4 py-2 text-[14px] hover:border-tinta disabled:opacity-50"
          >
            Desde hoy
          </button>
          <button
            type="button"
            onClick={() => setSemana((s) => s + 1)}
            className="rounded-full border border-cantera px-4 py-2 text-[14px] hover:border-tinta"
          >
            Siguiente →
          </button>
        </div>
      </div>
      {esDomingo && semana === 0 && (
        <p className="mt-2 text-[14px] text-tinta-suave">Hoy es domingo: la oficina no da visitas.</p>
      )}
      <p className="sr-only" aria-live="polite">
        {rango(dias[0], dias[dias.length - 1])}
      </p>

      <ol className="mt-6 grid gap-3 md:grid-cols-3 xl:grid-cols-6">
        {dias.map((d) => {
          const lista = deDia(d);
          const esHoy = d === hoy;
          return (
            <li
              key={d}
              aria-label={`${fechaLarga(d)}${esHoy ? ", hoy" : ""}`}
              className={`rounded-2xl p-3 md:min-h-32 ${esHoy ? "bg-cal-oscura ring-2 ring-tinta" : "bg-cal-oscura"}`}
            >
              <p className="flex items-baseline gap-2 px-1">
                <span className="text-[14px] text-tinta-suave capitalize">{semanaCorta(d)}</span>
                <span className="cifras text-xl font-semibold">{aFecha(d).getUTCDate()}</span>
                {esHoy && <span className="text-[13px] font-medium text-palo-oscuro">Hoy</span>}
              </p>
              {lista.length === 0 ? (
                <p className="px-1 pt-3 text-[14px] text-tinta-suave">Sin visitas</p>
              ) : (
                <ul className="mt-2 space-y-2">
                  {lista.map((v) => (
                    <TarjetaVisita key={v.id} v={v} datos={datos} abrir={() => setAbierta(v.id)} />
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>

      <Hoja abierta={Boolean(visita)} alCerrar={() => setAbierta(null)} titulo="Visita" ancho="max-w-md">
        {visita && <DetalleVisita v={visita} datos={datos} hoy={hoy} />}
      </Hoja>
    </div>
  );
}
