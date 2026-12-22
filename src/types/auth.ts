export interface AuthResponse {
  /** Access token (JWT). Vale 1 hora no backend. */
  token: string;
  /** Troca por uma sessão nova quando o access token vence. Rotaciona a cada uso. */
  refreshToken: string;
  userId: number;
  name: string;
  email: string;
}

/** Usuário autenticado guardado no client (sem o token). */
export interface AuthUser {
  userId: number;
  name: string;
  email: string;
}

export interface LoginPayload {
  email: string;
  password: string;
  /** "Manter conectado": 30 dias desde o último uso. Desmarcado, a sessão acaba ao fechar o navegador. */
  rememberMe?: boolean;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
}
