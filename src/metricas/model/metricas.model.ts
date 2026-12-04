import type { TipoArticulo } from '@articulos/model/articulos.model';

/** Una visita registrada por la vista pública (o por el simulador). */
export interface Visita {
  id: number;
  blogId: number;
  articuloId: number | null;   // null = portada del blog
  visitante: string;
  fecha: string;               // ISO
  segundos: number;
  simulada: boolean;
}

export type NuevaVisita = Pick<Visita, 'blogId' | 'articuloId' | 'visitante' | 'segundos'>;

export type PeriodoKey = '7d' | '30d' | '90d' | '365d';

export interface PeriodoConfig {
  key: PeriodoKey;
  etiqueta: string;
  descripcion: string;
  dias: number;
  agrupar: 'dia' | 'semana' | 'mes';
}

export type FiltroBlog = number | 'todos';

export interface Indicador {
  valor: number;
  anterior: number;
  /** Variación porcentual frente al periodo anterior; null si no hay base para comparar. */
  variacion: number | null;
}

export interface Resumen {
  visitas: Indicador;
  visitantes: Indicador;
  tiempoPromedio: Indicador;   // segundos
  publicados: number;
}

export interface PuntoSerie {
  inicio: Date;
  etiqueta: string;
  etiquetaLarga: string;
  visitas: number;
}

export interface BarraDato {
  clave: string;
  etiqueta: string;
  valor: number;
  texto: string;     // valor formateado para mostrar
  color?: string;
}

export interface FilaRanking {
  articuloId: number;
  titulo: string;
  tipo: TipoArticulo;
  tipoEtiqueta: string;
  blog: string;
  blogColor: string;
  lecturas: number;
  lectores: number;
  tiempoPromedio: number;
}
