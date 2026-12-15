import {
  FLOWERS_PER_SESSION,
  MASTERY_CORRECT_THRESHOLD,
  normalizeFlowerId,
  shuffleArray,
} from './poolBuilder.js';

/**
 * Creates intelligent distractors for a target flower from candidate pool.
 * Implements 5-Tier Adaptive Distractor Priority Hierarchy:
 * 1. Personal Confusion Pairs: Flowers the user previously confused with this target flower.
 * 2. Active Friction Flowers: Flowers currently in RECOVERY or with previous errors.
 * 3. Botanical/Visual Neighbors: Flowers sharing the same botanical family or genus.
 * 4. General Level Pool: Distinct flowers from current level pool.
 * 5. Fallback Defaults: If pool is extraordinarily small.
 */
export function generateDistractors(targetFlower, pool, count = 3, userStats = {}) {
  const targetLower = (targetFlower.mothers_name || '').toLowerCase().trim();
  const flowerStats = userStats?.flowerStats || {};
  const { str, padded, clean } = normalizeFlowerId(targetFlower.id);
  const targetStat = flowerStats[padded] || flowerStats[str] || flowerStats[clean] || {};
  const personalConfusion = targetStat.confusedWith || {};

  const candidates = (pool || []).filter(f =>
    f.id !== targetFlower.id &&
    (f.mothers_name || '').toLowerCase().trim() !== targetLower
  );

  const distractors = [];
  const usedIds = new Set([targetFlower.id]);
  const usedNames = new Set([targetLower]);

  const addDistractor = (f) => {
    if (!f) return false;
    const nameLower = (f.mothers_name || '').toLowerCase().trim();
    if (!usedIds.has(f.id) && !usedNames.has(nameLower)) {
      distractors.push(f);
      usedIds.add(f.id);
      usedNames.add(nameLower);
      return true;
    }
    return false;
  };

  // Tier 1: Direct personal confusion pairs (highest confusion count first)
  const confusionEntries = Object.entries(personalConfusion)
    .sort((a, b) => b[1] - a[1])
    .map(entry => entry[0]);

  for (const confusedId of confusionEntries) {
    if (distractors.length >= count) break;
    const { str: cs, padded: cp, clean: cc } = normalizeFlowerId(confusedId);
    const match = candidates.find(c => c.id === cp || c.id === cs || c.id === cc);
    if (match) {
      addDistractor(match);
    }
  }

  // Tier 2: Flowers in level currently in active friction (RECOVERY or with errors)
  if (distractors.length < count) {
    const activeFriction = candidates.filter(f => {
      const { str: fs, padded: fp, clean: fc } = normalizeFlowerId(f.id);
      const st = flowerStats[fp] || flowerStats[fs] || flowerStats[fc];
      return st && (st.masteryState === 'RECOVERY' || st.needsReview || (st.timesIncorrect || 0) > 0);
    });
    const shuffledFriction = shuffleArray(activeFriction);
    for (const f of shuffledFriction) {
      if (distractors.length >= count) break;
      addDistractor(f);
    }
  }

  // Tier 3: Botanical family or genus neighbors
  if (distractors.length < count && (targetFlower.family || targetFlower.botanical_name)) {
    const targetFamily = (targetFlower.family || '').toLowerCase().trim();
    const targetGenus = (targetFlower.botanical_name || '').split(' ')[0].toLowerCase().trim();

    const botanicalNeighbors = candidates.filter(f => {
      const fFamily = (f.family || '').toLowerCase().trim();
      const fGenus = (f.botanical_name || '').split(' ')[0].toLowerCase().trim();
      return (targetFamily && fFamily && targetFamily === fFamily) ||
             (targetGenus && fGenus && targetGenus === fGenus);
    });
    const shuffledBotanical = shuffleArray(botanicalNeighbors);
    for (const f of shuffledBotanical) {
      if (distractors.length >= count) break;
      addDistractor(f);
    }
  }

  // Tier 4: Appropriate candidates from level pool
  if (distractors.length < count) {
    const remaining = shuffleArray(candidates.filter(c => !usedIds.has(c.id)));
    for (const f of remaining) {
      if (distractors.length >= count) break;
      addDistractor(f);
    }
  }

  // Tier 5: Fallback defaults if pool is extraordinarily small
  const fallbackNames = ['Peace in the Vital', 'Joy of Devotion', 'Psychic Flame', 'Silence'];
  while (distractors.length < count) {
    distractors.push({
      id: `fallback-${distractors.length}`,
      mothers_name: fallbackNames[distractors.length % fallbackNames.length],
      image_url: targetFlower.image_url,
      botanical_name: '',
    });
  }

  return distractors;
}

