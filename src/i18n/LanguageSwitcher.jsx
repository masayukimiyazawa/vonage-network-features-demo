import React from 'react'
import { useLanguage } from './LanguageContext'
import './LanguageSwitcher.css'

function LanguageSwitcher() {
  const { locale, setLanguage, supportedLanguages } = useLanguage()

  return (
    <div className="language-switcher">
      {supportedLanguages.map((lang) => (
        <button
          key={lang.code}
          className={`language-btn ${locale === lang.code ? 'active' : ''}`}
          onClick={() => setLanguage(lang.code)}
          title={lang.label}
        >
          {lang.flag}
        </button>
      ))}
    </div>
  )
}

export default LanguageSwitcher
