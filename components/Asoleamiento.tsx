"use client";

import { useId, useState } from "react";
import type { Orientacion } from "@/lib/propiedades";
import {
  DIA_DE_EPOCA,
  RUMBO,
  hora,
  leDaElSol,
  luzDelDia,
  posicionSol,
  puntoCardinal,
  rumbosDeLados,
  tramosDeSol,
  type Epoca,
  type Lado,
  type Tramo,
} from "@/lib/sol";

/**
 * Cómo le pega el sol a la casa: la trayectoria del sol en el día elegido,
 * vista desde arriba con la calle abajo, y qué lados reciben sol a cada hora.
 * En Hermosillo es lo que más pregunta quien compra.
 */

const EPOCAS: { valor: Epoca; etiqueta: string; nombre: string }[] = [
  { valor: "junio", etiqueta: "Junio", nombre: "en junio" },
  { valor: "equinoccio", etiqueta: "Marzo y sept.", nombre: "en marzo y septiembre" },
  { valor: "diciembre", etiqueta: "Diciembre", nombre: "en diciembre" },
];

const NOMBRE_LADO: Record<Lado, string> = {
  frente: "Frente",
  fondo: "Fondo y patio",
  izquierdo: "Lado izquierdo",
  derecho: "Lado derecho",
};

const ORDEN_LADOS: Lado[] = ["frente", "fondo", "izquierdo", "derecho"];

// Lienzo del diagrama: el círculo es el horizonte; el centro, lo más alto.
const T = 400;
const C = T / 2;
const R = 168;

function textoTramos(tramos: Tramo[]): string {
  if (tramos.length === 0) return "No le da el sol directo";
  return tramos.map((t) => `de ${hora(t.desde)} a ${hora(t.hasta)}`).join(" y ");
}

