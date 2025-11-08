import React, { useEffect } from 'react';
import { Alert } from 'react-native';
import AppNavigator from './src/navigation/AppNavigator';
import {
  setupNotifications,
  onForegroundMessage,
  onNotificationOpenedApp,
} from './src/services/notifications';

function App() {
  useEffect(() => {
    // 通知のセットアップ
    setupNotifications();

    // フォアグラウンド通知リスナー
    const unsubscribeForeground = onForegroundMessage((remoteMessage) => {
      Alert.alert(
        remoteMessage.notification?.title || '新着通知',
        remoteMessage.notification?.body || '',
        [{ text: 'OK' }],
      );
    });

    // 通知タップリスナー
    onNotificationOpenedApp((remoteMessage) => {
      console.log('通知からアプリ起動:', remoteMessage);
      // ここで特定の画面に遷移するなどの処理が可能
    });

    return () => {
      if (unsubscribeForeground) {
        unsubscribeForeground();
      }
    };
  }, []);

  return <AppNavigator />;
}

export default App;
