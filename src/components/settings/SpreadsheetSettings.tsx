'use client';

import { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

interface SpreadsheetSettingsProps {
  spreadsheetId: string;
  onSave: (spreadsheetId: string) => Promise<void>;
}

export function SpreadsheetSettings({
  spreadsheetId: initialSpreadsheetId,
  onSave,
}: SpreadsheetSettingsProps) {
  const [spreadsheetId, setSpreadsheetId] = useState(initialSpreadsheetId);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [testResult, setTestResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  const handleTest = async () => {
    if (!spreadsheetId.trim()) {
      setTestResult({
        success: false,
        message: 'スプレッドシートIDを入力してください',
      });
      return;
    }

    setIsTesting(true);
    setTestResult(null);

    try {
      const response = await fetch('/api/spreadsheet/test', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ spreadsheetId }),
      });

      const data = await response.json();

      if (response.ok) {
        setTestResult({
          success: true,
          message: `接続成功: ${data.title || 'スプレッドシート'}`,
        });
      } else {
        setTestResult({
          success: false,
          message: data.error || '接続に失敗しました',
        });
      }
    } catch (error) {
      setTestResult({
        success: false,
        message:
          error instanceof Error ? error.message : '接続テストに失敗しました',
      });
    } finally {
      setIsTesting(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await onSave(spreadsheetId);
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

  return (
    <Card className="p-8 bg-gradient-to-br from-purple-50 to-pink-50 rounded-3xl border-2 border-primary/20 shadow-xl">
      <div className="space-y-6">
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-4">
          <h3 className="text-xl font-bold mb-3 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            スプレッドシート設定
          </h3>
          <p className="text-sm text-gray-600 font-medium">
            Google
            スプレッドシートのIDを設定してください。スプレッドシートのURLから取得できます。
          </p>
        </div>

        <div className="space-y-3 bg-gradient-to-br from-secondary/10 to-accent/10 rounded-2xl p-4">
          <Label htmlFor="spreadsheetId" className="text-secondary font-bold">スプレッドシートID</Label>
          <Input
            id="spreadsheetId"
            type="text"
            placeholder="例: 1ABC-defGHI..."
            value={spreadsheetId}
            onChange={(e) => setSpreadsheetId(e.target.value)}
            className="rounded-xl border-2 border-secondary/30 focus:border-secondary transition-colors"
          />
          <p className="text-xs text-gray-500 bg-white/50 rounded-lg p-2">
            URLの形式:
            https://docs.google.com/spreadsheets/d/<strong className="text-secondary">SPREADSHEET_ID</strong>/edit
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
          <Button
            onClick={handleTest}
            disabled={isTesting || !spreadsheetId.trim()}
            variant="outline"
            className="rounded-2xl px-6 hover:scale-105 transition-transform border-2 border-secondary hover:bg-secondary/10"
          >
            {isTesting ? '接続中...' : '接続テスト'}
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving || !spreadsheetId.trim()}
            className="rounded-2xl px-6 bg-gradient-to-r from-primary to-secondary hover:scale-105 transition-transform shadow-lg"
          >
            {isSaving ? '保存中...' : '保存'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
