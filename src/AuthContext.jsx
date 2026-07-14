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

  const login = useCallback((newToken) => {
    try {
      localStorage.setItem('auth_token', newToken)
    } catch {}
    setToken(newToken)
  }, [])

  const logout = useCallback(async () => {
    try {
      const token = localStorage.getItem('auth_token')
      if (token) {
        await fetch('/api/logout', { method: 'POST', headers: { Authorization: token } })
      }
      localStorage.removeItem('auth_token')
    } catch {}
    setToken(null)
    window.location.href = '/pin'
  }, [])

  return (
    <AuthContext.Provider value={{ token, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
