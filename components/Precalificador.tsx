"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { Campo } from "@/components/Campo";
import {
  CamposContacto,
  Enviado,
  abrirWhatsApp,
  contactoValido,
  telefonoBonito,
  type Contacto,
} from "@/components/DatosContacto";
import { TarjetaPropiedad } from "@/components/TarjetaPropiedad";
import { urlBusqueda, FILTROS_INICIALES } from "@/lib/busqueda";
import { alcance, GASTOS_ESCRITURACION, PARTE_DEL_INGRESO, TASA_REFERENCIA } from "@/lib/credito";
import { precio } from "@/lib/formato";
import { enlaceWhatsApp } from "@/lib/negocio";
import { registrarProspecto } from "@/lib/panel/almacen";
import { PROPIEDADES } from "@/lib/propiedades";

const pesos = (n: number) => precio(Math.round(n), "venta");
const opciones = (valores: number[], texto: (n: number) => string) =>
  valores.map((v) => ({ valor: String(v), texto: texto(v) }));

const INGRESOS = [15_000, 20_000, 25_000, 30_000, 40_000, 50_000, 60_000, 80_000, 100_000, 150_000];
const AHORROS = [100_000, 200_000, 300_000, 500_000, 750_000, 1_000_000, 1_500_000, 2_000_000, 3_000_000];
const INFONAVIT = [0, 50_000, 100_000, 200_000, 300_000];
const PLAZOS = [15, 20];

/** "$300 mil", "$1.5 millones": como se dice en voz alta. */
function corto(n: number): string {
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `$${m.toLocaleString("es-MX", { maximumFractionDigits: 1 })} ${m === 1 ? "millón" : "millones"}`;
  }
  return `$${(n / 1000).toLocaleString("es-MX")} mil`;
}

/**
 * ¿Hasta cuánto me alcanza? La pregunta antes de buscar: con lo que gana y lo
 * que tiene ahorrado, el precio tope de una casa, las que ya entran en ese
 * precio y un asesor que le ayuda a sacar el crédito.
 */
