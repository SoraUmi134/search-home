import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const PropertyDetailScreen = ({ route }) => {
  const { property } = route.params;

  const handleOpenUrl = () => {
    if (property.propertyUrl) {
      Linking.openURL(property.propertyUrl);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {property.imageUrl && (
        <Image source={{ uri: property.imageUrl }} style={styles.mainImage} />
      )}

      <View style={styles.content}>
        <Text style={styles.title}>{property.title}</Text>

        <View style={styles.infoRow}>
          <Icon name="attach-money" size={20} color="#007AFF" />
          <Text style={styles.price}>{property.price || '価格未定'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="location-on" size={20} color="#007AFF" />
          <Text style={styles.location}>
            {property.location || '場所情報なし'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Icon name="access-time" size={20} color="#666" />
          <Text style={styles.discoveredAt}>
            発見日時: {new Date(property.discoveredAt).toLocaleString('ja-JP')}
          </Text>
        </View>

        {property.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>詳細</Text>
            <Text style={styles.description}>{property.description}</Text>
          </View>
        )}

        {property.metadata && Object.keys(property.metadata).length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>その他の情報</Text>
            {Object.entries(property.metadata).map(([key, value]) => (
              <View key={key} style={styles.metadataRow}>
                <Text style={styles.metadataKey}>{key}:</Text>
                <Text style={styles.metadataValue}>{String(value)}</Text>
              </View>
            ))}
          </View>
        )}

        <TouchableOpacity style={styles.openButton} onPress={handleOpenUrl}>
          <Icon name="open-in-new" size={20} color="#fff" />
          <Text style={styles.openButtonText}>元のサイトで開く</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  mainImage: {
    width: '100%',
    height: 250,
    backgroundColor: '#ddd',
  },
  content: {
    padding: 15,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  price: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginLeft: 8,
  },
  location: {
    fontSize: 16,
    color: '#666',
    marginLeft: 8,
  },
  discoveredAt: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  section: {
    marginTop: 20,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  metadataRow: {
    flexDirection: 'row',
    marginBottom: 6,
  },
  metadataKey: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginRight: 8,
  },
  metadataValue: {
    fontSize: 14,
    color: '#666',
    flex: 1,
  },
  openButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
    borderRadius: 10,
    marginTop: 20,
  },
  openButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
});

export default PropertyDetailScreen;
