"use client";

import { useState, useSyncExternalStore } from "react";
import { enlaceWhatsApp } from "@/lib/negocio";

/**
 * Elegir día y hora para ver la propiedad y mandarlo por WhatsApp con el
 * mensaje ya escrito. Sigue el horario de la oficina, en hora de Hermosillo.
 */

const ZONA = "America/Hermosillo";
const DIAS_A_MOSTRAR = 6;
const HORAS_ENTRE_SEMANA = ["9:00", "10:00", "11:00", "12:00", "13:00", "16:00", "17:00", "18:00"];
const HORAS_SABADO = ["9:00", "10:00", "11:00", "12:00", "13:00"];

type Dia = { clave: string; semana: string; numero: string; largo: string; sabado: boolean };

/** Hoy en Hermosillo, como AAAA-MM-DD. Solo existe en el navegador. */
function hoyEnHermosillo() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: ZONA }).format(new Date());
}
const sinSuscripcion = () => () => {};

/** Los siguientes días con visitas, empezando mañana y sin domingos. */
function proximosDias(hoy: string): Dia[] {
  const [a, m, d] = hoy.split("-").map(Number);
  const formato = (opciones: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat("es-MX", { timeZone: "UTC", ...opciones });
  const semana = formato({ weekday: "short" });
  const nombreDia = formato({ weekday: "long" });
  const mes = formato({ month: "long" });
  const dias: Dia[] = [];
  for (let i = 1; dias.length < DIAS_A_MOSTRAR; i++) {
    const fecha = new Date(Date.UTC(a, m - 1, d + i));
    if (fecha.getUTCDay() === 0) continue;
    dias.push({
      clave: fecha.toISOString().slice(0, 10),
      semana: semana.format(fecha).replace(".", ""),
      numero: String(fecha.getUTCDate()),
      // "sábado 19 de diciembre", sin la coma que pone Intl.
      largo: `${nombreDia.format(fecha)} ${fecha.getUTCDate()} de ${mes.format(fecha)}`,
      sabado: fecha.getUTCDay() === 6,
    });
  }
  return dias;
}

// El color de la opción elegida sale del estado y no de :checked: Safari a veces
// no repinta un estilo que depende de un input oculto hasta el siguiente cambio.
const pastilla = (activa: boolean) =>
  `block rounded-full border text-center peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${
    activa ? "border-tinta bg-tinta text-cal" : "border-cantera"
  }`;

export function AgendarVisita({ queVer }: { queVer: string }) {
  // La fecha depende del día en que se abre la página, no de cuando se generó.
  const hoy = useSyncExternalStore(sinSuscripcion, hoyEnHermosillo, () => null);
  const [diaElegido, setDia] = useState<string | null>(null);
  const [hora, setHora] = useState<string | null>(null);

  const dias = hoy ? proximosDias(hoy) : [];
  const dia = dias.find((x) => x.clave === diaElegido) ?? dias[0];
  const horas = dia?.sabado ? HORAS_SABADO : HORAS_ENTRE_SEMANA;
  const horaValida = hora && horas.includes(hora) ? hora : null;

  return (
    <div>
      <h2 className="font-semibold">Agenda una visita</h2>
      <fieldset className="mt-3">
        <legend className="sr-only">Día</legend>
        <div className="grid min-h-[3.75rem] grid-cols-6 gap-1.5">
          {dias.map((x) => (
            <label key={x.clave} className="cursor-pointer" title={x.largo}>
              <input
                type="radio"
                name="dia-visita"
                className="peer sr-only"
                checked={dia?.clave === x.clave}
                onChange={() => setDia(x.clave)}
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
      <fieldset className="mt-3">
        <legend className="sr-only">Hora</legend>
        <div className="grid grid-cols-4 gap-1.5 text-[15px]">
          {horas.map((h) => (
            <label key={h} className="cursor-pointer">
              <input
                type="radio"
                name="hora-visita"
                className="peer sr-only"
                checked={horaValida === h}
                onChange={() => setHora(h)}
              />
              <span className={`${pastilla(horaValida === h)} cifras py-1.5`}>{h}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mt-4" aria-live="polite">
        {dia && horaValida ? (
          <a
            href={enlaceWhatsApp(
              `Hola, quiero ver ${queVer} el ${dia.largo} a las ${horaValida}. ¿Se puede?`,
            )}
            className="block rounded-full bg-bugambilia px-6 py-3.5 text-center text-lg font-medium text-white hover:bg-bugambilia-oscura"
          >
            Agendar el {dia.semana} {dia.numero} a las {horaValida}
          </a>
        ) : (
          <p className="rounded-full border border-cantera px-6 py-3.5 text-center text-lg text-tinta-suave">
            Elige una hora
          </p>
        )}
      </div>
    </div>
  );
}
