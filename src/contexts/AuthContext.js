import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import API from '../services/api';

const AuthContext = createContext();
const SESSION_KEY = 'bloodbridge_session';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_KEY);
    }
  }, [user]);

  const signup = useCallback(async (userData) => {
    setLoading(true);
    try {
      const newUser = await API.signup(userData);
      setUser(newUser);
      return newUser;
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (phone, password, role) => {
    setLoading(true);
    try {
      const found = await API.login(phone, password);
      if (role && found.role !== role) {
        throw new Error(`This account is not registered as ${role}`);
      }
      setUser(found);
      return found;
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (updates) => {
    if (!user) return;
    setLoading(true);
    try {
      const updated = await API.updateProfile(user.id, updates);
      setUser(updated);
      return updated;
    } catch (err) {
      throw err;
    } finally {
      setLoading(false);
    }
  }, [user]);

  const uploadDocument = useCallback(async (file) => {
    if (!user) return;
    return API.uploadDocument(user.id, file);
  }, [user]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    try {
      const fresh = await API.getProfile(user.id);
      setUser(fresh);
      return fresh;
    } catch {
      // silent fail - keep cached user
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, updateProfile, uploadDocument, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
