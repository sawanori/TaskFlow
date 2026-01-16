import { useState, useEffect } from 'react';

export interface Settings {
  spreadsheetId: string;
  notificationService: 'slack' | 'discord' | 'none';
  webhookUrl: string;
  reminderTime: string; // HH:MM format
}

const DEFAULT_SETTINGS: Settings = {
  spreadsheetId: '',
  notificationService: 'none',
  webhookUrl: '',
  reminderTime: '09:00',
};

const STORAGE_KEY = 'taskmanager_settings';

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState(true);

  // ローカルストレージから設定を読み込む
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 設定を保存する
  const saveSettings = (newSettings: Partial<Settings>): Promise<void> => {
    return new Promise((resolve, reject) => {
      try {
        const updated = { ...settings, ...newSettings };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        setSettings(updated);
        resolve();
      } catch (error) {
        console.error('Failed to save settings:', error);
        reject(error);
      }
    });
  };

  // 設定をリセットする
  const resetSettings = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSettings(DEFAULT_SETTINGS);
  };

  return {
    settings,
    saveSettings,
    resetSettings,
    isLoading,
  };
}
