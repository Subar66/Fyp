import { useEffect, useState } from 'react';
import { api, getToken, setToken } from '../api/client.js';
import { AuthContext } from './AuthContext.js';

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(getToken()));

  // After a page reload, ask the API who the saved token belongs to.
  useEffect(() => {
    if (!getToken()) return undefined;
    let cancelled = false;
    api('/auth/me')
      .then((data) => !cancelled && setUser(data.user))
      .catch((err) => err.status === 401 && setToken(null))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  async function start(path, body) {
    const data = await api(path, { method: 'POST', body });
    setToken(data.token);
    setUser(data.user);
  }

  async function logout() {
    try {
      await api('/auth/logout', { method: 'POST' });
    } catch (err) {
      // 401 means the session had already ended. Any other error means the server did not cancel it.
      if (err.status !== 401) throw err;
    }
    setToken(null);
    setUser(null);
  }

  const value = {
    user,
    loading,
    login: (body) => start('/auth/login', body),
    register: (body) => start('/auth/register', body),
    logout,
  };
  return <AuthContext value={value}>{children}</AuthContext>;
}
