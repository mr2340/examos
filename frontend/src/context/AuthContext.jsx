import { createContext, useState, useEffect, useContext, useRef } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('ghd_token'));
  const [loading, setLoading] = useState(true);
  const retryRef = useRef(null);

  useEffect(() => {
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
    return () => {
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, [token]);

  const fetchProfile = async (attempt = 1) => {
    try {
      const res = await fetch('/api/auth/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setUser(data.data ? data.data.user : data.user);
      } else {
        // Token is invalid/expired – log out
        logout();
      }
    } catch (err) {
      // Network error (backend not ready yet) – retry up to 5 times with backoff
      // DO NOT log out on a temporary network failure
      console.warn(`[Auth] Profile fetch failed (attempt ${attempt}):`, err.message);
      if (attempt < 5) {
        retryRef.current = setTimeout(() => fetchProfile(attempt + 1), attempt * 1500);
      } else {
        console.error('[Auth] Backend unreachable after 5 attempts – keeping token, logging out UI');
        // Keep the token in localStorage but clear the user so UI shows loading/login
        setUser(null);
      }
    } finally {
      // Only stop loading on first attempt (so UI doesn't flash on retries)
      if (attempt === 1) setLoading(false);
    }
  };

  const login = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('ghd_token', userToken);
  };

  const logout = () => {
    if (retryRef.current) clearTimeout(retryRef.current);
    setUser(null);
    setToken(null);
    localStorage.removeItem('ghd_token');
    window.dispatchEvent(new CustomEvent('navigatePage', { detail: 'login' }));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout, refreshProfile: fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
