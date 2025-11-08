const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const MonitoredSite = sequelize.define('MonitoredSite', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    },
    field: 'user_id'
  },
  url: {
    type: DataTypes.STRING,
    allowNull: false
  },
  siteName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'site_name'
  },
  // ユーザーが設定する検索条件（JSON形式）
  searchFilters: {
    type: DataTypes.JSONB,
    defaultValue: {},
    field: 'search_filters'
  },
  // スクレイピング設定（セレクタなど）
  scrapingConfig: {
    type: DataTypes.JSONB,
    allowNull: false,
    field: 'scraping_config'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  lastCheckedAt: {
    type: DataTypes.DATE,
    field: 'last_checked_at'
  },
  checkIntervalMinutes: {
    type: DataTypes.INTEGER,
    defaultValue: 5,
    field: 'check_interval_minutes'
  }
}, {
  tableName: 'monitored_sites',
  timestamps: true,
  underscored: true
});

module.exports = MonitoredSite;
