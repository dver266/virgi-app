import { dateKey, monthDays } from './calendar.js'

export function shiftDuration(start, end) {
  const validTime = /^(?:[01]\d|2[0-3]):[0-5]\d$/
  if (!validTime.test(start) || !validTime.test(end) || start === end) return null
  const toMinutes = (time) => {
    const [hours, minutes] = time.split(':').map(Number)
    return hours * 60 + minutes
  }
  return (toMinutes(end) - toMinutes(start) + 1440) % 1440
}

export function durationLabel(minutes) {
  const hours = Math.floor(minutes / 60)
  const remaining = minutes % 60
  if (!remaining) return `${hours} h`
  if (!hours) return `${remaining} min`
  return `${hours} h ${remaining} min`
}

export function workStats(records, month) {
  const dates = monthDays(month)
  const weeks = []
  let total = 0
  let days = 0
  let longest = 0

  for (let index = 0; index < dates.length; index += 7) {
    const weekDates = dates.slice(index, index + 7).filter(Boolean)
    let minutes = 0
    for (const date of weekDates) {
      const worked = records[dateKey(date)]?.minutes || 0
      if (worked > 0) {
        minutes += worked
        days++
        longest = Math.max(longest, worked)
      }
    }
    total += minutes
    weeks.push({
      label: `${weekDates[0].getDate()}–${weekDates.at(-1).getDate()}`,
      minutes,
    })
  }

  return { total, days, average: days ? Math.round(total / days) : 0, longest, weeks }
}
