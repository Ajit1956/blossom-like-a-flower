import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { styles } from './attributeFilterStyles';

export default function AttributeChipGroup({
  title,
  categoryKey,
  options = [],
  activeValue,
  onToggle
}) {
  return (
    <View style={styles.categoryContainer}>
      <View style={styles.categoryHeaderRow}>
        <Text style={styles.categoryTitle}>{title}</Text>
        {activeValue ? (
          <>
            <Text style={styles.hyphenText}> - </Text>
            <Text style={styles.activeValueText} numberOfLines={1}>{activeValue}</Text>
          </>
        ) : null}
      </View>

      <View style={styles.chipWrapContainer}>
        {/* "Any" Option */}
        <TouchableOpacity
          style={[
            styles.chip,
            !activeValue && styles.activeChipAny
          ]}
          onPress={() => onToggle(categoryKey, null)}
          activeOpacity={0.7}
        >
          <Text style={[styles.chipText, !activeValue && styles.activeChipText]}>Any</Text>
        </TouchableOpacity>

        {/* Individual Options */}
        {options.map(opt => {
          const label = typeof opt === 'string' ? opt : opt.label;
          const icon = typeof opt === 'object' && opt.icon ? opt.icon : null;
          const optColor = typeof opt === 'object' && opt.color ? opt.color : '#CBD5E1';
          const isSelected = activeValue === label;

          return (
            <TouchableOpacity
              key={label}
              style={[
                styles.chip,
                isSelected && { backgroundColor: '#1E293B', borderColor: optColor, borderWidth: 1.5 }
              ]}
              onPress={() => onToggle(categoryKey, isSelected ? null : label)}
              activeOpacity={0.7}
            >
              {icon && <Text style={styles.chipIcon}>{icon}</Text>}
              <Text style={[
                styles.chipText,
                isSelected && { color: optColor, fontWeight: '700' }
              ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}
