import { supabase } from './supabase'

export async function fetchShifts(userId) {
  const records = {}
  const pageSize = 1000
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('pipa_shifts')
      .select('work_date, minutes_worked, start_time, end_time')
      .eq('user_id', userId)
      .order('work_date')
      .range(offset, offset + pageSize - 1)
    if (error) throw error
    for (const { work_date, minutes_worked, start_time, end_time } of data) {
      records[work_date] = {
        minutes: minutes_worked,
        start: start_time?.slice(0, 5) || '',
        end: end_time?.slice(0, 5) || '',
      }
    }
    if (data.length < pageSize) return records
  }
}

export async function writeShift(userId, date, shift) {
  const result = shift === null
    ? await supabase.from('pipa_shifts').delete().eq('user_id', userId).eq('work_date', date)
    : await supabase.from('pipa_shifts').upsert({ user_id: userId, work_date: date, minutes_worked: shift.minutes, start_time: shift.start, end_time: shift.end }, { onConflict: 'user_id,work_date' })
  if (result.error) throw result.error
}
