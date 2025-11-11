'use client'

import { authApi } from '@/lib/auth'

export default function AdminHeader({ email }: { email: string }) {
  async function onLogout() {
    try {
      await authApi.logout()
      window.location.href = '/login'
    } catch {}
  }

  return (
    <header className="flex items-center justify-between py-4">
      <div className="flex items-center gap-6">
        <h1 className="text-xl font-semibold">Admin</h1>
        <nav className="flex items-center gap-4 text-sm">
          <a className="underline" href="/admin/overview">Overview</a>
          <a className="underline" href="/admin/courses">Courses</a>
          <a className="underline" href="/admin/students">Students</a>
          <a className="underline" href="/admin/enrollments">Enrollments</a>
          <a className="underline" href="/dashboard">Back to dashboard</a>
        </nav>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm text-zinc-600">{email}</span>
        <button onClick={onLogout} className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800">Logout</button>
      </div>
    </header>
  )
}
