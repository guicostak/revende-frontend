/**
 * Acesso seguro ao localStorage.
 *
 * Componentes de página são renderizados no servidor antes de hidratar, então
 * `window` pode não existir. Toda leitura/escrita passa por aqui.
 */

export const storage = {
  get(key: string): string | null {
    if (typeof window === 'undefined') return null;
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },

  getJson<T>(key: string): T | null {
    const raw = storage.get(key);
    if (!raw) return null;
    try {
      return JSON.parse(raw) as T;
    } catch {
      storage.remove(key);
      return null;
    }
  },

  set(key: string, value: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      /* quota cheia ou storage bloqueado — ignorar */
    }
  },

  setJson(key: string, value: unknown): void {
    storage.set(key, JSON.stringify(value));
  },

  remove(key: string): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignorar */
    }
  },
};

const MARCA_DE_NAVEGADOR_ABERTO = 'revende_navegador_aberto';

/**
 * Marca que vive enquanto o navegador estiver aberto: um cookie sem data de validade,
 * que o navegador apaga ao fechar. É como "não manter conectado" descobre, na volta,
 * que o navegador foi fechado — o `localStorage` sozinho não sabe, e o
 * `sessionStorage` não serviria porque cada aba nova começa com ele vazio.
 */
export const browserSessionMarker = {
  set(): void {
    if (typeof document === 'undefined') return;
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${MARCA_DE_NAVEGADOR_ABERTO}=1; Path=/; SameSite=Lax${secure}`;
  },

  exists(): boolean {
    if (typeof document === 'undefined') return false;
    return document.cookie.split('; ').some((par) => par === `${MARCA_DE_NAVEGADOR_ABERTO}=1`);
  },

  remove(): void {
    if (typeof document === 'undefined') return;
    document.cookie = `${MARCA_DE_NAVEGADOR_ABERTO}=; Path=/; Max-Age=0; SameSite=Lax`;
  },
};
