import { useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [initialUserId] = useState(() => {
    const storedUserId = localStorage.getItem('user_id');
    return storedUserId ? parseInt(storedUserId) : null;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(initialUserId !== null);
  const [userId, setUserId] = useState<number | null>(initialUserId);

  const login = async (email: string, password: string) => {
    await authService.login({ email, password }); // local storage handled in authService
    setIsAuthenticated(true);
    const id = authService.getId();
    setUserId(id != null ? parseInt(id) : null);
  };

  const logout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
    setUserId(null);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, userId, login, logout, loading: false }}>
      {children}
    </AuthContext.Provider>
  );
}

