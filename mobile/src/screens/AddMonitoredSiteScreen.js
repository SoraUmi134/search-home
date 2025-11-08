import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { addMonitoredSite, getUserId } from '../services/api';

const AddMonitoredSiteScreen = ({ navigation }) => {
  const [siteName, setSiteName] = useState('');
  const [url, setUrl] = useState('');
  const [listSelector, setListSelector] = useState('');
  const [titleSelector, setTitleSelector] = useState('');
  const [priceSelector, setPriceSelector] = useState('');
  const [locationSelector, setLocationSelector] = useState('');
  const [imageSelector, setImageSelector] = useState('');
  const [urlSelector, setUrlSelector] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!siteName || !url || !listSelector || !titleSelector) {
      Alert.alert('エラー', '必須項目を入力してください');
      return;
    }

    setLoading(true);

    try {
      const userId = await getUserId();
      if (!userId) {
        Alert.alert('エラー', 'ユーザーIDが見つかりません');
        return;
      }

      const siteData = {
        userId,
        siteName,
        url,
        scrapingConfig: {
          listSelector,
          itemSelectors: {
            title: titleSelector,
            price: priceSelector || null,
            location: locationSelector || null,
            imageUrl: imageSelector || null,
            propertyUrl: urlSelector || 'a',
          },
        },
        checkIntervalMinutes: 5,
      };

      await addMonitoredSite(siteData);

      Alert.alert('成功', '監視サイトを追加しました', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error) {
      console.error('追加エラー:', error);
      Alert.alert('エラー', 'サイトの追加に失敗しました');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>基本情報</Text>

        <Text style={styles.label}>
          サイト名 <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="例: SUUMO 東京駅周辺"
          value={siteName}
          onChangeText={setSiteName}
        />

        <Text style={styles.label}>
          監視URL <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="https://..."
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>スクレイピング設定</Text>
        <Text style={styles.helpText}>
          物件情報を抽出するためのCSSセレクタを設定してください
        </Text>

        <Text style={styles.label}>
          物件リストセレクタ <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="例: .property-item"
          value={listSelector}
          onChangeText={setListSelector}
          autoCapitalize="none"
        />

        <Text style={styles.label}>
          タイトルセレクタ <Text style={styles.required}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          placeholder="例: .property-title"
          value={titleSelector}
          onChangeText={setTitleSelector}
          autoCapitalize="none"
        />

        <Text style={styles.label}>価格セレクタ</Text>
        <TextInput
          style={styles.input}
          placeholder="例: .property-price"
          value={priceSelector}
          onChangeText={setPriceSelector}
          autoCapitalize="none"
        />

        <Text style={styles.label}>場所セレクタ</Text>
        <TextInput
          style={styles.input}
          placeholder="例: .property-location"
          value={locationSelector}
          onChangeText={setLocationSelector}
          autoCapitalize="none"
        />

        <Text style={styles.label}>画像セレクタ</Text>
        <TextInput
          style={styles.input}
          placeholder="例: img.property-image"
          value={imageSelector}
          onChangeText={setImageSelector}
          autoCapitalize="none"
        />

        <Text style={styles.label}>物件URLセレクタ</Text>
        <TextInput
          style={styles.input}
          placeholder="例: a.property-link (デフォルト: a)"
          value={urlSelector}
          onChangeText={setUrlSelector}
          autoCapitalize="none"
        />
      </View>

      <TouchableOpacity
        style={[styles.submitButton, loading && styles.submitButtonDisabled]}
        onPress={handleSubmit}
        disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.submitButtonText}>追加</Text>
        )}
      </TouchableOpacity>

      <View style={styles.bottomPadding} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  helpText: {
    fontSize: 13,
    color: '#666',
    marginBottom: 15,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginTop: 12,
    marginBottom: 6,
  },
  required: {
    color: '#FF3B30',
  },
  input: {
    backgroundColor: '#f9f9f9',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    margin: 15,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  bottomPadding: {
    height: 30,
  },
});

export default AddMonitoredSiteScreen;
