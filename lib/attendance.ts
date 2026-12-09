/**
 * Head counts per event, kept in site_settings under "attendance" as one JSON
 * map (event id → counts), so tracking needs no schema change.
 */
export type AttendanceCounts = { registered: number | null; attended: number | null }
export type AttendanceMap = Record<string, AttendanceCounts>

export function parseAttendance(value: unknown): AttendanceMap {
  if (typeof value !== 'string' || !value) return {}
  try {
    const raw = JSON.parse(value) as Record<string, Partial<AttendanceCounts>>
    const out: AttendanceMap = {}
    for (const [id, c] of Object.entries(raw ?? {})) {
      out[id] = { registered: toCount(c?.registered), attended: toCount(c?.attended) }
    }
    return out
  } catch {
    return {}
  }
}

/** A whole number from 0 to 100,000, or null when empty or invalid. */
export function toCount(v: unknown): number | null {
  if (v === null || v === undefined || v === '') return null
  const n = typeof v === 'number' ? v : Number(v)
  return Number.isInteger(n) && n >= 0 && n <= 100_000 ? n : null
}

/** Share of registrations that came, as a whole percentage, or null. */
export function turnout(c: AttendanceCounts | undefined): number | null {
  if (!c || c.attended === null || !c.registered) return null
  return Math.round((c.attended / c.registered) * 100)
}
