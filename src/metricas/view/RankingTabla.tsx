import type { FilaRanking } from '@metricas/model/metricas.model';
import { formato } from '@metricas/service/metricas.service';

interface RankingTablaProps {
  filas: FilaRanking[];
  total: number;
  busqueda: string;
  limite: number;
  mostrarBlog: boolean;
  onBusqueda: (v: string) => void;
  onLimite: (v: number) => void;
}

export function RankingTabla({ filas, total, busqueda, limite, mostrarBlog, onBusqueda, onLimite }: RankingTablaProps) {
  const max = Math.max(...filas.map((f) => f.lecturas), 1);
  return (
    <section className="card met-card">
      <div className="met-card-head">
        <div>
          <h2>Artículos más leídos</h2>
          <p>{total} {total === 1 ? 'artículo tuvo' : 'artículos tuvieron'} lecturas en este periodo</p>
        </div>
        <div className="met-ranking-filtros">
          <input
            type="search"
            placeholder="Buscar artículo o sección"
            value={busqueda}
            onChange={(e) => onBusqueda(e.target.value)}
            aria-label="Buscar en el ranking"
          />
          <select value={limite} onChange={(e) => onLimite(Number(e.target.value))} aria-label="Cantidad de artículos">
            {[5, 10, 20, 50].map((n) => <option key={n} value={n}>Top {n}</option>)}
          </select>
        </div>
      </div>

      {filas.length === 0 ? (
        <p className="met-vacio">No hay artículos que coincidan.</p>
      ) : (
        <div className="met-tabla-scroll">
          <table className="met-tabla">
            <thead>
              <tr>
                <th>#</th>
                <th>Artículo</th>
                <th>Sección</th>
                {mostrarBlog && <th>Blog</th>}
                <th className="num">Lecturas</th>
                <th className="num">Lectores</th>
                <th className="num">Tiempo prom.</th>
              </tr>
            </thead>
            <tbody>
              {filas.map((f, i) => (
                <tr key={f.articuloId}>
                  <td className="met-pos">{i + 1}</td>
                  <td className="met-titulo">{f.titulo}</td>
                  <td><span className="badge">{f.tipoEtiqueta}</span></td>
                  {mostrarBlog && <td><i className="met-punto-blog" style={{ background: f.blogColor }} />{f.blog}</td>}
                  <td className="num">
                    <span className="met-celda-barra">
                      <span style={{ width: `${(f.lecturas / max) * 100}%` }} />
                    </span>
                    {formato.numero(f.lecturas)}
                  </td>
                  <td className="num">{formato.numero(f.lectores)}</td>
                  <td className="num">{formato.duracion(f.tiempoPromedio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
