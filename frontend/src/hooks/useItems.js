import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getItems, getCategories, adjustStock, createItem, updateItem } from '../api/items'

export function useItems(params = {}) {
  return useQuery({
    queryKey: ['items', params],
    queryFn: () => getItems(params),
  })
}

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: getCategories,
  })
}

export function useAdjustStock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => adjustStock(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['items'] }),
  })
}

export function useCreateItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: createItem,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['items'] }),
  })
}

export function useUpdateItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...data }) => updateItem(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['items'] }),
  })
}
