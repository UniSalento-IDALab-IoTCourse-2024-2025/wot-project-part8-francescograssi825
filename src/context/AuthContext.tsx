import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import type { User, UserRole, AuthContextType } from "@/types/auth";
import { jwtDecode } from 'jwt-decode'; 
import { useNavigate } from "react-router-dom";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface JwtPayload {
  userId: string;
  role: string;
  sub: string;
  iat: number;
  exp: number;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();
  
  // Funzione helper per decodificare e impostare l'utente
  const processToken = (token: string, roleOverride?: UserRole) => {
    try {
      const decoded = jwtDecode<JwtPayload>(token);
      
      // Controllo scadenza (Date.now() è in ms, exp è in secondi)
      if (decoded.exp * 1000 < Date.now()) {
        logout(); 
        return;
      }

      const userRole = roleOverride || (decoded.role as UserRole);
      
      setUser({
        id: decoded.userId,
        name: decoded.sub, 
        email: "", // Se l'email è nel token, estraila qui
        role: userRole,
      });
    } catch (e) {
      console.error("Token non valido", e);
      logout();
    }
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedRole = localStorage.getItem('role') as UserRole | null;

    if (token && storedRole) {
      processToken(token, storedRole);
    }
  }, []); 

  const login = (jwt: string, role: UserRole) => {
    localStorage.setItem('token', jwt);
    localStorage.setItem('role', role);
    processToken(jwt, role);
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    navigate('/login', { replace: true }); 
  };

  const hasRole = (requiredRole: UserRole) => {
    if (!user) return false;
    if (user.role === 'SUPER') return true; 
    return user.role === requiredRole;
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}