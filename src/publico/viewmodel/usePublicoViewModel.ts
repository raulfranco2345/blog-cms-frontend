import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Blog } from '@blogs/model/blogs.model';
import type { Articulo } from '@articulos/model/articulos.model';
import { publicoService } from '@publico/service/publico.service';
import { metricasService } from '@metricas/service/metricas.service';
import { useAsync } from '@shared/viewmodel/useAsync';

// Evita contar dos veces la misma portada (React StrictMode monta los efectos dos veces en desarrollo)
let ultimaPortada = { blogId: -1, t: 0 };

export function usePublicoViewModel(blog: Blog) {
  const cargar = useCallback(() => publicoService.cargarPublicados(blog.id), [blog.id]);
  const { datos, cargando, error } = useAsync(cargar, [] as Articulo[]);
  const [abierto, setAbierto] = useState<Articulo | null>(null);
  const lectura = useRef<{ articuloId: number; inicio: number } | null>(null);

  const secciones = useMemo(() => publicoService.agrupar(datos), [datos]);

  /** Registra la lectura en curso con los segundos que duró. */
  const cerrarLectura = useCallback(() => {
    const l = lectura.current;
    if (!l) return;
    lectura.current = null;
    const segundos = Math.round((Date.now() - l.inicio) / 1000);
    metricasService.registrar({ blogId: blog.id, articuloId: l.articuloId, segundos });
  }, [blog.id]);

  // Visita a la portada del blog
  useEffect(() => {
    const ahora = Date.now();
    if (ultimaPortada.blogId === blog.id && ahora - ultimaPortada.t < 2000) return;
    ultimaPortada = { blogId: blog.id, t: ahora };
    metricasService.registrar({ blogId: blog.id, articuloId: null, segundos: 0 });
  }, [blog.id]);

  // Si el lector cierra la pestaña o cambia de sección, se guarda la lectura
  useEffect(() => {
    window.addEventListener('pagehide', cerrarLectura);
    return () => {
      window.removeEventListener('pagehide', cerrarLectura);
      cerrarLectura();
    };
  }, [cerrarLectura]);

  const abrir = useCallback((a: Articulo) => {
    cerrarLectura();
    lectura.current = { articuloId: a.id, inicio: Date.now() };
    setAbierto(a);
    window.scrollTo({ top: 0 });
  }, [cerrarLectura]);

  const volver = useCallback(() => {
    cerrarLectura();
    setAbierto(null);
  }, [cerrarLectura]);

  return { secciones, total: datos.length, cargando, error, abierto, abrir, volver };
}
