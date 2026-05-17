import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await axios.get('/api/accounts/check/', {
        withCredentials: true
      });
      if (response.data && response.data.id) {
        setUser(response.data);
      }
    } catch (error) {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (username, password) => {
    const response = await axios.post('/api/accounts/login/', {
      username,
      password
    }, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    if (response.data && response.data.id) {
      setUser(response.data);
    }
    return response.data;
  };

  const logout = async () => {
    await axios.post('/api/accounts/logout/', {}, {
      withCredentials: true
    });
    setUser(null);
  };

  const register = async (userData) => {
    const response = await axios.post('/api/accounts/register/', userData, {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json'
      }
    });
    return response.data;
  };

  const forgotPassword = async (data) => {
    const response = await axios.post('/api/accounts/forgot-password/', data, {
      withCredentials: true
    });
    return response.data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, register, forgotPassword }}>
      {children}
    </AuthContext.Provider>
  );
};