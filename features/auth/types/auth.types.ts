export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthSession {
  userId: string;
  email: string;
  accessToken: string;
}

export interface AuthUser {
  id: string;
  email: string;
  phone?: string;
}
