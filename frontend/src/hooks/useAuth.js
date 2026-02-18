import { useCallback } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { login as apiLogin } from '../api/auth'

export function useCurrentUser() {
  const raw = localStorage.getItem('user')
  try {
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ username, password }) => apiLogin(username, password),
    onSuccess: (data) => {
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.user))
      queryClient.clear()
    },
  })
}

export function useLogout() {
  const queryClient = useQueryClient()
  return useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    queryClient.clear()
    window.location.href = '/login'
  }, [queryClient])
}
