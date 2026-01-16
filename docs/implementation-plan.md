# 個人業務管理ダッシュボード 実装計画書

## 1. プロジェクト概要

### 1.1 目的・背景

個人の業務管理を効率化するためのWebベースのダッシュボードアプリケーションを構築する。タスク管理、プロジェクト進捗の可視化、締め切り管理を統合的に行い、個人の生産性向上を支援する。

**主な課題解決:**
- タスクの可視化と優先順位付けの効率化
- プロジェクトの進捗状況の一元管理
- 締め切り管理と自動リマインダー
- 複数ツールを跨がない統合的な管理環境

### 1.2 スコープ

**含まれるもの:**
- カンバンボードによるタスク管理（ドラッグ&ドロップ対応）
- ガントチャートによるタイムライン表示
- グラフ・チャートによる進捗可視化
- Googleスプレッドシートをデータベースとして利用
- Google OAuth認証
- Slack/Discord通知連携
- Googleカレンダー連携
- レスポンシブデザイン（モバイル対応）

**含まれないもの:**
- チーム/マルチユーザー機能
- リアルタイムコラボレーション
- オフライン機能
- モバイルアプリ（ネイティブ）

---

## 2. システムアーキテクチャ

### 2.1 全体構成図（テキストベース）

```
┌─────────────────────────────────────────────────────────┐
│                    ユーザー（ブラウザ）                    │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Next.js Frontend (Vercel)                  │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ カンバンボード │  │ ガントチャート │  │  グラフ表示   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│            Next.js API Routes (Serverless)              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │  Tasks API   │  │ Projects API │  │  Stats API   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
└───┬──────────────┬──────────────┬──────────────────────┘
    │              │              │
    ▼              ▼              ▼
┌──────────┐  ┌──────────┐  ┌──────────────┐
│  Google  │  │  Google  │  │ Slack/Discord│
│  Sheets  │  │ Calendar │  │   Webhook    │
│   API    │  │   API    │  └──────────────┘
└──────────┘  └──────────┘
```

### 2.2 技術スタック詳細

| カテゴリ | 技術 | バージョン | 選定理由 |
|---------|------|-----------|---------|
| **フレームワーク** | Next.js | 15.5.9+ | App Router、SSR/SSG、API Routes、セキュリティアップデート対応 |
| **言語** | TypeScript | 5.x | 型安全性、開発効率向上 |
| **UIライブラリ** | React | 18.x | コンポーネントベース、エコシステム |
| **スタイリング** | Tailwind CSS | 3.x | ユーティリティファースト、高速開発 |
| **UIコンポーネント** | shadcn/ui | latest | カスタマイズ性、アクセシビリティ |
| **状態管理** | Zustand | 4.x | シンプル、軽量、React統合 |
| **データフェッチング** | React Query (TanStack Query) | 5.x | キャッシング、自動再取得 |
| **ドラッグ&ドロップ** | dnd-kit | 7.0+ | パフォーマンス、アクセシビリティ、React 19対応 |
| **チャート** | Recharts | 2.x | React統合、カスタマイズ性 |
| **ガントチャート** | gantt-task-react | latest | React専用設計、アクティブメンテナンス、TypeScript対応 |
| **日付処理** | date-fns | 3.x | 軽量、Tree-shaking対応 |
| **フォーム** | React Hook Form | 7.x | パフォーマンス、バリデーション |
| **バリデーション** | Zod | 3.x | TypeScript統合、型推論 |
| **認証** | NextAuth.js | 5.x | Google OAuth、セッション管理 |
| **Google API** | googleapis | latest | Sheets/Calendar API |
| **通知** | node-fetch / axios | latest | Webhook送信 |
| **ホスティング** | Vercel | - | Next.js最適化、CI/CD |

### 2.3 データフロー

```
1. ユーザー操作（タスク作成/更新）
   ↓
2. React Component（フォーム入力）
   ↓
3. Zustand Store（ローカル状態更新）
   ↓
4. React Query Mutation（API呼び出し）
   ↓
5. Next.js API Route（バリデーション）
   ↓
6. Google Sheets API（データ永続化）
   ↓
7. React Query Cache更新（UI反映）
   ↓
8. 通知トリガー（Slack/Discord Webhook）
```

**読み込みフロー:**
```
1. ページロード
   ↓
2. React Query（データフェッチ）
   ↓
3. Next.js API Route
   ↓
4. Google Sheets API（データ取得）
   ↓
5. キャッシュ＆UI表示
```

---

## 3. データ設計

### 3.1 Googleスプレッドシート構造

**スプレッドシート名:** `PersonalDashboard_Data`

#### シート1: Tasks（タスク管理）

| カラム名 | データ型 | 必須 | 説明 | 例 |
|---------|---------|------|------|---|
| id | STRING | ○ | UUID（自動生成） | "task_abc123" |
| title | STRING | ○ | タスク名 | "実装計画書作成" |
| description | TEXT | - | 詳細説明 | "要件定義に基づき..." |
| status | ENUM | ○ | ステータス | "todo", "in_progress", "done" |
| priority | ENUM | ○ | 優先度 | "low", "medium", "high", "urgent" |
| projectId | STRING | - | 紐づくプロジェクトID | "proj_xyz789" |
| assignee | STRING | ○ | 担当者（自分の名前） | "Norita Kasawada" |
| startDate | DATE | - | 開始日 | "2026-01-16" |
| dueDate | DATE | - | 締め切り | "2026-01-20" |
| estimatedHours | NUMBER | - | 見積時間（時間） | 8 |
| actualHours | NUMBER | - | 実績時間（時間） | 6.5 |
| tags | STRING | - | タグ（カンマ区切り） | "開発,ドキュメント" |
| createdAt | DATETIME | ○ | 作成日時 | "2026-01-16 10:30:00" |
| updatedAt | DATETIME | ○ | 更新日時 | "2026-01-16 14:20:00" |
| completedAt | DATETIME | - | 完了日時 | "2026-01-18 16:00:00" |

