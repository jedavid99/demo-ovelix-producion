import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { login as loginService, getMe } from '../services/auth.service';
import { clearAuthToken, isPublicPage } from '../services/api';
import { logger } from '@/utils/logger';
import { jwtDecode } from 'jwt-decode';

const INACTIVITY_TIMEOUT_MS = 30 * 60 * 1000; // 30 minutos
const WARNING_BEFORE_MS = 2 * 60 * 1000; // 2 minutos antes de cerrar
const REFRESH_BUFFER_MS = 60 * 1000; // Renovar 1 minuto antes de expirar

interface User {
  id?: string;
  email?: string;
  nombre?: string;
  apellido?: string;
  activo?: boolean;
  empresa_id?: string;
  rol?: { name: string } | string;
  permissions?: string[];
  empresa?: { razon_social: string; codigo_empresa: string; direccion?: string; ciudad?: string; provincia?: string };
  created_at?: string;
  updated_at?: string;
  dni?: string;
  telefono?: string;
  [key: string]: unknown;
}
interface DecodedToken {
  permissions?: string[];
  exp?: number;
}
interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  isLoading: boolean;
  isAuthenticated: boolean;
  showInactivityWarning: boolean;
  inactivityCountdown: number;
  extendSession: () => void;
}
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export { AuthContext };

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(() => {
    const cached = localStorage.getItem('user_data');
    if (!cached) return null;
    try {
      return JSON.parse(cached);
    } catch {
      localStorage.removeItem('user_data');
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(() => {
    const hasToken = !!localStorage.getItem('access_token');
    const hasCachedUser = !!localStorage.getItem('user_data');
    return hasToken && !hasCachedUser;
  });
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('access_token'));
  const [showInactivityWarning, setShowInactivityWarning] = useState(false);
  const [inactivityCountdown, setInactivityCountdown] = useState(WARNING_BEFORE_MS / 1000);

  const logoutRef = useRef<(() => void) | null>(null);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Programar refresh automático del token
  const scheduleTokenRefresh = useCallback((token: string) => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      if (!decoded.exp) return;
      const expiresAt = decoded.exp * 1000;
      const now = Date.now();
      const refreshIn = expiresAt - now - REFRESH_BUFFER_MS;
      if (refreshIn <= 0) {
        // Token ya expirado o por expirar, refrescar ya
        refreshAccessToken();
        return;
      }
      refreshTimerRef.current = setTimeout(refreshAccessToken, refreshIn);
    } catch {}
  }, []);

  const refreshAccessToken = useCallback(async () => {
    const refreshToken = localStorage.getItem('refresh_token');
    if (!refreshToken) return;
    try {
      const { default: api } = await import('../services/api');
      const response = await api.post('/auth/refresh', { refresh_token: refreshToken });
      const data = response?.data?.data || response?.data;
      const newAccessToken = data?.access_token;
      const newRefreshToken = data?.refresh_token;
      if (newAccessToken) {
        localStorage.setItem('access_token', newAccessToken);
        scheduleTokenRefresh(newAccessToken);
      }
      if (newRefreshToken) {
        localStorage.setItem('refresh_token', newRefreshToken);
      }
    } catch {
      // Si el refresh falla, cerrar sesión
      logoutRef.current?.();
    }
  }, [scheduleTokenRefresh]);

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('access_token');

      if (!token) {
        localStorage.removeItem('user_data');
        localStorage.removeItem('refresh_token');
        setUser(null);
        setIsAuthenticated(false);
        setIsLoading(false);
        return;
      }

      if (isPublicPage(window.location.pathname)) {
        const cached = localStorage.getItem('user_data');
        if (cached) {
          try {
            setUser(JSON.parse(cached));
            setIsAuthenticated(true);
          } catch {
            setUser(null);
          }
        }
        setIsLoading(false);
        return;
      }

      try {
        const currentUser = await getMe();
        
        let decodedToken: DecodedToken = {};
        try {
          decodedToken = jwtDecode<DecodedToken>(token);
        } catch (error) {
          logger.error('Error al decodificar token en initAuth:', error);
        }
        
        if (decodedToken.permissions && currentUser) {
          currentUser.permissions = decodedToken.permissions;
        }
        
        const cached = localStorage.getItem('user_data');
        let cachedUser: User | null = null;
        if (cached) {
          try { cachedUser = JSON.parse(cached); } catch {}
        }
        
        const mergedUser = {
          ...currentUser,
          nombre: currentUser.nombre ?? cachedUser?.nombre,
          apellido: currentUser.apellido ?? cachedUser?.apellido,
          email: currentUser.email ?? cachedUser?.email,
          empresa_id: currentUser.empresa_id ?? cachedUser?.empresa_id,
          rol: currentUser.rol ?? cachedUser?.rol,
        };
        
        setUser(mergedUser);
        localStorage.setItem('user_data', JSON.stringify(mergedUser));
        setIsAuthenticated(true);

        // Programar refresh automático
        scheduleTokenRefresh(token);
      } catch (error) {
        logger.error('Error al obtener usuario en initAuth:', error);
        const cached = localStorage.getItem('user_data');
        if (cached) {
          try {
            setUser(JSON.parse(cached));
          } catch {
            setUser(null);
          }
          setIsAuthenticated(true);
          scheduleTokenRefresh(token);
        } else {
          clearAuthToken();
          localStorage.removeItem('refresh_token');
          setUser(null);
          setIsAuthenticated(false);
        }
      }
      
      setIsLoading(false);
    };
    initAuth();

    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, []);

  const login = async (email: string, password: string) => {
    const response = await loginService(email, password);

    const token = response?.data?.data?.access_token ||
                  response?.data?.access_token ||
                  response?.access_token;
    const refreshToken = response?.data?.data?.refresh_token ||
                         response?.data?.refresh_token ||
                         response?.refresh_token;

    if (token) {
      localStorage.setItem('access_token', token);
      if (refreshToken) {
        localStorage.setItem('refresh_token', refreshToken);
      }

      let decodedToken: DecodedToken = {};
      try {
        decodedToken = jwtDecode<DecodedToken>(token);
      } catch (error) {
        logger.error('Error al decodificar token:', error);
      }

      const usuario = response?.data?.data?.user || response?.data?.user || response?.user;
       
       if (decodedToken.permissions && usuario) {
         usuario.permissions = decodedToken.permissions;
       }
       
       const prevCached = localStorage.getItem('user_data');
       let prevUser: User | null = null;
       if (prevCached) {
         try { prevUser = JSON.parse(prevCached); } catch {}
       }
       
       const mergedUser = {
         ...usuario,
         nombre: usuario.nombre ?? prevUser?.nombre,
         apellido: usuario.apellido ?? prevUser?.apellido,
         email: usuario.email ?? prevUser?.email,
         empresa_id: usuario.empresa_id ?? prevUser?.empresa_id,
         rol: usuario.rol ?? prevUser?.rol,
       };
       
       setUser(mergedUser);
       localStorage.setItem('user_data', JSON.stringify(mergedUser));
      setIsAuthenticated(true);

      // Programar refresh automático
      scheduleTokenRefresh(token);
    } else {
      logger.error('No se recibió token en la respuesta');
    }
  };

  const logout = useCallback(() => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    clearAuthToken();
    localStorage.removeItem('user_data');
    localStorage.removeItem('refresh_token');
    setUser(null);
    setIsAuthenticated(false);
    setShowInactivityWarning(false);
    setInactivityCountdown(WARNING_BEFORE_MS / 1000);
    navigate('/login');
  }, [navigate]);

  logoutRef.current = logout;

  const extendSession = useCallback(() => {
    setShowInactivityWarning(false);
    setInactivityCountdown(WARNING_BEFORE_MS / 1000);
    // También refrescar el token al extender sesión
    const token = localStorage.getItem('access_token');
    if (token) scheduleTokenRefresh(token);
  }, [scheduleTokenRefresh]);

  // Auto-logout por inactividad
  useEffect(() => {
    if (!isAuthenticated) return;

    let logoutTimeoutId: ReturnType<typeof setTimeout>;
    let warningTimeoutId: ReturnType<typeof setTimeout>;
    let countdownIntervalId: ReturnType<typeof setInterval>;

    const forceLogout = () => {
      if (isPublicPage(window.location.pathname)) return;
      logger.warn('AuthContext: sesión expirada por inactividad');
      logoutRef.current?.();
    };

    const startCountdown = (seconds: number) => {
      let remaining = seconds;
      setInactivityCountdown(remaining);
      countdownIntervalId = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
          clearInterval(countdownIntervalId);
          forceLogout();
        } else {
          setInactivityCountdown(remaining);
        }
      }, 1000);
    };

    const resetTimer = () => {
      clearTimeout(logoutTimeoutId);
      clearTimeout(warningTimeoutId);
      clearInterval(countdownIntervalId);
      setShowInactivityWarning(false);
      setInactivityCountdown(WARNING_BEFORE_MS / 1000);

      // Mostrar aviso 2 minutos antes de cerrar
      warningTimeoutId = setTimeout(() => {
        if (isPublicPage(window.location.pathname)) return;
        setShowInactivityWarning(true);
        startCountdown(WARNING_BEFORE_MS / 1000);
      }, INACTIVITY_TIMEOUT_MS - WARNING_BEFORE_MS);

      // Cerrar sesión después del timeout completo
      logoutTimeoutId = setTimeout(forceLogout, INACTIVITY_TIMEOUT_MS);
    };

    const activityEvents = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'click'];
    activityEvents.forEach((event) => {
      window.addEventListener(event, resetTimer, { passive: true });
    });
    resetTimer();

    return () => {
      clearTimeout(logoutTimeoutId);
      clearTimeout(warningTimeoutId);
      clearInterval(countdownIntervalId);
      activityEvents.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, [isAuthenticated]);

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, isAuthenticated, showInactivityWarning, inactivityCountdown, extendSession }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
