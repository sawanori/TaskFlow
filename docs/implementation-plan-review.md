# 実装計画書レビュー結果

## レビュー実施日
2026-01-16

## 最終判定
**条件付き承認 (Approved with Conditions)**

## 評価スコア

| 評価項目 | スコア |
|---------|--------|
| 要件との整合性 | 88/100 |
| 技術的妥当性 | 72/100 |
| データ設計 | 85/100 |
| 外部連携設計 | 80/100 |
| フェーズ分割 | 90/100 |
| セキュリティ | 75/100 |
| **総合** | **81/100** |

---

## 承認条件（必須対応）

### 1. Next.js バージョンの更新 (Critical)
- **問題**: Next.js 14.x にセキュリティ脆弱性が存在（2025年12月発見）
- **対応**: 14.x → 15.5.9+ に更新
- **参考**: https://nextjs.org/blog/security-update-2025-12-11

### 2. frappe-gantt-react の代替検討 (Critical)
- **問題**: 7年間更新されていないライブラリ
- **対応**: 以下のいずれかに変更
  - `@artemostapov/frappe-gantt-react`（アクティブにメンテナンス）
  - 自前でfrappe-ganttをラップ
  - `gantt-task-react`（React専用設計）

### 3. Google Sheets API レート制限対策の追加 (Important)
- **問題**: 300 requests/minute の制限への対応が未記載
- **対応**:
  - バッチ更新（batchUpdate）の活用
  - クライアント側でのdebounce実装
  - エラーハンドリングとリトライロジック

### 4. セキュリティ強化 (Important)
- **問題**: CSRF対策、Webhook認証が未記載
- **対応**:
  - CSRF対策の明記
  - Calendar Webhook の署名検証追加

---

## 技術的問題点一覧

| Issue ID | 重要度 | 内容 | 対応策 |
|----------|--------|------|--------|
| I-01 | Critical | Next.js 14.x セキュリティ脆弱性 | 15.5.9+へ更新 |
| I-02 | Critical | frappe-gantt-react 7年未更新 | 代替ライブラリへ変更 |
| I-03 | Important | dnd-kit React 19 互換性 | @dnd-kit/core 7.0+ を使用 |
| I-04 | Important | NextAuth.js v5 ベータ状態 | v5正式版を使用 or v4継続 |
| I-05 | Important | Sheets API レート制限 | バッチ更新・debounce実装 |
| I-06 | Important | Vercel Cron 制限（Hobbyプラン1日1回） | Proプラン検討 or 外部サービス |

---

## 推奨ライブラリ変更

### 変更前 → 変更後

| カテゴリ | 変更前 | 変更後 | 理由 |
|---------|--------|--------|------|
| フレームワーク | next@14.x | next@15.5.9+ | セキュリティ対応 |
| ガントチャート | frappe-gantt-react | gantt-task-react | メンテナンス状況 |
| D&D | @dnd-kit/core | @dnd-kit/core@7.0+ | React 19対応 |

---

## 参考情報ソース

- [Next.js Security Update: December 11, 2025](https://nextjs.org/blog/security-update-2025-12-11)
- [Next.js 15.5](https://nextjs.org/blog/next-15-5)
- [Auth.js Migration Guide](https://authjs.dev/getting-started/migrating-to-v5)
- [Google Sheets API Limits](https://developers.google.com/workspace/sheets/api/limits)
- [Vercel Cron Jobs](https://vercel.com/docs/cron-jobs/usage-and-pricing)
- [dnd-kit React 19 Issue](https://github.com/clauderic/dnd-kit/issues/1654)
