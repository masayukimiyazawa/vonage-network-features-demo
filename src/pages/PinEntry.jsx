import React, { useState } from 'react'
import { useLanguage } from '../i18n/LanguageContext'

const ACCESS_KEY = 'auth_token'

function PinEntry({ onVerified }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { t } = useLanguage()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      })
      const data = await res.json()

      if (res.ok) {
        localStorage.setItem(ACCESS_KEY, data.token)
        onVerified(data.token, data.expiresAt)
      } else {
        setError(data.error || t('pinEntry.error'))
        setPin('')
      }
    } catch (err) {
      setError(t('pinEntry.error'))
      setPin('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      padding: 'var(--space-md)',
    }}>
      <div style={{
        background: 'rgba(255,255,255,0.95)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-2xl) var(--space-xl)',
        maxWidth: '400px',
        width: '100%',
        boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-xl)' }}>
          <div style={{ fontSize: '3rem', marginBottom: 'var(--space-md)' }}>🔒</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--vvd-cta-700)', marginBottom: 'var(--space-xs)' }}>
            Vonage Network
          </h1>
          <p style={{ color: 'var(--vvd-neutral-600)', fontSize: '0.875rem' }}>
            {t('pinEntry.subtitle')}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: 'var(--space-lg)' }}>
            <label htmlFor="pin" style={{
              display: 'block',
              fontSize: '0.875rem',
              fontWeight: 600,
              marginBottom: 'var(--space-xs)',
              color: 'var(--vvd-neutral-800)',
            }}>
              {t('pinEntry.pinLabel')}
            </label>
            <input
              id="pin"
              type="password"
              inputMode="numeric"
              autoComplete="off"
              style={{
                width: '100%',
                padding: 'var(--space-md)',
                fontSize: '1.25rem',
                textAlign: 'center',
                letterSpacing: '1rem',
                border: '2px solid var(--vvd-neutral-200)',
                borderRadius: 'var(--radius-md)',
                outline: 'none',
                boxSizing: 'border-box',
              }}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/[^0-9]/g, ''))}
              maxLength={10}
              autoFocus
            />
          </div>

          {error && (
            <div style={{
              padding: 'var(--space-sm) var(--space-md)',
              background: 'var(--vvd-alert-50)',
              color: 'var(--vvd-alert-700)',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.875rem',
              marginBottom: 'var(--space-md)',
              textAlign: 'center',
            }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading || pin.length === 0}
            style={{ width: '100%', padding: 'var(--space-md)', fontSize: '1rem' }}
          >
            {loading ? (
              <>
                <div className="spinner" />
                {t('pinEntry.verifying')}
              </>
            ) : (
              t('pinEntry.submit')
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: 'var(--space-lg)' }}>
          <span style={{
            color: 'var(--vvd-neutral-500)',
            fontSize: '0.8125rem',
          }}>
            {t('pinEntry.infoText')}
          </span>
        </div>
      </div>
    </div>
  )
}

export default PinEntry
