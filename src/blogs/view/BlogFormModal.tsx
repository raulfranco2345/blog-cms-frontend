import type { BlogFormInput } from '@blogs/model/blogs.model';

interface BlogFormModalProps {
  form: BlogFormInput;
  esEdicion: boolean;
  onCambiar: <K extends keyof BlogFormInput>(campo: K, valor: BlogFormInput[K]) => void;
  onGuardar: () => void;
  onCerrar: () => void;
}

export function BlogFormModal({ form, esEdicion, onCambiar, onGuardar, onCerrar }: BlogFormModalProps) {
  return (
    <div className="modal-fondo" onClick={onCerrar}>
      <form
        className="card modal"
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => { e.preventDefault(); onGuardar(); }}
      >
        <h2>{esEdicion ? 'Editar blog' : 'Nuevo blog'}</h2>
        <label className="field">Nombre
          <input value={form.nombre} onChange={(e) => onCambiar('nombre', e.target.value)} required />
        </label>
        <label className="field">Slug (dirección corta)
          <input value={form.slug} onChange={(e) => onCambiar('slug', e.target.value)} required />
        </label>
        <label className="field">Descripción
          <textarea value={form.descripcion} onChange={(e) => onCambiar('descripcion', e.target.value)} />
        </label>
        <div className="field-row">
          <label className="field">Autor
            <input value={form.autor} onChange={(e) => onCambiar('autor', e.target.value)} />
          </label>
          <label className="field">Color principal
            <input type="color" value={form.color} onChange={(e) => onCambiar('color', e.target.value)} />
          </label>
        </div>
        <div className="modal-acciones">
          <button type="button" className="btn" onClick={onCerrar}>Cancelar</button>
          <button type="submit" className="btn btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  );
}
