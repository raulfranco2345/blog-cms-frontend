/**
 * Servicio base para comunicarse con la API de FastAPI.
 * Vite redirige /api a http://localhost:8001 (ver vite.config.ts).
 */
export const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
const BASE_URL = `${API_URL}/api`;

async function request<T>(ruta: string, opciones: RequestInit = {}): Promise<T> {
  const res = await fetch(`${BASE_URL}${ruta}`, {
    headers: { 'Content-Type': 'application/json' },
    ...opciones,
  });
  if (!res.ok) {
    let detalle = `Error ${res.status}`;
    try {
      const cuerpo = await res.json();
      if (typeof cuerpo.detail === 'string') detalle = cuerpo.detail;
    } catch {
      // respuesta sin JSON
    }
    throw new Error(detalle);
  }
  return res.json() as Promise<T>;
}

export const apiService = {
  get: <T>(ruta: string) => request<T>(ruta),
  post: <T>(ruta: string, datos: unknown) => request<T>(ruta, { method: 'POST', body: JSON.stringify(datos) }),
  put: <T>(ruta: string, datos: unknown) => request<T>(ruta, { method: 'PUT', body: JSON.stringify(datos) }),
  delete: <T>(ruta: string) => request<T>(ruta, { method: 'DELETE' }),
};
