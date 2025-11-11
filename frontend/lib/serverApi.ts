import { cookies } from 'next/headers'

const baseURL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'

export async function serverGet<T>(path: string): Promise<T> {
  const cookieStore = await cookies()
  const all = 'getAll' in cookieStore ? (cookieStore as any).getAll() as Array<{ name: string; value: string }> : []
  const cookieHeader = all.map((c: { name: string; value: string }) => `${c.name}=${encodeURIComponent(c.value)}`).join('; ')
  const res = await fetch(`${baseURL}${path}`.replace(/\/$/, ''), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...(cookieHeader ? { Cookie: cookieHeader } : {})
    },
    // no-cache so we always get fresh data for admin
    cache: 'no-store'
  })
  if (!res.ok) {
    const ct = res.headers.get('content-type') || ''
    const data = ct.includes('application/json') ? await res.json() : undefined
    const message = (data as any)?.error || res.statusText
    throw new Error(message || 'Request failed')
  }
  return (await res.json()) as T
}
