import { create } from 'zustand'
import { apiUrl } from '../api/api'

interface User {
  id: string
  email: string
  fullName: string
  organizationId: string
  organizationName: string
  roles: string[]
}

interface AuthStore {
  user: User | null
  token: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
  setUser: (user: User | null) => void
  setToken: (token: string | null) => void
}

export const useAuthStore = create<AuthStore>((set) => {
  const savedToken = localStorage.getItem('token')
  const savedUser = localStorage.getItem('user')

  return {
    user: savedUser ? JSON.parse(savedUser) : null,
    token: savedToken,
    
    login: async (email: string, password: string) => {
      try {
        const response = await fetch(apiUrl('/api/auth/login'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        })
        if (!response.ok) throw new Error('Login failed')
        const data = await response.json()
        set({ user: data.user, token: data.access_token })
        localStorage.setItem('token', data.access_token)
        localStorage.setItem('user', JSON.stringify(data.user))
      } catch (error) {
        console.error('Login error:', error)
        throw error
      }
    },
    
    logout: () => {
      set({ user: null, token: null })
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
    
    setUser: (user) => {
      set({ user })
      if (user) localStorage.setItem('user', JSON.stringify(user))
    },
    
    setToken: (token) => {
      set({ token })
      if (token) localStorage.setItem('token', token)
    },
  }
})
