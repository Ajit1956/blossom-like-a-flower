import {
  LEVEL_CONFIGS,
  BATCHES_PER_LEVEL,
  FLOWERS_PER_BATCH,
  FLOWERS_PER_SUB_BLOCK,
  ACCURACY_PASS_THRESHOLD,
  buildLevelPool,
  normalizeFlowerId,
  shuffleArray,
} from './poolBuilder.js';

/**
 * Returns flowers for a specific batch and sub-blocks (A & B) for a given level (1 to 4).
 */
export function getLessonBatchFlowers(database, levelId = 1, batchNumber = 1) {
  const pool = buildLevelPool(database, levelId);
  const minRank = (levelId - 1) * 60 + 1;
  const maxRank = levelId * 60;
  const tierFlowers = pool.filter(f => f.rank >= minRank && f.rank <= maxRank);

  const batchIndex = Math.max(0, Math.min(BATCHES_PER_LEVEL - 1, (batchNumber || 1) - 1));
  const startIdx = batchIndex * FLOWERS_PER_BATCH;
  const batchFlowers = tierFlowers.slice(startIdx, startIdx + FLOWERS_PER_BATCH);

  const subBlockA = batchFlowers.slice(0, FLOWERS_PER_SUB_BLOCK);
  const subBlockB = batchFlowers.slice(FLOWERS_PER_SUB_BLOCK, FLOWERS_PER_BATCH);

  return { batchFlowers, subBlockA, subBlockB, batchNumber };
}

/**
 * Calculates all flowers from batches/sub-blocks previously covered in this level.
 * Level 1 has 3 batches of 20 blooms (each having Sub-blocks A and B = 6 sub-blocks of 10 blooms).
 * E.g., at Batch 3B (blooms 51–60), the historical pool includes blooms 1–50 (including Batch 1!).
 */
export function getHistoricalLearnedFlowers(tierFlowers, currentBatch = 1, currentSubBlock = 'A') {
  const currentSubBlockIndex = (Number(currentBatch || 1) - 1) * 2 + (currentSubBlock === 'B' ? 1 : 0);
  if (currentSubBlockIndex <= 0 || !Array.isArray(tierFlowers)) {
    return []; // No historical flowers yet on Day 1 / Batch 1A
  }
  const priorFlowerCount = Math.min(tierFlowers.length, currentSubBlockIndex * 10);
  return tierFlowers.slice(0, priorFlowerCount);
}

/**
 * Intelligently selects 2–3 historical retention anchors from previous batches:
 * Priority 1: Earlier flowers currently in RECOVERY or with recent errors.
 * Priority 2: Earlier flowers longest unseen (oldest lastSeen) to prevent memory decay.
 * Priority 3: Earlier flowers awaiting their 3rd session to confirm durable mastery.
 */
export function selectHistoricalRetentionAnchors(historicalFlowers, flowerStats = {}, count = 3) {
  if (!Array.isArray(historicalFlowers) || historicalFlowers.length === 0) return [];

  const recoveryItems = [];
  const consolidationItems = [];
  const dormantItems = [];

  historicalFlowers.forEach(flower => {
    const { str, padded, clean } = normalizeFlowerId(flower.id);
    const s = flowerStats[padded] || flowerStats[str] || flowerStats[clean] || {};
    if (s.masteryState === 'RECOVERY' || s.needsReview) {
      recoveryItems.push({ flower, stat: s });
    } else if (Array.isArray(s.distinctSessions) && s.distinctSessions.length === 2 && s.timesCorrect >= 3) {
      consolidationItems.push({ flower, stat: s });
    } else {
      dormantItems.push({ flower, stat: s });
    }
  });

  // Sort recovery by most recent error
  recoveryItems.sort((a, b) => (b.stat.lastError || 0) - (a.stat.lastError || 0));

  // Sort dormant by oldest lastSeen (longest unseen)
  dormantItems.sort((a, b) => (a.stat.lastSeen || 0) - (b.stat.lastSeen || 0));

  const anchors = [];
  const addAnchor = (item) => {
    if (item && !anchors.some(a => a.id === item.flower.id) && anchors.length < count) {
      anchors.push(item.flower);
    }
  };

  // Priority 1: Recovery items (up to 2)
  for (const item of recoveryItems) {
    if (anchors.length >= count) break;
    addAnchor(item);
  }

  // Priority 2: Longest unseen dormant items
  for (const item of dormantItems) {
    if (anchors.length >= count) break;
    addAnchor(item);
  }

  // Priority 3: Consolidation items awaiting 3rd session
  for (const item of consolidationItems) {
    if (anchors.length >= count) break;
    addAnchor(item);
  }

  // Fallback: Random from historical pool
  if (anchors.length < count) {
    const shuffled = shuffleArray(historicalFlowers.filter(f => !anchors.some(a => a.id === f.id)));
    for (const f of shuffled) {
      if (anchors.length >= count) break;
      anchors.push(f);
    }
  }

  return anchors;
}

