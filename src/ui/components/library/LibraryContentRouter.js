import React from 'react';
import { View, Text, ActivityIndicator, Platform, Keyboard, TouchableWithoutFeedback } from 'react-native';
import LibraryDashboardView from './LibraryDashboardView';
import CommonNamesExplorerView from './CommonNamesExplorerView';
import CategoryGridView from './CategoryGridView';
import AttributeFilterView from './AttributeFilterView';
import ExploreInputs from '../ExploreInputs';
import ResultList from '../ResultList';
import { PARTS_OF_BEING_INSTRUMENTS } from './constants/planesAndPartsConstants';
import { styles } from './librarySearchStyles';

function formatDisplayQuality(quality) {
  if (!quality || typeof quality !== 'string') return '';
  if (quality === 'COMMON_FLOWERS') {
    return 'Common flowers';
  }
  if (quality === 'ALL_FLOWERS') {
    return 'All flowers';
  }
  if (quality.startsWith('LETTER_')) {
    return quality.replace('LETTER_', '');
  }
  if (quality.startsWith('COMMON_LETTER_')) {
    return quality.replace('COMMON_LETTER_', '');
  }
  if (quality.startsWith('ID_RANGE_')) {
    const parts = quality.replace('ID_RANGE_', '').split('_');
    if (parts.length === 2) {
      return `${parts[0]} to ${parts[1]}`;
    }
  }
  if (quality.startsWith('GENUS_')) {
    return quality.replace('GENUS_', '');
  }
  return quality;
}

