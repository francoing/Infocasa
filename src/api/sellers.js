import { api } from './api';

/** Vendedores de la inmobiliaria del usuario (spec dashboard/sellers). */
export const sellersApi = {
  list: () => api.get('/me/sellers'),
  create: (data) => api.post('/me/sellers', data),
  update: (id, data) => api.patch(`/me/sellers/${id}`, data),
  remove: (id) => api.delete(`/me/sellers/${id}`),
};
