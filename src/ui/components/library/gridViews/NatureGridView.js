import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { NATURE_SUBSECTIONS, EDIBLE_FLORA_SUBSECTIONS } from '../libraryConstants';
import { styles } from './categoryGridStyles';

export default function NatureGridView({ selectedQuality, onSelectQuality }) {
  if (!selectedQuality) {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.twoColGrid}>
          {NATURE_SUBSECTIONS.map(sub => (
            <TouchableOpacity 
              key={sub.label} 
              style={[
                styles.plantTypeBtn,
                {
                  backgroundColor: sub.bgColor || '#1f2937',
                  borderColor: sub.borderColor || '#4FD1C5',
                  width: '100%',
                  marginBottom: 12,
                  minHeight: 64,
                  paddingHorizontal: 16,
                  gap: 12
                }
              ]} 
              onPress={() => onSelectQuality(sub.label)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBadge, { width: 36, height: 36, borderRadius: 10, borderColor: (sub.borderColor || '#4FD1C5') + '66' }]}>
                <Text style={[styles.iconEmoji, { fontSize: 20 }]}>{sub.icon}</Text>
              </View>
              <Text 
                style={[
                  styles.plantTypeBtnText, 
                  natureStyles.natureTitleText, 
                  { color: sub.color || '#F3F4F6' }
                ]} 
                numberOfLines={1}
              >
                {sub.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  if (selectedQuality === 'Edible Flora') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.twoColGrid}>
          {EDIBLE_FLORA_SUBSECTIONS.map(sub => (
            <TouchableOpacity 
              key={sub.label} 
              style={[
                styles.plantTypeBtn,
                {
                  backgroundColor: sub.bgColor || '#1f2937',
                  borderColor: sub.borderColor || '#38BDF8',
                  width: '100%',
                  marginBottom: 12,
                  minHeight: 60,
                  paddingHorizontal: 16,
                  gap: 12
                }
              ]} 
              onPress={() => onSelectQuality(sub.label)}
              activeOpacity={0.7}
            >
              <View style={[styles.iconBadge, { width: 36, height: 36, borderRadius: 10, borderColor: (sub.borderColor || '#38BDF8') + '66' }]}>
                <Text style={[styles.iconEmoji, { fontSize: 20 }]}>{sub.icon}</Text>
              </View>
              <Text 
                style={[
                  styles.plantTypeBtnText, 
                  natureStyles.edibleBtnText, 
                  { color: sub.color || '#F3F4F6' }
                ]} 
                numberOfLines={1}
              >
                {sub.label} ({sub.count})
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    );
  }

  return null;
}

const natureStyles = StyleSheet.create({
  natureTitleText: {
    fontSize: Platform.OS === 'android' ? 19 : 17,
    fontWeight: '700',
    flex: 1,
    includeFontPadding: false,
    letterSpacing: 0.3,
  },
  edibleBtnText: {
    fontSize: Platform.OS === 'android' ? 18 : 16,
    fontWeight: '700',
    flex: 1,
    includeFontPadding: false,
    letterSpacing: 0.2,
  },
});
