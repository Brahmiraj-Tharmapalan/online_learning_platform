"use client"

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { enrollmentsApi } from '@/lib/enrollments'
import { studentsApi, type Student } from '@/lib/students'
import { coursesApi, type Course } from '@/lib/courses'
import { useToast } from '@/components/toast'

export default function NewEnrollmentForm() {
  const router = useRouter()
  const { show } = useToast()
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [error, setError] = useState<string | null>(null)

  const [studentId, setStudentId] = useState('')
  const [courseId, setCourseId] = useState('')
  const [status, setStatus] = useState<'ENROLLED' | 'COMPLETED' | 'CANCELLED'>('ENROLLED')
  const [saving, setSaving] = useState(false)

  const canSubmit = useMemo(() => studentId && courseId, [studentId, courseId])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user || user.role !== 'ADMIN') return router.replace('/login')
        const [s, c] = await Promise.all([studentsApi.list(), coursesApi.list()])
        if (!mounted) return
        setStudents(s)
        setCourses(c)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load form data')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [router])

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!canSubmit) return
    setSaving(true)
    setError(null)
    try {
      await enrollmentsApi.create({ userId: studentId, courseId, status })
      show({ type: 'success', message: 'Enrollment created' })
      router.replace('/admin/enrollments')
    } catch (e: any) {
      const msg = e?.message || 'Create failed'
      setError(msg)
      show({ type: 'error', message: msg })
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div className="min-h-screen grid place-items-center">Loading…</div>

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-lg font-semibold mb-4">New Enrollment</h2>
        {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
        <form onSubmit={onSubmit} className="space-y-4 max-w-xl">
          <div>
            <label className="block text-sm mb-1">Student</label>
            <select value={studentId} onChange={(e) => setStudentId(e.target.value)} className="w-full rounded-md border px-3 py-2" required>
              <option value="">Select a student</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
              ))}
            </select>
            {!studentId && <div className="text-xs text-red-600 mt-1">Student is required</div>}
          </div>
          <div>
            <label className="block text-sm mb-1">Course</label>
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="w-full rounded-md border px-3 py-2" required>
              <option value="">Select a course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.title}</option>
              ))}
            </select>
            {!courseId && <div className="text-xs text-red-600 mt-1">Course is required</div>}
          </div>
          <div>
            <label className="block text-sm mb-1">Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value as any)} className="w-full rounded-md border px-3 py-2">
              <option value="ENROLLED">ENROLLED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div className="flex items-center gap-3">
            <button disabled={saving || !canSubmit} className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-60">{saving ? 'Saving…' : 'Create'}</button>
            <a href="/admin/enrollments" className="text-sm underline">Cancel</a>
          </div>
        </form>
      </div>
    </div>
  )
}
