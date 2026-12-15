import React from 'react';
import { View, Text, ScrollView, Platform } from 'react-native';
import { COLOR_ATTRIBUTE_OPTIONS } from './libraryConstants';
import { styles } from './attributeFilterStyles';

export default function AttributeFilterBadges({ selectedAttributes = {}, count = 0, containerStyle }) {
  const selectedList = [];
  if (selectedAttributes.plantType) {
    selectedList.push({ val: selectedAttributes.plantType, icon: '🪴', color: '#34D399' });
  }
  if (selectedAttributes.color) {
    const colorOpt = COLOR_ATTRIBUTE_OPTIONS.find(c => c.label === selectedAttributes.color);
    selectedList.push({ 
      val: selectedAttributes.color, 
      icon: colorOpt?.icon || '🎨', 
      color: colorOpt?.color || '#FBBF24' 
    });
  }
  if (selectedAttributes.fragrance) {
    selectedList.push({ val: selectedAttributes.fragrance, icon: '🌸', color: '#F472B6' });
  }
  if (selectedAttributes.season) {
    selectedList.push({ val: selectedAttributes.season, icon: '🗓️', color: '#38BDF8' });
  }
  if (selectedAttributes.bloomTime) {
    selectedList.push({ val: selectedAttributes.bloomTime, icon: '☀️', color: '#F59E0B' });
  }

  return (
    <View style={[styles.singleLineHeaderRow, containerStyle, { width: '100%', flexDirection: 'row', alignItems: 'center' }]}>
      {/* Count Number Box (Fixed width, never squishes) */}
      <View style={[styles.countNumberBadge, { flexShrink: 0 }]}>
        <Text style={styles.countNumberText}>{count}</Text>
      </View>

      {/* Option Value Boxes in Single Horizontal Scroll Slider */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.badgesHorizontalScroll, { paddingRight: 20, alignItems: 'center' }]}
        style={{ flex: 1, minWidth: 0 }}
        nestedScrollEnabled={true}
        keyboardShouldPersistTaps="handled"
        bounces={true}
        overScrollMode="always"
      >
        {selectedList.length === 0 ? (
          <View style={[styles.compactBadge, { flexShrink: 0 }]}>
            <Text style={styles.compactBadgeVal}>All Attributes</Text>
          </View>
        ) : (
          selectedList.map((item, idx) => (
            <View key={`${item.val}-${idx}`} style={[styles.compactBadge, { borderColor: item.color, flexShrink: 0 }]}>
              {item.icon ? <Text style={styles.compactBadgeIcon}>{item.icon}</Text> : null}
              <Text style={[styles.compactBadgeVal, { color: item.color }]}>{item.val}</Text>
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}
