const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('dotenv').config();

const sequelize = require('./config/database');
const { initializeFirebase } = require('./config/firebase');
const routes = require('./routes');
const { startScheduler } = require('./jobs/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェア
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// ルーティング
app.use('/api', routes);

// エラーハンドリング
app.use((err, req, res, next) => {
  console.error('エラー:', err);
  res.status(500).json({
    error: 'サーバーエラーが発生しました',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// サーバー起動
async function start() {
  try {
    // データベース接続確認
    await sequelize.authenticate();
    console.log('✓ データベース接続成功');

    // Firebase初期化
    initializeFirebase();

    // サーバー起動
    app.listen(PORT, () => {
      console.log(`✓ サーバー起動: http://localhost:${PORT}`);
      console.log(`環境: ${process.env.NODE_ENV || 'development'}`);

      // スケジューラー起動
      startScheduler();
    });
  } catch (error) {
    console.error('起動エラー:', error);
    process.exit(1);
  }
}

start();
