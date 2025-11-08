import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid, Alert } from 'react-native';
import { registerDevice, saveUserId } from './api';

export const requestUserPermission = async () => {
  if (Platform.OS === 'android' && Platform.Version >= 33) {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }

  const authStatus = await messaging().requestPermission();
  const enabled =
    authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
    authStatus === messaging.AuthorizationStatus.PROVISIONAL;

  return enabled;
};

export const getDeviceToken = async () => {
  try {
    const token = await messaging().getToken();
    console.log('デバイストークン:', token);
    return token;
  } catch (error) {
    console.error('デバイストークン取得エラー:', error);
    return null;
  }
};

export const setupNotifications = async () => {
  const hasPermission = await requestUserPermission();

  if (!hasPermission) {
    Alert.alert(
      '通知の許可が必要です',
      '新着物件の通知を受け取るには、通知の許可が必要です。',
    );
    return null;
  }

  const deviceToken = await getDeviceToken();

  if (deviceToken) {
    try {
      const deviceType = Platform.OS === 'ios' ? 'ios' : 'android';
      const result = await registerDevice(deviceToken, deviceType);

      if (result.success) {
        await saveUserId(result.user.id);
        console.log('✓ デバイス登録成功');
        return result.user.id;
      }
    } catch (error) {
      console.error('デバイス登録エラー:', error);
    }
  }

  return null;
};

// フォアグラウンド通知リスナー
export const onForegroundMessage = (handler) => {
  return messaging().onMessage(async (remoteMessage) => {
    console.log('フォアグラウンド通知:', remoteMessage);
    if (handler) {
      handler(remoteMessage);
    }
  });
};

// バックグラウンド通知ハンドラー
messaging().setBackgroundMessageHandler(async (remoteMessage) => {
  console.log('バックグラウンド通知:', remoteMessage);
});

// 通知タップ時のハンドラー
export const onNotificationOpenedApp = (handler) => {
  messaging().onNotificationOpenedApp((remoteMessage) => {
    console.log('通知タップ（バックグラウンド）:', remoteMessage);
    if (handler) {
      handler(remoteMessage);
    }
  });

  messaging()
    .getInitialNotification()
    .then((remoteMessage) => {
      if (remoteMessage) {
        console.log('通知タップ（終了状態）:', remoteMessage);
        if (handler) {
          handler(remoteMessage);
        }
      }
    });
};
