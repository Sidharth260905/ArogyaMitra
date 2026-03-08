import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: number
  username: string
  email: string
  full_name: string
  role: 'user' | 'admin'
  is_active: boolean
  fitness_level?: string
  fitness_goal?: string
  workout_preference?: string
  diet_preference?: string
  age?: number
  gender?: string
  height?: number
  weight?: number
  bio?: string
  phone?: string
  profile_photo_url?: string
  streak_points: number
  total_workouts: number
  charity_donations: number
}

interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: User, token: string) => void
  updateUser: (user: Partial<User>) => void
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      updateUser: (updates) => set((state) => ({
        user: state.user ? { ...state.user, ...updates } : null
      })),
      logout: () => set({ user: null, token: null, isAuthenticated: false }),
    }),
    { name: 'arogyamitra-auth' }
  )
)
