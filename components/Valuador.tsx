"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Campo } from "@/components/Campo";
import { precio } from "@/lib/formato";
import {
  CamposContacto,
  Enviado,
  abrirWhatsApp,
  contactoValido,
  telefonoBonito,
  type Contacto,
} from "@/components/DatosContacto";
import { enlaceWhatsApp } from "@/lib/negocio";
import { registrarProspecto } from "@/lib/panel/almacen";
import { COLONIAS, PROPIEDADES, coloniaPorSlug } from "@/lib/propiedades";
import {
  ANTIGUEDADES,
  DATOS_INICIALES,
  ESTADOS,
  MARGEN,
  METROS,
  estimar,
  type Antiguedad,
  type DatosCasa,
  type Estado,
} from "@/lib/valuacion";

const pesos = (n: number) => precio(n, "venta");

function Interruptor({
  etiqueta,
  activo,
  onChange,
}: {
  etiqueta: string;
  activo: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="cursor-pointer">
      <input
        type="checkbox"
        className="peer sr-only"
        checked={activo}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        className={`block rounded-full border px-4 py-2 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${activo ? "border-palo-oscuro bg-palo-oscuro text-cal" : "border-cantera"}`}
      >
        {etiqueta}
      </span>
    </label>
  );
}

export function Valuador() {
  const [d, setD] = useState<DatosCasa>(DATOS_INICIALES);
  const cambiar = (parcial: Partial<DatosCasa>) => {
    setD((v) => ({ ...v, ...parcial }));
    setEnviado(null);
  };
  const [contacto, setContacto] = useState<Contacto>({ nombre: "", telefono: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviado, setEnviado] = useState<{ id: string; url: string } | null>(null);
  const idResultado = useId();

  const colonia = coloniaPorSlug(d.colonia)!;
  const e = estimar(d);
  const antiguedad = ANTIGUEDADES.find((a) => a.valor === d.antiguedad)!;
  const estado = ESTADOS.find((x) => x.valor === d.estado)!;
  const cerca = PROPIEDADES.filter(
    (p) => p.colonia === d.colonia && p.tipo === "casa" && p.operacion === "venta" && p.construccion,
  );

  const extras = [d.alberca && "con alberca", d.paneles && "con paneles solares"].filter(Boolean);
  const mensaje =
    `Hola, soy ${contacto.nombre.trim() || "…"}. Quiero vender mi casa en ${colonia.nombre}: ${d.metros} m² construidos, ` +
    `${antiguedad.texto}, ${estado.texto}${extras.length ? `, ${extras.join(" y ")}` : ""}. ` +
    `Su calculadora me dio entre ${pesos(e.bajo)} y ${pesos(e.alto)}. ¿Pueden venir a verla?`;

  return (
    <div>
      <p className="semiancho text-[clamp(1.6rem,4.4vw,3.2rem)] leading-[1.22] font-normal tracking-[-0.01em] text-balance">
        Tengo una casa en{" "}
        <Campo
          etiqueta="Colonia"
          valor={d.colonia}
          opciones={COLONIAS.map((c) => ({ valor: c.slug, texto: c.nombre }))}
          onChange={(v) => cambiar({ colonia: v })}
        />{" "}
        de{" "}
        <Campo
          etiqueta="Metros construidos"
          valor={String(d.metros)}
          opciones={METROS.map((m) => ({ valor: String(m), texto: `${m} m²` }))}
          onChange={(v) => cambiar({ metros: Number(v) })}
        />{" "}
        construidos,{" "}
        <span className="whitespace-nowrap">
          <Campo
            etiqueta="Antigüedad"
            valor={d.antiguedad}
            opciones={ANTIGUEDADES.map((a) => ({ valor: a.valor, texto: a.texto }))}
            onChange={(v) => cambiar({ antiguedad: v as Antiguedad })}
          />
          ,
        </span>{" "}
        <span className="whitespace-nowrap">
          <Campo
            etiqueta="Estado"
            valor={d.estado}
            opciones={ESTADOS.map((x) => ({ valor: x.valor, texto: x.texto }))}
            onChange={(v) => cambiar({ estado: v as Estado })}
          />
          .
        </span>
      </p>

      <fieldset className="mt-8 flex flex-wrap gap-2 text-[15px]">
        <legend className="mb-3 text-tinta-suave">Además tiene</legend>
        <Interruptor etiqueta="Alberca" activo={d.alberca} onChange={(v) => cambiar({ alberca: v })} />
        <Interruptor
          etiqueta="Paneles solares"
          activo={d.paneles}
          onChange={(v) => cambiar({ paneles: v })}
        />
      </fieldset>

      <section
        aria-labelledby={idResultado}
        className="mt-12 grid gap-10 border-t border-cantera pt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
      >
        <div>
          <h2 id={idResultado} className="text-[15px] text-tinta-suave">
            Se podría vender entre
          </h2>
          <p
            className="cifras semiancho mt-2 text-[clamp(2rem,5vw,3.25rem)] leading-tight font-semibold text-bugambilia"
            aria-live="polite"
          >
            <span className="whitespace-nowrap">{pesos(e.bajo)}</span>{" "}
            <span className="font-normal text-tinta-suave">y</span>{" "}
            <span className="whitespace-nowrap">{pesos(e.alto)}</span>
          </p>
          <p className="mt-4 max-w-xl text-tinta-suave">
            Es una estimación con precios de la colonia, no un avalúo. Para darte un precio firme vamos a
            verla, sin costo, y la comparamos con lo que se ha vendido cerca.
          </p>
          <form
            noValidate
            className="mt-7 max-w-xl"
            onSubmit={(ev) => {
              ev.preventDefault();
              setIntentado(true);
              if (!contactoValido(contacto)) return;
              const url = enlaceWhatsApp(mensaje);
              const id = registrarProspecto({
                nombre: contacto.nombre.trim(),
                telefono: telefonoBonito(contacto.telefono.replace(/\D/g, "")),
                interes: "vender",
                origen: "valuador",
                propiedad: null,
                presupuesto: Math.round((e.bajo + e.alto) / 2),
                mensaje:
                  `Usó el valuador: casa en ${colonia.nombre}, ${d.metros} m², ${antiguedad.texto}, ` +
                  `${estado.texto}${extras.length ? `, ${extras.join(" y ")}` : ""}. ` +
                  `Estimado entre ${pesos(e.bajo)} y ${pesos(e.alto)}.`,
              });
              setEnviado({ id, url });
              abrirWhatsApp(url);
            }}
          >
            {enviado ? (
              <Enviado
                titulo={`Listo, ${contacto.nombre.trim().split(" ")[0]}`}
                texto="Un asesor te escribe por WhatsApp para quedar el día de la visita. No cuesta."
                whatsapp={enviado.url}
                prospecto={enviado.id}
                otraVez={() => setEnviado(null)}
              />
            ) : (
              <>
                <p className="font-semibold">¿Quieres un precio firme? Vamos a verla sin costo.</p>
                <div className="mt-3">
                  <CamposContacto valor={contacto} onChange={setContacto} intentado={intentado} ancho />
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <button
                    type="submit"
                    className="inline-block rounded-full bg-bugambilia px-7 py-3.5 text-lg font-medium text-white hover:bg-bugambilia-oscura"
                  >
                    Que la vayan a ver
                  </button>
                  <span className="text-[15px] text-tinta-suave">
                    Se abre WhatsApp con los datos de tu casa ya puestos.
                  </span>
                </div>
              </>
            )}
          </form>
        </div>

        <div>
          <h3 className="font-semibold">Cómo lo calculamos</h3>
          <dl className="cifras mt-3 text-[15px]">
            <Fila
              etiqueta={`Referencia en ${colonia.nombre}`}
              valor={`${pesos(colonia.m2Referencia)} por m²`}
            />
            <Fila etiqueta="Antigüedad" valor={porcentaje(antiguedad.factor)} />
            <Fila etiqueta="Estado" valor={porcentaje(estado.factor)} />
            <Fila etiqueta="Alberca" valor={d.alberca ? "+4%" : "Sin ajuste"} />
            <Fila etiqueta="Paneles solares" valor={d.paneles ? "+2%" : "Sin ajuste"} />
            <Fila etiqueta="Tu casa" valor={`${pesos(e.porM2)} por m²`} fuerte />
          </dl>
          <p className="mt-3 text-[14px] text-tinta-suave">
            Las casas chicas suelen venderse un poco más caras por m² y las grandes un poco más baratas; el
            rango deja {Math.round(MARGEN * 100)}% hacia cada lado.
          </p>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="en-venta-cerca">
        <h2 id="en-venta-cerca" className="semiancho text-xl font-semibold">
          En venta en {colonia.nombre}
        </h2>
        {cerca.length ? (
          <ul className="mt-4 max-w-3xl">
            {cerca.map((p) => (
              <li key={p.slug} className="border-t border-cantera">
                <Link
                  href={`/propiedades/${p.slug}`}
                  className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-3"
                >
                  <span className="group-hover:underline underline-offset-4">
                    {p.construccion} m², {p.recamaras} rec.
                    {p.antiguedad != null ? `, ${p.antiguedad} años` : ""}
                  </span>
                  <span className="cifras text-tinta-suave">
                    <span className="font-medium text-tinta">{pesos(p.precio)}</span>,{" "}
                    {pesos(Math.round(p.precio / p.construccion!))} por m²
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 max-w-xl text-tinta-suave">
            Ahora no tenemos casas en venta en {colonia.nombre}. La referencia viene de ventas recientes en la
            zona.
          </p>
        )}
      </section>
    </div>
  );
}

function porcentaje(factor: number) {
  const p = Math.round((factor - 1) * 100);
  return p === 0 ? "Sin ajuste" : `${p > 0 ? "+" : "−"}${Math.abs(p)}%`;
}

function Fila({ etiqueta, valor, fuerte }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-cantera py-2.5">
      <dt className="text-tinta-suave">{etiqueta}</dt>
      <dd className={fuerte ? "font-semibold" : "font-medium"}>{valor}</dd>
    </div>
  );
}
