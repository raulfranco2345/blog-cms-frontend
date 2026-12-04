import { useCoreViewModel } from '@core/viewmodel/useCoreViewModel';
import { AppShell } from '@core/view/AppShell';
import { BlogsView } from '@blogs/view/BlogsView';
import { ArticulosView } from '@articulos/view/ArticulosView';
import { PublicoView } from '@publico/view/PublicoView';
import { MetricasView } from '@metricas/view/MetricasView';

export function App() {
  const core = useCoreViewModel();

  return (
    <AppShell
      activeModule={core.activeModule}
      blogSeleccionado={core.blogSeleccionado}
      toasts={core.toasts}
      onNavigate={core.navigateTo}
    >
      {core.activeModule === 'blogs' ? (
        <BlogsView
          blogSeleccionadoId={core.blogSeleccionado?.id ?? null}
          onSeleccionarBlog={core.seleccionarBlog}
          onAdministrar={(blog) => { core.seleccionarBlog(blog); core.navigateTo('articulos'); }}
          onVerPublico={(blog) => { core.seleccionarBlog(blog); core.navigateTo('publico'); }}
          onNotify={core.notify}
        />
      ) : core.activeModule === 'metricas' ? (
        <MetricasView
          blogInicialId={core.blogSeleccionado?.id ?? null}
          onNotify={core.notify}
        />
      ) : !core.blogSeleccionado ? (
        <div className="vacio">
          <p>Primero selecciona un blog en la sección Blogs.</p>
          <button className="btn btn-primary" onClick={() => core.navigateTo('blogs')}>Ir a Blogs</button>
        </div>
      ) : core.activeModule === 'articulos' ? (
        <ArticulosView blog={core.blogSeleccionado} onNotify={core.notify} />
      ) : (
        <PublicoView blog={core.blogSeleccionado} />
      )}
    </AppShell>
  );
}

export default App;
