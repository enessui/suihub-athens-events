'use server'

import { revalidatePath, updateTag } from 'next/cache'
import { MEETING_TAG, SITE_CONTENT_TAG } from '@/lib/cache-tags'
import { getMeetingRoomSettingsCached, getPublicMeetingBookingsCached } from '@/lib/site-content'
import { isAdminSafe } from '@/lib/supabase/safe'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { verifyTurnstile } from '@/lib/turnstile'
import { siteUrl } from '@/lib/site-url'
import {
  notifyAdmin,
  sendEmail,
  emailShell,
  emailRow,
  emailLinkRow,
  emailButtonRow,
} from '@/lib/notify'
import {
  ROOM_OPEN,
  ROOM_CLOSE,
  START_STEP,
  DURATIONS,
  earliestStart,
  formatDay,
  formatDuration,
  formatRange,
  isWeekend,
  athensNow,
  BLOCK_EMAIL,
  BLOCK_NAME,
  type MeetingBooking,
} from '@/lib/meeting-room'

const COLUMNS = 'id, date, start_minute, end_minute, status, name, email, topic, created_at'

async function callerIsAdmin(): Promise<boolean> {
  const supabase = await createClient()
  const { data } = await supabase.rpc('is_admin')
  return data === true
}

function revalidateRoom() {
  updateTag(MEETING_TAG)
  revalidatePath('/meeting-room')
  revalidatePath('/reserve')
  revalidatePath('/admin')
}

/** Bookings still holding the room on `date` (pending and approved). */
export async function getMeetingBookings(date: string): Promise<MeetingBooking[]> {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return []

  // Everyone but admins gets the cached times-only view (no name, email or
  // topic). isAdminSafe is false without a session cookie or on any error,
  // so the stripped view is the default.
  if (!(await isAdminSafe())) return getPublicMeetingBookingsCached(date)

  // Read with the service-role client so the table can stay fully locked to the
  // public anon role in RLS: the anon key must not be able to read booker PII.
  const admin = createAdminClient()
  const { data } = await admin
    .from('meeting_room_bookings')
    .select(COLUMNS)
    .eq('date', date)
    .in('status', ['pending', 'approved'])
    .order('start_minute', { ascending: true })
  // Admins see who booked; re-checked against the database before PII is sent
  const rows = ((data ?? []) as MeetingBooking[]).map((b) => ({ ...b, blocked: b.email === BLOCK_EMAIL }))
  if (await callerIsAdmin()) return rows
  return rows.map((b) => ({ ...b, name: '', email: '', topic: null }))
}

/**
 * Admin: make the room unavailable for a time (or a whole day). Stored as an
 * approved booking under BLOCK_EMAIL; removing it frees the time again.
 */
export async function blockMeetingRoom(input: {
  date: string
  start: number
  end: number
}): Promise<{ error?: string }> {
  if (!(await callerIsAdmin())) return { error: 'Not authorized' }
  const { date, start, end } = input
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Invalid date.' }
  if (date < athensNow().date) return { error: 'That date has passed.' }
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < ROOM_OPEN || end > ROOM_CLOSE || end <= start) {
    return { error: 'That time is outside opening hours.' }
  }

  const admin = createAdminClient()
  const { error } = await admin.from('meeting_room_bookings').insert({
    date,
    start_minute: start,
    end_minute: end,
    status: 'approved',
    decided_at: new Date().toISOString(),
    name: BLOCK_NAME,
    email: BLOCK_EMAIL,
    topic: null,
  })
  if (error) {
    if (error.code === '23P01') {
      return { error: 'Part of that time is already booked or requested. Decline or cancel those first.' }
    }
    return { error: error.message }
  }

  revalidateRoom()
  return {}
}

/** Admin: switch Launchpad bookings on or off for everyone. */
export async function setMeetingRoomOpen(open: boolean): Promise<{ error?: string }> {
  if (!(await callerIsAdmin())) return { error: 'Not authorized' }
  const admin = createAdminClient()
  const { error } = await admin
    .from('site_settings')
    .upsert({ key: 'meeting_room', value: JSON.stringify({ open: !!open }) }, { onConflict: 'key' })
  if (error) return { error: error.message }

  updateTag(SITE_CONTENT_TAG)
  revalidateRoom()
  return {}
}

/** Admin: every pending request from today on, soonest first. */
export async function getPendingMeetingRequests(): Promise<MeetingBooking[]> {
  if (!(await callerIsAdmin())) return []
  const admin = createAdminClient()
  const { data } = await admin
    .from('meeting_room_bookings')
    .select(COLUMNS)
    .eq('status', 'pending')
    .gte('date', athensNow().date)
    .order('date', { ascending: true })
    .order('start_minute', { ascending: true })
  return (data ?? []) as MeetingBooking[]
}

