import { useCallback, useMemo, useState } from 'react';
import type { Blog } from '@blogs/model/blogs.model';
import type { Articulo } from '@articulos/model/articulos.model';
import type { FiltroBlog, PeriodoKey } from '@metricas/model/metricas.model';
import { metricasService, periodo, type DatosMetricas } from '@metricas/service/metricas.service';
import { useAsync } from '@shared/viewmodel/useAsync';

const VACIO: DatosMetricas = { blogs: [], articulos: [], visitas: [] };

export function useMetricasViewModel(blogInicialId: number | null, onNotify: (t: string) => void) {
  const { datos, cargando, error, recargar } = useAsync(metricasService.cargar, VACIO);

  const [filtroBlog, setFiltroBlog] = useState<FiltroBlog>(blogInicialId ?? 'todos');
  const [periodoKey, setPeriodoKey] = useState<PeriodoKey>('30d');
  const [busqueda, setBusqueda] = useState('');
  const [limite, setLimite] = useState(10);

  const config = periodo(periodoKey);

  const mapas = useMemo(() => ({
    articulos: new Map<number, Articulo>(datos.articulos.map((a) => [a.id, a])),
    blogs: new Map<number, Blog>(datos.blogs.map((b) => [b.id, b])),
  }), [datos]);

  const calculos = useMemo(() => {
    const { actual, anterior, inicio } = metricasService.ventanas(datos.visitas, filtroBlog, config.dias);
    const publicados = datos.articulos.filter((a) =>
      a.estado === 'publicado' && (filtroBlog === 'todos' || a.blogId === filtroBlog)).length;
    return {
      actual,
      resumen: metricasService.resumen(actual, anterior, publicados),
      serie: metricasService.serie(actual, config, inicio),
      secciones: metricasService.porSeccion(actual, mapas.articulos),
      porBlog: metricasService.porBlog(actual, datos.blogs),
      ranking: metricasService.ranking(actual, mapas.articulos, mapas.blogs),
      haySimuladas: actual.some((v) => v.simulada),
    };
  }, [datos, filtroBlog, config, mapas]);

  const rankingVisible = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const filtradas = q
      ? calculos.ranking.filter((f) => `${f.titulo} ${f.tipoEtiqueta} ${f.blog}`.toLowerCase().includes(q))
      : calculos.ranking;
    return filtradas.slice(0, limite);
  }, [calculos.ranking, busqueda, limite]);

  const nombreAlcance = filtroBlog === 'todos'
    ? 'todos los blogs'
    : mapas.blogs.get(filtroBlog)?.nombre ?? 'blog';

  const exportarCsv = useCallback(() => {
    if (calculos.ranking.length === 0) {
      onNotify('No hay lecturas en este periodo para exportar');
      return;
    }
    const fecha = new Date().toISOString().slice(0, 10);
    metricasService.exportarCsv(calculos.ranking, `metricas-${periodoKey}-${fecha}.csv`);
    onNotify('Reporte CSV descargado');
  }, [calculos.ranking, periodoKey, onNotify]);

  return {
    cargando, error, recargar,
    blogs: datos.blogs,
    totalVisitasRegistradas: datos.visitas.length,
    filtroBlog, setFiltroBlog,
    periodoKey, setPeriodoKey, config,
    busqueda, setBusqueda, limite, setLimite,
    ...calculos,
    rankingVisible,
    nombreAlcance,
    exportarCsv,
  };
}
