import { createContext, useContext, useState, useEffect } from 'react';
import { auth } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth.me().then(data => {
      setUser(data.user);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const data = await auth.login(email, password);
    setUser(data.user);
    return data.user;
  };

  const register = async (name, email, password) => {
    const data = await auth.register(name, email, password);
    setUser(data.user);
    return data.user;
  };

  const loginAsGuest = async () => {
    const data = await auth.guest();
    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    await auth.logout();
    setUser(null);
  };

  const completeOnboarding = async () => {
    await auth.completeOnboarding();
    setUser(prev => ({ ...prev, onboarding_completed: true }));
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, loginAsGuest, logout, completeOnboarding }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
