'use client'

import * as React from 'react'

type TabsContextType = { value: string; setValue: (v: string) => void }
const TabsContext = React.createContext<TabsContextType | null>(null)

export function Tabs({ defaultValue, children }: { defaultValue: string; children: React.ReactNode }) {
  const [value, setValue] = React.useState(defaultValue)
  return <TabsContext.Provider value={{ value, setValue }}>{children}</TabsContext.Provider>
}

export function TabsList({ children }: { children: React.ReactNode }) {
  return (
    <div role="tablist" className="inline-flex rounded-md border bg-white dark:bg-zinc-900 dark:border-zinc-800">
      {children}
    </div>
  )
}

export function TabsTrigger({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error('TabsTrigger must be used within Tabs')
  const selected = ctx.value === value
  return (
    <button
      role="tab"
      aria-selected={selected}
      onClick={() => ctx.setValue(value)}
      className={`px-3 py-1.5 text-sm ${selected ? 'bg-zinc-900 text-white' : 'text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800'} rounded-md m-1`}
    >
      {children}
    </button>
  )
}

export function TabsContent({ value, children }: { value: string; children: React.ReactNode }) {
  const ctx = React.useContext(TabsContext)
  if (!ctx) throw new Error('TabsContent must be used within Tabs')
  if (ctx.value !== value) return null
  return <div className="mt-4">{children}</div>
}
