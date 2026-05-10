import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, TextInput, TouchableOpacity, Image, ActivityIndicator, RefreshControl } from 'react-native';
import { api, type Property } from '../../services/api';
import { Ionicons } from '@expo/vector-icons';

const COLORS = {
  primaryDark: '#1a1a2e',
  accentBlue: '#4361ee',
  textPrimary: '#1a1a2e',
  textSecondary: '#6b7280',
  bgWhite: '#ffffff',
  bgLight: '#f8f9fa',
  border: '#e5e7eb',
};

export default function CatalogScreen({ navigation }: { navigation: any }) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [city, setCity] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      const params: Record<string, string> = { size: '20' };
      if (searchQuery) params.search = searchQuery;
      if (city) params.city = city;
      if (propertyType) params.property_type = propertyType;
      if (minPrice) params.min_price = minPrice;
      if (maxPrice) params.max_price = maxPrice;

      const data = await api.getProperties(params);
      if (data && Array.isArray(data.items)) {
        setProperties(data.items);
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadProperties();
  };

  const handleSearch = () => {
    setLoading(true);
    loadProperties();
  };

  const resetFilters = () => {
    setSearchQuery('');
    setCity('');
    setPropertyType('');
    setMinPrice('');
    setMaxPrice('');
    setLoading(true);
    setTimeout(loadProperties, 0);
  };

  const getMainPhoto = (property: Property) => {
    if (property.media && property.media.length > 0) {
      const mainPhoto = property.media.find(m => m.is_main === true);
      return mainPhoto ? mainPhoto.file_path : property.media[0].file_path;
    }
    return null;
  };

  const renderProperty = ({ item }: { item: Property }) => {
    const photoUrl = getMainPhoto(item);
    
    return (
      <TouchableOpacity 
        style={styles.card} 
        onPress={() => navigation.navigate('details', { propertyId: item.property_id })}
      >
        <View style={styles.imageContainer}>
          {photoUrl ? (
            <Image 
              source={{ uri: photoUrl }} 
              style={styles.image}
              resizeMode="cover"
            />
          ) : (
            <View style={styles.noImage}>
              <Ionicons name="image-outline" size={40} color={COLORS.textSecondary} />
              <Text style={styles.noImageText}>Нет фото</Text>
            </View>
          )}
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.property_type}</Text>
          </View>
        </View>
        
        <View style={styles.cardBody}>
          <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
          <View style={styles.addressRow}>
            <Ionicons name="location-outline" size={14} color={COLORS.textSecondary} />
            <Text style={styles.address} numberOfLines={1}>{item.city}, {item.address}</Text>
          </View>
          
          <View style={styles.metaRow}>
            {item.rooms && (
              <View style={styles.metaItem}>
                <Ionicons name="bed-outline" size={14} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{item.rooms} комн.</Text>
              </View>
            )}
            <View style={styles.metaItem}>
              <Ionicons name="resize-outline" size={14} color={COLORS.textSecondary} />
              <Text style={styles.metaText}>{item.area} м²</Text>
            </View>
            {item.floor && (
              <View style={styles.metaItem}>
                <Ionicons name="layers-outline" size={14} color={COLORS.textSecondary} />
                <Text style={styles.metaText}>{item.floor}/{item.total_floors} эт.</Text>
              </View>
            )}
          </View>
          
          <Text style={styles.price}>{Number(item.price).toLocaleString('ru-RU')} ₽/мес</Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && properties.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.accentBlue} />
        <Text style={styles.loadingText}>Загрузка...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Каталог недвижимости</Text>
        <Text style={styles.headerSubtitle}>Найдено {properties.length} объявлений</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <View style={styles.searchInput}>
          <Ionicons name="search-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Поиск по названию или адресу..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
          />
        </View>
        <TouchableOpacity 
          style={[styles.filterButton, showFilters && styles.filterButtonActive]} 
          onPress={() => setShowFilters(!showFilters)}
        >
          <Ionicons name="filter-outline" size={18} color={showFilters ? '#fff' : COLORS.textSecondary} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Найти</Text>
        </TouchableOpacity>
      </View>

      {/* Filters Panel */}
      {showFilters && (
        <View style={styles.filtersPanel}>
          <View style={styles.filtersGrid}>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>Город</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="Москва"
                value={city}
                onChangeText={setCity}
              />
            </View>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>Тип</Text>
              <View style={styles.selectContainer}>
                <TouchableOpacity style={styles.selectButton} onPress={() => {}}>
                  <Text style={styles.selectText}>{propertyType || 'Все'}</Text>
                  <Ionicons name="chevron-down-outline" size={16} color={COLORS.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>Цена от</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="0"
                keyboardType="numeric"
                value={minPrice}
                onChangeText={setMinPrice}
              />
            </View>
            <View style={styles.filterItem}>
              <Text style={styles.filterLabel}>Цена до</Text>
              <TextInput
                style={styles.filterInput}
                placeholder="999999"
                keyboardType="numeric"
                value={maxPrice}
                onChangeText={setMaxPrice}
              />
            </View>
          </View>
          <View style={styles.filterActions}>
            <TouchableOpacity style={styles.applyButton} onPress={handleSearch}>
              <Text style={styles.applyButtonText}>Применить</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.resetButton} onPress={resetFilters}>
              <Ionicons name="close-outline" size={16} color={COLORS.textSecondary} />
              <Text style={styles.resetButtonText}>Сбросить</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Properties List */}
      <FlatList
        data={properties}
        renderItem={renderProperty}
        keyExtractor={(item) => item.property_id.toString()}
        numColumns={1}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.accentBlue]} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="search-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.emptyText}>Объявления не найдены</Text>
            <TouchableOpacity style={styles.resetButtonSmall} onPress={resetFilters}>
              <Text style={styles.resetButtonTextSmall}>Сбросить фильтры</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgLight,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.textSecondary,
    fontSize: 16,
  },
  header: {
    padding: 16,
    backgroundColor: COLORS.bgWhite,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  searchBar: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: COLORS.bgWhite,
    gap: 8,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: COLORS.bgLight,
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  filterButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    backgroundColor: COLORS.bgLight,
  },
  filterButtonActive: {
    backgroundColor: COLORS.primaryDark,
    borderColor: COLORS.primaryDark,
  },
  searchButton: {
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  searchButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  filtersPanel: {
    backgroundColor: COLORS.bgWhite,
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  filtersGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 12,
  },
  filterItem: {
    flex: 1,
    minWidth: '45%',
    gap: 6,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: COLORS.textPrimary,
  },
  filterInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  selectContainer: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },
  selectButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  selectText: {
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  filterActions: {
    flexDirection: 'row',
    gap: 8,
  },
  applyButton: {
    flex: 1,
    backgroundColor: COLORS.primaryDark,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  applyButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  resetButton: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    borderRadius: 8,
    gap: 6,
  },
  resetButtonText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  listContent: {
    padding: 12,
  },
  card: {
    backgroundColor: COLORS.bgWhite,
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  imageContainer: {
    height: 200,
    backgroundColor: COLORS.bgLight,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  noImage: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  noImageText: {
    marginTop: 8,
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  badge: {
    position: 'absolute',
    top: 12,
    left: 12,
    backgroundColor: 'rgba(26, 26, 46, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  cardBody: {
    padding: 14,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  addressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  address: {
    fontSize: 13,
    color: COLORS.textSecondary,
    flex: 1,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    marginTop: 12,
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  resetButtonSmall: {
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },
  resetButtonTextSmall: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
});
