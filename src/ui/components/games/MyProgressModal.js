import React, { useState, useEffect, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Platform,
  Alert,
} from 'react-native';
import {
  LEVEL_CONFIGS,
  getLevelMasteryStats,
  getPlantTypeLevelMastery,
  getAdaptiveGameRecommendation,
  getWeaknessFlowers,
  loadGameProgress,
  loadPlantTypeProgress,
  clearSessionHistoryOnly,
  setProgressionMode,
  resetAllGameProgress,
  getActiveProfileId,
  getProfilesList,
} from './gameHelpers.js';
import { modalStyles } from './progress/myProgressModalStyles.js';
import LiveRoundCard from './progress/LiveRoundCard.js';
import LevelFeedbackCard from './progress/LevelFeedbackCard.js';
import LevelMasteryGauge from './progress/LevelMasteryGauge.js';
import WeaknessListSection from './progress/WeaknessListSection.js';
import RecentSessionsSection from './progress/RecentSessionsSection.js';
import SessionManagementSection from './progress/SessionManagementSection.js';

function formatGameTitle(gameName, gameMode) {
  if (gameMode === 'GAME_1' || /seeker/i.test(gameName)) return 'Game 1';
  if (gameMode === 'GAME_2' || /echo/i.test(gameName)) return 'Game 2';
  if (gameMode === 'GAME_3' || /pair/i.test(gameName)) return 'Game 3';
  if (gameMode === 'GAME_4' || /utterance/i.test(gameName)) return 'Game 4';
  if (gameMode === 'GAME_5' || /plant/i.test(gameName)) return 'Game 5';
  return gameName || 'Game';
}

