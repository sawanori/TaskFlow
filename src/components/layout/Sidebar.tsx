"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  LayoutDashboard,
  CheckSquare,
  FolderKanban,
  GanttChart,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { signOut } from "next-auth/react"

const navigation = [
  { name: "ダッシュボード", href: "/dashboard", icon: LayoutDashboard, color: "text-pink-400" },
  { name: "タスク", href: "/dashboard/tasks", icon: CheckSquare, color: "text-cyan-400" },
  { name: "プロジェクト", href: "/dashboard/projects", icon: FolderKanban, color: "text-yellow-400" },
  { name: "ガントチャート", href: "/dashboard/gantt", icon: GanttChart, color: "text-green-400" },
  { name: "設定", href: "/dashboard/settings", icon: Settings, color: "text-purple-400" },
]

export function Sidebar() {
  const pathname = usePathname()

  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" })
  }

  return (
    <div className="flex h-full w-64 flex-col bg-sidebar border-r-4 border-sidebar-border shadow-pop-lg">
      <div className="flex h-20 items-center justify-center border-b-4 border-sidebar-border px-6 bg-gradient-to-r from-pink-500 to-purple-600">
        <div className="flex items-center gap-2">
          <Sparkles className="h-6 w-6 text-yellow-300 animate-pulse-scale" />
          <h1 className="text-2xl font-bold text-white tracking-tight">TaskFlow</h1>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-all duration-200 transform hover:scale-105",
                isActive
                  ? "bg-white text-sidebar shadow-pop scale-105"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <item.icon className={cn("h-5 w-5 transition-colors", isActive ? item.color : "")} />
              <span className="font-medium">{item.name}</span>
              {isActive && (
                <div className="ml-auto h-2 w-2 rounded-full bg-gradient-pop animate-pulse-scale" />
              )}
            </Link>
          )
        })}
      </nav>

      <div className="border-t-4 border-sidebar-border p-4 bg-sidebar-accent/20">
        <Button
          variant="ghost"
          className="w-full justify-start gap-3 text-sidebar-foreground hover:bg-white/10 hover:text-white rounded-2xl font-semibold transition-all hover:scale-105"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5" />
          ログアウト
        </Button>
      </div>
    </div>
  )
}
