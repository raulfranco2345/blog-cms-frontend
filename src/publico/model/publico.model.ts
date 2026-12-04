import type { Articulo, TipoArticulo } from '@articulos/model/articulos.model';

/** Orden en el que aparecen las secciones del blog público. */
export const ORDEN_SECCIONES: TipoArticulo[] = ['presentacion', 'proyecto', 'evento', 'anecdota', 'cuatrimestre'];

export type ArticulosPorTipo = Record<TipoArticulo, Articulo[]>;
