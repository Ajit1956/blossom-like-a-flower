import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { TWELVE_QUALITIES_GROUPS } from '../libraryConstants';
import { styles } from './categoryGridStyles';

export default function QualitiesGridView({ onSelectQuality }) {
  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={{ marginBottom: 16 }}>
        <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>TWELVE QUALITIES OF THE MOTHER</Text>
        {TWELVE_QUALITIES_GROUPS.map((group, gIdx) => {
          const borderColor = group.theme?.borderColor || '#D97706';
          return (
            <View key={gIdx} style={[styles.groupedCardBox, { backgroundColor: '#131C2A', borderColor: borderColor, borderWidth: 1.5, marginBottom: 14 }]}>
              <View style={styles.groupedCardBody}>
                {group.qualities.map((item, qIdx) => {
                  return (
                    <TouchableOpacity
                      key={item.name}
                      style={[
                        styles.groupedRowItem,
                        qIdx < group.qualities.length - 1 && styles.groupedRowBorder
                      ]}
                      onPress={() => onSelectQuality(item.name)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.groupedRowText, { color: item.color }]}>{item.name}</Text>
                      <Text style={[styles.groupedRowArrow, { color: item.color }]}>➔</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
