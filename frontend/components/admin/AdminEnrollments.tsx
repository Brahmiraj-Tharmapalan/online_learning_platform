"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { enrollmentsApi, type Enrollment } from '@/lib/enrollments'
import { useToast } from '@/components/toast'

const STATUS: Array<Enrollment['status']> = ['ENROLLED', 'COMPLETED', 'CANCELLED']

export default function AdminEnrollments() {
  const router = useRouter()
  const { show } = useToast()
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState<Enrollment[]>([])
  const [error, setError] = useState<string | null>(null)
  const [savingId, setSavingId] = useState<string | null>(null)
  const [removingId, setRemovingId] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user || user.role !== 'ADMIN') return router.replace('/login')
        const list = await enrollmentsApi.list()
        if (!mounted) return
        setItems(list)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load enrollments')
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => { mounted = false }
  }, [router])

  async function onChangeStatus(id: string, status: Enrollment['status']) {
    setSavingId(id)
    try {
      const updated = await enrollmentsApi.update(id, { status })
      setItems((prev) => prev.map((e) => (e.id === id ? { ...e, status: updated.status } : e)))
      show({ type: 'success', message: 'Enrollment updated' })
    } catch (e: any) {
      show({ type: 'error', message: e?.message || 'Update failed' })
    } finally {
      setSavingId(null)
    }
  }

  async function onDelete(id: string) {
    if (!confirm('Delete this enrollment?')) return
    setRemovingId(id)
    try {
      await enrollmentsApi.remove(id)
      setItems((prev) => prev.filter((e) => e.id !== id))
      show({ type: 'success', message: 'Enrollment deleted' })
    } catch (e: any) {
      show({ type: 'error', message: e?.message || 'Delete failed' })
    } finally {
      setRemovingId(null)
    }
  }

  if (loading) return <div>Loading…</div>

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Enrollments</h2>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      {items.length === 0 ? (
        <div className="text-sm text-zinc-600">No enrollments found.</div>
      ) : (
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="py-2">Student</th>
              <th>Course</th>
              <th>Status</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((e) => (
              <tr key={e.id} className="border-b last:border-0">
                <td className="py-2">{e.user?.name} <span className="text-zinc-500">({e.user?.email})</span></td>
                <td>{e.course?.title}</td>
                <td>
                  <select
                    className="rounded-md border px-2 py-1"
                    value={e.status}
                    onChange={(ev) => onChangeStatus(e.id, ev.target.value as Enrollment['status'])}
                    disabled={savingId === e.id}
                  >
                    {STATUS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="text-right py-2">
                  <button
                    className="text-red-600 underline disabled:opacity-60"
                    disabled={removingId === e.id}
                    onClick={() => onDelete(e.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}
