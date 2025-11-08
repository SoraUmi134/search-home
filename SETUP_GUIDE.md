# セットアップガイド

## 必要な環境

### 共通
- Node.js 18以上
- npm または yarn

### バックエンド
- PostgreSQL 14以上
- Firebaseプロジェクト（プッシュ通知用）

### モバイルアプリ
- React Native開発環境
  - Xcode (iOS開発の場合)
  - Android Studio (Android開発の場合)

## 1. Firebaseプロジェクトの設定

### 1.1 Firebaseコンソールでプロジェクトを作成

1. [Firebase Console](https://console.firebase.google.com/)にアクセス
2. 「プロジェクトを追加」をクリック
3. プロジェクト名を入力して作成

### 1.2 Firebase Cloud Messagingを有効化

1. プロジェクトの設定 → Cloud Messaging タブ
2. Cloud Messaging APIを有効化

### 1.3 サービスアカウントキーの取得

1. プロジェクトの設定 → サービスアカウント タブ
2. 「新しい秘密鍵の生成」をクリック
3. ダウンロードしたJSONファイルを `backend/firebase-admin-key.json` として保存

### 1.4 モバイルアプリの設定

#### iOS
1. Firebase Console → iOS アプリを追加
2. バンドルID: `com.yourcompany.PropertyAlertApp`
3. `GoogleService-Info.plist` をダウンロード
4. `mobile/ios/PropertyAlertApp/` に配置

#### Android
1. Firebase Console → Android アプリを追加
2. パッケージ名: `com.propertyalertapp`
3. `google-services.json` をダウンロード
4. `mobile/android/app/` に配置

## 2. データベースのセットアップ

### 2.1 PostgreSQLのインストール

```bash
# macOS (Homebrew)
brew install postgresql@14
brew services start postgresql@14

# Ubuntu
sudo apt-get update
sudo apt-get install postgresql-14
sudo systemctl start postgresql
```

### 2.2 データベースの作成

```bash
# PostgreSQLにログイン
psql postgres

# データベース作成
CREATE DATABASE property_alerts;

# ユーザー作成（必要に応じて）
CREATE USER your_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE property_alerts TO your_user;
```

## 3. バックエンドのセットアップ

```bash
cd backend

# 依存パッケージのインストール
npm install

# 環境変数の設定
cp .env.example .env

# .envファイルを編集
nano .env
```

### 3.1 .envファイルの設定例

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=property_alerts
DB_USER=your_user
DB_PASSWORD=your_password

FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_PATH=./firebase-admin-key.json

SCRAPE_INTERVAL_MINUTES=5
USER_AGENT=Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36
```

### 3.2 データベースマイグレーション

```bash
npm run migrate
```

### 3.3 バックエンドサーバーの起動

```bash
# 開発モード
npm run dev

# 本番モード
npm start
```

サーバーは `http://localhost:3000` で起動します。

## 4. モバイルアプリのセットアップ

```bash
cd mobile

# 依存パッケージのインストール
npm install
```

### 4.1 iOS向けセットアップ

```bash
cd ios
pod install
cd ..

# iOS Simulatorで起動
npx react-native run-ios

# 実機で起動
npx react-native run-ios --device "Your iPhone Name"
```

### 4.2 Android向けセットアップ

#### google-services.jsonの配置確認

`mobile/android/app/google-services.json` が存在することを確認

#### build.gradleの設定

`mobile/android/build.gradle` に以下を追加（まだない場合）:

```gradle
buildscript {
    dependencies {
        classpath 'com.google.gms:google-services:4.3.15'
    }
}
```

`mobile/android/app/build.gradle` の最後に追加:

```gradle
apply plugin: 'com.google.gms.google-services'
```

#### アプリの起動

```bash
# エミュレーターで起動
npx react-native run-android

# 実機で起動（USBデバッグ有効化が必要）
npx react-native run-android
```

## 5. 動作確認

### 5.1 デバイス登録の確認

1. モバイルアプリを起動
2. 通知許可ダイアログで「許可」を選択
3. バックエンドログに「✓ デバイス登録成功」が表示されることを確認

### 5.2 監視サイトの追加

1. アプリの「監視サイト」タブを開く
2. 「サイトを追加」をタップ
3. 以下のテスト設定を入力:

**テスト例（架空のサイト）:**
- サイト名: テスト物件サイト
- 監視URL: https://example.com/properties
- リストセレクタ: `.property-item`
- タイトルセレクタ: `.title`
- 価格セレクタ: `.price`
- 場所セレクタ: `.location`
- 画像セレクタ: `img`
- URLセレクタ: `a`

### 5.3 スクレイピングの動作確認

バックエンドログで5分ごとに以下のようなログが表示されることを確認:

```
=== スクレイピング開始 ===
チェック中: テスト物件サイト (https://example.com/properties)
3件の物件を発見
✓ テスト物件サイト: 1件の新着物件
✓ 通知送信: 新築マンション
=== スクレイピング完了 ===
```

### 5.4 プッシュ通知の確認

新着物件が発見されると、モバイルデバイスにプッシュ通知が届きます。

## 6. トラブルシューティング

### バックエンドが起動しない

- PostgreSQLが起動しているか確認
- .envファイルの設定が正しいか確認
- `firebase-admin-key.json` が配置されているか確認

### プッシュ通知が届かない

- Firebaseの設定が正しいか確認
- デバイスの通知許可が有効か確認
- バックエンドログでエラーがないか確認

### スクレイピングが失敗する

- 監視URLにアクセスできるか確認
- CSSセレクタが正しいか確認（ブラウザの開発者ツールで確認）
- サイトによってはUser-Agentやその他の対策が必要な場合があります

## 7. 実際の物件サイトの監視設定例

### SUUMO (参考)

実際の不動産サイトでスクレイピングを行う場合は、以下の点にご注意ください:

1. **利用規約の確認**: サイトの利用規約でスクレイピングが禁止されていないか確認
2. **robots.txtの確認**: サイトのrobots.txtを確認
3. **適切な間隔**: サーバーに負荷をかけないよう、適切な間隔でアクセス
4. **個人利用**: 商用利用ではなく、個人利用の範囲内で使用

### セレクタの見つけ方

1. 監視したいサイトをChromeで開く
2. 右クリック → 「検証」で開発者ツールを開く
3. 物件リストの要素を右クリック → 「検証」
4. 表示されたHTMLからCSSセレクタを確認
5. Consoleで `document.querySelectorAll('あなたのセレクタ')` を実行して確認

## 8. 本番環境へのデプロイ

### バックエンド

Heroku、AWS、Google Cloud等にデプロイ可能です。

環境変数を設定し、PostgreSQLデータベースを用意してください。

### モバイルアプリ

- iOS: App Store Connect
- Android: Google Play Console

各ストアのガイドラインに従ってリリースしてください。

## 9. 次のステップ

- ユーザー認証の追加
- 複数ユーザー対応
- より高度なフィルタリング機能
- お気に入り機能
- 物件の比較機能

## サポート

問題が発生した場合は、GitHubのIssuesでお知らせください。
