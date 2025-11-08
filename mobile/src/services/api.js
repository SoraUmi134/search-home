import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 環境に応じてAPIベースURLを設定
const API_BASE_URL = __DEV__
  ? 'http://localhost:3000/api'
  : 'https://your-production-api.com/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ユーザーID保存・取得
export const saveUserId = async (userId) => {
  await AsyncStorage.setItem('userId', userId);
};

export const getUserId = async () => {
  return await AsyncStorage.getItem('userId');
};

// ユーザー登録・デバイス登録
export const registerDevice = async (deviceToken, deviceType) => {
  const response = await api.post('/users/register', {
    deviceToken,
    deviceType,
  });
  return response.data;
};

// 監視サイト関連
export const getMonitoredSites = async (userId) => {
  const response = await api.get(`/users/${userId}/monitored-sites`);
  return response.data.sites;
};

export const addMonitoredSite = async (siteData) => {
  const response = await api.post('/monitored-sites', siteData);
  return response.data.site;
};

export const updateMonitoredSite = async (siteId, updates) => {
  const response = await api.put(`/monitored-sites/${siteId}`, updates);
  return response.data.site;
};

export const deleteMonitoredSite = async (siteId) => {
  const response = await api.delete(`/monitored-sites/${siteId}`);
  return response.data;
};

// 物件関連
export const getProperties = async (userId, params = {}) => {
  const response = await api.get(`/users/${userId}/properties`, { params });
  return response.data.properties;
};

export const getPropertyDetail = async (propertyId) => {
  const response = await api.get(`/properties/${propertyId}`);
  return response.data.property;
};

export const getNewPropertiesCount = async (userId, since) => {
  const response = await api.get(`/users/${userId}/properties/new-count`, {
    params: { since },
  });
  return response.data.count;
};

// 通知関連
export const getNotifications = async (userId, params = {}) => {
  const response = await api.get(`/users/${userId}/notifications`, { params });
  return response.data.notifications;
};

export const markNotificationAsRead = async (notificationId) => {
  const response = await api.put(`/notifications/${notificationId}/read`);
  return response.data;
};

export const markAllNotificationsAsRead = async (userId) => {
  const response = await api.put(`/users/${userId}/notifications/read-all`);
  return response.data;
};

export default api;
