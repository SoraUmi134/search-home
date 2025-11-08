const { Notification, Property } = require('../models');

// 通知一覧取得
async function getNotifications(req, res) {
  try {
    const { userId } = req.params;
    const { limit = 50, offset = 0 } = req.query;

    const notifications = await Notification.findAll({
      where: { userId },
      include: [{
        model: Property,
        as: 'property'
      }],
      order: [['sentAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    return res.status(200).json({ notifications });
  } catch (error) {
    console.error('通知取得エラー:', error);
    return res.status(500).json({
      error: '通知の取得に失敗しました'
    });
  }
}

// 通知既読更新
async function markAsRead(req, res) {
  try {
    const { notificationId } = req.params;

    const notification = await Notification.findByPk(notificationId);

    if (!notification) {
      return res.status(404).json({ error: '通知が見つかりません' });
    }

    await notification.update({ isRead: true });

    return res.status(200).json({
      success: true,
      notification
    });
  } catch (error) {
    console.error('通知既読更新エラー:', error);
    return res.status(500).json({
      error: '通知の更新に失敗しました'
    });
  }
}

// 全通知既読
async function markAllAsRead(req, res) {
  try {
    const { userId } = req.params;

    await Notification.update(
      { isRead: true },
      { where: { userId, isRead: false } }
    );

    return res.status(200).json({
      success: true,
      message: '全ての通知を既読にしました'
    });
  } catch (error) {
    console.error('全通知既読エラー:', error);
    return res.status(500).json({
      error: '通知の更新に失敗しました'
    });
  }
}

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
