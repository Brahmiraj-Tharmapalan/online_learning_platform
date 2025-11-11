"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { studentsApi } from '@/lib/students'
import { authApi } from '@/lib/auth'
import { useToast } from '@/components/toast'

export default function NewStudentForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const { show } = useToast()

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setFieldErrors({})
    const errs: Record<string, string> = {}
    if (!name || name.trim().length < 2) errs.name = 'Name must be at least 2 characters'
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Valid email required'
    if (!password || password.length < 6) errs.password = 'Password must be at least 6 characters'
    setFieldErrors(errs)
    if (Object.keys(errs).length > 0) return
    setLoading(true)
    try {
      const { user } = await authApi.me()
      if (!user || user.role !== 'ADMIN') throw new Error('Unauthorized')
      await studentsApi.create({ name, email, password })
      show({ type: 'success', message: 'Student created' })
      router.replace('/admin/students')
    } catch (e: any) {
      const msg = e?.message || 'Create failed'
      setError(msg)
      show({ type: 'error', message: msg })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <h2 className="text-lg font-semibold mb-4">New Student</h2>
      {error && <div className="mb-3 text-sm text-red-600">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-4 max-w-md">
        <div>
          <label className="block text-sm mb-1">Name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} className="w-full rounded-md border px-3 py-2" />
          {fieldErrors.name && <div className="text-xs text-red-600 mt-1">{fieldErrors.name}</div>}
        </div>
        <div>
          <label className="block text-sm mb-1">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-md border px-3 py-2" />
          {fieldErrors.email && <div className="text-xs text-red-600 mt-1">{fieldErrors.email}</div>}
        </div>
        <div>
          <label className="block text-sm mb-1">Password</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full rounded-md border px-3 py-2" />
          {fieldErrors.password && <div className="text-xs text-red-600 mt-1">{fieldErrors.password}</div>}
        </div>
        <div className="flex items-center gap-3">
          <button disabled={loading} className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800 disabled:opacity-60">{loading ? 'Saving…' : 'Create'}</button>
          <a href="/admin/students" className="text-sm underline">Cancel</a>
        </div>
      </form>
    </div>
  )
}
