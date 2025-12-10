export type UserRole = 'ADMIN' | 'RIDER' | 'USER' | 'SHOPKEEPER' | 'SUPER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface AuthContextType {
  user: User | null;
  login: (jwt: string, role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
  hasRole: (role: UserRole) => boolean;
}