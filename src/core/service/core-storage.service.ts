import type { AppModuleId } from '@core/model/app.model';

const BLOG_KEY = 'cms_blog_seleccionado_v1';
const MODULOS: AppModuleId[] = ['blogs', 'articulos', 'publico', 'metricas'];

export const coreStorageService = {
  resolveInitialModule(): AppModuleId {
    const hash = window.location.hash.replace('#', '') as AppModuleId;
    return MODULOS.includes(hash) ? hash : 'blogs';
  },

  syncHash(moduleId: AppModuleId): void {
    if (window.location.hash !== `#${moduleId}`) window.location.hash = moduleId;
  },

  loadBlogId(): number | null {
    try {
      const raw = window.localStorage.getItem(BLOG_KEY);
      return raw ? Number(raw) : null;
    } catch {
      return null;
    }
  },

  saveBlogId(id: number | null): void {
    try {
      if (id === null) window.localStorage.removeItem(BLOG_KEY);
      else window.localStorage.setItem(BLOG_KEY, String(id));
    } catch {
      // ignorar errores de almacenamiento
    }
  },
};
