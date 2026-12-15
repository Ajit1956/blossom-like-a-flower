export function buildCommonFlowerIdsSet(indianCommonNames225) {
  const set = new Set();
  if (Array.isArray(indianCommonNames225)) {
    indianCommonNames225.forEach(item => {
      if (item.flower_id) {
        const fid = String(item?.flower_id || '').trim();
        const fid3 = fid.padStart(3, '0');
        const fidClean = fid.replace(/^0+/, '');
        set.add(fid);
        set.add(fid3);
        set.add(fidClean);
      }
    });
  }
  return set;
}

export function getFlowerOfTheDayCycleDateStr() {
  // 24-hour cycle starting from 4:00 AM local time
  const cycleDate = new Date(Date.now() - 4 * 60 * 60 * 1000);
  return `${cycleDate.getFullYear()}-${String(cycleDate.getMonth() + 1).padStart(2, '0')}-${String(cycleDate.getDate()).padStart(2, '0')}`;
}

export function calculateFlowerOfTheDay(database, localFlowerData, userId) {
  const masterList = (localFlowerData && localFlowerData.length > 0)
    ? localFlowerData
    : (database && database.length > 0 ? database : []);
  if (!masterList || masterList.length === 0) return null;

  const dateStr = getFlowerOfTheDayCycleDateStr();
  const seedStr = userId ? `${userId}_${dateStr}` : dateStr;
  
  let dateHash = 0;
  for (let i = 0; i < seedStr.length; i++) {
    dateHash = (dateHash * 31 + seedStr.charCodeAt(i)) % 1000003;
  }

  // Anchor modulo selection strictly to the stable master list for 100% deterministic result
  const selectedIndex = Math.abs(dateHash) % masterList.length;
  const baseFlower = masterList[selectedIndex] || masterList[0];

  // If live merged database has updated attributes for this flower ID, return that instance
  if (database && Array.isArray(database) && baseFlower?.id) {
    const baseId = String(baseFlower.id).padStart(3, '0');
    const liveFlower = database.find(f => String(f.id).padStart(3, '0') === baseId);
    if (liveFlower) return liveFlower;
  }

  return baseFlower;
}

export function computeTopSectionTitle(exploreView, dashboardMode, flowerScope, selectedQuality) {
  if (dashboardMode !== 'themes') {
    if (flowerScope === 'common' || selectedQuality === 'COMMON_FLOWERS') {
      return 'Common flowers';
    }
    return 'Explore';
  }
  if (!exploreView || exploreView === 'dashboard') return 'Themes';

  if (
    exploreView === 'new_creation' ||
    exploreView === 'new_world' ||
    exploreView === 'nature' ||
    exploreView === 'higher_hemisphere' ||
    exploreView === 'lower_hemisphere' ||
    exploreView === 'auroville'
  ) {
    return 'MANIFESTATION';
  }

  if (
    exploreView === 'relation_to_divine' ||
    exploreView === 'yoga' ||
    exploreView === 'union_with_divine' ||
    exploreView === 'parts_of_being' ||
    exploreView === 'human_being' ||
    exploreView === 'human_psychology' ||
    exploreView === 'psychology' ||
    exploreView === 'positive_attributes' ||
    exploreView === 'human_difficulties' ||
    exploreView === 'difficulties'
  ) {
    return 'HUMAN BEING';
  }

  if (exploreView === 'divine_being') return 'DIVINE BEING';

  if (
    exploreView === 'twelve_qualities' ||
    exploreView === 'spiritual' ||
    exploreView === 'spirituality'
  ) {
    return 'SPIRITUAL';
  }

  if (
    exploreView === 'joy' ||
    exploreView === 'beauty' ||
    exploreView === 'love' ||
    exploreView === 'aesthetics' ||
    exploreView === 'art_and_aesthetics' ||
    exploreView === 'riches' ||
    exploreView === 'wealth'
  ) {
    return 'THEMES';
  }

  return 'Themes';
}

export function isCustomQualityViewCheck(exploreView, selectedQuality, selectedCommonName) {
  return (
    exploreView === 'view_flowers' ||
    exploreView === 'all' || 
    exploreView === 'genus' || 
    exploreView === 'twelve_qualities' || 
    exploreView === 'human_psychology' || 
    exploreView === 'positive_attributes' || 
    exploreView === 'human_difficulties' || 
    exploreView === 'divine_being' || 
    exploreView === 'higher_hemisphere' || 
    exploreView === 'lower_hemisphere' || 
    exploreView === 'manifestation' || 
    exploreView === 'parts_of_being' || 
    exploreView === 'human_being' || 
    exploreView === 'relation_to_divine' || 
    exploreView === 'union_with_divine' || 
    exploreView === 'yoga' ||
    (exploreView === 'common_languages' && selectedCommonName) ||
    exploreView === 'joy' ||
    exploreView === 'beauty' ||
    exploreView === 'love' ||
    exploreView === 'aesthetics' ||
    exploreView === 'art_and_aesthetics' ||
    exploreView === 'riches' ||
    exploreView === 'wealth' ||
    exploreView === 'nature' ||
    exploreView === 'new_creation' ||
    exploreView === 'new_world' ||
    exploreView === 'spiritual' ||
    exploreView === 'spirituality' ||
    exploreView === 'auroville' ||
    (exploreView === 'attributes' && selectedQuality)
  );
}

export function computeActiveColor({
  selectedAttributeCategory,
  selectedQuality,
  selectedAttributes,
  colorQuery,
  colorFamilyMap
}) {
  if (selectedAttributeCategory === 'color' && selectedQuality) {
    return selectedQuality;
  }
  if (selectedQuality && colorFamilyMap && colorFamilyMap[selectedQuality.toLowerCase()]) {
    return selectedQuality;
  }
  if (selectedAttributes?.color) {
    return selectedAttributes.color;
  }
  if (colorQuery && colorQuery.trim()) {
    return colorQuery.trim();
  }
  return null;
}

export function computeTotalFlowers({
  exploreView,
  isAttributeFilterApplied,
  matchingAttributeFlowers,
  selectedQuality,
  isCustomQualityView,
  qualityFilteredResults,
  results,
  activeQuery
}) {
  if (exploreView === 'view_flowers') {
    if (!selectedQuality || selectedQuality === 'ALL_FLOWERS' || selectedQuality === 'ID_RANGES') {
      return null;
    }
    return qualityFilteredResults ? qualityFilteredResults.length : 0;
  }
  if (exploreView === 'all') {
    if (!selectedQuality || selectedQuality === 'ALL_FLOWERS') {
      return null;
    }
    return qualityFilteredResults ? qualityFilteredResults.length : 0;
  }
  if (exploreView === 'attributes') {
    if (isAttributeFilterApplied) {
      return matchingAttributeFlowers ? matchingAttributeFlowers.length : 0;
    }
    if (selectedQuality) {
      return qualityFilteredResults ? qualityFilteredResults.length : 0;
    }
    return null;
  }
  if (isCustomQualityView) {
    return qualityFilteredResults ? qualityFilteredResults.length : 0;
  }
  if (results && results.length > 0) {
    return results.length;
  }
  if (activeQuery) {
    return results ? results.length : 0;
  }
  return null;
}
