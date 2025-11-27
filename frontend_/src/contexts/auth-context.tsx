// src/contexts/auth-context.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface User {
  id: number;
  username: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('access_token');
    if (token) {
      // In a real app, you would validate the token with the server
      // For now, we'll just set a mock user
      setUser({
        id: 1,
        username: 'demo',
        email: 'demo@example.com'
      });
    }
    setLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    // In a real app, you would make an API call to your backend
    // For now, we'll just set a mock user
    const mockUser = {
      id: 1,
      username,
      email: `${username}@example.com`
    };
    localStorage.setItem('access_token', 'mock-jwt-token');
    setUser(mockUser);
    navigate('/');
  };

  const register = async (username: string, email: string, password: string) => {
    // In a real app, you would make an API call to your backend
    // For now, we'll just log in the user
    await login(username, password);
  };

  const logout = () => {
    localStorage.removeItem('access_token');
    setUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};