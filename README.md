# 物件アラート通知システム

不動産サイトの新着物件を監視し、プッシュ通知でお知らせするReact Nativeアプリケーションです。

## 機能

- 📱 React Nativeモバイルアプリ（iOS/Android対応）
- 🔍 カスタマイズ可能な物件サイト監視
- 🔔 リアルタイムプッシュ通知（Firebase Cloud Messaging）
- ⚡ 定期的な自動チェック
- 💾 監視履歴の保存

## プロジェクト構成

```
search-home/
├── backend/              # バックエンドAPI・スクレイピングサーバー
│   ├── src/
│   │   ├── config/       # 設定ファイル
│   │   ├── controllers/  # APIコントローラー
│   │   ├── models/       # データベースモデル
│   │   ├── scrapers/     # スクレイピングロジック
│   │   ├── services/     # ビジネスロジック
│   │   ├── jobs/         # 定期実行ジョブ
│   │   └── index.js      # エントリーポイント
│   ├── package.json
│   └── .env.example
│
└── mobile/               # React Nativeアプリ
    ├── src/
    │   ├── screens/      # 画面コンポーネント
    │   ├── components/   # 再利用可能なコンポーネント
    │   ├── navigation/   # ナビゲーション設定
    │   ├── services/     # API通信
    │   └── utils/        # ユーティリティ
    ├── android/
    ├── ios/
    └── package.json
```

## セットアップ

### 必要な環境

- Node.js 18+
- React Native開発環境
- PostgreSQL 14+
- Firebase プロジェクト

### バックエンドセットアップ

```bash
cd backend
npm install
cp .env.example .env
# .envファイルを編集して必要な設定を記入
npm run migrate
npm start
```

### モバイルアプリセットアップ

```bash
cd mobile
npm install

# iOS
cd ios && pod install && cd ..
npx react-native run-ios

# Android
npx react-native run-android
```

## 使い方

1. アプリを起動
2. 「監視サイトを追加」から監視したい不動産サイトのURLや条件を設定
3. バックエンドが定期的にサイトをチェック
4. 新着物件が見つかったらプッシュ通知が届きます

## 技術スタック

### バックエンド
- Node.js + Express
- PostgreSQL
- Puppeteer（スクレイピング）
- node-cron（ジョブスケジューリング）
- Firebase Admin SDK

### モバイル
- React Native
- React Navigation
- React Native Firebase
- Axios

## ライセンス

MIT
