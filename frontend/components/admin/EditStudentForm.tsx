"use client"

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { studentsApi, type Student } from '@/lib/students'
import { authApi } from '@/lib/auth'

export default function EditStudentForm() {
  const router = useRouter()
  const params = useParams<{ id: string }>()
  const id = params?.id

  const [student, setStudent] = useState<Student | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user || user.role !== 'ADMIN') return router.replace('/login')
        if (!id) throw new Error('Missing id')
        const data = await studentsApi.get(id)
        if (!mounted) return
        setStudent(data)
        setName(data.name)
        setEmail(data.email)
      } catch (e: any) {
        if (!mounted) return
        setError(e?.message || 'Failed to load student')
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
    try {
      await studentsApi.update(id, { name, email, password: password || undefined })
      router.replace('/admin/students')
    } catch (e: any) {
      setError(e?.message || 'Update failed')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <div>Loading…</div>
  if (error) return <div className="text-red-600">{error}</div>
  if (!student) return null

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">Edit Student</h2>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="w-full rounded-md border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-md border px-3 py-2" />
        </div>
        <div>
          <label className="block text-sm mb-1">Password (leave blank to keep)</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} className="w-full rounded-md border px-3 py-2" />
        </div>
        <div className="flex items-center gap-3">
          <button disabled={saving} className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-60">{saving ? 'Saving…' : 'Save'}</button>
          <a href="/admin/students" className="text-sm underline">Cancel</a>
        </div>
      </form>
    </div>
  )
}
