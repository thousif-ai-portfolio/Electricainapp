import { createContext, useContext, useEffect, useState } from 'react';
import api, { saveToken, clearToken, getToken } from '../api/client.js';

// React Context lets any component read the logged-in user without passing props
// down through every level. Think of it as app-wide shared state.
const AuthContext = createContext(null);

const USER_KEY = 'ea_user';

export function AuthProvider({ children }) {
  // `user` holds { userId, name, email, role } once logged in, or null when not.
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  });

  // If the token ever gets cleared elsewhere (e.g. a 401), drop the user too.
  useEffect(() => {
    if (!getToken()) setUser(null);
  }, []);

  function persistUser(u) {
    setUser(u);
    if (u) localStorage.setItem(USER_KEY, JSON.stringify(u));
    else localStorage.removeItem(USER_KEY);
  }

  async function login(email, password) {
    const { data } = await api.post('/api/auth/login', { email, password });
    saveToken(data.token);
    const u = { userId: data.userId, name: data.name, email: data.email, role: data.role };
    persistUser(u);
    return u;
  }

  async function register(form) {
    // form = { name, email, password, phone, role }
    const { data } = await api.post('/api/auth/register', form);
    saveToken(data.token);
    const u = { userId: data.userId, name: data.name, email: data.email, role: data.role };
    persistUser(u);
    return u;
  }

  function logout() {
    clearToken();
    persistUser(null);
  }

  // Merge changed fields (e.g. a new name) into the stored user so the navbar
  // and other components update without re-logging in.
  function updateUser(changes) {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...changes };
      localStorage.setItem(USER_KEY, JSON.stringify(next));
      return next;
    });
  }

  const value = { user, login, register, logout, updateUser, isLoggedIn: !!user };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Small helper so components can just call useAuth().
export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
