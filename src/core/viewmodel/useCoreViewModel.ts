import { useCallback, useEffect, useState } from 'react';
import type { AppModuleId, ToastMessage } from '@core/model/app.model';
import type { Blog } from '@blogs/model/blogs.model';
import { coreStorageService } from '@core/service/core-storage.service';
import { blogsService } from '@blogs/service/blogs.service';

export function useCoreViewModel() {
  const [activeModule, setActiveModule] = useState<AppModuleId>(() =>
    coreStorageService.resolveInitialModule(),
  );
  const [blogSeleccionado, setBlogSeleccionado] = useState<Blog | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Recupera el último blog seleccionado al abrir la app
  useEffect(() => {
    const id = coreStorageService.loadBlogId();
    if (id === null) return;
    blogsService.listar()
      .then((blogs) => setBlogSeleccionado(blogs.find((b) => b.id === id) ?? null))
      .catch(() => setBlogSeleccionado(null));
  }, []);

  useEffect(() => {
    coreStorageService.syncHash(activeModule);
  }, [activeModule]);

  useEffect(() => {
    const onHashChange = () => setActiveModule(coreStorageService.resolveInitialModule());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((moduleId: AppModuleId) => setActiveModule(moduleId), []);

  const seleccionarBlog = useCallback((blog: Blog | null) => {
    setBlogSeleccionado(blog);
    coreStorageService.saveBlogId(blog?.id ?? null);
  }, []);

  const notify = useCallback((text: string) => {
    const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  }, []);

  return { activeModule, blogSeleccionado, toasts, navigateTo, seleccionarBlog, notify };
}
