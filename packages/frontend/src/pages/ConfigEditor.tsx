import { useEffect, useContext } from 'preact/hooks'
import { signal } from '@preact/signals'
import { UIEditor } from '../components/UIEditor.tsx'
import { TranslateContext } from '@denysvuika/preact-translate'

const configContent = signal('')
const loading = signal(false)
const error = signal<string | null>(null)
const saving = signal(false)
const saveSuccess = signal(false)

const editMode = signal<'ui' | 'text'>('ui')
const localContent = signal('')

export function ConfigEditor() {
  const { t } = useContext(TranslateContext)

  useEffect(() => {
    fetchConfig()
  }, [])

  useEffect(() => {
    localContent.value = configContent.value
  }, [configContent.value])

  const fetchConfig = async () => {
    loading.value = true
    error.value = null
    
    try {
      const response = await fetch('/api/config')
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      const data = await response.json()
      configContent.value = data.content
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to fetch config'
    } finally {
      loading.value = false
    }
  }

  const saveConfig = async () => {
    saving.value = true
    error.value = null
    saveSuccess.value = false
    
    try {
      const response = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ content: localContent.value }),
      })
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      
      configContent.value = localContent.value
      saveSuccess.value = true
      setTimeout(() => { saveSuccess.value = false }, 3000)
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to save config'
    } finally {
      saving.value = false
    }
  }

  const handleReset = () => {
    localContent.value = configContent.value
  }

  const hasChanges = localContent.value !== configContent.value

  return (
    <div class="config-editor">
      <div class="config-header">
        <h2>{t('config.title')}</h2>
        <div class="config-actions">
          <div class="mode-toggle">
            <button 
              class={`mode-btn ${editMode.value === 'ui' ? 'active' : ''}`}
              onClick={() => editMode.value = 'ui'}
            >
              {t('config.mode_ui')}
            </button>
            <button 
              class={`mode-btn ${editMode.value === 'text' ? 'active' : ''}`}
              onClick={() => editMode.value = 'text'}
            >
              {t('config.mode_text')}
            </button>
          </div>
          
          <div class="action-buttons">
            <button 
              class="reset-btn" 
              onClick={handleReset}
              disabled={!hasChanges || saving.value}
            >
              {t('config.reset')}
            </button>
            <button 
              class="save-btn" 
              onClick={saveConfig}
              disabled={!hasChanges || saving.value}
            >
              {saving.value ? t('dashboard.refreshing') : t('config.save')}
            </button>
          </div>
        </div>
      </div>

      {error.value && (
        <div class="error-message">
          <p>{t('dashboard.error')}: {error.value}</p>
        </div>
      )}

      {saveSuccess.value && (
        <div class="success-message">
          <p>{t('config.saved')}</p>
        </div>
      )}

      {loading.value ? (
        <div class="loading">{t('config.loading')}</div>
      ) : (
        <div class="config-content">
          {editMode.value === 'text' ? (
            <div class="text-editor">
              <textarea
                class="config-textarea"
                value={localContent.value}
                onInput={(e) => localContent.value = (e.target as HTMLTextAreaElement).value}
                placeholder={t('config.textarea_placeholder')}
              />
            </div>
          ) : (
            <UIEditor 
              content={localContent.value}
              onChange={(content) => localContent.value = content}
            />
          )}
        </div>
      )}

      {hasChanges && (
        <div class="changes-indicator">
          <p>⚠️ {t('config.unsaved')}</p>
        </div>
      )}
    </div>
  )
}
