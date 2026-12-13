"use client";

import { useState } from "react";
import {
  IVA,
  LIMITE_DAC,
  PERSONAS,
  TERMOSTATOS,
  orientacionContraria,
  reciboDeJulio,
  type Personas,
  type Termostato,
} from "@/lib/luz";
import type { Extra, Orientacion } from "@/lib/propiedades";

const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});
const centavos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  minimumFractionDigits: 2,
});
const numero = new Intl.NumberFormat("es-MX");
/**
 * Los recibos se redondean a 50 pesos: es una estimación, no una cotización.
 * Las restas y el bimestre se hacen con los montos ya redondeados, para que
 * las cuentas que se leen en pantalla cuadren.
 */
const a50 = (n: number) => Math.round(n / 50) * 50;

function Fila({ etiqueta, valor, fuerte }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-cantera py-2.5">
      <dt className="text-tinta-suave">{etiqueta}</dt>
      <dd className={fuerte ? "font-semibold" : "font-medium"}>{valor}</dd>
    </div>
  );
}

function Pastillas<T extends number>({
  leyenda,
  nombre,
  opciones,
  valor,
  alCambiar,
  etiqueta,
}: {
  leyenda: string;
  nombre: string;
  opciones: readonly T[];
  valor: T;
  alCambiar: (v: T) => void;
  etiqueta: (v: T) => string;
}) {
  return (
    <fieldset>
      <legend className="text-[15px] text-tinta-suave">{leyenda}</legend>
      <div className="mt-2 inline-flex overflow-hidden rounded-full border border-cantera">
        {opciones.map((o) => (
          <label key={o} className="cursor-pointer">
            <input
              type="radio"
              name={nombre}
              className="peer sr-only"
              checked={valor === o}
              onChange={() => alCambiar(o)}
            />
            <span
              className={`cifras block px-4 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${valor === o ? "bg-tinta text-cal" : ""}`}
            >
              {etiqueta(o)}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Lo que llegaría de luz en julio, el mes más caro del año en Hermosillo. */
export function ReciboLuz({
  construccion,
  orientacion,
  extras,
}: {
  construccion: number;
  orientacion: Orientacion;
  extras: Extra[];
}) {
  const [personas, setPersonas] = useState<Personas>(4);
  const [termostato, setTermostato] = useState<Termostato>(24);

  const entrada = { construccion, orientacion, extras, personas, termostato };
  const recibo = reciboDeJulio(entrada);
  const otra = orientacionContraria(orientacion);
  const conOtra = reciboDeJulio({ ...entrada, orientacion: otra });
  const conPaneles = extras.includes("paneles-solares");
  const sinPaneles = conPaneles ? reciboDeJulio({ ...entrada, sinPaneles: true }) : null;
  // Lo que cuesta un kWh más: el precio del último escalón al que llega el consumo, con IVA.
  const ultimo = recibo.porEscalon.at(-1);

  const mensual = a50(recibo.mensual);
  const mensualOtra = a50(conOtra.mensual);
  const mensualSinPaneles = sinPaneles ? a50(sinPaneles.mensual) : 0;
  const diferencia = mensualOtra - mensual;
  const comparacion =
    diferencia > 0
      ? `Con la fachada al ${otra}, la misma casa pagaría ${pesos.format(mensualOtra)} al mes: ${pesos.format(diferencia)} más, porque el sol de mañana y de tarde entraría de lleno.`
      : `Con la fachada al ${otra} pagaría ${pesos.format(mensualOtra)} al mes: ${pesos.format(-diferencia)} menos, porque en julio el sol va casi por encima y apenas toca el frente y el fondo.`;

  const supuestos = [
    `${numero.format(construccion)} m² construidos`,
    `fachada al ${orientacion}`,
    extras.includes("minisplits") ? "minisplits inverter" : "equipos de clima de ventana o centrales",
    ...(extras.includes("alberca") ? ["la bomba de la alberca"] : []),
    ...(conPaneles ? ["diez paneles solares"] : []),
  ];
  const listaSupuestos = new Intl.ListFormat("es", { type: "conjunction" }).format(supuestos);

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <Pastillas
          leyenda="Personas en la casa"
          nombre="personas"
          opciones={PERSONAS}
          valor={personas}
          alCambiar={setPersonas}
          etiqueta={(n) => String(n)}
        />
        <Pastillas
          leyenda="Termostato del clima"
          nombre="termostato"
          opciones={TERMOSTATOS}
          valor={termostato}
          alCambiar={setTermostato}
          etiqueta={(t) => `${t} °C`}
        />
        <p className="max-w-md text-[15px] text-tinta-suave">
          Contamos {listaSupuestos}. Cada grado más fresco en el termostato sube el clima alrededor de 8 %.
        </p>
      </div>

      <div>
        <p className="text-[15px] text-tinta-suave">Recibo estimado de julio</p>
        <p className="cifras semiancho mt-1 text-4xl font-semibold" aria-live="polite">
          {pesos.format(mensual)} <span className="text-xl font-medium text-tinta-suave">al mes</span>
        </p>
        <p className="mt-2 text-[15px]">
          CFE cobra cada dos meses: el recibo de julio y agosto llegaría por unos{" "}
          <span className="cifras font-medium">{pesos.format(mensual * 2)}</span>.
        </p>

        <dl className="cifras mt-5 text-[15px]">
          <Fila etiqueta="Clima" valor={`${numero.format(recibo.kwh.clima)} kWh`} />
          <Fila etiqueta="Luz, refrigerador y lo demás" valor={`${numero.format(recibo.kwh.casa)} kWh`} />
          {recibo.kwh.alberca > 0 && (
            <Fila etiqueta="Bomba de la alberca" valor={`${numero.format(recibo.kwh.alberca)} kWh`} />
          )}
          {recibo.kwh.paneles > 0 && (
            <Fila etiqueta="Generan los paneles" valor={`−${numero.format(recibo.kwh.paneles)} kWh`} />
          )}
          <Fila etiqueta="Consumo que se cobra" valor={`${numero.format(recibo.kwh.total)} kWh`} fuerte />
          {ultimo && (
            <Fila
              etiqueta={`Cada kWh de más, escalón ${ultimo.nombre.toLowerCase()}`}
              valor={centavos.format(ultimo.precio * (1 + IVA))}
            />
          )}
        </dl>

        <ul className="mt-5 space-y-3 text-[15px]">
          <li>{comparacion}</li>
          {sinPaneles && (
            <li>
              Sin los paneles pagaría{" "}
              <span className="cifras font-medium">{pesos.format(mensualSinPaneles)}</span> al mes: los
              paneles le ahorran unos{" "}
              <span className="cifras font-medium">{pesos.format(mensualSinPaneles - mensual)}</span> en
              julio.
            </li>
          )}
          {recibo.kwh.total > LIMITE_DAC && (
            <li>
              Pasa de {numero.format(LIMITE_DAC)} kWh al mes. Si el promedio del año también pasa, CFE la
              cambia a tarifa DAC, que cuesta varias veces más.
            </li>
          )}
        </ul>

        <p className="mt-5 text-[14px] text-tinta-suave">
          Estimación con la tarifa 1F de CFE en verano y precios aproximados, con IVA. El recibo real depende
          del aislamiento, de cuántas horas estés en casa y de tus hábitos.
        </p>
      </div>
    </div>
  );
}
