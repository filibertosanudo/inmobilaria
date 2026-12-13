"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState } from "react";
import { fechaLarga, fechaRelativa, semanaCorta, sumarDias, diaDeLaSemana } from "@/lib/fechas";
import { precio, titulo } from "@/lib/formato";
import {
  agendarVisita,
  agregarNota,
  asignar,
  cambiarEstadoVisita,
  moverEtapa,
  programarSeguimiento,
} from "@/lib/panel/almacen";
import { describir, filtrar, leerFiltros } from "@/lib/busqueda";
import {
  ASESORES,
  ETAPAS,
  INTERESES,
  ORIGENES,
  estadoDe,
  type DatosPanel,
  type Prospecto,
} from "@/lib/panel/datos";
import { PROPIEDADES, propiedadPorSlug } from "@/lib/propiedades";
import { EtiquetaEtapa, EtiquetaVisita, dineroCorto, telefonoDe, whatsappDe } from "@/components/panel/comun";

const HORAS = ["9:00", "10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00"];

const pastilla = (activa: boolean) =>
  `block rounded-full border px-3 py-1.5 text-[14px] peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${
    activa ? "border-tinta bg-tinta text-cal" : "border-cantera hover:border-tinta"
  }`;

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="mt-8">
      <h3 className="text-[15px] font-semibold">{titulo}</h3>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function AgendarDesdePanel({ p, hoy }: { p: Prospecto; hoy: string }) {
  const id = useId();
  const [abierto, setAbierto] = useState(false);
  const manana = diaDeLaSemana(sumarDias(hoy, 1)) === 0 ? sumarDias(hoy, 2) : sumarDias(hoy, 1);
  const [dia, setDia] = useState(manana);
  const [hora, setHora] = useState("10:00");
  const [propiedad, setPropiedad] = useState(p.propiedad ?? PROPIEDADES[0].slug);
  const [aviso, setAviso] = useState("");

  if (!abierto) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="rounded-full border border-cantera px-4 py-2 text-[14px] font-medium hover:border-tinta"
        >
          Agendar visita
        </button>
        <p className="mt-2 text-[14px] text-palo-oscuro" aria-live="polite">
          {aviso}
        </p>
      </div>
    );
  }
  const domingo = diaDeLaSemana(dia) === 0;
  return (
    <form
      className="grid gap-3 rounded-xl border border-cantera p-4 sm:grid-cols-2"
      onSubmit={(e) => {
        e.preventDefault();
        if (domingo || dia < hoy) return;
        agendarVisita({ prospecto: p.id, propiedad, dia, hora, asesor: p.asesor });
        setAviso(`Visita agendada el ${fechaLarga(dia)} a las ${hora}.`);
        setAbierto(false);
      }}
    >
      <label className="sm:col-span-2">
        <span className="block text-[14px] text-tinta-suave">Propiedad</span>
        <select
          value={propiedad}
          onChange={(e) => setPropiedad(e.target.value)}
          className="mt-1 w-full rounded-lg border border-cantera bg-cal px-3 py-2"
        >
          {PROPIEDADES.map((x) => (
            <option key={x.slug} value={x.slug}>
              {titulo(x)} · {x.folio}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="block text-[14px] text-tinta-suave">Día</span>
        <input
          type="date"
          value={dia}
          min={hoy}
          onChange={(e) => setDia(e.target.value)}
          aria-describedby={`${id}-dia`}
          className="cifras mt-1 w-full rounded-lg border border-cantera bg-cal px-3 py-2"
          required
        />
      </label>
      <label>
        <span className="block text-[14px] text-tinta-suave">Hora</span>
        <select
          value={hora}
          onChange={(e) => setHora(e.target.value)}
          className="cifras mt-1 w-full rounded-lg border border-cantera bg-cal px-3 py-2"
        >
          {HORAS.map((h) => (
            <option key={h}>{h}</option>
          ))}
        </select>
      </label>
      <p id={`${id}-dia`} className="text-[14px] text-tinta-suave sm:col-span-2">
        {domingo ? "Los domingos la oficina no da visitas." : `${semanaCorta(dia)}, ${fechaLarga(dia)}`}
      </p>
      <div className="flex gap-3 sm:col-span-2">
        <button
          type="submit"
          disabled={domingo}
          className="rounded-full bg-tinta px-5 py-2 text-[14px] font-medium text-cal hover:bg-palo-oscuro disabled:opacity-50"
        >
          Agendar
        </button>
        <button
          type="button"
          onClick={() => setAbierto(false)}
          className="px-2 text-[14px] text-tinta-suave hover:text-tinta"
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}

/**
 * La búsqueda que dejó guardada quien pidió aviso, y lo que hoy la cumple,
 * con un mensaje listo para mandárselo.
 */
function BusquedaGuardada({ url, p, datos }: { url: string; p: Prospecto; datos: DatosPanel }) {
  const filtros = leerFiltros(new URLSearchParams(url.split("?")[1] ?? ""));
  const cumplen = filtrar(filtros).filter((x) => estadoDe(datos, x.slug) === "activa");
  const enlaces = cumplen
    .slice(0, 3)
    .map((x) => `${titulo(x)}, ${precio(x.precio, x.operacion)}: ${location.origin}/propiedades/${x.slug}`)
    .join("\n");
  const mensaje = `Hola ${p.nombre.split(" ")[0]}, te escribe Mariana de Lindero. Por lo que buscas, te comparto ${
    cumplen.length === 1 ? "esta opción" : "estas opciones"
  }:\n${enlaces}\n¿Te gustaría ir a ver alguna?`;
  return (
    <div className="mt-4 rounded-xl border border-cantera p-4">
      <p className="text-[14px] text-tinta-suave">Pidió aviso de esta búsqueda</p>
      <p className="mt-1 font-medium first-letter:uppercase">{describir(filtros)}</p>
      <p className="mt-2 text-[15px]">
        {cumplen.length === 0
          ? "Hoy no hay ninguna publicada que la cumpla. En cuanto entre una, avísale."
          : `Hoy ${cumplen.length === 1 ? "la cumple 1 publicada" : `la cumplen ${cumplen.length} publicadas`}:`}
      </p>
      {cumplen.length > 0 && (
        <>
          <ul className="mt-2 space-y-1 text-[15px]">
            {cumplen.slice(0, 3).map((x) => (
              <li key={x.slug}>
                <Link href={`/propiedades/${x.slug}`} className="underline underline-offset-4">
                  {titulo(x)}
                </Link>{" "}
                <span className="cifras text-tinta-suave">{precio(x.precio, x.operacion)}</span>
              </li>
            ))}
          </ul>
          <a
            href={whatsappDe(p, mensaje)}
            className="mt-3 inline-block rounded-full border border-cantera px-4 py-2 text-[14px] font-medium hover:border-tinta"
          >
            Mandárselas por WhatsApp
          </a>
        </>
      )}
      <Link href={url} className="mt-3 block text-[14px] text-palo-oscuro underline-offset-4 hover:underline">
        Abrir su búsqueda en el sitio
      </Link>
    </div>
  );
}

export function DetalleProspecto({ p, datos, hoy }: { p: Prospecto; datos: DatosPanel; hoy: string }) {
  const id = useId();
  const [nota, setNota] = useState("");
  const prop = p.propiedad ? propiedadPorSlug(p.propiedad) : null;
  const visitas = datos.visitas
    .filter((v) => v.prospecto === p.id)
    .sort((a, b) => (b.dia + b.hora).localeCompare(a.dia + a.hora));
  const notas = [...p.notas].reverse();
  const vencido = p.seguimiento && p.seguimiento < hoy;

  return (
    <article>
      <div className="flex flex-wrap items-center gap-2">
        <EtiquetaEtapa etapa={p.etapa} />
        <span className="text-[14px] text-tinta-suave">
          Llegó {fechaRelativa(p.creado, hoy)} · {ORIGENES[p.origen]}
        </span>
      </div>
      <h2 className="semiancho mt-2 text-3xl font-semibold">{p.nombre}</h2>
      <p className="cifras mt-1 text-tinta-suave">{p.telefono}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a
          href={whatsappDe(p)}
          className="rounded-full bg-bugambilia px-5 py-2.5 font-medium text-white hover:bg-bugambilia-oscura"
        >
          Escribir por WhatsApp
        </a>
        <a
          href={telefonoDe(p)}
          className="rounded-full border border-cantera px-5 py-2.5 font-medium hover:border-tinta"
        >
          Llamar
        </a>
      </div>

      <Seccion titulo="Etapa">
        <fieldset>
          <legend className="sr-only">Mover a otra etapa</legend>
          <div className="flex flex-wrap gap-1.5">
            {ETAPAS.map((e) => (
              <label key={e.valor} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-etapa`}
                  className="peer sr-only"
                  checked={p.etapa === e.valor}
                  onChange={() => moverEtapa(p.id, e.valor)}
                />
                <span className={pastilla(p.etapa === e.valor)}>{e.nombre}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <p className="mt-2 text-[14px] text-tinta-suave">
          Lo que sigue: {ETAPAS.find((e) => e.valor === p.etapa)!.siguiente.toLowerCase()}.
        </p>
      </Seccion>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <label>
          <span className="block text-[15px] font-semibold">Asesor</span>
          <select
            value={p.asesor}
            onChange={(e) => asignar(p.id, e.target.value)}
            className="mt-2 w-full rounded-lg border border-cantera bg-cal px-3 py-2"
          >
            {ASESORES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>
        </label>
        <div>
          <label htmlFor={`${id}-seg`} className="block text-[15px] font-semibold">
            Próximo seguimiento
          </label>
          <input
            id={`${id}-seg`}
            type="date"
            value={p.seguimiento ?? ""}
            onChange={(e) => programarSeguimiento(p.id, e.target.value || null)}
            aria-describedby={`${id}-seg-nota`}
            className="cifras mt-2 w-full rounded-lg border border-cantera bg-cal px-3 py-2"
          />
          <p
            id={`${id}-seg-nota`}
            className={`mt-1.5 text-[14px] ${vencido ? "font-medium text-bugambilia-oscura" : "text-tinta-suave"}`}
          >
            {p.seguimiento
              ? vencido
                ? `Vencido desde ${fechaRelativa(p.seguimiento, hoy)}`
                : `Toca ${fechaRelativa(p.seguimiento, hoy)}`
              : "Sin fecha"}
          </p>
          <div className="mt-1.5 flex flex-wrap gap-x-3 text-[14px]">
            {[
              ["Mañana", 1],
              ["En 3 días", 3],
              ["En una semana", 7],
            ].map(([texto, n]) => (
              <button
                key={texto}
                type="button"
                onClick={() => programarSeguimiento(p.id, sumarDias(hoy, n as number))}
                className="text-palo-oscuro underline-offset-4 hover:underline"
              >
                {texto}
              </button>
            ))}
          </div>
        </div>
      </div>

      <Seccion titulo="Qué busca">
        <p>
          {INTERESES[p.interes]}
          {p.presupuesto && (
            <span className="cifras">
              {p.interes === "vender" ? ", el valuador estimó " : ", hasta "}
              {dineroCorto(p.presupuesto)}
            </span>
          )}
        </p>
        {prop && (
          <Link
            href={`/propiedades/${prop.slug}`}
            className="mt-3 flex items-center gap-3 rounded-xl border border-cantera p-2 pr-4 hover:border-tinta"
          >
            {prop.fotos[0] ? (
              <Image
                src={prop.fotos[0]}
                alt=""
                width={96}
                height={64}
                className="h-16 w-24 rounded-lg object-cover"
              />
            ) : (
              <span className="grid h-16 w-24 place-items-center rounded-lg bg-cal-oscura text-[12px] text-tinta-suave">
                Terreno
              </span>
            )}
            <span className="min-w-0">
              <span className="block font-medium">{titulo(prop)}</span>
              <span className="cifras block text-[14px] text-tinta-suave">
                {prop.folio} · {precio(prop.precio, prop.operacion)}
              </span>
            </span>
          </Link>
        )}
        {p.busqueda && <BusquedaGuardada url={p.busqueda} p={p} datos={datos} />}
      </Seccion>

      <Seccion titulo="Visitas">
        {visitas.length > 0 && (
          <ul className="mb-4 space-y-2">
            {visitas.map((v) => {
              const pv = propiedadPorSlug(v.propiedad);
              return (
                <li key={v.id} className="rounded-xl bg-cal-oscura px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium first-letter:uppercase">
                      {fechaRelativa(v.dia, hoy)}, <span className="cifras">{v.hora}</span>
                    </span>
                    <EtiquetaVisita estado={v.estado} />
                  </div>
                  <p className="text-[14px] text-tinta-suave">
                    {pv ? `${titulo(pv)} · ${pv.folio}` : "Propiedad"}
                  </p>
                  {(v.estado === "pendiente" || v.estado === "confirmada") && (
                    <div className="mt-2 flex flex-wrap gap-x-4 text-[14px]">
                      {v.estado === "pendiente" && (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoVisita(v.id, "confirmada")}
                          className="font-medium text-palo-oscuro hover:underline underline-offset-4"
                        >
                          Confirmar
                        </button>
                      )}
                      {v.dia <= hoy && (
                        <button
                          type="button"
                          onClick={() => cambiarEstadoVisita(v.id, "realizada")}
                          className="font-medium text-palo-oscuro hover:underline underline-offset-4"
                        >
                          Marcar realizada
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => cambiarEstadoVisita(v.id, "cancelada")}
                        className="text-tinta-suave hover:text-tinta hover:underline underline-offset-4"
                      >
                        Cancelar
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        <AgendarDesdePanel p={p} hoy={hoy} />
      </Seccion>

      <Seccion titulo="Notas">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!nota.trim()) return;
            agregarNota(p.id, nota.trim());
            setNota("");
          }}
        >
          <label htmlFor={`${id}-nota`} className="sr-only">
            Nota nueva
          </label>
          <textarea
            id={`${id}-nota`}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={3}
            placeholder="Qué platicaron, qué le preocupa, qué sigue…"
            className="w-full rounded-xl border border-cantera bg-cal px-3 py-2"
          />
          <button
            type="submit"
            disabled={!nota.trim()}
            className="mt-2 rounded-full bg-tinta px-5 py-2 text-[14px] font-medium text-cal hover:bg-palo-oscuro disabled:opacity-50"
          >
            Guardar nota
          </button>
        </form>
        <ol className="mt-5 space-y-4 border-l border-cantera pl-4">
          {notas.map((n) => (
            <li key={n.id}>
              <p className="text-[13px] text-tinta-suave first-letter:uppercase">
                {fechaRelativa(n.dia, hoy)}, <span className="cifras">{n.hora}</span>
              </p>
              <p className={n.sistema ? "text-[15px] text-tinta-suave" : ""}>{n.texto}</p>
            </li>
          ))}
        </ol>
      </Seccion>
    </article>
  );
}
