import { useEffect, useState } from 'react'
import { cycleDay, dateKey, dayStatus, fromDateKey, monthDays } from './calendar'
import './App.css'

const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const monthFormat = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' })
const dayFormat = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })

function Calendar({ pills, saveRecord, saveStart, saving, storageError, onSignOut }) {
  const [tab, setTab] = useState('Pastillas')
  const [today, setToday] = useState(() => dateKey(new Date()))
  const [month, setMonth] = useState(() => fromDateKey(today))
  const [selected, setSelected] = useState(today)
  const [startDraft, setStartDraft] = useState(() => pills.start || today)
  const [editingStart, setEditingStart] = useState(false)

  useEffect(() => {
    const updateToday = () => setToday(dateKey(new Date()))
    const timer = window.setInterval(updateToday, 15000)
    window.addEventListener('focus', updateToday)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('focus', updateToday)
    }
  }, [])

  function moveMonth(direction) {
    const next = new Date(month.getFullYear(), month.getMonth() + direction, 1)
    setMonth(next)
    setSelected(dateKey(next))
  }

  function goToday() {
    setMonth(fromDateKey(today))
    setSelected(today)
  }

  function setRecord(status) {
    if (selected <= today && !saving) saveRecord(selected, status)
  }

  const currentCycleDay = cycleDay(today, pills.start)
  const selectedCycleDay = cycleDay(selected, pills.start)
  const selectedRecord = pills.records[selected]

  return (
    <div className="app-shell">
      <header className="app-header">
        <a className="brand" href="/" aria-label="Virgi, inicio">
          <span className="brand-mark" aria-hidden="true">♡</span>
          <span>virgi<span className="brand-dot">.</span></span>
        </a>
        <nav className="tabs" aria-label="Calendarios">
          {['Pipa', 'Pastillas'].map((name) => (
            <button key={name} type="button" className={tab === name ? 'active' : ''} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>
          ))}
        </nav>
        <button className="text-button logout-button" disabled={saving} onClick={onSignOut}>Salir</button>
      </header>

      <main>
        <div className="page-heading">
          <div>
            <h1>{tab === 'Pastillas' ? 'Mis pastillas' : 'Pipa'}</h1>
            <p>{tab === 'Pastillas' ? 'Tu calendario de cada día.' : 'Tu calendario de trabajo.'}</p>
          </div>
          {tab === 'Pastillas' && currentCycleDay && <div className="cycle-badge"><span>Hoy · día </span><strong>{currentCycleDay}</strong><span> / 28</span></div>}
        </div>

        {tab === 'Pastillas' ? (
          <div className="calendar-layout">
            <section className="calendar-card" aria-label="Calendario de pastillas">
              <div className="calendar-header">
                <h2>{monthFormat.format(month)}</h2>
                <div className="calendar-controls">
                  <button className="today-button" onClick={goToday}>Hoy</button>
                  <button className="arrow" onClick={() => moveMonth(-1)} aria-label="Mes anterior">‹</button>
                  <button className="arrow" onClick={() => moveMonth(1)} aria-label="Mes siguiente">›</button>
                </div>
              </div>
              {!pills.start && <a className="setup-link" href="#cycle-start">Configura el inicio de tu ciclo para ver los días del 1 al 28.</a>}
              <div className="calendar-grid">
                {weekdays.map((day) => <div key={day} className="weekday">{day}</div>)}
                {monthDays(month).map((date, index) => {
                  if (!date) return <div key={`empty-${index}`} className="empty-day" aria-hidden="true" />
                  const key = dateKey(date)
                  const cycle = cycleDay(key, pills.start)
                  const status = dayStatus(key, today, pills.records)
                  const label = { taken: 'Tomada', missed: pills.records[key] === 'missed' ? 'No tomada' : 'Pendiente', future: 'Futuro', unrecorded: 'Sin registrar' }[status]
                  return (
                    <button key={key} type="button" className={`day ${status} ${key === selected ? 'selected' : ''} ${key === today ? 'is-today' : ''}`} aria-pressed={key === selected} aria-current={key === today ? 'date' : undefined} aria-label={`${dayFormat.format(date)}${cycle ? `, día ${cycle} del ciclo` : ''}, ${label}`} onClick={() => setSelected(key)}>
                      <span className="month-day">{date.getDate()}</span>
                      <span className="cycle-day">{cycle ?? '–'}</span>
                      {key === today && <span className="today-dot" aria-hidden="true" />}
                      {status === 'taken' && <span className="status-icon" aria-hidden="true">✓</span>}
                      {status === 'missed' && <span className="status-icon" aria-hidden="true">{pills.records[key] === 'missed' ? '×' : '!'}</span>}
                    </button>
                  )
                })}
              </div>
              <div className="legend">
                <span><i className="legend-taken" /> Tomada</span>
                <span><i className="legend-missed" /> Pendiente / no tomada</span>
                <span><i className="legend-future" /> Futuro</span>
                <span><i className="legend-unrecorded" /> Sin registrar</span>
              </div>
            </section>

            <aside className="side-panel">
              <section className="detail-card">
                <p className="eyebrow">{selected === today ? 'Hoy' : 'Día seleccionado'}</p>
                <h2>{dayFormat.format(fromDateKey(selected))}</h2>
                <p className="detail-cycle">{selectedCycleDay ? `Día ${selectedCycleDay} de 28` : 'Sin ciclo configurado para este día'}</p>
                {selected > today ? <p className="future-message">Podrás registrar la toma cuando llegue este día.</p> : (
                  <div className="record-actions">
                    <button className={`record-button taken-button ${selectedRecord === 'taken' ? 'chosen' : ''}`} aria-pressed={selectedRecord === 'taken'} disabled={saving} onClick={() => setRecord('taken')}><span aria-hidden="true">✓</span> Me la he tomado</button>
                    <button className={`record-button missed-button ${selectedRecord === 'missed' ? 'chosen' : ''}`} aria-pressed={selectedRecord === 'missed'} disabled={saving} onClick={() => setRecord('missed')}><span aria-hidden="true">×</span> No me la he tomado</button>
                    {selectedRecord && <button className="text-button" disabled={saving} onClick={() => setRecord(null)}>Borrar registro</button>}
                  </div>
                )}
              </section>
              <section className="detail-card setup-card">
                <div className="setup-heading"><h2>Mi ciclo</h2>{pills.start && !editingStart && <button className="text-button" onClick={() => { setStartDraft(pills.start); setEditingStart(true) }}>Editar</button>}</div>
                {(editingStart || !pills.start) ? (
                  <form onSubmit={async (event) => { event.preventDefault(); if (startDraft && !saving && await saveStart(startDraft)) setEditingStart(false) }}>
                    <label htmlFor="cycle-start">Fecha del día 1 del ciclo</label>
                    <input id="cycle-start" type="date" value={startDraft} required onChange={(event) => setStartDraft(event.target.value)} />
                    <button className="primary-button" type="submit" disabled={saving}>Guardar inicio</button>
                    {pills.start && <button className="text-button" type="button" onClick={() => setEditingStart(false)}>Cancelar</button>}
                  </form>
                ) : <><p className="start-date">{dayFormat.format(fromDateKey(pills.start))}</p><p className="muted">El contador se repite cada 28 días.</p></>}
              </section>
              {storageError && <p role="alert" className="storage-error">{storageError}</p>}
            </aside>
          </div>
        ) : <section className="placeholder-card"><h2>Calendario de Pipa</h2><p>Próximamente podrás registrar tus horas de trabajo.</p></section>}
      </main>
    </div>
  )
}

export default Calendar
