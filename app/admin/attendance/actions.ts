'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { parseAttendance, toCount } from '@/lib/attendance'

/** Admin: record how many registered for, and came to, one event. */
export async function saveAttendance(input: {
  eventId: string
  registered: number | null
  attended: number | null
}): Promise<{ error?: string }> {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }
  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (!isAdmin) return { error: 'Not authorized' }

  const registered = toCount(input.registered)
  const attended = toCount(input.attended)
  if (input.registered !== null && registered === null) return { error: 'Registered must be a whole number.' }
  if (input.attended !== null && attended === null) return { error: 'Attended must be a whole number.' }

  const admin = createAdminClient()
  const { data: event } = await admin.from('events').select('id').eq('id', input.eventId).maybeSingle()
  if (!event) return { error: 'That event no longer exists.' }

  // Read, change one entry, write back. Each save touches only its own event.
  const { data: row } = await admin.from('site_settings').select('value').eq('key', 'attendance').maybeSingle()
  const map = parseAttendance(row?.value)
  if (registered === null && attended === null) delete map[input.eventId]
  else map[input.eventId] = { registered, attended }

  const { error } = await admin
    .from('site_settings')
    .upsert({ key: 'attendance', value: JSON.stringify(map) }, { onConflict: 'key' })
  if (error) return { error: error.message }

  revalidatePath('/admin/attendance')
  return {}
}
