import indianCommonNames225 from '../../../../assets/data/indian_common_names_225.json';
import localFlowerData from '../../../../assets/data/flower_data.json';

export const FLOWERS_PER_SESSION = 10;
export const ACCURACY_PASS_THRESHOLD = 80; // 80% accuracy unlocks next tier
export const MASTERY_CORRECT_THRESHOLD = 3; // 3 correct identifications = mastered
export const ERROR_CLEAR_CONSECUTIVE = 2; // 2 consecutive correct answers clear error status
export const ADAPTIVE_MASTERY_CORRECT_COUNT = 4; // 4 correct responses required for durable mastery
export const ADAPTIVE_MASTERY_SESSION_COUNT = 3; // across at least 3 separate learning sessions
export const DISTINCT_SESSION_COOLDOWN_MS = 4 * 60 * 60 * 1000; // 4 hours distinguishes separate sessions
export const RECOVERY_CONSECUTIVE_REQUIRED = 2; // 2 consecutive correct answers clear recovery

export const BATCHES_PER_LEVEL = 3;
export const FLOWERS_PER_BATCH = 20;
export const FLOWERS_PER_SUB_BLOCK = 10;
export const SUB_BLOCK_A = 'A';
export const SUB_BLOCK_B = 'B';

/**
 * Updates distinct sessions array if cooling period (4 hours) has elapsed.
 */
export function recordDistinctSession(previousSessions = [], now = Date.now()) {
  const sessions = Array.isArray(previousSessions) ? [...previousSessions] : [];
  if (sessions.length === 0) {
    sessions.push(now);
    return sessions;
  }
  const lastSession = Number(sessions[sessions.length - 1]) || 0;
  if (now - lastSession >= DISTINCT_SESSION_COOLDOWN_MS) {
    sessions.push(now);
  }
  return sessions.slice(-10); // Keep last 10 distinct session timestamps max (3 needed for mastery)
}

/**
 * 5-Tier Level Configurations
 */
export const LEVEL_CONFIGS = [
  {
    id: 1,
    name: 'Foundational Blooms',
    subtitle: 'The 60 Most Distinct Common Flowers',
    badge: '🌱',
    minRank: 1,
    maxRank: 60,
    tierCount: 60,
    requiredToUnlockNext: 60, // 100% of 60 flowers mastered
    cumulativeCount: 60,
    description: 'Builds immediate visual & spiritual recognition with the 60 most common Ashram flowers.',
  },
  {
    id: 2,
    name: 'Expanding Garden',
    subtitle: '120 Familiar & Developing Blooms',
    badge: '🌿',
    minRank: 61,
    maxRank: 120,
    tierCount: 60,
    requiredToUnlockNext: 60, // 100% of 60 flowers mastered
    cumulativeCount: 120,
    description: 'Blends newly unlocked flowers with foundational favorites to deepen recognition.',
  },
  {
    id: 3,
    name: 'Deepening Familiarity',
    subtitle: '180 Rich Ashram Flowers',
    badge: '🌸',
    minRank: 121,
    maxRank: 180,
    tierCount: 60,
    requiredToUnlockNext: 60, // 100% of 60 flowers mastered
    cumulativeCount: 180,
    description: 'Broadens intuition and subtle distinguishing traits across 180 blossoms.',
  },
  {
    id: 4,
    name: 'Mastery of the Core',
    subtitle: 'All 240 Core Common Flowers',
    badge: '🌺',
    minRank: 181,
    maxRank: 240,
    tierCount: 60,
    requiredToUnlockNext: 60, // 100% of 60 flowers mastered
    cumulativeCount: 240,
    description: 'Complete mastery of the full 240 cultural and Ashram common flowers.',
  },
  {
    id: 5,
    name: 'The Full Grove',
    subtitle: 'Entire 898+ Flower Master Database',
    badge: '👑',
    minRank: 241,
    maxRank: 99999,
    tierCount: 667,
    requiredToUnlockNext: 0, // Max level
    cumulativeCount: 898,
    description: 'The ultimate contemplation arena encompassing the entire master database of 898+ flowers.',
  },
];

/**
 * Normalizes flower ID to clean string and padded 3-digit string.
 */
export function normalizeFlowerId(rawId) {
  const str = String(rawId || '').trim();
  const padded = str.padStart(3, '0');
  const clean = str.replace(/^0+/, '');
  return { str, padded, clean };
}

/**
 * Builds a Map of flowerId -> authentic cultural/Ashram rank (1 to 225).
 */
export function getRankMap() {
  const rankMap = new Map();
  if (Array.isArray(indianCommonNames225)) {
    indianCommonNames225.forEach((item, index) => {
      const rank = index + 1;
      if (item && item.flower_id) {
        const { str, padded, clean } = normalizeFlowerId(item.flower_id);
        if (str && !rankMap.has(str)) rankMap.set(str, rank);
        if (padded && !rankMap.has(padded)) rankMap.set(padded, rank);
        if (clean && !rankMap.has(clean)) rankMap.set(clean, rank);
      }
    });
  }
  return rankMap;
}

/**
 * Curates candidate flower pool for a given level (1 to 5).
 */
export function buildLevelPool(database, levelId = 1) {
  const sourceDb = (Array.isArray(database) && database.length > 0) ? database : localFlowerData;
  const config = LEVEL_CONFIGS.find(l => l.id === levelId) || LEVEL_CONFIGS[0];
  const rankMap = getRankMap();

  const candidatePool = [];
  const seenIds = new Set();
  let nextMasterRank = 226;

  for (const flower of sourceDb) {
    if (!flower) continue;

    const mothersName = (flower.mothers_name || flower.mothersName || flower.spiritual_name || flower.name || '').trim();
    const imageUrl = (flower.image_url || flower.imageUrl || flower.photo_url || flower.image || '').trim();

    // Must have a Mother's spiritual name and a valid image
    if (!mothersName || !imageUrl) continue;

    const { str, padded, clean } = normalizeFlowerId(flower.id);
    const knownRank = rankMap.get(padded) ?? rankMap.get(str) ?? rankMap.get(clean);

    let rank;
    if (knownRank) {
      rank = knownRank;
    } else if (levelId === 4 || levelId === 5) {
      rank = nextMasterRank++;
    } else {
      continue;
    }

    // Filter by level's maximum rank
    if (rank > config.maxRank) continue;

    const canonicalId = padded || str;
    if (seenIds.has(canonicalId)) continue;
    seenIds.add(canonicalId);

    candidatePool.push({
      id: canonicalId,
      rank,
      mothers_name: mothersName,
      mothers_significance: (flower.mothers_significance || flower.significance || '').trim(),
      botanical_name: (flower.botanical_name || flower.botanicalName || '').trim(),
      image_url: imageUrl,
      family: flower.family || '',
      plant_type: flower.plant_type || flower.plantType || (flower.raw && (flower.raw.plant_type || flower.raw.plantType)) || '',
      raw: flower,
    });
  }

  // Sort pool strictly by rank so lower ranks appear first
  candidatePool.sort((a, b) => a.rank - b.rank);
  return candidatePool;
}

/**
 * Fisher-Yates array shuffle.
 */
export function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