/**
 * Curates a flexible, dynamic session pool without rigid 10-flower silos:
 * - 60% Active Frontier Blooms (Unmastered, In-Progress, and Recovery from current level)
 * - 40% Spaced Revision & Retention (Mastered flowers from earlier levels e.g. Level 1 while in Level 2,
 *   plus dormant blooms longest unseen).
 * - Always provides high variety with zero duplicate flowers within the session.
 */
export function getLessonSessionPool(database, progress, levelId = 1, gameMode = 'GAME_1') {
  const pool = buildLevelPool(database, levelId);
  const minRank = (levelId - 1) * 60 + 1;
  const maxRank = levelId * 60;
  const tierFlowers = pool.filter(f => f.rank >= minRank && f.rank <= maxRank);
  const eligibleTier = tierFlowers.length > 0 ? tierFlowers : pool;
  const flowerStats = progress?.flowerStats || {};

  // Level 5: full garden with plant-type filter if game 5
  if (levelId === 5) {
    const candidatePool = gameMode === 'GAME_5'
      ? eligibleTier.filter(f => f.plant_type && f.plant_type.trim())
      : eligibleTier;
    const sessionTarget10 = shuffleArray(candidatePool).slice(0, 10);
    sessionTarget10.distractorPool = candidatePool;
    return sessionTarget10;
  }

  // --- 1. Identify Active Learning Frontier for Current Level ---
  const lesson = progress?.lessonProgress || {
    currentBatch: 1,
    currentSubBlock: 'A',
    currentStep: 1,
    unlockedBatch: 1,
  };

  const { batchFlowers, subBlockA, subBlockB } = getLessonBatchFlowers(database, levelId, lesson.currentBatch);
  const isTargetBlockA = lesson.currentSubBlock === 'A';
  const target10 = isTargetBlockA ? subBlockA : subBlockB;
  const activeTargetPool = (target10 && target10.length > 0) ? target10 : batchFlowers.slice(0, 10);
  const activeIdsSet = new Set(activeTargetPool.map(f => String(f.id)));

  // --- 2. Build Cross-Level Historical Revision Pool ---
  // If in Level 2 or higher: include all flowers from previous levels (e.g. Level 1 while in Level 2)!
  const historicalCandidates = [];
  if (levelId > 1) {
    const prevMaxRank = (levelId - 1) * 60;
    const prevLevelsFlowers = pool.filter(f => f.rank <= prevMaxRank);
    historicalCandidates.push(...prevLevelsFlowers);
  }

  // Also include previously covered flowers from the current level
  const currentLevelPrior = getHistoricalLearnedFlowers(tierFlowers, lesson.currentBatch, lesson.currentSubBlock);
  historicalCandidates.push(...currentLevelPrior);

  // Filter out any flowers currently in the active 10
  const eligibleHistorical = historicalCandidates.filter(f => !activeIdsSet.has(String(f.id)));

  // If eligibleHistorical has fewer than 4 blooms (e.g. Day 1 Level 1),
  // supplement with other common flowers in the current tier (ranks 11–60) so there is ALWAYS variety!
  if (eligibleHistorical.length < 4) {
    const otherTierFlowers = eligibleTier.filter(f => !activeIdsSet.has(String(f.id)));
    eligibleHistorical.push(...shuffleArray(otherTierFlowers).slice(0, 10));
  }

  // --- 3. Intelligent Selection of 4 Spaced Revision Anchors ---
  // Prioritizes: 1) Recovery/errors, 2) Longest unseen mastered flowers, 3) Familiar blooms
  const retentionAnchors = selectHistoricalRetentionAnchors(eligibleHistorical, flowerStats, 4);

  // --- 4. Select Active Challenge Blooms (6 blooms) ---
  // Segregate active target flowers by friction
  const activeRecovery = [];
  const activeLearning = [];
  const activeUnseen = [];

  activeTargetPool.forEach(f => {
    const { str, padded, clean } = normalizeFlowerId(f.id);
    const s = flowerStats[padded] || flowerStats[str] || flowerStats[clean] || {};
    if (s.masteryState === 'RECOVERY' || s.needsReview) {
      activeRecovery.push(f);
    } else if (s.timesSeen > 0 && !s.isMastered && s.masteryState !== 'MASTERED') {
      activeLearning.push(f);
    } else {
      activeUnseen.push(f);
    }
  });

  const prioritizedActive = [
    ...shuffleArray(activeRecovery),
    ...shuffleArray(activeLearning),
    ...shuffleArray(activeUnseen),
  ];

  const activeNeeded = Math.max(1, 10 - retentionAnchors.length);
  const activeFocus = prioritizedActive.slice(0, activeNeeded);

  // Combine active focus + retention anchors
  const sessionFlowers = [...activeFocus, ...retentionAnchors];
  const sessionIds = new Set(sessionFlowers.map(f => String(f.id)));

  // If total < 10, backfill from eligibleTier
  if (sessionFlowers.length < 10) {
    const remaining = eligibleTier.filter(f => !sessionIds.has(String(f.id)));
    sessionFlowers.push(...shuffleArray(remaining).slice(0, 10 - sessionFlowers.length));
  }

  const session10 = shuffleArray(sessionFlowers.slice(0, 10));
  session10.distractorPool = pool.filter(f => f.rank <= maxRank);
  return session10;
}

