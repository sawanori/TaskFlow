'use client';

import { useState } from 'react';
import { SpreadsheetSettings } from '@/components/settings/SpreadsheetSettings';
import { NotificationSettings } from '@/components/settings/NotificationSettings';
import { AccountSettings } from '@/components/settings/AccountSettings';
import { useSettings } from '@/hooks/useSettings';
import { Loading } from '@/components/ui/loading';

export default function SettingsPage() {
  const { settings, saveSettings, isLoading } = useSettings();
  const [activeTab, setActiveTab] = useState<
    'spreadsheet' | 'notification' | 'account'
  >('spreadsheet');

  if (isLoading) {
    return <Loading />;
  }

  const handleSaveSpreadsheet = async (spreadsheetId: string) => {
    await saveSettings({ spreadsheetId });
  };

  const handleSaveNotification = async (notificationSettings: {
    notificationService: 'slack' | 'discord' | 'none';
    webhookUrl: string;
    reminderTime: string;
  }) => {
    await saveSettings(notificationSettings);
  };

  const tabs = [
    { id: 'spreadsheet' as const, label: 'スプレッドシート' },
    { id: 'notification' as const, label: '通知' },
    { id: 'account' as const, label: 'アカウント' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-3xl p-6 border-2 border-primary/20">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            設定
          </h1>
          <p className="text-gray-600 mt-3 font-medium">
            アプリケーションの各種設定を管理します。
          </p>
        </div>

        {/* タブナビゲーション */}
        <div className="bg-white/70 backdrop-blur-sm rounded-3xl shadow-xl mb-6 border-2 border-primary/10">
          <div className="border-b-2 border-primary/10">
            <nav className="flex -mb-px p-2 gap-2">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex-1 px-6 py-4 text-sm font-bold rounded-2xl transition-all duration-300
                    ${
                      activeTab === tab.id
                        ? 'bg-gradient-to-r from-primary to-secondary text-white shadow-lg scale-105'
                        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                    }
                  `}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* タブコンテンツ */}
        <div className="space-y-6">
          {activeTab === 'spreadsheet' && (
            <SpreadsheetSettings
              spreadsheetId={settings.spreadsheetId}
              onSave={handleSaveSpreadsheet}
            />
          )}

          {activeTab === 'notification' && (
            <NotificationSettings
              notificationService={settings.notificationService}
              webhookUrl={settings.webhookUrl}
              reminderTime={settings.reminderTime}
              onSave={handleSaveNotification}
            />
          )}

          {activeTab === 'account' && <AccountSettings />}
        </div>
      </div>
    </div>
  );
}
