const { MonitoredSite, Property, User, Notification } = require('../models');
const GenericScraper = require('../scrapers/GenericScraper');
const { sendPushNotification } = require('../config/firebase');

class ScrapingService {
  async checkAllSites() {
    try {
      console.log('=== スクレイピング開始 ===');

      const sites = await MonitoredSite.findAll({
        where: { isActive: true },
        include: [{
          model: User,
          as: 'user',
          where: { isActive: true }
        }]
      });

      console.log(`チェック対象: ${sites.length}件のサイト`);

      for (const site of sites) {
        await this.checkSite(site);
      }

      console.log('=== スクレイピング完了 ===');
    } catch (error) {
      console.error('スクレイピングエラー:', error);
    }
  }

  async checkSite(site) {
    const scraper = new GenericScraper(site.scrapingConfig);

    try {
      console.log(`チェック中: ${site.siteName} (${site.url})`);

      const scrapedProperties = await scraper.scrape(site.url);

      console.log(`${scrapedProperties.length}件の物件を発見`);

      let newCount = 0;

      for (const propertyData of scrapedProperties) {
        const [property, created] = await Property.findOrCreate({
          where: {
            monitoredSiteId: site.id,
            externalId: propertyData.externalId
          },
          defaults: {
            ...propertyData,
            monitoredSiteId: site.id
          }
        });

        if (created) {
          newCount++;
          // 新着物件の通知を送信
          await this.sendNotification(site, property);
        }
      }

      // 最終チェック時刻を更新
      await site.update({ lastCheckedAt: new Date() });

      if (newCount > 0) {
        console.log(`✓ ${site.siteName}: ${newCount}件の新着物件`);
      }
    } catch (error) {
      console.error(`${site.siteName}のスクレイピングエラー:`, error.message);
    } finally {
      await scraper.close();
    }
  }

  async sendNotification(site, property) {
    try {
      const user = site.user;

      if (!user || !user.deviceToken) {
        console.warn('ユーザーまたはデバイストークンが見つかりません');
        return;
      }

      const title = `新着物件: ${site.siteName}`;
      const body = `${property.title} - ${property.price || '価格情報なし'}`;

      const result = await sendPushNotification(
        user.deviceToken,
        title,
        body,
        {
          propertyId: property.id,
          propertyUrl: property.propertyUrl,
          siteName: site.siteName
        }
      );

      // 通知履歴を保存
      await Notification.create({
        userId: user.id,
        propertyId: property.id,
        title,
        body,
        deliveryStatus: result.success ? 'sent' : 'failed'
      });

      if (result.success) {
        console.log(`✓ 通知送信: ${property.title}`);
      } else {
        console.error(`✗ 通知失敗: ${result.error}`);
      }
    } catch (error) {
      console.error('通知送信エラー:', error);
    }
  }
}

module.exports = new ScrapingService();
