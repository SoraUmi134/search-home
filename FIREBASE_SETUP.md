# Firebase セットアップ詳細ガイド

このガイドでは、プッシュ通知機能に必要なFirebaseの設定手順を詳しく説明します。

## 1. Firebaseプロジェクトの作成

### 1.1 Firebase Consoleにアクセス

1. [Firebase Console](https://console.firebase.google.com/) を開く
2. Googleアカウントでログイン

### 1.2 新規プロジェクトの作成

1. 「プロジェクトを追加」をクリック
2. プロジェクト名を入力（例: `property-alert-app`）
3. 「続行」をクリック
4. Google Analyticsの設定（必要に応じて有効化）
5. 「プロジェクトを作成」をクリック

## 2. Cloud Messaging (FCM) の設定

### 2.1 Cloud Messaging APIの有効化

1. プロジェクトのダッシュボードで「設定」⚙️ → 「プロジェクトの設定」
2. 「Cloud Messaging」タブを選択
3. 「Cloud Messaging API (V1)」が有効になっていることを確認
4. 無効の場合、Google Cloud Consoleで有効化:
   - 「Google Cloud Console」リンクをクリック
   - 「Cloud Messaging API」を検索
   - 「有効にする」をクリック

## 3. バックエンド用のサービスアカウント設定

### 3.1 サービスアカウントキーの生成

1. Firebase Console → プロジェクトの設定 → 「サービスアカウント」タブ
2. 「新しい秘密鍵の生成」をクリック
3. 確認ダイアログで「キーを生成」をクリック
4. JSONファイルがダウンロードされます

### 3.2 キーファイルの配置

ダウンロードしたJSONファイルを以下の場所に配置:

```
backend/firebase-admin-key.json
```

**重要:** このファイルは機密情報を含むため、Gitにコミットしないでください。
`.gitignore`に既に追加されています。

### 3.3 環境変数の設定

`backend/.env` ファイルに以下を設定:

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY_PATH=./firebase-admin-key.json
```

`your-project-id` は Firebase Console のプロジェクト設定ページで確認できます。

## 4. iOS アプリの設定

### 4.1 Firebase に iOS アプリを追加

1. Firebase Console → プロジェクト概要
2. 「アプリを追加」→ iOS アイコンをクリック
3. 以下の情報を入力:
   - **iOS バンドルID**: `com.yourcompany.PropertyAlertApp`
     （実際のバンドルIDに置き換えてください）
   - **アプリのニックネーム** (任意): `Property Alert iOS`
   - **App Store ID** (任意): 空欄でOK
4. 「アプリを登録」をクリック

### 4.2 GoogleService-Info.plist のダウンロード

1. `GoogleService-Info.plist` をダウンロード
2. Xcodeでプロジェクトを開く:
   ```bash
   cd mobile/ios
   open PropertyAlertApp.xcworkspace
   ```
3. `GoogleService-Info.plist` をプロジェクトにドラッグ&ドロップ
   - 「Copy items if needed」にチェック
   - ターゲットに `PropertyAlertApp` が選択されていることを確認

### 4.3 iOS プッシュ通知証明書の設定

#### Apple Developer での設定

1. [Apple Developer](https://developer.apple.com/) にログイン
2. 「Certificates, Identifiers & Profiles」を開く
3. 「Keys」→ 「+」ボタンをクリック
4. キー名を入力し、「Apple Push Notifications service (APNs)」にチェック
5. 「Continue」→ 「Register」→ 「Download」
6. `.p8` ファイルをダウンロード（一度しかダウンロードできないので注意）

#### Firebase Console での設定

1. Firebase Console → プロジェクトの設定 → 「Cloud Messaging」タブ
2. 「Apple アプリの構成」セクションで「APNs 認証キー」をアップロード
3. 以下の情報を入力:
   - **キーID**: Apple Developer で確認
   - **チームID**: Apple Developer で確認
   - **認証キー**: ダウンロードした `.p8` ファイル

### 4.4 Xcode プロジェクトの設定

1. Xcode でプロジェクトを開く
2. プロジェクトナビゲーターで `PropertyAlertApp` を選択
3. 「Signing & Capabilities」タブを開く
4. 「+ Capability」をクリック
5. 「Push Notifications」を追加
6. 「Background Modes」を追加し、「Remote notifications」にチェック

## 5. Android アプリの設定

### 5.1 Firebase に Android アプリを追加

1. Firebase Console → プロジェクト概要
2. 「アプリを追加」→ Android アイコンをクリック
3. 以下の情報を入力:
   - **Android パッケージ名**: `com.propertyalertapp`
   - **アプリのニックネーム** (任意): `Property Alert Android`
   - **デバッグ用の署名証明書 SHA-1** (任意): 後で追加可能
4. 「アプリを登録」をクリック

### 5.2 google-services.json のダウンロード

1. `google-services.json` をダウンロード
2. 以下の場所に配置:
   ```
   mobile/android/app/google-services.json
   ```

### 5.3 Android プロジェクトの設定

#### build.gradle (プロジェクトレベル)

`mobile/android/build.gradle` に以下を追加:

```gradle
buildscript {
    dependencies {
        // ... 既存の依存関係
        classpath 'com.google.gms:google-services:4.4.0'
    }
}
```

#### build.gradle (アプリレベル)

`mobile/android/app/build.gradle` の最後に追加:

```gradle
apply plugin: 'com.google.gms.google-services'
```

#### AndroidManifest.xml

`mobile/android/app/src/main/AndroidManifest.xml` に以下を追加（既に含まれている場合があります）:

```xml
<manifest>
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />

    <application>
        <!-- 既存の設定 -->

        <!-- Firebase Messaging Service -->
        <service
            android:name=".MyFirebaseMessagingService"
            android:exported="false">
            <intent-filter>
                <action android:name="com.google.firebase.MESSAGING_EVENT" />
            </intent-filter>
        </service>
    </application>
</manifest>
```

## 6. 動作確認

### 6.1 バックエンドの確認

バックエンドを起動し、以下のログが表示されることを確認:

```
✓ Firebase Admin SDK initialized
```

エラーが表示される場合:
- `firebase-admin-key.json` のパスが正しいか確認
- JSONファイルの内容が破損していないか確認

### 6.2 モバイルアプリの確認

#### iOS

```bash
cd mobile
npx react-native run-ios
```

アプリ起動時に通知許可ダイアログが表示されます。「許可」を選択してください。

#### Android

```bash
cd mobile
npx react-native run-android
```

Android 13以降では、通知許可ダイアログが表示されます。

### 6.3 デバイストークンの確認

アプリのログに以下のようなメッセージが表示されることを確認:

```
デバイストークン: ey...
✓ デバイス登録成功
```

### 6.4 テスト通知の送信

Firebase Consoleから手動で通知を送信してテスト:

1. Firebase Console → 「Messaging」
2. 「最初のキャンペーンを作成」→ 「Firebase Notification メッセージ」
3. 通知のタイトルと本文を入力
4. 「テストメッセージを送信」をクリック
5. デバイストークンを貼り付けて送信

## 7. トラブルシューティング

### バックエンドでFirebaseが初期化できない

**症状:**
```
Firebase初期化エラー: ...
⚠ Firebase設定が見つかりません。プッシュ通知は無効です。
```

**解決方法:**
1. `firebase-admin-key.json` が存在するか確認
2. `.env` の `FIREBASE_PRIVATE_KEY_PATH` が正しいか確認
3. JSONファイルのフォーマットが正しいか確認

### iOS で通知が届かない

**確認事項:**
1. APNs認証キーが正しくアップロードされているか
2. Xcode で Push Notifications が有効か
3. デバイスで通知が許可されているか
4. 開発用証明書でビルドしているか（App Store証明書では開発時に通知が届かない場合があります）

### Android で通知が届かない

**確認事項:**
1. `google-services.json` が正しい場所にあるか
2. パッケージ名が一致しているか
3. Google Play開発者サービスがインストールされているか（エミュレータの場合）
4. 通知が許可されているか（設定アプリで確認）

### デバイストークンが取得できない

**確認事項:**
1. インターネット接続があるか
2. Firebase の初期化が完了しているか
3. 通知許可が与えられているか

## 8. セキュリティのベストプラクティス

### 機密情報の管理

1. **firebase-admin-key.json** は絶対にGitにコミットしない
2. 本番環境では環境変数や秘密管理サービスを使用
3. サービスアカウントキーは定期的にローテーション

### アクセス制御

1. Firebase Console でプロジェクトメンバーを最小限に
2. サービスアカウントには必要最小限の権限のみ付与

## 9. 本番環境への移行

### 本番用の設定

1. 別のFirebaseプロジェクトを作成（本番用）
2. 本番用のサービスアカウントキーを生成
3. iOS: App Store用の証明書とプロビジョニングプロファイル
4. Android: リリース用のキーストアで署名

### 環境の分離

開発・ステージング・本番で別々のFirebaseプロジェクトを使用することを推奨します。

## サポート

Firebase関連の問題が解決しない場合:
1. [Firebase ドキュメント](https://firebase.google.com/docs)
2. [Stack Overflow](https://stackoverflow.com/questions/tagged/firebase)
3. プロジェクトのGitHub Issues

---

これでFirebaseのセットアップは完了です！
