import { useEffect, useRef, useState } from 'react';
import type { PuntoSerie } from '@metricas/model/metricas.model';
import { formato } from '@metricas/service/metricas.service';

const ALTO = 240;
const M = { arriba: 16, derecha: 16, abajo: 28, izquierda: 44 };

/** Escala "bonita" para el eje Y: 4 divisiones con números redondos. */
function ejeY(max: number) {
  if (max <= 0) return { tope: 4, marcas: [0, 1, 2, 3, 4] };
  const paso0 = max / 4;
  const pot = 10 ** Math.floor(Math.log10(paso0));
  const paso = [1, 2, 2.5, 5, 10].map((f) => f * pot).find((p) => p >= paso0)!;
  const tope = paso * Math.ceil(max / paso);
  const marcas: number[] = [];
  for (let v = 0; v <= tope + 1e-9; v += paso) marcas.push(Math.round(v));
  return { tope, marcas };
}

export function TendenciaChart({ puntos, titulo }: { puntos: PuntoSerie[]; titulo: string }) {
  const caja = useRef<HTMLDivElement>(null);
  const [ancho, setAncho] = useState(720);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (!caja.current) return;
    const ro = new ResizeObserver(([e]) => setAncho(Math.max(300, e.contentRect.width)));
    ro.observe(caja.current);
    return () => ro.disconnect();
  }, []);

  const n = puntos.length;
  const { tope, marcas } = ejeY(Math.max(...puntos.map((p) => p.visitas), 0));
  const w = ancho - M.izquierda - M.derecha;
  const h = ALTO - M.arriba - M.abajo;
  const x = (i: number) => M.izquierda + (n <= 1 ? w / 2 : (i / (n - 1)) * w);
  const y = (v: number) => M.arriba + h - (v / tope) * h;

  const linea = puntos.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.visitas).toFixed(1)}`).join(' ');
  const area = n ? `${linea} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z` : '';
  const cadaCuanto = Math.ceil(n / Math.max(2, Math.floor(w / 70)));

  const onMove = (e: React.MouseEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const i = n <= 1 ? 0 : Math.round((px / rect.width) * (n - 1));
    setHover(Math.max(0, Math.min(n - 1, i)));
  };

  const p = hover !== null ? puntos[hover] : null;

  return (
    <div className="met-chart" ref={caja}>
      <svg width={ancho} height={ALTO} role="img" aria-label={`${titulo}: gráfica de línea`}>
        {marcas.map((m) => (
          <g key={m}>
            <line x1={M.izquierda} x2={ancho - M.derecha} y1={y(m)} y2={y(m)} className="met-grid" />
            <text x={M.izquierda - 8} y={y(m)} className="met-eje" textAnchor="end" dominantBaseline="middle">{formato.numero(m)}</text>
          </g>
        ))}
        {puntos.map((pt, i) => (i % cadaCuanto === 0 || i === n - 1) && (
          <text key={i} x={x(i)} y={ALTO - 8} className="met-eje" textAnchor="middle">{pt.etiqueta}</text>
        ))}
        <path d={area} className="met-area" />
        <path d={linea} className="met-linea" />
        {p && hover !== null && (
          <g>
            <line x1={x(hover)} x2={x(hover)} y1={M.arriba} y2={y(0)} className="met-cruz" />
            <circle cx={x(hover)} cy={y(p.visitas)} r={5} className="met-punto" />
          </g>
        )}
        <rect
          x={M.izquierda} y={M.arriba} width={w} height={h} fill="transparent"
          onMouseMove={onMove} onMouseLeave={() => setHover(null)}
        />
      </svg>
      {p && hover !== null && (
        <div
          className="met-tooltip"
          style={{ left: Math.min(Math.max(x(hover), 70), ancho - 70), top: y(p.visitas) - 12 }}
        >
          <span>{p.etiquetaLarga}</span>
          <strong>{formato.numero(p.visitas)} {p.visitas === 1 ? 'visita' : 'visitas'}</strong>
        </div>
      )}
      <details className="met-tabla-alt">
        <summary>Ver datos en tabla</summary>
        <table>
          <thead><tr><th>Periodo</th><th>Visitas</th></tr></thead>
          <tbody>{puntos.map((pt) => <tr key={pt.etiquetaLarga}><td>{pt.etiquetaLarga}</td><td>{formato.numero(pt.visitas)}</td></tr>)}</tbody>
        </table>
      </details>
    </div>
  );
}
