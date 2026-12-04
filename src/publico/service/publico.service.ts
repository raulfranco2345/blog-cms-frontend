import type { Articulo } from '@articulos/model/articulos.model';
import { articulosService } from '@articulos/service/articulos.service';
import { ORDEN_SECCIONES, type ArticulosPorTipo } from '@publico/model/publico.model';

export const publicoService = {
  cargarPublicados: (blogId: number) => articulosService.listar(blogId, true),

  /** Agrupa por tipo y ordena cada sección de la forma más natural para el lector. */
  agrupar(articulos: Articulo[]): ArticulosPorTipo {
    const grupos = Object.fromEntries(ORDEN_SECCIONES.map((t) => [t, [] as Articulo[]])) as ArticulosPorTipo;
    articulos.forEach((a) => grupos[a.tipo].push(a));
    grupos.evento.sort((a, b) => (b.extra.fechaEvento ?? b.fecha).localeCompare(a.extra.fechaEvento ?? a.fecha));
    grupos.cuatrimestre.sort((a, b) => Number(a.extra.numero ?? 0) - Number(b.extra.numero ?? 0));
    return grupos;
  },
};
