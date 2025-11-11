"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { coursesApi, type Course } from '@/lib/courses'
import { enrollmentsApi, type Enrollment } from '@/lib/enrollments'

export default function CoursesBrowse() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await authApi.me()
        if (!mounted) return
        const [list, mine] = await Promise.all([coursesApi.list(), enrollmentsApi.my()])
        if (!mounted) return
        setCourses(list)
        setEnrollments(mine)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Please login')
        router.replace('/login')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [router])

  if (loading) return <div className="min-h-screen grid place-items-center">Loading…</div>
  if (error) return null

  const enrolledIds = new Set(enrollments.map((e) => e.course?.id || e.courseId))
  const browse = courses.filter((c) => !enrolledIds.has(c.id))

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between py-4">
          <h1 className="text-xl font-semibold">Courses</h1>
          <a href="/dashboard" className="text-sm text-zinc-700 underline">Back to dashboard</a>
        </header>
        <main className="mt-6">
          {browse.length === 0 ? (
            <div className="text-sm text-zinc-600">No courses available.</div>
          ) : (
            <ul className="space-y-3">
              {browse.map((c) => (
                <li key={c.id} className="rounded-md border border-zinc-200 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium">
                        <a href={`/courses/${c.id}`} className="hover:underline">{c.title}</a>
                      </h3>
                      <p className="mt-1 text-sm text-zinc-600 line-clamp-2">{c.description}</p>
                      <p className="mt-2 text-xs text-zinc-500">Instructor: {c.instructor}</p>
                    </div>
                    <div className="shrink-0 text-xs">
                      <span className={`inline-block rounded-full px-2 py-1 ${c.published ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-700'}`}>
                        {c.published ? 'Published' : 'Draft'}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </main>
      </div>
    </div>
  )
}
