import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';

interface AuthContextType {
  isAuthenticated: boolean;
  userId: number | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  // Check if user is already logged in on mount
  useEffect(() => {
    const token = authService.getToken();
    const storedUserId = localStorage.getItem('user_id');

    if (token && storedUserId) {
      setIsAuthenticated(true);
      setUserId(parseInt(storedUserId));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    await authService.login({ email, password }); // local storage handled in authService
    setIsAuthenticated(true);
    const id = authService.getId();
    setUserId(id != null ? parseInt(id) : null);
  };

  const logout = () => {
    authService.logout();
    setIsAuthenticated(false);
    setUserId(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userId, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to use auth
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}