"use client"

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { authApi, type User } from '@/lib/auth'
import { coursesApi, type Course } from '@/lib/courses'
import { enrollmentsApi, type Enrollment } from '@/lib/enrollments'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/Tabs'

export default function Dashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [courses, setCourses] = useState<Course[]>([])
  const [coursesLoading, setCoursesLoading] = useState(true)
  const [coursesError, setCoursesError] = useState<string | null>(null)
  const [enrollments, setEnrollments] = useState<Enrollment[]>([])
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(true)
  const [enrollmentsError, setEnrollmentsError] = useState<string | null>(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const { user } = await authApi.me()
        if (!mounted) return
        if (!user) {
          setError('Unauthorized')
          router.replace('/login')
          return
        }
        if (user.role === 'ADMIN') {
          router.replace('/admin/overview')
          return
        }
        setUser(user)
        try {
          const list = await coursesApi.list()
          if (!mounted) return
          setCourses(list)
        } catch (e: any) {
          if (!mounted) return
          setCoursesError(e?.message || 'Failed to load courses')
        } finally {
          if (mounted) setCoursesLoading(false)
        }
        try {
          const mine = await enrollmentsApi.my()
          if (!mounted) return
          setEnrollments(mine)
        } catch (e: any) {
          if (!mounted) return
          setEnrollmentsError(e?.message || 'Failed to load enrollments')
        } finally {
          if (mounted) setEnrollmentsLoading(false)
        }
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

  async function onLogout() {
    try {
      await authApi.logout()
      router.replace('/login')
    } catch (e) {
      // ignore
    }
  }

  if (loading) return <div className="min-h-screen grid place-items-center">Loading…</div>
  if (error) return null

  return (
    <div className="min-h-screen p-6">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between py-4">
          <h1 className="text-xl font-semibold">Dashboard</h1>
          <div className="flex items-center gap-3">
            <span className="text-sm text-zinc-600">{user?.email}</span>
            <button onClick={onLogout} className="rounded-md bg-zinc-900 text-white px-3 py-1.5 hover:bg-zinc-800">Logout</button>
          </div>
        </header>
        <main className="mt-6">
          <p className="text-zinc-700">Welcome, {user?.name}!</p>
          <Tabs defaultValue="enrollments">
            <TabsList>
              <TabsTrigger value="enrollments">My Enrollments</TabsTrigger>
              <TabsTrigger value="courses">Browse Courses</TabsTrigger>
            </TabsList>

            <TabsContent value="enrollments">
              {enrollmentsLoading && <div className="text-sm text-zinc-600">Loading enrollments…</div>}
              {enrollmentsError && <div className="text-sm text-red-600">{enrollmentsError}</div>}
              {!enrollmentsLoading && !enrollmentsError && enrollments.length === 0 && (
                <div className="text-sm text-zinc-600">You have no enrollments. Browse courses to enroll.</div>
              )}
              {!enrollmentsLoading && !enrollmentsError && enrollments.length > 0 && (
                <ul className="space-y-3">
                  {enrollments.map((e) => (
                    <li key={e.id} className="rounded-md border border-zinc-200 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-medium">
                            <a href={`/courses/${e.course?.id}`} className="hover:underline">{e.course?.title}</a>
                          </h3>
                          <p className="mt-1 text-sm text-zinc-600">Status: {e.status}</p>
                          <p className="mt-1 text-xs text-zinc-500">Enrolled: {new Date(e.enrolledAt).toLocaleString()}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>

            <TabsContent value="courses">
              {(() => {
                const enrolledIds = new Set(
                  enrollments.map((e) => e.course?.id || e.courseId)
                )
                const browse = courses.filter((c) => !enrolledIds.has(c.id))
                
                return (
                  <>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold">Courses</h2>
                    <div className="flex items-center gap-3">
                  <span className="text-sm text-zinc-500">{browse.length} available</span>
                  <a href="/courses" className="text-sm text-zinc-700 underline">View all</a>
                    </div>
                  </div>
                  {coursesLoading && (
                    <div className="mt-3 text-sm text-zinc-600">Loading courses…</div>
                  )}
                  {coursesError && (
                    <div className="mt-3 text-sm text-red-600">{coursesError}</div>
                  )}
                  {!coursesLoading && !coursesError && browse.length === 0 && (
                    <div className="mt-3 text-sm text-zinc-600">No courses yet.</div>
                  )}
                  {!coursesLoading && !coursesError && browse.length > 0 && (
                    <ul className="mt-4 space-y-3">
                  {browse.map((c) => (
                      <li key={c.id} className="rounded-md border border-zinc-200 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h3 className="font-medium">
                              <a href={`/courses/${c.id}`} className="hover:underline">{c.title}</a>
                            </h3>
                            <p className="mt-1 text-sm text-zinc-600 line-clamp-2">{c.description}</p>
                            <p className="mt-2 text-xs text-zinc-500">Instructor: {c.instructor}</p>
                            <p className="mt-1 text-xs text-zinc-500">
                              {c.startDate ? new Date(c.startDate).toLocaleDateString() : 'TBD'}
                              {c.endDate ? ` → ${new Date(c.endDate).toLocaleDateString()}` : ''}
                            </p>
                          </div>
                          <div className="shrink-0 text-xs">
                            <span className={`inline-block rounded-full px-2 py-1 ${c.published ? 'bg-green-100 text-green-700' : 'bg-zinc-100 text-zinc-700'}`}>
                              {c.published ? 'Published' : 'Draft'}
                            </span>
                            {typeof c.capacity === 'number' && (
                              <div className="mt-2 text-right text-zinc-500">Cap: {c.capacity}</div>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                    </ul>
                  )}
                  </>
                )
              })()}
            </TabsContent>
          </Tabs>
        </main>
      </div>
    </div>
  )
}
