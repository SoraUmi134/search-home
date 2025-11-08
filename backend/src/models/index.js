const User = require('./User');
const MonitoredSite = require('./MonitoredSite');
const Property = require('./Property');
const Notification = require('./Notification');

// リレーションシップの定義
User.hasMany(MonitoredSite, { foreignKey: 'userId', as: 'monitoredSites' });
MonitoredSite.belongsTo(User, { foreignKey: 'userId', as: 'user' });

MonitoredSite.hasMany(Property, { foreignKey: 'monitoredSiteId', as: 'properties' });
Property.belongsTo(MonitoredSite, { foreignKey: 'monitoredSiteId', as: 'monitoredSite' });

User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

Property.hasMany(Notification, { foreignKey: 'propertyId', as: 'notifications' });
Notification.belongsTo(Property, { foreignKey: 'propertyId', as: 'property' });

module.exports = {
  User,
  MonitoredSite,
  Property,
  Notification
};
