import '@metricas/view/metricas.css';
import type { FiltroBlog } from '@metricas/model/metricas.model';
import { PERIODOS } from '@metricas/service/metricas.service';
import { useMetricasViewModel } from '@metricas/viewmodel/useMetricasViewModel';
import { ResumenTiles } from '@metricas/view/ResumenTiles';
import { TendenciaChart } from '@metricas/view/TendenciaChart';
import { BarrasChart } from '@metricas/view/BarrasChart';
import { RankingTabla } from '@metricas/view/RankingTabla';

interface MetricasViewProps {
  blogInicialId: number | null;
  onNotify: (text: string) => void;
}

export function MetricasView({ blogInicialId, onNotify }: MetricasViewProps) {
  const vm = useMetricasViewModel(blogInicialId, onNotify);

  return (
    <section className="metricas">
      <div className="page-head">
        <div>
          <h1>Métricas</h1>
          <p>Visitas y lecturas de {vm.nombreAlcance} en los {vm.config.descripcion.toLowerCase()}.</p>
        </div>
        <div className="met-acciones">
          <button className="btn" onClick={() => void vm.recargar()}>Actualizar</button>
          <button className="btn btn-primary" onClick={vm.exportarCsv}>Exportar CSV</button>
        </div>
      </div>

      <div className="met-filtros">
        <label className="met-filtro-blog">
          <span>Blog</span>
          <select
            value={vm.filtroBlog}
            onChange={(e) => vm.setFiltroBlog((e.target.value === 'todos' ? 'todos' : Number(e.target.value)) as FiltroBlog)}
          >
            <option value="todos">Todos los blogs ({vm.blogs.length})</option>
            {vm.blogs.map((b) => <option key={b.id} value={b.id}>{b.nombre}</option>)}
          </select>
        </label>
        <div className="met-periodos" role="group" aria-label="Periodo">
          {PERIODOS.map((p) => (
            <button
              key={p.key}
              className={`met-periodo ${vm.periodoKey === p.key ? 'is-active' : ''}`}
              aria-pressed={vm.periodoKey === p.key}
              onClick={() => vm.setPeriodoKey(p.key)}
            >
              {p.etiqueta}
            </button>
          ))}
        </div>
        {vm.haySimuladas && (
          <span className="met-aviso">Incluye visitas simuladas de demostración</span>
        )}
      </div>

      {vm.cargando && <p className="muted">Cargando métricas…</p>}
      {vm.error && <p className="error">No se pudieron cargar las métricas: {vm.error}</p>}

      {!vm.cargando && vm.totalVisitasRegistradas === 0 ? (
        <div className="card vacio">
          <p><strong>Todavía no hay visitas registradas.</strong></p>
          <p>Cada vez que alguien abre la vista pública o lee un artículo se registra una visita.
            Para probar el panel con datos de demostración, ejecuta <code>python simular_visitas.py</code> en la carpeta backend.</p>
        </div>
      ) : !vm.cargando && (
        <>
          <ResumenTiles resumen={vm.resumen} />

          <section className="card met-card">
            <div className="met-card-head">
              <div>
                <h2>Visitas en el tiempo</h2>
                <p>Agrupadas por {vm.config.agrupar === 'dia' ? 'día' : vm.config.agrupar}</p>
              </div>
            </div>
            <TendenciaChart puntos={vm.serie} titulo="Visitas en el tiempo" />
          </section>

          <div className="met-dos">
            <section className="card met-card">
              <div className="met-card-head">
                <div>
                  <h2>Lecturas por sección</h2>
                  <p>Qué partes del blog se leen más</p>
                </div>
              </div>
              <BarrasChart datos={vm.secciones.lecturas} color="var(--selva-3)" vacio="Sin lecturas en este periodo." />
            </section>
            <section className="card met-card">
              <div className="met-card-head">
                <div>
                  <h2>Tiempo de lectura por sección</h2>
                  <p>Promedio por lectura</p>
                </div>
              </div>
              <BarrasChart datos={vm.secciones.tiempo} color="var(--bugambilia)" vacio="Sin lecturas en este periodo." />
            </section>
          </div>

          {vm.filtroBlog === 'todos' && vm.blogs.length > 1 && (
            <section className="card met-card">
              <div className="met-card-head">
                <div>
                  <h2>Visitas por blog</h2>
                  <p>Comparativo entre los blogs del CMS</p>
                </div>
              </div>
              <BarrasChart datos={vm.porBlog} color="var(--selva-3)" vacio="Sin visitas en este periodo." />
            </section>
          )}

          <RankingTabla
            filas={vm.rankingVisible}
            total={vm.ranking.length}
            busqueda={vm.busqueda}
            limite={vm.limite}
            mostrarBlog={vm.filtroBlog === 'todos'}
            onBusqueda={vm.setBusqueda}
            onLimite={vm.setLimite}
          />
        </>
      )}
    </section>
  );
}
