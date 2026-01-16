import { signIn } from "@/lib/auth";
import { Sparkles, Star, Heart } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-pink-100 via-purple-100 to-cyan-100 relative overflow-hidden">
      {/* Decorative floating elements */}
      <div className="absolute top-20 left-20 w-24 h-24 bg-pink-400 rounded-full opacity-20 animate-float" />
      <div className="absolute top-40 right-40 w-32 h-32 bg-purple-400 rounded-full opacity-20 animate-float" style={{ animationDelay: '1s' }} />
      <div className="absolute bottom-20 left-1/3 w-20 h-20 bg-cyan-400 rounded-full opacity-20 animate-float" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-40 right-1/4 w-28 h-28 bg-yellow-400 rounded-full opacity-20 animate-float" style={{ animationDelay: '0.5s' }} />

      <div className="w-full max-w-md space-y-8 relative z-10">
        <div className="rounded-3xl bg-white p-10 shadow-pop-lg border-4 border-pink-200 animate-bounce-in">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Sparkles className="h-10 w-10 text-yellow-500 animate-pulse-scale" fill="currentColor" />
              <h1 className="text-5xl font-bold text-gradient-pop">TaskFlow</h1>
              <Star className="h-10 w-10 text-pink-500 animate-wiggle" fill="currentColor" />
            </div>
            <p className="text-xl font-semibold text-gray-600 mt-4">
              おかえりなさい！
            </p>
            <p className="text-sm text-gray-500 mt-2 flex items-center justify-center gap-1">
              サインインして続けましょう
              <Heart className="h-4 w-4 text-pink-500" fill="currentColor" />
            </p>
          </div>

          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/dashboard" });
            }}
            className="mt-8"
          >
            <button
              type="submit"
              className="w-full rounded-2xl bg-gradient-pop px-6 py-4 text-white font-bold text-lg hover:shadow-pop-lg focus:outline-none focus:ring-4 focus:ring-pink-300 transition-all transform hover:scale-105 active:scale-95 shadow-pop flex items-center justify-center gap-3"
            >
              <svg className="h-6 w-6" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Googleでサインイン
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-gray-500">
              サインインすることで利用規約に同意したものとみなされます
            </p>
          </div>
        </div>

        <div className="text-center">
          <p className="text-sm font-semibold text-gray-600 bg-white/50 backdrop-blur-sm px-4 py-2 rounded-full inline-block">
            心を込めて作りました
          </p>
        </div>
      </div>
    </div>
  );
}