**ステータス値:**
- `todo`: 未着手
- `in_progress`: 進行中
- `review`: レビュー中
- `done`: 完了
- `blocked`: ブロック中

**優先度値:**
- `low`: 低
- `medium`: 中
- `high`: 高
- `urgent`: 緊急

#### シート2: Projects（プロジェクト管理）

| カラム名 | データ型 | 必須 | 説明 | 例 |
|---------|---------|------|------|---|
| id | STRING | ○ | UUID | "proj_xyz789" |
| name | STRING | ○ | プロジェクト名 | "個人ダッシュボード開発" |
| description | TEXT | - | プロジェクト説明 | "業務管理効率化のため..." |
| status | ENUM | ○ | ステータス | "planning", "active", "completed" |
| startDate | DATE | ○ | 開始日 | "2026-01-10" |
| endDate | DATE | - | 終了予定日 | "2026-02-28" |
| color | STRING | - | UI表示色（HEX） | "#3B82F6" |
| progress | NUMBER | - | 進捗率（0-100） | 35 |
| createdAt | DATETIME | ○ | 作成日時 | "2026-01-10 09:00:00" |
| updatedAt | DATETIME | ○ | 更新日時 | "2026-01-16 14:20:00" |

**ステータス値:**
- `planning`: 計画中
- `active`: 進行中
- `on_hold`: 保留
- `completed`: 完了
- `cancelled`: キャンセル

#### シート3: Settings（設定）

| カラム名 | データ型 | 必須 | 説明 | 例 |
|---------|---------|------|------|---|
| key | STRING | ○ | 設定キー | "slack_webhook_url" |
| value | STRING | ○ | 設定値 | "https://hooks.slack.com/..." |
| category | STRING | ○ | カテゴリ | "notification" |
| description | TEXT | - | 説明 | "Slack通知用WebhookURL" |
| updatedAt | DATETIME | ○ | 更新日時 | "2026-01-15 12:00:00" |

**設定項目例:**
- `slack_webhook_url`: Slack WebhookURL
- `discord_webhook_url`: Discord WebhookURL
- `notification_enabled`: 通知有効/無効
- `notification_advance_hours`: 締め切り何時間前に通知
- `calendar_id`: GoogleカレンダーID
- `work_hours_start`: 勤務開始時間
- `work_hours_end`: 勤務終了時間

#### シート4: ActivityLog（活動ログ）

| カラム名 | データ型 | 必須 | 説明 | 例 |
|---------|---------|------|------|---|
| id | STRING | ○ | UUID | "log_def456" |
| entityType | ENUM | ○ | エンティティタイプ | "task", "project" |
| entityId | STRING | ○ | エンティティID | "task_abc123" |
| action | ENUM | ○ | アクション | "created", "updated", "deleted" |
| changes | JSON | - | 変更内容（JSON文字列） | '{"status": {"from": "todo", "to": "in_progress"}}' |
| timestamp | DATETIME | ○ | タイムスタンプ | "2026-01-16 14:25:30" |

### 3.2 データ整合性

**制約:**
- タスクのprojectIdは、Projectsシートに存在するIDのみ許可
- ステータス・優先度は定義された値のみ許可
- 日付は開始日 ≦ 締め切りの制約

**インデックス:**
- Googleスプレッドシートには物理インデックスはないが、API呼び出し時にフィルタリング・ソート実装

---

## 4. 機能設計

### 4.1 機能一覧

| 機能ID | 機能名 | 優先度 | Phase |
|-------|--------|--------|-------|
| F001 | Google OAuth認証 | High | 1 |
| F002 | タスクCRUD | High | 2 |
| F003 | カンバンボード | High | 2 |
| F004 | プロジェクトCRUD | Medium | 2 |
| F005 | ガントチャート表示 | High | 3 |
| F006 | ダッシュボードグラフ | Medium | 3 |
| F007 | Slack/Discord通知 | High | 4 |
| F008 | Googleカレンダー連携 | Medium | 4 |
| F009 | タスク検索・フィルタリング | Low | 2 |
| F010 | エクスポート機能 | Low | 5 |

### 4.2 画面一覧

| 画面ID | 画面名 | パス | 説明 |
|-------|--------|------|------|
| S001 | ログイン画面 | `/login` | Google OAuth認証 |
| S002 | ダッシュボード | `/` | 統計・グラフ表示 |
| S003 | カンバンボード | `/kanban` | タスクをカンバン形式で管理 |
| S004 | ガントチャート | `/gantt` | プロジェクトタイムライン表示 |
| S005 | タスク一覧 | `/tasks` | タスクリスト・検索 |
| S006 | タスク詳細 | `/tasks/[id]` | タスク詳細・編集 |
| S007 | プロジェクト一覧 | `/projects` | プロジェクト一覧 |
| S008 | プロジェクト詳細 | `/projects/[id]` | プロジェクト詳細・タスク一覧 |
| S009 | 設定画面 | `/settings` | 通知設定・連携設定 |

### 4.3 画面遷移図

