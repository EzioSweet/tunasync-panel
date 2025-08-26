import { useEffect } from 'preact/hooks'
import { useContext } from 'preact/hooks'
import { TranslateContext } from '@denysvuika/preact-translate'
import { signal } from '@preact/signals'
import { parse, stringify } from 'smol-toml'

interface TunasyncConfig {
  global?: {
    name?: string
    log_dir?: string
    mirror_dir?: string
    concurrent?: number
    interval?: number
  }
  manager?: {
    api_base?: string
    token?: string
    ca_cert?: string
  }
  cgroup?: {
    enable?: boolean
    base_path?: string
    group?: string
  }
  server?: {
    hostname?: string
    listen_addr?: string
    listen_port?: number
    ssl_cert?: string
    ssl_key?: string
  }
  mirrors?: Array<{
    name?: string
    provider?: string
    upstream?: string
    interval?: number
    size_pattern?: string
    command?: string
    docker_image?: string
    memory_limit?: string
    use_ipv4?: boolean
    use_ipv6?: boolean
    rsync_options?: string[]
    exclude_file?: string
    stage1_profile?: string
    docker_volumes?: string[]
    docker_options?: string[]
    fail_on_match?: string
    env?: { [key: string]: string }
    [key: string]: any
  }>
}

interface UIEditorProps {
  content: string
  onChange: (content: string) => void
}

const config = signal<TunasyncConfig>({})
const errors = signal<string[]>([])

