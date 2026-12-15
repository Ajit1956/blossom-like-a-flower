import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getActiveProfileId,
  getProfileProgressKey,
  getProfilePlantTypeKey,
} from './profileStorage.js';

/**
 * Automatically sanitizes, self-heals, and caps progress data to prevent storage bloat or corrupted state.
 */
export function sanitizeProgressData(parsed) {
  if (!parsed || typeof parsed !== 'object') return null;

  const unlockedLevel = Math.max(1, Math.min(5, Number(parsed.unlockedLevel) || 1));
  const currentLevel = Math.max(1, Math.min(5, Number(parsed.currentLevel) || 1));
  const sessionsPlayed = Math.max(0, Number(parsed.sessionsPlayed) || 0);
  const totalScore = Math.max(0, Number(parsed.totalScore) || 0);

  // Strictly keep only the 10 most recent session records (auto-pruning old match logs)
  const recentSessions = (Array.isArray(parsed.recentSessions) ? parsed.recentSessions : [])
    .filter(s => s && typeof s === 'object' && s.gameMode !== 'GAME_5')
    .slice(0, 10)
    .map(s => {
      const total = Math.max(1, Number(s.total) || 10);
      const score = Math.max(0, Math.min(Number(s.score) || 0, total));
      return {
        id: s.id || `sess_${Date.now()}`,
        date: Number(s.date) || Date.now(),
        gameMode: s.gameMode || 'GAME_1',
        gameName: s.gameName || 'Game 1',
        score,
        total,
        accuracy: Math.round((score / total) * 100),
        levelId: Math.max(1, Math.min(5, Number(s.levelId) || 1)),
      };
    });

  // Self-heal flower stats: cap distinctSessions per flower to 10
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
    unlockedLevel,
    currentLevel,
    flowerStats: cleanFlowerStats,
    sessionsPlayed,
    totalScore,
    recentSessions,
    lessonProgress: parsed.lessonProgress || {
      currentBatch: 1,
      currentSubBlock: 'A',
      currentStep: 1,
      unlockedBatch: 1,
    },
    isFreeProgression: !!parsed.isFreeProgression,
  };
}

/**
 * Loads game progress from AsyncStorage.
 * Cleans up old legacy keys so that new progressive micro-batch testing starts pristine.
 */
export async function loadGameProgress(optionalProfileId) {
  try {
    const activeId = optionalProfileId || await getActiveProfileId();
    const storageKey = getProfileProgressKey(activeId);

    if (activeId === 'profile_1') {
      // Proactively purge old legacy storage versions for profile 1
      await AsyncStorage.multiRemove([
        '@blossom_game_progress_v1',
        '@blossom_game_progress_v2',
        '@blossom_game_progress_v3',
        '@blossom_game_progress_v4_microbatch',
      ]);
    }

    const raw = await AsyncStorage.getItem(storageKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      const sanitized = sanitizeProgressData(parsed);
      if (sanitized) return sanitized;
    }
  } catch (err) {
    console.warn('[ProgressionEngine] Error loading progress:', err.message);
  }

  return {
    unlockedLevel: 1,
    currentLevel: 1,
    flowerStats: {},
    sessionsPlayed: 0,
    totalScore: 0,
    recentSessions: [],
    lessonProgress: {
      currentBatch: 1,
      currentSubBlock: 'A',
      currentStep: 1,
      unlockedBatch: 1,
    },
    isFreeProgression: false,
  };
}

/**
 * Saves game progress to AsyncStorage with safe merging to prevent data loss.
 */
export async function saveGameProgress(progress, optionalProfileId) {
  try {
    if (!progress) return;
    const sanitized = sanitizeProgressData(progress) || progress;
    const activeId = optionalProfileId || await getActiveProfileId();
    const storageKey = getProfileProgressKey(activeId);
    await AsyncStorage.setItem(storageKey, JSON.stringify(sanitized));
    return sanitized;
  } catch (err) {
    console.warn('[ProgressionEngine] Error saving progress:', err.message);
  }
}

/**
 * Records a session summary into recentSessions history (keeps last 10).
 */
