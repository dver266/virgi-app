import { useEffect, useRef, useState } from 'react'
import { fetchPills, writeCycle, writeRecord } from './supabase'
import Calendar from './Calendar'

export default function CloudCalendar({ user, onSignOut }) {
  const [pills, setPills] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [reload, setReload] = useState(0)
  const revision = useRef(0)
  const busy = useRef(false)

  useEffect(() => {
    let active = true
    async function refresh() {
      if (busy.current) return
      const request = ++revision.current
      try {
        const data = await fetchPills(user.id)
        if (active && request === revision.current) {
          setPills(data)
          setError('')
        }
      } catch {
        if (active && request === revision.current) setError('No se ha podido cargar el calendario. Inténtalo de nuevo.')
      }
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => {
      active = false
      window.removeEventListener('focus', refresh)
    }
  }, [user.id, reload])

  async function persist(operation, update) {
    if (busy.current) return false
    busy.current = true
    revision.current++
    setSaving(true)
    setError('')
    try {
      await operation()
      setPills(update)
      return true
    } catch {
      setError('No se han podido guardar los cambios. Inténtalo de nuevo.')
      return false
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  async function saveRecord(date, status) {
    return persist(() => writeRecord(user.id, date, status), (current) => {
      const records = { ...current.records }
      if (status) records[date] = status
      else delete records[date]
      return { ...current, records }
    })
  }

  async function saveStart(start) {
    return persist(() => writeCycle(user.id, start), (current) => ({ ...current, start }))
  }

  if (!pills) return <main className="auth-page"><section className="auth-card"><p role="status">{error || 'Cargando tu calendario…'}</p>{error && <button className="primary-button" onClick={() => setReload((value) => value + 1)}>Reintentar</button>}<button className="text-button" onClick={onSignOut}>Cerrar sesión</button></section></main>

  return <Calendar userId={user.id} pills={pills} saveRecord={saveRecord} saveStart={saveStart} saving={saving} storageError={error} onSignOut={onSignOut} />
}
