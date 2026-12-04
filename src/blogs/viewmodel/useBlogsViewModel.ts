import { useCallback, useState } from 'react';
import { BLOG_FORM_VACIO, type Blog, type BlogFormInput } from '@blogs/model/blogs.model';
import { blogsService } from '@blogs/service/blogs.service';
import { sharedUtils } from '@shared/service/shared-utils.service';
import { useAsync } from '@shared/viewmodel/useAsync';

export function useBlogsViewModel(onNotify: (t: string) => void) {
  const { datos: blogs, cargando, error, recargar } = useAsync(blogsService.listar, [] as Blog[]);
  const [form, setForm] = useState<BlogFormInput>(BLOG_FORM_VACIO);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [formAbierto, setFormAbierto] = useState(false);

  const cambiarCampo = useCallback(<K extends keyof BlogFormInput>(campo: K, valor: BlogFormInput[K]) => {
    setForm((prev) => {
      const nuevo = { ...prev, [campo]: valor };
      // El slug se genera solo a partir del nombre mientras se crea
      if (campo === 'nombre' && editandoId === null) nuevo.slug = sharedUtils.slugify(String(valor));
      return nuevo;
    });
  }, [editandoId]);

  const abrirNuevo = useCallback(() => {
    setForm(BLOG_FORM_VACIO);
    setEditandoId(null);
    setFormAbierto(true);
  }, []);

  const abrirEdicion = useCallback((blog: Blog) => {
    const { id, ...resto } = blog;
    setForm(resto);
    setEditandoId(id);
    setFormAbierto(true);
  }, []);

  const cerrarForm = useCallback(() => setFormAbierto(false), []);

  const guardar = useCallback(async () => {
    if (!form.nombre.trim() || !form.slug.trim()) {
      onNotify('El nombre y el slug son obligatorios');
      return;
    }
    try {
      if (editandoId === null) await blogsService.crear(form);
      else await blogsService.actualizar(editandoId, form);
      onNotify(editandoId === null ? 'Blog creado' : 'Blog actualizado');
      setFormAbierto(false);
      await recargar();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : 'No se pudo guardar');
    }
  }, [form, editandoId, onNotify, recargar]);

  const eliminar = useCallback(async (blog: Blog) => {
    if (!window.confirm(`¿Eliminar "${blog.nombre}" y todos sus artículos?`)) return false;
    await blogsService.eliminar(blog.id);
    onNotify('Blog eliminado');
    await recargar();
    return true;
  }, [onNotify, recargar]);

  return {
    blogs, cargando, error, form, editandoId, formAbierto,
    cambiarCampo, abrirNuevo, abrirEdicion, cerrarForm, guardar, eliminar,
  };
}