```
[ログイン] → [ダッシュボード] ←→ [カンバンボード]
                 ↓                      ↓
           [ガントチャート]          [タスク詳細]
                 ↓                      ↑
           [プロジェクト一覧]  →  [プロジェクト詳細]
                 ↓
              [設定]
```

### 4.4 機能詳細仕様

#### F001: Google OAuth認証

**概要:**
Google OAuthを使用したログイン機能。認証後、Google Sheets APIとCalendar APIへのアクセス権限を取得。

**フロー:**
1. ユーザーが「Googleでログイン」ボタンをクリック
2. Google OAuth同意画面へリダイレクト
3. 権限承認後、コールバックURLへリダイレクト
4. NextAuth.jsでセッション作成
5. ダッシュボードへリダイレクト

**必要な権限:**
- `https://www.googleapis.com/auth/spreadsheets`（Sheets読み書き）
- `https://www.googleapis.com/auth/calendar`（Calendar読み書き）
- `https://www.googleapis.com/auth/userinfo.email`（ユーザー情報）

#### F002: タスクCRUD

**Create（作成）:**
- 入力項目: title, description, status, priority, projectId, dueDate, tags
- バリデーション: titleは必須、最大200文字
- 作成時に自動でid, createdAt, updatedAtを設定
- Sheets APIで新規行追加

**Read（読み取り）:**
- 全タスク取得API: `/api/tasks?status=&projectId=&sortBy=`
- 単体タスク取得API: `/api/tasks/[id]`
- キャッシュ: React Queryで5分間キャッシュ

**Update（更新）:**
- 更新可能フィールド: title, description, status, priority, dueDate, actualHours, tags
- updatedAtを自動更新
- statusが"done"に変わった場合、completedAtを設定
- ActivityLogに変更履歴記録

**Delete（削除）:**
- 論理削除（statusを"deleted"に変更）または物理削除
- 削除確認ダイアログ表示

#### F003: カンバンボード

**レイアウト:**
```
┌─────────────────────────────────────────────────────┐
│  カンバンボード                                        │
├───────────┬───────────┬───────────┬──────────────────┤
│   TODO    │ IN PROGRESS│  REVIEW   │      DONE        │
├───────────┼───────────┼───────────┼──────────────────┤
│ ┌───────┐ │ ┌───────┐ │ ┌───────┐ │ ┌───────┐       │
│ │Task 1 │ │ │Task 2 │ │ │Task 3 │ │ │Task 4 │       │
│ │ High  │ │ │Medium │ │ │Low    │ │ │Medium │       │
│ └───────┘ │ └───────┘ │ └───────┘ │ └───────┘       │
│ ┌───────┐ │           │           │                  │
│ │Task 5 │ │           │           │                  │
│ └───────┘ │           │           │                  │
└───────────┴───────────┴───────────┴──────────────────┘
```

**機能:**
- カラムごとにタスクカード表示
- ドラッグ&ドロップでステータス変更
- カード表示内容: タイトル、優先度バッジ、締め切り、担当者
- プロジェクトでフィルタリング可能
- 新規タスク作成ボタン（各カラムに配置）

**技術実装:**
- dnd-kitでドラッグ&ドロップ実装
- ドロップ時にAPI呼び出し（楽観的更新）
- カラム: todo, in_progress, review, done

#### F005: ガントチャート表示

**表示内容:**
- プロジェクトごとのタイムライン
- タスクバー（開始日〜締め切り）
- 進捗状況を色で表現
- 今日の日付ライン表示
- 依存関係は初期フェーズでは非対応

**操作:**
- タスクバークリックで詳細表示
- 日付範囲のズーム（週/月/四半期）
- プロジェクトでフィルタリング

**技術実装:**
- gantt-task-reactライブラリ使用（React専用設計、TypeScript対応）
- データ形式変換（Sheets → Gantt用JSON）

#### F006: ダッシュボードグラフ

**表示グラフ:**

1. **タスク完了推移（折れ線グラフ）**
   - 過去30日間の完了タスク数推移

2. **ステータス別タスク数（ドーナツチャート）**
   - TODO/IN PROGRESS/REVIEW/DONEの割合

3. **優先度別タスク数（バーチャート）**
   - Low/Medium/High/Urgentごとの件数

4. **プロジェクト進捗（プログレスバー）**
   - アクティブプロジェクトの進捗率

5. **今週の予定タスク数（カード表示）**
   - 締め切りが今週のタスク数

**技術実装:**
- Rechartsでグラフ描画
- データ集計はAPI側で実施
- リアルタイム更新（React Query自動再取得）

#### F007: Slack/Discord通知

**通知トリガー:**
1. 締め切りN時間前（設定で変更可能）
2. タスクがブロック状態に変更された時
3. プロジェクトが完了した時

**通知内容（Slack例）:**
```
🔔 タスクの締め切りが近づいています

📝 タスク名: 実装計画書作成
📅 締め切り: 2026-01-20 17:00
⏰ 残り時間: 4時間
🔗 リンク: https://dashboard.example.com/tasks/task_abc123
```

**実装:**
- Next.js API RouteでWebhook送信
- Vercel Cronでスケジュール実行（毎時チェック）
- 通知済みフラグ管理（重複送信防止）

#### F008: Googleカレンダー連携

**機能:**
1. タスクの締め切りをカレンダーイベントとして作成
2. カレンダーイベントからタスク作成（双方向同期）

**イベント形式:**
```
タイトル: [タスク] 実装計画書作成
開始時刻: 締め切り日時 - 見積時間
終了時刻: 締め切り日時
説明: タスクの説明 + ダッシュボードリンク
```

