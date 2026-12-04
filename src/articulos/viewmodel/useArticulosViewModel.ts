import { useCallback, useMemo, useState } from 'react';
import type { Blog } from '@blogs/model/blogs.model';
import type {
  Articulo, ArticuloInput, Bloque, EstadoArticulo, TipoArticulo, TipoBloque,
} from '@articulos/model/articulos.model';
import { articulosService } from '@articulos/service/articulos.service';
import { useAsync } from '@shared/viewmodel/useAsync';

export type FiltroTipo = TipoArticulo | 'todos';
export type FiltroEstado = EstadoArticulo | 'todos';

export function useArticulosViewModel(blog: Blog, onNotify: (t: string) => void) {
  const cargar = useCallback(() => articulosService.listar(blog.id), [blog.id]);
  const { datos: articulos, cargando, error, recargar } = useAsync(cargar, [] as Articulo[]);

  const [filtroTipo, setFiltroTipo] = useState<FiltroTipo>('todos');
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>('todos');
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [borrador, setBorrador] = useState<ArticuloInput | null>(null);
  const [cambiosSinGuardar, setCambiosSinGuardar] = useState(false);

  const visibles = useMemo(() => articulos.filter((a) =>
    (filtroTipo === 'todos' || a.tipo === filtroTipo) &&
    (filtroEstado === 'todos' || a.estado === filtroEstado),
  ), [articulos, filtroTipo, filtroEstado]);

  const confirmarDescarte = () =>
    !cambiosSinGuardar || window.confirm('Tienes cambios sin guardar. ¿Descartarlos?');

  // ---- Abrir / cerrar editor ----
  const nuevo = useCallback((tipo: TipoArticulo) => {
    if (!confirmarDescarte()) return;
    setEditandoId(null);
    setBorrador(articulosService.nuevoArticulo(blog.id, tipo));
    setCambiosSinGuardar(false);
  }, [blog.id, cambiosSinGuardar]);

  const abrir = useCallback((articulo: Articulo) => {
    if (!confirmarDescarte()) return;
    const { id, ...resto } = articulo;
    setEditandoId(id);
    setBorrador(structuredClone(resto));
    setCambiosSinGuardar(false);
  }, [cambiosSinGuardar]);

  const cerrar = useCallback(() => {
    if (!confirmarDescarte()) return;
    setBorrador(null);
    setEditandoId(null);
    setCambiosSinGuardar(false);
  }, [cambiosSinGuardar]);

  // ---- Edición de campos ----
  const actualizar = useCallback((cambios: Partial<ArticuloInput>) => {
    setBorrador((prev) => (prev ? { ...prev, ...cambios } : prev));
    setCambiosSinGuardar(true);
  }, []);

  const actualizarExtra = useCallback((clave: string, valor: string) => {
    setBorrador((prev) => (prev ? { ...prev, extra: { ...prev.extra, [clave]: valor } } : prev));
    setCambiosSinGuardar(true);
  }, []);

  // ---- Bloques ----
  const modificarBloques = useCallback((fn: (bloques: Bloque[]) => Bloque[]) => {
    setBorrador((prev) => (prev ? { ...prev, bloques: fn(prev.bloques) } : prev));
    setCambiosSinGuardar(true);
  }, []);

  const agregarBloque = useCallback((tipo: TipoBloque) =>
    modificarBloques((b) => [...b, articulosService.nuevoBloque(tipo)]), [modificarBloques]);

  const actualizarBloque = useCallback((id: string, cambios: Partial<Bloque>) =>
    modificarBloques((b) => b.map((x) => (x.id === id ? { ...x, ...cambios } : x))), [modificarBloques]);

  const eliminarBloque = useCallback((id: string) =>
    modificarBloques((b) => b.filter((x) => x.id !== id)), [modificarBloques]);

  const moverBloque = useCallback((id: string, direccion: -1 | 1) =>
    modificarBloques((b) => {
      const i = b.findIndex((x) => x.id === id);
      const j = i + direccion;
      if (i < 0 || j < 0 || j >= b.length) return b;
      const copia = [...b];
      [copia[i], copia[j]] = [copia[j], copia[i]];
      return copia;
    }), [modificarBloques]);

  // ---- Guardar / eliminar ----
  const guardar = useCallback(async () => {
    if (!borrador) return;
    if (!borrador.titulo.trim()) {
      onNotify('El artículo necesita un título');
      return;
    }
    try {
      const guardado = editandoId === null
        ? await articulosService.crear(borrador)
        : await articulosService.actualizar(editandoId, borrador);
      setEditandoId(guardado.id);
      setCambiosSinGuardar(false);
      onNotify('Artículo guardado');
      await recargar();
    } catch (e) {
      onNotify(e instanceof Error ? e.message : 'No se pudo guardar');
    }
  }, [borrador, editandoId, onNotify, recargar]);

  const eliminar = useCallback(async () => {
    if (editandoId === null || !window.confirm('¿Eliminar este artículo?')) return;
    await articulosService.eliminar(editandoId);
    setBorrador(null);
    setEditandoId(null);
    setCambiosSinGuardar(false);
    onNotify('Artículo eliminado');
    await recargar();
  }, [editandoId, onNotify, recargar]);

  return {
    articulos, visibles, cargando, error,
    filtroTipo, setFiltroTipo, filtroEstado, setFiltroEstado,
    editandoId, borrador, cambiosSinGuardar,
    nuevo, abrir, cerrar, actualizar, actualizarExtra,
    agregarBloque, actualizarBloque, eliminarBloque, moverBloque,
    guardar, eliminar,
  };
}
