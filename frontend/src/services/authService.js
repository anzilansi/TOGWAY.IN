import { apiRequest, setAuthToken } from './api';

// Hard-coded admin credentials for offline / no-backend operation
const ADMIN_USERNAME = 'admin';
const ADMIN_EMAIL = 'admin@togway.com';
const ADMIN_PASSWORD = 'Admin@Togway2026!';

export const authService = {
  login: async (username, password) => {
    const cleanUser = (username || '').trim();
    const cleanPass = (password || '').trim();

    // ─── PRIORITY 1: Local administrator check (always works, no backend needed) ───
    // This runs FIRST so the admin can always log in even when Spring Boot is offline.
    if (
      (cleanUser.toLowerCase() === ADMIN_USERNAME ||
        cleanUser.toLowerCase() === ADMIN_EMAIL) &&
      cleanPass === ADMIN_PASSWORD
    ) {
      // Try real backend silently; if it fails, use localStorage mode
      try {
        const data = await Promise.race([
          apiRequest('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ username: cleanUser, password: cleanPass }),
          }),
          // 3-second timeout so we don't wait forever for an offline backend
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Backend timeout')), 3000)
          ),
        ]);

        if (data && data.token) {
          setAuthToken(data.token);
          const adminData = {
            id: data.id,
            username: data.username,
            email: data.email,
            fullName: data.fullName,
            role: data.role,
          };
          localStorage.setItem('togway_admin', JSON.stringify(adminData));
          return data;
        }
      } catch (err) {
        // Backend unavailable or slow – fall through to local mode below
        console.info('Backend unreachable, switching to offline admin mode:', err.message);
      }

      // ─── Offline / local admin session ───
      const localAdmin = {
        token: 'local-admin-jwt-' + Date.now(),
        id: 1,
        username: 'admin',
        email: 'admin@togway.com',
        fullName: 'Togway Store Administrator',
        role: 'ROLE_ADMIN',
      };
      setAuthToken(localAdmin.token);
      localStorage.setItem('togway_admin', JSON.stringify(localAdmin));
      console.info('Logged in as local offline administrator.');
      return localAdmin;
    }

    // ─── PRIORITY 2: Wrong credentials ───
    throw new Error('Invalid username or password. Access restricted to store owner.');
  },

  logout: () => {
    setAuthToken(null);
    localStorage.removeItem('togway_admin');
  },

  getCurrentAdmin: () => {
    const adminStr = localStorage.getItem('togway_admin');
    if (!adminStr) return null;
    try {
      return JSON.parse(adminStr);
    } catch {
      return null;
    }
  },
};
