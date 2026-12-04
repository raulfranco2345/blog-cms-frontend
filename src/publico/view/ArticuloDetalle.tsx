import type { Articulo, Bloque } from '@articulos/model/articulos.model';
import type { Blog } from '@blogs/model/blogs.model';
import { definicionTipo } from '@articulos/model/articulos.model';
import { sharedUtils } from '@shared/service/shared-utils.service';

function RenderBloque({ bloque }: { bloque: Bloque }) {
  switch (bloque.tipo) {
    case 'subtitulo':
      return <h2>{bloque.texto}</h2>;
    case 'imagen':
      return bloque.url ? (
        <figure><img src={bloque.url} alt={bloque.texto} />{bloque.texto && <figcaption>{bloque.texto}</figcaption>}</figure>
      ) : null;
    case 'cita':
      return <blockquote>{bloque.texto}</blockquote>;
    case 'lista':
      return <ul>{bloque.texto.split('\n').filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul>;
    case 'codigo':
      return <pre><code>{bloque.texto}</code></pre>;
    default:
      return <p>{bloque.texto}</p>;
  }
}

export function ArticuloDetalle({ articulo, blog, onVolver }: { articulo: Articulo; blog: Blog; onVolver: () => void }) {
  const tipo = definicionTipo(articulo.tipo);
  const campos = tipo.campos.filter((c) => articulo.extra[c.clave]);

  return (
    <>
      <header className="pub-hero pub-hero-detalle">
        <div className="pub-hero-inner">
          <button className="pub-volver" onClick={onVolver}>Volver a {blog.nombre}</button>
          <p className="pub-autor">{tipo.label} · {sharedUtils.formatearFecha(articulo.fecha)}</p>
          <h1>{articulo.titulo}</h1>
          {articulo.resumen && <p className="pub-desc">{articulo.resumen}</p>}
        </div>
        <div className="bordado" aria-hidden="true" />
      </header>

      <article className="pub-detalle">
        {articulo.portada && <img className="pub-portada" src={articulo.portada} alt="" />}

        {campos.length > 0 && (
          <dl className="pub-ficha">
            {campos.map((c) => (
              <div key={c.clave}>
                <dt>{c.etiqueta}</dt>
                <dd>{c.tipoInput === 'url'
                  ? <a href={articulo.extra[c.clave]} target="_blank" rel="noopener">{articulo.extra[c.clave].replace(/^https?:\/\//, '')}</a>
                  : articulo.extra[c.clave]}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="pub-contenido">
          {articulo.bloques.map((b) => <RenderBloque key={b.id} bloque={b} />)}
        </div>

        {articulo.etiquetas.length > 0 && (
          <div className="pub-tags pub-tags-detalle">{articulo.etiquetas.map((e) => <span key={e} className="pub-tag">#{e}</span>)}</div>
        )}
      </article>
    </>
  );
}
