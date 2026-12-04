import type { ReactNode } from 'react';
import type { Articulo } from '@articulos/model/articulos.model';

interface TarjetaArticuloProps {
  articulo: Articulo;
  onAbrir: (a: Articulo) => void;
  encabezado?: string;
  lateral?: ReactNode;
  className?: string;
  children?: ReactNode;
}

/** Tarjeta clicable y accesible con teclado. */
export function TarjetaArticulo({ articulo, onAbrir, encabezado, lateral, className = '', children }: TarjetaArticuloProps) {
  return (
    <article
      className={`pub-card ${className}`}
      role="link"
      tabIndex={0}
      onClick={() => onAbrir(articulo)}
      onKeyDown={(e) => { if (e.key === 'Enter') onAbrir(articulo); }}
    >
      {lateral}
      <div className="pub-card-cuerpo">
        {articulo.portada && <img src={articulo.portada} alt="" className="pub-card-img" />}
        {encabezado && <small className="pub-card-top">{encabezado}</small>}
        <h3>{articulo.titulo}</h3>
        {articulo.resumen && <p>{articulo.resumen}</p>}
        {children}
      </div>
    </article>
  );
}
