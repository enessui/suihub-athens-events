/**
 * Photos in Supabase storage can be resized by next/image (allowed in
 * next.config). Anything else is shown as it is, with `unoptimized`.
 */
export function isStorageUrl(url: string): boolean {
  return /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/object\/public\//.test(url)
}
