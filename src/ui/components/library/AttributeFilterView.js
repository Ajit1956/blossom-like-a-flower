import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import {
  PLANT_TYPE_OPTIONS,
  COLOR_ATTRIBUTE_OPTIONS,
  FRAGRANCE_OPTIONS,
  FLOWERING_SEASON_OPTIONS,
  BLOOM_TIME_OPTIONS
} from './libraryConstants';
import localFlowerData from '../../../../assets/data/flower_data.json';
import { styles } from './attributeFilterStyles';
import AttributeChipGroup from './AttributeChipGroup';
import AttributeMatchingFlowersGrid from './AttributeMatchingFlowersGrid';

export default function AttributeFilterView({
  selectedAttributes = {},
  isFilterApplied = false,
  onApplyFilter,
  onToggleAttribute,
  onResetAll,
  matchingFlowers = [],
  flowerScope = 'all',
  onSelectFlower
}) {
  const activeCount = Object.values(selectedAttributes).filter(Boolean).length;
  const isCommon = flowerScope === 'common';

  const handleApply = () => {
    if (onApplyFilter) onApplyFilter(true);
  };

  const handleReset = () => {
    if (onApplyFilter) onApplyFilter(false);
    if (onResetAll) onResetAll();
  };

  const handleOptionToggle = (catKey, val) => {
    if (onApplyFilter) onApplyFilter(false);
    if (onToggleAttribute) onToggleAttribute(catKey, val);
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      nestedScrollEnabled={true}
      keyboardShouldPersistTaps="handled"
    >
      {isFilterApplied ? (
        <View style={styles.resultsOnlySection}>
          <AttributeMatchingFlowersGrid
            matchingFlowers={matchingFlowers}
            localFlowerData={localFlowerData}
            onSelectFlower={onSelectFlower}
          />
        </View>
      ) : (
        <View style={styles.filterControlsSection}>
          <View style={styles.headerRow}>
            <View style={styles.headerLeft}>
              <Text style={styles.mainTitle}>Attribute Filters</Text>
              <Text style={styles.secondaryTitle}>
                {isCommon ? 'COMMON FLOWERS - 225' : 'ALL FLOWERS - 898'}
              </Text>
            </View>

            <View style={styles.headerRight}>
              {activeCount > 0 && (
                <TouchableOpacity style={styles.resetBtn} onPress={handleReset} activeOpacity={0.7}>
                  <Text style={styles.resetBtnText}>Reset ({activeCount})</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          <AttributeChipGroup
            title="PLANT TYPE"
            categoryKey="plantType"
            options={PLANT_TYPE_OPTIONS}
            activeValue={selectedAttributes.plantType}
            onToggle={handleOptionToggle}
          />
          <AttributeChipGroup
            title="COLOR"
            categoryKey="color"
            options={COLOR_ATTRIBUTE_OPTIONS}
            activeValue={selectedAttributes.color}
            onToggle={handleOptionToggle}
          />
          <AttributeChipGroup
            title="FRAGRANCE"
            categoryKey="fragrance"
            options={FRAGRANCE_OPTIONS}
            activeValue={selectedAttributes.fragrance}
            onToggle={handleOptionToggle}
          />
          <AttributeChipGroup
            title="FLOWERING SEASON"
            categoryKey="season"
            options={FLOWERING_SEASON_OPTIONS}
            activeValue={selectedAttributes.season}
            onToggle={handleOptionToggle}
          />
          <AttributeChipGroup
            title="BLOOM TIME"
            categoryKey="bloomTime"
            options={BLOOM_TIME_OPTIONS}
            activeValue={selectedAttributes.bloomTime}
            onToggle={handleOptionToggle}
          />

          <View style={styles.actionContainer}>
            <TouchableOpacity
              style={[
                styles.applyBtn,
                activeCount === 0 && styles.applyBtnDisabled
              ]}
              onPress={handleApply}
              activeOpacity={0.8}
            >
              <Text style={styles.applyBtnIcon}>🔍</Text>
              <Text style={styles.applyBtnText}>Show Matching Flowers</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </ScrollView>
  );
}
