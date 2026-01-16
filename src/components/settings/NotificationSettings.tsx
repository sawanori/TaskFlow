'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select } from '@/components/ui/select';

interface NotificationSettingsProps {
  notificationService: 'slack' | 'discord' | 'none';
  webhookUrl: string;
  reminderTime: string;
  onSave: (settings: {
    notificationService: 'slack' | 'discord' | 'none';
    webhookUrl: string;
    reminderTime: string;
  }) => Promise<void>;
}

export function NotificationSettings({
  notificationService: initialService,
  webhookUrl: initialWebhookUrl,
  reminderTime: initialReminderTime,
  onSave,
}: NotificationSettingsProps) {
  const [notificationService, setNotificationService] =
    useState(initialService);
  const [webhookUrl, setWebhookUrl] = useState(initialWebhookUrl);
  const [reminderTime, setReminderTime] = useState(initialReminderTime);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleTest = async () => {
    if (notificationService === 'none') {
      setTestResult({
        success: false,
        message: '通知サービスを選択してください',
      });
      return;
    }

    if (!webhookUrl.trim()) {
      setTestResult({
        success: false,
        message: 'Webhook URLを入力してください',
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/notifications/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          service: notificationService,
          webhookUrl,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setTestResult({
          success: true,
          message: 'テスト通知を送信しました',
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || '通知の送信に失敗しました',
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'テスト通知の送信に失敗しました',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave({
        notificationService,
        webhookUrl,
        reminderTime,
      });
      setTestResult({
        success: true,
        message: '設定を保存しました',
      });
    } catch (error) {
      setTestResult({
        success: false,
        message:
          error instanceof Error ? error.message : '保存に失敗しました',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const isWebhookRequired = notificationService !== 'none';

  return (
    <Card className="p-8 bg-gradient-to-br from-secondary/10 to-accent/10 rounded-3xl border-2 border-secondary/20 shadow-xl">
      <div className="space-y-6">
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4">
          <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-secondary to-accent bg-clip-text text-transparent">
            通知設定
          </h3>
          <p className="text-sm text-gray-600 font-medium">
            タスクのリマインダー通知を設定します。
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="notificationService">通知サービス</Label>
          <Select
            id="notificationService"
            value={notificationService}
            onChange={(e) =>
              setNotificationService(
                e.target.value as 'slack' | 'discord' | 'none'
              )
            }
          >
            <option value="none">通知しない</option>
            <option value="slack">Slack</option>
            <option value="discord">Discord</option>
          </Select>
        </div>

        {isWebhookRequired && (
          <div className="space-y-2">
            <Label htmlFor="webhookUrl">Webhook URL</Label>
            <Input
              id="webhookUrl"
              type="url"
              placeholder={`https://${notificationService === 'slack' ? 'hooks.slack.com' : 'discord.com'}/...`}
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
            />
            <p className="text-xs text-gray-500">
              {notificationService === 'slack'
                ? 'SlackのIncoming Webhookを設定してください'
                : 'DiscordのWebhook URLを設定してください'}
            </p>
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="reminderTime">リマインダー時刻</Label>
          <Input
            id="reminderTime"
            type="time"
            value={reminderTime}
            onChange={(e) => setReminderTime(e.target.value)}
          />
          <p className="text-xs text-gray-500">
            毎日この時刻に期限が近いタスクの通知を送信します
          </p>
        </div>

        {testResult && (
          <div
            className={`p-5 rounded-2xl shadow-lg ${
              testResult.success
                ? 'bg-gradient-to-r from-success/20 to-success/10 text-success border-2 border-success'
                : 'bg-gradient-to-r from-red-100 to-red-50 text-red-800 border-2 border-red-400'
            }`}
          >
            <p className="text-sm font-semibold">{testResult.message}</p>
          </div>
        )}

        <div className="flex gap-4">
          {isWebhookRequired && (
            <Button
              onClick={handleTest}
              disabled={isTesting || !webhookUrl.trim()}
              variant="outline"
              className="rounded-2xl px-6 hover:scale-105 transition-transform border-2 border-accent hover:bg-accent/10"
            >
              {isTesting ? '送信中...' : 'テスト通知'}
            </Button>
          )}
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-2xl px-6 bg-gradient-to-r from-secondary to-accent hover:scale-105 transition-transform shadow-lg"
          >
            {isSaving ? '保存中...' : '保存'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
