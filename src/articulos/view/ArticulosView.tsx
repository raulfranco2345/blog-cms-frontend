import '@articulos/view/articulos.css';
import type { Blog } from '@blogs/model/blogs.model';
import { ESTADOS, TIPOS_ARTICULO, definicionTipo } from '@articulos/model/articulos.model';
import { useArticulosViewModel, type FiltroEstado, type FiltroTipo } from '@articulos/viewmodel/useArticulosViewModel';
import { ArticuloEditor } from '@articulos/view/ArticuloEditor';
import { sharedUtils } from '@shared/service/shared-utils.service';

interface ArticulosViewProps {
  blog: Blog;
  onNotify: (text: string) => void;
}

export function ArticulosView({ blog, onNotify }: ArticulosViewProps) {
  const vm = useArticulosViewModel(blog, onNotify);

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Artículos · {blog.nombre}</h1>
          <p>Escribe entradas por tipo. Solo las publicadas aparecen en la vista pública.</p>
        </div>
        <div className="nuevo-tipo">
          {TIPOS_ARTICULO.map((t) => (
            <button key={t.key} className="btn btn-sm" title={t.descripcion} onClick={() => vm.nuevo(t.key)}>
              + {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="articulos-layout">
        <aside className="card articulos-lista">
          <div className="field-row">
            <label className="field">Tipo
              <select value={vm.filtroTipo} onChange={(e) => vm.setFiltroTipo(e.target.value as FiltroTipo)}>
                <option value="todos">Todos</option>
                {TIPOS_ARTICULO.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
              </select>
            </label>
            <label className="field">Estado
              <select value={vm.filtroEstado} onChange={(e) => vm.setFiltroEstado(e.target.value as FiltroEstado)}>
                <option value="todos">Todos</option>
                {ESTADOS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </label>
          </div>

          {vm.cargando && <p className="muted">Cargando…</p>}
          {vm.error && <p className="error">{vm.error}</p>}
          {!vm.cargando && vm.visibles.length === 0 && <p className="muted">No hay artículos con estos filtros.</p>}

          <ul>
            {vm.visibles.map((a) => (
              <li key={a.id}>
                <button
                  className={`articulo-item ${vm.editandoId === a.id ? 'is-active' : ''}`}
                  onClick={() => vm.abrir(a)}
                >
                  <span className="articulo-item-top">
                    <span className="badge">{definicionTipo(a.tipo).label}</span>
                    <span className={`badge badge-${a.estado}`}>{ESTADOS.find((s) => s.value === a.estado)?.label}</span>
                  </span>
                  <strong>{a.titulo || 'Sin título'}</strong>
                  <small>{sharedUtils.formatearFecha(a.fecha)}</small>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <div className="articulos-editor">
          {vm.borrador ? (
            <ArticuloEditor vm={vm} />
          ) : (
            <div className="card vacio">
              <p>Selecciona un artículo de la lista o crea uno nuevo con los botones de arriba.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
