import React, { createContext, useContext, useState, useEffect } from 'react';
import sweetshopAPI from '../api/sweetshopAPI';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); 

  useEffect(() => {
    const checkToken = async () => {
      const token = localStorage.getItem('token');
      if (token) {
         const storedUser = JSON.parse(localStorage.getItem('user'));
        if (storedUser) {
            setUser(storedUser);
        }
      }
      setLoading(false);
    };

    checkToken();
  }, []);

  
  const login = async (email, password) => {
    const { data } = await sweetshopAPI.post('/auth/login', { email, password });
    
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    setUser(data.user);
    return data.user;
  };

  const register = async (username, email, password) => {
    const { data } = await sweetshopAPI.post('/auth/register', { username, email, password });
    
    localStorage.setItem('token', data.token);
    localStorage.setItem('user', JSON.stringify(data.user));
    
    setUser(data.user);
    return data.user;
  };
  
  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };
  
  const isAdmin = user && user.role === 'admin';
  
  const value = {
    user,
    loading,
    isAdmin,
    login,
    register,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};