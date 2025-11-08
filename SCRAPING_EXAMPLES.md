# スクレイピング設定例

このドキュメントでは、様々な不動産サイトでスクレイピング設定を行う際の参考例を示します。

**重要な注意事項:**
- 実際のサイトでスクレイピングを行う前に、必ず利用規約とrobots.txtを確認してください
- サイトの構造は頻繁に変更されるため、セレクタは定期的に確認・更新が必要です
- サーバーに負荷をかけないよう、適切な間隔（5分以上推奨）でアクセスしてください
- 個人利用の範囲内で使用してください

## セレクタの見つけ方

### Chrome開発者ツールを使った方法

1. 監視したいページをChromeで開く
2. 物件リストの任意の要素を右クリック → 「検証」
3. 開発者ツールでHTML構造を確認
4. コンソールで以下のコマンドでセレクタをテスト:

```javascript
// リストアイテムが正しく取得できるか確認
document.querySelectorAll('.your-list-selector')

// 各要素から情報が取得できるか確認
document.querySelector('.your-list-selector .title').textContent
```

## 一般的なパターン

### パターン1: シンプルなリスト構造

```
サイト構造例:
<div class="property-list">
  <div class="property-card">
    <a href="/property/12345">
      <img src="image.jpg" class="property-image">
      <h3 class="property-title">物件名</h3>
      <p class="property-price">10万円</p>
      <p class="property-location">東京都渋谷区</p>
    </a>
  </div>
  ...
</div>
```

**設定:**
- リストセレクタ: `.property-card`
- タイトルセレクタ: `.property-title`
- 価格セレクタ: `.property-price`
- 場所セレクタ: `.property-location`
- 画像セレクタ: `.property-image`
- URLセレクタ: `a`

### パターン2: テーブル形式

```
サイト構造例:
<table class="property-table">
  <tr class="property-row">
    <td class="property-name">物件名</td>
    <td class="property-rent">8万円</td>
    <td class="property-area">渋谷区</td>
  </tr>
  ...
</table>
```

**設定:**
- リストセレクタ: `.property-row`
- タイトルセレクタ: `.property-name`
- 価格セレクタ: `.property-rent`
- 場所セレクタ: `.property-area`

### パターン3: data属性を使用

```
サイト構造例:
<div class="listings">
  <article class="listing" data-id="12345">
    <div class="listing-info">
      <h4>物件タイトル</h4>
      <span class="rent">12万円</span>
    </div>
  </article>
  ...
</div>
```

**設定:**
- リストセレクタ: `.listing`
- IDセレクタ: `data-id` (data属性の場合)
- タイトルセレクタ: `h4`
- 価格セレクタ: `.rent`

## よくある問題と解決方法

### 1. 画像が相対URLで取得される

多くのサイトでは画像URLが相対パス（例: `/images/property.jpg`）で記載されています。
システムは自動的に絶対URLに変換しますので、セレクタのみ正しく設定してください。

### 2. 価格に不要な文字が含まれる

「月額 10万円」のようなテキストがそのまま取得されます。
現在のバージョンではそのまま表示されますが、必要に応じてバックエンドで整形することも可能です。

### 3. 複数のクラスを持つ要素

```html
<div class="card property-card featured">
```

このような場合、`.property-card` のように1つのクラスだけを指定すれば動作します。

### 4. 動的に読み込まれるコンテンツ

JavaScriptで動的に読み込まれるサイトの場合、`requiresScroll` オプションが必要な場合があります。
現在はAPIからは設定できませんが、データベースで直接 `scrapingConfig` に追加できます:

```json
{
  "listSelector": ".property-item",
  "itemSelectors": {...},
  "requiresScroll": true
}
```

## 実際のサイトでの設定手順

### ステップ1: サイトの構造を確認

1. 監視したいページをブラウザで開く
2. 開発者ツール（F12）を開く
3. 物件リストの構造を確認

### ステップ2: セレクタをテスト

開発者ツールのコンソールで:

```javascript
// リストアイテム数を確認
document.querySelectorAll('あなたのリストセレクタ').length

// 最初のアイテムのタイトルを確認
document.querySelector('あなたのリストセレクタ あなたのタイトルセレクタ').textContent
```

### ステップ3: アプリに設定を追加

確認したセレクタをアプリの「サイトを追加」画面に入力します。

### ステップ4: 動作確認

バックエンドのログで正しくスクレイピングできているか確認します。

## セレクタの優先順位

セレクタは以下の優先順位で選択することをお勧めします:

1. **ID**: `#property-list` (最も確実ですが、リスト向けには使えないことが多い)
2. **特定のクラス**: `.property-item` (多くの場合これで十分)
3. **要素 + クラス**: `div.property` (より具体的)
4. **階層セレクタ**: `.list > .item` (構造が複雑な場合)

## デバッグのコツ

### ログの確認

バックエンドのログを見ると、以下のような情報が表示されます:

```
チェック中: テストサイト (https://example.com/properties)
5件の物件を発見
✓ テストサイト: 2件の新着物件
```

「0件の物件を発見」と表示される場合、セレクタが正しくない可能性があります。

### よくあるミス

1. セレクタのタイポ（スペルミス）
2. リストセレクタが親要素を指している（`.property-list` ではなく `.property-item`）
3. 子要素のセレクタが絶対パスになっている

## サンプル設定集

### 例1: カード型レイアウト

```
リストセレクタ: .property-card
タイトルセレクタ: .card-title
価格セレクタ: .price-value
場所セレクタ: .location-text
画像セレクタ: img.property-img
URLセレクタ: a.card-link
```

### 例2: リスト型レイアウト

```
リストセレクタ: li.property-item
タイトルセレクタ: h3
価格セレクタ: .rent
場所セレクタ: .address
画像セレクタ: .thumbnail img
URLセレクタ: a
```

### 例3: グリッド型レイアウト

```
リストセレクタ: .grid-item
タイトルセレクタ: .item-name
価格セレクタ: .item-price
場所セレクタ: .item-location
画像セレクタ: .item-image
URLセレクタ: .item-link
```

## まとめ

- セレクタは必ずブラウザの開発者ツールで確認してからアプリに設定する
- シンプルなセレクタから試し、動かない場合により具体的にする
- サイトの構造は変更される可能性があるため、定期的に確認する
- 困った時はバックエンドのログを確認する

ご質問や問題がある場合は、GitHubのIssuesでお知らせください。
