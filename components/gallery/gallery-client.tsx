'use client'

import { useRef, useState, useTransition } from 'react'
import type { ReactNode } from 'react'
import Image from 'next/image'
import { isStorageUrl } from '@/lib/images'
import { ImagePlus, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Turnstile, captchaEnabled, type TurnstileHandle } from '@/components/turnstile'
import { uploadGalleryImage, deleteGalleryImage, submitVisitorPhotos, type GalleryImage } from '@/app/gallery/actions'

export function GalleryClient({
  images: initial,
  isAdmin,
  head,
}: {
  images: GalleryImage[]
  isAdmin: boolean
  /** The page's title block, set beside the actions. */
  head?: ReactNode
}) {
  const [images, setImages] = useState(initial)
  const [uploadOpen, setUploadOpen] = useState(false)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [deleting, setDeleting] = useState<GalleryImage | null>(null)
  const [lightbox, setLightbox] = useState<GalleryImage | null>(null)
  const [isPending, startTransition] = useTransition()
  const [progress, setProgress] = useState<string | null>(null)
  const [fileCount, setFileCount] = useState(0)
  const [subCaptcha, setSubCaptcha] = useState('')
  const subTurnstileRef = useRef<TurnstileHandle>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  function handleUpload(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const rawFiles = fileInputRef.current?.files
    if (!rawFiles || rawFiles.length === 0) return
    const caption = (new FormData(e.currentTarget).get('caption') as string ?? '').trim() || null
    // Read all files into memory immediately so FileList references can't go stale
    const fileSnapshots = Array.from(rawFiles).map((f) => ({ file: f, name: f.name, type: f.type }))

    startTransition(async () => {
      let failed = 0
      for (let i = 0; i < fileSnapshots.length; i++) {
        setProgress(`Uploading ${i + 1} of ${fileSnapshots.length}…`)
        const { file, name, type } = fileSnapshots[i]
        const buffer = await file.arrayBuffer()
        const blob = new Blob([buffer], { type })
        const fd = new FormData()
        fd.append('image', blob, name)
        if (caption && fileSnapshots.length === 1) fd.append('caption', caption)
        const result = await uploadGalleryImage(fd)
        if (result?.error) failed++
      }
      setProgress(null)
      if (failed > 0) {
        toast.error(`${failed} photo${failed > 1 ? 's' : ''} failed to upload`)
      } else {
        toast.success(`${fileSnapshots.length} photo${fileSnapshots.length > 1 ? 's' : ''} uploaded`)
      }
      setUploadOpen(false)
      setFileCount(0)
      formRef.current?.reset()
      window.location.reload()
    })
  }

  function confirmDelete() {
    if (!deleting) return
    startTransition(async () => {
      const result = await deleteGalleryImage(deleting.id)
      if (result?.error) {
        toast.error(result.error)
        return
      }
      toast.success('Photo deleted')
      setImages((prev) => prev.filter((img) => img.id !== deleting.id))
      setDeleting(null)
    })
  }

  function handleSubmitOwn(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const raw = new FormData(e.currentTarget)
    const files = raw.getAll('photos').filter((f): f is File => f instanceof File && f.size > 0)
    const name = (raw.get('name') as string) ?? ''
    const email = (raw.get('email') as string) ?? ''
    const note = (raw.get('note') as string) ?? ''

    startTransition(async () => {
      // Read files into memory first so File references can't go stale mid-request
      const fd = new FormData()
      fd.append('name', name)
      fd.append('email', email)
      fd.append('note', note)
      fd.append('captchaToken', subCaptcha)
      for (const f of files) {
        const buffer = await f.arrayBuffer()
        fd.append('photos', new Blob([buffer], { type: f.type }), f.name)
      }
      const result = await submitVisitorPhotos(fd)
      if (result?.error) {
        toast.error(result.error)
        setSubCaptcha('')
        subTurnstileRef.current?.reset()
        return
      }
      toast.success('Thanks! Your photos were sent to the SuiHub team.')
      setSubCaptcha('')
      setSubmitOpen(false)
    })
  }

  return (
    <div className="flex flex-col gap-10">
      {/* Title and actions */}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">{head}</div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSubmitOpen(true)}
            className="inline-flex min-h-12 items-center gap-2 rounded-full bg-primary px-6 text-[0.9375rem] font-semibold text-primary-foreground transition-colors hover:bg-(--color-signal-hi)"
          >
            <ImagePlus className="size-4" />
            Submit your own
          </button>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              className="inline-flex min-h-12 items-center gap-2 rounded-full bg-foreground/[0.06] px-6 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-foreground/10"
            >
              <ImagePlus className="size-4" />
              Upload photos
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {images.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-[var(--radius-card)] border border-dashed border-border py-20 text-center">
          <ImagePlus className="size-8 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No photos yet.</p>
          {isAdmin && (
            <Button variant="outline" onClick={() => setUploadOpen(true)}>
              <ImagePlus className="size-4" />
              Upload the first photo
            </Button>
          )}
        </div>
      )}

      {/* Grid */}
      {images.length > 0 && (
        <div className="grid grid-flow-dense grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 md:gap-3">
          {images.map((img, i) => (
            <div
              key={img.id}
              className={`group relative aspect-square overflow-hidden rounded-[var(--radius-inner)] bg-(--color-paper-2) outline-2 -outline-offset-2 outline-transparent transition-[outline-color] hover:outline-primary ${
                i % 9 === 0 ? 'col-span-2 row-span-2' : ''
              }`}
            >
              {/* Resized to the tile (the uploads are multi-megabyte originals);
                  the first screenful loads at once, the rest as you scroll */}
              <Image
                src={img.url}
                alt={img.caption ?? 'Gallery photo'}
                fill
                sizes={i % 9 === 0 ? '(min-width: 1152px) 576px, (min-width: 768px) 50vw, 100vw' : '(min-width: 1152px) 288px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw'}
                priority={i < 4}
                unoptimized={!isStorageUrl(img.url)}
                className="cursor-pointer object-cover"
                onClick={() => setLightbox(img)}
              />
              {img.caption && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-(--color-shade)/85 to-transparent px-3 pb-3 pt-8 opacity-0 transition-opacity group-hover:opacity-100">
                  <p className="line-clamp-2 text-sm text-foreground">{img.caption}</p>
                </div>
              )}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setDeleting(img)}
                  className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full bg-(--color-shade)/70 text-foreground opacity-0 transition-opacity hover:bg-destructive focus-visible:opacity-100 group-hover:opacity-100"
                  aria-label="Delete photo"
                >
                  <Trash2 className="size-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-(--color-shade)/95"
          onClick={() => setLightbox(null)}
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            {/* A screen-sized version, not the original upload */}
            <Image
              src={lightbox.url}
              alt={lightbox.caption ?? 'Gallery photo'}
              width={2048}
              height={2048}
              sizes="95vw"
              unoptimized={!isStorageUrl(lightbox.url)}
              className="block h-auto max-h-[90vh] w-auto max-w-[95vw]"
            />
            {lightbox.caption && (
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-(--color-shade)/85 to-transparent px-6 pb-4 pt-10">
                <p className="text-sm text-foreground">{lightbox.caption}</p>
              </div>
            )}
            <button
              type="button"
              aria-label="Close photo"
              onClick={() => setLightbox(null)}
              className="absolute right-3 top-3 flex size-10 items-center justify-center rounded-full bg-(--color-shade)/70 text-foreground transition-colors hover:bg-(--color-shade)"
            >
              <X className="size-5" />
            </button>
          </div>
        </div>
      )}

      {/* Upload dialog */}
      <Dialog open={uploadOpen} onOpenChange={(open) => { if (!isPending) { setUploadOpen(open); if (!open) setFileCount(0) } }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Upload photos</DialogTitle>
            <DialogDescription>Select one or more photos to add to the gallery.</DialogDescription>
          </DialogHeader>
          <form ref={formRef} onSubmit={handleUpload} className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="gal-image">Photos</Label>
              <Input
                ref={fileInputRef}
                id="gal-image"
                name="image"
                type="file"
                accept="image/*"
                multiple
                required
                onChange={(e) => setFileCount(e.target.files?.length ?? 0)}
              />
              {fileCount > 1 && (
                <p className="text-xs text-muted-foreground">{fileCount} photos selected</p>
              )}
            </div>
            {fileCount <= 1 && (
              <div className="grid gap-2">
                <Label htmlFor="gal-caption">Caption (optional)</Label>
                <Input id="gal-caption" name="caption" placeholder="e.g. Web3 Workshop, June 2025" />
              </div>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => { setUploadOpen(false); setFileCount(0) }} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending}>
                {progress ?? (fileCount > 1 ? `Upload ${fileCount} photos` : 'Upload')}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Visitor photo submission */}
      <Dialog open={submitOpen} onOpenChange={(open) => !isPending && setSubmitOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Submit your photos</DialogTitle>
            <DialogDescription>
              Share your photos from SuiHub Athens events. They will be sent to the team for review before appearing in the gallery.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitOwn} className="flex flex-col gap-4">
            <div className="grid gap-2">
              <Label htmlFor="sub-name">Your name</Label>
              <Input id="sub-name" name="name" required placeholder="Jane Doe" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sub-email">Email</Label>
              <Input id="sub-email" name="email" type="email" required placeholder="jane@example.com" />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sub-photos">Photos (up to 5, max 20MB total)</Label>
              <Input id="sub-photos" name="photos" type="file" accept="image/*" multiple required />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="sub-note">Note (optional)</Label>
              <Input id="sub-note" name="note" placeholder="e.g. From the AI workshop last week" />
            </div>
            <Turnstile
              ref={subTurnstileRef}
              onVerify={setSubCaptcha}
              onExpire={() => setSubCaptcha('')}
              onError={() => setSubCaptcha('')}
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setSubmitOpen(false)} disabled={isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={isPending || (captchaEnabled && !subCaptcha)}>
                {isPending ? 'Sending…' : 'Send photos'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Delete photo</DialogTitle>
            <DialogDescription>This cannot be undone.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete} disabled={isPending}>
              {isPending ? 'Deleting…' : 'Delete'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