**実装:**
- Google Calendar API使用
- Webhook受信でカレンダー→ダッシュボード同期
- 設定画面でカレンダー連携ON/OFF切り替え

---

## 5. 外部連携設計

### 5.1 Google Sheets API連携

**認証方式:**
- NextAuth.jsのGoogle Providerで取得したアクセストークン使用
- サーバーサイド（API Routes）でのみAPI呼び出し

**APIラッパー実装:**
```typescript
// lib/googleSheets.ts
import { google } from 'googleapis';

export class GoogleSheetsClient {
  private sheets;
  private spreadsheetId: string;

  constructor(accessToken: string) {
    const auth = new google.auth.OAuth2();
    auth.setCredentials({ access_token: accessToken });
    this.sheets = google.sheets({ version: 'v4', auth });
    this.spreadsheetId = process.env.SPREADSHEET_ID!;
  }

  async getTasks(filters?: TaskFilters): Promise<Task[]> { /* ... */ }
  async createTask(task: CreateTaskInput): Promise<Task> { /* ... */ }
  async updateTask(id: string, updates: UpdateTaskInput): Promise<Task> { /* ... */ }
  async deleteTask(id: string): Promise<void> { /* ... */ }
  // Projects, Settings用のメソッドも同様に実装
}
```

**データ変換:**
- Sheets行配列 ⇔ TypeScriptオブジェクト
- ヘッダー行（1行目）からカラム名マッピング
- 型変換（文字列 → Date, Number, Enum）

**エラーハンドリング:**
- APIレート制限対応（Exponential Backoff）
- 認証エラー時はログイン画面へリダイレクト
- ネットワークエラー時はリトライ（最大3回）

**レート制限対策:**
- **制限**: 300 requests/minute（Google Sheets API）
- **バッチ更新の活用**: `batchUpdate` APIで複数の操作を1リクエストにまとめる
- **クライアント側debounce**: 連続した更新を遅延させて統合（例: 500ms待機）
- **エラーハンドリング**: 429エラー時は指数バックオフでリトライ（最大3回）
- **キャッシング**: React Queryで不要なリクエストを削減

### 5.2 Google Calendar API連携

**イベント同期フロー:**
1. タスク作成/更新時、dueDate設定されていればカレンダーイベント作成
2. eventIdをTasksシートに保存
3. カレンダーイベント変更時、Webhook経由でタスク更新

**Webhook設定:**
- Google Calendar API Push Notifications使用
- 受信URL: `/api/webhooks/calendar`
- Channel登録・更新をCronで管理

### 5.3 Slack/Discord Webhook連携

**Slack Webhook:**
```typescript
// lib/notifications/slack.ts
export async function sendSlackNotification(message: SlackMessage) {
  const webhookUrl = await getSettingValue('slack_webhook_url');
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: message.text,
      blocks: message.blocks, // リッチフォーマット
    }),
  });
}
```

**Discord Webhook:**
```typescript
// lib/notifications/discord.ts
export async function sendDiscordNotification(message: DiscordMessage) {
  const webhookUrl = await getSettingValue('discord_webhook_url');
  await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      content: message.content,
      embeds: message.embeds, // リッチEmbed
    }),
  });
}
```

**通知チェックCron:**
- Vercel Cron設定: `0 * * * *`（毎時0分実行）
- API Route: `/api/cron/check-notifications`
- ロジック: 締め切りが近いタスクを抽出→通知送信
- **注意**: Vercel Hobbyプランは1日1回までの制限あり。頻繁な実行が必要な場合はProプラン検討、または外部Cronサービス（GitHub Actions等）の利用を検討

---

## 6. 開発フェーズ分割

### Phase 1: 基盤構築（1-2週間）

**目標:** 認証とデータ連携の基盤を構築

**タスク:**
1. Next.js + TypeScriptプロジェクトセットアップ
2. Tailwind CSS + shadcn/ui導入
3. NextAuth.js設定（Google Provider）
4. Googleスプレッドシート作成・構造設計
5. Google Sheets APIラッパー実装
6. 基本的なレイアウト・ナビゲーション
7. 認証ミドルウェア実装
8. 環境変数管理（.env.local）

**成果物:**
- ログイン機能動作
- Sheets読み書き確認
- 基本UI構造完成

### Phase 2: コア機能（2-3週間）

**目標:** タスク管理とカンバンボードを実装

**タスク:**
1. タスクCRUD API実装（/api/tasks）
2. プロジェクトCRUD API実装（/api/projects）
3. React Query統合
4. Zustand状態管理セットアップ
5. タスク一覧画面実装
6. タスク作成・編集フォーム（React Hook Form + Zod）
7. カンバンボード実装（dnd-kit）
8. プロジェクト一覧・詳細画面
9. タスク検索・フィルタリング機能
10. レスポンシブデザイン調整

**成果物:**
- タスク管理機能完全動作
- カンバンボードでのドラッグ&ドロップ動作

### Phase 3: 可視化（1-2週間）

**目標:** ダッシュボードとガントチャートを実装

**タスク:**
1. ダッシュボード統計API実装（/api/stats）
2. Recharts統合
3. 各種グラフコンポーネント作成
4. ガントチャートライブラリ選定・統合
5. ガントチャートデータ変換ロジック
6. ガントチャート画面実装
7. ダッシュボード画面統合
8. データ更新時のグラフ自動更新

**成果物:**
- ダッシュボードで統計グラフ表示
- ガントチャートでプロジェクトタイムライン表示

