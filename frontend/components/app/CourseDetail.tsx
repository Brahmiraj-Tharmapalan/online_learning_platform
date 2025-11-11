"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { coursesApi, type Course } from '@/lib/courses'
import { enrollmentsApi } from '@/lib/enrollments'

export default function CourseDetail() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [course, setCourse] = useState<Course | null>(null)
  const [enrolling, setEnrolling] = useState(false)
  const [enrollError, setEnrollError] = useState<string | null>(null)
  const [enrollSuccess, setEnrollSuccess] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await authApi.me()
        if (!mounted) return
        if (!id) throw new Error('Missing course id')
        const data = await coursesApi.get(id)
        if (!mounted) return
        setCourse(data)
      } catch (e: any) {
        if (!mounted) return
        const msg = e?.message || 'Failed to load course'
        setError(msg)
        if (msg.includes('login')) router.replace('/login')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [id, router])

  async function onEnroll() {
    if (!course) return
    setEnrollError(null)
    setEnrollSuccess(null)
    setEnrolling(true)
    try {
      await enrollmentsApi.create({ courseId: course.id })
      setEnrollSuccess('Enrolled! Redirecting…')
      setTimeout(() => router.replace('/enrollments'), 600)
    } catch (e: any) {
      setEnrollError(e?.message || 'Enrollment failed')
    } finally {
      setEnrolling(false)
    }
  }

  if (loading) return <div className="min-h-screen grid place-items-center">Loading…</div>
  if (error) return <div className="min-h-screen p-6">{error}</div>
  if (!course) return null

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between py-4">
          <h1 className="text-xl font-semibold">{course.title}</h1>
          <a href="/courses" className="text-sm text-zinc-700 underline">Back to courses</a>
        </header>
        <main className="mt-6 space-y-4">
          <p className="text-zinc-700">{course.description}</p>
          <p className="text-sm text-zinc-500">Instructor: {course.instructor}</p>
          <p className="text-sm text-zinc-500">
            {course.startDate ? new Date(course.startDate).toLocaleDateString() : 'Start: TBD'}
            {course.endDate ? ` → ${new Date(course.endDate).toLocaleDateString()}` : ''}
          </p>
          <div className="flex items-center gap-3">
            <button
              onClick={onEnroll}
              disabled={enrolling || !course.published}
              className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-60"
            >
              {course.published ? (enrolling ? 'Enrolling…' : 'Enroll') : 'Not open for enrollment'}
            </button>
            {enrollError && <span className="text-sm text-red-600">{enrollError}</span>}
            {enrollSuccess && <span className="text-sm text-green-700">{enrollSuccess}</span>}
          </div>
        </main>
      </div>
    </div>
  )
}
