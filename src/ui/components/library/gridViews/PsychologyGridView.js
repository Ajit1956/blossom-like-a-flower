import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import DashboardBtn from '../DashboardBtn';
import { HUMAN_PSYCHOLOGY_CATEGORIES, HUMAN_PSYCHOLOGY_MAIN_GROUPS } from '../libraryConstants';
import { styles, ROW_PALETTE } from './categoryGridStyles';

export default function PsychologyGridView({
  selectedPsychologyCategory,
  onSelectPsychologyCategory,
  onSelectQuality
}) {
  const rowPalette = ROW_PALETTE;

  if (!selectedPsychologyCategory) {
    let itemIdxCounter = 0;
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>HUMAN PSYCHOLOGY</Text>
        {HUMAN_PSYCHOLOGY_MAIN_GROUPS.map((group, gIdx) => (
          <View key={gIdx} style={styles.groupedCardBox}>
            <View style={styles.groupedCardBody}>
              {group.items.map((item, iIdx) => {
                const rowColor = rowPalette[itemIdxCounter % rowPalette.length];
                itemIdxCounter++;
                return (
                  <TouchableOpacity
                    key={item.categoryKey}
                    style={[
                      styles.groupedRowItem,
                      iIdx < group.items.length - 1 && styles.groupedRowBorder
                    ]}
                    onPress={() => onSelectPsychologyCategory(item.categoryKey)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.groupedRowText, { color: rowColor.text }]}>{item.label}</Text>
                    <Text style={[styles.groupedRowArrow, { color: rowColor.arrow }]}>➔</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        ))}
      </ScrollView>
    );
  }

  const currentCategory = HUMAN_PSYCHOLOGY_CATEGORIES.find(
    c => (c?.title || '').toLowerCase() === String(selectedPsychologyCategory || '').toLowerCase()
  );
  const displayCategoryTitle = currentCategory?.title || selectedPsychologyCategory;

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {!!displayCategoryTitle && (
        <Text style={[styles.sectionHeader, { marginTop: 12, marginBottom: 12 }]}>
          {displayCategoryTitle.toUpperCase()}
        </Text>
      )}
      {currentCategory?.subsections ? (
        currentCategory.subsections.map((sub, sIdx) => {
          const isLighterBox = selectedPsychologyCategory === 'Emotions';
          const borderColor = sub.theme?.borderColor || '#D97706';
          const boxStyle = isLighterBox
            ? { backgroundColor: '#1A2636', borderColor: borderColor, borderWidth: 1.5, marginBottom: 14 }
            : { backgroundColor: '#131C2A', borderColor: borderColor, borderWidth: 1.5, marginBottom: 14 };
          const headerStyle = isLighterBox
            ? { backgroundColor: '#0F172A', borderBottomColor: borderColor }
            : { borderBottomColor: borderColor };

          return (
            <View key={sIdx} style={[styles.groupedCardBox, boxStyle]}>
              {!!sub.title && (
                <View style={[styles.groupedCardHeader, headerStyle]}>
                  <Text style={styles.groupedCardTitle}>{sub.title}</Text>
                </View>
              )}
              <View style={styles.groupedCardBody}>
                {sub.attributes.map((attribute, aIdx) => {
                  const rowColor = rowPalette[(sIdx * 3 + aIdx) % rowPalette.length];
                  return (
                    <TouchableOpacity
                      key={attribute}
                      style={[
                        styles.groupedRowItem,
                        aIdx < sub.attributes.length - 1 && styles.groupedRowBorder
                      ]}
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
        <View>
          <View style={styles.grid}>
            {currentCategory?.attributes?.map(attribute => (
              <DashboardBtn 
                key={attribute} 
                title={attribute} 
                onPress={() => onSelectQuality(attribute)} 
                color="#38BDF8" 
              />
            ))}
          </View>
        </View>
      )}
    </ScrollView>
  );
}
