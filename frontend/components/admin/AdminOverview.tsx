"use client"

import { useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { studentsApi, type Student } from '@/lib/students'
import { coursesApi, type Course } from '@/lib/courses'
import { enrollmentsApi, type Enrollment } from '@/lib/enrollments'

export default function AdminOverview() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [students, setStudents] = useState<Student[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user || user.role !== 'ADMIN') return router.replace('/login')
        const [s, c, e] = await Promise.all([
          studentsApi.list(),
          coursesApi.list(),
          enrollmentsApi.list(),
        ])
        if (!mounted) return
        setStudents(s)
        setCourses(c)
        setEnrollments(e)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load overview')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [router])

  const publishedCourses = useMemo(() => courses.filter((c) => c.published).length, [courses])
  const byCourse = useMemo(() => {
    const map = new Map<string, number>()
    for (const e of enrollments) {
      map.set(e.courseId, (map.get(e.courseId) || 0) + 1)
    }
    return map
  }, [enrollments])

  if (loading) return <div>Loading…</div>
  if (error) return <div className="text-red-600">{error}</div>

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Students" value={students.length} />
        <StatCard label="Courses" value={courses.length} />
        <StatCard label="Published" value={publishedCourses} />
        <StatCard label="Enrollments" value={enrollments.length} />
      </div>

      <section>
        <h3 className="text-lg font-semibold mb-3">Enrollments by Course</h3>
        {courses.length === 0 ? (
          <div className="text-sm text-zinc-600">No courses.</div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2">Course</th>
                <th>Published</th>
                <th>Capacity</th>
                <th>Enrolled</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c.id} className="border-b last:border-0">
                  <td className="py-2">{c.title}</td>
                  <td>{c.published ? 'Yes' : 'No'}</td>
                  <td>{typeof c.capacity === 'number' ? c.capacity : '-'}</td>
                  <td>{byCourse.get(c.id) || 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}

function StatCard({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl border bg-white dark:bg-zinc-900 dark:border-zinc-800 p-4">
      <div className="text-sm text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  )
}
