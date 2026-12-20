import { useEffect, useRef, useState } from 'react'
import { dateKey, fromDateKey, monthDays } from './calendar'
import { durationLabel, shiftDuration, workStats } from './pipa'
import { fetchShifts, writeShift } from './pipaRepository'
import './Pipa.css'

const weekdays = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
const monthFormat = new Intl.DateTimeFormat('es-ES', { month: 'long', year: 'numeric' })
const dayFormat = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })

function MonthHeader({ month, moveMonth, goToday }) {
  return <div className="calendar-header">
    <h2>{monthFormat.format(month)}</h2>
    <div className="calendar-controls">
      <button className="today-button" onClick={goToday}>Hoy</button>
      <button className="arrow" onClick={() => moveMonth(-1)} aria-label="Mes anterior">‹</button>
      <button className="arrow" onClick={() => moveMonth(1)} aria-label="Mes siguiente">›</button>
    </div>
  </div>
}

function WorkMenu({ open }) {
  const actions = [
    { view: 'add', icon: '+', title: 'Añadir horas', description: 'Registra las horas de un día de trabajo.' },
    { view: 'calendar', icon: '▦', title: 'Ver calendario', description: 'Consulta cuándo has trabajado.' },
    { view: 'stats', icon: '↗', title: 'Ver estadísticas', description: 'Revisa tus horas y días trabajados.' },
  ]
  return <div className="pipa-menu">
    {actions.map(({ view, icon, title, description }) => (
      <button key={view} className="pipa-action" onClick={() => open(view)}>
        <span className={`pipa-action-icon ${view}`} aria-hidden="true">{icon}</span>
        <span className="pipa-action-copy"><strong>{title}</strong><span>{description}</span></span>
        <span className="pipa-chevron" aria-hidden="true">›</span>
      </button>
    ))}
  </div>
}

function WorkForm({ date, today, records, saving, onDateChange, onSave, onDelete }) {
  const existing = records[date]
  const [start, setStart] = useState(existing?.start || '')
  const [end, setEnd] = useState(existing?.end || '')
  const [message, setMessage] = useState('')
  const [validation, setValidation] = useState('')
  const duration = shiftDuration(start, end)

  async function submit(event) {
    event.preventDefault()
    setMessage('')
    setValidation('')
    if (!date || date > today || duration === null) {
      setValidation('Introduce una fecha y dos horas distintas de entrada y salida.')
      return
    }
    if (await onSave(date, { start, end, minutes: duration })) setMessage('Horas guardadas correctamente.')
  }

  return <section className="detail-card work-form-card">
    <div className="work-form-heading"><h2>{existing ? 'Editar horas' : 'Añadir horas'}</h2><p className="muted">Selecciona el día y las horas de entrada y salida de tu turno.</p></div>
    <form className="work-form" onSubmit={submit}>
      <label htmlFor="work-date">Día trabajado</label>
      <input id="work-date" type="date" required max={today} value={date} disabled={saving} onChange={(event) => onDateChange(event.target.value)} />
      <div className="duration-fields">
        <div><label htmlFor="work-start">Hora de entrada</label><input id="work-start" type="time" step="60" required value={start} disabled={saving} onChange={(event) => { setStart(event.target.value); setMessage(''); setValidation('') }} /></div>
        <div><label htmlFor="work-end">Hora de salida</label><input id="work-end" type="time" step="60" required value={end} disabled={saving} onChange={(event) => { setEnd(event.target.value); setMessage(''); setValidation('') }} /></div>
      </div>
      {duration !== null && <div className="work-duration-preview" aria-live="polite"><span>Duración total</span><strong>{durationLabel(duration)}</strong>{end < start && <small>Salida al día siguiente</small>}</div>}
      {existing && !existing.start && <p className="muted">Duración registrada anteriormente · {durationLabel(existing.minutes)}</p>}
      <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar horas'}</button>
      {validation && <p role="alert" className="storage-error">{validation}</p>}
      {message && <p role="status" className="work-success">✓ {message}</p>}
      {existing && <button className="text-button" type="button" disabled={saving} onClick={async () => { if (window.confirm('¿Borrar las horas registradas de este día?') && await onDelete(date)) { setStart(''); setEnd(''); setMessage('Registro eliminado.') } }}>Borrar registro</button>}
    </form>
  </section>
}

function WorkCalendar({ records, month, today, selected, select, moveMonth, goToday, edit }) {
  const shift = records[selected]
  const worked = shift?.minutes || 0
  return <div className="calendar-layout">
    <section className="calendar-card" aria-label="Calendario de trabajo">
      <MonthHeader month={month} moveMonth={moveMonth} goToday={goToday} />
      <div className="calendar-grid work-calendar-grid">
        {weekdays.map((day) => <div key={day} className="weekday">{day}</div>)}
        {monthDays(month).map((date, index) => {
          if (!date) return <div key={`empty-${index}`} className="empty-day" aria-hidden="true" />
          const key = dateKey(date)
          const minutes = records[key]?.minutes || 0
          return <button key={key} type="button" className={`day ${minutes ? 'taken' : 'future'} ${key === selected ? 'selected' : ''}`} aria-pressed={key === selected} aria-current={key === today ? 'date' : undefined} aria-label={`${dayFormat.format(date)}, ${minutes ? durationLabel(minutes) : 'sin horas registradas'}`} onClick={() => select(key)}>
            <span className="month-day">{date.getDate()}</span>
            <span className="work-day-duration">{minutes ? durationLabel(minutes) : '–'}</span>
            {key === today && <span className="today-dot" aria-hidden="true" />}
          </button>
        })}
      </div>
      <div className="legend"><span><i className="legend-taken" /> Trabajado</span><span><i className="legend-future" /> Sin horas registradas</span></div>
    </section>
    <aside className="side-panel">
      <section className="detail-card work-day-detail">
        <p className="eyebrow">{selected === today ? 'Hoy' : 'Día seleccionado'}</p>
        <h2>{dayFormat.format(fromDateKey(selected))}</h2>
        <strong className="work-detail-duration">{durationLabel(worked)}</strong>
        <p className="muted">{worked ? 'Horas trabajadas' : 'Sin horas registradas'}</p>
        {shift?.start && <p className="work-shift-range">{shift.start} – {shift.end}{shift.end < shift.start ? ' (+1 día)' : ''}</p>}
        {selected <= today && <button className="primary-button" onClick={() => edit(selected)}>{worked ? 'Editar horas' : 'Añadir horas'}</button>}
      </section>
    </aside>
  </div>
}

