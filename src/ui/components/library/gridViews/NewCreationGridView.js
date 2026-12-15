import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { NEW_CREATION_SUBSECTIONS } from '../libraryConstants';
import { styles } from './categoryGridStyles';

export default function NewCreationGridView({ onSelectQuality }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.twoColGrid}>
        {NEW_CREATION_SUBSECTIONS.map(sub => (
          <TouchableOpacity 
            key={sub.label} 
            style={[
              styles.plantTypeBtn,
              {
                backgroundColor: sub.bgColor || '#1f2937',
                borderColor: sub.borderColor || '#4FD1C5',
                width: '100%',
                marginBottom: 12,
                minHeight: 56,
                paddingHorizontal: 16
              }
            ]} 
            onPress={() => onSelectQuality(sub.label)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconBadge, { borderColor: (sub.borderColor || '#4FD1C5') + '66' }]}>
              <Text style={styles.iconEmoji}>{sub.icon}</Text>
            </View>
            <Text style={[styles.plantTypeBtnText, { color: sub.color || '#F3F4F6' }]} numberOfLines={1}>
              {sub.label} ({sub.count})
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}
