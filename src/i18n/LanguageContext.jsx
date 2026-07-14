import React, { createContext, useContext, useState, useEffect } from 'react'
import { translations } from './translations'

const LanguageContext = createContext()

const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'ja', label: '日本語', flag: '🇯🇵' },
]

export function LanguageProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    try {
      return localStorage.getItem('vonage-demo-locale') || 'en'
    } catch {
      return 'en'
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem('vonage-demo-locale', locale)
    } catch {
      // localStorage not available
    }
  }, [locale])

  const t = (key) => {
    return translations[locale]?.[key] || translations.en[key] || key
  }

  const setLanguage = (code) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === code)) {
      setLocale(code)
    }
  }

  return (
    <LanguageContext.Provider value={{ locale, t, setLanguage, supportedLanguages: SUPPORTED_LANGUAGES }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
