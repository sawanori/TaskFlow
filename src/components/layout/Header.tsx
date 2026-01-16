"use client"

import { useSession } from "next-auth/react"
import { User, Star } from "lucide-react"

interface HeaderProps {
  title: string
}

export function Header({ title }: HeaderProps) {
  const { data: session } = useSession()

  return (
    <header className="border-b-4 border-pink-200 bg-white shadow-sm">
      <div className="flex h-20 items-center justify-between px-6">
        <div className="flex items-center gap-3">
          <div className="h-1 w-1 rounded-full bg-pink-500 animate-pulse-scale" />
          <h1 className="text-3xl font-bold text-gradient-pop">{title}</h1>
          <Star className="h-5 w-5 text-yellow-400 animate-wiggle" fill="currentColor" />
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-3 rounded-2xl bg-gradient-to-r from-pink-50 to-purple-50 px-4 py-2 shadow-pop">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-pop shadow-pop">
              <User className="h-5 w-5 text-white" />
            </div>
            <div className="text-sm">
              <p className="font-bold text-gray-800">{session?.user?.name || "ユーザー"}</p>
              <p className="text-xs text-gray-500">
                {session?.user?.email}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
