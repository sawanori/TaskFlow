"use client"

import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import dynamic from "next/dynamic"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckSquare, TrendingUp, Users, Zap, Sparkles, Rocket, Star } from "lucide-react"
import { Loading } from "@/components/ui/loading"

const PigMascot = dynamic(
  () => import('@/components/mascot/PigMascot').then((mod) => mod.PigMascot),
  { ssr: false }
)

export default function Home() {
  const { data: session, status } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (status === "authenticated") {
      router.push("/dashboard")
    }
  }, [status, router])

  if (status === "loading") {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-pink-100 via-purple-100 to-cyan-100">
        <Loading size="lg" />
      </div>
    )
  }

  if (status === "authenticated") {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-pink-100 via-purple-100 to-cyan-100">
        <Loading size="lg" />
      </div>
    )
  }

  const features = [
    {
      icon: CheckSquare,
      title: "タスク管理",
      description: "タスクを効率的に整理・管理",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: TrendingUp,
      title: "プロジェクト管理",
      description: "ガントチャートでプロジェクトの進捗を可視化",
      color: "from-cyan-500 to-blue-500",
    },
    {
      icon: Users,
      title: "コラボレーション",
      description: "チームとシームレスに協力",
      color: "from-purple-500 to-indigo-500",
    },
    {
      icon: Zap,
      title: "高速＆信頼性",
      description: "最新技術で最適なパフォーマンスを実現",
      color: "from-yellow-500 to-orange-500",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-100 to-cyan-100 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-pink-400 rounded-full opacity-20 animate-float" />
      <div className="absolute top-40 right-20 w-32 h-32 bg-purple-400 rounded-full opacity-20 animate-float" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-20 left-1/4 w-24 h-24 bg-cyan-400 rounded-full opacity-20 animate-float" style={{ animationDelay: '2s' }} />

      <div className="container mx-auto px-4 py-16 relative z-10">
        <div className="mb-16 animate-bounce-in">
          <div className="flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12">
            {/* Left side: Text content */}
            <div className="text-center md:text-left flex-1">
              <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
                <Sparkles className="h-12 w-12 text-yellow-500 animate-pulse-scale" fill="currentColor" />
                <h1 className="text-7xl font-bold text-gradient-pop">
                  TaskFlow
                </h1>
                <Star className="h-12 w-12 text-pink-500 animate-wiggle" fill="currentColor" />
              </div>
              <p className="text-2xl font-semibold text-gray-700 mb-8 max-w-3xl">
                ワークフローを効率化し、生産性を向上させましょう
              </p>
              <div className="flex gap-4 justify-center md:justify-start">
                <Link href="/login">
                  <Button size="lg" className="gap-2 text-lg h-14 px-8">
                    <Rocket className="h-5 w-5" />
                    始める
                  </Button>
                </Link>
                <Link href="/login">
                  <Button size="lg" variant="outline" className="text-lg h-14 px-8">
                    サインイン
                  </Button>
                </Link>
              </div>
            </div>

            {/* Right side: Pig Mascot */}
            <div className="hidden md:block">
              <div style={{ width: '250px', height: '250px' }}>
                <PigMascot />
              </div>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Card
                key={feature.title}
                className="border-3 hover:scale-105 transition-all duration-300"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader>
                  <div className={`mb-3 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${feature.color} shadow-pop`}>
                    <Icon className="h-8 w-8 text-white" />
                  </div>
                  <CardTitle className="text-xl">{feature.title}</CardTitle>
                  <CardDescription className="text-base">{feature.description}</CardDescription>
                </CardHeader>
              </Card>
            )
          })}
        </div>

        <Card className="max-w-4xl mx-auto border-3 shadow-pop-lg">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Star className="h-6 w-6 text-yellow-500" fill="currentColor" />
              <CardTitle className="text-3xl">TaskFlowが選ばれる理由</CardTitle>
              <Star className="h-6 w-6 text-yellow-500" fill="currentColor" />
            </div>
            <CardDescription className="text-lg">
              Everything you need to manage tasks and projects effectively
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-pink-50 to-purple-50 border-2 border-pink-200">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-pop text-white flex-shrink-0 mt-1 font-bold shadow-pop">
                ✓
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">直感的なインターフェース</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Clean and vibrant design that makes task management a delightful experience
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-cyan-50 to-blue-50 border-2 border-cyan-200">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-ocean text-white flex-shrink-0 mt-1 font-bold shadow-electric">
                ✓
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">リアルタイム更新</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Stay synced with your team with instant updates across all devices
                </p>
              </div>
            </div>
            <div className="flex items-start gap-4 p-4 rounded-2xl bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 text-white flex-shrink-0 mt-1 font-bold shadow-pop">
                ✓
              </div>
              <div>
                <h3 className="font-bold text-lg mb-1">安全＆プライベート</h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  Your data is protected with enterprise-grade security
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <footer className="border-t-4 border-pink-200 py-8 mt-16 bg-white/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 text-center">
          <p className="text-sm font-semibold text-gray-600">
            © 2024 TaskFlow. All rights reserved.
          </p>
          <p className="text-xs text-gray-500 mt-1">Made with love and lots of colors</p>
        </div>
      </footer>
    </div>
  )
}