/**
 * Creates a single question object with options (default 4 options: 1 correct, 3 distractors).
 */
export function createQuestionObject(targetFlower, pool, optionCount = 4, userStats = {}) {
  const distractorCount = Math.max(1, optionCount - 1);
  const distractors = generateDistractors(targetFlower, pool, distractorCount, userStats);

  const options = [
    {
      id: targetFlower.id,
      name: targetFlower.mothers_name,
      image_url: targetFlower.image_url,
      botanical: targetFlower.botanical_name,
      flower: targetFlower,
      isCorrect: true,
    },
    ...distractors.map(d => ({
      id: d.id,
      name: d.mothers_name,
      image_url: d.image_url,
      botanical: d.botanical_name || '',
      flower: d,
      isCorrect: false,
    })),
  ];

  return {
    targetFlower,
    options: shuffleArray(options),
  };
}

/**
 * Rationalized Leitner-style Spaced Repetition Selection with Friction Prioritization:
 * Selects exactly sessionLength (default 10) flowers for the session.
 *
 * Priority buckets:
 * 1. Urgent Friction / Review: Flowers in RECOVERY or needsReview.
 * 2. Controlled Discovery: 1–2 unseen flowers at a time (no flooding!).
 * 3. Learning In-Progress: Active flowers advancing towards mastery.
 * 4. Spaced Retention: Mastered flowers spaced out by oldest lastSeen (no easy flower drilling).
 */
