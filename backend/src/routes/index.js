const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const monitoredSiteController = require('../controllers/monitoredSiteController');
const propertyController = require('../controllers/propertyController');
const notificationController = require('../controllers/notificationController');

// ユーザー関連
router.post('/users/register', userController.registerDevice);
router.put('/users/:userId/deactivate', userController.deactivateDevice);

// 監視サイト関連
router.get('/users/:userId/monitored-sites', monitoredSiteController.getMonitoredSites);
router.post('/monitored-sites', monitoredSiteController.addMonitoredSite);
router.put('/monitored-sites/:siteId', monitoredSiteController.updateMonitoredSite);
router.delete('/monitored-sites/:siteId', monitoredSiteController.deleteMonitoredSite);

// 物件関連
router.get('/users/:userId/properties', propertyController.getProperties);
router.get('/properties/:propertyId', propertyController.getPropertyDetail);
router.get('/users/:userId/properties/new-count', propertyController.getNewPropertiesCount);

// 通知関連
router.get('/users/:userId/notifications', notificationController.getNotifications);
router.put('/notifications/:notificationId/read', notificationController.markAsRead);
router.put('/users/:userId/notifications/read-all', notificationController.markAllAsRead);

// ヘルスチェック
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
