import { api } from './client'

export const getOrders = (params = {}) => {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== '' && q.set(k, v))
  return api.get(`/orders?${q}`)
}

export const getOrder = (id) => api.get(`/orders/${id}`)

export const createOrder = (data) => api.post('/orders', data)

export const updateOrderStatus = (id, data) => api.patch(`/orders/${id}/status`, data)

export const deleteOrder = (id) => api.delete(`/orders/${id}`)

export const getRunners = () => api.get('/runners')

export const getDashboardSummary = () => api.get('/dashboard/summary')

export const getDashboardActivity = (limit = 20) => api.get(`/dashboard/activity?limit=${limit}`)