export function selectSessionQuestions(pool, userStats = {}, sessionLength = FLOWERS_PER_SESSION, optionCount = 3, distractorPool = null) {
  if (!Array.isArray(pool) || pool.length === 0) return [];

  const flowerStats = (userStats && userStats.flowerStats) ? userStats.flowerStats : (userStats || {});

  // Segregate pool into Leitner priority buckets
  const reviewBucket = [];
  const unseenBucket = [];
  const learningBucket = [];
  const masteredBucket = [];

  pool.forEach(flower => {
    const stats = flowerStats[flower.id];
    if (!stats || stats.timesSeen === 0 || stats.masteryState === 'UNSEEN') {
      unseenBucket.push(flower);
    } else if (stats.needsReview || stats.masteryState === 'RECOVERY') {
      reviewBucket.push(flower);
    } else if (stats.isMastered || stats.masteryState === 'MASTERED' || stats.masteryCount >= MASTERY_CORRECT_THRESHOLD) {
      masteredBucket.push(flower);
    } else {
      learningBucket.push(flower);
    }
  });

  // Sort review items by highest friction (RECOVERY first, then most recent error)
  reviewBucket.sort((a, b) => {
    const sa = flowerStats[a.id] || {};
    const sb = flowerStats[b.id] || {};
    if (sa.masteryState === 'RECOVERY' && sb.masteryState !== 'RECOVERY') return -1;
    if (sb.masteryState === 'RECOVERY' && sa.masteryState !== 'RECOVERY') return 1;
    return (sb.lastError || 0) - (sa.lastError || 0);
  });

  // Sort mastered items by oldest lastSeen (spaced retention confirmation)
  masteredBucket.sort((a, b) => {
    const sa = flowerStats[a.id] || {};
    const sb = flowerStats[b.id] || {};
    return (sa.lastSeen || 0) - (sb.lastSeen || 0);
  });

  const shuffledUnseen = shuffleArray(unseenBucket);
  const shuffledLearning = shuffleArray(learningBucket);

  const selectedFlowers = [];
  const selectedIds = new Set();

  const addFlower = (flower) => {
    if (flower && !selectedIds.has(flower.id) && selectedFlowers.length < sessionLength) {
      selectedFlowers.push(flower);
      selectedIds.add(flower.id);
    }
  };

  // 1. Pick up to 3 review/recovery items
  const maxReviews = Math.min(3, reviewBucket.length);
  for (let i = 0; i < maxReviews; i++) {
    addFlower(reviewBucket[i]);
  }

  // 2. Controlled Discovery: Pick 1 to 2 new/unseen flowers at a time (prevent flooding)
  const maxUnseen = Math.min(2, shuffledUnseen.length);
  for (let i = 0; i < maxUnseen; i++) {
    addFlower(shuffledUnseen[i]);
  }

  // 3. Pick learning items (in-progress towards durable mastery)
  const maxLearning = Math.min(4, shuffledLearning.length);
  for (let i = 0; i < maxLearning; i++) {
    addFlower(shuffledLearning[i]);
  }

  // 4. Pick up to 2 mastered retention confirmation items (oldest lastSeen)
  const maxMastered = Math.min(2, masteredBucket.length);
  for (let i = 0; i < maxMastered; i++) {
    addFlower(masteredBucket[i]);
  }

  // 5. Fill remaining quota from any remaining candidates
  const remainingCandidates = shuffleArray(pool.filter(f => !selectedIds.has(f.id)));
  for (const f of remainingCandidates) {
    if (selectedFlowers.length >= sessionLength) break;
    addFlower(f);
  }

  // If pool itself is smaller than sessionLength (edge case), loop to fill
  let loopIdx = 0;
  while (selectedFlowers.length < sessionLength && pool.length > 0) {
    selectedFlowers.push(pool[loopIdx % pool.length]);
    loopIdx++;
  }

  // Shuffle the chosen 10 questions so review items aren't predictable
  const finalFlowers = shuffleArray(selectedFlowers.slice(0, sessionLength));

  const dPool = distractorPool || pool?.distractorPool || pool;
  return finalFlowers.map(flower => createQuestionObject(flower, dPool, optionCount, userStats));
}

/**
 * Dynamic Error Re-injection (Within next 3-5 turns):
 * If user answers incorrectly at currentIndex, this schedules the missed flower
 * to reappear 3 to 4 turns later (clamped to sessionLength - 1), replacing a future
 * un-attempted flower so the session remains strictly 10 questions.
 */
export function reinjectMissedFlower(roundQuestions, currentIndex, missedFlower, pool, sessionLength = FLOWERS_PER_SESSION, optionCount = 3, userStats = {}) {
  if (!Array.isArray(roundQuestions) || currentIndex >= roundQuestions.length - 1) {
    return roundQuestions;
  }

  const updatedQuestions = [...roundQuestions];

  // Target reinjection 2 to 3 turns ahead
  const offset = 2 + Math.floor(Math.random() * 2); // 2 or 3
  let targetIndex = currentIndex + offset;

  // If targetIndex reaches or exceeds session length, clamp it to the final questions
  // so long as it is strictly ahead of the current index!
  if (targetIndex >= sessionLength || targetIndex >= updatedQuestions.length) {
    targetIndex = Math.min(sessionLength - 1, updatedQuestions.length - 1);
  }

  if (targetIndex > currentIndex) {
    const newQuestion = createQuestionObject(missedFlower, pool, optionCount, userStats);
    updatedQuestions[targetIndex] = newQuestion;
  }

  return updatedQuestions;
}
