import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const ruta = (carpeta: string) => fileURLToPath(new URL(`./src/${carpeta}`, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@core': ruta('core'),
      '@shared': ruta('shared'),
      '@blogs': ruta('blogs'),
      '@articulos': ruta('articulos'),
      '@publico': ruta('publico'),
      '@metricas': ruta('metricas'),
    },
  },
  server: {
    // Las peticiones a /api se envían a FastAPI (puerto 8001)
    proxy: { '/api': 'http://localhost:8001' },
  },
});
