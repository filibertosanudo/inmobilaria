import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ReactNode } from "react";
import type { Orientacion } from "@/lib/propiedades";

/**
 * Piezas comunes de las imágenes que aparecen al compartir un enlace por
 * WhatsApp o redes (Open Graph). Se generan al construir el sitio.
 */

export const TAMANO = { width: 1200, height: 630 };

export const COLOR = {
  cal: "#f3f5f0",
  calOscura: "#e6eae1",
  tinta: "#1f2a24",
  tintaSuave: "#4a564f",
  palo: "#6e8b3d",
  paloOscuro: "#4f6a26",
  cantera: "#c9bca8",
  bugambilia: "#b8336a",
};

const fuente = (archivo: string) => readFile(join(process.cwd(), "assets/fuentes", archivo));

export async function fuentes() {
  const [normal, semiExpandida, expandida] = await Promise.all([
    fuente("Archivo-Normal-400.woff"),
    fuente("Archivo-SemiExpandida-600.woff"),
    fuente("Archivo-Expandida-700.woff"),
  ]);
  return [
    { name: "Archivo", data: normal, weight: 400 as const, style: "normal" as const },
    { name: "Archivo SemiExpandida", data: semiExpandida, weight: 600 as const, style: "normal" as const },
    { name: "Archivo Expandida", data: expandida, weight: 700 as const, style: "normal" as const },
  ];
}

/** Una foto de /public como datos, para la etiqueta <img> de la imagen. */
export async function foto(ruta: string) {
  const datos = await readFile(join(process.cwd(), "public", ruta));
  return `data:image/jpeg;base64,${datos.toString("base64")}`;
}

export function Marca({ color = COLOR.tinta }: { color?: string }) {
  return (
    <div style={{ fontFamily: "Archivo Expandida", fontSize: 26, letterSpacing: 2, color }}>LINDERO</div>
  );
}

/** Columna de texto a la derecha de la foto. */
export function Panel({ children, ancho }: { children: ReactNode; ancho: number }) {
  return (
    <div
      style={{
        width: ancho,
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "52px 56px",
        background: COLOR.cal,
        color: COLOR.tinta,
        fontFamily: "Archivo",
      }}
    >
      {children}
    </div>
  );
}

/**
 * El lote a escala, con la calle abajo y sus medidas. La línea punteada es la
 * del lindero, como en el sitio.
 */
export function Lote({
  frente,
  fondo,
  orientacion,
  caja = { ancho: 220, alto: 170 },
}: {
  frente: number;
  fondo: number;
  orientacion: Orientacion;
  caja?: { ancho: number; alto: number };
}) {
  const escala = Math.min(caja.ancho / frente, caja.alto / fondo);
  const w = frente * escala;
  const h = fondo * escala;
  const margen = 30;
  const ancho = caja.ancho + margen * 2;
  const alto = caja.alto + margen + 34;
  const x = margen + (caja.ancho - w) / 2;
  const y = margen / 2 + (caja.alto - h);
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start" }}>
      <svg width={ancho} height={alto} viewBox={`0 0 ${ancho} ${alto}`}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          fill={COLOR.calOscura}
          stroke={COLOR.palo}
          strokeWidth={3}
          strokeDasharray="9 6"
        />
        <line
          x1={margen - 14}
          y1={y + h + 16}
          x2={ancho - margen + 14}
          y2={y + h + 16}
          stroke={COLOR.cantera}
          strokeWidth={2}
        />
      </svg>
      <div
        style={{
          display: "flex",
          fontSize: 22,
          color: COLOR.tintaSuave,
          marginTop: -8,
        }}
      >
        {`${frente} × ${fondo} m, fachada al ${orientacion}`}
      </div>
    </div>
  );
}

/** Una parte de la frase del buscador, subrayada con la línea del lindero. */
export function Subrayado({ children }: { children: ReactNode }) {
  return (
    <span
      style={{
        fontFamily: "Archivo SemiExpandida",
        borderBottom: `3px dashed ${COLOR.palo}`,
        paddingBottom: 2,
        margin: "0 12px",
      }}
    >
      {children}
    </span>
  );
}
