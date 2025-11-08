const BaseScraper = require('./BaseScraper');

class GenericScraper extends BaseScraper {
  /**
   * 汎用スクレイパー
   * config: {
   *   listSelector: 物件リストアイテムのセレクタ,
   *   itemSelectors: {
   *     id: ID抽出セレクタまたは属性,
   *     title: タイトルセレクタ,
   *     price: 価格セレクタ,
   *     location: 場所セレクタ,
   *     imageUrl: 画像セレクタ,
   *     propertyUrl: 物件URLセレクタ,
   *     description: 説明セレクタ (optional)
   *   },
   *   requiresScroll: スクロールが必要か
   * }
   */
  async scrape(url) {
    const $ = await this.fetchPage(url);
    const properties = [];

    const listItems = $(this.config.listSelector);

    listItems.each((index, element) => {
      try {
        const $item = $(element);

        // IDの抽出（data属性から、またはURLから）
        let externalId;
        if (this.config.itemSelectors.id) {
          if (this.config.itemSelectors.id.startsWith('data-')) {
            externalId = $item.attr(this.config.itemSelectors.id.replace('data-', ''));
          } else {
            externalId = this.extractText($, this.config.itemSelectors.id);
          }
        } else {
          // IDが指定されていない場合、URLから抽出を試みる
          const itemUrl = this.extractAttribute($item, this.config.itemSelectors.propertyUrl, 'href');
          externalId = this.extractIdFromUrl(itemUrl) || `item-${index}`;
        }

        const property = {
          externalId: externalId,
          title: this.extractText($item, this.config.itemSelectors.title),
          price: this.extractText($item, this.config.itemSelectors.price),
          location: this.extractText($item, this.config.itemSelectors.location),
          description: this.config.itemSelectors.description
            ? this.extractText($item, this.config.itemSelectors.description)
            : '',
          imageUrl: this.resolveUrl(
            url,
            this.extractAttribute($item, this.config.itemSelectors.imageUrl, 'src')
          ),
          propertyUrl: this.resolveUrl(
            url,
            this.extractAttribute($item, this.config.itemSelectors.propertyUrl, 'href')
          ),
          metadata: {}
        };

        // タイトルが空の場合はスキップ
        if (!property.title) {
          return;
        }

        properties.push(property);
      } catch (error) {
        console.error(`アイテム ${index} の抽出エラー:`, error.message);
      }
    });

    return properties;
  }

  // URLからIDを抽出するヘルパー
  extractIdFromUrl(url) {
    if (!url) return null;

    // パターン1: /property/12345 のような形式
    const match1 = url.match(/\/(\d+)\/?$/);
    if (match1) return match1[1];

    // パターン2: ?id=12345 のような形式
    const match2 = url.match(/[?&]id=([^&]+)/);
    if (match2) return match2[1];

    // パターン3: URLの最後のパス部分
    const match3 = url.match(/\/([^\/]+)\/?$/);
    if (match3) return match3[1];

    return null;
  }
}

module.exports = GenericScraper;
