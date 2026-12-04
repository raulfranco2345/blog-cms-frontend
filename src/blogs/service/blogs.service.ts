import { apiService } from '@core/service/api.service';
import type { Blog, BlogFormInput } from '@blogs/model/blogs.model';

export const blogsService = {
  listar: () => apiService.get<Blog[]>('/blogs'),
  crear: (datos: BlogFormInput) => apiService.post<Blog>('/blogs', datos),
  actualizar: (id: number, datos: BlogFormInput) => apiService.put<Blog>(`/blogs/${id}`, datos),
  eliminar: (id: number) => apiService.delete<{ eliminado: number }>(`/blogs/${id}`),
};