export default function MyProgressModal({
  visible,
  onClose,
  progress,
  isPlantTypeMode = false,
  activeLevelId = 1,
  database,
  currentSession,
  onSelectGame,
  onNavigateToGame,
  onViewFlowerDetails,
  onProgressChange,
}) {
  const [activeProgress, setActiveProgress] = useState(progress);
  const [activeProfileName, setActiveProfileName] = useState('Learner 1');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [isHistoryCleared, setIsHistoryCleared] = useState(false);

  // Refresh latest progress & active profile name from storage when modal opens
  useEffect(() => {
    if (visible) {
      setIsHistoryCleared(false);
      const loadFn = isPlantTypeMode ? loadPlantTypeProgress : loadGameProgress;
      loadFn().then(saved => {
        if (saved) {
          setActiveProgress(saved);
        } else if (progress) {
          setActiveProgress(progress);
        }
      });

      getActiveProfileId().then(async (pid) => {
        const list = await getProfilesList();
        const found = list.find(p => p.id === pid);
        if (found) setActiveProfileName(found.name);
      });
      setFeedbackMessage('');
    } else if (progress) {
      setActiveProgress(progress);
    }
  }, [visible, progress, isPlantTypeMode]);

  const showConfirm = (title, message, onConfirm) => {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined' && window.confirm(`${title}\n\n${message}`)) {
        onConfirm();
      }
    } else {
      Alert.alert(title, message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Confirm', onPress: onConfirm, style: 'destructive' },
      ]);
    }
  };

  const handleClearHistory = () => {
    showConfirm(
      'Clear Session History?',
      'This will clear past game logs and restart lessons from Step 1, while preserving your unlocked levels and flower mastery.',
      async () => {
        const updated = await clearSessionHistoryOnly({ keepUnlockedLevels: true });
        if (updated) {
          setActiveProgress({ ...updated });
          setIsHistoryCleared(true);
          setFeedbackMessage('✨ Session history cleared! Unlocked levels are preserved.');
          if (onProgressChange) onProgressChange(updated);
        }
      }
    );
  };

  const handleToggleProgressionMode = async () => {
    const nextMode = !effectiveProgress?.isFreeProgression;
    const updated = await setProgressionMode(nextMode);
    if (updated) {
      setActiveProgress({ ...effectiveProgress, ...updated, isFreeProgression: nextMode });
      setFeedbackMessage(
        nextMode 
          ? '🔓 Open Journey Mode activated! You can now select and play any level (1–5).'
          : '🔒 Progressive Mode activated! Levels unlock sequentially as you progress.'
      );
      if (onProgressChange) onProgressChange({ ...effectiveProgress, ...updated, isFreeProgression: nextMode });
    }
  };

  const handleFullReset = () => {
    showConfirm(
      'Reset Profile to Day 1?',
      `This will completely erase all flower mastery, scores, and locked levels for "${activeProfileName}". This action cannot be undone.`,
      async () => {
        const updated = await resetAllGameProgress();
        if (updated) {
          setActiveProgress({ ...updated });
          setIsHistoryCleared(true);
          setFeedbackMessage('🔄 Profile reset to Day 1.');
          if (onProgressChange) onProgressChange(updated);
        }
      }
    );
  };

  const effectiveProgress = activeProgress || progress;

  // Level config & mastery metrics
  const activeLevelConfig = useMemo(() => {
    return LEVEL_CONFIGS.find(l => l.id === activeLevelId) || LEVEL_CONFIGS[0];
  }, [activeLevelId]);

  const levelMastery = useMemo(() => {
    if (isPlantTypeMode) {
      return getPlantTypeLevelMastery(database, effectiveProgress, activeLevelId);
    }
    return getLevelMasteryStats(database, effectiveProgress, activeLevelId);
  }, [database, effectiveProgress, activeLevelId, isPlantTypeMode]);

  // Adaptive recommendation based on user stats
  const recommendation = useMemo(() => {
    return getAdaptiveGameRecommendation(effectiveProgress, activeLevelId);
  }, [effectiveProgress, activeLevelId]);

  // Weakness flowers (needing review)
  const weaknessFlowers = useMemo(() => {
    if (isPlantTypeMode) {
      return levelMastery?.learningFlowers || [];
    }
    return getWeaknessFlowers(database, effectiveProgress, activeLevelId);
  }, [database, effectiveProgress, activeLevelId, isPlantTypeMode, levelMastery]);

  // Last 5 sessions (filtered if not plant type mode)
  const last5Sessions = useMemo(() => {
    const rawSessions = Array.isArray(effectiveProgress?.recentSessions) ? effectiveProgress.recentSessions : [];
    const filtered = isPlantTypeMode
      ? rawSessions.filter(s => s.gameMode === 'GAME_5')
      : rawSessions.filter(s => s.gameMode !== 'GAME_5');
    return filtered.slice(0, 5);
  }, [effectiveProgress, isPlantTypeMode]);

  // Overall performance summary across recent sessions
  const performanceSummary = useMemo(() => {
    if (!last5Sessions || last5Sessions.length === 0) return null;
    const totalAnswered = last5Sessions.reduce((sum, s) => sum + (s.total || 0), 0);
    const totalCorrect = last5Sessions.reduce((sum, s) => sum + (s.score || 0), 0);
    const avgAccuracy = totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;
    
    let advice = 'A mindful beginning. Focus on contemplation below to strengthen retention.';
    if (avgAccuracy >= 85) {
      advice = '🌟 Outstanding serenity and precision! The blossoms resonate deeply within.';
    } else if (avgAccuracy >= 70) {
      advice = '🌿 Beautiful steady progress! Your intuition for Mother’s names is deepening.';
    } else if (avgAccuracy >= 50) {
      advice = '🌸 Deepening familiarity. Consistent gentle practice will solidify recall.';
    }

    return {
      sessionsCount: last5Sessions.length,
      totalAnswered,
      totalCorrect,
      avgAccuracy,
      advice,
    };
  }, [last5Sessions]);

  // Gauge calculation
  const tierMastered = levelMastery?.tierMasteredCount || 0;
  const tierTotal = levelMastery?.tierTotal || 60;
  const gaugePercent = tierTotal > 0 ? Math.min(100, Math.max(0, (tierMastered / tierTotal) * 100)) : 0;
  const remaining = levelMastery?.remainingNeeded ?? 0;

  const handleGoToRecommended = async () => {
    if (recommendation?.targetLevel && recommendation.targetLevel !== activeLevelId) {
      const nextLevel = recommendation.targetLevel;
      const updated = {
        ...effectiveProgress,
        currentLevel: nextLevel,
        unlockedLevel: Math.max(effectiveProgress?.unlockedLevel || 1, nextLevel),
      };
      await saveGameProgress(updated);
      setActiveProgress(updated);
      if (onProgressChange) onProgressChange(updated);
    }
    const navFn = onNavigateToGame || onSelectGame;
    if (navFn && recommendation?.recommendedGame) {
      navFn(recommendation.recommendedGame);
      onClose();
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={modalStyles.backdrop}>
        <View style={modalStyles.modalContainer}>
          {/* Header */}
          <View style={modalStyles.headerRow}>
            <View style={modalStyles.titleGroup}>
              <Text style={modalStyles.headerIcon}>{isPlantTypeMode ? '🪴' : '🌿'}</Text>
              <Text style={modalStyles.headerTitle}>
                {isPlantTypeMode ? 'Plant Type Progress' : 'My Progress'}
              </Text>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={modalStyles.closeBtn}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Text style={modalStyles.closeBtnText}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={modalStyles.scrollArea}
            contentContainerStyle={modalStyles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 1. Session Score Feedback */}
            {!isHistoryCleared && (
              <LiveRoundCard
                currentSession={currentSession}
                formatGameTitle={formatGameTitle}
              />
            )}

            {/* 2. Level Feedback & Recommendation Banner */}
            {!isHistoryCleared && (
              <LevelFeedbackCard
                performanceSummary={performanceSummary}
                activeLevelId={activeLevelId}
                isPlantTypeMode={isPlantTypeMode}
                recommendation={recommendation}
                onGoToRecommended={handleGoToRecommended}
                formatGameTitle={formatGameTitle}
              />
            )}

            {/* 3. Level Mastery Gauge & Plant Type Distribution */}
            <LevelMasteryGauge
              activeLevelConfig={activeLevelConfig}
              activeLevelId={activeLevelId}
              isPlantTypeMode={isPlantTypeMode}
              levelMastery={levelMastery}
              tierMastered={tierMastered}
              tierTotal={tierTotal}
              gaugePercent={gaugePercent}
              remaining={remaining}
              effectiveProgress={effectiveProgress}
            />

            {/* 4. Flowers Needing Focus (Weaknesses / Review) */}
            <WeaknessListSection
              weaknessFlowers={weaknessFlowers}
              activeLevelId={activeLevelId}
              isPlantTypeMode={isPlantTypeMode}
              database={database}
              onViewFlowerDetails={onViewFlowerDetails}
            />

            {/* 5. Recent Sessions */}
            <RecentSessionsSection
              last5Sessions={last5Sessions}
              isPlantTypeMode={isPlantTypeMode}
              activeLevelId={activeLevelId}
              formatGameTitle={formatGameTitle}
            />

            {/* 6. Session & History Management Card */}
            <SessionManagementSection
              activeProfileName={activeProfileName}
              feedbackMessage={feedbackMessage}
              effectiveProgress={effectiveProgress}
              handleClearHistory={handleClearHistory}
              handleToggleProgressionMode={handleToggleProgressionMode}
              handleFullReset={handleFullReset}
            />

            <View style={{ height: 16 }} />
          </ScrollView>

          {/* Modal Bottom Action */}
          <View style={modalStyles.footerRow}>
            <TouchableOpacity
              style={modalStyles.doneBtn}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={modalStyles.doneBtnText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}
