import React, { createContext, useContext, useState, useEffect } from 'react';
// CHANGE 'axios' TO 'api' HERE
import api from '../api/axiosConfig'; 

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');

    try {
      if (token && storedUser && storedUser !== "undefined") {
        setUser(JSON.parse(storedUser));
        // UPDATE THIS TO 'api' AS WELL
        api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      }
    } catch (error) {
      console.error("Corrupted auth data found, clearing...", error);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    setLoading(false);
  }, []);

  const login = async (email, password) => {
    // This now works because 'api' is defined in the import!
    const res = await api.post('/auth/login', { email, password });

    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data)); 

    setUser(res.data);

    // Update the header
    api.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
  };

  const logout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  setUser(null);
  
  // CHANGE THIS FROM 'axios' TO 'api'
  if (api.defaults.headers.common['Authorization']) {
    delete api.defaults.headers.common['Authorization'];
  }
};

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);