/**
 * Returns insightful teacher guidance and recommended game mode.
 * Detects 60-flower level mastery milestones and guides the student step-by-step.
 */
export function getCurrentLessonSignpost(progress, activeLevelId = 1) {
  if (activeLevelId === 5) {
    return {
      levelId: 5,
      batch: 1,
      subBlock: 'A',
      step: 1,
      targetGame: 'GAME_1',
      promptText: 'Explore Advanced Grove in Game 1',
      contextLabel: 'Level 5 • Advanced Grove (All 225 Blooms)',
      isCheckpoint: false,
      isBatchTest: false,
      isAdvanced: true,
    };
  }

  // Check 60-flower Level Mastery Milestone
  const pool = buildLevelPool(null, activeLevelId);
  const minRank = (activeLevelId - 1) * 60 + 1;
  const maxRank = activeLevelId * 60;
  const tierFlowers = pool.filter(f => f.rank >= minRank && f.rank <= maxRank);
  const tierTotal = tierFlowers.length || 60;

  const flowerStats = progress?.flowerStats || {};
  let tierMasteredCount = 0;
  tierFlowers.forEach(f => {
    const { str, padded, clean } = normalizeFlowerId(f.id);
    const s = flowerStats[padded] || flowerStats[str] || flowerStats[clean] || {};
    if (s.isMastered || s.masteryState === 'MASTERED' || (s.masteryCount && s.masteryCount >= 3)) {
      tierMasteredCount++;
    }
  });

  // If user mastered all 60 flowers of this level: Celebratory Next-Level Invitation!
  if (tierMasteredCount >= tierTotal && activeLevelId < 4) {
    const nextLvl = activeLevelId + 1;
    const nextCfg = LEVEL_CONFIGS.find(l => l.id === nextLvl) || LEVEL_CONFIGS[1];
    return {
      levelId: activeLevelId,
      targetLevel: nextLvl,
      targetGame: 'GAME_1',
      promptText: `🎉 Level ${activeLevelId} Mastered! Step into Level ${nextLvl}: ${nextCfg.name} →`,
      contextLabel: `Level ${activeLevelId} Mastered (${tierMasteredCount}/${tierTotal} Blooms)`,
      isLevelMastered: true,
      tierMasteredCount,
      tierTotal,
    };
  }

  const lesson = progress?.lessonProgress || {
    currentBatch: 1,
    currentSubBlock: 'A',
    currentStep: 1,
    unlockedBatch: 1,
  };

  const batch = lesson.currentBatch || 1;
  const subBlock = lesson.currentSubBlock || 'A';
  const step = lesson.currentStep || 1;
  const contextLabel = `Level ${activeLevelId} • Batch ${batch} of 3 • Block ${subBlock} (${tierMasteredCount}/${tierTotal} Mastered)`;

  // If ready for Game 4 Spontaneous Recall Gate
  if (lesson.promptGame4Test) {
    return {
      levelId: activeLevelId,
      batch,
      subBlock,
      step,
      targetGame: 'GAME_4',
      promptText: 'Spontaneous Recall: Speak or Type in Game 4 →',
      altTargetGame: 'GAME_3',
      altPromptText: 'Practice in Game 3',
      contextLabel,
      isCheckpoint: true,
      isBatchTest: subBlock === 'B',
      isAdvanced: false,
      tierMasteredCount,
      tierTotal,
    };
  }

  let targetGame = 'GAME_1';
  let promptText = 'Visual Recognition: Play Game 1 →';

  if (step === 1) {
    targetGame = 'GAME_1';
    promptText = 'Visual Recognition: Play Game 1 →';
  } else if (step === 2) {
    targetGame = 'GAME_2';
    promptText = 'Inner Visualization: Play Game 2 →';
  } else if (step === 3) {
    targetGame = 'GAME_3';
    promptText = 'Association Matrix: Play Game 3 (5/5) →';
  } else {
    targetGame = 'GAME_4';
    promptText = 'Spontaneous Recall: Play Game 4 →';
  }

  return {
    levelId: activeLevelId,
    batch,
    subBlock,
    step,
    targetGame,
    promptText,
    contextLabel,
    isCheckpoint: false,
    isBatchTest: false,
    isAdvanced: false,
    tierMasteredCount,
    tierTotal,
  };
}

