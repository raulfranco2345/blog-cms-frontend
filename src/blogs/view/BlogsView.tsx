import type { CSSProperties } from 'react';
import '@blogs/view/blogs.css';
import type { Blog } from '@blogs/model/blogs.model';
import { useBlogsViewModel } from '@blogs/viewmodel/useBlogsViewModel';
import { BlogFormModal } from '@blogs/view/BlogFormModal';

interface BlogsViewProps {
  blogSeleccionadoId: number | null;
  onSeleccionarBlog: (blog: Blog | null) => void;
  onAdministrar: (blog: Blog) => void;
  onVerPublico: (blog: Blog) => void;
  onNotify: (text: string) => void;
}

export function BlogsView({ blogSeleccionadoId, onSeleccionarBlog, onAdministrar, onVerPublico, onNotify }: BlogsViewProps) {
  const vm = useBlogsViewModel(onNotify);

  const eliminar = async (blog: Blog) => {
    const ok = await vm.eliminar(blog);
    if (ok && blog.id === blogSeleccionadoId) onSeleccionarBlog(null);
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <h1>Blogs</h1>
          <p>Cada blog tiene sus propios artículos. Elige uno para administrarlo.</p>
        </div>
        <button className="btn btn-primary" onClick={vm.abrirNuevo}>Nuevo blog</button>
      </div>

      {vm.cargando && <p className="muted">Cargando…</p>}
      {vm.error && <p className="error">No se pudo conectar con la API: {vm.error}</p>}

      <div className="blogs-grid">
        {vm.blogs.map((blog) => (
          <article
            key={blog.id}
            className={`card blog-card ${blog.id === blogSeleccionadoId ? 'is-selected' : ''}`}
            style={{ "--card-color": blog.color } as CSSProperties}
          >
            <h3>{blog.nombre}</h3>
            <p className="blog-slug">/{blog.slug}</p>
            <p>{blog.descripcion || <span className="muted">Sin descripción</span>}</p>
            <p className="muted blog-autor">Autor: {blog.autor || '—'}</p>
            <div className="blog-actions">
              <button className="btn btn-primary btn-sm" onClick={() => onAdministrar(blog)}>Administrar</button>
              <button className="btn btn-sm" onClick={() => onVerPublico(blog)}>Ver blog</button>
              <button className="btn btn-sm" onClick={() => vm.abrirEdicion(blog)}>Editar</button>
              <button className="btn btn-sm btn-danger" onClick={() => eliminar(blog)}>Eliminar</button>
            </div>
          </article>
        ))}
      </div>

      {vm.formAbierto && (
        <BlogFormModal
          form={vm.form}
          esEdicion={vm.editandoId !== null}
          onCambiar={vm.cambiarCampo}
          onGuardar={vm.guardar}
          onCerrar={vm.cerrarForm}
        />
      )}
    </section>
  );
}
