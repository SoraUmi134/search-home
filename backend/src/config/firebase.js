const admin = require('firebase-admin');
const path = require('path');
require('dotenv').config();

let firebaseApp = null;

function initializeFirebase() {
  if (firebaseApp) {
    return firebaseApp;
  }

  try {
    const serviceAccountPath = process.env.FIREBASE_PRIVATE_KEY_PATH ||
                                path.join(__dirname, '../../firebase-admin-key.json');

    const serviceAccount = require(serviceAccountPath);

    firebaseApp = admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID
    });

    console.log('✓ Firebase Admin SDK initialized');
    return firebaseApp;
  } catch (error) {
    console.error('Firebase初期化エラー:', error.message);
    console.warn('⚠ Firebase設定が見つかりません。プッシュ通知は無効です。');
    return null;
  }
}

async function sendPushNotification(deviceToken, title, body, data = {}) {
  if (!firebaseApp) {
    console.warn('Firebase未初期化のため通知をスキップ');
    return { success: false, error: 'Firebase not initialized' };
  }

  try {
    const message = {
      notification: {
        title,
        body
      },
      data,
      token: deviceToken
    };

    const response = await admin.messaging().send(message);
    console.log('✓ プッシュ通知送信成功:', response);
    return { success: true, response };
  } catch (error) {
    console.error('プッシュ通知送信エラー:', error);
    return { success: false, error: error.message };
  }
}

module.exports = {
  initializeFirebase,
  sendPushNotification
};