### Phase 4: 通知連携（1週間）

**目標:** Slack/Discord通知とカレンダー連携

**タスク:**
1. 設定画面実装（Webhook URL設定）
2. Settings CRUD API実装
3. Slack/Discord通知関数実装
4. Vercel Cron設定
5. 通知チェックロジック実装（/api/cron/check-notifications）
6. Google Calendar API統合
7. カレンダーイベント作成・同期機能
8. Webhook受信エンドポイント実装
9. 通知テスト・デバッグ

**成果物:**
- 締め切り前に自動通知送信
- Googleカレンダー双方向同期

### Phase 5: 改善・拡張（継続的）

**タスク:**
- エクスポート機能（CSV/JSON）
- パフォーマンス最適化
- エラーハンドリング強化
- テスト追加（Jest/Testing Library）
- ドキュメント整備
- PWA対応検討

---

## 7. 使用ライブラリ・パッケージ一覧

### 7.1 コア

```json
{
  "dependencies": {
    "next": "^15.5.9",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "typescript": "^5.4.0"
  }
}
```

### 7.2 認証・API

| パッケージ | バージョン | 用途 |
|----------|-----------|------|
| next-auth | ^5.0.0 | Google OAuth認証 |
| googleapis | ^134.0.0 | Google Sheets/Calendar API |
| zod | ^3.22.0 | バリデーション・型定義 |
| @tanstack/react-query | ^5.28.0 | データフェッチング・キャッシュ |

**選定理由:**
- **next-auth:** Next.js公式推奨、OAuth簡単実装
- **googleapis:** 公式ライブラリ、型定義完備
- **zod:** TypeScriptとの親和性、スキーマベースバリデーション
- **react-query:** キャッシング、自動再取得、楽観的更新

### 7.3 UI・スタイリング

| パッケージ | バージョン | 用途 |
|----------|-----------|------|
| tailwindcss | ^3.4.0 | ユーティリティCSSフレームワーク |
| shadcn/ui | latest | UIコンポーネント（コピペ型） |
| @radix-ui/react-* | latest | アクセシブルなプリミティブ（shadcn依存） |
| lucide-react | ^0.363.0 | アイコンライブラリ |
| clsx | ^2.1.0 | クラス名結合ユーティリティ |
| tailwind-merge | ^2.2.0 | Tailwindクラス統合 |

**選定理由:**
- **Tailwind CSS:** 高速開発、カスタマイズ性、小さいバンドルサイズ
- **shadcn/ui:** カスタマイズ可能、依存関係が少ない、アクセシビリティ
- **lucide-react:** 軽量、豊富なアイコン、Tree-shaking対応

### 7.4 状態管理・フォーム

| パッケージ | バージョン | 用途 |
|----------|-----------|------|
| zustand | ^4.5.0 | グローバル状態管理 |
| react-hook-form | ^7.51.0 | フォーム管理 |
| @hookform/resolvers | ^3.3.0 | Zodとの統合 |

**選定理由:**
- **zustand:** シンプル、Boilerplate少ない、React Query併用可
- **react-hook-form:** パフォーマンス、バリデーション統合

### 7.5 ドラッグ&ドロップ・チャート

| パッケージ | バージョン | 用途 |
|----------|-----------|------|
| @dnd-kit/core | ^7.0.0 | ドラッグ&ドロップコア（React 19対応） |
| @dnd-kit/sortable | ^8.0.0 | ソート可能リスト |
| recharts | ^2.12.0 | グラフ・チャート描画 |
| gantt-task-react | ^0.3.0 | ガントチャート |

**選定理由:**
- **dnd-kit@7.0+:** パフォーマンス、アクセシビリティ、React 19対応
- **recharts:** React統合、カスタマイズ性、レスポンシブ
- **gantt-task-react:** React専用設計、TypeScript対応、アクティブメンテナンス

### 7.6 日付・ユーティリティ

| パッケージ | バージョン | 用途 |
|----------|-----------|------|
| date-fns | ^3.3.0 | 日付操作・フォーマット |
| uuid | ^9.0.0 | UUID生成 |

**選定理由:**
- **date-fns:** 軽量、Tree-shaking、関数型
- **uuid:** 標準的、シンプル

---

## 8. ディレクトリ構成

