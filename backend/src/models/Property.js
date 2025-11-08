const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Property = sequelize.define('Property', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  monitoredSiteId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'monitored_sites',
      key: 'id'
    },
    field: 'monitored_site_id'
  },
  // 物件の一意識別子（サイト内でのID等）
  externalId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'external_id'
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  price: {
    type: DataTypes.STRING
  },
  location: {
    type: DataTypes.STRING
  },
  imageUrl: {
    type: DataTypes.STRING,
    field: 'image_url'
  },
  propertyUrl: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'property_url'
  },
  // スクレイピングで取得したその他の情報
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {}
  },
  discoveredAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
    field: 'discovered_at'
  },
  isAvailable: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_available'
  }
}, {
  tableName: 'properties',
  timestamps: true,
  underscored: true,
  indexes: [
    {
      unique: true,
      fields: ['monitored_site_id', 'external_id']
    }
  ]
});

module.exports = Property;
