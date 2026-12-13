"use client";

import { useState } from "react";
import {
  CamposContacto,
  Enviado,
  abrirWhatsApp,
  contactoValido,
  telefonoBonito,
  type Contacto,
} from "@/components/DatosContacto";
import { describir, urlBusqueda, type Filtros } from "@/lib/busqueda";
import { enlaceWhatsApp } from "@/lib/negocio";
import { registrarProspecto } from "@/lib/panel/almacen";

/**
 * "Te avisamos cuando entre una así": quien no encontró lo que busca deja su
 * WhatsApp y la búsqueda queda guardada para el asesor. Sin resultados es lo
 * más importante de la página; con resultados, una banda al final.
 */
export function AvisoBusqueda({ filtros, sinResultados }: { filtros: Filtros; sinResultados: boolean }) {
  const [abierto, setAbierto] = useState(sinResultados);
  const [contacto, setContacto] = useState<Contacto>({ nombre: "", telefono: "" });
  const [intentado, setIntentado] = useState(false);
  const [enviado, setEnviado] = useState<{ id: string; url: string; que: string } | null>(null);
  const que = describir(filtros);

  return (
    <section
      aria-labelledby="aviso-busqueda"
      className={`rounded-2xl bg-cal-oscura p-5 sm:p-7 ${sinResultados ? "mt-8" : "mt-16"}`}
    >
      <h2 id="aviso-busqueda" className="semiancho text-xl font-semibold sm:text-2xl">
        {sinResultados
          ? `Te avisamos cuando entre ${filtros.tipo === "casa" ? "una" : "uno"} así`
          : "¿No está lo que buscas?"}
      </h2>
      <p className="mt-2 max-w-2xl text-tinta-suave">
        Buscas {que}. Muchas propiedades se venden antes de publicarse: déjanos tu WhatsApp y te escribimos en
        cuanto tengamos algo así.
      </p>

      {enviado ? (
        <div className="mt-5 max-w-xl">
          <Enviado
            titulo={`Listo, ${contacto.nombre.trim().split(" ")[0]}`}
            texto={`Te escribimos cuando entre ${enviado.que}.`}
            whatsapp={enviado.url}
            prospecto={enviado.id}
            otraVez={() => setEnviado(null)}
          />
        </div>
      ) : !abierto ? (
        <button
          type="button"
          onClick={() => setAbierto(true)}
          className="mt-5 rounded-full bg-tinta px-6 py-3 font-medium text-cal hover:bg-palo-oscuro"
        >
          Avisarme
        </button>
      ) : (
        <form
          noValidate
          className="mt-5 max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            setIntentado(true);
            if (!contactoValido(contacto)) return;
            const nombre = contacto.nombre.trim();
            const url = enlaceWhatsApp(`Hola, soy ${nombre}. Busco ${que}. ¿Me avisan cuando tengan una?`);
            const id = registrarProspecto({
              nombre,
              telefono: telefonoBonito(contacto.telefono.replace(/\D/g, "")),
              interes: filtros.operacion === "venta" ? "comprar" : "rentar",
              origen: "alerta",
              propiedad: null,
              presupuesto: filtros.max,
              mensaje: `Pidió aviso: ${que}.`,
              busqueda: urlBusqueda({ ...filtros, orden: "recientes", vista: "lista" }),
            });
            setEnviado({ id, url, que });
            abrirWhatsApp(url);
          }}
        >
          <CamposContacto valor={contacto} onChange={setContacto} intentado={intentado} ancho />
          <button
            type="submit"
            className="mt-4 rounded-full bg-bugambilia px-7 py-3.5 text-lg font-medium text-white hover:bg-bugambilia-oscura"
          >
            Avisarme por WhatsApp
          </button>
        </form>
      )}
    </section>
  );
}