```
personal-dashboard/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # 認証レイアウトグループ
│   │   └── login/
│   │       └── page.tsx          # ログイン画面
│   ├── (dashboard)/              # ダッシュボードレイアウトグループ
│   │   ├── layout.tsx            # 共通レイアウト（ヘッダー・サイドバー）
│   │   ├── page.tsx              # ダッシュボード画面（/）
│   │   ├── kanban/
│   │   │   └── page.tsx          # カンバンボード
│   │   ├── gantt/
│   │   │   └── page.tsx          # ガントチャート
│   │   ├── tasks/
│   │   │   ├── page.tsx          # タスク一覧
│   │   │   └── [id]/
│   │   │       └── page.tsx      # タスク詳細
│   │   ├── projects/
│   │   │   ├── page.tsx          # プロジェクト一覧
│   │   │   └── [id]/
│   │   │       └── page.tsx      # プロジェクト詳細
│   │   └── settings/
│   │       └── page.tsx          # 設定画面
│   ├── api/                      # API Routes
│   │   ├── auth/
│   │   │   └── [...nextauth]/
│   │   │       └── route.ts      # NextAuth設定
│   │   ├── tasks/
│   │   │   ├── route.ts          # GET/POST /api/tasks
│   │   │   └── [id]/
│   │   │       └── route.ts      # GET/PUT/DELETE /api/tasks/[id]
│   │   ├── projects/
│   │   │   ├── route.ts          # GET/POST /api/projects
│   │   │   └── [id]/
│   │   │       └── route.ts      # GET/PUT/DELETE /api/projects/[id]
│   │   ├── settings/
│   │   │   └── route.ts          # GET/PUT /api/settings
│   │   ├── stats/
│   │   │   └── route.ts          # GET /api/stats
│   │   ├── cron/
│   │   │   └── check-notifications/
│   │   │       └── route.ts      # Vercel Cronエンドポイント
│   │   └── webhooks/
│   │       └── calendar/
│   │           └── route.ts      # Googleカレンダー Webhook
│   ├── layout.tsx                # ルートレイアウト
│   ├── globals.css               # グローバルスタイル
│   └── providers.tsx             # React Query等のProvider
│
├── components/                   # Reactコンポーネント
│   ├── ui/                       # shadcn/uiコンポーネント
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   └── ...
│   ├── layouts/                  # レイアウトコンポーネント
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── DashboardLayout.tsx
│   ├── kanban/                   # カンバンボード関連
│   │   ├── KanbanBoard.tsx
│   │   ├── KanbanColumn.tsx
│   │   └── TaskCard.tsx
│   ├── gantt/                    # ガントチャート関連
│   │   └── GanttChart.tsx
│   ├── charts/                   # グラフコンポーネント
│   │   ├── TaskCompletionChart.tsx
│   │   ├── StatusPieChart.tsx
│   │   └── PriorityBarChart.tsx
│   ├── tasks/                    # タスク関連
│   │   ├── TaskList.tsx
│   │   ├── TaskForm.tsx
│   │   └── TaskFilters.tsx
│   ├── projects/                 # プロジェクト関連
│   │   ├── ProjectList.tsx
│   │   └── ProjectForm.tsx
│   └── common/                   # 共通コンポーネント
│       ├── LoadingSpinner.tsx
│       └── ErrorBoundary.tsx
│
├── lib/                          # ライブラリ・ユーティリティ
│   ├── googleSheets.ts           # Google Sheets APIラッパー
│   ├── googleCalendar.ts         # Google Calendar APIラッパー
│   ├── notifications/
│   │   ├── slack.ts              # Slack通知
│   │   └── discord.ts            # Discord通知
│   ├── auth.ts                   # NextAuth設定
│   ├── validations/              # Zodスキーマ
│   │   ├── task.ts
│   │   └── project.ts
│   └── utils.ts                  # 汎用ユーティリティ
│
├── hooks/                        # カスタムフック
│   ├── useTasks.ts               # タスク操作フック
│   ├── useProjects.ts            # プロジェクト操作フック
│   ├── useStats.ts               # 統計データフック
│   └── useSettings.ts            # 設定操作フック
│
├── stores/                       # Zustandストア
│   └── uiStore.ts                # UI状態（サイドバー開閉等）
│
├── types/                        # TypeScript型定義
│   ├── task.ts
│   ├── project.ts
│   ├── settings.ts
│   └── api.ts
│
├── public/                       # 静的ファイル
│   ├── favicon.ico
│   └── images/
│
├── docs/                         # ドキュメント
│   └── implementation-plan.md    # この実装計画書
│
├── .env.local                    # 環境変数（Gitignore）
├── .env.example                  # 環境変数サンプル
├── .eslintrc.json                # ESLint設定
├── .prettierrc                   # Prettier設定
├── next.config.js                # Next.js設定
├── tailwind.config.ts            # Tailwind設定
├── tsconfig.json                 # TypeScript設定
├── package.json
└── README.md
```

---

## 9. API設計

### 9.1 APIエンドポイント一覧

#### Tasks API

| メソッド | エンドポイント | 説明 | リクエスト | レスポンス |
|---------|--------------|------|----------|----------|
| GET | /api/tasks | タスク一覧取得 | Query: status, projectId, sortBy | Task[] |
| POST | /api/tasks | タスク作成 | Body: CreateTaskInput | Task |
| GET | /api/tasks/[id] | タスク詳細取得 | Param: id | Task |
| PUT | /api/tasks/[id] | タスク更新 | Body: UpdateTaskInput | Task |
| DELETE | /api/tasks/[id] | タスク削除 | Param: id | { success: true } |

#### Projects API

| メソッド | エンドポイント | 説明 | リクエスト | レスポンス |
|---------|--------------|------|----------|----------|
| GET | /api/projects | プロジェクト一覧 | Query: status | Project[] |
| POST | /api/projects | プロジェクト作成 | Body: CreateProjectInput | Project |
| GET | /api/projects/[id] | プロジェクト詳細 | Param: id | Project + Task[] |
| PUT | /api/projects/[id] | プロジェクト更新 | Body: UpdateProjectInput | Project |
| DELETE | /api/projects/[id] | プロジェクト削除 | Param: id | { success: true } |

#### Settings API

| メソッド | エンドポイント | 説明 | リクエスト | レスポンス |
|---------|--------------|------|----------|----------|
| GET | /api/settings | 設定一覧取得 | - | Setting[] |
| PUT | /api/settings | 設定更新 | Body: { key, value }[] | Setting[] |

#### Stats API

| メソッド | エンドポイント | 説明 | リクエスト | レスポンス |
|---------|--------------|------|----------|----------|
| GET | /api/stats | 統計データ取得 | Query: period | StatsData |

#### Cron API

