/**
 * Capa 2: Tipo de artículo. Capa 3: Bloques de contenido.
 * Cada tipo define sus campos extra; así un blog nuevo reutiliza los mismos tipos.
 */
export type TipoArticulo = 'presentacion' | 'proyecto' | 'evento' | 'anecdota' | 'cuatrimestre';

export type EstadoArticulo = 'borrador' | 'revision' | 'publicado';

export type TipoBloque = 'parrafo' | 'subtitulo' | 'imagen' | 'cita' | 'lista' | 'codigo';

export interface Bloque {
  id: string;
  tipo: TipoBloque;
  texto: string;
  url: string;
}

export interface Articulo {
  id: number;
  blogId: number;
  tipo: TipoArticulo;
  titulo: string;
  resumen: string;
  portada: string;
  estado: EstadoArticulo;
  fecha: string;
  etiquetas: string[];
  extra: Record<string, string>;
  bloques: Bloque[];
}

export type ArticuloInput = Omit<Articulo, 'id'>;

export interface CampoExtraDefinicion {
  clave: string;
  etiqueta: string;
  tipoInput: 'text' | 'date' | 'number' | 'url' | 'textarea';
  ayuda?: string;
}

export interface TipoArticuloDefinicion {
  key: TipoArticulo;
  label: string;
  plural: string;
  descripcion: string;
  campos: CampoExtraDefinicion[];
}

export const TIPOS_ARTICULO: TipoArticuloDefinicion[] = [
  {
    key: 'presentacion',
    label: 'Presentación',
    plural: 'Presentación',
    descripcion: 'Quién eres y de qué trata el blog.',
    campos: [],
  },
  {
    key: 'proyecto',
    label: 'Proyecto',
    plural: 'Mis proyectos',
    descripcion: 'Proyectos de software que has desarrollado.',
    campos: [
      { clave: 'tecnologias', etiqueta: 'Tecnologías', tipoInput: 'text', ayuda: 'Separadas por coma' },
      { clave: 'repositorio', etiqueta: 'Repositorio', tipoInput: 'url' },
      { clave: 'aprendizaje', etiqueta: 'Qué aprendí', tipoInput: 'textarea' },
    ],
  },
  {
    key: 'evento',
    label: 'Evento',
    plural: 'Eventos de la universidad',
    descripcion: 'Hackathons, conferencias y actividades de la escuela.',
    campos: [
      { clave: 'fechaEvento', etiqueta: 'Fecha del evento', tipoInput: 'date' },
      { clave: 'lugar', etiqueta: 'Lugar', tipoInput: 'text' },
      { clave: 'categoria', etiqueta: 'Categoría', tipoInput: 'text', ayuda: 'Hackathon, conferencia, concurso…' },
    ],
  },
  {
    key: 'anecdota',
    label: 'Anécdota',
    plural: 'Anécdotas',
    descripcion: 'Historias cortas de la vida diaria.',
    campos: [],
  },
  {
    key: 'cuatrimestre',
    label: 'Cuatrimestre',
    plural: 'Mi vida en la carrera',
    descripcion: 'Cómo cambió tu vida en cada cuatrimestre.',
    campos: [
      { clave: 'numero', etiqueta: 'Número de cuatrimestre', tipoInput: 'number' },
      { clave: 'cambios', etiqueta: 'Qué cambió en mí', tipoInput: 'textarea' },
    ],
  },
];

export const TIPOS_BLOQUE: { tipo: TipoBloque; label: string }[] = [
  { tipo: 'parrafo', label: 'Párrafo' },
  { tipo: 'subtitulo', label: 'Subtítulo' },
  { tipo: 'imagen', label: 'Imagen' },
  { tipo: 'cita', label: 'Cita' },
  { tipo: 'lista', label: 'Lista' },
  { tipo: 'codigo', label: 'Código' },
];

export const ESTADOS: { value: EstadoArticulo; label: string }[] = [
  { value: 'borrador', label: 'Borrador' },
  { value: 'revision', label: 'En revisión' },
  { value: 'publicado', label: 'Publicado' },
];

export const definicionTipo = (tipo: TipoArticulo): TipoArticuloDefinicion =>
  TIPOS_ARTICULO.find((t) => t.key === tipo) ?? TIPOS_ARTICULO[0];
