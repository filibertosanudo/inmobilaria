import { ImageResponse } from "next/og";
import { banos, precio, titulo } from "@/lib/formato";
import { COLOR, Lote, Marca, Panel, TAMANO, foto, fuentes } from "@/lib/og";
import { negocio } from "@/lib/negocio";
import { PROPIEDADES, propiedadPorSlug } from "@/lib/propiedades";

export const alt = `Propiedad de ${negocio.nombre} en ${negocio.ciudad}`;
export const size = TAMANO;
export const contentType = "image/png";

export function generateStaticParams() {
  return PROPIEDADES.map((p) => ({ slug: p.slug }));
}

export default async function Imagen({ params }: { params: Promise<{ slug: string }> }) {
  const png = await generar((await params).slug);
  if (!png) return new Response("No existe", { status: 404 });
  return new Response(png, { headers: { "Content-Type": contentType } });
}

/** Se genera una vez al construir el sitio; las fotos y fuentes se leen del disco. */
async function generar(slug: string) {
  "use cache";
  const p = propiedadPorSlug(slug);
  if (!p) return null;

  const datos =
    p.tipo === "terreno"
      ? `${p.terreno} m² de terreno`
      : `${p.recamaras} rec., ${banos(p.banos)} baños, ${p.construccion} m²`;
  const conFoto = p.fotos.length > 0;
  const anchoFoto = 600;

  const imagen = new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: COLOR.calOscura }}>
      {conFoto ? (
        <img
          src={await foto(p.fotos[0])}
          width={anchoFoto}
          height={TAMANO.height}
          style={{ objectFit: "cover" }}
          alt=""
        />
      ) : (
        <div
          style={{
            width: anchoFoto,
            height: "100%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {p.frente && p.fondo && (
            <Lote
              frente={p.frente}
              fondo={p.fondo}
              orientacion={p.orientacion}
              caja={{ ancho: 380, alto: 380 }}
            />
          )}
        </div>
      )}
      <Panel ancho={TAMANO.width - anchoFoto}>
        <Marca />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, color: COLOR.tintaSuave }}>
            {`En ${p.operacion}, ${negocio.ciudad}`}
          </div>
          <div style={{ fontFamily: "Archivo SemiExpandida", fontSize: 54, lineHeight: 1.1, marginTop: 8 }}>
            {titulo(p)}
          </div>
          <div
            style={{
              fontFamily: "Archivo SemiExpandida",
              fontSize: 52,
              color: COLOR.bugambilia,
              marginTop: 14,
            }}
          >
            {precio(p.precio, p.operacion)}
          </div>
          <div style={{ fontSize: 26, color: COLOR.tintaSuave, marginTop: 12 }}>{datos}</div>
        </div>
        {conFoto && p.frente && p.fondo ? (
          <Lote
            frente={p.frente}
            fondo={p.fondo}
            orientacion={p.orientacion}
            caja={{ ancho: 200, alto: 110 }}
          />
        ) : (
          <div style={{ fontSize: 22, color: COLOR.tintaSuave }}>{`Folio ${p.folio}`}</div>
        )}
      </Panel>
    </div>,
    { ...TAMANO, fonts: await fuentes() },
  );
  return new Uint8Array(await imagen.arrayBuffer());
}
