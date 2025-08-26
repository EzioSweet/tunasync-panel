import { useLocation } from 'preact-iso'
import { useContext } from 'preact/hooks'
import { TranslateContext } from '@denysvuika/preact-translate'

export function Sidebar() {
  const { url } = useLocation()
  const { t, setLang, lang } = useContext(TranslateContext)

  return (
    <aside class="sidebar">
      <div class="sidebar-header">
        <h1 class="sidebar-title">Tunasync Panel</h1>
        <div class="sidebar-subtitle">{t('sidebar.subtitle')}</div>
      </div>
      
      <nav class="sidebar-nav">
        <a 
          href="/" 
          class={`nav-item ${url === '/' ? 'active' : ''}`}
        >
          <div class="nav-icon">📊</div>
          <span class="nav-label">{t('nav.dashboard')}</span>
        </a>
        
        <a 
          href="/config" 
          class={`nav-item ${url === '/config' ? 'active' : ''}`}
        >
          <div class="nav-icon">⚙️</div>
          <span class="nav-label">{t('nav.config_editor')}</span>
        </a>
      </nav>
      
      <div class="sidebar-footer">
        <div class="version-info">v0.1.0.alpha</div>
        <div class="lang-switcher">
          <span class="lang-label">{t('lang.label')}</span>
          <button class={`lang-btn ${lang === 'en' ? 'active' : ''}`} onClick={() => setLang('en')}>{t('lang.en')}</button>
          <button class={`lang-btn ${lang === 'cn' ? 'active' : ''}`} onClick={() => setLang('cn')}>{t('lang.cn')}</button>
        </div>
      </div>
    </aside>
  )
}
