# CMS Multi-blog

CMS para crear y administrar varios blogs. Arquitectura MVVM por módulo, igual que el ejemplo del profesor.

- backend/  → API en FastAPI (Python). Guarda todo en backend/datos.json
- frontend/ → React + TypeScript + Vite

## Estructura del frontend

Cada módulo tiene cuatro carpetas:

- model/     tipos e interfaces (qué datos existen)
- service/   comunicación con la API y lógica sin estado
- viewmodel/ hooks con el estado y las acciones (use...ViewModel)
- view/      componentes visuales y CSS

Módulos:

- core/      navegación, blog seleccionado, notificaciones, servicio base de la API
- shared/    utilidades comunes (slug, fechas, carga asíncrona, toasts)
- blogs/     crear, editar, eliminar y elegir blogs
- articulos/ editor de artículos por tipo, estado y bloques
- publico/   vista pública del blog (lo que ven los lectores)

Jerarquía de contenido: Blog → Tipo de artículo → Bloque.
Tipos: presentación, proyecto, evento, anécdota y cuatrimestre (ver articulos/model/articulos.model.ts).

## Cómo correrlo (dos terminales)

Terminal 1, backend:

    cd backend
    python -m pip install fastapi uvicorn
    python -m uvicorn main:app --reload --port 8001

Terminal 2, frontend:

    cd frontend
    npm install
    npm run dev

Abrir http://localhost:5173