export async function recordSessionResult(progress, sessionData) {
  if (!sessionData || !sessionData.total) return progress;

  const activeId = await getActiveProfileId();
  const storageKey = getProfileProgressKey(activeId);

  // Retrieve existing stored progress first to ensure no stale closure overwrite
  let baseProgress = progress || {};
  try {
    const raw = await AsyncStorage.getItem(storageKey);
    if (raw) {
      const stored = JSON.parse(raw);
      if (stored && typeof stored === 'object') {
        baseProgress = {
          ...stored,
          ...progress,
          flowerStats: {
            ...(stored.flowerStats || {}),
            ...(progress?.flowerStats || {}),
          },
          recentSessions: Array.isArray(stored.recentSessions) && stored.recentSessions.length > 0 
            ? stored.recentSessions 
            : (progress?.recentSessions || []),
        };
      }
    }
  } catch (e) {}

  const currentRecent = Array.isArray(baseProgress.recentSessions) ? [...baseProgress.recentSessions] : [];
  
  const rawTotal = Number(sessionData.total) || 10;
  const total = Math.max(1, rawTotal);
  const rawScore = Number(sessionData.score) || 0;
  const score = Math.max(0, Math.min(rawScore, total));
  const accuracy = total > 0 ? Math.round((score / total) * 100) : 0;

  const newEntry = {
    id: `sess_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    date: Date.now(),
    gameMode: sessionData.gameMode || 'GAME_1',
    gameName: sessionData.gameName || 'Game 1',
    score,
    total,
    accuracy,
    levelId: sessionData.levelId || baseProgress.currentLevel || 1,
  };

  const updatedRecent = [newEntry, ...currentRecent].slice(0, 10);
  const updatedProgress = {
    ...baseProgress,
    recentSessions: updatedRecent,
    sessionsPlayed: (baseProgress.sessionsPlayed || 0) + 1,
    totalScore: (baseProgress.totalScore || 0) + score,
  };

  await AsyncStorage.setItem(storageKey, JSON.stringify(updatedProgress));
  return updatedProgress;
}

/**
 * Clears past session round history, recent mistakes, and rewinds the lesson stepper,
 * while intentionally PRESERVING unlocked levels and mastered flower badges.
 */
export async function clearSessionHistoryOnly(options = {}) {
  const { keepUnlockedLevels = true } = options;
  const activeId = await getActiveProfileId();
  const storageKey = getProfileProgressKey(activeId);

  try {
    const raw = await AsyncStorage.getItem(storageKey);
    let existing = {};
    if (raw) {
      try {
        existing = JSON.parse(raw) || {};
      } catch (_) {}
    }

    const currentLevel = existing.currentLevel || 1;
    const unlockedLevel = keepUnlockedLevels ? Math.max(existing.unlockedLevel || 1, 1) : 1;

    // Reset lesson stepper to start of the current level
    const cleanProgress = {
      ...existing,
      unlockedLevel,
      currentLevel,
      sessionsPlayed: 0,
      recentSessions: [], // Purge old round history & past mistake records
      lessonProgress: {
        currentBatch: 1,
        currentSubBlock: 'A',
        currentStep: 1,
        unlockedBatch: 1,
      },
    };

    await AsyncStorage.setItem(storageKey, JSON.stringify(cleanProgress));
    return cleanProgress;
  } catch (err) {
    console.warn('[ProgressionEngine] Error clearing session history:', err.message);
  }
}

/**
 * Directly unlocks a higher level (e.g., Level 2 or 3) on the active profile.
 */
export async function unlockLevelDirectly(levelId = 2) {
  const targetLevel = Math.max(1, Math.min(5, Number(levelId) || 2));
  const activeId = await getActiveProfileId();
  const storageKey = getProfileProgressKey(activeId);

  try {
    const raw = await AsyncStorage.getItem(storageKey);
    let existing = {};
    if (raw) {
      try {
        existing = JSON.parse(raw) || {};
      } catch (_) {}
    }

    const newUnlocked = Math.max(existing.unlockedLevel || 1, targetLevel);
    const updated = {
      ...existing,
      unlockedLevel: newUnlocked,
      currentLevel: targetLevel,
      lessonProgress: {
        ...(existing.lessonProgress || {}),
        currentBatch: 1,
        currentSubBlock: 'A',
        currentStep: 1,
        unlockedBatch: 1,
      },
    };

    await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('[ProgressionEngine] Error unlocking level directly:', err.message);
  }
}

/**
 * Toggles or sets free progression mode (true = all levels accessible; false = sequential locks).
 */
export async function setProgressionMode(isFree, optionalProfileId) {
  try {
    const targetId = optionalProfileId || await getActiveProfileId();
    const storageKey = getProfileProgressKey(targetId);
    const raw = await AsyncStorage.getItem(storageKey);
    let existing = {};
    if (raw) {
      try { existing = JSON.parse(raw) || {}; } catch (_) {}
    }
    const updated = {
      ...existing,
      isFreeProgression: !!isFree,
    };
    await AsyncStorage.setItem(storageKey, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.warn('[ProgressionEngine] Error setting progression mode:', err.message);
    return null;
  }
}

/**
 * Resets all game progress for the active (or specified) profile and returns a pristine initial state.
 */
export async function resetAllGameProgress(optionalProfileId) {
  const targetId = optionalProfileId || await getActiveProfileId();
  const storageKey = getProfileProgressKey(targetId);
  const plantKey = getProfilePlantTypeKey(targetId);

  const cleanInitial = {
    unlockedLevel: 1,
    currentLevel: 1,
    flowerStats: {},
    sessionsPlayed: 0,
    totalScore: 0,
    recentSessions: [],
    lessonProgress: {
      currentBatch: 1,
      currentSubBlock: 'A',
      currentStep: 1,
      unlockedBatch: 1,
    },
    isFreeProgression: false,
  };

  try {
    if (targetId === 'profile_1') {
      await AsyncStorage.multiRemove([
        '@blossom_game_progress_v1',
        '@blossom_game_progress_v2',
        '@blossom_game_progress_v3',
        '@blossom_game_progress_v4_microbatch',
        storageKey,
      ]);
    } else {
      await AsyncStorage.removeItem(storageKey);
    }
    await AsyncStorage.setItem(storageKey, JSON.stringify(cleanInitial));

    // Also reset plant type progress for this profile
    const cleanPlantInitial = {
      sessionsPlayed: 0,
      totalScore: 0,
      totalAnswered: 0,
      recentSessions: [],
      flowerStats: {},
      typeStats: {},
    };
    await AsyncStorage.setItem(plantKey, JSON.stringify(cleanPlantInitial));
  } catch (err) {
    console.warn('[ProgressionEngine] Error resetting progress:', err.message);
  }

  return cleanInitial;
}
