import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getActiveProfileId,
  getProfilePlantTypeKey,
} from './profileStorage.js';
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

/**
 * Automatically sanitizes and caps Plant Type progress to prevent unbounded logs.
 */
export function sanitizePlantTypeData(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;

  const sessionsPlayed = Math.max(0, Number(parsed.sessionsPlayed) || 0);
  const totalScore = Math.max(0, Number(parsed.totalScore) || 0);
  const totalAnswered = Math.max(0, Number(parsed.totalAnswered) || 0);

  // Strictly keep only latest 10 sessions
  const recentSessions = (Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [])
    .slice(0, 10)
    .map(s => ({
      id: s.id || `plant_${Date.now()}`,
      date: Number(s.date) || Date.now(),
      gameMode: 'GAME_5',
      gameName: 'Game 5',
      score: Math.max(0, Number(s.score) || 0),
      total: Math.max(1, Number(s.total) || 10),
      accuracy: Math.round(((Number(s.score) || 0) / Math.max(1, Number(s.total) || 10)) * 100),
      levelId: Math.max(1, Math.min(5, Number(s.levelId) || 1)),
    }));

  // Clean flowerStats
  const cleanFlowerStats = {};
  if (parsed.flowerStats && typeof parsed.flowerStats === 'object') {
    Object.entries(parsed.flowerStats).forEach(([fid, st]) => {
      if (st && typeof st === 'object') {
        cleanFlowerStats[fid] = {
          ...st,
          distinctSessions: Array.isArray(st.distinctSessions) ? st.distinctSessions.slice(-10) : [],
        };
      }
    });
  }

  return {
    sessionsPlayed,
    totalScore,
    totalAnswered,
    recentSessions,
    flowerStats: cleanFlowerStats,
    typeStats: parsed.typeStats && typeof parsed.typeStats === 'object' ? parsed.typeStats : {},
  };
}

/**
 * Game 5 (Plant Type) Independent Progress Tracking
 * Tracks flower-level plant type mastery across 60-flower levels.
 */
export async function loadPlantTypeProgress(optionalProfileId) {
  try {
    const activeId = optionalProfileId || await getActiveProfileId();
    const plantKey = getProfilePlantTypeKey(activeId);
    const raw = await AsyncStorage.getItem(plantKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      const sanitized = sanitizePlantTypeData(parsed);
      if (sanitized) return sanitized;
    }
  } catch (e) {
    console.warn('[AsyncStorage] Error loading plant type progress:', e.message);
  }
  return {
    sessionsPlayed: 0,
    totalScore: 0,
    totalAnswered: 0,
    recentSessions: [],
    flowerStats: {},
    typeStats: {},
  };
}

export async function savePlantTypeProgress(progress, optionalProfileId) {
  try {
    if (!progress) return;
    const sanitized = sanitizePlantTypeData(progress) || progress;
    const activeId = optionalProfileId || await getActiveProfileId();
    const plantKey = getProfilePlantTypeKey(activeId);
    await AsyncStorage.setItem(plantKey, JSON.stringify(sanitized));
    return sanitized;
  } catch (e) {
    console.warn('[AsyncStorage] Error saving plant type progress:', e.message);
  }
}