export function UIEditor({ content, onChange }: UIEditorProps) {
  const { t } = useContext(TranslateContext)

  useEffect(() => {
    parseTomlToConfig(content)
  }, [content])

  const parseTomlToConfig = (tomlContent: string) => {
    try {
      errors.value = []
      if (!tomlContent.trim()) {
        config.value = { mirrors: [] }
        return
      }
      
      const parsed = parse(tomlContent) as TunasyncConfig
      // Ensure mirrors array exists
      if (!parsed.mirrors) {
        parsed.mirrors = []
      }
      config.value = parsed
    } catch (error) {
      errors.value = [`Parse error: ${error instanceof Error ? error.message : 'Unknown error'}`]
      // Set empty config on parse error
      config.value = { mirrors: [] }
    }
  }

  const configToToml = (config: TunasyncConfig): string => {
    try {
      // Create a clean config object for stringification
      const cleanConfig: any = {}
      
      if (config.global && Object.keys(config.global).length > 0) {
        cleanConfig.global = {}
        Object.entries(config.global).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            cleanConfig.global[key] = value
          }
        })
      }

      if (config.manager && Object.keys(config.manager).length > 0) {
        cleanConfig.manager = {}
        Object.entries(config.manager).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            cleanConfig.manager[key] = value
          }
        })
      }

      if (config.cgroup && Object.keys(config.cgroup).length > 0) {
        cleanConfig.cgroup = {}
        Object.entries(config.cgroup).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            cleanConfig.cgroup[key] = value
          }
        })
      }

      if (config.server && Object.keys(config.server).length > 0) {
        cleanConfig.server = {}
        Object.entries(config.server).forEach(([key, value]) => {
          if (value !== undefined && value !== '') {
            cleanConfig.server[key] = value
          }
        })
      }

      if (config.mirrors && config.mirrors.length > 0) {
        cleanConfig.mirrors = config.mirrors.filter(mirror => 
          mirror && (mirror.name || mirror.upstream || mirror.provider)
        ).map(mirror => {
          const cleanMirror: any = {}
          Object.entries(mirror).forEach(([key, value]) => {
            if (value !== undefined && value !== '') {
              cleanMirror[key] = value
            }
          })
          return cleanMirror
        })
      }

      return stringify(cleanConfig)
    } catch (error) {
      console.error('Error stringifying config:', error)
      return ''
    }
  }

  const updateConfig = (section: keyof TunasyncConfig, field: string, value: any) => {
    const newConfig = { ...config.value }
    if (!newConfig[section]) {
      (newConfig as any)[section] = {}
    }
    (newConfig[section] as any)[field] = value
    config.value = newConfig
    onChange(configToToml(newConfig))
  }

  const updateMirror = (index: number, field: string, value: any) => {
    const newConfig = { ...config.value }
    if (!newConfig.mirrors) newConfig.mirrors = []
    if (!newConfig.mirrors[index]) newConfig.mirrors[index] = {}
    newConfig.mirrors[index][field] = value
    config.value = newConfig
    onChange(configToToml(newConfig))
  }

  const addMirror = () => {
    const newConfig = { ...config.value }
    if (!newConfig.mirrors) newConfig.mirrors = []
    newConfig.mirrors.push({ 
      name: '', 
      provider: 'rsync', 
      upstream: '', 
      use_ipv4: false,
      use_ipv6: false,
      rsync_options: [],
      docker_volumes: [],
      docker_options: [],
      env: {}
    })
    config.value = newConfig
    onChange(configToToml(newConfig))
  }

  const updateMirrorArray = (index: number, field: string, value: string[]) => {
    const newConfig = { ...config.value }
    if (!newConfig.mirrors) newConfig.mirrors = []
    if (!newConfig.mirrors[index]) newConfig.mirrors[index] = {}
    newConfig.mirrors[index][field] = value
    config.value = newConfig
    onChange(configToToml(newConfig))
  }

  const updateMirrorEnv = (index: number, envKey: string, envValue: string) => {
    const newConfig = { ...config.value }
    if (!newConfig.mirrors) newConfig.mirrors = []
    if (!newConfig.mirrors[index]) newConfig.mirrors[index] = {}
    if (!newConfig.mirrors[index].env) newConfig.mirrors[index].env = {}
    
    if (envValue.trim() === '') {
      delete newConfig.mirrors[index].env![envKey]
    } else {
      newConfig.mirrors[index].env![envKey] = envValue
    }
    
    config.value = newConfig
    onChange(configToToml(newConfig))
  }

  const addMirrorEnvVar = (index: number) => {
    const newConfig = { ...config.value }
    if (!newConfig.mirrors) newConfig.mirrors = []
    if (!newConfig.mirrors[index]) newConfig.mirrors[index] = {}
    if (!newConfig.mirrors[index].env) newConfig.mirrors[index].env = {}
    
    newConfig.mirrors[index].env!['NEW_VAR'] = ''
    config.value = newConfig
    onChange(configToToml(newConfig))
  }

  const removeMirrorEnvVar = (index: number, envKey: string) => {
    const newConfig = { ...config.value }
    if (newConfig.mirrors?.[index]?.env) {
      delete newConfig.mirrors[index].env![envKey]
      config.value = newConfig
      onChange(configToToml(newConfig))
    }
  }

  const removeMirror = (index: number) => {
    const newConfig = { ...config.value }
    if (newConfig.mirrors) {
      newConfig.mirrors.splice(index, 1)
      config.value = newConfig
      onChange(configToToml(newConfig))
    }
  }

  return (
    <div class="ui-editor-form">
      {errors.value.length > 0 && (
        <div class="error-section">
          {errors.value.map((error, i) => (
            <div key={i} class="error-message">{error}</div>
          ))}
        </div>
      )}

      <div class="form-sections">
        {/* Global Section */}
        <div class="form-section">
          <h3 class="section-title">{t('ui.global')}</h3>
          <div class="form-grid">
            <div class="form-field">
              <label>{t('ui.fields.worker_name')}</label>
              <input
                type="text"
                value={config.value.global?.name || ''}
                onInput={(e) => updateConfig('global', 'name', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.worker')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.log_dir')}</label>
              <input
                type="text"
                value={config.value.global?.log_dir || ''}
                onInput={(e) => updateConfig('global', 'log_dir', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.log_dir')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.mirror_dir')}</label>
              <input
                type="text"
                value={config.value.global?.mirror_dir || ''}
                onInput={(e) => updateConfig('global', 'mirror_dir', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.mirror_dir')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.concurrent')}</label>
              <input
                type="number"
                value={config.value.global?.concurrent || ''}
                onInput={(e) => updateConfig('global', 'concurrent', parseInt((e.target as HTMLInputElement).value) || 0)}
                placeholder={t('ui.placeholders.concurrent')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.interval_seconds')}</label>
              <input
                type="number"
                value={config.value.global?.interval || ''}
                onInput={(e) => updateConfig('global', 'interval', parseInt((e.target as HTMLInputElement).value) || 0)}
                placeholder={t('ui.placeholders.interval_seconds')}
              />
            </div>
          </div>
        </div>

        {/* Manager Section */}
        <div class="form-section">
          <h3 class="section-title">{t('ui.manager')}</h3>
          <div class="form-grid">
            <div class="form-field">
              <label>{t('ui.fields.api_base')}</label>
              <input
                type="text"
                value={config.value.manager?.api_base || ''}
                onInput={(e) => updateConfig('manager', 'api_base', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.api_base')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.token')}</label>
              <input
                type="text"
                value={config.value.manager?.token || ''}
                onInput={(e) => updateConfig('manager', 'token', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.token')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.ca_cert')}</label>
              <input
                type="text"
                value={config.value.manager?.ca_cert || ''}
                onInput={(e) => updateConfig('manager', 'ca_cert', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.ca_cert')}
              />
            </div>
          </div>
        </div>

        {/* Server Section */}
        <div class="form-section">
          <h3 class="section-title">{t('ui.server')}</h3>
          <div class="form-grid">
            <div class="form-field">
              <label>{t('ui.fields.hostname')}</label>
              <input
                type="text"
                value={config.value.server?.hostname || ''}
                onInput={(e) => updateConfig('server', 'hostname', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.hostname')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.listen_addr')}</label>
              <input
                type="text"
                value={config.value.server?.listen_addr || ''}
                onInput={(e) => updateConfig('server', 'listen_addr', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.listen_addr')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.listen_port')}</label>
              <input
                type="number"
                value={config.value.server?.listen_port || ''}
                onInput={(e) => updateConfig('server', 'listen_port', parseInt((e.target as HTMLInputElement).value) || 0)}
                placeholder={t('ui.placeholders.listen_port')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.ssl_cert')}</label>
              <input
                type="text"
                value={config.value.server?.ssl_cert || ''}
                onInput={(e) => updateConfig('server', 'ssl_cert', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.ssl_cert')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.ssl_key')}</label>
              <input
                type="text"
                value={config.value.server?.ssl_key || ''}
                onInput={(e) => updateConfig('server', 'ssl_key', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.ssl_key')}
              />
            </div>
          </div>
        </div>

        {/* CGroup Section */}
        <div class="form-section">
          <h3 class="section-title">{t('ui.cgroup')}</h3>
          <div class="form-grid">
            <div class="form-field checkbox-field">
              <label>
                <input
                  type="checkbox"
                  checked={config.value.cgroup?.enable || false}
                  onChange={(e) => updateConfig('cgroup', 'enable', (e.target as HTMLInputElement).checked)}
                />
                {t('ui.fields.enable_cgroup')}
              </label>
            </div>
            <div class="form-field">
              <label>Base Path</label>
              <input
                type="text"
                value={config.value.cgroup?.base_path || ''}
                onInput={(e) => updateConfig('cgroup', 'base_path', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.base_path')}
              />
            </div>
            <div class="form-field">
              <label>{t('ui.fields.group')}</label>
              <input
                type="text"
                value={config.value.cgroup?.group || ''}
                onInput={(e) => updateConfig('cgroup', 'group', (e.target as HTMLInputElement).value)}
                placeholder={t('ui.placeholders.group')}
              />
            </div>
          </div>
        </div>

        {/* Mirrors Section */}
        <div class="form-section">
          <div class="section-header">
            <h3 class="section-title">{t('ui.mirrors', { count: config.value.mirrors?.length || 0 })}</h3>
            <button class="add-mirror-btn" onClick={addMirror}>
              {t('ui.add_mirror')}
            </button>
          </div>
          
          {config.value.mirrors && config.value.mirrors.length > 0 ? (
            config.value.mirrors.map((mirror, index) => (
              <div key={index} class="mirror-config">
                <div class="mirror-header">
                  <h4>Mirror {index + 1}: {mirror.name || 'Unnamed'}</h4>
                  <button class="remove-mirror-btn" onClick={() => removeMirror(index)}>
                    {t('ui.remove')}
                  </button>
                </div>
                <div class="form-grid">
                  <div class="form-field">
                    <label>Name {t('ui.required')}</label>
                    <input
                      type="text"
                      value={mirror.name || ''}
                      onInput={(e) => updateMirror(index, 'name', (e.target as HTMLInputElement).value)}
                      placeholder={t('ui.placeholders.name')}
                      required
                    />
                  </div>
                  <div class="form-field">
                    <label>Provider</label>
                    <select
                      value={mirror.provider || 'rsync'}
                      onChange={(e) => updateMirror(index, 'provider', (e.target as HTMLSelectElement).value)}
                    >
                      <option value="rsync">rsync</option>
                      <option value="command">command</option>
                      <option value="two-stage-rsync">two-stage-rsync</option>
                    </select>
                  </div>
                  <div class="form-field full-width">
                    <label>{t('ui.fields.upstream_url')} {t('ui.required')}</label>
                    <input
                      type="text"
                      value={mirror.upstream || ''}
                      onInput={(e) => updateMirror(index, 'upstream', (e.target as HTMLInputElement).value)}
                      placeholder={t('ui.placeholders.upstream')}
                      required
                    />
                  </div>
                  
                  <div class="form-field">
                    <label>{t('ui.fields.interval_minutes')}</label>
                    <input
                      type="number"
                      value={mirror.interval || ''}
                      onInput={(e) => updateMirror(index, 'interval', parseInt((e.target as HTMLInputElement).value) || undefined)}
                      placeholder={t('ui.placeholders.interval_minutes')}
                    />
                  </div>
                  
                  <div class="form-field">
                    <label>{t('ui.fields.memory_limit')}</label>
                    <input
                      type="text"
                      value={mirror.memory_limit || ''}
                      onInput={(e) => updateMirror(index, 'memory_limit', (e.target as HTMLInputElement).value)}
                      placeholder={t('ui.placeholders.memory_limit')}
                    />
                  </div>
                  
                  {/* Command Provider Fields */}
                  {mirror.provider === 'command' && (
                    <>
                      <div class="form-field">
                        <label>{t('ui.fields.command')} {t('ui.required')}</label>
                        <input
                          type="text"
                          value={mirror.command || ''}
                          onInput={(e) => updateMirror(index, 'command', (e.target as HTMLInputElement).value)}
                          placeholder={t('ui.placeholders.command')}
                          required
                        />
                      </div>
                      
                      <div class="form-field">
                        <label>{t('ui.fields.docker_image')}</label>
                        <input
                          type="text"
                          value={mirror.docker_image || ''}
                          onInput={(e) => updateMirror(index, 'docker_image', (e.target as HTMLInputElement).value)}
                          placeholder={t('ui.placeholders.docker_image')}
                        />
                      </div>
                      
                      <div class="form-field">
                        <label>{t('ui.fields.size_pattern')}</label>
                        <input
                          type="text"
                          value={mirror.size_pattern || ''}
                          onInput={(e) => updateMirror(index, 'size_pattern', (e.target as HTMLInputElement).value)}
                          placeholder={t('ui.placeholders.size_pattern')}
                        />
                      </div>
                      
                      <div class="form-field">
                        <label>{t('ui.fields.fail_on_match')}</label>
                        <input
                          type="text"
                          value={mirror.fail_on_match || ''}
                          onInput={(e) => updateMirror(index, 'fail_on_match', (e.target as HTMLInputElement).value)}
                          placeholder={t('ui.placeholders.fail_on_match')}
                        />
                      </div>
                    </>
                  )}
                  
                  {/* Rsync Provider Fields */}
                  {(mirror.provider === 'rsync' || mirror.provider === 'two-stage-rsync') && (
                    <>
                      <div class="form-field checkbox-field">
                        <label>
                          <input
                            type="checkbox"
                            checked={mirror.use_ipv4 || false}
                            onChange={(e) => updateMirror(index, 'use_ipv4', (e.target as HTMLInputElement).checked)}
                          />
                          {t('ui.fields.use_ipv4')}
                        </label>
                      </div>
                      
                      <div class="form-field checkbox-field">
                        <label>
                          <input
                            type="checkbox"
                            checked={mirror.use_ipv6 || false}
                            onChange={(e) => updateMirror(index, 'use_ipv6', (e.target as HTMLInputElement).checked)}
                          />
                          {t('ui.fields.use_ipv6')}
                        </label>
                      </div>
                      
                      <div class="form-field">
                        <label>{t('ui.fields.exclude_file')}</label>
                        <input
                          type="text"
                          value={mirror.exclude_file || ''}
                          onInput={(e) => updateMirror(index, 'exclude_file', (e.target as HTMLInputElement).value)}
                          placeholder={t('ui.placeholders.exclude_file')}
                        />
                      </div>
                      
                      {/* Rsync Options Array */}
                      <div class="form-field full-width">
                        <label>{t('ui.fields.rsync_options')}</label>
                        <div class="array-field">
                          {(mirror.rsync_options || []).map((option, optIndex) => (
                            <div key={optIndex} class="array-item">
                              <input
                                type="text"
                                value={option}
                                onInput={(e) => {
                                  const newOptions = [...(mirror.rsync_options || [])]
                                  newOptions[optIndex] = (e.target as HTMLInputElement).value
                                  updateMirrorArray(index, 'rsync_options', newOptions)
                                }}
                                placeholder="--delete-excluded"
                              />
                              <button 
                                type="button"
                                onClick={() => {
                                  const newOptions = [...(mirror.rsync_options || [])]
                                  newOptions.splice(optIndex, 1)
                                  updateMirrorArray(index, 'rsync_options', newOptions)
                                }}
                                class="remove-array-item"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                          <button 
                            type="button"
                            onClick={() => {
                              const newOptions = [...(mirror.rsync_options || []), '']
                              updateMirrorArray(index, 'rsync_options', newOptions)
                            }}
                            class="add-array-item"
                          >
                            {t('ui.placeholders.array_add_option')}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                  
                  {/* Two-stage-rsync specific fields */}
                  {mirror.provider === 'two-stage-rsync' && (
                    <div class="form-field">
                      <label>Stage1 Profile</label>
                      <input
                        type="text"
                        value={mirror.stage1_profile || ''}
                        onInput={(e) => updateMirror(index, 'stage1_profile', (e.target as HTMLInputElement).value)}
                        placeholder={t('ui.placeholders.stage1_profile')}
                      />
                    </div>
                  )}
                  
                  {/* Docker-related fields (show when docker_image is specified) */}
                  {mirror.docker_image && (
                    <>
                      {/* Docker Volumes Array */}
                      <div class="form-field full-width">
                        <label>{t('ui.fields.docker_volumes')}</label>
                        <div class="array-field">
                          {(mirror.docker_volumes || []).map((volume, volIndex) => (
                            <div key={volIndex} class="array-item">
                              <input
                                type="text"
                                value={volume}
                                onInput={(e) => {
                                  const newVolumes = [...(mirror.docker_volumes || [])]
                                  newVolumes[volIndex] = (e.target as HTMLInputElement).value
                                  updateMirrorArray(index, 'docker_volumes', newVolumes)
                                }}
                                placeholder={t('ui.placeholders.docker_volume_example')}
                              />
                              <button 
                                type="button"
                                onClick={() => {
                                  const newVolumes = [...(mirror.docker_volumes || [])]
                                  newVolumes.splice(volIndex, 1)
                                  updateMirrorArray(index, 'docker_volumes', newVolumes)
                                }}
                                class="remove-array-item"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                          <button 
                            type="button"
                            onClick={() => {
                              const newVolumes = [...(mirror.docker_volumes || []), '']
                              updateMirrorArray(index, 'docker_volumes', newVolumes)
                            }}
                            class="add-array-item"
                          >
                            {t('ui.placeholders.array_add_volume')}
                          </button>
                        </div>
                      </div>
                      
                      {/* Docker Options Array */}
                      <div class="form-field full-width">
                        <label>{t('ui.fields.docker_options')}</label>
                        <div class="array-field">
                          {(mirror.docker_options || []).map((option, optIndex) => (
                            <div key={optIndex} class="array-item">
                              <input
                                type="text"
                                value={option}
                                onInput={(e) => {
                                  const newOptions = [...(mirror.docker_options || [])]
                                  newOptions[optIndex] = (e.target as HTMLInputElement).value
                                  updateMirrorArray(index, 'docker_options', newOptions)
                                }}
                                placeholder={t('ui.placeholders.docker_option_example')}
                              />
                              <button 
                                type="button"
                                onClick={() => {
                                  const newOptions = [...(mirror.docker_options || [])]
                                  newOptions.splice(optIndex, 1)
                                  updateMirrorArray(index, 'docker_options', newOptions)
                                }}
                                class="remove-array-item"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                          <button 
                            type="button"
                            onClick={() => {
                              const newOptions = [...(mirror.docker_options || []), '']
                              updateMirrorArray(index, 'docker_options', newOptions)
                            }}
                            class="add-array-item"
                          >
                            {t('ui.placeholders.array_add_option')}
                          </button>
                        </div>
                      </div>
                      
                      {/* Environment Variables */}
                      <div class="form-field full-width">
                        <label>{t('ui.fields.env_vars')}</label>
                        <div class="env-field">
                          {Object.entries(mirror.env || {}).map(([envKey, envValue]) => (
                            <div key={envKey} class="env-item">
                              <input
                                type="text"
                                value={envKey}
                                onInput={(e) => {
                                  const oldKey = envKey
                                  const newKey = (e.target as HTMLInputElement).value
                                  const newConfig = { ...config.value }
                                  if (newConfig.mirrors?.[index]?.env) {
                                    const envObj = { ...newConfig.mirrors[index].env }
                                    delete envObj[oldKey]
                                    envObj[newKey] = envValue
                                    newConfig.mirrors[index].env = envObj
                                    config.value = newConfig
                                    onChange(configToToml(newConfig))
                                  }
                                }}
                                placeholder={t('ui.placeholders.env_key')}
                                class="env-key"
                              />
                              <span>=</span>
                              <input
                                type="text"
                                value={envValue}
                                onInput={(e) => updateMirrorEnv(index, envKey, (e.target as HTMLInputElement).value)}
                                placeholder={t('ui.placeholders.env_value')}
                                class="env-value"
                              />
                              <button 
                                type="button"
                                onClick={() => removeMirrorEnvVar(index, envKey)}
                                class="remove-array-item"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                          <button 
                            type="button"
                            onClick={() => addMirrorEnvVar(index)}
                            class="add-array-item"
                          >
                            {t('ui.placeholders.env_add')}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div class="empty-mirrors">
              <p>No mirrors configured. Click "Add Mirror" to create your first mirror configuration.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
