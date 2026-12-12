import type { Orientacion } from "@/lib/propiedades";

/**
 * El lote dibujado a escala: el lado de abajo es el frente, el que da a la
 * calle, y la flecha marca el norte. Es la firma visual de Lindero: aparece
 * donde hay medidas reales, nunca como adorno.
 */

/** Grados, en el sentido del reloj, que gira la flecha del norte. */
const GIRO_NORTE: Record<Orientacion, number> = {
  sur: 0, // la calle queda al sur: el norte apunta hacia arriba
  norte: 180,
  oriente: 90,
  poniente: 270,
};

type Props = {
  frente: number;
  fondo: number;
  orientacion: Orientacion;
  /** "mini" en tarjetas; "completo" con cotas y la calle. */
  variante?: "mini" | "completo";
  className?: string;
};

const fmt = (n: number) => n.toLocaleString("es-MX", { maximumFractionDigits: 1 });

export function PlanoLote({ frente, fondo, orientacion, variante = "mini", className }: Props) {
  const completo = variante === "completo";
  // Lienzo y espacio para cotas y la flecha.
  const W = completo ? 320 : 56;
  const H = completo ? 300 : 56;
  const margenIzq = completo ? 56 : 3;
  const margenDer = completo ? 56 : 15;
  const margenArriba = completo ? 28 : 3;
  const margenAbajo = completo ? 64 : 3;
  const escala = Math.min((W - margenIzq - margenDer) / frente, (H - margenArriba - margenAbajo) / fondo);
  const w = frente * escala;
  const h = fondo * escala;
  const x = margenIzq + (W - margenIzq - margenDer - w) / 2;
  const y = margenArriba + (H - margenArriba - margenAbajo - h) / 2;

  const etiqueta = `Lote de ${fmt(frente)} m de frente por ${fmt(fondo)} m de fondo, fachada al ${orientacion}`;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role="img" aria-label={etiqueta} fill="none">
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        className="stroke-palo"
        strokeWidth={completo ? 1.5 : 1.25}
        strokeDasharray={completo ? "6 4" : "3 2"}
        vectorEffect="non-scaling-stroke"
      />

      {completo && (
        <g className="fill-tinta-suave text-[11px]" style={{ fontVariantNumeric: "tabular-nums" }}>
          {/* Cota del frente */}
          <line
            x1={x}
            y1={y + h + 14}
            x2={x + w}
            y2={y + h + 14}
            className="stroke-tinta-suave"
            strokeWidth={0.75}
          />
          <line
            x1={x}
            y1={y + h + 9}
            x2={x}
            y2={y + h + 19}
            className="stroke-tinta-suave"
            strokeWidth={0.75}
          />
          <line
            x1={x + w}
            y1={y + h + 9}
            x2={x + w}
            y2={y + h + 19}
            className="stroke-tinta-suave"
            strokeWidth={0.75}
          />
          <text x={x + w / 2} y={y + h + 30} textAnchor="middle">
            {fmt(frente)} m
          </text>
          {/* Cota del fondo */}
          <line
            x1={x + w + 14}
            y1={y}
            x2={x + w + 14}
            y2={y + h}
            className="stroke-tinta-suave"
            strokeWidth={0.75}
          />
          <line
            x1={x + w + 9}
            y1={y}
            x2={x + w + 19}
            y2={y}
            className="stroke-tinta-suave"
            strokeWidth={0.75}
          />
          <line
            x1={x + w + 9}
            y1={y + h}
            x2={x + w + 19}
            y2={y + h}
            className="stroke-tinta-suave"
            strokeWidth={0.75}
          />
          <text
            x={x + w + 30}
            y={y + h / 2}
            textAnchor="middle"
            transform={`rotate(-90 ${x + w + 30} ${y + h / 2})`}
          >
            {fmt(fondo)} m
          </text>
          {/* La calle */}
          <line x1={16} y1={H - 14} x2={W - 16} y2={H - 14} className="stroke-cantera" strokeWidth={6} />
          <text x={16} y={H - 24}>
            Calle
          </text>
        </g>
      )}

      {/* Flecha del norte */}
      <g
        transform={`translate(${completo ? 30 : W - 6} ${completo ? 28 : 8}) rotate(${GIRO_NORTE[orientacion]})`}
        className="fill-tinta"
      >
        <path d={completo ? "M0 -12 L6 8 L0 4 L-6 8 Z" : "M0 -6 L3.5 4.5 L0 2.5 L-3.5 4.5 Z"} />
        {completo && (
          <text
            y={-17}
            textAnchor="middle"
            className="text-[11px] font-semibold"
            transform={`rotate(${-GIRO_NORTE[orientacion]} 0 -21)`}
          >
            N
          </text>
        )}
      </g>
    </svg>
  );
}
