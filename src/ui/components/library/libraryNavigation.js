export function handleLibraryBackNavigation({
  selectedCommonName,
  selectedQuality,
  exploreView,
  flowerScope,
  selectedPsychologyCategory,
  selectedAttributeCategory,
  selectedGenusCategory,
  isAttributeFilterApplied,
  setSelectedCommonName,
  setSelectedQuality,
  setExploreView,
  setFlowerScope,
  setCommonNameFilter,
  setSelectedPsychologyCategory,
  setSelectedAttributeCategory,
  setSelectedGenusCategory,
  setIsAttributeFilterApplied,
  setSelectedAttributes,
  resetSearchQueries,
  onGoHome
}) {
  if (selectedCommonName) {
    setSelectedCommonName(null);
    return;
  }

  // Handle Common Names Explorer navigation
  if (exploreView === 'common_languages') {
    if (flowerScope === 'all') {
      // Under All Flowers, Common Names has only English - Back must return directly to Dashboard
      setExploreView('dashboard');
      setFlowerScope('all');
      setSelectedQuality(null);
      setCommonNameFilter('');
      if (resetSearchQueries) resetSearchQueries();
      return;
    } else {
      // Under Common Flowers, Common Names has a language selection grid
      if (selectedQuality) {
        // Return from selected language list back to the language selection grid
        setSelectedQuality(null);
        setCommonNameFilter('');
        return;
      } else {
        // Return from language selection grid to Dashboard
        setExploreView('dashboard');
        setFlowerScope('all');
        setSelectedQuality(null);
        setCommonNameFilter('');
        if (resetSearchQueries) resetSearchQueries();
        return;
      }
    }
  }

  if (selectedQuality) {
    if (selectedQuality === 'COMMON_FLOWERS' || (exploreView === 'view_flowers' && flowerScope === 'common')) {
      setExploreView('dashboard');
      setFlowerScope('all');
      setSelectedQuality(null);
    } else if (selectedQuality.startsWith('COMMON_LETTER_')) {
      setSelectedQuality('COMMON_FLOWERS');
    } else if (selectedQuality.startsWith('LETTER_') && exploreView === 'view_flowers') {
      setSelectedQuality('ALL_FLOWERS');
    } else if (selectedQuality.startsWith('ID_RANGE_') && exploreView === 'view_flowers') {
      setSelectedQuality('ID_RANGES');
    } else if (exploreView === 'nature' && (selectedQuality === 'Vegetables & Pods' || selectedQuality === 'Spices & Medicinal Herbs' || selectedQuality === 'Fruits & Citrus')) {
      setSelectedQuality('Edible Flora');
    } else {
      setSelectedQuality(null);
    }
    setSelectedCommonName(null);
    setCommonNameFilter('');
    return;
  }

  if (selectedPsychologyCategory) {
    setSelectedPsychologyCategory(null);
    return;
  }

  if (selectedAttributeCategory) {
    setSelectedAttributeCategory(null);
    return;
  }

  if (selectedGenusCategory) {
    setSelectedGenusCategory(null);
    if (exploreView === 'genus') {
      setExploreView('dashboard');
      setFlowerScope('all');
    }
    return;
  }

  if (exploreView === 'attributes' && isAttributeFilterApplied) {
    setIsAttributeFilterApplied(false);
    return;
  }

  if (exploreView !== 'dashboard') {
    setExploreView('dashboard');
    setFlowerScope('all');
    setSelectedPsychologyCategory(null);
    setSelectedAttributeCategory(null);
    setSelectedGenusCategory(null);
    setSelectedCommonName(null);
    setCommonNameFilter('');
    setSelectedAttributes({ plantType: null, color: null, fragrance: null, season: null, bloomTime: null });
    setIsAttributeFilterApplied(false);
    if (resetSearchQueries) resetSearchQueries();
    return;
  }

  onGoHome();
}
