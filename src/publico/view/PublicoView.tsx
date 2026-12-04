import type { CSSProperties } from 'react';
import '@publico/view/publico.css';
import type { Blog } from '@blogs/model/blogs.model';
import { definicionTipo, type TipoArticulo } from '@articulos/model/articulos.model';
import { usePublicoViewModel } from '@publico/viewmodel/usePublicoViewModel';
import { ArticuloDetalle } from '@publico/view/ArticuloDetalle';
import { TarjetaArticulo } from '@publico/view/TarjetaArticulo';
import { sharedUtils } from '@shared/service/shared-utils.service';

const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const SECCIONES_NAV: TipoArticulo[] = ['proyecto', 'evento', 'anecdota', 'cuatrimestre'];

function contar(n: number, singular: string, plural: string) {
  return `${n} ${n === 1 ? singular : plural}`;
}

function irA(tipo: TipoArticulo) {
  document.getElementById(`sec-${tipo}`)?.scrollIntoView({ behavior: 'smooth' });
}

export function PublicoView({ blog }: { blog: Blog }) {
  const vm = usePublicoViewModel(blog);
  const s = vm.secciones;
  const estilo = { '--blog-color': blog.color } as CSSProperties;

  if (vm.abierto) {
    return (
      <div className="publico" style={estilo}>
        <ArticuloDetalle articulo={vm.abierto} blog={blog} onVolver={vm.volver} />
      </div>
    );
  }

  const presentacion = s.presentacion[0];

  return (
    <div className="publico" style={estilo}>
      <header className="pub-hero">
        <div className="pub-hero-inner">
          {blog.autor && <p className="pub-autor">Un blog de {blog.autor}</p>}
          <h1>{blog.nombre}</h1>
          {blog.descripcion && <p className="pub-desc">{blog.descripcion}</p>}
          <nav className="pub-nav" aria-label="Secciones del blog">
            {SECCIONES_NAV.map((t) => s[t].length > 0 && (
              <a key={t} href={`#sec-${t}`} onClick={(e) => { e.preventDefault(); irA(t); }}>
                {definicionTipo(t).plural}
              </a>
            ))}
          </nav>
        </div>
        <div className="bordado" aria-hidden="true" />
      </header>

      <div className="pub-body">
        {vm.cargando && <p className="muted">Cargando…</p>}
        {vm.error && <p className="error">No se pudo cargar el blog: {vm.error}</p>}
        {!vm.cargando && vm.total === 0 && (
          <p className="vacio">Este blog todavía no tiene artículos publicados.</p>
        )}

        {presentacion && (
          <section className="pub-presentacion">
            <h2>{presentacion.titulo}</h2>
            {presentacion.resumen && <p>{presentacion.resumen}</p>}
            <button className="pub-link" onClick={() => vm.abrir(presentacion)}>Leer la presentación completa</button>
          </section>
        )}

        {s.proyecto.length > 0 && (
          <section className="pub-seccion" id="sec-proyecto">
            <div className="pub-seccion-head">
              <h2>{definicionTipo('proyecto').plural}</h2>
              <span>{contar(s.proyecto.length, 'proyecto', 'proyectos')}</span>
            </div>
            <div className="pub-grid">
              {s.proyecto.map((a) => (
                <TarjetaArticulo key={a.id} articulo={a} onAbrir={vm.abrir} className="pub-proyecto">
                  {a.extra.tecnologias && (
                    <div className="pub-tags">
                      {a.extra.tecnologias.split(',').map((t) => <span key={t} className="pub-tag">{t.trim()}</span>)}
                    </div>
                  )}
                </TarjetaArticulo>
              ))}
            </div>
          </section>
        )}

        {s.evento.length > 0 && (
          <section className="pub-seccion" id="sec-evento">
            <div className="pub-seccion-head">
              <h2>{definicionTipo('evento').plural}</h2>
              <span>{contar(s.evento.length, 'evento', 'eventos')}</span>
            </div>
            <div className="pub-grid pub-grid-eventos">
              {s.evento.map((a) => {
                const [anio, mes, dia] = (a.extra.fechaEvento || a.fecha).split('-');
                return (
                  <TarjetaArticulo
                    key={a.id}
                    articulo={a}
                    onAbrir={vm.abrir}
                    className="pub-evento"
                    encabezado={a.extra.categoria}
                    lateral={(
                      <div className="pub-fecha" aria-label={sharedUtils.formatearFecha(`${anio}-${mes}-${dia}`)}>
                        <strong>{Number(dia)}</strong>
                        <span>{MESES_CORTOS[Number(mes) - 1]} {anio}</span>
                      </div>
                    )}
                  >
                    {a.extra.lugar && <p className="pub-lugar">{a.extra.lugar}</p>}
                  </TarjetaArticulo>
                );
              })}
            </div>
          </section>
        )}

        {s.anecdota.length > 0 && (
          <section className="pub-seccion" id="sec-anecdota">
            <div className="pub-seccion-head">
              <h2>{definicionTipo('anecdota').plural}</h2>
              <span>{contar(s.anecdota.length, 'historia', 'historias')}</span>
            </div>
            <ul className="pub-anecdotas">
              {s.anecdota.map((a) => (
                <li key={a.id}>
                  <TarjetaArticulo
                    articulo={a}
                    onAbrir={vm.abrir}
                    className="pub-anecdota"
                    encabezado={sharedUtils.formatearFecha(a.fecha)}
                  />
                </li>
              ))}
            </ul>
          </section>
        )}

        {s.cuatrimestre.length > 0 && (
          <section className="pub-seccion" id="sec-cuatrimestre">
            <div className="pub-seccion-head">
              <h2>{definicionTipo('cuatrimestre').plural}</h2>
              <span>{contar(s.cuatrimestre.length, 'cuatrimestre', 'cuatrimestres')}</span>
            </div>
            <ol className="pub-timeline">
              {s.cuatrimestre.map((a) => (
                <li key={a.id}>
                  <span className="pub-timeline-num">{a.extra.numero || '•'}</span>
                  <div className="pub-timeline-cuerpo">
                    <h3>{a.titulo}</h3>
                    {a.resumen && <p>{a.resumen}</p>}
                    {a.extra.cambios && (
                      <blockquote className="pub-cambios">
                        <strong>Qué cambió en mí</strong>
                        {a.extra.cambios}
                      </blockquote>
                    )}
                    <button className="pub-link" onClick={() => vm.abrir(a)}>Leer el cuatrimestre completo</button>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        )}
      </div>

      <footer className="pub-footer">
        <div className="bordado bordado-fino" aria-hidden="true" />
        <p>{blog.nombre}{blog.autor ? ` · ${blog.autor}` : ''}</p>
      </footer>
    </div>
  );
}
