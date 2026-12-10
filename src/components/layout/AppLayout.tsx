import type { ReactNode } from 'react'
import { MobileNav } from './MobileNav'
import { Sidebar } from './Sidebar'
import { TopBar } from './TopBar'

export function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="desk-surface min-h-screen">
      <Sidebar />
      <div className="lg:pl-[228px]">
        <TopBar />
        <main className="mx-auto max-w-[1440px] px-4 pb-28 pt-6 sm:px-7 sm:pt-8 lg:px-9 lg:pb-12">{children}</main>
      </div>
      <MobileNav />
    </div>
  )
}
