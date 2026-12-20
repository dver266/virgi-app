import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const loginEmail = import.meta.env.VITE_SUPABASE_LOGIN_EMAIL || 'virgi@example.com'

export const supabase = url && key ? createClient(url, key) : null

async function fetchRecords(userId) {
  const records = []
  const pageSize = 1000
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('pill_records')
      .select('pill_date, status')
      .eq('user_id', userId)
      .order('pill_date')
      .range(offset, offset + pageSize - 1)
    if (error) throw error
    records.push(...data)
    if (data.length < pageSize) return records
  }
}

export async function fetchPills(userId) {
  const [cycle, records] = await Promise.all([
    supabase.from('pill_cycles').select('start_date').eq('user_id', userId).maybeSingle(),
    fetchRecords(userId),
  ])
  if (cycle.error) throw cycle.error
  return {
    start: cycle.data?.start_date || '',
    records: Object.fromEntries(records.map(({ pill_date, status }) => [pill_date, status])),
  }
}

export async function writeRecord(userId, date, status) {
  const result = status
    ? await supabase.from('pill_records').upsert({ user_id: userId, pill_date: date, status }, { onConflict: 'user_id,pill_date' })
    : await supabase.from('pill_records').delete().eq('user_id', userId).eq('pill_date', date)
  if (result.error) throw result.error
}

export async function writeCycle(userId, start) {
  const { error } = await supabase.from('pill_cycles').upsert({ user_id: userId, start_date: start }, { onConflict: 'user_id' })
  if (error) throw error
}
