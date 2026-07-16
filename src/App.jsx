import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Home from './pages/Home'
import FeatureDetail from './pages/FeatureDetail'
import PinEntry from './pages/PinEntry'
import { useAuth } from './AuthContext'

function App() {
  const [authRequired, setAuthRequired] = useState(null)
  const { token, expiresAt, login, updateToken } = useAuth()

  useEffect(() => {
    fetch('/api/config')
      .then(res => res.json())
      .then(data => {
        setAuthRequired(data.authRequired || false)
      })
      .catch(() => setAuthRequired(false))
  }, [])

  if (authRequired === null) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner dark" />
      </div>
    )
  }

  const handleVerified = (newToken, newExpiresAt) => {
    login(newToken, newExpiresAt)
  }

  if (authRequired && !token) {
    return (
      <Routes>
        <Route path="/pin" element={<PinEntry onVerified={handleVerified} />} />
        <Route path="*" element={<Navigate to="/pin" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="feature/:id" element={<FeatureDetail token={token} onTokenRefresh={updateToken} />} />
        <Route path="/pin" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
