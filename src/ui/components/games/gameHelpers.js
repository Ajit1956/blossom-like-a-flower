import indianCommonNames225 from '../../../../assets/data/indian_common_names_225.json';
import localFlowerData from '../../../../assets/data/flower_data.json';

export {
  LEVEL_CONFIGS,
  FLOWERS_PER_SESSION,
  ACCURACY_PASS_THRESHOLD,
  MASTERY_CORRECT_THRESHOLD,
  BATCHES_PER_LEVEL,
  FLOWERS_PER_BATCH,
  FLOWERS_PER_SUB_BLOCK,
  SUB_BLOCK_A,
  SUB_BLOCK_B,
  DEFAULT_PROFILES,
  getActiveProfileId,
  setActiveProfileId,
  getProfilesList,
  updateProfileName,
  clearSessionHistoryOnly,
  unlockLevelDirectly,
  normalizeFlowerId,
  buildLevelPool,
  getLessonBatchFlowers,
  getLessonSessionPool,
  getCurrentLessonSignpost,
  advanceLessonStep,
  setLessonSelection,
  getLevelMasteryStats,
  selectSessionQuestions,
  reinjectMissedFlower,
  evaluateAnswer,
  evaluateSessionCompletion,
  loadGameProgress,
  saveGameProgress,
  resetAllGameProgress,
  recordSessionResult,
  getAdaptiveGameRecommendation,
  getWeaknessFlowers,
  loadPlantTypeProgress,
  savePlantTypeProgress,
  recordPlantTypeSessionResult,
  evaluatePlantTypeAnswer,
  getPlantTypeLevelMastery,
  setProgressionMode,
} from '../../../logic/games/progressionEngine.js';

/**
 * Normalizes flower ID to a clean string and padded 3-digit string.
 */
function normalizeId(rawId) {
  const str = String(rawId || '').trim();
  const padded = str.padStart(3, '0');
  const clean = str.replace(/^0+/, '');
  return { str, padded, clean };
}

/**
 * Builds the pool of flowers for Common Flowers (225 set)
 * Ranked from 1 to 225 based on authentic cultural and Ashram commonality.
 * Rank 1 = Kamal (Lotus), Rank 3 = Tulsi, Rank 4 = Hibiscus, Rank 5 = Mogra, etc.
 */
export function getCommonFlowersPool(database) {
  const sourceDb = (Array.isArray(database) && database.length > 0) ? database : localFlowerData;

  // Build a map of flower ID -> exact rank (1 to 225)
  const rankMap = new Map();
  if (Array.isArray(indianCommonNames225)) {
    indianCommonNames225.forEach((item, index) => {
      const rank = index + 1;
      if (item && item.flower_id) {
        const { str, padded, clean } = normalizeId(item.flower_id);
        if (str && !rankMap.has(str)) rankMap.set(str, rank);
        if (padded && !rankMap.has(padded)) rankMap.set(padded, rank);
        if (clean && !rankMap.has(clean)) rankMap.set(clean, rank);
      }
    });
  }

  // Filter candidate flowers that have images and Mother's names
  const candidatePool = [];
  const seenIds = new Set();

  for (const flower of sourceDb) {
    if (!flower) continue;

    const { str, padded, clean } = normalizeId(flower.id);
    const rank = rankMap.get(padded) ?? rankMap.get(str) ?? rankMap.get(clean);
    if (!rank) continue; // Not in 225 list

    const mothersName = (flower.mothers_name || flower.mothersName || flower.spiritual_name || flower.name || '').trim();
    const imageUrl = (flower.image_url || flower.imageUrl || flower.photo_url || flower.image || '').trim();

    if (!mothersName || !imageUrl) continue;

    const canonicalId = padded || str;
    if (seenIds.has(canonicalId)) continue;
    seenIds.add(canonicalId);

    candidatePool.push({
      id: canonicalId,
      rank,
      mothers_name: mothersName,
      mothers_significance: (flower.mothers_significance || flower.significance || '').trim(),
      botanical_name: (flower.botanical_name || flower.botanicalName || '').trim(),
      plant_type: (flower.plant_type || flower.plantType || '').trim(),
      image_url: imageUrl,
      family: flower.family || '',
      raw: flower,
    });
  }

  // Sort strictly by rank (most common first: 1 to 225)
  candidatePool.sort((a, b) => a.rank - b.rank);

  return candidatePool;
}

/**
 * Fisher-Yates array shuffle.
 */
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a complete 10-flower game round from the most common flowers.
 * Ensures 10 completely unique flowers within each round.
 */
export function generateTenFlowerRound(pool, maxRank = 60) {
  if (!Array.isArray(pool) || pool.length < 10) {
    return [];
  }

  // Restrict to the most common familiar flowers (ranks 1 to 60)
  let eligiblePool = pool.filter(f => f.rank <= maxRank);
  if (eligiblePool.length < 10) {
    eligiblePool = pool;
  }

  // Pick 10 unique flowers at random from the pool
  const shuffledEligible = shuffleArray(eligiblePool);
  const selectedFlowers = shuffledEligible.slice(0, 10);

  const roundQuestions = [];

  for (const targetFlower of selectedFlowers) {
    // Pick 2 distractors from eligible pool with distinct Mother's names
    const distractorsCandidates = eligiblePool.filter(f =>
      f.id !== targetFlower.id &&
      f.mothers_name.toLowerCase() !== targetFlower.mothers_name.toLowerCase()
    );

    const shuffledDistractors = shuffleArray(distractorsCandidates);
    const distractors = [];
    const usedNames = new Set([targetFlower.mothers_name.toLowerCase()]);

    for (const d of shuffledDistractors) {
      const lower = d.mothers_name.toLowerCase();
      if (!usedNames.has(lower)) {
        distractors.push(d);
        usedNames.add(lower);
        if (distractors.length === 2) break;
      }
    }

    // Fallback if needed
    if (distractors.length < 2) {
      for (const d of pool) {
        if (distractors.length === 2) break;
        const lower = d.mothers_name.toLowerCase();
        if (!usedNames.has(lower)) {
          distractors.push(d);
          usedNames.add(lower);
        }
      }
    }

    const options = [
      {
        id: targetFlower.id,
        name: targetFlower.mothers_name,
        isCorrect: true,
        botanical: targetFlower.botanical_name,
      },
      {
        id: distractors[0]?.id || 'd1',
        name: distractors[0]?.mothers_name || 'Joy of Devotion',
        isCorrect: false,
        botanical: distractors[0]?.botanical_name || '',
      },
      {
        id: distractors[1]?.id || 'd2',
        name: distractors[1]?.mothers_name || 'Peace in the Vital',
        isCorrect: false,
        botanical: distractors[1]?.botanical_name || '',
      },
    ];

    roundQuestions.push({
      targetFlower,
      options: shuffleArray(options),
    });
  }

  return roundQuestions;
}
