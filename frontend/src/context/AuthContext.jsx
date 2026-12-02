import React, { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { getAuthToken } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(authService.getCurrentAdmin());
  const [isAuthenticated, setIsAuthenticated] = useState(!!getAuthToken());

  useEffect(() => {
    const token = getAuthToken();
    const currentAdmin = authService.getCurrentAdmin();
    setIsAuthenticated(!!token && !!currentAdmin);
    setAdmin(currentAdmin);
  }, []);

  const login = async (username, password) => {
    const data = await authService.login(username, password);
    setAdmin({
      id: data.id,
      username: data.username,
      email: data.email,
      fullName: data.fullName,
      role: data.role,
    });
    setIsAuthenticated(true);
    return data;
  };

  const logout = () => {
    authService.logout();
    setAdmin(null);
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ admin, isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
