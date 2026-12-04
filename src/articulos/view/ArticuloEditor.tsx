import { ESTADOS, TIPOS_ARTICULO, TIPOS_BLOQUE, definicionTipo, type EstadoArticulo, type TipoArticulo } from '@articulos/model/articulos.model';
import type { useArticulosViewModel } from '@articulos/viewmodel/useArticulosViewModel';
import { BloqueEditor } from '@articulos/view/BloqueEditor';
import { sharedUtils } from '@shared/service/shared-utils.service';

type ArticulosVM = ReturnType<typeof useArticulosViewModel>;

export function ArticuloEditor({ vm }: { vm: ArticulosVM }) {
  const art = vm.borrador!;
  const tipo = definicionTipo(art.tipo);

  return (
    <form className="card editor" onSubmit={(e) => { e.preventDefault(); void vm.guardar(); }}>
      <div className="editor-head">
        <h2>{vm.editandoId === null ? `Nuevo: ${tipo.label}` : `Editar: ${tipo.label}`}</h2>
        {vm.cambiosSinGuardar && <span className="badge badge-revision">Cambios sin guardar</span>}
      </div>

      <div className="field-row">
        <label className="field">Tipo
          <select value={art.tipo} onChange={(e) => vm.actualizar({ tipo: e.target.value as TipoArticulo })}>
            {TIPOS_ARTICULO.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
          </select>
        </label>
        <label className="field">Estado
          <select value={art.estado} onChange={(e) => vm.actualizar({ estado: e.target.value as EstadoArticulo })}>
            {ESTADOS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        </label>
      </div>

      <label className="field">Título
        <input value={art.titulo} onChange={(e) => vm.actualizar({ titulo: e.target.value })} required />
      </label>
      <label className="field">Resumen
        <textarea value={art.resumen} onChange={(e) => vm.actualizar({ resumen: e.target.value })} />
      </label>
      <div className="field-row">
        <label className="field">Fecha de publicación
          <input type="date" value={art.fecha} onChange={(e) => vm.actualizar({ fecha: e.target.value })} />
        </label>
        <label className="field">Etiquetas (separadas por coma)
          <input
            value={art.etiquetas.join(', ')}
            onChange={(e) => vm.actualizar({ etiquetas: sharedUtils.separarPorComas(e.target.value) })}
          />
        </label>
      </div>
      <label className="field">Imagen de portada (URL, opcional)
        <input type="url" value={art.portada} onChange={(e) => vm.actualizar({ portada: e.target.value })} />
      </label>

      {tipo.campos.length > 0 && (
        <fieldset className="extra">
          <legend>Datos de {tipo.label.toLowerCase()}</legend>
          {tipo.campos.map((c) => (
            <label key={c.clave} className="field">
              <span>{c.etiqueta}{c.ayuda && <span className="muted"> ({c.ayuda})</span>}</span>
              {c.tipoInput === 'textarea' ? (
                <textarea value={art.extra[c.clave] ?? ''} onChange={(e) => vm.actualizarExtra(c.clave, e.target.value)} />
              ) : (
                <input
                  type={c.tipoInput}
                  value={art.extra[c.clave] ?? ''}
                  onChange={(e) => vm.actualizarExtra(c.clave, e.target.value)}
                />
              )}
            </label>
          ))}
        </fieldset>
      )}

      <h3 className="bloques-titulo">Contenido</h3>
      {art.bloques.map((b, i) => (
        <BloqueEditor
          key={b.id}
          bloque={b}
          esPrimero={i === 0}
          esUltimo={i === art.bloques.length - 1}
          onCambiar={(cambios) => vm.actualizarBloque(b.id, cambios)}
          onMover={(dir) => vm.moverBloque(b.id, dir)}
          onEliminar={() => vm.eliminarBloque(b.id)}
        />
      ))}
      <div className="agregar-bloque">
        <span className="muted">Agregar bloque:</span>
        {TIPOS_BLOQUE.map((t) => (
          <button type="button" key={t.tipo} className="btn btn-sm" onClick={() => vm.agregarBloque(t.tipo)}>
            {t.label}
          </button>
        ))}
      </div>

      <div className="editor-acciones">
        {vm.editandoId !== null && (
          <button type="button" className="btn btn-danger" onClick={() => void vm.eliminar()}>Eliminar</button>
        )}
        <span className="spacer" />
        <button type="button" className="btn" onClick={vm.cerrar}>Cerrar</button>
        <button type="submit" className="btn btn-primary">Guardar</button>
      </div>
    </form>
  );
}
