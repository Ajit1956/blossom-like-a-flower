import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Platform, Keyboard, TouchableWithoutFeedback } from 'react-native';
import FlowerImage from './FlowerImage';
import { formatFlowerName } from './textUtils';

export default function ResultList({ 
  results, 
  searchQuery, 
  onSelectFlower, 
  errorMessage, 
  hideCount = true,
  showFlowerId = false 
}) {
  const renderItem = ({ item, index }) => {
    const formattedMothersName = formatFlowerName(item.mothers_name);
    const paddedId = item.id ? String(item.id).padStart(3, '0') : '';
    const displayName = (showFlowerId && paddedId)
      ? `${paddedId} - ${formattedMothersName}`
      : formattedMothersName;

    return (
      <View>
        {item.section_title && (typeof item.section_title !== 'string' || !String(item.section_title).toLowerCase().includes('letter')) && (
          <View style={styles.sectionBanner}>
            <Text style={styles.sectionBannerText} numberOfLines={1}>{item.section_title}</Text>
          </View>
        )}
        <TouchableOpacity 
          style={styles.card} 
          onPress={() => {
            Keyboard.dismiss();
            onSelectFlower(item);
          }}
          activeOpacity={0.7}
        >
          <FlowerImage 
            flower={item} 
            style={styles.thumbnail} 
            contentFit="cover" 
            priority={index < 8 ? 'high' : 'normal'}
            recyclingKey={String(item.id || index)}
          />
          <View style={styles.cardInfo}>
            <Text style={styles.mothersName} numberOfLines={1}>
              {displayName}
            </Text>
            <Text style={[styles.botanicalName, item.edible_crop_name && { color: '#38BDF8', fontWeight: '600', fontStyle: 'normal' }]} numberOfLines={1}>
              {item.edible_crop_name || item.botanical_name}
            </Text>
            {!item.edible_crop_name && (
              <Text style={styles.commonName} numberOfLines={1}>
                {Array.isArray(item.common_names) 
                  ? item.common_names.filter(Boolean).map(x => typeof x === 'object' ? (x.name || '') : String(x)).join(', ') 
                  : (typeof (item.common_names || item.common_name) === 'string' ? (item.common_names || item.common_name) : '')}
              </Text>
            )}
          </View>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {!hideCount && results && results.length > 0 && (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <Text style={styles.resultsCountText}>
            Flowers - {results.length}
          </Text>
        </TouchableWithoutFeedback>
      )}
      <FlatList
        data={results}
        keyExtractor={(item, index) => item && item.id ? `${item.id}-${index}` : index.toString()}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, { flexGrow: 1 }]}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={8}
        maxToRenderPerBatch={6}
        windowSize={5}
        removeClippedSubviews={Platform.OS !== 'web'}
        ListEmptyComponent={
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={{ flex: 1, minHeight: 180, justifyContent: 'center', alignItems: 'center' }}>
              {errorMessage ? (
                <Text style={styles.emptyText}>{errorMessage}</Text>
              ) : (searchQuery && searchQuery.length > 0) ? (
                <Text style={styles.emptyText}>No flowers found matching "{searchQuery}"</Text>
              ) : (
                <Text style={styles.emptyText}>Start typing to search our flower database.</Text>
              )}
            </View>
          </TouchableWithoutFeedback>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  resultsCountText: {
    color: '#FFD700',
    fontSize: Platform.OS === 'android' ? 16.5 : 14,
    fontWeight: '600',
    marginBottom: 8,
    marginLeft: 4,
    includeFontPadding: false,
  },
  listContent: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#2d3748',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
  },
  thumbnail: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginRight: 16,
  },
  placeholderThumbnail: {
    backgroundColor: '#4a5568',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#a0aec0',
    fontSize: 10,
    includeFontPadding: false,
  },
  cardInfo: {
    flex: 1,
  },
  mothersName: {
    color: '#FFD700',
    fontSize: Platform.OS === 'android' ? 18.5 : 16,
    fontWeight: '700',
    marginBottom: 4,
    includeFontPadding: false,
  },
  botanicalName: {
    color: '#e2e8f0',
    fontSize: Platform.OS === 'android' ? 15 : 13,
    fontStyle: 'italic',
    marginBottom: 2,
    includeFontPadding: false,
  },
  commonName: {
    color: '#a0aec0',
    fontSize: Platform.OS === 'android' ? 14 : 12,
    includeFontPadding: false,
  },
  emptyText: {
    color: '#a0aec0',
    textAlign: 'center',
    marginTop: 40,
    fontSize: Platform.OS === 'android' ? 17 : 15,
    includeFontPadding: false,
  },
  sectionBanner: {
    marginTop: 20,
    marginBottom: 10,
    paddingVertical: 9,
    paddingHorizontal: 14,
    backgroundColor: '#1E293B',
    borderRadius: 8,
  },
  sectionBannerText: {
    color: '#4ADE80',
    fontSize: Platform.OS === 'android' ? 15.5 : 13.5,
    fontWeight: '700',
    letterSpacing: 0.6,
    includeFontPadding: false,
  },
});