export function Asoleamiento({
  frente,
  fondo,
  orientacion,
}: {
  frente: number;
  fondo: number;
  orientacion: Orientacion;
}) {
  const [epoca, setEpoca] = useState<Epoca>("junio");
  const [minutos, setMinutos] = useState(16 * 60);
  const idHora = useId();

  const dia = DIA_DE_EPOCA[epoca];
  const sol = posicionSol(dia, minutos);
  const deDia = sol.altura > 0;
  const lados = rumbosDeLados(orientacion);
  const luz = luzDelDia(dia);
  const nombreEpoca = EPOCAS.find((e) => e.valor === epoca)!.nombre;

  // Rumbo → dirección en pantalla, con la fachada (la calle) abajo.
  const giro = 180 - RUMBO[orientacion];
  const enPantalla = (rumbo: number, distancia: number) => {
    const a = ((rumbo + giro) * Math.PI) / 180;
    return { x: C + distancia * Math.sin(a), y: C - distancia * Math.cos(a) };
  };
  const radioDeAltura = (altura: number) => R * (1 - Math.max(0, altura) / 90);

  // Trayectoria del día, cada 10 minutos mientras el sol está arriba.
  const trayectoria: string[] = [];
  for (let m = 0; m <= 24 * 60; m += 10) {
    const p = posicionSol(dia, m);
    if (p.altura > 0) {
      const { x, y } = enPantalla(p.azimut, radioDeAltura(p.altura));
      trayectoria.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    }
  }

  // El lote y la casa, a escala, dentro del círculo.
  const escala = (1.08 * R) / Math.hypot(frente, fondo);
  const lw = frente * escala;
  const lh = fondo * escala;
  const lx = C - lw / 2;
  const ly = C - lh / 2;
  // La casa: 3 m de jardín al frente, el patio atrás, medio metro a los lados.
  const retiroFrente = 3 * escala;
  const retiroFondo = Math.max(3, fondo * 0.3) * escala;
  const retiroLado = 0.5 * escala;
  const casa = {
    x: lx + retiroLado,
    y: ly + retiroFondo,
    w: lw - 2 * retiroLado,
    h: lh - retiroFondo - retiroFrente,
  };
  const paredes: Record<Lado, [number, number, number, number]> = {
    frente: [casa.x, casa.y + casa.h, casa.x + casa.w, casa.y + casa.h],
    fondo: [casa.x, casa.y, casa.x + casa.w, casa.y],
    // Visto desde la calle (abajo), la izquierda de quien mira queda a la izquierda.
    izquierdo: [casa.x, casa.y, casa.x, casa.y + casa.h],
    derecho: [casa.x + casa.w, casa.y, casa.x + casa.w, casa.y + casa.h],
  };

  const posSol = enPantalla(sol.azimut, radioDeAltura(sol.altura));
  const cardinales = [
    { letra: "N", rumbo: 0 },
    { letra: "E", rumbo: 90 },
    { letra: "S", rumbo: 180 },
    { letra: "O", rumbo: 270 },
  ];

  const lectura = deDia
    ? `A las ${hora(minutos)} ${nombreEpoca}, el sol está al ${puntoCardinal(sol.azimut)}, a ${Math.round(sol.altura)}° sobre el horizonte.`
    : minutos < luz.desde
      ? `A las ${hora(minutos)} todavía no sale el sol: ${nombreEpoca} sale a las ${hora(luz.desde)}.`
      : `A las ${hora(minutos)} ya no hay sol: ${nombreEpoca} se mete a las ${hora(luz.hasta)}.`;

  return (
    <div className="grid items-start gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <svg
        viewBox={`0 0 ${T} ${T}`}
        className="w-full max-w-[420px]"
        role="img"
        aria-label={`Vista desde arriba de la casa con la calle abajo. ${lectura}`}
      >
        <circle cx={C} cy={C} r={R} className="fill-cal-oscura stroke-cantera" strokeWidth={1} />
        {cardinales.map((c) => {
          const p = enPantalla(c.rumbo, R + 18);
          return (
            <text
              key={c.letra}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="central"
              className={`text-[13px] ${c.letra === "N" ? "fill-tinta font-semibold" : "fill-tinta-suave"}`}
            >
              {c.letra}
            </text>
          );
        })}

        {/* La trayectoria del sol en el día elegido */}
        <polyline
          points={trayectoria.join(" ")}
          fill="none"
          className="stroke-sol"
          strokeWidth={1.5}
          strokeDasharray="2 5"
          strokeLinecap="round"
        />

        {/* El lote, la calle y la casa */}
        <rect
          x={lx}
          y={ly}
          width={lw}
          height={lh}
          fill="none"
          className="stroke-palo"
          strokeWidth={1.25}
          strokeDasharray="5 4"
        />
        <line
          x1={lx - 14}
          y1={ly + lh + 12}
          x2={lx + lw + 14}
          y2={ly + lh + 12}
          className="stroke-cantera"
          strokeWidth={6}
        />
        <text x={C} y={ly + lh + 30} textAnchor="middle" className="fill-tinta-suave text-[12px]">
          Calle
        </text>
        <rect
          x={casa.x}
          y={casa.y}
          width={casa.w}
          height={casa.h}
          className="fill-cal stroke-tinta-suave"
          strokeWidth={1}
        />
        {ORDEN_LADOS.map((lado) => {
          if (!leDaElSol(sol, lados[lado])) return null;
          const [x1, y1, x2, y2] = paredes[lado];
          return (
            <line
              key={lado}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              className="stroke-sol"
              strokeWidth={5}
              strokeLinecap="round"
            />
          );
        })}

        {/* El sol y la dirección de su luz */}
        {deDia && (
          <>
            <line
              x1={posSol.x}
              y1={posSol.y}
              x2={C}
              y2={C}
              className="stroke-sol"
              strokeWidth={1}
              opacity={0.5}
            />
            <circle cx={posSol.x} cy={posSol.y} r={11} className="fill-sol" />
          </>
        )}
      </svg>

      <div>
        <fieldset>
          <legend className="text-[15px] text-tinta-suave">Época del año</legend>
          <div className="mt-2 inline-flex overflow-hidden rounded-full border border-cantera">
            {EPOCAS.map((e) => (
              <label key={e.valor} className="cursor-pointer">
                <input
                  type="radio"
                  name="epoca"
                  className="peer sr-only"
                  checked={epoca === e.valor}
                  onChange={() => setEpoca(e.valor)}
                />
                <span
                  className={`block px-4 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${epoca === e.valor ? "bg-tinta text-cal" : ""}`}
                >
                  {e.etiqueta}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="mt-6">
          <div className="flex items-baseline justify-between gap-4">
            <label htmlFor={idHora} className="text-[15px] text-tinta-suave">
              Hora
            </label>
            <output htmlFor={idHora} className="cifras semiancho text-2xl font-semibold">
              {hora(minutos)}
            </output>
          </div>
          <input
            id={idHora}
            type="range"
            min={5 * 60}
            max={20 * 60 + 30}
            step={10}
            value={minutos}
            onChange={(e) => setMinutos(Number(e.target.value))}
            aria-valuetext={hora(minutos)}
            className="mt-3 w-full accent-palo-oscuro"
          />
        </div>

        <p className="mt-5 min-h-[3.2em] leading-relaxed" aria-live="polite">
          {lectura}
        </p>

        <dl className="cifras mt-4">
          {ORDEN_LADOS.map((lado) => {
            const pegaAhora = leDaElSol(sol, lados[lado]);
            return (
              <div key={lado} className="border-t border-cantera py-3">
                <dt className={`flex items-center gap-3 ${pegaAhora ? "font-semibold" : "font-medium"}`}>
                  <span
                    aria-hidden="true"
                    className={`size-2.5 shrink-0 rounded-full ${pegaAhora ? "bg-sol" : "bg-cantera"}`}
                  />
                  <span>
                    {NOMBRE_LADO[lado]}, al {puntoCardinal(lados[lado])}
                    {pegaAhora && <span className="sr-only"> (le da el sol a esta hora)</span>}
                  </span>
                </dt>
                <dd className="pl-[1.375rem] text-[15px] text-tinta-suave">
                  {textoTramos(tramosDeSol(dia, lados[lado]))}
                </dd>
              </div>
            );
          })}
        </dl>
        <p className="mt-3 text-[14px] text-tinta-suave">
          Izquierda y derecha, viendo la fachada desde la calle. Horas de {nombreEpoca.replace("en ", "")},
          sin contar la sombra de árboles o casas vecinas.
        </p>
      </div>
    </div>
  );
}
