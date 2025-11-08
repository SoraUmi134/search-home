const { MonitoredSite, Property } = require('../models');

// 監視サイト一覧取得
async function getMonitoredSites(req, res) {
  try {
    const { userId } = req.params;

    const sites = await MonitoredSite.findAll({
      where: { userId },
      include: [{
        model: Property,
        as: 'properties',
        limit: 5,
        order: [['discoveredAt', 'DESC']]
      }],
      order: [['createdAt', 'DESC']]
    });

    return res.status(200).json({ sites });
  } catch (error) {
    console.error('監視サイト取得エラー:', error);
    return res.status(500).json({
      error: '監視サイトの取得に失敗しました'
    });
  }
}

// 監視サイト追加
async function addMonitoredSite(req, res) {
  try {
    const { userId, url, siteName, searchFilters, scrapingConfig, checkIntervalMinutes } = req.body;

    if (!userId || !url || !siteName || !scrapingConfig) {
      return res.status(400).json({
        error: 'userId, url, siteName, scrapingConfigは必須です'
      });
    }

    // scrapingConfigの検証
    if (!scrapingConfig.listSelector || !scrapingConfig.itemSelectors) {
      return res.status(400).json({
        error: 'scrapingConfigにlistSelectorとitemSelectorsが必要です'
      });
    }

    const site = await MonitoredSite.create({
      userId,
      url,
      siteName,
      searchFilters: searchFilters || {},
      scrapingConfig,
      checkIntervalMinutes: checkIntervalMinutes || 5
    });

    return res.status(201).json({
      success: true,
      site
    });
  } catch (error) {
    console.error('監視サイト追加エラー:', error);
    return res.status(500).json({
      error: '監視サイトの追加に失敗しました'
    });
  }
}

// 監視サイト更新
async function updateMonitoredSite(req, res) {
  try {
    const { siteId } = req.params;
    const updates = req.body;

    const site = await MonitoredSite.findByPk(siteId);

    if (!site) {
      return res.status(404).json({ error: '監視サイトが見つかりません' });
    }

    await site.update(updates);

    return res.status(200).json({
      success: true,
      site
    });
  } catch (error) {
    console.error('監視サイト更新エラー:', error);
    return res.status(500).json({
      error: '監視サイトの更新に失敗しました'
    });
  }
}

// 監視サイト削除
async function deleteMonitoredSite(req, res) {
  try {
    const { siteId } = req.params;

    const site = await MonitoredSite.findByPk(siteId);

    if (!site) {
      return res.status(404).json({ error: '監視サイトが見つかりません' });
    }

    await site.destroy();

    return res.status(200).json({
      success: true,
      message: '監視サイトを削除しました'
    });
  } catch (error) {
    console.error('監視サイト削除エラー:', error);
    return res.status(500).json({
      error: '監視サイトの削除に失敗しました'
    });
  }
}

module.exports = {
  getMonitoredSites,
  addMonitoredSite,
  updateMonitoredSite,
  deleteMonitoredSite
};
