import { useState } from 'react'
import { loginEmail, supabase } from './supabase'

export function Auth({ configurationMissing = false }) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email: loginEmail, password })
      if (authError) throw authError
    } catch (failure) {
      setError(failure.code === 'invalid_credentials' ? 'Contraseña incorrecta.' : 'No se ha podido iniciar sesión. Inténtalo de nuevo.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="brand auth-brand"><span className="brand-mark" aria-hidden="true">♡</span><span>virgi<span className="brand-dot">.</span></span></div>
        <h1>Hola, Virgi</h1>
        <p>Tu calendario, siempre contigo.</p>
        {configurationMissing ? <p role="alert" className="storage-error">Falta configurar la conexión con Supabase.</p> : (
          <form onSubmit={submit}>
            <label htmlFor="auth-password">Contraseña</label>
            <input id="auth-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="submit" className="primary-button" disabled={busy}>{busy ? 'Conectando…' : 'Entrar'}</button>
            {error && <p className="storage-error" role="alert">{error}</p>}
          </form>
        )}
      </section>
    </main>
  )
}
