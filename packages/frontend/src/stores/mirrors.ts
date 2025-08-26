import { signal, computed } from '@preact/signals'

export interface Mirror {
  name: string
  is_master: boolean
  status: string
  last_update: string
  last_update_ts: number
  last_started: string
  last_started_ts: number
  last_ended: string
  last_ended_ts: number
  next_schedule: string
  next_schedule_ts: number
  upstream: string
  size: string
}

export const mirrors = signal<Mirror[]>([])
export const loading = signal(false)
export const error = signal<string | null>(null)

export const statusCounts = computed(() => {
  const counts = { success: 0, failed: 0, syncing: 0, unknown: 0 }
  mirrors.value.forEach(mirror => {
    if (mirror.status === 'success') counts.success++
    else if (mirror.status === 'failed') counts.failed++
    else if (mirror.status === 'syncing') counts.syncing++
    else counts.unknown++
  })
  return counts
})

export async function fetchMirrors() {
  loading.value = true
  error.value = null
  
  try {
    const response = await fetch('/api/mirrors')
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    mirrors.value = data
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Failed to fetch mirrors'
    console.error('Error fetching mirrors:', err)
  } finally {
    loading.value = false
  }
}
