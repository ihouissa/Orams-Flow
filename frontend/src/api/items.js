import { api } from './client'

export const getItems = (params = {}) => {
  const q = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => v !== undefined && v !== '' && q.set(k, v))
  return api.get(`/items?${q}`)
}

export const getItem = (id) => api.get(`/items/${id}`)

export const createItem = (data) => api.post('/items', data)

export const updateItem = (id, data) => api.patch(`/items/${id}`, data)

export const adjustStock = (id, data) => api.post(`/items/${id}/adjust-stock`, data)

export const getCategories = () => api.get('/categories')

export const createCategory = (data) => api.post('/categories', data)
