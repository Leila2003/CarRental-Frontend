

import { createContext, useContext, useState, useEffect } from 'react'
import api from '../api/axios'

// 1. Create the context object
const AuthContext = createContext(null)

// 2. Provider component — wraps the whole app and holds the auth state
export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null)
  const [token, setToken]   = useState(localStorage.getItem('token') || null)
  const [loading, setLoading] = useState(true)

  // On app start, if we have a token saved, fetch the user profile
  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('token')
      const savedUser  = localStorage.getItem('user')
      if (savedToken && savedUser) {
        try {
          setToken(savedToken)
          setUser(JSON.parse(savedUser))
        } catch {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      }
      setLoading(false)
    }
    initAuth()
  }, [])

  // ── login ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    const { access_token, user: userData } = res.data

    localStorage.setItem('token', access_token)
    localStorage.setItem('user', JSON.stringify(userData))
    setToken(access_token)
    setUser(userData)
    return userData
  }

  // ── register ───────────────────────────────────────────────────────────────
  const register = async (data) => {
    const res = await api.post('/auth/register', data)
    return res.data
  }

  // ── logout ─────────────────────────────────────────────────────────────────
  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
  }

  // The value object is what all child components can access
  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAdmin:  user?.role === 'admin',
    isClient: user?.role === 'client',
    isDriver: user?.role === 'driver',
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// 3. Custom hook — components call useAuth() instead of useContext(AuthContext)
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
