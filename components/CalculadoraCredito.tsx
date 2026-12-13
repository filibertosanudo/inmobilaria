"use client";

import { useId, useState } from "react";
import { GASTOS_ESCRITURACION, PARTE_DEL_INGRESO, TASA_REFERENCIA, pagoMensual } from "@/lib/credito";

const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});
const PLAZOS = [10, 15, 20];

function Fila({ etiqueta, valor, fuerte }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-cantera py-2.5">
      <dt className="text-tinta-suave">{etiqueta}</dt>
      <dd className={fuerte ? "font-semibold" : "font-medium"}>{valor}</dd>
    </div>
  );
}

/** Cuánto pagarías al mes si compras esta casa con crédito bancario. */
export function CalculadoraCredito({ precio }: { precio: number }) {
  const [enganchePct, setEnganchePct] = useState(20);
  const [anios, setAnios] = useState(20);
  const [tasa, setTasa] = useState(TASA_REFERENCIA);
  const idEnganche = useId();
  const idTasa = useId();

  const enganche = (precio * enganchePct) / 100;
  const credito = precio - enganche;
  const tasaValida = Number.isFinite(tasa) && tasa > 0 && tasa < 40;
  const pago = tasaValida ? pagoMensual(credito, tasa, anios) : null;
  const gastos = precio * GASTOS_ESCRITURACION;

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="space-y-6">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={idEnganche} className="text-[15px] text-tinta-suave">
              Enganche
            </label>
            <output htmlFor={idEnganche} className="cifras font-semibold">
              {enganchePct} %, {pesos.format(enganche)}
            </output>
          </div>
          <input
            id={idEnganche}
            type="range"
            min={10}
            max={50}
            step={5}
            value={enganchePct}
            onChange={(e) => setEnganchePct(Number(e.target.value))}
            aria-valuetext={`${enganchePct} por ciento, ${pesos.format(enganche)}`}
            className="mt-3 w-full accent-palo-oscuro"
          />
        </div>

        <fieldset>
          <legend className="text-[15px] text-tinta-suave">Plazo</legend>
          <div className="mt-2 inline-flex overflow-hidden rounded-full border border-cantera">
            {PLAZOS.map((p) => (
              <label key={p} className="cursor-pointer">
                <input
                  type="radio"
                  name="plazo"
                  className="peer sr-only"
                  checked={anios === p}
                  onChange={() => setAnios(p)}
                />
                <span
                  className={`cifras block px-4 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${anios === p ? "bg-tinta text-cal" : ""}`}
                >
                  {p} años
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor={idTasa} className="text-[15px] text-tinta-suave">
            Tasa de interés anual
          </label>
          <div className="mt-2 flex items-center gap-2">
            <input
              id={idTasa}
              type="number"
              inputMode="decimal"
              min={1}
              max={30}
              step={0.1}
              value={Number.isFinite(tasa) ? tasa : ""}
              onChange={(e) => setTasa(e.target.valueAsNumber)}
              aria-describedby={`${idTasa}-nota`}
              className="cifras w-24 rounded-md border border-cantera bg-transparent px-3 py-2"
            />
            <span>%</span>
          </div>
          <p id={`${idTasa}-nota`} className="mt-2 text-[14px] text-tinta-suave">
            {tasaValida
              ? `${TASA_REFERENCIA} % es una tasa fija común en bancos; pon la que te ofrezcan.`
              : "Escribe una tasa entre 1 y 30 %."}
          </p>
        </div>
      </div>

      <div>
        <p className="text-[15px] text-tinta-suave">Pago mensual estimado</p>
        <p className="cifras semiancho mt-1 text-4xl font-semibold" aria-live="polite">
          {pago === null ? "—" : pesos.format(pago)}
        </p>
        <dl className="cifras mt-5 text-[15px]">
          <Fila etiqueta="Crédito" valor={pesos.format(credito)} />
          <Fila etiqueta="Enganche" valor={pesos.format(enganche)} />
          <Fila etiqueta="Gastos de escrituración, aprox." valor={pesos.format(gastos)} />
          <Fila etiqueta="Necesitas para empezar" valor={pesos.format(enganche + gastos)} fuerte />
          {pago !== null && (
            <Fila
              etiqueta="Ingreso mensual que suelen pedir"
              valor={pesos.format(pago / PARTE_DEL_INGRESO)}
            />
          )}
        </dl>
        <p className="mt-3 text-[14px] text-tinta-suave">
          Estimación sin seguros ni comisiones del banco. ¿Vas con Infonavit o Fovissste? Escríbenos con tu
          precalificación y lo calculamos contigo.
        </p>
      </div>
    </div>
  );
}

/** En renta: lo que se paga al firmar y lo que suelen pedir de ingreso. */
export function CostoDeEntrada({ renta }: { renta: number }) {
  return (
    <dl className="cifras max-w-md text-[15px]">
      <Fila etiqueta="Primer mes" valor={pesos.format(renta)} />
      <Fila etiqueta="Depósito, un mes" valor={pesos.format(renta)} />
      <Fila etiqueta="Pagas al firmar" valor={pesos.format(renta * 2)} fuerte />
      <Fila etiqueta="Ingreso mensual que suelen pedir" valor={pesos.format(renta * 3)} />
    </dl>
  );
}
