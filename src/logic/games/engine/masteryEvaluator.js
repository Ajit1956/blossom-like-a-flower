import localFlowerData from '../../../../assets/data/flower_data.json';
import {
  LEVEL_CONFIGS,
  ACCURACY_PASS_THRESHOLD,
  MASTERY_CORRECT_THRESHOLD,
  ADAPTIVE_MASTERY_CORRECT_COUNT,
  ADAPTIVE_MASTERY_SESSION_COUNT,
  RECOVERY_CONSECUTIVE_REQUIRED,
  recordDistinctSession,
  normalizeFlowerId,
  buildLevelPool,
} from './poolBuilder.js';
import { getCurrentLessonSignpost } from './lessonEngine.js';

/**
 * Updates user flower stats after an answer:
 * - timesSeen, timesCorrect, timesIncorrect, consecutiveCorrect, masteryCount
 * - Multi-session mastery: >= 4 correct responses across >= 3 separate sessions
 * - Recovery state: on error, transitions to RECOVERY, requiring 2 consecutive correct to clear
 * - Confusion map: logs confused flower IDs for intelligent future distractors
 */
export function evaluateAnswer(flowerId, isCorrect, userStats = {}, wrongChoiceId = null) {
  const currentStats = userStats.flowerStats || {};
  const prevFlower = currentStats[flowerId] || {
    timesSeen: 0,
    timesCorrect: 0,
    timesIncorrect: 0,
    consecutiveCorrect: 0,
    masteryCount: 0,
    isMastered: false,
    needsReview: false,
    masteryState: 'UNSEEN',
    recoveryCount: 0,
    distinctSessions: [],
    confusedWith: {},
  };

  const now = Date.now();
  const timesSeen = (prevFlower.timesSeen || 0) + 1;
  const timesCorrect = (prevFlower.timesCorrect || 0) + (isCorrect ? 1 : 0);
  const timesIncorrect = (prevFlower.timesIncorrect || 0) + (isCorrect ? 0 : 1);
  const consecutiveCorrect = isCorrect ? (prevFlower.consecutiveCorrect || 0) + 1 : 0;
  const masteryCount = (prevFlower.masteryCount || 0) + (isCorrect ? 1 : 0);

  // Update distinct sessions (4h cooldown)
  const distinctSessions = recordDistinctSession(prevFlower.distinctSessions, now);

  // Confusion map tracking
  const confusedWith = { ...(prevFlower.confusedWith || {}) };
  if (!isCorrect && wrongChoiceId) {
    const { str, padded, clean } = normalizeFlowerId(wrongChoiceId);
    const confusedKey = padded || str || clean;
    if (confusedKey && confusedKey !== flowerId) {
      confusedWith[confusedKey] = (confusedWith[confusedKey] || 0) + 1;
    }
  }

  // Determine initial state if migrating
  let prevMasteryState = prevFlower.masteryState;
  if (!prevMasteryState) {
    if (prevFlower.isMastered || prevFlower.masteryCount >= MASTERY_CORRECT_THRESHOLD) {
      prevMasteryState = 'MASTERED';
    } else if (prevFlower.timesSeen > 0) {
      prevMasteryState = prevFlower.needsReview ? 'RECOVERY' : 'LEARNING';
    } else {
      prevMasteryState = 'UNSEEN';
    }
  }

  let masteryState = prevMasteryState;
  let recoveryCount = prevFlower.recoveryCount || 0;
  let needsReview = prevFlower.needsReview || false;

  if (isCorrect) {
    if (masteryState === 'RECOVERY') {
      recoveryCount += 1;
      if (recoveryCount >= RECOVERY_CONSECUTIVE_REQUIRED) {
        needsReview = false;
        if ((timesCorrect >= ADAPTIVE_MASTERY_CORRECT_COUNT && distinctSessions.length >= ADAPTIVE_MASTERY_SESSION_COUNT) || prevFlower.isMastered) {
          masteryState = 'MASTERED';
        } else {
          masteryState = 'LEARNING';
        }
      }
    } else {
      if ((timesCorrect >= ADAPTIVE_MASTERY_CORRECT_COUNT && distinctSessions.length >= ADAPTIVE_MASTERY_SESSION_COUNT) || prevFlower.isMastered) {
        masteryState = 'MASTERED';
      } else if (timesSeen > 0) {
        masteryState = 'LEARNING';
      }
    }
  } else {
    needsReview = true;
    masteryState = 'RECOVERY';
    recoveryCount = 0;
  }

  const isMastered = (masteryState === 'MASTERED');
  const newlyMastered = isCorrect && !prevFlower.isMastered && isMastered;

  const updatedFlower = {
    ...prevFlower,
    timesSeen,
    timesCorrect,
    timesIncorrect,
    consecutiveCorrect,
    masteryCount,
    isMastered,
    masteryState,
    recoveryCount,
    needsReview,
    distinctSessions,
    confusedWith,
    lastSeen: now,
    lastAnswered: now,
    lastError: !isCorrect ? now : (prevFlower.lastError || null),
  };

  const updatedUserStats = {
    ...userStats,
    flowerStats: {
      ...currentStats,
      [flowerId]: updatedFlower,
    },
  };

  return {
    updatedUserStats,
    newlyMastered,
    updatedFlower,
  };
}

