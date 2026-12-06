import { apiService, API_URL } from '@core/service/api.service';
import type { Blog } from '@blogs/model/blogs.model';
import { TIPOS_ARTICULO, definicionTipo, type Articulo } from '@articulos/model/articulos.model';
import { articulosService } from '@articulos/service/articulos.service';
import type {
  BarraDato, FiltroBlog, FilaRanking, Indicador, NuevaVisita, PeriodoConfig, PeriodoKey,
  PuntoSerie, Resumen, Visita,
} from '@metricas/model/metricas.model';

export const PERIODOS: PeriodoConfig[] = [
  { key: '7d', etiqueta: '7 días', descripcion: 'Últimos 7 días', dias: 7, agrupar: 'dia' },
  { key: '30d', etiqueta: '30 días', descripcion: 'Últimos 30 días', dias: 30, agrupar: 'dia' },
  { key: '90d', etiqueta: '3 meses', descripcion: 'Últimos 3 meses', dias: 90, agrupar: 'semana' },
  { key: '365d', etiqueta: '1 año', descripcion: 'Último año', dias: 365, agrupar: 'mes' },
];

export const periodo = (key: PeriodoKey) => PERIODOS.find((p) => p.key === key) ?? PERIODOS[1];

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIA_MS = 86_400_000;
const VISITANTE_KEY = 'cms_visitante_id';

export interface DatosMetricas {
  blogs: Blog[];
  articulos: Articulo[];
  visitas: Visita[];
}

// ---------- Utilidades de formato ----------

export const formato = {
  numero: (n: number) => n.toLocaleString('es-MX'),
  duracion(seg: number): string {
    if (!seg) return '0 s';
    const m = Math.floor(seg / 60);
    const s = Math.round(seg % 60);
    return m ? `${m} min ${s.toString().padStart(2, '0')} s` : `${s} s`;
  },
  variacion: (v: number | null) => (v === null ? 'sin datos previos' : `${v > 0 ? '+' : ''}${v.toFixed(1)}%`),
};

function indicador(valor: number, anterior: number): Indicador {
  return { valor, anterior, variacion: anterior > 0 ? ((valor - anterior) / anterior) * 100 : null };
}

