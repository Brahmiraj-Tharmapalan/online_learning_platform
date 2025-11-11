"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi, type User } from '@/lib/auth'
import { coursesApi, type Course } from '@/lib/courses'
import { useToast } from '@/components/toast'

export default function AdminCourses() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [courses, setCourses] = useState<Course[]>([])
  const [error, setError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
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
        setUser(user)
        const list = await coursesApi.list()
        if (!mounted) return
        setCourses(list)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [router])

  async function onDelete(id: string) {
    if (!confirm('Delete this course?')) return
    setRemoving(id)
    try {
      await coursesApi.remove(id)
      setCourses((prev) => prev.filter((c) => c.id !== id))
      show({ type: 'success', message: 'Course deleted' })
    } catch (e: any) {
      show({ type: 'error', message: e?.message || 'Delete failed' })
    } finally {
      setRemoving(null)
    }
  }

  if (loading) return <div>Loading…</div>
  if (!user) return null

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Courses</h2>
        <a href="/admin/courses/new" className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800">New Course</a>
      </div>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      {courses.length === 0 ? (
        <div className="text-sm text-zinc-600">No courses yet.</div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Title</th>
              <th>Instructor</th>
              <th>Published</th>
              <th>Capacity</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="border-b last:border-0">
                <td className="py-2">{c.title}</td>
                <td>{c.instructor}</td>
                <td>{c.published ? 'Yes' : 'No'}</td>
                <td>{typeof c.capacity === 'number' ? c.capacity : '-'}</td>
                <td className="text-right space-x-2 py-2">
                  <a href={`/admin/courses/${c.id}/edit`} className="underline">Edit</a>
                  <button disabled={removing === c.id} onClick={() => onDelete(c.id)} className="text-red-600 underline disabled:opacity-60">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