export default function LibraryContentRouter({
  exploreView,
  dashboardMode,
  flowerScope,
  selectedQuality,
  selectedPsychologyCategory,
  selectedAttributeCategory,
  selectedGenusCategory,
  isGenusInternetMode = false,
  onToggleGenusInternetMode = null,
  selectedCommonName,
  commonNameFilter,
  selectedAttributes,
  isAttributeFilterApplied,
  matchingAttributeFlowers,
  database,
  allFlowerLetters,
  sortedGenusGroups,
  displayedCommonNames,
  qualityFilteredResults,
  results,
  activeQuery,
  isCustomQualityView,
  isApiSearching,
  apiSearchError,
  searchProps,
  onSelectCategory,
  onSelectPsychologyCategory,
  onSelectFlowerOfTheDay,
  onApplyAttributeFilter,
  onToggleAttribute,
  onResetAllAttributes,
  onSelectLanguage,
  onChangeCommonFilter,
  onSelectCommonName,
  onSelectAttributeCategory,
  onSelectGenusCategory,
  onSelectQuality,
  onSelectFlower
}) {
  if (exploreView === 'dashboard') {
    return (
      <LibraryDashboardView 
        mode={dashboardMode}
        onSelectCategory={onSelectCategory}
        onSelectPsychologyCategory={onSelectPsychologyCategory}
        onSelectFlowerOfTheDay={onSelectFlowerOfTheDay}
      />
    );
  }

  if (exploreView === 'attributes') {
    return (
      <AttributeFilterView
        selectedAttributes={selectedAttributes}
        isFilterApplied={isAttributeFilterApplied}
        onApplyFilter={onApplyAttributeFilter}
        onToggleAttribute={onToggleAttribute}
        onResetAll={onResetAllAttributes}
        matchingFlowers={matchingAttributeFlowers}
        flowerScope={flowerScope}
        onSelectFlower={onSelectFlower}
      />
    );
  }

  if (exploreView === 'common_languages' && !selectedCommonName) {
    return (
      <CommonNamesExplorerView
        selectedQuality={selectedQuality}
        flowerScope={flowerScope}
        onSelectLanguage={onSelectLanguage}
        displayedCommonNames={displayedCommonNames}
        commonNameFilter={commonNameFilter}
        onChangeFilter={onChangeCommonFilter}
        onSelectCommonName={onSelectCommonName}
      />
    );
  }

  const isCategoryGrid = (!selectedQuality && (
    exploreView === 'view_flowers' ||
    exploreView === 'twelve_qualities' ||
    exploreView === 'human_psychology' ||
    exploreView === 'positive_attributes' ||
    exploreView === 'human_difficulties' ||
    exploreView === 'higher_hemisphere' ||
    exploreView === 'lower_hemisphere' ||
    exploreView === 'parts_of_being' ||
    exploreView === 'human_being' ||
    exploreView === 'relation_to_divine' ||
    exploreView === 'union_with_divine' ||
    exploreView === 'yoga' ||
    exploreView === 'all' ||
    exploreView === 'genus' ||
    exploreView === 'plant_type' ||
    exploreView === 'attributes' ||
    exploreView === 'nature'
  )) || 
  (exploreView === 'view_flowers' && selectedQuality === 'ALL_FLOWERS') || 
  (exploreView === 'view_flowers' && selectedQuality === 'ID_RANGES') || 
  (exploreView === 'attributes' && !selectedQuality) || 
  (exploreView === 'genus' && !selectedQuality) || 
  (exploreView === 'nature' && selectedQuality === 'Edible Flora');

  if (isCategoryGrid) {
    return (
      <CategoryGridView
        exploreView={exploreView}
        selectedQuality={selectedQuality}
        selectedPsychologyCategory={selectedPsychologyCategory}
        selectedAttributeCategory={selectedAttributeCategory}
        selectedGenusCategory={selectedGenusCategory}
        onSelectPsychologyCategory={onSelectPsychologyCategory}
        onSelectAttributeCategory={onSelectAttributeCategory}
        onSelectGenusCategory={onSelectGenusCategory}
        onSelectQuality={onSelectQuality}
        allFlowerLetters={allFlowerLetters}
        sortedGenusGroups={sortedGenusGroups}
        database={database}
        flowerScope={flowerScope}
        isGenusInternetMode={isGenusInternetMode}
        onToggleGenusInternetMode={onToggleGenusInternetMode}
      />
    );
  }

  const showFlowerId = 
    (exploreView === 'id') ||
    (typeof selectedQuality === 'string' && selectedQuality.startsWith('ID_RANGE_')) ||
    (Boolean(searchProps?.idQuery && searchProps.idQuery.trim().length > 0));

  return (
    <View style={{ flex: 1 }}>
      {!isCustomQualityView && (
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={styles.searchFieldsContainer}>
            <ExploreInputs 
              idQuery={searchProps.idQuery} handleIdChange={searchProps.handleIdChange}
              commonQuery={searchProps.commonQuery} handleCommonChange={searchProps.handleCommonChange}
              mothersQuery={searchProps.mothersQuery} handleMothersChange={searchProps.handleMothersChange}
              localQuery={searchProps.localQuery} handleLocalChange={searchProps.handleLocalChange}
              colorQuery={searchProps.colorQuery} handleColorChange={searchProps.handleColorChange}
              showColorDropdown={searchProps.showColorDropdown} setShowColorDropdown={searchProps.setShowColorDropdown}
              isApiSearching={isApiSearching}
              handleSearch={searchProps.handleSearch}
              onSelectFlower={onSelectFlower}
              database={database}
              activeMode={'searchBy'}
              specificView={exploreView === 'attributes' && selectedQuality === 'color' ? 'color' : exploreView}
            />
          </View>
        </TouchableWithoutFeedback>
      )}

      {isApiSearching ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
          <Text style={styles.loadingText}>Searching database...</Text>
        </View>
      ) : (
        <>
          {selectedQuality && !selectedQuality.startsWith('LETTER_') && (
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: 12,
              paddingVertical: 8,
              marginBottom: 6,
              backgroundColor: 'rgba(0, 0, 0, 0.25)',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: 'rgba(255, 255, 255, 0.12)'
            }}>
              <Text style={{
                color: PARTS_OF_BEING_INSTRUMENTS.find(p => (p.title || '').toLowerCase() === (selectedQuality || '').toLowerCase())?.color || '#FFD700',
                fontSize: Platform.OS === 'android' ? 19 : 16,
                fontWeight: '700',
                letterSpacing: 0.5,
                includeFontPadding: false,
              }}>
                {formatDisplayQuality(selectedQuality)}
              </Text>
              {(exploreView === 'parts_of_being' || exploreView === 'human_being') && (
                <View style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                  paddingHorizontal: 10,
                  paddingVertical: 3,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: 'rgba(255, 255, 255, 0.15)'
                }}>
                  <Text style={{ color: '#E2E8F0', fontSize: Platform.OS === 'android' ? 14.5 : 13, fontWeight: '700', includeFontPadding: false }}>
                    Total Flowers: {isCustomQualityView ? (qualityFilteredResults ? qualityFilteredResults.length : 0) : (results ? results.length : 0)}
                  </Text>
                </View>
              )}
            </View>
          )}
          <ResultList 
            results={isCustomQualityView ? qualityFilteredResults : results}
            searchQuery={activeQuery}
            onSelectFlower={onSelectFlower}
            showFlowerId={showFlowerId}
            errorMessage={
              apiSearchError 
                ? "Error connecting to search API. Please try again." 
                : isCustomQualityView && qualityFilteredResults.length === 0
                ? (exploreView === 'divine_being' ? `No flowers found for "Aspects"` : `No flowers found for "${formatDisplayQuality(selectedQuality)}"`)
                : null
            }
          />
        </>
      )}
    </View>
  );
}
