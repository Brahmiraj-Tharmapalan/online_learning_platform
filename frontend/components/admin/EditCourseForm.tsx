"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { coursesApi, type Course } from '@/lib/courses'
import { authApi } from '@/lib/auth'
import { useToast } from '@/components/toast'

export default function EditCourseForm() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [course, setCourse] = useState<Course | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [instructor, setInstructor] = useState('')
  const [startDate, setStartDate] = useState<string>('')
  const [endDate, setEndDate] = useState<string>('')
  const [capacity, setCapacity] = useState<number | ''>('')
  const [published, setPublished] = useState(false)
  const [saving, setSaving] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const { show } = useToast()

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user || user.role !== 'ADMIN') {
          router.replace('/login')
          return
        }
        if (!id) throw new Error('Missing id')
        const data = await coursesApi.get(id)
        if (!mounted) return
        setCourse(data)
        setTitle(data.title)
        setDescription(data.description)
        setInstructor(data.instructor)
        setStartDate(data.startDate ? data.startDate.substring(0, 10) : '')
        setEndDate(data.endDate ? data.endDate.substring(0, 10) : '')
        setCapacity(typeof data.capacity === 'number' ? data.capacity : '')
        setPublished(data.published)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [id, router])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!id) return
    setSaving(true)
    setError(null)
    const errs: Record<string, string> = {}
    if (!title || title.trim().length < 3) errs.title = 'Title must be at least 3 characters'
    if (!description || description.trim().length < 10) errs.description = 'Description must be at least 10 characters'
    if (!instructor || instructor.trim().length < 2) errs.instructor = 'Instructor must be at least 2 characters'
    if (startDate && endDate) {
      const s = new Date(startDate)
      const e = new Date(endDate)
      if (e < s) errs.endDate = 'End date must be on or after start date'
    }
    if (capacity !== '' && (typeof capacity !== 'number' || capacity < 1)) {
      errs.capacity = 'Capacity must be a positive number'
    }
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) { setSaving(false); return }
    try {
      await coursesApi.update(id, {
        title,
        description,
        instructor,
        startDate: startDate ? new Date(startDate).toISOString() : undefined,
        endDate: endDate ? new Date(endDate).toISOString() : undefined,
        capacity: typeof capacity === 'number' ? capacity : null,
        published,
      })
      show({ type: 'success', message: 'Course updated' })
      router.replace('/admin/courses')
    } catch (e: any) {
      const msg = e?.message || 'Update failed'
      setError(msg)
      show({ type: 'error', message: msg })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>Loading…</div>
  if (error) return <div className="text-red-600">{error}</div>
  if (!course) return null

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Edit Course</h2>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-4 max-w-2xl">
        <div>
          <label className="block text-sm mb-1">Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} required minLength={2} className="w-full rounded-md border px-3 py-2" />
          {fieldErrors.title && <div className="text-xs text-red-600 mt-1">{fieldErrors.title}</div>}
        </div>
        <div>
          <label className="block text-sm mb-1">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} required minLength={2} className="w-full rounded-md border px-3 py-2" />
          {fieldErrors.description && <div className="text-xs text-red-600 mt-1">{fieldErrors.description}</div>}
        </div>
        <div>
          <label className="block text-sm mb-1">Instructor</label>
          <input value={instructor} onChange={(e) => setInstructor(e.target.value)} required minLength={2} className="w-full rounded-md border px-3 py-2" />
          {fieldErrors.instructor && <div className="text-xs text-red-600 mt-1">{fieldErrors.instructor}</div>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Start Date</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full rounded-md border px-3 py-2" />
          </div>
          <div>
            <label className="block text-sm mb-1">End Date</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full rounded-md border px-3 py-2" />
            {fieldErrors.endDate && <div className="text-xs text-red-600 mt-1">{fieldErrors.endDate}</div>}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm mb-1">Capacity</label>
            <input type="number" min={1} value={capacity} onChange={(e) => setCapacity(e.target.value === '' ? '' : Number(e.target.value))} className="w-full rounded-md border px-3 py-2" />
            {fieldErrors.capacity && <div className="text-xs text-red-600 mt-1">{fieldErrors.capacity}</div>}
          </div>
          <div className="flex items-end gap-2">
            <input id="published" type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
            <label htmlFor="published">Published</label>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button disabled={saving} className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button>
          <a href="/admin/courses" className="text-sm underline">Cancel</a>
        </div>
      </form>
    </div>
  )
}
