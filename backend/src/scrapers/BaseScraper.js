const puppeteer = require('puppeteer');
const cheerio = require('cheerio');

class BaseScraper {
  constructor(config) {
    this.config = config;
    this.browser = null;
  }

  async initialize() {
    if (!this.browser) {
      this.browser = await puppeteer.launch({
        headless: 'new',
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }

  async fetchPage(url) {
    await this.initialize();
    const page = await this.browser.newPage();

    // User Agentを設定
    await page.setUserAgent(
      process.env.USER_AGENT ||
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    );

    try {
      await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });

      // 設定されていればスクロール（動的コンテンツ読み込み用）
      if (this.config.requiresScroll) {
        await this.autoScroll(page);
      }

      const content = await page.content();
      return cheerio.load(content);
    } finally {
      await page.close();
    }
  }

  async autoScroll(page) {
    await page.evaluate(async () => {
      await new Promise((resolve) => {
        let totalHeight = 0;
        const distance = 100;
        const timer = setInterval(() => {
          const scrollHeight = document.body.scrollHeight;
          window.scrollBy(0, distance);
          totalHeight += distance;

          if (totalHeight >= scrollHeight) {
            clearInterval(timer);
            resolve();
          }
        }, 100);
      });
    });
  }

  // 各サイト固有のスクレイピングロジック（サブクラスで実装）
  async scrape(url) {
    throw new Error('scrapeメソッドはサブクラスで実装してください');
  }

  // 共通のプロパティ抽出ヘルパー
  extractText($, selector, defaultValue = '') {
    try {
      return $(selector).first().text().trim() || defaultValue;
    } catch {
      return defaultValue;
    }
  }

  extractAttribute($, selector, attribute, defaultValue = '') {
    try {
      return $(selector).first().attr(attribute) || defaultValue;
    } catch {
      return defaultValue;
    }
  }

  // 相対URLを絶対URLに変換
  resolveUrl(baseUrl, relativeUrl) {
    if (!relativeUrl) return '';
    if (relativeUrl.startsWith('http')) return relativeUrl;

    try {
      const base = new URL(baseUrl);
      return new URL(relativeUrl, base.origin).href;
    } catch {
      return relativeUrl;
    }
  }
}

module.exports = BaseScraper;
