import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      const token = localStorage.getItem('globetrotter_token');
      const storedUser = localStorage.getItem('globetrotter_user');

      if (token && storedUser) {
        try {
          setUser(JSON.parse(storedUser));
          // Refresh user data from API
          const { data } = await api.get('/auth/profile');
          setUser(data);
          localStorage.setItem('globetrotter_user', JSON.stringify(data));
        } catch (error) {
          console.error('Session restore error:', error);
          // If token expired, clear local storage
          if (error.response && error.response.status === 401) {
            logout();
          }
        }
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('globetrotter_token', data.token);
    localStorage.setItem('globetrotter_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const register = async (userData) => {
    const { data } = await api.post('/auth/register', userData);
    localStorage.setItem('globetrotter_token', data.token);
    localStorage.setItem('globetrotter_user', JSON.stringify(data));
    setUser(data);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('globetrotter_token');
    localStorage.removeItem('globetrotter_user');
    setUser(null);
  };

  const updateUserProfile = async (updatedFields) => {
    const { data } = await api.put('/auth/profile', updatedFields);
    setUser(data);
    localStorage.setItem('globetrotter_user', JSON.stringify(data));
    return data;
  };

  const toggleSaveDestination = async (cityId) => {
    if (!user) return false;
    try {
      const { data } = await api.post(`/cities/${cityId}/toggle-save`);
      const updatedUser = { ...user, savedDestinations: data.savedDestinations };
      setUser(updatedUser);
      localStorage.setItem('globetrotter_user', JSON.stringify(updatedUser));
      return data.isSaved;
    } catch (error) {
      console.error('Toggle save destination error:', error);
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        updateUserProfile,
        toggleSaveDestination,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
