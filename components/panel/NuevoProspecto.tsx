"use client";

import { useId, useState } from "react";
import { titulo } from "@/lib/formato";
import { registrarProspecto } from "@/lib/panel/almacen";
import { INTERESES, type Interes, type Origen } from "@/lib/panel/datos";
import { PROPIEDADES } from "@/lib/propiedades";

const ORIGENES_MANUALES: { valor: Origen; nombre: string }[] = [
  { valor: "whatsapp", nombre: "WhatsApp" },
  { valor: "portal", nombre: "Portal inmobiliario" },
  { valor: "referido", nombre: "Recomendación" },
];

const campo = "mt-1 w-full rounded-lg border border-cantera bg-cal px-3 py-2";

/** Dar de alta a alguien que llegó por WhatsApp, un portal o una recomendación. */
export function NuevoProspecto({ alGuardar }: { alGuardar: (id: string) => void }) {
  const id = useId();
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  const [interes, setInteres] = useState<Interes>("comprar");
  const [origen, setOrigen] = useState<Origen>("whatsapp");
  const [propiedad, setPropiedad] = useState("");
  const [presupuesto, setPresupuesto] = useState("");
  const [nota, setNota] = useState("");
  const digitos = telefono.replace(/\D/g, "");
  const telefonoValido = digitos.length === 10;
  const [intentado, setIntentado] = useState(false);

  const propiedades = PROPIEDADES.filter((p) =>
    interes === "comprar" ? p.operacion === "venta" : interes === "rentar" ? p.operacion === "renta" : false,
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        setIntentado(true);
        if (!nombre.trim() || !telefonoValido) return;
        const nuevo = registrarProspecto({
          nombre,
          telefono: `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}`,
          interes,
          origen,
          propiedad: propiedad || null,
          presupuesto: Number(presupuesto.replace(/\D/g, "")) || null,
          mensaje:
            nota.trim() ||
            `Alta manual: llegó por ${ORIGENES_MANUALES.find((o) => o.valor === origen)!.nombre}.`,
        });
        alGuardar(nuevo);
      }}
    >
      <h2 className="semiancho text-3xl font-semibold">Nuevo prospecto</h2>
      <p className="mt-1 text-tinta-suave">
        Los que llegan por el sitio se dan de alta solos. Aquí van los de WhatsApp, portales y
        recomendaciones.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="sm:col-span-2">
          <span className="block text-[14px] text-tinta-suave">Nombre</span>
          <input
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            autoComplete="off"
            aria-invalid={intentado && !nombre.trim()}
            aria-describedby={intentado && !nombre.trim() ? `${id}-nombre` : undefined}
            className={campo}
          />
          {intentado && !nombre.trim() && (
            <span id={`${id}-nombre`} className="mt-1 block text-[14px] text-bugambilia-oscura">
              Escribe su nombre.
            </span>
          )}
        </label>
        <label>
          <span className="block text-[14px] text-tinta-suave">Teléfono, 10 dígitos</span>
          <input
            type="tel"
            inputMode="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="662 000 0000"
            aria-invalid={intentado && !telefonoValido}
            aria-describedby={intentado && !telefonoValido ? `${id}-tel` : undefined}
            className={`cifras ${campo}`}
          />
          {intentado && !telefonoValido && (
            <span id={`${id}-tel`} className="mt-1 block text-[14px] text-bugambilia-oscura">
              Deben ser 10 dígitos.
            </span>
          )}
        </label>
        <label>
          <span className="block text-[14px] text-tinta-suave">Cómo llegó</span>
          <select value={origen} onChange={(e) => setOrigen(e.target.value as Origen)} className={campo}>
            {ORIGENES_MANUALES.map((o) => (
              <option key={o.valor} value={o.valor}>
                {o.nombre}
              </option>
            ))}
          </select>
        </label>
        <fieldset className="sm:col-span-2">
          <legend className="text-[14px] text-tinta-suave">Quiere</legend>
          <div className="mt-1 flex gap-1.5">
            {(Object.keys(INTERESES) as Interes[]).map((i) => (
              <label key={i} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-interes`}
                  className="peer sr-only"
                  checked={interes === i}
                  onChange={() => {
                    setInteres(i);
                    setPropiedad("");
                  }}
                />
                <span
                  className={`block rounded-full border px-4 py-1.5 peer-focus-visible:outline-2 peer-focus-visible:outline-palo-oscuro ${
                    interes === i ? "border-tinta bg-tinta text-cal" : "border-cantera"
                  }`}
                >
                  {INTERESES[i]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>
        {interes !== "vender" && (
          <label className="sm:col-span-2">
            <span className="block text-[14px] text-tinta-suave">Preguntó por</span>
            <select value={propiedad} onChange={(e) => setPropiedad(e.target.value)} className={campo}>
              <option value="">Ninguna en particular</option>
              {propiedades.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {titulo(p)} · {p.folio}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="sm:col-span-2">
          <span className="block text-[14px] text-tinta-suave">
            {interes === "vender" ? "Cuánto cree que vale" : "Presupuesto"}, en pesos
          </span>
          <input
            inputMode="numeric"
            value={presupuesto}
            onChange={(e) => setPresupuesto(e.target.value)}
            placeholder={interes === "rentar" ? "25,000 al mes" : "4,500,000"}
            className={`cifras ${campo}`}
          />
        </label>
        <label className="sm:col-span-2">
          <span className="block text-[14px] text-tinta-suave">Nota</span>
          <textarea
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            rows={3}
            placeholder="Qué busca, para cuándo, cómo paga…"
            className={campo}
          />
        </label>
      </div>
      <button
        type="submit"
        className="mt-6 rounded-full bg-tinta px-7 py-3 font-medium text-cal hover:bg-palo-oscuro"
      >
        Dar de alta
      </button>
    </form>
  );
}
