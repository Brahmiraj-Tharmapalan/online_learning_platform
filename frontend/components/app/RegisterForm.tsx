"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi } from '@/lib/auth'

export default function RegisterForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await authApi.register({ name, email, password })
      router.push('/dashboard')
    } catch (err: any) {
      setError(err?.message || 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-50 dark:bg-black">
      <form onSubmit={onSubmit} className="w-full max-w-sm bg-white dark:bg-zinc-900 p-6 rounded-xl shadow">
        <h1 className="text-2xl font-semibold mb-6 text-zinc-900 dark:text-zinc-100">Register</h1>
        {error && (
          <div className="mb-4 text-sm text-red-600 dark:text-red-400">{error}</div>
        )}
        <div className="mb-4">
          <label className="block text-sm mb-1 text-zinc-700 dark:text-zinc-300">Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400"
            required
            minLength={2}
          />
        </div>
        <div className="mb-4">
          <label className="block text-sm mb-1 text-zinc-700 dark:text-zinc-300">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400"
            required
          />
        </div>
        <div className="mb-6">
          <label className="block text-sm mb-1 text-zinc-700 dark:text-zinc-300">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-2 outline-none focus:ring-2 focus:ring-zinc-400"
            required
            minLength={6}
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-zinc-900 text-white py-2 hover:bg-zinc-800 disabled:opacity-60"
        >
          {loading ? 'Creating account…' : 'Create account'}
        </button>
        <p className="text-sm mt-4 text-zinc-600 dark:text-zinc-400">
          Already have an account? <a href="/login" className="underline">Login</a>
        </p>
      </form>
    </div>
  )
}