export function Precalificador() {
  const [ingreso, setIngreso] = useState(60_000);
  const [ahorro, setAhorro] = useState(1_500_000);
  const [infonavit, setInfonavit] = useState(0);
  const [anios, setAnios] = useState(20);
  const [contacto, setContacto] = useState<Contacto>({ nombre: "", telefono: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviado, setEnviado] = useState<{ id: string; url: string } | null>(null);
  const idResultado = useId();

  const a = alcance(ingreso, ahorro + infonavit, anios);
  const alcanzan = PROPIEDADES.filter(
    (p) => p.operacion === "venta" && p.tipo === "casa" && p.precio <= a.precio,
  ).sort((x, y) => y.precio - x.precio);
  const verTodas = urlBusqueda({ ...FILTROS_INICIALES, max: a.precio });

  const cambia =
    <T,>(fn: (v: T) => void, convertir: (s: string) => T) =>
    (s: string) => {
      fn(convertir(s));
      setEnviado(null);
    };

  const resumen =
    `gano ${pesos(ingreso)} al mes, tengo ${pesos(ahorro)} ahorrados` +
    (infonavit ? ` y ${pesos(infonavit)} en mi subcuenta del Infonavit` : "") +
    `. Su calculadora dice que me alcanza una casa de hasta ${pesos(a.precio)} con un crédito a ${anios} años.`;

  return (
    <div>
      <p className="semiancho text-[clamp(1.6rem,4.4vw,3.2rem)] leading-[1.22] font-normal tracking-[-0.01em] text-balance">
        Gano{" "}
        <Campo
          etiqueta="Ingreso mensual"
          valor={String(ingreso)}
          opciones={opciones(INGRESOS, (n) => pesos(n))}
          onChange={cambia(setIngreso, Number)}
        />{" "}
        al mes, tengo{" "}
        <Campo
          etiqueta="Ahorro para el enganche"
          valor={String(ahorro)}
          opciones={opciones(AHORROS, corto)}
          onChange={cambia(setAhorro, Number)}
        />{" "}
        ahorrados,{" "}
        <Campo
          etiqueta="Saldo en la subcuenta de vivienda del Infonavit"
          valor={String(infonavit)}
          opciones={opciones(INFONAVIT, (n) => (n ? `${corto(n)} en el Infonavit` : "nada en el Infonavit"))}
          onChange={cambia(setInfonavit, Number)}
        />{" "}
        y lo pagaría en{" "}
        <span className="whitespace-nowrap">
          <Campo
            etiqueta="Plazo del crédito"
            valor={String(anios)}
            opciones={opciones(PLAZOS, (n) => `${n} años`)}
            onChange={cambia(setAnios, Number)}
          />
          .
        </span>
      </p>

      <section
        aria-labelledby={idResultado}
        className="mt-12 grid gap-10 border-t border-cantera pt-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]"
      >
        <div>
          <h2 id={idResultado} className="text-[15px] text-tinta-suave">
            Te alcanza una casa de hasta
          </h2>
          <p
            aria-live="polite"
            className="cifras semiancho mt-2 text-[clamp(2.4rem,6vw,3.75rem)] leading-tight font-semibold text-bugambilia"
          >
            {pesos(a.precio)}
          </p>
          <p className="mt-4 max-w-xl text-tinta-suave">
            {a.limita === "ingreso"
              ? `Lo que pone el tope es la mensualidad: el banco presta lo que se paga con un tercio de lo que ganas. Si sumas el ingreso de tu pareja, el crédito crece.`
              : `Lo que pone el tope es el ahorro: el banco pide al menos 10 % de enganche, más ${Math.round(GASTOS_ESCRITURACION * 100)} % de escrituración. Tu ingreso daría para más crédito.`}
          </p>

          <form
            noValidate
            className="mt-7 max-w-xl"
            onSubmit={(ev) => {
              ev.preventDefault();
              setIntentado(true);
              if (!contactoValido(contacto)) return;
              const nombre = contacto.nombre.trim();
              const url = enlaceWhatsApp(
                `Hola, soy ${nombre}. Quiero comprar casa: ${resumen} ¿Me ayudan con el crédito?`,
              );
              const id = registrarProspecto({
                nombre,
                telefono: telefonoBonito(contacto.telefono.replace(/\D/g, "")),
                interes: "comprar",
                origen: "credito",
                propiedad: null,
                presupuesto: a.precio,
                mensaje:
                  `Usó la calculadora de crédito: gana ${pesos(ingreso)} al mes, ahorro de ${pesos(ahorro)}` +
                  (infonavit ? `, ${pesos(infonavit)} en Infonavit` : "") +
                  `. Le alcanza hasta ${pesos(a.precio)}: crédito de ${pesos(a.credito)} a ${anios} años, ` +
                  `${pesos(a.pago)} al mes. Lo limita ${a.limita === "ingreso" ? "el ingreso" : "el ahorro"}.`,
              });
              setEnviado({ id, url });
              abrirWhatsApp(url);
            }}
          >
            {enviado ? (
              <Enviado
                titulo={`Listo, ${contacto.nombre.trim().split(" ")[0]}`}
                texto="Un asesor te escribe por WhatsApp con los bancos que te conviene comparar y lo que te van a pedir. No cuesta."
                whatsapp={enviado.url}
                prospecto={enviado.id}
                otraVez={() => setEnviado(null)}
              />
            ) : (
              <>
                <p className="font-semibold">¿Te ayudamos a sacar el crédito?</p>
                <p className="mt-1 text-[15px] text-tinta-suave">
                  Comparamos bancos y Cofinavit por ti y te decimos qué papeles juntar. No cuesta: cobramos al
                  vendedor.
                </p>
                <div className="mt-3">
                  <CamposContacto valor={contacto} onChange={setContacto} intentado={intentado} ancho />
                </div>
                <button
                  type="submit"
                  className="mt-4 inline-block rounded-full bg-bugambilia px-7 py-3.5 text-lg font-medium text-white hover:bg-bugambilia-oscura"
                >
                  Que un asesor me ayude
                </button>
              </>
            )}
          </form>
        </div>

        <div>
          <h3 className="font-semibold">Cómo queda</h3>
          <dl className="cifras mt-3 text-[15px]">
            <Fila etiqueta="Crédito del banco" valor={pesos(a.credito)} />
            <Fila etiqueta={`Mensualidad a ${anios} años`} valor={pesos(a.pago)} fuerte />
            <Fila etiqueta="Enganche" valor={pesos(a.enganche)} />
            <Fila etiqueta="Escrituración, notario y avalúo" valor={pesos(a.gastos)} />
            <Fila etiqueta="Pones tú" valor={pesos(a.enganche + a.gastos)} fuerte />
          </dl>
          <p className="mt-3 text-[14px] text-tinta-suave">
            Con tasa fija de {TASA_REFERENCIA} % anual y una mensualidad de hasta{" "}
            {Math.round(PARTE_DEL_INGRESO * 100)} % de tu ingreso. Es una estimación: cada banco decide con tu
            historial.
          </p>
        </div>
      </section>

      <section className="mt-14" aria-labelledby="te-alcanzan">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="te-alcanzan" className="semiancho text-2xl font-semibold">
            {alcanzan.length === 0
              ? "Ahora no tenemos casas en ese precio"
              : alcanzan.length === 1
                ? "Una casa en venta te alcanza"
                : `${alcanzan.length} casas en venta te alcanzan`}
          </h2>
          {alcanzan.length > 3 && (
            <Link href={verTodas} className="font-medium text-palo-oscuro underline-offset-4 hover:underline">
              Verlas todas
            </Link>
          )}
        </div>
        {alcanzan.length ? (
          <ul className="mt-8 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {alcanzan.slice(0, 3).map((p) => (
              <li key={p.slug}>
                <TarjetaPropiedad p={p} sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 max-w-xl text-tinta-suave">
            Muchas se venden antes de publicarse. Déjanos tu WhatsApp arriba y te escribimos cuando entre una
            que te alcance.
          </p>
        )}
      </section>
    </div>
  );
}

function Fila({ etiqueta, valor, fuerte }: { etiqueta: string; valor: string; fuerte?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-t border-cantera py-2.5">
      <dt className="text-tinta-suave">{etiqueta}</dt>
      <dd className={fuerte ? "font-semibold" : "font-medium"}>{valor}</dd>
    </div>
  );
}