| メソッド | エンドポイント | 説明 | リクエスト | レスポンス |
|---------|--------------|------|----------|----------|
| POST | /api/cron/check-notifications | 通知チェック実行 | Header: Authorization | { sent: number } |

### 9.2 型定義例

```typescript
// types/task.ts
export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId?: string;
  assignee: string;
  startDate?: string;
  dueDate?: string;
  estimatedHours?: number;
  actualHours?: number;
  tags?: string[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done' | 'blocked';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface CreateTaskInput {
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  projectId?: string;
  dueDate?: string;
  estimatedHours?: number;
  tags?: string[];
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
  actualHours?: number;
}
```

### 9.3 エラーレスポンス

**標準エラーフォーマット:**
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "タイトルは必須です",
    "details": {
      "field": "title"
    }
  }
}
```

**エラーコード:**
- `VALIDATION_ERROR`: バリデーションエラー
- `UNAUTHORIZED`: 認証エラー
- `FORBIDDEN`: 権限エラー
- `NOT_FOUND`: リソース未発見
- `INTERNAL_ERROR`: サーバーエラー
- `RATE_LIMIT`: API制限超過

---

## 10. セキュリティ考慮事項

### 10.1 認証・認可

**実装:**
- NextAuth.jsでGoogle OAuth実装
- セッションはJWT（JSON Web Token）で管理
- すべてのAPI RouteでセッションチェックMiddleware適用

**コード例:**
```typescript
// middleware.ts
import { withAuth } from 'next-auth/middleware';

export default withAuth({
  pages: {
    signIn: '/login',
  },
});

export const config = {
  matcher: ['/api/:path*', '/((?!login|_next|favicon.ico).*)'],
};
```

### 10.2 APIキー・シークレット管理

**環境変数:**
```bash
# .env.local（Gitignoreに追加）
GOOGLE_CLIENT_ID=***
GOOGLE_CLIENT_SECRET=***
NEXTAUTH_SECRET=***（openssl rand -base64 32で生成）
NEXTAUTH_URL=http://localhost:3000
SPREADSHEET_ID=***
CRON_SECRET=***（Vercel Cron認証用）
```

**Vercelでの管理:**
- Environment Variables機能で本番環境の環境変数設定
- 開発環境と本番環境で別の値を使用

### 10.3 入力バリデーション

**実装:**
- すべてのAPI入力をZodでバリデーション
- XSS対策: Reactのエスケープ機能に依存
- SQLインジェクション: Google Sheets APIはパラメータ化クエリ使用

**例:**
```typescript
// lib/validations/task.ts
import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().min(1, 'タイトルは必須です').max(200, 'タイトルは200文字以内です'),
  description: z.string().optional(),
  status: z.enum(['todo', 'in_progress', 'review', 'done', 'blocked']),
  priority: z.enum(['low', 'medium', 'high', 'urgent']),
  dueDate: z.string().datetime().optional(),
  // ...
});
```

### 10.4 CORS・CSP・CSRF

**CORS設定:**
```javascript
// next.config.js
module.exports = {
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: process.env.NEXTAUTH_URL },
          { key: 'Access-Control-Allow-Methods', value: 'GET,POST,PUT,DELETE,OPTIONS' },
        ],
      },
    ];
  },
};
```

**CSRF対策:**
- NextAuth.jsが自動的にCSRFトークンを生成・検証
- すべてのフォーム送信にCSRFトークンを含める
- API Routeでは`getServerSession`で認証確認
- Webhook受信時は署名検証を実施（Calendar Webhook等）

### 10.5 レート制限

**実装:**
- Vercel Edge Middleware使用
- IPベースのレート制限（1分間に60リクエスト）
- Google API制限遵守（Exponential Backoff実装）

### 10.6 データプライバシー

**考慮事項:**
- 個人利用のため、GDPR等の大規模対応は不要
- Googleスプレッドシートは自分専用（共有しない）
- Webhook URLは環境変数で管理、ハードコードしない

---

## 11. 開発環境セットアップ手順

### 11.1 事前準備

1. **Node.js インストール**
   - バージョン: 18.x以上推奨
   - 確認: `node -v`

2. **Google Cloud Console設定**
   - プロジェクト作成
   - Google Sheets API有効化
   - Google Calendar API有効化
   - OAuth 2.0クライアントID作成（Webアプリケーション）
   - 承認済みのリダイレクトURI追加: `http://localhost:3000/api/auth/callback/google`

3. **Googleスプレッドシート作成**
   - 新規スプレッドシート作成: `PersonalDashboard_Data`
   - シート追加: Tasks, Projects, Settings, ActivityLog
   - 各シートにヘッダー行追加（セクション3.1参照）
   - スプレッドシートIDをコピー（URLから取得）

4. **Slack/Discord Webhook URL取得**
   - Slackアプリ作成 → Incoming Webhook有効化
   - DiscordサーバーでWebhook作成

### 11.2 プロジェクト初期化

```bash
# プロジェクト作成
npx create-next-app@latest personal-dashboard --typescript --tailwind --app --src-dir=false

# ディレクトリ移動
cd personal-dashboard

# 必要なパッケージインストール
npm install next-auth@beta googleapis zod @tanstack/react-query zustand
npm install react-hook-form @hookform/resolvers
npm install @dnd-kit/core@^7.0.0 @dnd-kit/sortable
npm install recharts gantt-task-react
npm install date-fns uuid
npm install -D @types/uuid

# shadcn/ui初期化
npx shadcn-ui@latest init

# 必要なコンポーネント追加
npx shadcn-ui@latest add button card dialog form input select
```