export async function recordPlantTypeSessionResult(baseProgress, sessionData) {
  try {
    const activeId = await getActiveProfileId();
    const plantKey = getProfilePlantTypeKey(activeId);
    const progress = baseProgress || await loadPlantTypeProgress(activeId);
    const currentRecent = Array.isArray(progress.recentSessions) ? [...progress.recentSessions] : [];

    const rawTotal = Number(sessionData.total) || 10;
    const total = Math.max(1, rawTotal);
    const rawScore = Number(sessionData.score) || 0;
    const score = Math.max(0, Math.min(rawScore, total));
    const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

    const newEntry = {
      id: `plant_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      date: Date.now(),
      gameMode: 'GAME_5',
      gameName: 'Game 5',
      score,
      total,
      accuracy,
      levelId: sessionData.levelId || 1,
    };

    const updatedRecent = [newEntry, ...currentRecent].slice(0, 10);
    const updatedProgress = {
      ...progress,
      recentSessions: updatedRecent,
      sessionsPlayed: (progress.sessionsPlayed || 0) + 1,
      totalScore: (progress.totalScore || 0) + score,
      totalAnswered: (progress.totalAnswered || 0) + total,
    };

    await AsyncStorage.setItem(plantKey, JSON.stringify(updatedProgress));
    return updatedProgress;
  } catch (e) {
    console.warn('[AsyncStorage] Error recording plant type session:', e.message);
    return baseProgress;
  }
}

export function evaluatePlantTypeAnswer(arg1, arg2, arg3, arg4, arg5) {
  let flowerId, plantType, isCorrect, plantProgress, wrongPlantType;
  if (typeof arg1 === 'object' && arg1 !== null) {
    // Legacy signature: (plantProgress, plantType, isCorrect)
    plantProgress = arg1;
    plantType = arg2;
    isCorrect = !!arg3;
    flowerId = null;
    wrongPlantType = null;
  } else {
    // New signature: (flowerId, plantType, isCorrect, plantProgress, wrongPlantType)
    flowerId = arg1;
    plantType = arg2;
    isCorrect = !!arg3;
    plantProgress = arg4;
    wrongPlantType = arg5 || null;
  }

  const currentFlowerStats = { ...(plantProgress?.flowerStats || {}) };
  const currentTypeStats = { ...(plantProgress?.typeStats || {}) };
  let newlyMastered = false;
  const now = Date.now();

  if (flowerId) {
    const { str, padded, clean } = normalizeFlowerId(flowerId);
    const fid = padded || str || String(flowerId);
    const prev = currentFlowerStats[fid] || {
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
      confusedTypes: {},
      plantType: String(plantType || '').trim(),
    };

    const timesSeen = (prev.timesSeen || 0) + 1;
    const timesCorrect = (prev.timesCorrect || 0) + (isCorrect ? 1 : 0);
    const timesIncorrect = (prev.timesIncorrect || 0) + (isCorrect ? 0 : 1);
    const consecutiveCorrect = isCorrect ? (prev.consecutiveCorrect || 0) + 1 : 0;
    const masteryCount = (prev.masteryCount || 0) + (isCorrect ? 1 : 0);

    // Update distinct learning sessions (4h cooldown)
    const distinctSessions = recordDistinctSession(prev.distinctSessions, now);

    // Confusion map for plant types
    const confusedTypes = { ...(prev.confusedTypes || {}) };
    if (!isCorrect && wrongPlantType) {
      const wt = String(wrongPlantType).trim();
      if (wt) {
        confusedTypes[wt] = (confusedTypes[wt] || 0) + 1;
      }
    }

    // Determine initial state if migrating
    let prevMasteryState = prev.masteryState;
    if (!prevMasteryState) {
      if (prev.isMastered || prev.masteryCount >= MASTERY_CORRECT_THRESHOLD) {
        prevMasteryState = 'MASTERED';
      } else if (prev.timesSeen > 0) {
        prevMasteryState = prev.needsReview ? 'RECOVERY' : 'LEARNING';
      } else {
        prevMasteryState = 'UNSEEN';
      }
    }

    let masteryState = prevMasteryState;
    let recoveryCount = prev.recoveryCount || 0;
    let needsReview = prev.needsReview || false;

    if (isCorrect) {
      if (masteryState === 'RECOVERY') {
        recoveryCount += 1;
        if (recoveryCount >= RECOVERY_CONSECUTIVE_REQUIRED) {
          needsReview = false;
          if ((timesCorrect >= ADAPTIVE_MASTERY_CORRECT_COUNT && distinctSessions.length >= ADAPTIVE_MASTERY_SESSION_COUNT) || prev.isMastered) {
            masteryState = 'MASTERED';
          } else {
            masteryState = 'LEARNING';
          }
        }
      } else {
        if ((timesCorrect >= ADAPTIVE_MASTERY_CORRECT_COUNT && distinctSessions.length >= ADAPTIVE_MASTERY_SESSION_COUNT) || prev.isMastered) {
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
    newlyMastered = isCorrect && !prev.isMastered && isMastered;

    currentFlowerStats[fid] = {
      ...prev,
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
      confusedTypes,
      plantType: String(plantType || prev.plantType || '').trim(),
      lastSeen: now,
      lastAnswered: now,
      lastError: !isCorrect ? now : (prev.lastError || null),
    };
  }

  const cleanType = String(plantType || 'Unknown').trim();
  const entry = currentTypeStats[cleanType] || { correct: 0, total: 0 };
  currentTypeStats[cleanType] = {
    correct: isCorrect ? entry.correct + 1 : entry.correct,
    total: entry.total + 1,
  };

  const updatedProgress = {
    ...plantProgress,
    flowerStats: currentFlowerStats,
    typeStats: currentTypeStats,
  };

  return {
    ...updatedProgress,
    updatedProgress,
    newlyMastered,
  };
}

export function getPlantTypeLevelMastery(database, plantProgress, levelId = 1) {
  const config = LEVEL_CONFIGS.find(l => l.id === levelId) || LEVEL_CONFIGS[0];
  const fullLevelPool = buildLevelPool(database, levelId);
  const flowerStats = plantProgress?.flowerStats || {};

  const minRank = (levelId - 1) * 60 + 1;
  const maxRank = levelId * 60;
  const tierFlowers = (levelId === 5)
    ? fullLevelPool
    : fullLevelPool.filter(f => f.rank >= minRank && f.rank <= maxRank);
  const tierTotal = tierFlowers.length || 60;

  const masteredFlowers = [];
  const learningFlowers = [];
  let tierMasteredCount = 0;

  tierFlowers.forEach(flower => {
    const { str, padded, clean } = normalizeFlowerId(flower.id);
    const stats = flowerStats[padded] || flowerStats[str] || flowerStats[clean];
    if (stats && (stats.isMastered || stats.masteryState === 'MASTERED' || stats.masteryCount >= MASTERY_CORRECT_THRESHOLD)) {
      tierMasteredCount++;
      masteredFlowers.push({ ...flower, stats });
    } else if (stats && stats.timesSeen > 0) {
      learningFlowers.push({ ...flower, stats });
    }
  });

  const progressPercent = tierTotal > 0 ? Math.round((tierMasteredCount / tierTotal) * 100) : 0;
  const requiredToUnlockNext = Math.ceil(tierTotal * (ACCURACY_PASS_THRESHOLD / 100)); // 80% (48 of 60)
  const isRequirementMet = tierMasteredCount >= requiredToUnlockNext;
  const remainingNeeded = Math.max(0, requiredToUnlockNext - tierMasteredCount);

  return {
    levelId,
    levelName: config.name,
    tierTotal,
    tierMasteredCount,
    progressPercent,
    isRequirementMet,
    remainingNeeded,
    masteredFlowers,
    learningFlowers,
    totalFlowers: tierFlowers.length,
  };
}
