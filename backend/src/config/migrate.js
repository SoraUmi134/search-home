const sequelize = require('./database');
const models = require('../models');

async function migrate() {
  try {
    console.log('データベース接続をテスト中...');
    await sequelize.authenticate();
    console.log('✓ データベース接続成功');

    console.log('テーブルを作成中...');
    await sequelize.sync({ force: false });
    console.log('✓ テーブル作成完了');

    console.log('\nマイグレーション完了！');
    process.exit(0);
  } catch (error) {
    console.error('マイグレーションエラー:', error);
    process.exit(1);
  }
}

migrate();
