import type { Mirror } from '../stores/mirrors'
import { useContext } from 'preact/hooks'
import { TranslateContext } from '@denysvuika/preact-translate'

interface MirrorCardProps {
  mirror: Mirror
}

export function MirrorCard({ mirror }: MirrorCardProps) {
  const { t } = useContext(TranslateContext)
  const getStatusClass = (status: string) => {
    switch (status) {
      case 'success': return 'status-success'
      case 'failed': return 'status-failed'
      case 'syncing': return 'status-syncing'
      default: return 'status-unknown'
    }
  }

  const getStatusText = (status: string) => {
    if (status === 'success' || status === 'failed' || status === 'syncing' || status === 'unknown') {
      return t(`status.${status}`)
    }
    return status
  }

  const formatTimestamp = (ts: number) => {
    if (ts <= 0) return t('mirror.never')
    return new Date(ts * 1000).toLocaleString()
  }

  const formatSize = (size: string) => {
    return size === 'unknown' ? t('mirror.unknown') : size
  }

  return (
    <div class="mirror-card">
      <div class="mirror-header">
        <h3 class="mirror-name">{mirror.name}</h3>
        <span class={`status-badge ${getStatusClass(mirror.status)}`}>
          {getStatusText(mirror.status)}
        </span>
      </div>
      
      <div class="mirror-info">
        <div class="info-row">
          <span class="label">{t('mirror.upstream')}</span>
          <span class="value" title={mirror.upstream}>{mirror.upstream}</span>
        </div>
        
        <div class="info-row">
          <span class="label">{t('mirror.size')}</span>
          <span class="value">{formatSize(mirror.size)}</span>
        </div>
        
        <div class="info-row">
          <span class="label">{t('mirror.last_update')}</span>
          <span class="value">{formatTimestamp(mirror.last_update_ts)}</span>
        </div>
        
        <div class="info-row">
          <span class="label">{t('mirror.last_started')}</span>
          <span class="value">{formatTimestamp(mirror.last_started_ts)}</span>
        </div>
        
        <div class="info-row">
          <span class="label">{t('mirror.last_ended')}</span>
          <span class="value">{formatTimestamp(mirror.last_ended_ts)}</span>
        </div>
        
        {mirror.next_schedule_ts > 0 && (
          <div class="info-row">
            <span class="label">{t('mirror.next_schedule')}</span>
            <span class="value">{formatTimestamp(mirror.next_schedule_ts)}</span>
          </div>
        )}
      </div>
    </div>
  )
}