### 11.3 環境変数設定

```bash
# .env.localファイル作成
cat <<EOF > .env.local
GOOGLE_CLIENT_ID=your_client_id_here
GOOGLE_CLIENT_SECRET=your_client_secret_here
NEXTAUTH_SECRET=$(openssl rand -base64 32)
NEXTAUTH_URL=http://localhost:3000
SPREADSHEET_ID=your_spreadsheet_id_here
CRON_SECRET=$(openssl rand -base64 32)
EOF

# .env.exampleもコピー
cp .env.local .env.example
# ※ .env.exampleは実際の値を削除してコミット
```

### 11.4 開発サーバー起動

```bash
npm run dev
# http://localhost:3000 でアクセス
```

---

## 12. デプロイ手順（Vercel）

### 12.1 Vercel CLI インストール

```bash
npm install -g vercel
```

### 12.2 Vercelプロジェクト作成

```bash
# プロジェクトルートで実行
vercel

# プロンプトに従って設定
# - Set up and deploy? Yes
# - Link to existing project? No
# - Project name: personal-dashboard
# - In which directory is your code located? ./
```

### 12.3 環境変数設定（Vercel Dashboard）

1. Vercel Dashboardにアクセス
2. プロジェクト選択 → Settings → Environment Variables
3. 以下を追加:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL`（本番URL: `https://your-app.vercel.app`）
   - `SPREADSHEET_ID`
   - `CRON_SECRET`

### 12.4 Cron Jobs設定

1. Vercel Dashboard → Settings → Cron Jobs
2. 新規Cron追加:
   - Path: `/api/cron/check-notifications`
   - Schedule: `0 * * * *`（毎時0分）
   - 認証ヘッダー設定（Bearer Token: `CRON_SECRET`）

### 12.5 本番デプロイ

```bash
# 本番環境へデプロイ
vercel --prod
```

### 12.6 Google OAuth リダイレクトURI更新

- Google Cloud Console → OAuth 2.0クライアント
- 承認済みのリダイレクトURI追加: `https://your-app.vercel.app/api/auth/callback/google`

---

## 13. テスト戦略

### 13.1 テストレベル

| レベル | ツール | 範囲 |
|-------|--------|------|
| 単体テスト | Jest + Testing Library | コンポーネント、ユーティリティ関数 |
| 統合テスト | Jest + MSW | APIルート、データフロー |
| E2Eテスト | Playwright | 主要ユーザーフロー |

### 13.2 優先度高いテスト項目

1. **認証フロー**
   - ログイン成功/失敗
   - セッション管理

2. **タスクCRUD**
   - 作成・更新・削除
   - バリデーション

3. **カンバンボード**
   - ドラッグ&ドロップ
   - ステータス更新

4. **通知機能**
   - Webhook送信
   - 締め切りチェックロジック

---

## 14. パフォーマンス最適化

### 14.1 最適化項目

1. **画像最適化**
   - Next.js Image Component使用
   - WebP形式

2. **コード分割**
   - Dynamic Import（重いライブラリ）
   - Route-based Code Splitting（App Router自動）

3. **キャッシング**
   - React Query（5分間キャッシュ）
   - SWR戦略（stale-while-revalidate）

4. **バンドルサイズ削減**
   - Tree-shaking（date-fns/lucide-react）
   - 不要な依存関係削除

### 14.2 目標指標

- Lighthouse Score: 90+
- First Contentful Paint: < 1.5s
- Time to Interactive: < 3.0s

---

## 15. 今後の拡張可能性

### 15.1 短期拡張（Phase 5以降）

- タスクテンプレート機能
- 繰り返しタスク（Recurring Tasks）
- タスク依存関係管理
- コメント・メモ機能
- ファイル添付（Google Drive連携）

### 15.2 中長期拡張

- チーム機能（複数ユーザー対応）
- リアルタイム同期（Supabase/Firebase）
- モバイルアプリ（React Native）
- AI活用（タスク優先度提案、自動スケジューリング）
- 時間トラッキング（Toggl連携）

---

## 16. 付録

### 16.1 参考リンク

- [Next.js Documentation](https://nextjs.org/docs)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [Google Sheets API Reference](https://developers.google.com/sheets/api)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [shadcn/ui Components](https://ui.shadcn.com/)
- [React Query Documentation](https://tanstack.com/query/latest)

### 16.2 用語集

| 用語 | 説明 |
|------|------|
| カンバンボード | タスクをステータスごとに列に分けて管理するUI |
| ガントチャート | プロジェクトのタスクを時系列で視覚化するチャート |
| OAuth | 外部サービスの認証・認可を安全に行うプロトコル |
| Webhook | イベント発生時に指定URLへHTTPリクエストを送信する仕組み |
| SSR | Server-Side Rendering（サーバーサイドレンダリング） |
| SSG | Static Site Generation（静的サイト生成） |
| API Routes | Next.jsのサーバーレスAPIエンドポイント機能 |

### 16.3 変更履歴

| バージョン | 日付 | 変更内容 | 担当者 |
|----------|------|---------|--------|
| 1.0 | 2026-01-16 | 初版作成 | Sonnet |
| 1.1 | 2026-01-16 | レビュー指摘事項対応（Next.js 15.5.9+、gantt-task-react、レート制限対策、CSRF対策追加） | Sonnet |

---

**以上、個人業務管理ダッシュボードの実装計画書**

この計画書に基づき、Phase 1から順次開発を進めてください。各フェーズ完了時にレビューを実施し、必要に応じて計画を調整します。
