import React, { createContext, useContext, useState, useCallback } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => {
    try {
      return localStorage.getItem('auth_token')
    } catch {
      return null
    }
  })

  const [expiresAt, setExpiresAt] = useState(() => {
    try {
      const val = localStorage.getItem('auth_token_expires_at')
      return val ? Number(val) : null
    } catch {
      return null
    }
  })

  const login = useCallback((newToken, newExpiresAt) => {
    try {
      localStorage.setItem('auth_token', newToken)
      if (newExpiresAt) {
        localStorage.setItem('auth_token_expires_at', String(newExpiresAt))
      }
    } catch {}
    setToken(newToken)
    setExpiresAt(newExpiresAt)
  }, [])

  const updateToken = useCallback((newToken, newExpiresAt) => {
    try {
      localStorage.setItem('auth_token', newToken)
      if (newExpiresAt) {
        localStorage.setItem('auth_token_expires_at', String(newExpiresAt))
      }
    } catch {}
    setToken(newToken)
    setExpiresAt(newExpiresAt)
  }, [])

  const logout = useCallback(async () => {
    try {
      const token = localStorage.getItem('auth_token')
      if (token) {
        await fetch('/api/logout', { method: 'POST', headers: { Authorization: token } })
      }
      localStorage.removeItem('auth_token')
      localStorage.removeItem('auth_token_expires_at')
    } catch {}
    setToken(null)
    setExpiresAt(null)
    window.location.href = '/pin'
  }, [])

  return (
    <AuthContext.Provider value={{ token, expiresAt, login, updateToken, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
