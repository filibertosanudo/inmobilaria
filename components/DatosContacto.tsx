"use client";

import Link from "next/link";
import { useId } from "react";

/**
 * Nombre y WhatsApp de quien pide algo en el sitio. Con esto el asesor puede
 * escribirle aunque nunca mande el mensaje que se le abre: es lo que convierte
 * una visita al sitio en un prospecto.
 */

export type Contacto = { nombre: string; telefono: string };

/** "6621234567" → "662 123 4567" */
export function telefonoBonito(digitos: string): string {
  return `${digitos.slice(0, 3)} ${digitos.slice(3, 6)} ${digitos.slice(6)}`;
}

const campo =
  "mt-1 w-full rounded-xl border border-cantera bg-cal px-3 py-2.5 aria-[invalid=true]:border-bugambilia";

export function CamposContacto({
  valor,
  onChange,
  intentado,
  ancho = false,
}: {
  valor: Contacto;
  onChange: (c: Contacto) => void;
  intentado: boolean;
  /** En una columna ancha los dos campos van lado a lado también en la computadora. */
  ancho?: boolean;
}) {
  const id = useId();
  const faltaNombre = intentado && !valor.nombre.trim();
  const faltaTelefono = intentado && valor.telefono.replace(/\D/g, "").length !== 10;
  return (
    <div className={`grid gap-3 sm:grid-cols-2 ${ancho ? "" : "lg:grid-cols-1"}`}>
      <div>
        <label htmlFor={`${id}-nombre`} className="text-[15px] text-tinta-suave">
          Tu nombre
        </label>
        <input
          id={`${id}-nombre`}
          value={valor.nombre}
          onChange={(e) => onChange({ ...valor, nombre: e.target.value })}
          autoComplete="name"
          aria-invalid={faltaNombre}
          aria-describedby={faltaNombre ? `${id}-nombre-error` : undefined}
          className={campo}
        />
        {faltaNombre && (
          <p id={`${id}-nombre-error`} className="mt-1 text-[14px] text-bugambilia-oscura">
            Escribe tu nombre para saber por quién preguntar.
          </p>
        )}
      </div>
      <div>
        <label htmlFor={`${id}-tel`} className="text-[15px] text-tinta-suave">
          Tu WhatsApp
        </label>
        <input
          id={`${id}-tel`}
          type="tel"
          inputMode="tel"
          value={valor.telefono}
          onChange={(e) => onChange({ ...valor, telefono: e.target.value })}
          autoComplete="tel-national"
          placeholder="662 123 4567"
          aria-invalid={faltaTelefono}
          aria-describedby={faltaTelefono ? `${id}-tel-error` : undefined}
          className={`cifras ${campo}`}
        />
        {faltaTelefono && (
          <p id={`${id}-tel-error`} className="mt-1 text-[14px] text-bugambilia-oscura">
            Son 10 dígitos, como 662 123 4567.
          </p>
        )}
      </div>
    </div>
  );
}

export function contactoValido(c: Contacto): boolean {
  return Boolean(c.nombre.trim()) && c.telefono.replace(/\D/g, "").length === 10;
}

/** Abre WhatsApp en otra pestaña (en el celular, la app). */
export function abrirWhatsApp(url: string) {
  window.open(url, "_blank", "noopener");
}

/**
 * Lo que ve quien acaba de pedir algo: la confirmación y, como es una demo,
 * el enlace para verse llegar al panel de los asesores.
 */
export function Enviado({
  titulo,
  texto,
  whatsapp,
  prospecto,
  otraVez,
}: {
  titulo: string;
  texto: string;
  whatsapp: string;
  prospecto: string;
  otraVez: () => void;
}) {
  return (
    <div className="rounded-2xl border border-palo-oscuro bg-cal p-5" role="status">
      <p className="text-lg font-semibold">{titulo}</p>
      <p className="mt-1 text-tinta-suave">{texto}</p>
      <p className="mt-3 text-[15px]">
        ¿No se abrió?{" "}
        <a href={whatsapp} className="font-medium text-palo-oscuro underline underline-offset-2">
          Abrir WhatsApp
        </a>
        <span className="text-tinta-suave"> · </span>
        <button type="button" onClick={otraVez} className="text-tinta-suave underline underline-offset-2">
          Cambiar
        </button>
      </p>
      <div className="mt-4 rounded-xl bg-cal-oscura p-3 text-[14px]">
        <span className="font-medium">Demo:</span> así le llega a la inmobiliaria.{" "}
        <Link
          href={`/panel/prospectos#${prospecto}`}
          className="font-medium text-palo-oscuro underline underline-offset-2"
        >
          Verte en el panel de asesores
        </Link>
      </div>
    </div>
  );
}
