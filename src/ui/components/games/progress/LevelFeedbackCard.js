import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { modalStyles } from './myProgressModalStyles.js';

export default function LevelFeedbackCard({
  performanceSummary,
  activeLevelId,
  isPlantTypeMode,
  recommendation,
  onGoToRecommended,
  formatGameTitle,
}) {
  return (
    <>
      {/* Level Feedback Banner */}
      {performanceSummary && (
        <View style={modalStyles.perfCard}>
          <View style={modalStyles.perfHeaderRow}>
            <Text style={modalStyles.perfTitle}>
              Level {activeLevelId} {isPlantTypeMode ? 'Plant Type ' : ''}Feedback
            </Text>
            <View style={modalStyles.perfBadge}>
              <Text style={modalStyles.perfBadgeText}>
                {performanceSummary.avgAccuracy}% Avg
              </Text>
            </View>
          </View>
          <Text style={modalStyles.perfSubtitle}>
            {performanceSummary.totalCorrect} of {performanceSummary.totalAnswered} correct across {performanceSummary.sessionsCount} recent sessions
          </Text>
        </View>
      )}

      {/* Smart Focus Recommendation Banner (Games 1-4) */}
      {!isPlantTypeMode && recommendation && (
        <TouchableOpacity
          style={modalStyles.recommendationCard}
          onPress={onGoToRecommended}
          activeOpacity={0.8}
        >
          <View style={modalStyles.recSingleRow}>
            <Text style={modalStyles.recGameTitle} numberOfLines={1}>
              {(() => {
                const text = recommendation.promptText || `Recommended — Play ${formatGameTitle(recommendation.gameName, recommendation.recommendedGame)}`;
                return (text.endsWith('➔') || text.endsWith('→')) ? text : `${text} ➔`;
              })()}
            </Text>
          </View>
        </TouchableOpacity>
      )}
    </>
  );
}
