"use client";

import { useEffect, useState } from "react";
import { fechaRelativa } from "@/lib/fechas";
import { usePanel } from "@/lib/panel/almacen";
import {
  ASESORES,
  ETAPAS,
  ETAPAS_ABIERTAS,
  asesorPorId,
  type Etapa,
  type Prospecto,
} from "@/lib/panel/datos";
import { Cargando, Iniciales, Titulo, dineroCorto, queBusca, useHoy } from "@/components/panel/comun";
import { DetalleProspecto } from "@/components/panel/DetalleProspecto";
import { Hoja } from "@/components/panel/Hoja";
import { NuevoProspecto } from "@/components/panel/NuevoProspecto";

const ORIGEN_CORTO: Record<Prospecto["origen"], string> = {
  visita: "Sitio · visita",
  valuador: "Sitio · valuador",
  credito: "Sitio · crédito",
  alerta: "Sitio · aviso",
  whatsapp: "WhatsApp",
  portal: "Portal",
  referido: "Recomendación",
};

function Tarjeta({ p, hoy, abrir }: { p: Prospecto; hoy: string; abrir: () => void }) {
  const asesor = asesorPorId(p.asesor);
  const abierto = ETAPAS_ABIERTAS.includes(p.etapa);
  const toca = abierto && p.seguimiento && p.seguimiento <= hoy;
  return (
    <li>
      <button
        type="button"
        onClick={abrir}
        className="block w-full rounded-xl border border-cantera bg-cal p-3 text-left hover:border-tinta"
      >
        <span className="flex items-start justify-between gap-2">
          <span className="font-medium">{p.nombre}</span>
          <Iniciales texto={asesor.iniciales} chico />
        </span>
        <span className="mt-0.5 block text-[14px] text-tinta-suave">{queBusca(p)}</span>
        <span className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
          <span className="text-tinta-suave">{ORIGEN_CORTO[p.origen]}</span>
          {p.presupuesto && <span className="cifras text-tinta-suave">{dineroCorto(p.presupuesto)}</span>}
          {p.propio && <span className="font-medium text-palo-oscuro">Tuyo</span>}
          {toca && (
            <span className="font-medium text-bugambilia-oscura">
              {p.seguimiento! < hoy ? `Vencido ${fechaRelativa(p.seguimiento!, hoy)}` : "Toca hoy"}
            </span>
          )}
        </span>
        <span className="sr-only">, asesor: {asesor.nombre}</span>
      </button>
    </li>
  );
}

