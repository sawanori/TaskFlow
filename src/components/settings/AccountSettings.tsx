'use client';

import { useSession } from 'next-auth/react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { signOut } from 'next-auth/react';
import { User } from 'lucide-react';

export function AccountSettings() {
  const { data: session } = useSession();

  const handleLogout = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  return (
    <Card className="p-8 bg-gradient-to-br from-success/10 to-primary/10 rounded-3xl border-2 border-success/20 shadow-xl">
      <div className="space-y-6">
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4">
          <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-success to-primary bg-clip-text text-transparent">
            アカウント
          </h3>
          <p className="text-sm text-gray-600 font-medium">
            ログイン中のアカウント情報です。
          </p>
        </div>

        {session?.user && (
          <div className="flex items-start gap-6 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-6">
            {session.user.image ? (
              <img
                src={session.user.image}
                alt={session.user.name || 'ユーザー'}
                className="w-20 h-20 rounded-full border-4 border-primary shadow-xl"
                style={{
                  boxShadow: '0 0 30px rgba(255, 107, 157, 0.5)'
                }}
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center border-4 border-white shadow-xl">
                <User className="w-10 h-10 text-white" />
              </div>
            )}

            <div className="flex-1">
              <div className="space-y-3">
                <div className="bg-white/70 rounded-xl p-3">
                  <p className="text-sm font-semibold text-purple-600">名前</p>
                  <p className="font-bold text-lg">{session.user.name || '未設定'}</p>
                </div>
                <div className="bg-white/70 rounded-xl p-3">
                  <p className="text-sm font-semibold text-secondary">メールアドレス</p>
                  <p className="font-bold text-lg">
                    {session.user.email || '未設定'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-6 border-t-2 border-gray-200">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="rounded-2xl px-6 hover:scale-105 transition-transform border-2 border-red-400 text-red-600 hover:bg-red-50"
          >
            ログアウト
          </Button>
        </div>
      </div>
    </Card>
  );
}