function WorkStatistics({ records, month, moveMonth, goToday }) {
  const stats = workStats(records, month)
  const maxWeek = Math.max(1, ...stats.weeks.map((week) => week.minutes))
  const cards = [
    ['Horas trabajadas', durationLabel(stats.total)],
    ['Días trabajados', String(stats.days)],
    ['Media por día', durationLabel(stats.average)],
    ['Turno más largo', durationLabel(stats.longest)],
  ]
  return <section className="calendar-card work-statistics">
    <MonthHeader month={month} moveMonth={moveMonth} goToday={goToday} />
    <div className="work-stat-grid">
      {cards.map(([label, value], index) => <div className={`work-stat ${index === 0 ? 'primary-stat' : ''}`} key={label}><span>{label}</span><strong>{value}</strong></div>)}
    </div>
    <div className="work-weekly">
      <h2>Horas por semana</h2>
      {stats.days === 0 && <p className="muted">Todavía no hay horas registradas en este mes.</p>}
      <div className="work-bars">
        {stats.weeks.map(({ label, minutes }) => <div key={label} className="work-bar-row"><span className="work-bar-label">Días {label}</span><div className="work-bar-track" aria-hidden="true"><div className="work-bar-fill" style={{ width: `${minutes / maxWeek * 100}%` }} /></div><strong>{durationLabel(minutes)}</strong></div>)}
      </div>
    </div>
  </section>
}

export default function Pipa({ userId, today }) {
  const [view, setView] = useState('menu')
  const [records, setRecords] = useState(null)
  const [month, setMonth] = useState(() => fromDateKey(today))
  const [selected, setSelected] = useState(today)
  const [date, setDate] = useState(today)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [retry, setRetry] = useState(0)
  const revision = useRef(0)
  const busy = useRef(false)

  useEffect(() => {
    let active = true
    async function refresh() {
      if (busy.current) return
      const request = ++revision.current
      try {
        const data = await fetchShifts(userId)
        if (active && request === revision.current) {
          setRecords(data)
          setError('')
        }
      } catch {
        if (active && request === revision.current) setError('No se han podido cargar las horas de trabajo.')
      }
    }
    refresh()
    window.addEventListener('focus', refresh)
    return () => { active = false; window.removeEventListener('focus', refresh) }
  }, [userId, retry])

  async function save(date, shift) {
    if (busy.current) return false
    busy.current = true
    revision.current++
    setSaving(true)
    setError('')
    try {
      await writeShift(userId, date, shift)
      setMonth(fromDateKey(date))
      setSelected(date)
      setRecords((current) => {
        const next = { ...current }
        if (shift === null) delete next[date]
        else next[date] = shift
        return next
      })
      return true
    } catch {
      setError('No se han podido guardar las horas. Inténtalo de nuevo.')
      return false
    } finally {
      busy.current = false
      setSaving(false)
    }
  }

  function open(next) {
    if (next === 'add') setDate(today)
    setView(next)
  }

  function edit(day) {
    setDate(day)
    setView('add')
  }

  function moveMonth(direction) {
    const next = new Date(month.getFullYear(), month.getMonth() + direction, 1)
    setMonth(next)
    setSelected(dateKey(next))
  }

  function goToday() {
    setMonth(fromDateKey(today))
    setSelected(today)
  }

  return <div className="pipa-content">
    {view !== 'menu' && <button className="pipa-back text-button" disabled={saving} onClick={() => setView('menu')}>‹ Volver a Pipa</button>}
    {error && <div className="pipa-error" role="alert"><span>{error}</span><button className="text-button" disabled={saving} onClick={() => setRetry((value) => value + 1)}>Reintentar</button></div>}
    {view === 'menu' ? <WorkMenu open={open} /> : !records ? <section className="detail-card"><p role="status">{error ? 'No hay datos disponibles.' : 'Cargando horas…'}</p></section> : (
      view === 'add' ? <WorkForm key={date} date={date} today={today} records={records} saving={saving} onDateChange={setDate} onSave={save} onDelete={(day) => save(day, null)} /> :
      view === 'calendar' ? <WorkCalendar records={records} month={month} today={today} selected={selected} select={setSelected} moveMonth={moveMonth} goToday={goToday} edit={edit} /> :
      <WorkStatistics records={records} month={month} moveMonth={moveMonth} goToday={goToday} />
    )}
  </div>
}