export function TableroProspectos() {
  const datos = usePanel();
  const hoy = useHoy();
  const [busqueda, setBusqueda] = useState("");
  const [asesor, setAsesor] = useState("todos");
  const [etapaMovil, setEtapaMovil] = useState<Etapa>("nuevo");
  const [conCerrados, setConCerrados] = useState(false);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [nuevo, setNuevo] = useState(false);

  // /panel/prospectos#id abre ese prospecto: así llega el aviso del sitio.
  useEffect(() => {
    const leerAncla = () => {
      const id = decodeURIComponent(location.hash.slice(1));
      if (id) setAbierto(id);
    };
    leerAncla();
    window.addEventListener("hashchange", leerAncla);
    return () => window.removeEventListener("hashchange", leerAncla);
  }, []);

  const abrir = (id: string) => {
    history.replaceState(null, "", `#${id}`);
    setAbierto(id);
  };
  const cerrar = () => {
    history.replaceState(null, "", location.pathname);
    setAbierto(null);
  };

  if (!datos || !hoy) {
    return (
      <div className="mx-auto max-w-7xl">
        <Titulo>Prospectos</Titulo>
        <div className="mt-6">
          <Cargando />
        </div>
      </div>
    );
  }

  const texto = busqueda.trim().toLowerCase();
  const visibles = datos.prospectos.filter(
    (p) =>
      (asesor === "todos" || p.asesor === asesor) &&
      (!texto ||
        `${p.nombre} ${p.telefono} ${queBusca(p)}`
          .replace(/\u2060/g, "")
          .toLowerCase()
          .includes(texto)),
  );
  // Primero lo que toca atender: seguimientos vencidos y de hoy, luego los más recientes.
  const orden = (a: Prospecto, b: Prospecto) =>
    (a.seguimiento ?? "9999").localeCompare(b.seguimiento ?? "9999") || b.creado.localeCompare(a.creado);
  const deEtapa = (e: Etapa) => visibles.filter((p) => p.etapa === e).sort(orden);
  const prospecto = datos.prospectos.find((p) => p.id === abierto);

  return (
    <div className="mx-auto max-w-7xl">
      <Titulo
        accion={
          <button
            type="button"
            onClick={() => setNuevo(true)}
            className="rounded-full bg-tinta px-5 py-2.5 font-medium text-cal hover:bg-palo-oscuro"
          >
            Nuevo prospecto
          </button>
        }
      >
        Prospectos
      </Titulo>

      <div className="mt-6 flex flex-wrap items-end gap-3">
        <label className="min-w-0 flex-1 basis-56">
          <span className="sr-only">Buscar</span>
          <input
            type="search"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, teléfono o folio"
            className="w-full rounded-full border border-cantera bg-cal px-4 py-2.5"
          />
        </label>
        <label className="flex items-center gap-2">
          <span className="text-[14px] text-tinta-suave">Asesor</span>
          <select
            value={asesor}
            onChange={(e) => setAsesor(e.target.value)}
            className="rounded-full border border-cantera bg-cal px-4 py-2.5"
          >
            <option value="todos">Todos</option>
            {ASESORES.map((a) => (
              <option key={a.id} value={a.id}>
                {a.nombre}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Celular: una etapa a la vez */}
      <div className="-mx-5 mt-5 overflow-x-auto px-5 lg:hidden [scrollbar-width:none]">
        <div role="group" aria-label="Etapa a mostrar" className="flex w-max gap-1.5">
          {ETAPAS.map((e) => (
            <button
              key={e.valor}
              type="button"
              aria-pressed={etapaMovil === e.valor}
              onClick={() => setEtapaMovil(e.valor)}
              className={`rounded-full border px-4 py-1.5 text-[14px] ${
                etapaMovil === e.valor ? "border-tinta bg-tinta text-cal" : "border-cantera"
              }`}
            >
              {e.nombre} <span className="cifras">{deEtapa(e.valor).length}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:mt-8 lg:grid-cols-4">
        {ETAPAS.map((e) => {
          const lista = deEtapa(e.valor);
          const cerrada = !ETAPAS_ABIERTAS.includes(e.valor);
          const enMovil = etapaMovil === e.valor ? "block" : "hidden";
          const enCompu = cerrada && !conCerrados ? "lg:hidden" : "lg:block";
          return (
            <section
              key={e.valor}
              id={`columna-${e.valor}`}
              aria-labelledby={`titulo-${e.valor}`}
              className={`${enMovil} ${enCompu} rounded-2xl bg-cal-oscura p-3`}
            >
              <h2 id={`titulo-${e.valor}`} className="flex items-baseline justify-between px-1 font-semibold">
                {e.nombre}
                <span className="cifras text-[14px] font-normal text-tinta-suave">{lista.length}</span>
              </h2>
              {lista.length === 0 ? (
                <p className="px-1 py-6 text-center text-[14px] text-tinta-suave">Nadie en esta etapa.</p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {lista.map((p) => (
                    <Tarjeta key={p.id} p={p} hoy={hoy} abrir={() => abrir(p.id)} />
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <button
        type="button"
        onClick={() => setConCerrados((x) => !x)}
        className="mt-4 hidden text-[15px] font-medium text-palo-oscuro underline-offset-4 hover:underline lg:inline"
      >
        {conCerrados
          ? "Ocultar cerrados y perdidos"
          : `Ver cerrados (${deEtapa("cerrado").length}) y perdidos (${deEtapa("perdido").length})`}
      </button>

      <Hoja abierta={Boolean(prospecto)} alCerrar={cerrar} titulo={prospecto?.nombre ?? "Prospecto"}>
        {prospecto && <DetalleProspecto key={prospecto.id} p={prospecto} datos={datos} hoy={hoy} />}
      </Hoja>
      <Hoja abierta={nuevo} alCerrar={() => setNuevo(false)} titulo="Nuevo prospecto">
        <NuevoProspecto
          alGuardar={(id) => {
            setNuevo(false);
            setTimeout(() => abrir(id), 50);
          }}
        />
      </Hoja>
    </div>
  );
}
