"use client";

import { useState } from "react";
import { pagoMensual, TASA_REFERENCIA } from "@/lib/credito";
import { costoDeKwh, reciboDeJulio } from "@/lib/luz";
import type { Propiedad } from "@/lib/propiedades";

const pesos = new Intl.NumberFormat("es-MX", {
  style: "currency",
  currency: "MXN",
  maximumFractionDigits: 0,
});
const redondo = (n: number) => Math.round(n / 10) * 10;

/** Del clima de julio, lo que se gasta en promedio a lo largo del año: el calor fuerte dura unos cinco meses. */
const CLIMA_PROMEDIO = 0.45;
/** Lo que generan los paneles en promedio al año contra lo de julio. */
const PANELES_PROMEDIO = 0.85;
/** Predial en Hermosillo: alrededor de 0.1 % del valor comercial al año. */
const PREDIAL_ANUAL = 0.001;
const AGUA = 450;
const AGUA_ALBERCA = 250;
const GAS = 450;
const CUOTA_PRIVADA = 1200;
const MANTENIMIENTO_ALBERCA = 900;

type Renglon = { nombre: string; monto: number; nota: string };

/**
 * Lo que cuesta vivir en esta casa al mes, no solo lo que se paga por ella:
 * la mensualidad o la renta, y además la luz de todo el año, el agua, el gas,
 * el predial, la cuota de la privada y la alberca.
 */
export function CostoMensual({ p }: { p: Propiedad }) {
  const [conCredito, setConCredito] = useState(true);
  const venta = p.operacion === "venta";
  const alberca = p.extras.includes("alberca");
  const privada = p.extras.includes("seguridad");

  const julio = reciboDeJulio({
    construccion: p.construccion ?? 0,
    orientacion: p.orientacion,
    extras: p.extras,
    termostato: 24,
    personas: 4,
  });
  const k = julio.kwh;
  const kwhPromedio = Math.max(
    0,
    k.casa + k.clima * CLIMA_PROMEDIO + k.alberca - k.paneles * PANELES_PROMEDIO,
  );
  const luz = costoDeKwh(kwhPromedio).mensual;

  const renglones: Renglon[] = [
    venta
      ? conCredito
        ? {
            nombre: "Mensualidad del crédito",
            monto: pagoMensual(p.precio * 0.8, TASA_REFERENCIA, 20),
            nota: `20 % de enganche, ${TASA_REFERENCIA} % a 20 años`,
          }
        : { nombre: "Mensualidad", monto: 0, nota: "Pagada de contado" }
      : { nombre: "Renta", monto: p.precio, nota: "Al mes" },
    {
      nombre: "Luz",
      monto: luz,
      nota: `Promedio del año; en julio, unos ${pesos.format(redondo(julio.mensual))}`,
    },
    {
      nombre: "Agua",
      monto: AGUA + (alberca ? AGUA_ALBERCA : 0),
      nota: alberca ? "Con el relleno de la alberca" : "Familia de cuatro",
    },
    { nombre: "Gas", monto: GAS, nota: "Boiler y estufa" },
  ];
  if (venta) {
    renglones.push({
      nombre: "Predial",
      monto: (p.precio * PREDIAL_ANUAL) / 12,
      nota: `Unos ${pesos.format(redondo(p.precio * PREDIAL_ANUAL))} al año, con descuento si pagas en enero`,
    });
  }
  if (privada && venta) {
    renglones.push({
      nombre: "Cuota de la privada",
      monto: CUOTA_PRIVADA,
      nota: "Vigilancia y áreas comunes",
    });
  }
  if (alberca) {
    renglones.push({ nombre: "Alberca", monto: MANTENIMIENTO_ALBERCA, nota: "Químicos y limpieza" });
  }
  // De contado no hay mensualidad: el renglón se quita en vez de quedar en cero.
  const visibles = renglones.filter((r) => r.monto > 0);
  const total = visibles.reduce((a, r) => a + r.monto, 0);
  const mayor = Math.max(...visibles.map((r) => r.monto));

  return (
    <div className="grid gap-10 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
      <div>
        <p className="text-[15px] text-tinta-suave">Vivir aquí cuesta al mes</p>
        <p className="cifras semiancho mt-1 text-4xl font-semibold text-bugambilia" aria-live="polite">
          {pesos.format(redondo(total))}
        </p>
        {venta && (
          <fieldset className="mt-6">
            <legend className="text-[15px] text-tinta-suave">La compras</legend>
            <div className="mt-2 inline-flex overflow-hidden rounded-full border border-cantera">
              {[
                { valor: true, texto: "Con crédito" },
                { valor: false, texto: "De contado" },
              ].map((o) => (
                <label key={o.texto} className="cursor-pointer">
                  <input
                    type="radio"
                    name="como-compras"
                    className="peer sr-only"
                    checked={conCredito === o.valor}
                    onChange={() => setConCredito(o.valor)}
                  />
                  <span
                    className={`block px-4 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${conCredito === o.valor ? "bg-tinta text-cal" : ""}`}
                  >
                    {o.texto}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        <p className="mt-6 text-[14px] text-tinta-suave">
          Estimado para una familia de cuatro con el clima a 24 °C. Lo que más cambia entre una casa y otra es
          la luz: depende de hacia dónde mira y de si tiene paneles.
        </p>
      </div>

      <dl className="cifras text-[15px]">
        {visibles.map((r) => (
          <div key={r.nombre} className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-cantera py-3">
            <dt>
              <span className="font-medium">{r.nombre}</span>
              <span className="block text-[14px] text-tinta-suave">{r.nota}</span>
            </dt>
            <dd className="text-right font-medium">{pesos.format(redondo(r.monto))}</dd>
            <div aria-hidden className="col-span-2 mt-2 h-1.5 rounded-full bg-cal-oscura">
              <div
                className="h-full rounded-full bg-palo transition-[width] duration-300 motion-reduce:transition-none"
                style={{ width: `${mayor ? Math.max(1, (r.monto / mayor) * 100) : 0}%` }}
              />
            </div>
          </div>
        ))}
        <div className="flex justify-between gap-4 border-t-2 border-tinta py-3 font-semibold">
          <dt>Total al mes</dt>
          <dd>{pesos.format(redondo(total))}</dd>
        </div>
      </dl>
    </div>
  );
}