export async function requestMeetingRoom(input: {
  date: string
  start: number
  duration: number
  name: string
  email: string
  topic: string
  captchaToken?: string
}): Promise<{ error?: string }> {
  const { date, start, duration } = input
  const name = input.name.trim()
  const email = input.email.trim().toLowerCase()
  const topic = input.topic.trim()
  const end = start + duration

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: 'Invalid date.' }
  if (isWeekend(date)) return { error: 'The space is closed on weekends.' }
  if (date < athensNow().date) return { error: 'That date has passed.' }
  if (!Number.isInteger(start) || start % START_STEP !== 0) return { error: 'Invalid start time.' }
  if (!DURATIONS.includes(duration)) return { error: 'Invalid duration.' }
  if (start < ROOM_OPEN || end > ROOM_CLOSE) return { error: 'That time is outside opening hours.' }
  if (start < earliestStart(date)) return { error: 'That time has already passed.' }
  if (!name) return { error: 'Please enter your name.' }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email.' }
  if (!(await getMeetingRoomSettingsCached()).open) {
    return { error: 'The Launchpad isn’t taking bookings right now.' }
  }
  if (!(await verifyTurnstile(input.captchaToken))) {
    return { error: 'Captcha verification failed. Please try again.' }
  }

  const admin = createAdminClient()
  const { error } = await admin.from('meeting_room_bookings').insert({
    date,
    start_minute: start,
    end_minute: end,
    status: 'pending',
    name,
    email,
    topic: topic || null,
  })

  if (error) {
    // 23P01: the database's no-overlap rule caught a clash (e.g. two people
    // submitting the same slot at once).
    if (error.code === '23P01') return { error: 'Someone just requested an overlapping time. Please pick another.' }
    return { error: error.message }
  }

  await notifyAdmin(
    `Launchpad request: ${name}, ${formatDay(date)} ${formatRange(start, end)}`,
    emailShell(
      'Launchpad request',
      'Someone wants The Launchpad, the meeting room on the 3rd floor. It stays on hold until you approve or decline it.',
      emailRow('When', `${formatDay(date)}, ${formatRange(start, end)} (${formatDuration(duration)})`) +
        emailRow('Name', name) +
        emailLinkRow('Email', `mailto:${email}`, email) +
        emailRow('Topic', topic) +
        emailButtonRow('Review request', `${siteUrl()}/admin#meeting-requests`),
    ),
  )

  revalidateRoom()
  return {}
}

/** Admin: approve or decline a pending request, then let the requester know. */
export async function decideMeetingRequest(
  id: string,
  decision: 'approved' | 'declined',
): Promise<{ error?: string }> {
  if (decision !== 'approved' && decision !== 'declined') return { error: 'Invalid decision.' }
  if (!(await callerIsAdmin())) return { error: 'Not authorized' }

  const admin = createAdminClient()
  // Only move requests that are still pending, so two admins acting at once
  // can't approve something the other just declined.
  const { data, error } = await admin
    .from('meeting_room_bookings')
    .update({ status: decision, decided_at: new Date().toISOString() })
    .eq('id', id)
    .eq('status', 'pending')
    .select(COLUMNS)
    .maybeSingle()

  if (error) return { error: error.message }
  if (!data) return { error: 'That request was already handled.' }

  const b = data as MeetingBooking
  const when = `${formatDay(b.date)}, ${formatRange(b.start_minute, b.end_minute)}`
  await sendEmail(
    b.email,
    decision === 'approved'
      ? `Launchpad booking confirmed: ${when}`
      : `Launchpad request declined: ${when}`,
    emailShell(
      decision === 'approved' ? 'Your Launchpad booking is confirmed' : 'Your Launchpad request was declined',
      decision === 'approved'
        ? 'The Launchpad, our meeting room on the 3rd floor of SuiHub Athens, is yours for this time.'
        : 'Sorry, The Launchpad isn’t available for this request. Feel free to pick another time.',
      emailRow('When', when) + emailRow('Topic', b.topic ?? ''),
    ),
  )

  revalidateRoom()
  return {}
}

/** Admin: remove a booking entirely (frees the time). */
export async function cancelMeetingBooking(id: string): Promise<{ error?: string }> {
  if (!(await callerIsAdmin())) return { error: 'Not authorized' }

  const admin = createAdminClient()
  const { error } = await admin.from('meeting_room_bookings').delete().eq('id', id)
  if (error) return { error: error.message }

  revalidateRoom()
  return {}
}
