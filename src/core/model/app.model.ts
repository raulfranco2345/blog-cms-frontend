import type { Blog } from '@blogs/model/blogs.model';

export type AppModuleId = 'blogs' | 'articulos' | 'publico' | 'metricas';

export interface ToastMessage {
  id: string;
  text: string;
}

export interface CoreAppState {
  activeModule: AppModuleId;
  blogSeleccionado: Blog | null;
  toasts: ToastMessage[];
}