/**
 * Calculates mastery progress for a given level's tier.
 */
export function getLevelMasteryStats(database, userStats, levelId = 1) {
  const config = LEVEL_CONFIGS.find(l => l.id === levelId) || LEVEL_CONFIGS[0];
  const flowerStats = userStats?.flowerStats || {};

  // Build the candidate pool for this level
  const fullLevelPool = buildLevelPool(database, levelId);
  const tierFlowers = fullLevelPool.filter(f => f.rank >= config.minRank && f.rank <= config.maxRank);
  const tierTotal = tierFlowers.length || config.tierCount;

  let tierMasteredCount = 0;
  tierFlowers.forEach(flower => {
    const stats = flowerStats[flower.id];
    if (stats && (stats.isMastered || stats.masteryState === 'MASTERED' || stats.masteryCount >= MASTERY_CORRECT_THRESHOLD)) {
      tierMasteredCount++;
    }
  });

  const targetCount = (config.requiredToUnlockNext && config.requiredToUnlockNext > 0) ? config.requiredToUnlockNext : tierTotal;
  const isRequirementMet = targetCount > 0 ? tierMasteredCount >= targetCount : false;
  const remainingNeeded = Math.max(0, targetCount - tierMasteredCount);
  const progressRatio = targetCount > 0 ? Math.min(1, tierMasteredCount / targetCount) : 0;
  const progressPercent = Math.round(progressRatio * 100);

  return {
    levelId,
    levelName: config.name,
    badge: config.badge,
    tierMasteredCount,
    tierTotal,
    requiredCount: targetCount,
    isRequirementMet,
    remainingNeeded,
    progressRatio,
    progressPercent,
  };
}

/**
 * Evaluates session completion:
 * - Calculates session accuracy percentage
 * - Checks tier mastery progress: unlocks next level ONLY when user is well-versed
 *   with >= 80% (48 of 60 flowers) of the current tier!
 * - Compiles newly mastered flowers & items needing review
 */
