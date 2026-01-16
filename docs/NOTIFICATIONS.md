# Slack/Discord Webhook 通知機能

## 概要

タスクの期限が近づいた際に、SlackまたはDiscordに自動的に通知を送信する機能です。

## 実装ファイル

### 1. 通知サービス

#### `/src/lib/notifications/slack.ts`
- Slack Webhookへのメッセージ送信機能
- リッチフォーマット（Blocks形式）対応
- タスクリマインダー用メッセージ生成
- テストメッセージ生成

**主な機能:**
- `sendSlackMessage()` - Slackにメッセージを送信
- `createTaskReminderMessage()` - タスクリマインダー用のメッセージを生成
- `createTestMessage()` - テスト用メッセージを生成

#### `/src/lib/notifications/discord.ts`
- Discord Webhookへのメッセージ送信機能
- Embed形式のメッセージ対応
- タスクリマインダー用メッセージ生成
- テストメッセージ生成

**主な機能:**
- `sendDiscordMessage()` - Discordにメッセージを送信
- `createTaskReminderMessage()` - タスクリマインダー用のメッセージを生成
- `createTestMessage()` - テスト用メッセージを生成

#### `/src/lib/notifications/index.ts`
- 通知サービスの統合インターフェース
- 環境変数から設定を読み込み
- SlackまたはDiscordに自動で振り分け

**主な機能:**
- `sendNotification()` - 設定に応じて通知を送信
- `sendTestNotification()` - テスト通知を送信
- `getNotificationConfig()` - 環境変数から通知設定を取得

### 2. API エンドポイント

#### `/src/app/api/reminders/check/route.ts`
**GET** `/api/reminders/check`

期限が近いタスクをチェックして通知を送信します。Vercel Cron Jobsから自動的に呼び出されます。

**認証:**
- Cron Secret認証（本番環境）
- `Authorization: Bearer ${CRON_SECRET}`

**処理フロー:**
1. 全タスクを取得
2. 期限が近い・期限切れのタスクをフィルタリング
3. 完了済みタスクを除外
4. 通知を送信

**レスポンス例:**
```json
{
  "message": "Reminder check completed successfully",
  "tasksChecked": 50,
  "upcomingTasks": 3,
  "notificationSent": true
}
```

#### `/src/app/api/notifications/test/route.ts`
**POST** `/api/notifications/test`

通知サービスのテスト送信を行います。

**認証:**
- NextAuth認証が必要

**レスポンス例:**
```json
{
  "message": "Test notification sent successfully",
  "service": "slack"
}
```

**GET** `/api/notifications/test`

現在の通知設定を確認します。

**レスポンス例:**
```json
{
  "configured": true,
  "service": "slack",
  "webhookConfigured": true,
  "reminderHoursBefore": 24
}
```

### 3. Vercel Cron設定

#### `/vercel.json`
```json
{
  "crons": [
    {
      "path": "/api/reminders/check",
      "schedule": "0 9 * * *"
    }
  ]
}
```

毎日午前9時（UTC）にリマインダーチェックを実行します。

## 環境変数

### 必須設定

```bash
# 通知サービスの選択 (slack または discord)
NOTIFICATION_SERVICE=slack

# Slack Webhook URL (SLACKを使用する場合)
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL

# Discord Webhook URL (Discordを使用する場合)
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR/WEBHOOK/URL

# リマインダーの時間設定（デフォルト: 24時間前）
REMINDER_HOURS_BEFORE=24
```

### オプション設定

```bash
# Cron Job認証トークン（本番環境推奨）
CRON_SECRET=your-cron-secret-token

# サービスアカウントトークン（Cron Job用）
SERVICE_ACCOUNT_TOKEN=your-service-account-token
```

## セットアップ手順

### 1. Slack Webhookの設定

1. Slackワークスペースで [Incoming Webhooks](https://api.slack.com/messaging/webhooks) を作成
2. 通知を送信したいチャンネルを選択
3. Webhook URLをコピー
4. `.env` ファイルに以下を追加:
   ```bash
   NOTIFICATION_SERVICE=slack
   SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
   ```

### 2. Discord Webhookの設定

1. Discordサーバー設定 → 連携サービス → Webhookを作成
2. 通知を送信したいチャンネルを選択
3. Webhook URLをコピー
4. `.env` ファイルに以下を追加:
   ```bash
   NOTIFICATION_SERVICE=discord
   DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR/WEBHOOK/URL
   ```

### 3. テスト実行

通知設定が正しく動作するかテストします：

```bash
# 開発サーバーを起動
npm run dev

# 別のターミナルでテストAPIを実行
curl -X POST http://localhost:3000/api/notifications/test \
  -H "Cookie: YOUR_SESSION_COOKIE"
```

または、ブラウザでログイン後、以下のURLにPOSTリクエストを送信:
```
POST http://localhost:3000/api/notifications/test
```

### 4. Vercelデプロイ

1. Vercelにプロジェクトをデプロイ
2. 環境変数を設定:
   - `NOTIFICATION_SERVICE`
   - `SLACK_WEBHOOK_URL` または `DISCORD_WEBHOOK_URL`
   - `REMINDER_HOURS_BEFORE`
   - `CRON_SECRET`（推奨）

3. Cron Jobが自動的に設定されます

## 使用例

### 手動でリマインダーをチェック

```bash
curl -X GET https://your-app.vercel.app/api/reminders/check \
  -H "Authorization: Bearer ${CRON_SECRET}"
```

### 通知設定を確認

```bash
curl -X GET https://your-app.vercel.app/api/notifications/test \
  -H "Cookie: YOUR_SESSION_COOKIE"
```

### テスト通知を送信

```bash
curl -X POST https://your-app.vercel.app/api/notifications/test \
  -H "Cookie: YOUR_SESSION_COOKIE"
```

## エラーハンドリング

すべてのAPIエンドポイントは以下のエラーハンドリングを実装しています：

- **認証エラー**: 401 Unauthorized
- **設定エラー**: 400 Bad Request または 500 Internal Server Error
- **通知送信エラー**: 500 Internal Server Error（詳細なエラーメッセージを含む）

エラーログは以下の形式で出力されます：
```
[Slack] Failed to send message: HTTP 400: invalid_payload
[Discord] Error sending message: Network error
[Notification] Error: Unknown notification service: telegram
```

## トラブルシューティング

### 通知が送信されない

1. 環境変数が正しく設定されているか確認
2. Webhook URLが有効か確認
3. `/api/notifications/test` で設定を確認
4. サーバーログでエラーメッセージを確認

### Cron Jobが動作しない

1. Vercelにデプロイされているか確認
2. `vercel.json` が正しく設定されているか確認
3. Vercelダッシュボードでログを確認
4. `CRON_SECRET` が設定されている場合、正しく設定されているか確認

### タスクが検出されない

1. タスクに期限が設定されているか確認
2. `REMINDER_HOURS_BEFORE` の設定値を確認
3. タスクのステータスが `done` になっていないか確認

## カスタマイズ

### 通知メッセージのカスタマイズ

`/src/lib/notifications/slack.ts` または `/src/lib/notifications/discord.ts` の `createTaskReminderMessage()` 関数を編集してください。

### Cron スケジュールの変更

`/vercel.json` の `schedule` を編集してください。

例:
- 毎時: `"0 * * * *"`
- 毎日正午: `"0 12 * * *"`
- 毎週月曜9時: `"0 9 * * 1"`

詳細は [Cron式のドキュメント](https://vercel.com/docs/cron-jobs) を参照してください。
