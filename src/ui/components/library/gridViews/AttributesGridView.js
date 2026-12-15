import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import DashboardBtn from '../DashboardBtn';
import {
  PLANT_TYPE_OPTIONS,
  COLOR_ATTRIBUTE_OPTIONS,
  FRAGRANCE_OPTIONS,
  FLOWERING_SEASON_OPTIONS,
  BLOOM_TIME_OPTIONS
} from '../libraryConstants';
import { styles } from './categoryGridStyles';
import {
  getList,
  getColorCount,
  getFragranceCount,
  getSeasonCount,
  getBloomTimeCount
} from './attributeCountHelpers';

export default function AttributesGridView({
  exploreView,
  selectedAttributeCategory,
  selectedQuality,
  onSelectAttributeCategory,
  onSelectQuality,
  database,
  flowerScope = 'all',
  commonSet,
  localFlowerData
}) {
  if (exploreView === 'plant_type') {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>PLANT TYPE</Text>
        <Text style={styles.emptyText}>Plant Type classification will be available in an upcoming update.</Text>
      </View>
    );
  }

  if (!selectedAttributeCategory) {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionHeader}>ATTRIBUTES</Text>
        <View style={styles.twoColGrid}>
          <DashboardBtn title="Search by Plant Type" onPress={() => onSelectAttributeCategory('plant_type')} color="#38BDF8" />
          <DashboardBtn title="Search by Color" onPress={() => onSelectAttributeCategory('color')} color="#F687B3" />
          <DashboardBtn title="Fragrance" onPress={() => onSelectAttributeCategory('fragrance')} color="#FAF089" />
          <DashboardBtn title="Flowering Season" onPress={() => onSelectAttributeCategory('flowering_season')} color="#68D391" />
          <DashboardBtn title="Bloom time" onPress={() => onSelectAttributeCategory('bloom_time')} color="#ED8936" />
        </View>
      </ScrollView>
    );
  }

  const renderOptionList = (title, options, countGetter, isColor = false) => (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Text style={styles.sectionHeader}>{title}</Text>
      <View style={styles.twoColGrid}>
        {options.map(opt => {
          const label = opt.label || opt;
          const count = countGetter(label);
          if (isColor) {
            return (
              <TouchableOpacity
                key={label}
                style={[styles.twoColBtn, { backgroundColor: opt.bgColor || '#2D3748', borderColor: opt.borderColor || opt.color, borderWidth: 1.5 }]}
                onPress={() => onSelectQuality(label)}
                activeOpacity={0.7}
              >
                <Text style={[styles.twoColBtnText, { color: opt.textColor || opt.color, fontWeight: '700' }]}>
                  {label} {database ? `(${count})` : ''}
                </Text>
              </TouchableOpacity>
            );
          }
          return (
            <TouchableOpacity
              key={label}
              style={[styles.plantTypeBtn, { backgroundColor: opt.bgColor || '#1f2937', borderColor: opt.borderColor || '#4FD1C5' }]}
              onPress={() => onSelectQuality(label)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBadge, { borderColor: (opt.borderColor || '#4FD1C5') + '66' }]}>
                <Text style={styles.iconEmoji}>{opt.icon}</Text>
              </View>
              <Text style={[styles.plantTypeBtnText, { color: opt.color || '#F3F4F6' }]} numberOfLines={2}>
                {label} {database ? `(${count})` : ''}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </ScrollView>
  );

  if (selectedAttributeCategory === 'plant_type' && !selectedQuality) {
    return renderOptionList('SEARCH BY PLANT TYPE', PLANT_TYPE_OPTIONS, (label) => {
      const list = getList(database, localFlowerData);
      return Array.isArray(list) ? list.filter(f => {
        const fid = String(f.id || '').padStart(3, '0');
        if (flowerScope === 'common' && commonSet && !commonSet.has(fid)) return false;
        return (f.plant_type || '').trim().toLowerCase() === label.toLowerCase();
      }).length : 0;
    });
  }

  if (selectedAttributeCategory === 'color' && !selectedQuality) {
    return renderOptionList('SEARCH BY COLOR', COLOR_ATTRIBUTE_OPTIONS, (lbl) =>
      getColorCount(lbl, database, localFlowerData, flowerScope, commonSet), true);
  }
  if (selectedAttributeCategory === 'fragrance' && !selectedQuality) {
    return renderOptionList('SEARCH BY FRAGRANCE', FRAGRANCE_OPTIONS, (lbl) =>
      getFragranceCount(lbl, database, localFlowerData, flowerScope, commonSet));
  }
  if (selectedAttributeCategory === 'flowering_season' && !selectedQuality) {
    return renderOptionList('SEARCH BY FLOWERING SEASON', FLOWERING_SEASON_OPTIONS, (lbl) =>
      getSeasonCount(lbl, database, localFlowerData, flowerScope, commonSet));
  }
  if (selectedAttributeCategory === 'bloom_time' && !selectedQuality) {
    return renderOptionList('SEARCH BY BLOOM TIME', BLOOM_TIME_OPTIONS, (lbl) =>
      getBloomTimeCount(lbl, database, localFlowerData, flowerScope, commonSet));
  }

  return null;
}