export function evaluateSessionCompletion(sessionHistory, currentLevelId, unlockedLevelId, userStats, database) {
  const total = sessionHistory.length;
  const levelMastery = getLevelMasteryStats(database, userStats, currentLevelId);

  if (total === 0) {
    return {
      score: 0,
      total: 0,
      accuracy: 0,
      passedSession: false,
      passedTier: levelMastery.isRequirementMet,
      newTierUnlocked: false,
      nextLevelId: currentLevelId,
      levelMastery,
      newlyMasteredList: [],
      reviewList: [],
    };
  }

  const correctCount = sessionHistory.filter(h => h.isCorrect).length;
  const accuracy = Math.round((correctCount / total) * 100);
  const passedSession = accuracy >= ACCURACY_PASS_THRESHOLD;

  let newTierUnlocked = false;
  let nextLevelId = currentLevelId;

  // Level 2 (and subsequent levels) unlocked ONLY when user is well-versed with at least 80% (48 flowers)
  if (levelMastery.isRequirementMet && currentLevelId === unlockedLevelId && unlockedLevelId < LEVEL_CONFIGS.length) {
    newTierUnlocked = true;
    nextLevelId = unlockedLevelId + 1;
  } else if (unlockedLevelId > currentLevelId) {
    nextLevelId = unlockedLevelId;
  }

  // Newly mastered flowers in this session
  const newlyMasteredIds = new Set(
    sessionHistory.filter(h => h.newlyMastered).map(h => h.flower.id)
  );
  const newlyMasteredList = [];
  const seenMastered = new Set();
  sessionHistory.forEach(h => {
    if (newlyMasteredIds.has(h.flower.id) && !seenMastered.has(h.flower.id)) {
      newlyMasteredList.push(h.flower);
      seenMastered.add(h.flower.id);
    }
  });

  // Missed items that need review
  const reviewList = [];
  const seenReview = new Set();
  sessionHistory.forEach(h => {
    if (!h.isCorrect && !seenReview.has(h.flower.id)) {
      reviewList.push(h.flower);
      seenReview.add(h.flower.id);
    }
  });

  return {
    score: correctCount,
    total,
    accuracy,
    passedSession,
    passedTier: levelMastery.isRequirementMet,
    newTierUnlocked,
    nextLevelId,
    levelMastery,
    newlyMasteredList,
    reviewList,
  };
}

/**
 * Analyzes player performance to recommend the optimal game to focus on next.
 * Follows the learning progression: Game 1 -> Game 2 -> Game 3.
 * As soon as user crosses >= 80% accuracy in any of these games on the 10 flowers,
 * immediately prompts Game 4 to assess actual spontaneous recall performance.
 */
export function getAdaptiveGameRecommendation(progress, activeLevelId = 1) {
  const signpost = getCurrentLessonSignpost(progress, activeLevelId);
  if (signpost?.isLevelMastered) {
    return {
      recommendedGame: signpost.targetGame || 'GAME_1',
      targetLevel: signpost.targetLevel,
      gameName: 'Game 1',
      badge: '🎉',
      reason: `You have mastered all ${signpost.tierMasteredCount} flowers of Level ${activeLevelId}! Step into Level ${signpost.targetLevel}.`,
      promptText: signpost.promptText,
      accuracyNotice: 'Level Mastered!',
    };
  }

  const flowerStats = progress?.flowerStats || {};
  const entries = Object.entries(flowerStats);
  // Filter out any Game 5 sessions from core progress recommendation
  const recentSessions = (Array.isArray(progress?.recentSessions) ? progress.recentSessions : [])
    .filter(s => s.gameMode !== 'GAME_5');

  const lastSession = recentSessions[0];

  // 1. If user achieved >= 80% accuracy in Games 1, 2, or 3, follow the teacher signpost!
  if (lastSession && lastSession.gameMode !== 'GAME_4' && (lastSession.accuracy || 0) >= 80) {
    const targetGame = signpost?.targetGame || 'GAME_4';
    const gameName = targetGame === 'GAME_1' ? 'Game 1' : targetGame === 'GAME_2' ? 'Game 2' : targetGame === 'GAME_3' ? 'Game 3' : 'Game 4';
    return {
      recommendedGame: targetGame,
      targetLevel: signpost?.targetLevel,
      gameName,
      badge: targetGame === 'GAME_4' ? '🕊️' : '✨',
      reason: signpost?.promptText || `You crossed ${lastSession.accuracy}% accuracy! Proceed to next step.`,
      promptText: signpost?.promptText || `Play ${gameName} →`,
      accuracyNotice: `Session Accuracy: ${lastSession.accuracy}%`,
    };
  }

  // 2. If flowers are flagged for review/errors, recommend Game 2 for spiritual contemplation
  const reviewItems = entries.filter(([_, s]) => s.needsReview || (s.timesIncorrect > 0 && s.consecutiveCorrect < 2));
  if (reviewItems.length >= 2 && lastSession?.gameMode !== 'GAME_2') {
    return {
      recommendedGame: 'GAME_2',
      gameName: 'Game 2',
      badge: '🌿',
      reason: `You have ${reviewItems.length} flowers needing contemplation. Deepen retention through Mother's spiritual significance.`,
      promptText: 'Contemplate in Game 2 →',
      accuracyNotice: null,
    };
  }

  // 3. Step-by-step game progression: Game 1 -> Game 2 -> Game 3 -> Game 1
  if (lastSession?.gameMode === 'GAME_1') {
    return {
      recommendedGame: 'GAME_2',
      gameName: 'Game 2',
      badge: '🌿',
      reason: 'Continue your learning sequence with Mother’s spiritual significance in Game 2.',
      promptText: 'Play Game 2 →',
      accuracyNotice: null,
    };
  }

  if (lastSession?.gameMode === 'GAME_2') {
    return {
      recommendedGame: 'GAME_3',
      gameName: 'Game 3',
      badge: '🌸',
      reason: 'Reinforce your memory with harmonious matching in Game 3.',
      promptText: 'Play Game 3 →',
      accuracyNotice: null,
    };
  }

  if (lastSession?.gameMode === 'GAME_3') {
    return {
      recommendedGame: 'GAME_1',
      gameName: 'Game 1',
      badge: '🌱',
      reason: 'Sharpen swift visual identification in Game 1.',
      promptText: 'Play Game 1 →',
      accuracyNotice: null,
    };
  }

  // Default: Start with Game 1
  return {
    recommendedGame: 'GAME_1',
    gameName: 'Game 1',
    badge: '🌸',
    reason: `Build visual familiarity with blossoms across Level ${activeLevelId}.`,
    promptText: 'Play Game 1 →',
    accuracyNotice: null,
  };
}

