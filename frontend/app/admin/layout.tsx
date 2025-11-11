import { redirect } from 'next/navigation'
import AdminHeader from '@/components/admin/AdminHeader'
import { serverGet } from '@/lib/serverApi'

type MeResp = { user: { id: string; email: string; role: 'ADMIN' | 'STUDENT'; name: string } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  let me: MeResp | null = null
  try {
    me = await serverGet<MeResp>('/auth/me')
  } catch {
    redirect('/login')
  }
  if (!me?.user || me.user.role !== 'ADMIN') {
    redirect('/login')
  }

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-5xl">
        <AdminHeader email={me.user.email} />
        <main className="mt-6">{children}</main>
      </div>
    </div>
  )
}

