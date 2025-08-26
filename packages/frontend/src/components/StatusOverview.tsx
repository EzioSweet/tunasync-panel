import { statusCounts } from '../stores/mirrors'
import { useContext } from 'preact/hooks'
import { TranslateContext } from '@denysvuika/preact-translate'

export function StatusOverview() {
  const { t } = useContext(TranslateContext)
  const counts = statusCounts.value

  return (
    <div class="status-overview">
      <div class="status-card success">
        <div class="status-number">{counts.success}</div>
        <div class="status-label">{t('status.success')}</div>
      </div>
      
      <div class="status-card failed">
        <div class="status-number">{counts.failed}</div>
        <div class="status-label">{t('status.failed')}</div>
      </div>
      
      <div class="status-card syncing">
        <div class="status-number">{counts.syncing}</div>
        <div class="status-label">{t('status.syncing')}</div>
      </div>
      
      <div class="status-card unknown">
        <div class="status-number">{counts.unknown}</div>
        <div class="status-label">{t('status.unknown')}</div>
      </div>
    </div>
  )
}
