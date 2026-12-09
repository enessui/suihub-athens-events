import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { AttendanceClient, type AttendanceEvent } from '@/components/admin/attendance-client'
import { isAdminUnlocked } from '@/lib/admin-pin'
import { parseAttendance } from '@/lib/attendance'

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Attendance · Admin' }

export default async function AttendancePage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/auth/login')

  const { data: isAdmin } = await supabase.rpc('is_admin')
  if (!isAdmin) redirect('/auth/login?error=not_admin')

  if (!(await isAdminUnlocked())) redirect('/admin/unlock')

  const admin = createAdminClient()
  const [{ data: events, error }, { data: setting }] = await Promise.all([
    admin.from('events').select('id, title, start_time, host').order('start_time', { ascending: false }),
    admin.from('site_settings').select('value').eq('key', 'attendance').maybeSingle(),
  ])

  return (
    <AttendanceClient
      events={(events ?? []) as AttendanceEvent[]}
      attendance={parseAttendance(setting?.value)}
      loadError={error?.message ?? null}
      now={new Date().toISOString()}
    />
  )
}
