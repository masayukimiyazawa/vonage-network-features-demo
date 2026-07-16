import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { features } from '../features'
import { featureDetails } from '../featureDetails'
import { testExamples } from '../testExamples'
import { useLanguage } from '../i18n/LanguageContext'
import { useAuth } from '../AuthContext'

const COUNTRY_CODES = ['XX']
const pendingRequests = new Map()

let mermaidInstance = null
let mermaidReady = null
let mermaidIdCounter = 0
if (typeof window !== 'undefined') {
  mermaidReady = import('https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs').then(async (mod) => {
    const mermaid = mod.default
    await mermaid.initialize({ startOnLoad: false, theme: 'default', securityLevel: 'loose' })
    mermaidInstance = mermaid
    return mermaid
  }).catch((err) => {
    console.warn('Mermaid initial load failed:', err.message)
  })
}

function FeatureDetail({ token, onTokenRefresh }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const feature = features.find((f) => f.id === id)
  const { t } = useLanguage()
  const { expiresAt } = useAuth()
  const navigateRef = useRef(navigate)
  navigateRef.current = navigate

  const [msisdn, setMsisdn] = useState('')
  const [country, setCountry] = useState('XX')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [diagramTab, setDiagramTab] = useState('sync')

  // Polling state
  const [pollId, setPollId] = useState(null)
  const stopPollingRef = useRef(null)

  useEffect(() => {
    return () => {
      if (stopPollingRef.current) {
        stopPollingRef.current()
        stopPollingRef.current = null
      }
    }
  }, [])

  // Proactive token refresh: check every minute, refresh if <5 minutes remain
  useEffect(() => {
    if (!token || !onTokenRefresh || !expiresAt) return

    const checkAndRefresh = async () => {
      const now = Date.now()
      const fiveMinutes = 5 * 60 * 1000
      if (expiresAt - now < fiveMinutes) {
        try {
          const res = await fetch('/api/token/refresh', {
            method: 'POST',
            headers: { Authorization: token },
          })
          if (res.ok) {
            const data = await res.json()
            onTokenRefresh(data.token, data.expiresAt)
          }
        } catch {}
      }
    }

    const interval = setInterval(checkAndRefresh, 60 * 1000)
    checkAndRefresh()
    return () => clearInterval(interval)
  }, [token, onTokenRefresh, expiresAt])

  const infoPanelRef = useRef(null)
  const mermaidPreRef = useRef(null)
  const mermaidSvgCache = useRef({})
  const currentDiagramId = useRef(null)

  const hasMultiDiagrams = feature?.id && featureDetails[feature.id]?.diagrams
  const currentDiagram = hasMultiDiagrams
    ? featureDetails[feature.id].diagrams[diagramTab]
    : featureDetails[feature.id]?.diagram ? { diagram: featureDetails[feature.id].diagram } : null

  useEffect(() => {
    if (!currentDiagram) return

    const diagramKey = hasMultiDiagrams ? `${feature.id}-${diagramTab}` : feature.id
    if (currentDiagramId.current === diagramKey && mermaidPreRef.current?.querySelector('svg')) return

    currentDiagramId.current = diagramKey
    const node = mermaidPreRef.current
    if (!node) return

    if (mermaidSvgCache.current[diagramKey]) {
      node.innerHTML = mermaidSvgCache.current[diagramKey]
      return
    }

    node.innerHTML = currentDiagram.diagram

    let cancelled = false
    const renderDiagram = async () => {
      await mermaidReady
      if (cancelled || !mermaidInstance || !node) return

      try {
        const id = `mermaid-${++mermaidIdCounter}`
        const { svg } = await mermaidInstance.render(id, currentDiagram.diagram)
        if (!cancelled && node) {
          node.innerHTML = svg
          mermaidSvgCache.current[diagramKey] = svg
        }
      } catch (err) {
        console.warn('Mermaid render failed:', err.message)
      }
    }

    renderDiagram()
    return () => { cancelled = true }
  }, [feature?.id, diagramTab, hasMultiDiagrams, currentDiagram])

  const makeRequest = async (url, options) => {
    const key = `${options.method}:${url}:${JSON.stringify(options.body || {})}`

    if (pendingRequests.has(key)) {
      return pendingRequests.get(key)
    }

    const tryRefreshToken = async () => {
      if (!token || !onTokenRefresh) return false
      try {
        const refreshRes = await fetch('/api/token/refresh', {
          method: 'POST',
          headers: { Authorization: token },
        })
        if (refreshRes.ok) {
          const data = await refreshRes.json()
          onTokenRefresh(data.token, data.expiresAt)
          return true
        }
      } catch {}
      return false
    }

    const headers = {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: token } : {}),
      ...(options.headers || {}),
    }

    const promise = fetch(url, {
      ...options,
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined,
    }).then(async (res) => {
      pendingRequests.delete(key)
      if (res.status === 401) {
        const refreshed = await tryRefreshToken()
        if (refreshed) {
          const retryHeaders = {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: token } : {}),
            ...(options.headers || {}),
          }
          const retryRes = await fetch(url, {
            ...options,
            headers: retryHeaders,
            body: options.body ? JSON.stringify(options.body) : undefined,
          })
          if (retryRes.ok) {
            return retryRes.json()
          }
        }
        navigateRef.current('/pin')
        throw new Error('Unauthorized')
      }
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Request failed')
      }
      return data
    }).catch((err) => {
      pendingRequests.delete(key)
      throw err
    })

    pendingRequests.set(key, promise)
    return promise
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!msisdn.trim()) return

    setLoading(true)
    setError(null)
    setResult(null)

    // Abort any existing polling
    if (stopPollingRef.current) {
      stopPollingRef.current()
      stopPollingRef.current = null
    }

    try {
      const data = await makeRequest(`/api/${feature.endpoint}`, {
        method: feature.method,
        body: { msisdn, country },
      })

      setResult(data)

      // Handle async features that need polling
      if (feature.id === 'qod' && data.request_id) {
        stopPollingRef.current = startPolling(data.request_id, '/qod/')
      } else if (feature.id === 'silent-auth' && data.request_id) {
        // Silent Auth uses check_url flow - simulate device check with verify endpoint
        const verifyData = await makeRequest(`/api/silent-auth/${data.request_id}/verify`, {
          method: 'POST',
          body: { code: 'mock-code', msisdn },
        })
        setResult(verifyData)
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const startPolling = (requestId, basePath) => {
    setPollId(requestId)

    let pollCount = 0
    const maxPolls = 15
    let active = true
    let timerId = null

    const cleanup = () => {
      active = false
      if (timerId !== null) {
        clearTimeout(timerId)
        timerId = null
      }
      setPollId(null)
    }

    const poll = async () => {
      if (!active) return

      try {
        const data = await makeRequest(`/api${basePath}${requestId}`, {
          method: 'GET',
        })

        if (!active) return

        setResult(data)
        pollCount++

        const isFinal = (data.status === 'completed' || data.status === 'failed') ||
          (data.insights?.qod && (data.insights.qod.status === 'AVAILABLE' || data.insights.qod.status === 'UNAVAILABLE')) ||
          (data.insights?.silent_auth && (data.insights.silent_auth.authentication_status === 'AUTHENTICATED' || data.insights.silent_auth.authentication_status === 'FAILED')) ||
          pollCount >= maxPolls
        if (!isFinal) {
          timerId = setTimeout(poll, 2000)
        } else {
          cleanup()
        }
      } catch (err) {
        if (!active) return
        setError(err.message)
        cleanup()
      }
    }

    timerId = setTimeout(poll, 2000)

    return cleanup
  }

  const handleRefresh = async () => {
    if (pollId) {
      try {
        const basePath = feature.endpoint.includes('qod') ? '/qod/' : '/silent-auth/'

        const data = await makeRequest(`/api${basePath}${pollId}`, {
          method: 'GET',
        })

        setResult(data)

        const isFinal = data.status === 'completed' || data.status === 'failed' ||
          (data.insights?.qod && (data.insights.qod.status === 'AVAILABLE' || data.insights.qod.status === 'UNAVAILABLE')) ||
          (data.insights?.silent_auth && (data.insights.silent_auth.authentication_status === 'AUTHENTICATED' || data.insights.silent_auth.authentication_status === 'FAILED'))
        if (isFinal && stopPollingRef.current) {
          stopPollingRef.current()
          stopPollingRef.current = null
        }
      } catch (err) {
        setError(err.message)
      }
    }
  }

  if (!feature) {
    return (
      <div style={{ textAlign: 'center', padding: '3rem' }}>
        <h2>Feature not found</h2>
        <Link to="/" className="back-link" style={{ marginTop: '1rem' }}>← Back to features</Link>
      </div>
    )
  }

  const isAsyncFeature = feature.id === 'qod' || feature.id === 'silent-auth'

  // Clear polling state when navigating to a new feature
  useEffect(() => {
    setPollId(null)
    setResult(null)
    setError(null)
    if (stopPollingRef.current) {
      stopPollingRef.current()
      stopPollingRef.current = null
    }
  }, [id])

  return (
    <div className="feature-detail">
      <Link to="/" className="back-link">{t('featureDetail.back')}</Link>

      <div className="detail-header">
        <div className="feature-icon" style={{ background: `${feature.color}15`, color: feature.color }}>
          {feature.icon}
        </div>
        <div>
          <h2>{t(`feature.${feature.id}.name`)}</h2>
          <p style={{ color: 'var(--vvd-neutral-600)' }}>{t(`feature.${feature.id}.description`)}</p>
          {(feature.apiDocsUrl || feature.apiReferenceUrl) && (
            <div style={{ marginTop: 'var(--space-sm)' }}>
              <div style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--vvd-neutral-600)', marginBottom: 'var(--space-xs)' }}>
                {t('featureDetail.linksPrefix')}
              </div>
              {feature.apiDocsUrl && (
                <a
                  href={feature.apiDocsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'block', color: 'var(--vvd-brand-600)', fontSize: '0.875rem', textDecoration: 'none', marginBottom: 'var(--space-xs)' }}
                >
                  {t('featureDetail.apiOverview')}
                </a>
              )}
              {feature.apiReferenceUrl && (
                <a
                  href={feature.apiReferenceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ display: 'block', color: 'var(--vvd-brand-600)', fontSize: '0.875rem', textDecoration: 'none' }}
                >
                  {t('featureDetail.apiReference')}
                </a>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3>{t('featureDetail.testTitle')}</h3>
        </div>
        <div className="card-body">
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="msisdn">{t('featureDetail.phoneLabel')}</label>
                <input
                  id="msisdn"
                  type="text"
                  placeholder={t('featureDetail.phonePlaceholder')}
                  value={msisdn}
                  onChange={(e) => setMsisdn(e.target.value)}
                  maxLength={15}
                />
              </div>
              <div className="form-group">
                <label htmlFor="country">{t('featureDetail.countryLabel')}</label>
                <select id="country" value={country} onChange={(e) => setCountry(e.target.value)}>
                  {COUNTRY_CODES.map((code) => (
                    <option key={code} value={code}>
                      {t(`country.${code}`)} ({code})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button type="submit" className="btn btn-primary" disabled={loading || !msisdn.trim()}>
              {loading ? (
                <>
                  <div className="spinner" />
                  {t('featureDetail.processingButton')}
                </>
              ) : (
                <>{t('featureDetail.sendButton')}</>
              )}
            </button>
          </form>

          {testExamples[feature.id] && (
            <div style={{ marginTop: 'var(--space-lg)' }}>
              <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--vvd-neutral-700)', marginBottom: 'var(--space-sm)' }}>
                {t('testExamples.title')}
              </h4>
              <p style={{ fontSize: '0.8125rem', color: 'var(--vvd-neutral-500)', marginBottom: 'var(--space-sm)' }}>
                {t('testExamples.hint')}
              </p>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', fontSize: '0.8125rem', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--vvd-neutral-200)' }}>
                      <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--vvd-neutral-600)', fontWeight: 600 }}>{t('testExamples.colMsisd')}</th>
                      <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--vvd-neutral-600)', fontWeight: 600 }}>{t('testExamples.colCountry')}</th>
                      <th style={{ textAlign: 'left', padding: '6px 8px', color: 'var(--vvd-neutral-600)', fontWeight: 600 }}>{t('testExamples.colResult')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {testExamples[feature.id].examples.map((ex, i) => (
                      <tr key={i} style={{ borderBottom: '1px solid var(--vvd-neutral-100)' }}>
                        <td style={{ padding: '6px 8px', fontFamily: 'monospace', color: 'var(--vvd-neutral-800)' }}>{ex.msisdn}</td>
                        <td style={{ padding: '6px 8px', color: 'var(--vvd-neutral-700)' }}>{t(`country.${ex.country}`)} ({ex.country})</td>
                        <td style={{ padding: '6px 8px', fontFamily: 'monospace', color: 'var(--vvd-neutral-700)' }}>{t(ex.resultKey)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {result && (
            <div className="result-section">
              <div className="result-header">
                <h4>{t('featureDetail.responseTitle')}</h4>
                {isAsyncFeature && (
                  <button className="btn btn-secondary btn-sm" onClick={handleRefresh}>
                    {t('featureDetail.refreshButton')}
                  </button>
                )}
              </div>

              {pollId && isAsyncFeature && (
                <div className="polling-indicator">
                  <div className="spinner dark sm" />
                  {t('featureDetail.pollingIndicator')}
                </div>
              )}

              <div className="result-box">
                {JSON.stringify(result, null, 2)}
              </div>
            </div>
          )}

          {error && (
            <div className="result-section">
              <h4 style={{ color: 'var(--vvd-alert-600)', marginBottom: 'var(--space-sm)', fontSize: '0.875rem', fontWeight: 600 }}>{t('featureDetail.errorTitle')}</h4>
              <div className="result-box error">{error}</div>
            </div>
          )}
        </div>
      </div>

      <div className="info-panel" ref={infoPanelRef}>
        <div className="card">
          <div className="card-header">
            <h3>{t('featureDetail.aboutTitle')} {t(`feature.${feature.id}.name`)}</h3>
          </div>
          <div className="card-body">
            <p style={{ color: 'var(--vvd-neutral-600)', fontSize: '0.875rem', marginBottom: 'var(--space-md)' }}>
              {t('featureDetail.aboutDescription')}
            </p>
            <ul>
              <li>{t('featureDetail.howTo1')}</li>
              <li>{t('featureDetail.howTo2')}</li>
              <li>{t('featureDetail.howTo3')}</li>
              {isAsyncFeature && <li>{t('featureDetail.pollingNote')}</li>}
            </ul>

            {currentDiagram && (
              <div style={{ marginTop: 'var(--space-lg)' }}>
                <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 'var(--space-md)', color: 'var(--vvd-neutral-900)' }}>
                  {t('featureDetail.flowTitle')}
                </h4>

                {hasMultiDiagrams && (
                  <div style={{ display: 'flex', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                    {Object.keys(featureDetails[feature.id].diagrams).map((tab) => (
                      <button
                        key={tab}
                        className={`btn ${diagramTab === tab ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                        onClick={() => setDiagramTab(tab)}
                      >
                        {t(`featureDetail.diagramTab.${tab}`)}
                      </button>
                    ))}
                  </div>
                )}

                {currentDiagram.title && (
                  <p style={{ fontSize: '0.875rem', color: 'var(--vvd-neutral-600)', marginBottom: 'var(--space-md)' }}>
                    {currentDiagram.title}
                  </p>
                )}

                <pre ref={mermaidPreRef} className="mermaid-diagram" style={{ textAlign: 'center', marginBottom: 'var(--space-lg)', background: 'white', padding: 'var(--space-lg)', borderRadius: 'var(--radius-md)', border: '1px solid var(--vvd-neutral-100)' }}
                />

                <h4 style={{ fontSize: '0.9375rem', fontWeight: 600, marginBottom: 'var(--space-md)', color: 'var(--vvd-neutral-900)' }}>
                  {t('featureDetail.keyPointsTitle')}
                </h4>

                <div style={{ display: 'grid', gap: 'var(--space-md)' }}>
                  {featureDetails[feature.id].keyPoints.map((point, i) => (
                    <div key={i}>
                      <strong style={{ fontSize: '0.875rem', color: 'var(--vvd-neutral-800)' }}>
                        {t(`fd.${feature.id}.kp.${i}.title`)}
                      </strong>
                      <p style={{ color: 'var(--vvd-neutral-600)', fontSize: '0.8125rem', marginTop: 'var(--space-xs)' }}>
                        {t(`fd.${feature.id}.kp.${i}.desc`)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FeatureDetail
