import { apiService } from '@core/service/api.service';
import { sharedUtils } from '@shared/service/shared-utils.service';
import type { Articulo, ArticuloInput, Bloque, TipoArticulo, TipoBloque } from '@articulos/model/articulos.model';

export const articulosService = {
  listar: (blogId: number, soloPublicados = false) =>
    apiService.get<Articulo[]>(`/blogs/${blogId}/articulos${soloPublicados ? '?solo_publicados=true' : ''}`),
  crear: (datos: ArticuloInput) => apiService.post<Articulo>('/articulos', datos),
  actualizar: (id: number, datos: ArticuloInput) => apiService.put<Articulo>(`/articulos/${id}`, datos),
  eliminar: (id: number) => apiService.delete<{ eliminado: number }>(`/articulos/${id}`),

  nuevoArticulo(blogId: number, tipo: TipoArticulo): ArticuloInput {
    return {
      blogId,
      tipo,
      titulo: '',
      resumen: '',
      portada: '',
      estado: 'borrador',
      fecha: new Date().toISOString().slice(0, 10),
      etiquetas: [],
      extra: {},
      bloques: [articulosService.nuevoBloque('parrafo')],
    };
  },

  nuevoBloque(tipo: TipoBloque): Bloque {
    return { id: sharedUtils.crearId('b'), tipo, texto: '', url: '' };
  },
};
