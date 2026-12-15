import React, { useState, useMemo, useEffect } from 'react';
import { View, KeyboardAvoidingView, Platform } from 'react-native';
import { Image } from 'expo-image';
import useFlowerSearch from './useFlowerSearch';
import useLibraryFilter from './library/useLibraryFilter';
import { filterMultiAttributes, COLOR_FAMILY_MAP } from './library/filters/attributesFilter';
import localFlowerData from '../../../assets/data/flower_data.json';
import indianCommonNames225 from '../../../assets/data/indian_common_names_225.json';
import { getCachedUserId, getOrCreateAnonymousId, trackFeatureAccess } from '../../config/api.js';
import { styles } from './library/librarySearchStyles';
import LibraryHeaderBar from './library/LibraryHeaderBar';
import LibraryContentRouter from './library/LibraryContentRouter';
import { handleLibraryBackNavigation } from './library/libraryNavigation';
import {
  buildCommonFlowerIdsSet,
  calculateFlowerOfTheDay,
  computeTopSectionTitle,
  isCustomQualityViewCheck,
  computeActiveColor,
  computeTotalFlowers
} from './library/librarySearchHelpers';

export default function LibrarySearchScreen({ database, dashboardMode = 'explore', onSelectFlower, onGoHome }) {
  const searchState = useFlowerSearch(database);
  const {
    idQuery, setIdQuery, commonQuery, setCommonQuery, mothersQuery, setMothersQuery,
    localQuery, setLocalQuery, colorQuery, setColorQuery, showColorDropdown, setShowColorDropdown,
    isApiSearching, apiSearchError, results, setApiResults,
    handleIdChange, handleCommonChange, handleMothersChange, handleLocalChange, handleColorChange, handleSearch
  } = searchState;

  const [exploreView, setExploreView] = useState('dashboard');
  const [flowerScope, setFlowerScope] = useState('all');
  const [selectedQuality, setSelectedQuality] = useState(null);
  const [selectedPsychologyCategory, setSelectedPsychologyCategory] = useState(null);
  const [selectedAttributeCategory, setSelectedAttributeCategory] = useState(null);
  const [selectedGenusCategory, setSelectedGenusCategory] = useState(null);
  const [selectedCommonName, setSelectedCommonName] = useState(null);
  const [commonNameFilter, setCommonNameFilter] = useState('');
  const [selectedAttributes, setSelectedAttributes] = useState({
    plantType: null, color: null, fragrance: null, season: null, bloomTime: null
  });
  const [isAttributeFilterApplied, setIsAttributeFilterApplied] = useState(false);
  const [isGenusInternetMode, setIsGenusInternetMode] = useState(false);

  const commonFlowerIdsSet = useMemo(() => buildCommonFlowerIdsSet(indianCommonNames225), []);

  const matchingAttributeFlowers = useMemo(() => {
    if (exploreView !== 'attributes') return [];
    const sourceDb = (database && database.length > 0) ? database : (localFlowerData || []);
    return filterMultiAttributes(sourceDb, selectedAttributes, flowerScope, commonFlowerIdsSet);
  }, [database, exploreView, selectedAttributes, flowerScope, commonFlowerIdsSet]);

  const handleSelectFlowerOfTheDay = async () => {
    trackFeatureAccess('flower_of_the_day');
    const uid = getCachedUserId() || await getOrCreateAnonymousId();
    const flower = calculateFlowerOfTheDay(database, localFlowerData, uid);
    if (flower && onSelectFlower) onSelectFlower(flower, { isFlowerOfTheDay: true });
  };

  const handleBackPress = () => {
    handleLibraryBackNavigation({
      selectedCommonName, selectedQuality, exploreView, flowerScope,
      selectedPsychologyCategory, selectedAttributeCategory, selectedGenusCategory,
      isAttributeFilterApplied, setSelectedCommonName, setSelectedQuality, setExploreView,
      setFlowerScope, setCommonNameFilter, setSelectedPsychologyCategory,
      setSelectedAttributeCategory, setSelectedGenusCategory, setIsAttributeFilterApplied,
      setSelectedAttributes,
      resetSearchQueries: () => {
        setIdQuery(''); setCommonQuery(''); setMothersQuery(''); setLocalQuery(''); setColorQuery('');
        setApiResults([]);
      },
      onGoHome
    });
  };

  const activeQuery = idQuery || commonQuery || mothersQuery || colorQuery || localQuery || selectedQuality;
  const isCustomQualityView = isCustomQualityViewCheck(exploreView, selectedQuality, selectedCommonName);

  const {
    allFlowerLetters, sortedGenusGroups, displayedCommonNames, qualityFilteredResults
  } = useLibraryFilter({
    database, exploreView, selectedQuality, selectedGenusCategory, selectedCommonName, commonNameFilter, flowerScope
  });

  useEffect(() => {
    const listToPrefetch = isCustomQualityView ? qualityFilteredResults : results;
    if (Array.isArray(listToPrefetch) && listToPrefetch.length > 0) {
      const urls = listToPrefetch.slice(0, 8).map(item => item?.image_url).filter(Boolean);
      if (urls.length > 0 && typeof Image?.prefetch === 'function') {
        try {
          Image.prefetch(urls);
        } catch (_) {}
      }
    }
  }, [isCustomQualityView, qualityFilteredResults, results]);

  const topSectionTitle = useMemo(
    () => computeTopSectionTitle(exploreView, dashboardMode, flowerScope, selectedQuality),
    [exploreView, dashboardMode, flowerScope, selectedQuality]
  );

  const activeColor = useMemo(() => computeActiveColor({
    selectedAttributeCategory,
    selectedQuality,
    selectedAttributes,
    colorQuery,
    colorFamilyMap: COLOR_FAMILY_MAP
  }), [selectedAttributeCategory, selectedQuality, selectedAttributes, colorQuery]);

  const isCommonNamesListView = exploreView === 'common_languages' && !selectedCommonName && (selectedQuality || flowerScope === 'all');

  const countLabel = useMemo(() => {
    if (isCommonNamesListView) {
      return 'Common names';
    }
    if (exploreView === 'genus' && !selectedQuality) {
      return 'Total Genus Groups';
    }
    if (selectedQuality && selectedQuality.startsWith('LETTER_')) {
      const letter = selectedQuality.replace('LETTER_', '');
      return `${letter} - Total Flowers`;
    }
    return 'Total Flowers';
  }, [isCommonNamesListView, exploreView, selectedQuality]);

  const totalFlowers = useMemo(() => {
    if (isCommonNamesListView) {
      return displayedCommonNames.length;
    }
    if (exploreView === 'genus' && !selectedQuality) {
      return sortedGenusGroups.length;
    }
    return computeTotalFlowers({
      exploreView,
      isAttributeFilterApplied,
      matchingAttributeFlowers,
      selectedQuality,
      isCustomQualityView,
      qualityFilteredResults,
      results,
      activeQuery
    });
  }, [
    isCommonNamesListView, displayedCommonNames,
    exploreView, isAttributeFilterApplied, matchingAttributeFlowers,
    selectedQuality, isCustomQualityView, qualityFilteredResults,
    results, activeQuery, sortedGenusGroups
  ]);

  const handleCategorySelect = (category, scope = 'all') => {
    setExploreView(category);
    setFlowerScope(scope);
    setSelectedGenusCategory(category === 'genus' ? scope : null);
    setSelectedAttributeCategory(null);
    setSelectedPsychologyCategory(null);
    setSelectedCommonName(null);
    setCommonNameFilter('');
    if (category === 'attributes') {
      setSelectedAttributes({ plantType: null, color: null, fragrance: null, season: null, bloomTime: null });
      setIsAttributeFilterApplied(false);
    }
    if (category === 'common_languages') {
      setSelectedQuality(scope === 'all' ? 'English' : null);
    } else if (category === 'view_flowers' && scope === 'common') {
      setSelectedQuality('COMMON_FLOWERS');
    } else {
      setSelectedQuality(null);
    }
  };

  return (
    <View style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
        <LibraryHeaderBar
          onBackPress={handleBackPress}
          onGoHome={onGoHome}
          topSectionTitle={topSectionTitle}
          dashboardMode={dashboardMode}
          activeColor={activeColor}
          totalFlowers={totalFlowers}
          countLabel={countLabel}
          exploreView={exploreView}
          isAttributeFilterApplied={isAttributeFilterApplied}
          selectedAttributes={selectedAttributes}
          isGenusInternetMode={isGenusInternetMode}
          onToggleGenusInternetMode={() => setIsGenusInternetMode(prev => !prev)}
        />
        <View style={styles.content}>
          <LibraryContentRouter
            exploreView={exploreView}
            dashboardMode={dashboardMode}
            flowerScope={flowerScope}
            selectedQuality={selectedQuality}
            isGenusInternetMode={isGenusInternetMode}
            onToggleGenusInternetMode={() => setIsGenusInternetMode(prev => !prev)}
            selectedPsychologyCategory={selectedPsychologyCategory}
            selectedAttributeCategory={selectedAttributeCategory}
            selectedGenusCategory={selectedGenusCategory}
            selectedCommonName={selectedCommonName}
            commonNameFilter={commonNameFilter}
            selectedAttributes={selectedAttributes}
            isAttributeFilterApplied={isAttributeFilterApplied}
            matchingAttributeFlowers={matchingAttributeFlowers}
            database={database}
            allFlowerLetters={allFlowerLetters}
            sortedGenusGroups={sortedGenusGroups}
            displayedCommonNames={displayedCommonNames}
            qualityFilteredResults={qualityFilteredResults}
            results={results}
            activeQuery={activeQuery}
            isCustomQualityView={isCustomQualityView}
            isApiSearching={isApiSearching}
            apiSearchError={apiSearchError}
            searchProps={{
              idQuery, commonQuery, mothersQuery, localQuery, colorQuery,
              handleIdChange, handleCommonChange, handleMothersChange, handleLocalChange, handleColorChange,
              showColorDropdown, setShowColorDropdown, handleSearch
            }}
            onSelectCategory={handleCategorySelect}
            onSelectPsychologyCategory={setSelectedPsychologyCategory}
            onSelectFlowerOfTheDay={handleSelectFlowerOfTheDay}
            onApplyAttributeFilter={setIsAttributeFilterApplied}
            onToggleAttribute={(cat, val) => {
              setSelectedAttributes(prev => ({ ...prev, [cat]: val }));
              setIsAttributeFilterApplied(false);
            }}
            onResetAllAttributes={() => {
              setSelectedAttributes({ plantType: null, color: null, fragrance: null, season: null, bloomTime: null });
              setIsAttributeFilterApplied(false);
            }}
            onSelectLanguage={(lang) => {
              setSelectedQuality(lang);
              setSelectedCommonName(null);
              setCommonNameFilter('');
            }}
            onChangeCommonFilter={setCommonNameFilter}
            onSelectCommonName={setSelectedCommonName}
            onSelectAttributeCategory={setSelectedAttributeCategory}
            onSelectGenusCategory={setSelectedGenusCategory}
            onSelectQuality={setSelectedQuality}
            onSelectFlower={onSelectFlower}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}