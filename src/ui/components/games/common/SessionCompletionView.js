import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import FlowerImage from '../../FlowerImage.js';
import { LEVEL_CONFIGS, getCurrentLessonSignpost } from '../gameHelpers.js';
import { gameStyles as styles } from '../gameStyles.js';

export default function SessionCompletionView({
  sessionSummary,
  activeLevelId,
  progress,
  onSelectLevel,
  onViewDetails,
  onNavigateToGame,
  onPlayAgain,
  onGoHome,
}) {
  if (!sessionSummary) return null;

  const nextTierConfig = LEVEL_CONFIGS.find(l => l.id === sessionSummary.nextLevelId);

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.completionCard}>
        <View style={styles.completionHeaderRow}>
          <Text style={styles.completionHeaderIcon}>🌿</Text>
          <Text style={styles.completionTitle}>My Progress</Text>
        </View>

        {/* Level Mastery Line Gauge */}
        {sessionSummary.levelMastery && (() => {
          const tierMastered = sessionSummary.levelMastery.tierMasteredCount || 0;
          const tierTotal = sessionSummary.levelMastery.tierTotal || 60;
          const gaugePercent = tierTotal > 0 ? Math.min(100, Math.max(0, (tierMastered / tierTotal) * 100)) : 0;
          const translateX = -28 * (gaugePercent / 100);
          const remaining = sessionSummary.levelMastery.remainingNeeded;

          return (
            <View style={styles.tierProgressCard}>
              <View style={styles.tierProgressHeader}>
                <Text style={styles.tierProgressTitle}>
                  Level {activeLevelId} Mastery- {sessionSummary.levelMastery.progressPercent}%
                </Text>
              </View>

              {/* Line Gauge labeled 0 at start, 60 at end */}
              <View style={styles.gaugeContainer}>
                <View style={styles.gaugeTrackWrapper}>
                  <View style={styles.gaugeTrackOuter}>
                    <View 
                      style={[
                        styles.gaugeTrackInner, 
                        { width: `${gaugePercent}%` }
                      ]} 
                    />
                  </View>

                  {/* Mastered count badge at the end of the varying green line */}
                  <View 
                    style={[
                      styles.gaugeIndicatorPill,
                      {
                        left: `${gaugePercent}%`,
                        transform: [{ translateX }],
                      }
                    ]}
                  >
                    <Text style={styles.gaugeIndicatorText}>{tierMastered}</Text>
                  </View>
                </View>

                <View style={styles.gaugeLabelsRow}>
                  <Text style={styles.gaugeEndpointLabel}>0</Text>
                  <Text style={styles.gaugeEndpointLabel}>{tierTotal}</Text>
                </View>
              </View>

              <Text style={styles.tierProgressSub}>
                {remaining > 0
                  ? `Master ${remaining} more to unlock Level ${activeLevelId + 1}.`
                  : (activeLevelId < 4
                      ? `✨ Well versed with Level ${activeLevelId}! Level ${activeLevelId + 1} unlocked.`
                      : `✨ Level ${activeLevelId} Mastery Completed!`)}
              </Text>
            </View>
          );
        })()}

        {/* New Tier Unlock Notification */}
        {sessionSummary.newTierUnlocked && nextTierConfig && (
          <View style={styles.unlockBanner}>
            <Text style={styles.unlockBannerTitle}>
              🎉 Level {nextTierConfig.id} Unlocked!
            </Text>
            <Text style={styles.unlockBannerSub}>
              {nextTierConfig.badge} {nextTierConfig.name} ({nextTierConfig.cumulativeCount} Blooms)
            </Text>
            <TouchableOpacity
              style={styles.advanceLevelBtn}
              onPress={() => onSelectLevel(nextTierConfig.id)}
              activeOpacity={0.8}
            >
              <Text style={styles.advanceLevelBtnText}>
                Explore Level {nextTierConfig.id} Now →
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Summary Breakdown: Newly Mastered & Items to Review */}
        <View style={styles.summaryGroupContainer}>
          {/* Newly Mastered Blooms */}
          {sessionSummary.newlyMasteredList && sessionSummary.newlyMasteredList.length > 0 && (
            <View style={styles.summaryGroupCard}>
              <View style={styles.summaryGroupHeader}>
                <Text style={styles.summaryGroupIcon}>✨</Text>
                <Text style={[styles.summaryGroupTitle, styles.masteredTitleColor]}>
                  Newly Mastered ({sessionSummary.newlyMasteredList.length})
                </Text>
              </View>
              {sessionSummary.newlyMasteredList.map(flower => (
                <View key={`mastered-${flower.id}`} style={styles.summaryFlowerRow}>
                  <FlowerImage
                    flower={flower}
                    style={styles.summaryFlowerThumb}
                    contentFit="cover"
                  />
                  <View style={styles.summaryFlowerInfo}>
                    <Text style={styles.summaryFlowerName} numberOfLines={1}>
                      {flower.mothers_name}
                    </Text>
                    {flower.botanical_name ? (
                      <Text style={styles.summaryFlowerSub} numberOfLines={1}>
                        {flower.botanical_name}
                      </Text>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    style={styles.summaryExploreSmallBtn}
                    onPress={() => onViewDetails && onViewDetails(flower)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.summaryExploreSmallText}>Explore ❀</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}

          {/* Blooms to Review */}
          {sessionSummary.reviewList && sessionSummary.reviewList.length > 0 && (
            <View style={styles.summaryGroupCard}>
              <View style={styles.summaryGroupHeader}>
                <Text style={styles.summaryGroupIcon}>📖</Text>
                <Text style={[styles.summaryGroupTitle, styles.reviewTitleColor]}>
                  Blooms to Review ({sessionSummary.reviewList.length})
                </Text>
              </View>
              {sessionSummary.reviewList.map(flower => (
                <View key={`review-${flower.id}`} style={styles.summaryFlowerRow}>
                  <FlowerImage
                    flower={flower}
                    style={styles.summaryFlowerThumb}
                    contentFit="cover"
                  />
                  <View style={styles.summaryFlowerInfo}>
                    <Text style={styles.summaryFlowerName} numberOfLines={1}>
                      {flower.mothers_name}
                    </Text>
                    {flower.botanical_name ? (
                      <Text style={styles.summaryFlowerSub} numberOfLines={1}>
                        {flower.botanical_name}
                      </Text>
                    ) : null}
                  </View>
                  <TouchableOpacity
                    style={styles.summaryExploreSmallBtn}
                    onPress={() => onViewDetails && onViewDetails(flower)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.summaryExploreSmallText}>Explore ❀</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Action Buttons with Minimalist Signpost Prompt */}
        <View style={styles.completionActions}>
          <TouchableOpacity 
            style={styles.signpostPrimaryBtn}
            onPress={() => {
              const nextSignpost = getCurrentLessonSignpost(progress, activeLevelId);
              if (nextSignpost?.targetLevel && onSelectLevel) {
                onSelectLevel(nextSignpost.targetLevel);
              }
              if (onNavigateToGame && nextSignpost?.targetGame) {
                onNavigateToGame(nextSignpost.targetGame);
              } else {
                onPlayAgain(activeLevelId);
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.signpostPrimaryBtnText}>
              {(() => {
                const prompt = getCurrentLessonSignpost(progress, activeLevelId)?.promptText || 'Continue →';
                return prompt.endsWith('→') ? prompt : `${prompt} →`;
              })()}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={styles.playAgainButton}
            onPress={() => onPlayAgain(activeLevelId)}
            activeOpacity={0.8}
          >
            <Text style={styles.playAgainButtonText}>
              Contemplate Again ↺
            </Text>
          </TouchableOpacity>

          {onGoHome ? (
            <TouchableOpacity 
              style={styles.homeButton}
              onPress={onGoHome}
              activeOpacity={0.7}
            >
              <Text style={styles.homeButtonText}>🏠 Home</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}