/**
 * Returns flowers in the current tier that need review/contemplation.
 * Resilient to different ID string/number formats and padding.
 */
export function getWeaknessFlowers(database, progress, activeLevelId = 1) {
  const flowerStats = progress?.flowerStats || {};
  const pool = buildLevelPool(database, activeLevelId);

  // Build a lookup map that matches raw ID, padded 3-digit ID, and unpadded clean ID
  const flowerMap = new Map();
  const registerFlower = (f) => {
    if (!f || f.id === undefined || f.id === null) return;
    const rawStr = String(f.id).trim();
    const padded = rawStr.padStart(3, '0');
    const clean = rawStr.replace(/^0+/, '');
    flowerMap.set(rawStr, f);
    flowerMap.set(padded, f);
    flowerMap.set(clean, f);
  };

  pool.forEach(registerFlower);
  // Also register local flower data fallback so no flower is ever missing
  if (Array.isArray(localFlowerData)) {
    localFlowerData.forEach(registerFlower);
  }

  const weaknesses = [];
  const seenWeaknessIds = new Set();

  for (const [idKey, stats] of Object.entries(flowerStats)) {
    if (stats && (stats.needsReview || stats.masteryState === 'RECOVERY' || (stats.timesIncorrect > 0 && stats.consecutiveCorrect < 2))) {
      const flower = flowerMap.get(String(idKey).trim()) 
        || flowerMap.get(String(idKey).padStart(3, '0')) 
        || flowerMap.get(String(idKey).replace(/^0+/, ''));

      if (flower && !seenWeaknessIds.has(flower.id)) {
        seenWeaknessIds.add(flower.id);
        weaknesses.push({
          ...flower,
          stats,
          timesSeen: stats.timesSeen || 0,
          timesIncorrect: stats.timesIncorrect || 0,
          timesCorrect: stats.timesCorrect || 0,
          consecutiveCorrect: stats.consecutiveCorrect || 0,
          masteryState: stats.masteryState || (stats.needsReview ? 'RECOVERY' : 'LEARNING'),
          recoveryCount: stats.recoveryCount || 0,
          confusedWith: stats.confusedWith || {},
        });
      }
    }
  }

  weaknesses.sort((a, b) => (b.timesIncorrect || 0) - (a.timesIncorrect || 0));
  return weaknesses.slice(0, 10);
}
