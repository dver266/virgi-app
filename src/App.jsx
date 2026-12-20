import { useEffect, useState } from 'react'
import { Auth } from './Auth'
import CloudCalendar from './CloudCalendar'
import { loginEmail, supabase } from './supabase'
import './App.css'

function App() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    if (!supabase) return
    let active = true
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) setSession(next?.user.email === loginEmail ? next : null)
    })
    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  if (!supabase) return <Auth configurationMissing />
  if (session === undefined) return <main className="auth-page"><p role="status">Conectando…</p></main>
  if (!session) return <Auth />
  return <CloudCalendar key={session.user.id} user={session.user} onSignOut={() => supabase.auth.signOut({ scope: 'local' })} />
}

export default App
