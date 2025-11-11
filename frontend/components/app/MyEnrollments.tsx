"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'
import { enrollmentsApi, type Enrollment } from '@/lib/enrollments'

export default function MyEnrollments() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [items, setItems] = useState<Enrollment[]>([])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        await authApi.me()
        if (!mounted) return
        const list = await enrollmentsApi.my()
        if (!mounted) return
        setItems(list)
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

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between py-4">
          <h1 className="text-xl font-semibold">My Enrollments</h1>
          <a href="/dashboard" className="text-sm text-zinc-700 underline">Back to dashboard</a>
        </header>
        <main className="mt-6">
          {items.length === 0 ? (
            <div className="text-sm text-zinc-600">You have no enrollments yet.</div>
          ) : (
            <ul className="space-y-3">
              {items.map((e) => (
                <li key={e.id} className="rounded-md border border-zinc-200 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-medium">
                        <a href={`/courses/${e.course?.id}`} className="hover:underline">{e.course?.title}</a>
                      </h3>
                      <p className="mt-1 text-sm text-zinc-600">Instructor: {e.course?.instructor}</p>
                      <p className="mt-1 text-xs text-zinc-500">Enrolled: {new Date(e.enrolledAt).toLocaleString()}</p>
                    </div>
                    <div className="shrink-0 text-xs">
                      <span className={`inline-block rounded-full px-2 py-1 ${e.status === 'ENROLLED' ? 'bg-green-100 text-green-700' : e.status === 'COMPLETED' ? 'bg-blue-100 text-blue-700' : 'bg-zinc-100 text-zinc-700'}`}>
                        {e.status}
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
