import { ImageResponse } from "next/og";
import { COLOR, Marca, Panel, Subrayado, TAMANO, foto, fuentes } from "@/lib/og";
import { negocio } from "@/lib/negocio";

export const alt = `${negocio.nombre}: casas en venta y renta en ${negocio.ciudad}`;
export const size = TAMANO;
export const contentType = "image/png";

export default async function Imagen() {
  return new Response(await generar(), { headers: { "Content-Type": contentType } });
}

/** Se genera una vez al construir el sitio; la foto y las fuentes se leen del disco. */
async function generar() {
  "use cache";
  const anchoFoto = 540;
  const imagen = new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex" }}>
      {}
      <img
        src={await foto("/fotos/casa-09.jpg")}
        width={anchoFoto}
        height={TAMANO.height}
        style={{ objectFit: "cover" }}
        alt=""
      />
      <Panel ancho={TAMANO.width - anchoFoto}>
        <Marca />
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "baseline",
            fontSize: 50,
            lineHeight: 1.45,
            marginLeft: -12,
          }}
        >
          <span style={{ margin: "0 12px" }}>Busco</span>
          <Subrayado>una casa</Subrayado>
          <span style={{ margin: "0 12px" }}>en</span>
          <Subrayado>venta</Subrayado>
          <span style={{ margin: "0 12px" }}>en</span>
          <Subrayado>Pitic.</Subrayado>
        </div>
        <div style={{ fontSize: 26, color: COLOR.tintaSuave }}>
          {`Casas, departamentos y terrenos en ${negocio.ciudad}, con su plano y cómo les pega el sol.`}
        </div>
      </Panel>
    </div>,
    { ...TAMANO, fonts: await fuentes() },
  );
  return new Uint8Array(await imagen.arrayBuffer());
}
