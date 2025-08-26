import { useLocation } from 'preact-iso'
import { useContext } from 'preact/hooks'
import { TranslateContext } from '@denysvuika/preact-translate'

export function Header() {
  const { url } = useLocation()
  const { t } = useContext(TranslateContext)

  return (
    <header class="header">
      <div class="header-content">
        <h1 class="header-title">Tunasync Panel</h1>
        <nav class="header-nav">
          <a 
            href="/" 
            class={`nav-link ${url === '/' ? 'active' : ''}`}
          >
            {t('nav.dashboard')}
          </a>
          <a 
            href="/config" 
            class={`nav-link ${url === '/config' ? 'active' : ''}`}
          >
            {t('nav.config_editor')}
          </a>
        </nav>
      </div>
    </header>
  )
}
