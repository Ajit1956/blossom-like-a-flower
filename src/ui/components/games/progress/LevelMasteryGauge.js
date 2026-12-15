import React from 'react';
import { View, Text } from 'react-native';
import { modalStyles } from './myProgressModalStyles.js';
import { PLANT_TYPE_OPTIONS } from '../../library/constants/attributeConstants.js';

export default function LevelMasteryGauge({
  activeLevelConfig,
  activeLevelId,
  isPlantTypeMode,
  levelMastery,
  tierMastered,
  tierTotal,
  gaugePercent,
  remaining,
  effectiveProgress,
}) {
  return (
    <>
      {/* 4. Level Mastery Gauge (60 Flowers Level-Wise Progress) */}
      <View style={modalStyles.sectionCard}>
        <View style={modalStyles.sectionHeader}>
          <Text style={modalStyles.sectionTitle}>
            {activeLevelConfig.badge} Level {activeLevelId} {isPlantTypeMode ? 'Plant Type ' : ''}Mastery
          </Text>
          <Text style={modalStyles.sectionHighlight}>
            {levelMastery.progressPercent}%
          </Text>
        </View>

        <Text style={modalStyles.levelNameSubtitle}>
          {activeLevelConfig.name} ({tierMastered}/{tierTotal} Mastered)
        </Text>

        {/* Progress Track */}
        <View style={modalStyles.gaugeTrackOuter}>
          <View style={[modalStyles.gaugeTrackInner, { width: `${gaugePercent}%` }]} />
        </View>
        <View style={modalStyles.gaugeLabelsRow}>
          <Text style={modalStyles.gaugeEndpointLabel}>0</Text>
          <Text style={modalStyles.gaugeEndpointLabel}>{tierTotal}</Text>
        </View>

        <Text style={modalStyles.levelRemainingText}>
          {remaining > 0
            ? isPlantTypeMode
              ? `Identify ${remaining} more flowers' plant type to master Level ${activeLevelId}.`
              : `Master ${remaining} more flowers to unlock Level ${activeLevelId + 1}.`
            : activeLevelId < 5
              ? `✨ Level ${activeLevelId} ${isPlantTypeMode ? 'Plant Type ' : ''}fully mastered! Next level unlocked.`
              : `👑 Full Grove mastery achieved!`}
        </Text>
      </View>

      {/* 5. Plant Type Morphology Categories Breakdown (Supplementary for Game 5) */}
      {isPlantTypeMode && (
        <View style={modalStyles.sectionCard}>
          <View style={modalStyles.sectionHeader}>
            <Text style={modalStyles.sectionTitle}>Plant Type Distribution</Text>
            <Text style={modalStyles.sectionSubNote}>Morphology Categories</Text>
          </View>

          <View style={modalStyles.plantTypeGrid}>
            {PLANT_TYPE_OPTIONS.map(opt => {
              const typeStat = effectiveProgress?.typeStats?.[opt.label] || { correct: 0, total: 0 };
              const acc = typeStat.total > 0 ? Math.round((typeStat.correct / typeStat.total) * 100) : null;

              return (
                <View key={opt.label} style={modalStyles.plantTypeCard}>
                  <View style={modalStyles.plantTypeCardHeader}>
                    <Text style={modalStyles.plantTypeIcon}>{opt.icon}</Text>
                    <Text style={modalStyles.plantTypeLabel} numberOfLines={1}>{opt.label}</Text>
                  </View>
                  <Text style={modalStyles.plantTypeStat}>
                    {acc !== null ? `${acc}% (${typeStat.correct}/${typeStat.total})` : 'Not practiced'}
                  </Text>
                </View>
              );
            })}
          </View>
        </View>
      )}
    </>
  );
}
