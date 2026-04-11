import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
const API_BASE_URL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('auth-storage');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

const eventsApi = {
  getEvents: (params?: { category?: string; limit?: number; offset?: number }) =>
    api.get('/events', { params }),
  getEvent: (id: string) => api.get(`/events/${id}`),
  createEvent: (data: unknown) => api.post('/events', data),
  updateEvent: (id: string, data: unknown) => api.put(`/events/${id}`, data),
  deleteEvent: (id: string) => api.delete(`/events/${id}`),
  rsvp: (eventId: string, status: string, tickets?: number) =>
    api.post(`/events/${eventId}/rsvp`, { status, tickets }),
  addComment: (eventId: string, content: string) =>
    api.post(`/events/${eventId}/comments`, { content }),
  getComments: (eventId: string) => api.get(`/events/${eventId}/comments`),
  saveEvent: (eventId: string) => api.post(`/events/${eventId}/save`),
  unsaveEvent: (eventId: string) => api.delete(`/events/${eventId}/save`),
  getSavedEvents: () => api.get('/saved'),
};

export const categoriesApi = {
  getCategories: () => api.get('/categories'),
  getCategory: (slug: string) => api.get(`/categories/${slug}`),
};

export const authApi = {
  login: (email: string, password: string) => api.post('/auth/login', { email, password }),
  register: (name: string, email: string, password: string) =>
    api.post('/auth/register', { name, email, password }),
  getProfile: () => api.get('/profile'),
  updateProfile: (data: unknown) => api.put('/profile', data),
};

export const notificationsApi = {
  getNotifications: () => api.get('/notifications'),
  markRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  deleteNotification: (id: string) => api.delete(`/notifications/${id}`),
};

const defaultApi = {
  post: api.post.bind(api),
  get: api.get.bind(api),
  put: api.put.bind(api),
  delete: api.delete.bind(api),
  patch: api.patch.bind(api),
  request: api.request.bind(api),
  ...eventsApi,
  ...categoriesApi,
  ...authApi,
  ...notificationsApi,
};

export default defaultApi;
