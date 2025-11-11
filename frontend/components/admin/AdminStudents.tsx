"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { studentsApi, type Student } from '@/lib/students'
import { useToast } from '@/components/toast'

export default function AdminStudents() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [students, setStudents] = useState<Student[]>([])
  const [error, setError] = useState<string | null>(null)
  const [removing, setRemoving] = useState<string | null>(null)
  const { show } = useToast()

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user || user.role !== 'ADMIN') return router.replace('/login')
        const list = await studentsApi.list()
        if (!mounted) return
        setStudents(list)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load students')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [router])

  async function onDelete(id: string) {
    if (!confirm('Delete this student?')) return
    setRemoving(id)
    try {
      await studentsApi.remove(id)
      setStudents((prev) => prev.filter((s) => s.id !== id))
      show({ type: 'success', message: 'Student deleted' })
    } catch (e: any) {
      show({ type: 'error', message: e?.message || 'Delete failed' })
    } finally {
      setRemoving(null)
    }
  }

  if (loading) return <div>Loading…</div>

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Students</h2>
        <a href="/admin/students/new" className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800">New Student</a>
      </div>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      {students.length === 0 ? (
        <div className="text-sm text-zinc-600">No students found.</div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Name</th>
              <th>Email</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((s) => (
              <tr key={s.id} className="border-b last:border-0">
                <td className="py-2">{s.name}</td>
                <td>{s.email}</td>
                <td className="text-right space-x-2 py-2">
                  <a href={`/admin/students/${s.id}/edit`} className="underline">Edit</a>
                  <button disabled={removing === s.id} onClick={() => onDelete(s.id)} className="text-red-600 underline disabled:opacity-60">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
