import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  Alert,
  Switch,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {
  getMonitoredSites,
  getUserId,
  deleteMonitoredSite,
  updateMonitoredSite,
} from '../services/api';

const MonitoredSitesScreen = ({ navigation }) => {
  const [sites, setSites] = useState([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadSites = async () => {
    try {
      const userId = await getUserId();
      if (!userId) {
        console.warn('ユーザーIDが見つかりません');
        return;
      }

      const data = await getMonitoredSites(userId);
      setSites(data);
    } catch (error) {
      console.error('監視サイト取得エラー:', error);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      loadSites();
    });

    return unsubscribe;
  }, [navigation]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadSites();
  }, []);

  const handleToggleActive = async (site) => {
    try {
      await updateMonitoredSite(site.id, { isActive: !site.isActive });
      loadSites();
    } catch (error) {
      console.error('監視状態更新エラー:', error);
      Alert.alert('エラー', '監視状態の更新に失敗しました');
    }
  };

  const handleDelete = (site) => {
    Alert.alert(
      '監視サイトを削除',
      `${site.siteName}の監視を停止しますか？`,
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            try {
              await deleteMonitoredSite(site.id);
              loadSites();
            } catch (error) {
              console.error('削除エラー:', error);
              Alert.alert('エラー', '削除に失敗しました');
            }
          },
        },
      ],
    );
  };

  const renderSiteItem = ({ item }) => (
    <View style={styles.siteCard}>
      <View style={styles.siteHeader}>
        <View style={styles.siteInfo}>
          <Text style={styles.siteName}>{item.siteName}</Text>
          <Text style={styles.siteUrl} numberOfLines={1}>
            {item.url}
          </Text>
          {item.lastCheckedAt && (
            <Text style={styles.lastChecked}>
              最終チェック: {new Date(item.lastCheckedAt).toLocaleString('ja-JP')}
            </Text>
          )}
        </View>
        <View style={styles.siteActions}>
          <Switch
            value={item.isActive}
            onValueChange={() => handleToggleActive(item)}
            trackColor={{ false: '#ddd', true: '#007AFF' }}
          />
        </View>
      </View>

      <View style={styles.siteFooter}>
        <Text style={styles.propertyCount}>
          発見済み: {item.properties?.length || 0}件
        </Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => handleDelete(item)}>
          <Icon name="delete" size={20} color="#FF3B30" />
          <Text style={styles.deleteText}>削除</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      {sites.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Icon name="monitor" size={64} color="#ccc" />
          <Text style={styles.emptyText}>監視中のサイトがありません</Text>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => navigation.navigate('AddMonitoredSite')}>
            <Text style={styles.addButtonText}>サイトを追加</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={sites}
            renderItem={renderSiteItem}
            keyExtractor={(item) => item.id}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
            }
            contentContainerStyle={styles.listContainer}
          />
          <TouchableOpacity
            style={styles.fab}
            onPress={() => navigation.navigate('AddMonitoredSite')}>
            <Icon name="add" size={24} color="#fff" />
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  emptyText: {
    fontSize: 16,
    color: '#999',
    marginVertical: 20,
  },
  listContainer: {
    padding: 10,
  },
  siteCard: {
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 15,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  siteHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  siteInfo: {
    flex: 1,
    marginRight: 10,
  },
  siteName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  siteUrl: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  lastChecked: {
    fontSize: 11,
    color: '#999',
  },
  siteActions: {
    justifyContent: 'center',
  },
  siteFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 10,
  },
  propertyCount: {
    fontSize: 14,
    color: '#666',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteText: {
    fontSize: 14,
    color: '#FF3B30',
    marginLeft: 4,
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 25,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
});

export default MonitoredSitesScreen;
