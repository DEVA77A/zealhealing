import { createContext, useCallback, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const AuthContext = createContext({
  user: null,
  loading: false,
  sessionError: false,
  restoredSession: false,
  retrySession: () => {},
  login: async () => { throw new Error('Customer login is disabled.'); },
  register: async () => { throw new Error('Customer registration is disabled.'); },
  logout: async () => true,
  getToken: () => null,
});

export const useAuth = () => useContext(AuthContext);

export const AdminAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const getToken = useCallback(() => user?.token || null, [user?.token]);

  useEffect(() => {
    if (!user) return;
    const timer = setTimeout(() => setUser(null), Math.max(0, new Date(user.expiresAt).getTime() - Date.now()));
    return () => clearTimeout(timer);
  }, [user]);

  const login = async (email, password) => {
    const { data } = await axios.post('/api/auth/admin/login', { email, password });
    setUser(data);
    return data;
  };

  const logout = async () => {
    try {
      await axios.post('/api/auth/admin/logout', {}, {
        headers: { Authorization: 'Bearer ' + getToken() },
        timeout: 10000,
      });
      setUser(null);
      return true;
    } catch {
      toast.error('Could not sign out. Please try again.');
      return false;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading: false, sessionError: false, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
};

// Customer accounts are removed; keep an inert provider only for compatibility.
export const AuthProvider = ({ children }) => children;
