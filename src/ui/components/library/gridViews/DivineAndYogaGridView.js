import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import DashboardBtn from '../DashboardBtn';
import {
  RELATION_TO_DIVINE_CATEGORIES,
  YOGA_CATEGORIES,
  YOGA_THEMES
} from '../libraryConstants';
import { styles, ROW_PALETTE } from './categoryGridStyles';

export default function DivineAndYogaGridView({ exploreView, onSelectQuality }) {
  const rowPalette = ROW_PALETTE;

  if (exploreView === 'relation_to_divine') {
    const mainCat = RELATION_TO_DIVINE_CATEGORIES[0];
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={{ marginBottom: 16 }}>
          <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>{mainCat.title}</Text>
          {mainCat.subsections.map((sub, sIdx) => {
            const borderColor = sub.theme?.borderColor || '#D97706';
            return (
              <View key={sIdx} style={[styles.groupedCardBox, { backgroundColor: '#131C2A', borderColor, borderWidth: 1.5, marginBottom: 14 }]}>
                {!!sub.title && (
                  <View style={[styles.groupedCardHeader, { borderBottomColor: borderColor }]}>
                    <Text style={styles.groupedCardTitle}>{sub.title}</Text>
                  </View>
                )}
                <View style={styles.groupedCardBody}>
                  {sub.attributes.map((attribute, aIdx) => {
                    const rowColor = rowPalette[(sIdx * 3 + aIdx) % rowPalette.length];
                    return (
                      <TouchableOpacity
                        key={attribute}
                        style={[styles.groupedRowItem, aIdx < sub.attributes.length - 1 && styles.groupedRowBorder]}
                        onPress={() => onSelectQuality(attribute)}
                        activeOpacity={0.7}
                      >
                        <Text style={[styles.groupedRowText, { color: rowColor.text }]}>{attribute}</Text>
                        <Text style={[styles.groupedRowArrow, { color: rowColor.arrow }]}>➔</Text>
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

  if (exploreView === 'union_with_divine') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionHeader}>UNION WITH THE DIVINE</Text>
        <View style={styles.grid}>
          {YOGA_CATEGORIES[0].attributes.map(attr => (
            <DashboardBtn 
              key={attr} 
              title={attr} 
              onPress={() => onSelectQuality(attr)} 
              color="#ECC94B" 
            />
          ))}
        </View>
      </ScrollView>
    );
  }

  if (exploreView === 'yoga') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {YOGA_CATEGORIES.map((cat, cIdx) => (
          <View key={cIdx} style={{ marginBottom: 16 }}>
            <Text style={[styles.sectionHeader, { marginTop: cIdx === 0 ? 12 : 20, marginBottom: 12 }]}>{cat.title}</Text>
            {cat.subsections ? (
              cat.subsections.map((sub, sIdx) => {
                const borderColor = sub.theme?.borderColor || '#D97706';
                return (
                  <View key={sIdx} style={[styles.groupedCardBox, { backgroundColor: '#131C2A', borderColor, borderWidth: 1.5, marginBottom: 14 }]}>
                    {!!sub.title && (
                      <View style={[styles.groupedCardHeader, { borderBottomColor: borderColor }]}>
                        <Text style={styles.groupedCardTitle}>{sub.title}</Text>
                      </View>
                    )}
                    <View style={styles.groupedCardBody}>
                      {sub.attributes.map((attribute, aIdx) => {
                        const rowColor = rowPalette[(sIdx * 3 + aIdx) % rowPalette.length];
                        return (
                          <TouchableOpacity
                            key={attribute}
                            style={[styles.groupedRowItem, aIdx < sub.attributes.length - 1 && styles.groupedRowBorder]}
                            onPress={() => onSelectQuality(attribute)}
                            activeOpacity={0.7}
                          >
                            <Text style={[styles.groupedRowText, { color: rowColor.text }]}>{attribute}</Text>
                            <Text style={[styles.groupedRowArrow, { color: rowColor.arrow }]}>➔</Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>
                  </View>
                );
              })
            ) : (
              <View style={styles.twoColGrid}>
                {cat.attributes.map(attr => {
                  const theme = YOGA_THEMES[attr] || { bgColor: '#1f2937', borderColor: '#4FD1C5', textColor: '#F3F4F6', borderWidth: 1.5 };
                  return (
                    <TouchableOpacity 
                      key={attr} 
                      style={[
                        styles.twoColBtn, 
                        { 
                          backgroundColor: theme.bgColor, 
                          borderColor: theme.borderColor, 
                          borderWidth: theme.borderWidth 
                        }
                      ]} 
                      onPress={() => onSelectQuality(attr)}
                      activeOpacity={0.7}
                    >
                      <Text style={[styles.twoColBtnText, { color: theme.textColor }]}>{attr}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
          </View>
        ))}
      </ScrollView>
    );
  }

  return null;
}
