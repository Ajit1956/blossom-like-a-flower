import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FlowerImage from '../../FlowerImage.js';
import { modalStyles } from './myProgressModalStyles.js';

export default function WeaknessListSection({
  weaknessFlowers,
  activeLevelId,
  isPlantTypeMode,
  database,
  onViewFlowerDetails,
}) {
  return (
    <View style={modalStyles.sectionCard}>
      <View style={modalStyles.sectionHeader}>
        <Text style={modalStyles.sectionTitle}>Need to focus on</Text>
        <Text style={modalStyles.sectionSubNote}>
          {weaknessFlowers.length > 0 ? `${weaknessFlowers.length} to review` : 'All clear ✨'}
        </Text>
      </View>

      {weaknessFlowers.length === 0 ? (
        <Text style={modalStyles.emptyText}>
          ✨ Wonderful! No flowers currently flagged for review in Level {activeLevelId}.
        </Text>
      ) : (
        <View style={modalStyles.weaknessList}>
          {weaknessFlowers.map((flower) => {
            const stats = flower.stats || {};
            let confusedInfo = null;

            if (isPlantTypeMode && stats.confusedTypes) {
              const topType = Object.entries(stats.confusedTypes).sort((a, b) => b[1] - a[1])[0];
              if (topType) {
                confusedInfo = `Confused with: ${topType[0]}`;
              }
            } else if (stats.confusedWith) {
              const topEntry = Object.entries(stats.confusedWith).sort((a, b) => b[1] - a[1])[0];
              if (topEntry) {
                const confusedId = topEntry[0];
                const match = (database || []).find(f => {
                  const sid = String(f.id);
                  return sid === confusedId || sid.padStart(3, '0') === confusedId || sid.replace(/^0+/, '') === confusedId;
                });
                if (match?.mothers_name) {
                  confusedInfo = `Often confused with: ${match.mothers_name}`;
                }
              }
            }

            const isRecovery = stats.masteryState === 'RECOVERY';

            return (
              <TouchableOpacity
                key={flower.id}
                style={modalStyles.weaknessItemRow}
                onPress={() => onViewFlowerDetails && onViewFlowerDetails(flower)}
                activeOpacity={0.7}
              >
                <FlowerImage
                  flower={flower}
                  style={modalStyles.weaknessThumb}
                  contentFit="cover"
                />
                <View style={modalStyles.weaknessTextCol}>
                  <Text style={modalStyles.weaknessFlowerName}>
                    {flower.mothers_name}
                  </Text>
                  {flower.botanical_name ? (
                    <Text style={modalStyles.weaknessBotanicalName}>
                      {flower.botanical_name}
                    </Text>
                  ) : null}
                  {confusedInfo ? (
                    <Text style={modalStyles.weaknessConfusedText}>
                      ⚠️ {confusedInfo}
                    </Text>
                  ) : null}
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  {isRecovery ? (
                    <View style={modalStyles.recoveryBadge}>
                      <Text style={modalStyles.recoveryBadgeText}>
                        🔁 Recovery {stats.recoveryCount || 0}/2
                      </Text>
                    </View>
                  ) : null}
                  {isPlantTypeMode && (flower.stats?.plantType || flower.plant_type) ? (
                    <View style={[modalStyles.weaknessMissBadge, { backgroundColor: 'rgba(59, 130, 246, 0.18)', borderColor: '#60A5FA' }]}>
                      <Text style={[modalStyles.weaknessMissText, { color: '#93C5FD' }]}>
                        {flower.stats?.plantType || flower.plant_type}
                      </Text>
                    </View>
                  ) : null}
                  <View style={modalStyles.weaknessMissBadge}>
                    <Text style={modalStyles.weaknessMissText}>
                      {flower.stats?.timesIncorrect ?? flower.timesIncorrect ?? 1} ✕
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
}
