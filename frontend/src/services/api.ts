import axios from 'axios';

export const API_BASE = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? 'http://localhost:3000/api' : '/api')
).replace(/\/$/, '');

const API_URL = API_BASE;

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor request: agrega token si existe
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Función para limpiar el token de localStorage y headers de Axios
export const clearAuthToken = () => {
  localStorage.removeItem('access_token');
  delete api.defaults.headers.common['Authorization'];
};

// Rutas públicas que no deben redirigir en caso de 401
const publicRoutes = ['/auth/login', '/auth/register'];

/** Páginas del frontend que NO pertenecen al sistema de gestión
 *  (sitio público de presupuesto, status de reparación, auth, previews).
 *  En ellas no se cierra la sesión ni se redirige a /login. */
export function isPublicPage(pathname: string): boolean {
  return (
    pathname === '/login' ||
    pathname === '/register' ||
    pathname === '/unauthorized' ||
    pathname === '/admin/login' ||
    pathname === '/admin/generate-codes' ||
    pathname === '/admin/activation-codes' ||
    pathname === '/repair-status' ||
    pathname === '/presupuesto' ||
    pathname.startsWith('/presupuesto/') ||
    pathname.startsWith('/presupuesto.') ||
    pathname === '/presupuesto-piloto' ||
    pathname.startsWith('/developer/templates/')
  );
}

// Interceptor response: maneja 401 con refresh automático
let isRefreshing = false;
let failedQueue: Array<{ resolve: (value?: any) => void; reject: (reason?: any) => void }> = [];

const processQueue = (error: any | null) => {
  failedQueue.forEach(prom => {
    if (error) prom.reject(error);
    else prom.resolve();
  });
  failedQueue = [];
};

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // Si es 401 y no es request de refresh/login ni ruta pública
    if (error.response?.status === 401 && !originalRequest._retry) {
      const isPublicRoute = publicRoutes.some(route =>
        originalRequest.url?.includes(route)
      );
      const isRefreshRequest = originalRequest.url?.includes('/auth/refresh');

      if (isPublicRoute || isRefreshRequest || isPublicPage(window.location.pathname)) {
        return Promise.reject(error);
      }

      // Si ya se está refrescando, encolar
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        }).then(() => api(originalRequest));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = localStorage.getItem('refresh_token');
      if (!refreshToken) {
        isRefreshing = false;
        clearAuthToken();
        localStorage.removeItem('refresh_token');
        window.location.href = '/login';
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post(
          `${api.defaults.baseURL}/auth/refresh`,
          { refresh_token: refreshToken },
          { headers: { 'Content-Type': 'application/json' } }
        );

        const newAccessToken = data?.data?.access_token || data?.access_token;
        const newRefreshToken = data?.data?.refresh_token || data?.refresh_token;

        if (newAccessToken) {
          localStorage.setItem('access_token', newAccessToken);
          api.defaults.headers.common['Authorization'] = `Bearer ${newAccessToken}`;
          originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`;
        }
        if (newRefreshToken) {
          localStorage.setItem('refresh_token', newRefreshToken);
        }

        processQueue(null);
        isRefreshing = false;
        return api(originalRequest);
      } catch (refreshError) {
        processQueue(refreshError);
        isRefreshing = false;
        clearAuthToken();
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user_data');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    if (error.response?.status === 403 && !isPublicPage(window.location.pathname)) {
      window.location.href = '/unauthorized';
    }

    return Promise.reject(error);
  }
);

// WhatsApp API functions
export const whatsappApi = {
  getStatus: () => api.get('/whatsapp/status'),
  getQRImage: () => api.get('/whatsapp/qr.png', { responseType: 'blob' }),
  generateQR: () => api.post('/whatsapp/generate-qr'),
  regenerateQR: () => api.post('/whatsapp/regenerate-qr'),
  disconnect: () => api.post('/whatsapp/disconnect'),
  send: (to: string, message: string) => api.post('/whatsapp/send', { to, message }),
  sendImage: (to: string, imageUrl: string, caption?: string) =>
    api.post('/whatsapp/send-image', { to, imageUrl, caption }),
  sendDocument: (to: string, pdfUrl: string, filename: string, caption?: string) =>
    api.post('/whatsapp/send-document', { to, pdfUrl, filename, caption }),
  getChats: () => api.get('/whatsapp/chats'),
  getMessages: (jid: string, limit?: number) =>
    api.get('/whatsapp/messages', { params: { jid, limit } }),
  sendToClient: (clienteId: string, message: string) =>
    api.post('/whatsapp/send-to-client', { clienteId, message }),
  getClientMessages: (clienteId: string, page?: number, limit?: number) =>
    api.get(`/whatsapp/messages/client/${clienteId}`, { params: { page, limit } }),
  getClients: () => api.get('/whatsapp/clients'),
  sendOrderPdf: (clienteId: string, repairId: string, caption?: string) =>
    api.post('/whatsapp/send-order-pdf', { clienteId, repairId, caption }),
  requestPairingCode: (phoneNumber: string) =>
    api.post('/whatsapp/request-pairing-code', { phoneNumber }),
};

// Clients API functions
export const clientsApi = {
  getAll: (page?: number, limit?: number, search?: string) => 
    api.get('/clients', { params: { page, limit, search } }),
  getById: (id: string) => api.get(`/clients/${id}`),
};

// Repairs API functions
export const repairsApi = {
  getByClient: (clienteId: string) =>
    api.get(`/repairs/client/${clienteId}`),
  getPdf: (id: string) =>
    api.get(`/repairs/${id}/pdf`, { responseType: 'blob' }),
};

export default api;
