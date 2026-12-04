import { TIPOS_BLOQUE, type Bloque, type TipoBloque } from '@articulos/model/articulos.model';

interface BloqueEditorProps {
  bloque: Bloque;
  esPrimero: boolean;
  esUltimo: boolean;
  onCambiar: (cambios: Partial<Bloque>) => void;
  onMover: (direccion: -1 | 1) => void;
  onEliminar: () => void;
}

const AYUDA: Record<TipoBloque, string> = {
  parrafo: 'Escribe el texto del párrafo',
  subtitulo: 'Texto del subtítulo',
  imagen: 'Pie de foto (opcional)',
  cita: 'Texto de la cita',
  lista: 'Un elemento por línea',
  codigo: 'Pega aquí tu código',
};

export function BloqueEditor({ bloque, esPrimero, esUltimo, onCambiar, onMover, onEliminar }: BloqueEditorProps) {
  return (
    <div className={`bloque bloque-${bloque.tipo}`}>
      <div className="bloque-barra">
        <select value={bloque.tipo} onChange={(e) => onCambiar({ tipo: e.target.value as TipoBloque })}>
          {TIPOS_BLOQUE.map((t) => <option key={t.tipo} value={t.tipo}>{t.label}</option>)}
        </select>
        <span className="spacer" />
        <button type="button" className="btn btn-sm" disabled={esPrimero} onClick={() => onMover(-1)} title="Subir">↑</button>
        <button type="button" className="btn btn-sm" disabled={esUltimo} onClick={() => onMover(1)} title="Bajar">↓</button>
        <button type="button" className="btn btn-sm btn-danger" onClick={onEliminar} title="Eliminar bloque">✕</button>
      </div>
      {bloque.tipo === 'imagen' && (
        <input
          type="url"
          placeholder="URL de la imagen"
          value={bloque.url}
          onChange={(e) => onCambiar({ url: e.target.value })}
        />
      )}
      {bloque.tipo === 'subtitulo' ? (
        <input placeholder={AYUDA.subtitulo} value={bloque.texto} onChange={(e) => onCambiar({ texto: e.target.value })} />
      ) : (
        <textarea
          placeholder={AYUDA[bloque.tipo]}
          value={bloque.texto}
          rows={bloque.tipo === 'imagen' ? 1 : 3}
          onChange={(e) => onCambiar({ texto: e.target.value })}
        />
      )}
    </div>
  );
}
