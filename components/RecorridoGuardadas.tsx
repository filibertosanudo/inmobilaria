"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { proximosDias } from "@/components/AgendarVisita";
import {
  CamposContacto,
  Enviado,
  abrirWhatsApp,
  contactoValido,
  telefonoBonito,
  type Contacto,
} from "@/components/DatosContacto";
import { hoyEnHermosillo } from "@/lib/fechas";
import { titulo } from "@/lib/formato";
import { enlaceWhatsApp } from "@/lib/negocio";
import { registrarProspecto } from "@/lib/panel/almacen";
import type { Propiedad } from "@/lib/propiedades";
import { planearRecorrido } from "@/lib/recorrido";

/** Más de cuatro casas en una tarde ya no se recuerdan. */
export const MAXIMO_RECORRIDO = 4;
const TURNOS = [
  { valor: "9:00", nombre: "En la mañana", sabado: true },
  { valor: "16:00", nombre: "En la tarde", sabado: false },
];
const nada = () => () => {};

const pastilla = (activa: boolean) =>
  `block rounded-full border text-center peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${
    activa ? "border-tinta bg-tinta text-cal" : "border-cantera"
  }`;

/**
 * Las guardadas en una sola salida: un día, la hora de empezar, el orden que
 * menos maneja y a qué hora se llega a cada una. Llega al panel como un
 * prospecto con todas sus visitas en la agenda.
 */
export function RecorridoGuardadas({ propiedades }: { propiedades: Propiedad[] }) {
  const id = useId();
  const hoy = useSyncExternalStore(nada, hoyEnHermosillo, () => null);
  const [diaElegido, setDia] = useState<string | null>(null);
  const [turno, setTurno] = useState("16:00");
  const [contacto, setContacto] = useState<Contacto>({ nombre: "", telefono: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviado, setEnviado] = useState<{ id: string; url: string } | null>(null);

  const dias = hoy ? proximosDias(hoy) : [];
  const dia = dias.find((x) => x.clave === diaElegido) ?? dias[0];
  const inicio = dia?.sabado ? "9:00" : turno;
  const lista = propiedades.slice(0, MAXIMO_RECORRIDO);
  const paradas = planearRecorrido(lista, inicio);
  const operacion = lista.every((p) => p.operacion === "renta") ? "renta" : "venta";

  return (
    <section aria-labelledby={`${id}-t`} className="mt-16 rounded-2xl bg-cal-oscura p-5 sm:p-8">
      <h2 id={`${id}-t`} className="semiancho text-2xl font-semibold sm:text-3xl">
        Ve todas en una sola salida
      </h2>
      <p className="mt-2 max-w-2xl text-tinta-suave">
        Elige el día y te armamos el recorrido en el orden que menos manejas. Un asesor te acompaña de una
        casa a la otra.
        {propiedades.length > MAXIMO_RECORRIDO && ` Van las primeras ${MAXIMO_RECORRIDO} que guardaste.`}
      </p>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        <div>
          <fieldset>
            <legend className="text-[15px] text-tinta-suave">Día</legend>
            <div className="mt-2 grid grid-cols-6 gap-1.5">
              {dias.map((x) => (
                <label key={x.clave} className="cursor-pointer" title={x.largo}>
                  <input
                    type="radio"
                    name="dia-recorrido"
                    className="peer sr-only"
                    checked={dia?.clave === x.clave}
                    onChange={() => {
                      setDia(x.clave);
                      setEnviado(null);
                    }}
                    aria-label={x.largo}
                  />
                  <span className={`${pastilla(dia?.clave === x.clave)} rounded-xl py-1.5`}>
                    <span className="block text-[13px] leading-tight">{x.semana}</span>
                    <span className="cifras block text-lg leading-tight font-medium">{x.numero}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="text-[15px] text-tinta-suave">Empezar</legend>
            <div className="mt-2 grid grid-cols-2 gap-1.5 text-[15px]">
              {TURNOS.map((t) => {
                const deshabilitado = Boolean(dia?.sabado) && !t.sabado;
                const activo = inicio === t.valor;
                return (
                  <label key={t.valor} className={deshabilitado ? "text-tinta-suave" : "cursor-pointer"}>
                    <input
                      type="radio"
                      name="turno-recorrido"
                      className="peer sr-only"
                      checked={activo}
                      disabled={deshabilitado}
                      onChange={() => {
                        setTurno(t.valor);
                        setEnviado(null);
                      }}
                    />
                    <span className={`${pastilla(activo)} py-2 ${deshabilitado ? "line-through" : ""}`}>
                      {t.nombre}, <span className="cifras">{t.valor}</span>
                    </span>
                  </label>
                );
              })}
            </div>
            {dia?.sabado && (
              <p className="mt-2 text-[14px] text-tinta-suave">Los sábados enseñamos solo en la mañana.</p>
            )}
          </fieldset>
        </div>

        <ol aria-live="polite" className="border-l-2 border-palo pl-5">
          {paradas.map((x, i) => (
            <li key={x.p.slug} className="relative pb-5 last:pb-0">
              <span
                aria-hidden
                className="absolute top-1.5 -left-[27px] size-3 rounded-full bg-palo-oscuro"
              />
              {i > 0 && (
                <p className="cifras -mt-1 mb-2 text-[13px] text-tinta-suave">{x.manejo} min manejando</p>
              )}
              <p>
                <span className="cifras font-semibold">{x.hora}</span> {titulo(x.p)}
              </p>
              <p className="cifras text-[14px] text-tinta-suave">{x.p.folio}</p>
            </li>
          ))}
        </ol>
      </div>

      {dia && (
        <form
          noValidate
          className="mt-8 max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            setIntentado(true);
            if (!contactoValido(contacto)) return;
            const nombre = contacto.nombre.trim();
            const ruta = paradas.map((x) => `${x.hora} ${titulo(x.p)} (${x.p.folio})`).join(", ");
            const url = enlaceWhatsApp(
              `Hola, soy ${nombre}. Quiero ver estas propiedades el ${dia.largo}: ${ruta}. ¿Se puede?`,
            );
            const nuevo = registrarProspecto({
              nombre,
              telefono: telefonoBonito(contacto.telefono.replace(/\D/g, "")),
              interes: operacion === "venta" ? "comprar" : "rentar",
              origen: "visita",
              propiedad: paradas[0].p.slug,
              presupuesto: Math.max(...lista.map((p) => p.precio)),
              mensaje: `Pidió un recorrido de ${paradas.length} guardadas el ${dia.largo}: ${ruta}.`,
              recorrido: paradas.map((x) => ({ propiedad: x.p.slug, dia: dia.clave, hora: x.hora })),
            });
            setEnviado({ id: nuevo, url });
            abrirWhatsApp(url);
          }}
        >
          {enviado ? (
            <Enviado
              titulo={`Listo, ${contacto.nombre.trim().split(" ")[0]}`}
              texto={`Pediste el recorrido del ${dia.largo} desde las ${inicio}. Te confirmamos por WhatsApp con las direcciones.`}
              whatsapp={enviado.url}
              prospecto={enviado.id}
              otraVez={() => setEnviado(null)}
            />
          ) : (
            <>
              <CamposContacto valor={contacto} onChange={setContacto} intentado={intentado} ancho />
              <button
                type="submit"
                className="mt-4 rounded-full bg-bugambilia px-7 py-3.5 text-lg font-medium text-white hover:bg-bugambilia-oscura"
              >
                Agendar el recorrido
              </button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
