export function dateKey(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function fromDateKey(key) {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function cycleDay(key, start) {
  if (!start) return null
  const utcDay = (value) => Date.parse(`${value}T00:00:00Z`) / 86400000
  const elapsed = utcDay(key) - utcDay(start)
  return ((elapsed % 28) + 28) % 28 + 1
}

export function monthDays(month) {
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const offset = (new Date(year, monthIndex, 1).getDay() + 6) % 7
  const count = new Date(year, monthIndex + 1, 0).getDate()
  const length = Math.ceil((offset + count) / 7) * 7
  return Array.from({ length }, (_, index) => {
    const day = index - offset + 1
    return day > 0 && day <= count ? new Date(year, monthIndex, day) : null
  })
}

export function dayStatus(key, today, records) {
  if (key > today) return 'future'
  if (records[key] === 'taken') return 'taken'
  if (records[key] === 'missed' || key === today) return 'missed'
  return 'unrecorded'
}
