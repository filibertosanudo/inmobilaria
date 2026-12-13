import type { Metadata } from "next";
import { Valuador } from "@/components/Valuador";
import { enlaceWhatsApp, negocio } from "@/lib/negocio";

export const metadata: Metadata = {
  title: `¿Cuánto vale tu casa en ${negocio.ciudad}?`,
  description:
    "Calcula en un minuto en cuánto se podría vender tu casa según su colonia, tamaño, antigüedad y estado. Luego vamos a verla sin costo.",
  alternates: { canonical: "/vender" },
};

const PASOS = [
  {
    titulo: "La vamos a ver",
    texto: "Un asesor visita la casa, mide el lote y revisa papeles. Te damos el precio con ventas cercanas.",
  },
  {
    titulo: "La publicamos",
    texto: "Fotos profesionales, su plano a escala y cómo le pega el sol. Aquí y en los portales.",
  },
  {
    titulo: "Enseñamos la casa",
    texto: "Filtramos a quien llama, agendamos las visitas y te contamos qué dijo cada quien.",
  },
  {
    titulo: "Te acompañamos a escriturar",
    texto: "Revisamos el crédito del comprador y vamos contigo a la notaría. Cobramos al cerrar.",
  },
];

export default function Vender() {
  return (
    <div className="mx-auto max-w-7xl px-5 pt-6 pb-10 sm:px-8 lg:pt-12">
      <h1 className="semiancho text-3xl font-semibold sm:text-4xl">¿Cuánto vale tu casa?</h1>
      <p className="mt-3 mb-10 max-w-xl text-lg text-tinta-suave">
        Cuéntanos de tu casa y te damos un rango de precio al momento.
      </p>
      <Valuador />

      <section className="mt-20 border-t border-cantera pt-10" aria-labelledby="como-vendemos">
        <h2 id="como-vendemos" className="semiancho text-2xl font-semibold sm:text-3xl">
          Cómo la vendemos
        </h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map((p, i) => (
            <li key={p.titulo}>
              <span className="cifras semiancho text-3xl font-semibold text-palo-oscuro">{i + 1}</span>
              <h3 className="mt-2 font-semibold">{p.titulo}</h3>
              <p className="mt-1 text-tinta-suave">{p.texto}</p>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-tinta-suave">
          ¿Prefieres rentarla?{" "}
          <a
            href={enlaceWhatsApp("Hola, quiero poner mi casa en renta. ¿Me pueden ayudar?")}
            className="text-tinta underline underline-offset-2"
          >
            Escríbenos
          </a>{" "}
          y te decimos en cuánto se renta en tu colonia.
        </p>
      </section>
    </div>
  );
}
