import type { ReactNode } from 'react';
import '@core/view/app-shell.css';
import { ToastStack } from '@shared/view/ToastStack';
import type { AppModuleId, ToastMessage } from '@core/model/app.model';
import type { Blog } from '@blogs/model/blogs.model';

interface AppShellProps {
  activeModule: AppModuleId;
  blogSeleccionado: Blog | null;
  toasts: ToastMessage[];
  onNavigate: (moduleId: AppModuleId) => void;
  children: ReactNode;
}

const NAV_ITEMS: { id: AppModuleId; label: string; description: string }[] = [
  { id: 'blogs', label: 'Blogs', description: 'Crear y elegir el blog a administrar' },
  { id: 'articulos', label: 'Artículos', description: 'Escribir entradas por tipo y estado' },
  { id: 'publico', label: 'Vista pública', description: 'Cómo ven el blog los lectores' },
  { id: 'metricas', label: 'Métricas', description: 'Visitas, lecturas y artículos más leídos' },
];

export function AppShell({ activeModule, blogSeleccionado, toasts, onNavigate, children }: AppShellProps) {
  return (
    <div className="shell">
      <aside className="shell-nav">
        <div className="shell-brand"><span className="shell-brand-mark" aria-hidden="true"><span /></span>CMS Multi-blog</div>
        <nav>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={`shell-nav-item ${activeModule === item.id ? 'is-active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <strong>{item.label}</strong>
              <span>{item.description}</span>
            </button>
          ))}
        </nav>
        <div className="shell-blog-actual">
          <small>Blog seleccionado</small>
          {blogSeleccionado ? (
            <span><i style={{ background: blogSeleccionado.color }} />{blogSeleccionado.nombre}</span>
          ) : (
            <span className="muted">Ninguno</span>
          )}
        </div>
      </aside>
      <main className="shell-main">{children}</main>
      <ToastStack toasts={toasts} />
    </div>
  );
}
