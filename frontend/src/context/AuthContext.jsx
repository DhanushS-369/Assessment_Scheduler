import { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Rehydrate user from localStorage
    const savedRole = localStorage.getItem('role');
    const savedYear = localStorage.getItem('year');
    const savedBatch = localStorage.getItem('batch');
    const savedUsername = localStorage.getItem('username');
    if (token && savedRole) {
      setUser({ role: savedRole, year: savedYear, batch: savedBatch, username: savedUsername });
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    setLoading(false);
  }, [token]);

  const login = async (username, password) => {
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', { username, password });
      setToken(res.data.token);
      setUser({ role: res.data.role, year: res.data.year, batch: res.data.batch, username: res.data.username });
      
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      if (res.data.year) localStorage.setItem('year', res.data.year);
      if (res.data.batch) localStorage.setItem('batch', res.data.batch);
      if (res.data.username) localStorage.setItem('username', res.data.username);
      
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;
      return true;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('year');
    localStorage.removeItem('batch');
    localStorage.removeItem('username');
    delete axios.defaults.headers.common['Authorization'];
  };

  return (
    <AuthContext.Provider value={{ user, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
