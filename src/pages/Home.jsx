import React from 'react'
import { Link } from 'react-router-dom'
import { features } from '../features'
import { useLanguage } from '../i18n/LanguageContext'

function Home() {
  const { t } = useLanguage()

  return (
    <>
      <div className="hero">
        <h1>{t('home.title')} <span className="highlight">Demo</span></h1>
        <p>{t('home.description')}</p>
      </div>

      <div className="section-header">
        <h2>{t('home.sectionTitle')}</h2>
      </div>

      <div className="feature-grid">
        {features.map((feature) => (
          <Link to={`/feature/${feature.id}`} key={feature.id} className="feature-card">
            <div className="feature-card-top">
              <div className="feature-icon" style={{ background: `${feature.color}15`, color: feature.color }}>
                {feature.icon}
              </div>
              <h3>{t(`feature.${feature.id}.name`)}</h3>
            </div>
            <p>{t(`feature.${feature.id}.description`)}</p>
            <div className="feature-card-bottom">
              <div className="feature-tags">
                {t(`feature.${feature.id}.tags`).map((tag) => (
                  <span key={tag} className="feature-tag category">{tag}</span>
                ))}
                <span className="feature-tag virtual">{t('home.virtualOperator')}</span>
              </div>
              <span className="feature-card-arrow">→</span>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}

export default Home
