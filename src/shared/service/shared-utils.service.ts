export const sharedUtils = {
  crearId(prefijo = 'id'): string {
    return `${prefijo}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  },

  slugify(texto: string): string {
    return texto
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .toLowerCase().trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  },

  formatearFecha(iso: string): string {
    if (!iso) return '';
    const [a, m, d] = iso.split('-').map(Number);
    return new Date(a, m - 1, d).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric' });
  },

  separarPorComas(texto: string): string[] {
    return texto.split(',').map((t) => t.trim()).filter(Boolean);
  },
};
