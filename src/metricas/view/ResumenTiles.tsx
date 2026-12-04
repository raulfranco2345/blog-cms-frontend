import type { Indicador, Resumen } from '@metricas/model/metricas.model';
import { formato } from '@metricas/service/metricas.service';

function Variacion({ ind }: { ind: Indicador }) {
  if (ind.variacion === null) return <span className="met-var met-var-neutra">Sin periodo anterior para comparar</span>;
  const sube = ind.variacion >= 0;
  return (
    <span className={`met-var ${sube ? 'met-var-sube' : 'met-var-baja'}`}>
      <span aria-hidden="true">{sube ? '▲' : '▼'}</span> {formato.variacion(ind.variacion)} vs. periodo anterior
    </span>
  );
}

export function ResumenTiles({ resumen }: { resumen: Resumen }) {
  return (
    <section className="met-tiles" aria-label="Resumen del periodo">
      <div className="met-tile">
        <span className="met-tile-label">Visitas</span>
        <strong>{formato.numero(resumen.visitas.valor)}</strong>
        <Variacion ind={resumen.visitas} />
      </div>
      <div className="met-tile">
        <span className="met-tile-label">Visitantes únicos</span>
        <strong>{formato.numero(resumen.visitantes.valor)}</strong>
        <Variacion ind={resumen.visitantes} />
      </div>
      <div className="met-tile">
        <span className="met-tile-label">Tiempo promedio de lectura</span>
        <strong>{formato.duracion(resumen.tiempoPromedio.valor)}</strong>
        <Variacion ind={resumen.tiempoPromedio} />
      </div>
      <div className="met-tile">
        <span className="met-tile-label">Artículos publicados</span>
        <strong>{formato.numero(resumen.publicados)}</strong>
        <span className="met-var met-var-neutra">Total actual</span>
      </div>
    </section>
  );
}
