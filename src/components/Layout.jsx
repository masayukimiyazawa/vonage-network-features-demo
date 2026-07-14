import React from 'react'
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { features } from '../features'
import { useLanguage } from '../i18n/LanguageContext'
import { useAuth } from '../AuthContext'
import LanguageSwitcher from '../i18n/LanguageSwitcher'

function Layout() {
  const location = useLocation()
  const { t } = useLanguage()
  const { logout } = useAuth()
  const navigate = useNavigate()

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/'
    return location.pathname.startsWith(path)
  }

  const handleLogout = () => {
    logout()
    navigate('/pin')
  }

  const featureItems = features.map((f) => ({
    id: f.id,
    name: t(`feature.${f.id}.name`),
    icon: f.icon,
  }))

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <Link to="/">
            <div className="logo-icon">⚡</div>
            <h1><span className="vonage-text">{t('layout.logo')}</span></h1>
          </Link>
        </div>

        <nav className="sidebar-nav">
          <div className="sidebar-section">
            <div className="sidebar-section-title">{t('layout.sidebar.overview')}</div>
            <Link to="/" className={`sidebar-link ${isActive('/') ? 'active' : ''}`}>
              <span className="link-icon">📋</span>
              {t('layout.sidebar.allFeatures')}
            </Link>
          </div>

          <div className="sidebar-divider" />

          <div className="sidebar-section">
            <div className="sidebar-section-title">{t('layout.sidebar.identityInsights')}</div>
            {featureItems.filter(f => ['sim-swap', 'subscriber-match', 'roaming', 'reachability', 'device-swap', 'location-verification'].includes(f.id)).map((f) => (
              <Link to={`/feature/${f.id}`} key={f.id} className={`sidebar-link ${isActive(`/feature/${f.id}`) ? 'active' : ''}`}>
                <span className="link-icon">{f.icon}</span>
                {f.name}
              </Link>
            ))}
          </div>

          <div className="sidebar-divider" />

          <div className="sidebar-section">
            <div className="sidebar-section-title">{t('layout.sidebar.deviceQuality')}</div>
            {featureItems.filter(f => ['device-location', 'qod'].includes(f.id)).map((f) => (
              <Link to={`/feature/${f.id}`} key={f.id} className={`sidebar-link ${isActive(`/feature/${f.id}`) ? 'active' : ''}`}>
                <span className="link-icon">{f.icon}</span>
                {f.name}
              </Link>
            ))}
          </div>

          <div className="sidebar-divider" />

          <div className="sidebar-section">
            <div className="sidebar-section-title">{t('layout.sidebar.verify')}</div>
            {featureItems.filter(f => ['silent-auth', 'advanced-silent-auth'].includes(f.id)).map((f) => (
              <Link to={`/feature/${f.id}`} key={f.id} className={`sidebar-link ${isActive(`/feature/${f.id}`) ? 'active' : ''}`}>
                <span className="link-icon">{f.icon}</span>
                {f.name}
              </Link>
            ))}
          </div>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-badge">
            {t('layout.sidebar.virtualOperator')}
          </div>
          <button className="btn btn-secondary btn-sm" onClick={handleLogout} style={{ marginTop: '8px', width: '100%' }}>
            {t('layout.sidebar.logout') || 'Logout'}
          </button>
        </div>
      </aside>

      <div className="main-content">
        <div className="topbar">
          <div className="topbar-breadcrumb">
            {location.pathname === '/' ? (
              <>
                <a href="https://developer.vonage.com">{t('layout.topbar.documentation')}</a>
                <span className="separator">/</span>
                <span className="current">{t('layout.topbar.networkFeatures')}</span>
              </>
            ) : (
              <>
                <a href="https://developer.vonage.com">{t('layout.topbar.documentation')}</a>
                <span className="separator">/</span>
                <a href="/feature">{t('layout.topbar.networkFeatures')}</a>
                <span className="separator">/</span>
                <span className="current">{location.pathname.split('/').pop()}</span>
              </>
            )}
          </div>
          <div className="topbar-actions">
            <div className="topbar-env playground">
              <span className="dot" />
              {t('layout.topbar.playground')}
            </div>
            <LanguageSwitcher />
          </div>
        </div>

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default Layout
