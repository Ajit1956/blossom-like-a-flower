import React from 'react';
import localFlowerData from '../../../../assets/data/flower_data.json';
import NatureGridView from './gridViews/NatureGridView';
import NewCreationGridView from './gridViews/NewCreationGridView';
import QualitiesGridView from './gridViews/QualitiesGridView';
import PsychologyGridView from './gridViews/PsychologyGridView';
import PlanesGridView from './gridViews/PlanesGridView';
import DivineAndYogaGridView from './gridViews/DivineAndYogaGridView';
import FlowerIndexGridView from './gridViews/FlowerIndexGridView';
import AttributesGridView from './gridViews/AttributesGridView';

const commonIndianFlowers = (localFlowerData || []).filter(f => f.regional_names);

export default function CategoryGridView({
  exploreView,
  selectedQuality,
  selectedPsychologyCategory,
  selectedAttributeCategory,
  selectedGenusCategory,
  onSelectPsychologyCategory,
  onSelectAttributeCategory,
  onSelectGenusCategory,
  onSelectQuality,
  allFlowerLetters,
  sortedGenusGroups,
  database,
  flowerScope = 'all',
  isGenusInternetMode = false,
  onToggleGenusInternetMode = null
}) {
  const commonSet = React.useMemo(
    () => new Set((commonIndianFlowers || []).map(cf => String(cf.id).padStart(3, '0'))),
    []
  );

  if (exploreView === 'nature') {
    return (
      <NatureGridView
        selectedQuality={selectedQuality}
        onSelectQuality={onSelectQuality}
      />
    );
  }

  if (exploreView === 'new_creation' || exploreView === 'new_world') {
    return (
      <NewCreationGridView
        onSelectQuality={onSelectQuality}
      />
    );
  }

  if (exploreView === 'twelve_qualities') {
    return (
      <QualitiesGridView
        onSelectQuality={onSelectQuality}
      />
    );
  }

  if (exploreView === 'human_psychology' || exploreView === 'psychology' || exploreView === 'positive_attributes') {
    return (
      <PsychologyGridView
        selectedPsychologyCategory={selectedPsychologyCategory}
        onSelectPsychologyCategory={onSelectPsychologyCategory}
        onSelectQuality={onSelectQuality}
      />
    );
  }

  if (
    exploreView === 'human_difficulties' ||
    exploreView === 'higher_hemisphere' ||
    exploreView === 'lower_hemisphere' ||
    exploreView === 'parts_of_being' ||
    exploreView === 'human_being'
  ) {
    return (
      <PlanesGridView
        exploreView={exploreView}
        onSelectQuality={onSelectQuality}
      />
    );
  }

  if (exploreView === 'relation_to_divine' || exploreView === 'union_with_divine' || exploreView === 'yoga') {
    return (
      <DivineAndYogaGridView
        exploreView={exploreView}
        onSelectQuality={onSelectQuality}
      />
    );
  }

  if (exploreView === 'view_flowers' || exploreView === 'all' || exploreView === 'genus') {
    return (
      <FlowerIndexGridView
        exploreView={exploreView}
        selectedQuality={selectedQuality}
        selectedGenusCategory={selectedGenusCategory}
        onSelectQuality={onSelectQuality}
        allFlowerLetters={allFlowerLetters}
        sortedGenusGroups={sortedGenusGroups}
        flowerScope={flowerScope}
        commonIndianFlowers={commonIndianFlowers}
        isGenusInternetMode={isGenusInternetMode}
        onToggleGenusInternetMode={onToggleGenusInternetMode}
      />
    );
  }

  if (exploreView === 'attributes' || exploreView === 'plant_type') {
    return (
      <AttributesGridView
        exploreView={exploreView}
        selectedAttributeCategory={selectedAttributeCategory}
        selectedQuality={selectedQuality}
        onSelectAttributeCategory={onSelectAttributeCategory}
        onSelectQuality={onSelectQuality}
        database={database}
        flowerScope={flowerScope}
        commonSet={commonSet}
        localFlowerData={localFlowerData}
      />
    );
  }

  return null;
}
