import { ImageResponse } from "next/og";
import { precio } from "@/lib/formato";
import { COLOR, Marca, Panel, TAMANO, foto, fuentes } from "@/lib/og";
import { negocio } from "@/lib/negocio";
import { COLONIAS, PROPIEDADES, coloniaPorSlug } from "@/lib/propiedades";

export const alt = `Colonia de ${negocio.ciudad}`;
export const size = TAMANO;
export const contentType = "image/png";

export function generateStaticParams() {
  return COLONIAS.map((c) => ({ slug: c.slug }));
}

export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const png = await generar((await params).slug);
  if (!png) return new Response("No existe", { status: 404 });
  return new Response(png, { headers: { "Content-Type": contentType } });
}

/** Se genera una vez al construir el sitio; las fotos y fuentes se leen del disco. */
async function generar(slug: string) {
  "use cache";
  const c = coloniaPorSlug(slug);
  if (!c) return null;
  const aqui = PROPIEDADES.filter((p) => p.colonia === c.slug);
  const venta = aqui.filter((p) => p.operacion === "venta");
  const conFoto =
    aqui.find((p) => p.fotos.length > 0 && p.tipo === "casa") ?? aqui.find((p) => p.fotos.length);
  const anchoFoto = 540;
  const resumen = [
    `${aqui.length} ${aqui.length === 1 ? "propiedad" : "propiedades"}`,
    venta.length ? `en venta desde ${precio(Math.min(...venta.map((p) => p.precio)), "venta")}` : null,
  ]
    .filter(Boolean)
    .join(", ");

  const imagen = new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: COLOR.calOscura }}>
      {conFoto && (
        <img
          src={await foto(conFoto.fotos[0])}
          width={anchoFoto}
          height={TAMANO.height}
          style={{ objectFit: "cover" }}
          alt=""
        />
      )}
      <Panel ancho={conFoto ? TAMANO.width - anchoFoto : TAMANO.width}>
        <Marca />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 28, color: COLOR.tintaSuave }}>{`Colonia en ${negocio.ciudad}`}</div>
          <div style={{ fontFamily: "Archivo Expandida", fontSize: 76, lineHeight: 1.05, marginTop: 6 }}>
            {c.nombre}
          </div>
          <div style={{ fontSize: 30, marginTop: 18 }}>{resumen}</div>
        </div>
        <div style={{ fontSize: 24, color: COLOR.tintaSuave, lineHeight: 1.35 }}>{c.descripcion}</div>
      </Panel>
    </div>,
    { ...TAMANO, fonts: await fuentes() },
  );
  return new Uint8Array(await imagen.arrayBuffer());
}
