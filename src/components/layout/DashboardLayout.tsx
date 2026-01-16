"use client"

import { Sidebar } from "./Sidebar"
import { Header } from "./Header"

interface DashboardLayoutProps {
  children: React.ReactNode
  title: string
}

export function DashboardLayout({ children, title }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header title={title} />
        <main className="flex-1 overflow-y-auto bg-gradient-to-br from-pink-50/50 via-purple-50/30 to-cyan-50/50 p-6">
          <div className="animate-bounce-in">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}
