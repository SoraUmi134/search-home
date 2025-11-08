const cron = require('node-cron');
const scrapingService = require('../services/scrapingService');

function startScheduler() {
  const intervalMinutes = process.env.SCRAPE_INTERVAL_MINUTES || 5;

  // cronの書式: 分 時 日 月 曜日
  // */5 * * * * = 5分ごと
  const cronExpression = `*/${intervalMinutes} * * * *`;

  console.log(`スケジューラー起動: ${intervalMinutes}分ごとにチェック`);

  cron.schedule(cronExpression, async () => {
    console.log(`\n[${new Date().toISOString()}] 定期チェック実行`);
    await scrapingService.checkAllSites();
  });

  // 起動時に1回実行
  console.log('初回チェックを実行中...');
  scrapingService.checkAllSites().then(() => {
    console.log('初回チェック完了');
  });
}

module.exports = { startScheduler };