/**
 * Advances lesson progression on completing a session.
 * Seamlessly transitions student: Game 1 -> Game 2 -> Game 3 -> Game 4 -> Next Batch -> Next Level!
 */
export function advanceLessonStep(progress, sessionSummary) {
  // Game 5 has independent progress tracking and is excluded from spiritual level progression
  if (sessionSummary?.gameMode === 'GAME_5') {
    return { updatedProgress: progress, newBatchUnlocked: false, newLevelUnlocked: false };
  }

  const currentLevel = progress.currentLevel || 1;
  if (currentLevel === 5) {
    return { updatedProgress: progress, newBatchUnlocked: false, newLevelUnlocked: false };
  }

  const lesson = progress.lessonProgress ? { ...progress.lessonProgress } : {
    currentBatch: 1,
    currentSubBlock: 'A',
    currentStep: 1,
    unlockedBatch: 1,
  };

  const accuracy = sessionSummary?.accuracy ?? 0;
  const passed = accuracy >= ACCURACY_PASS_THRESHOLD;
  const gameMode = sessionSummary?.gameMode || 'GAME_1';

  let newBatchUnlocked = false;
  let newLevelUnlocked = false;

  if (passed) {
    if (gameMode === 'GAME_1') {
      lesson.currentStep = 2; // Advance to Game 2 (Inner Visualization)
    } else if (gameMode === 'GAME_2') {
      lesson.currentStep = 3; // Advance to Game 3 (Association Matrix)
    } else if (gameMode === 'GAME_3') {
      lesson.currentStep = 4;
      lesson.promptGame4Test = true; // Advance to Game 4 (Recall Assessment Gate)
    } else if (gameMode === 'GAME_4') {
      lesson.promptGame4Test = false;

      // Pass Game 4 -> complete sub-block!
      if (lesson.currentSubBlock === 'A') {
        lesson.currentSubBlock = 'B';
        lesson.currentStep = 1; // Start Game 1 for Sub-block B
      } else {
        // Sub-block B completed -> advance Batch!
        if (lesson.currentBatch < 3) {
          lesson.currentBatch += 1;
          lesson.unlockedBatch = Math.max(lesson.unlockedBatch || 1, lesson.currentBatch);
          lesson.currentSubBlock = 'A';
          lesson.currentStep = 1;
          newBatchUnlocked = true;
        } else {
          // All 3 batches completed!
          if (currentLevel < 4) {
            const nextLevel = currentLevel + 1;
            progress.unlockedLevel = Math.max(progress.unlockedLevel || 1, nextLevel);
            progress.currentLevel = nextLevel;
            lesson.currentBatch = 1;
            lesson.unlockedBatch = 1;
            lesson.currentSubBlock = 'A';
            lesson.currentStep = 1;
            newLevelUnlocked = true;
          }
        }
      }
    }
  } else {
    // If not passed on Game 4, allow practice back in Game 1 or 2
    if (gameMode === 'GAME_4') {
      lesson.promptGame4Test = false;
      lesson.currentStep = 1;
    }
  }

  // Check 60-flower mastery across this tier directly
  const pool = buildLevelPool(null, currentLevel);
  const minRank = (currentLevel - 1) * 60 + 1;
  const maxRank = currentLevel * 60;
  const tierFlowers = pool.filter(f => f.rank >= minRank && f.rank <= maxRank);
  const tierTotal = tierFlowers.length || 60;

  const flowerStats = progress?.flowerStats || {};
  let tierMasteredCount = 0;
  tierFlowers.forEach(f => {
    const { str, padded, clean } = normalizeFlowerId(f.id);
    const s = flowerStats[padded] || flowerStats[str] || flowerStats[clean] || {};
    if (s.isMastered || s.masteryState === 'MASTERED' || (s.masteryCount && s.masteryCount >= 3)) {
      tierMasteredCount++;
    }
  });

  if (tierMasteredCount >= tierTotal && currentLevel < 4) {
    const nextLevel = currentLevel + 1;
    progress.unlockedLevel = Math.max(progress.unlockedLevel || 1, nextLevel);
    newLevelUnlocked = true;
  }

  const updatedProgress = {
    ...progress,
    lessonProgress: lesson,
  };

  return {
    updatedProgress,
    newBatchUnlocked,
    newLevelUnlocked,
  };
}

/**
 * Sets manual batch/sub-block selection while preserving unlocked state.
 */
export function setLessonSelection(progress, batchNumber, subBlock = 'A') {
  const lesson = progress.lessonProgress ? { ...progress.lessonProgress } : {
    currentBatch: 1,
    currentSubBlock: 'A',
    currentStep: 1,
    unlockedBatch: 1,
  };

  const unlocked = lesson.unlockedBatch || 1;
  const targetBatch = Math.max(1, Math.min(unlocked, batchNumber));

  return {
    ...progress,
    lessonProgress: {
      ...lesson,
      currentBatch: targetBatch,
      currentSubBlock: subBlock === 'B' ? 'B' : 'A',
      currentStep: 1,
    },
  };
}
