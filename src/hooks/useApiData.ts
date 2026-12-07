import { useCallback, useEffect, useRef, useState } from 'react'
import { api, errorMessage } from '@/lib/api'

/**
 * Load JSON from the API for one screen. Re-fetches when `path` changes and
 * ignores responses that arrive after a newer request (e.g. fast typing).
 */
export function useApiData<T>(path: string) {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const latest = useRef(0)

  const reload = useCallback(async () => {
    const id = ++latest.current
    setLoading(true)
    try {
      const result = await api<T>(path)
      if (id === latest.current) {
        setData(result)
        setError(null)
      }
    } catch (err) {
      if (id === latest.current) setError(errorMessage(err))
    } finally {
      if (id === latest.current) setLoading(false)
    }
  }, [path])

  useEffect(() => {
    void reload()
  }, [reload])

  return { data, error, loading, reload, setData }
}
