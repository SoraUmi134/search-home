const { Property, MonitoredSite, Notification } = require('../models');
const { Op } = require('sequelize');

// 物件一覧取得
async function getProperties(req, res) {
  try {
    const { userId } = req.params;
    const { monitoredSiteId, limit = 50, offset = 0 } = req.query;

    const whereClause = {};

    if (monitoredSiteId) {
      whereClause.monitoredSiteId = monitoredSiteId;
    }

    const properties = await Property.findAll({
      where: whereClause,
      include: [{
        model: MonitoredSite,
        as: 'monitoredSite',
        where: { userId },
        required: true
      }],
      order: [['discoveredAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.status(200).json({ properties });
  } catch (error) {
    console.error('物件取得エラー:', error);
    return res.status(500).json({
      error: '物件の取得に失敗しました'
    });
  }
}

// 物件詳細取得
async function getPropertyDetail(req, res) {
  try {
    const { propertyId } = req.params;

    const property = await Property.findByPk(propertyId, {
      include: [{
        model: MonitoredSite,
        as: 'monitoredSite'
      }]
    });

    if (!property) {
      return res.status(404).json({ error: '物件が見つかりません' });
    }

    return res.status(200).json({ property });
  } catch (error) {
    console.error('物件詳細取得エラー:', error);
    return res.status(500).json({
      error: '物件詳細の取得に失敗しました'
    });
  }
}

// 新着物件数取得
async function getNewPropertiesCount(req, res) {
  try {
    const { userId } = req.params;
    const { since } = req.query;

    const whereClause = {};

    if (since) {
      whereClause.discoveredAt = {
        [Op.gte]: new Date(since)
      };
    }

    const count = await Property.count({
      where: whereClause,
      include: [{
        model: MonitoredSite,
        as: 'monitoredSite',
        where: { userId },
        required: true
      }]
    });

    return res.status(200).json({ count });
  } catch (error) {
    console.error('新着物件数取得エラー:', error);
    return res.status(500).json({
      error: '新着物件数の取得に失敗しました'
    });
  }
}

module.exports = {
  getProperties,
  getPropertyDetail,
  getNewPropertiesCount
};
