import { useTranslation } from 'react-i18next'
import { useUIStore } from '../../store'
import i18n from '../../i18n'

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'es', label: 'ES' },
  { code: 'fr', label: 'FR' },
  { code: 'hi', label: 'HI' },
]

export default function LanguageSwitcher() {
  const { language, setLanguage } = useUIStore()

  const change = (code) => {
    setLanguage(code)
    i18n.changeLanguage(code)
    localStorage.setItem('lang', code)
    document.documentElement.lang = code
  }

  return (
    <div className="lang-switcher" role="group" aria-label="Language selector">
      {LANGS.map(({ code, label }) => (
        <button
          key={code}
          className={`lang-switcher__btn${language === code ? ' active' : ''}`}
          onClick={() => change(code)}
          aria-pressed={language === code}
          aria-label={`Switch to ${label}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}
