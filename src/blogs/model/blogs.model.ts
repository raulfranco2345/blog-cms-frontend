/** Un blog administrado por el CMS. Capa 1 de la jerarquía: Blog → Tipo de artículo → Bloque. */
export interface Blog {
  id: number;
  nombre: string;
  slug: string;
  descripcion: string;
  autor: string;
  color: string;
}

export type BlogFormInput = Omit<Blog, 'id'>;

export const BLOG_FORM_VACIO: BlogFormInput = {
  nombre: '',
  slug: '',
  descripcion: '',
  autor: '',
  color: '#2563eb',
};
