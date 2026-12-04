import type { BarraDato } from '@metricas/model/metricas.model';

interface BarrasChartProps {
  datos: BarraDato[];
  color: string;
  vacio: string;
}

/** Barras horizontales: una sola medida, etiquetas a la izquierda y valor a la derecha. */
export function BarrasChart({ datos, color, vacio }: BarrasChartProps) {
  if (datos.length === 0) return <p className="met-vacio">{vacio}</p>;
  const max = Math.max(...datos.map((d) => d.valor), 1);
  return (
    <ul className="met-barras">
      {datos.map((d) => (
        <li key={d.clave} title={`${d.etiqueta}: ${d.texto}`}>
          <span className="met-barra-etiqueta">
            {d.color && <i style={{ background: d.color }} aria-hidden="true" />}
            {d.etiqueta}
          </span>
          <span className="met-barra-pista">
            <span className="met-barra" style={{ width: `${(d.valor / max) * 100}%`, background: d.color ?? color }} />
          </span>
          <span className="met-barra-valor">{d.texto}</span>
        </li>
      ))}
    </ul>
  );
}