function inicioDelDia(d: Date) {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

// ---------- Servicio ----------

export const metricasService = {
  /** Carga blogs, artículos y visitas de una sola vez. */
  async cargar(): Promise<DatosMetricas> {
    const [blogs, visitas] = await Promise.all([
      apiService.get<Blog[]>('/blogs'),
      apiService.get<Visita[]>('/visitas'),
    ]);
    const listas = await Promise.all(blogs.map((b) => articulosService.listar(b.id)));
    return { blogs, articulos: listas.flat(), visitas };
  },

  /** Identificador anónimo del navegador, para contar visitantes únicos. */
  visitanteId(): string {
    try {
      let id = window.localStorage.getItem(VISITANTE_KEY);
      if (!id) {
        id = `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        window.localStorage.setItem(VISITANTE_KEY, id);
      }
      return id;
    } catch {
      return 'v-anonimo';
    }
  },

  registrar(visita: Omit<NuevaVisita, 'visitante'>): void {
    // keepalive permite enviar la visita aunque el lector cierre la pestaña
   void fetch(`${API_URL}/api/visitas`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...visita, visitante: metricasService.visitanteId() }),
      keepalive: true,
    }).catch(() => undefined);
  },

  // ---------- Cálculos ----------

  /** Visitas del periodo actual y del periodo anterior de igual duración. */
  ventanas(visitas: Visita[], filtro: FiltroBlog, dias: number, ahora = new Date()) {
    const fin = ahora.getTime();
    const inicio = inicioDelDia(new Date(fin - (dias - 1) * DIA_MS)).getTime();
    const inicioAnterior = inicio - dias * DIA_MS;
    const delBlog = filtro === 'todos' ? visitas : visitas.filter((v) => v.blogId === filtro);
    const actual: Visita[] = [];
    const anterior: Visita[] = [];
    for (const v of delBlog) {
      const t = new Date(v.fecha).getTime();
      if (t >= inicio && t <= fin) actual.push(v);
      else if (t >= inicioAnterior && t < inicio) anterior.push(v);
    }
    return { actual, anterior, inicio: new Date(inicio) };
  },

  resumen(actual: Visita[], anterior: Visita[], publicados: number): Resumen {
    const unicos = (l: Visita[]) => new Set(l.map((v) => v.visitante)).size;
    const tiempo = (l: Visita[]) => {
      const lecturas = l.filter((v) => v.articuloId !== null && v.segundos > 0);
      return lecturas.length ? lecturas.reduce((s, v) => s + v.segundos, 0) / lecturas.length : 0;
    };
    return {
      visitas: indicador(actual.length, anterior.length),
      visitantes: indicador(unicos(actual), unicos(anterior)),
      tiempoPromedio: indicador(tiempo(actual), tiempo(anterior)),
      publicados,
    };
  },

  /** Agrupa las visitas por día, semana o mes, incluyendo los periodos sin visitas. */
  serie(actual: Visita[], config: PeriodoConfig, inicio: Date, ahora = new Date()): PuntoSerie[] {
    const puntos: PuntoSerie[] = [];
    const clave = (d: Date) => {
      if (config.agrupar === 'mes') return `${d.getFullYear()}-${d.getMonth()}`;
      if (config.agrupar === 'semana') return String(Math.floor((inicioDelDia(d).getTime() - inicio.getTime()) / (7 * DIA_MS)));
      return inicioDelDia(d).toDateString();
    };

    if (config.agrupar === 'mes') {
      const d = new Date(ahora.getFullYear(), ahora.getMonth() - 11, 1);
      for (let i = 0; i < 12; i++) {
        const m = new Date(d.getFullYear(), d.getMonth() + i, 1);
        puntos.push({ inicio: m, etiqueta: MESES[m.getMonth()], etiquetaLarga: `${MESES[m.getMonth()]} ${m.getFullYear()}`, visitas: 0 });
      }
    } else {
      const paso = config.agrupar === 'semana' ? 7 : 1;
      for (let t = inicio.getTime(); t <= ahora.getTime(); t += paso * DIA_MS) {
        const d = new Date(t);
        const etiqueta = `${d.getDate()} ${MESES[d.getMonth()]}`;
        puntos.push({ inicio: d, etiqueta, etiquetaLarga: config.agrupar === 'semana' ? `Semana del ${etiqueta}` : etiqueta, visitas: 0 });
      }
    }

    const indice = new Map(puntos.map((p, i) => [clave(p.inicio), i]));
    for (const v of actual) {
      const i = indice.get(clave(new Date(v.fecha)));
      if (i !== undefined) puntos[i].visitas++;
    }
    return puntos;
  },

  /** Lecturas y tiempo promedio por sección del blog (tipo de artículo). */
  porSeccion(actual: Visita[], articulos: Map<number, Articulo>): { lecturas: BarraDato[]; tiempo: BarraDato[] } {
    const acum = new Map<string, { n: number; seg: number; conTiempo: number }>();
    for (const v of actual) {
      if (v.articuloId === null) continue;
      const a = articulos.get(v.articuloId);
      if (!a) continue;
      const x = acum.get(a.tipo) ?? { n: 0, seg: 0, conTiempo: 0 };
      x.n++;
      if (v.segundos > 0) { x.seg += v.segundos; x.conTiempo++; }
      acum.set(a.tipo, x);
    }
    const lecturas: BarraDato[] = [];
    const tiempo: BarraDato[] = [];
    for (const t of TIPOS_ARTICULO) {
      const x = acum.get(t.key);
      if (!x) continue;
      const prom = x.conTiempo ? x.seg / x.conTiempo : 0;
      lecturas.push({ clave: t.key, etiqueta: t.plural, valor: x.n, texto: formato.numero(x.n) });
      tiempo.push({ clave: t.key, etiqueta: t.plural, valor: prom, texto: formato.duracion(prom) });
    }
    lecturas.sort((a, b) => b.valor - a.valor);
    tiempo.sort((a, b) => b.valor - a.valor);
    return { lecturas, tiempo };
  },

  porBlog(actual: Visita[], blogs: Blog[]): BarraDato[] {
    const conteo = new Map<number, number>();
    for (const v of actual) conteo.set(v.blogId, (conteo.get(v.blogId) ?? 0) + 1);
    return blogs
      .map((b) => ({ clave: String(b.id), etiqueta: b.nombre, valor: conteo.get(b.id) ?? 0, texto: formato.numero(conteo.get(b.id) ?? 0), color: b.color }))
      .sort((a, b) => b.valor - a.valor);
  },

  ranking(actual: Visita[], articulos: Map<number, Articulo>, blogs: Map<number, Blog>): FilaRanking[] {
    const acum = new Map<number, { n: number; seg: number; conTiempo: number; lectores: Set<string> }>();
    for (const v of actual) {
      if (v.articuloId === null || !articulos.has(v.articuloId)) continue;
      const x = acum.get(v.articuloId) ?? { n: 0, seg: 0, conTiempo: 0, lectores: new Set<string>() };
      x.n++;
      x.lectores.add(v.visitante);
      if (v.segundos > 0) { x.seg += v.segundos; x.conTiempo++; }
      acum.set(v.articuloId, x);
    }
    return [...acum.entries()]
      .map(([id, x]) => {
        const a = articulos.get(id)!;
        const b = blogs.get(a.blogId);
        return {
          articuloId: id,
          titulo: a.titulo,
          tipo: a.tipo,
          tipoEtiqueta: definicionTipo(a.tipo).label,
          blog: b?.nombre ?? '—',
          blogColor: b?.color ?? '#999',
          lecturas: x.n,
          lectores: x.lectores.size,
          tiempoPromedio: x.conTiempo ? x.seg / x.conTiempo : 0,
        };
      })
      .sort((a, b) => b.lecturas - a.lecturas);
  },

  exportarCsv(filas: FilaRanking[], nombreArchivo: string): void {
    const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
    const encabezado = ['Posición', 'Artículo', 'Sección', 'Blog', 'Lecturas', 'Lectores únicos', 'Tiempo promedio (s)'];
    const lineas = filas.map((f, i) => [i + 1, f.titulo, f.tipoEtiqueta, f.blog, f.lecturas, f.lectores, Math.round(f.tiempoPromedio)].map(esc).join(','));
    const blob = new Blob(['﻿' + [encabezado.map(esc).join(','), ...lineas].join('\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = nombreArchivo;
    enlace.click();
    URL.revokeObjectURL(url);
  },
};
