import { useEffect } from 'preact/hooks'
import { mirrors, loading, error, fetchMirrors } from '../stores/mirrors'
import { MirrorCard } from '../components/MirrorCard.tsx'
import { StatusOverview } from '../components/StatusOverview.tsx'
import { useContext } from 'preact/hooks'
import { TranslateContext } from '@denysvuika/preact-translate'

export function Dashboard() {
  const { t } = useContext(TranslateContext)
  useEffect(() => {
    fetchMirrors()
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchMirrors, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleRefresh = () => {
    fetchMirrors()
  }

  return (
    <div class="dashboard">
      <div class="dashboard-header">
        <h2>{t('dashboard.title')}</h2>
        <button 
          class="refresh-btn" 
          onClick={handleRefresh}
          disabled={loading.value}
        >
          {loading.value ? t('dashboard.refreshing') : t('dashboard.refresh')}
        </button>
      </div>

      <StatusOverview />

      {error.value && (
        <div class="error-message">
          <p>{t('dashboard.error')}: {error.value}</p>
          <button onClick={handleRefresh}>{t('dashboard.retry')}</button>
        </div>
      )}

      <div class="mirrors-grid">
        {mirrors.value.map(mirror => (
          <MirrorCard key={mirror.name} mirror={mirror} />
        ))}
      </div>

      {mirrors.value.length === 0 && !loading.value && !error.value && (
        <div class="empty-state">
          <p>{t('dashboard.empty')}</p>
        </div>
      )}
    </div>
  )
}
