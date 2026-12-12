"use client";

/**
 * Una parte de una frase que se puede cambiar: un menú nativo con el texto
 * elegido subrayado con la línea del lindero. En el celular abre el selector
 * del sistema; con teclado se recorre con Tab.
 */

export type Opcion = { valor: string; texto: string };

export function Campo({
  etiqueta,
  valor,
  opciones,
  onChange,
}: {
  etiqueta: string;
  valor: string;
  opciones: Opcion[];
  onChange: (v: string) => void;
}) {
  const visible = opciones.find((o) => o.valor === valor)?.texto ?? "";
  return (
    <span className="campo-frase">
      <span className="medida" aria-hidden="true">
        {visible}
      </span>
      <select aria-label={etiqueta} value={valor} onChange={(e) => onChange(e.target.value)}>
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.texto}
          </option>
        ))}
      </select>
      <svg className="flecha" viewBox="0 0 10 10" aria-hidden="true">
        <path d="M1 3 L5 7 L9 3" fill="none" stroke="currentColor" strokeWidth="1.6" />
      </svg>
    </span>
  );
}
