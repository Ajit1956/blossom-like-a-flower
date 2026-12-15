import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEY_PROGRESS = '@blossom_game_progress_v5_pristine';
export const STORAGE_KEY_PLANT_TYPE = '@blossom_plant_type_independent_v1';
export const STORAGE_KEY_ACTIVE_PROFILE = '@blossom_active_profile_id_v1';
export const STORAGE_KEY_PROFILES_METADATA = '@blossom_profiles_metadata_v1';

export const DEFAULT_PROFILES = [
  { id: 'profile_1', name: 'Learner 1', badge: '🌱' },
  { id: 'profile_2', name: 'Learner 2', badge: '🌿' },
  { id: 'profile_3', name: 'Learner 3', badge: '🌸' },
];

let cachedActiveProfileId = 'profile_1';

export function getProfileProgressKey(profileId = cachedActiveProfileId) {
  if (profileId === 'profile_2') return '@blossom_game_progress_profile_2_v1';
  if (profileId === 'profile_3') return '@blossom_game_progress_profile_3_v1';
  return STORAGE_KEY_PROGRESS;
}

export function getProfilePlantTypeKey(profileId = cachedActiveProfileId) {
  if (profileId === 'profile_2') return '@blossom_plant_type_profile_2_v1';
  if (profileId === 'profile_3') return '@blossom_plant_type_profile_3_v1';
  return STORAGE_KEY_PLANT_TYPE;
}

export async function getActiveProfileId() {
  if (cachedActiveProfileId && ['profile_1', 'profile_2', 'profile_3'].includes(cachedActiveProfileId)) {
    return cachedActiveProfileId;
  }
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY_ACTIVE_PROFILE);
    if (saved && ['profile_1', 'profile_2', 'profile_3'].includes(saved)) {
      cachedActiveProfileId = saved;
      return saved;
    }
  } catch (e) {}
  cachedActiveProfileId = 'profile_1';
  return 'profile_1';
}

export async function setActiveProfileId(profileId) {
  if (!['profile_1', 'profile_2', 'profile_3'].includes(profileId)) return;
  cachedActiveProfileId = profileId;
  try {
    await AsyncStorage.setItem(STORAGE_KEY_ACTIVE_PROFILE, profileId);
  } catch (e) {
    console.warn('[ProgressionEngine] Error setting active profile:', e.message);
  }
  return profileId;
}

export async function getProfilesList() {
  let profiles = [...DEFAULT_PROFILES];
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY_PROFILES_METADATA);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        profiles = DEFAULT_PROFILES.map(def => {
          const found = parsed.find(p => p.id === def.id);
          return found ? { ...def, ...found } : def;
        });
      }
    }
  } catch (e) {}

  const activeId = await getActiveProfileId();
  const enriched = await Promise.all(
    profiles.map(async (p) => {
      try {
        const key = getProfileProgressKey(p.id);
        const rawProgress = await AsyncStorage.getItem(key);
        let level = 1;
        let masteredCount = 0;
        let score = 0;
        if (rawProgress) {
          const parsed = JSON.parse(rawProgress);
          level = parsed.unlockedLevel || 1;
          score = parsed.totalScore || 0;
          if (parsed.flowerStats) {
            masteredCount = Object.values(parsed.flowerStats).filter(
              s => s && s.correctCount >= 3
            ).length;
          }
        }
        return {
          ...p,
          isActive: p.id === activeId,
          unlockedLevel: level,
          masteredCount,
          totalScore: score,
        };
      } catch (err) {
        return {
          ...p,
          isActive: p.id === activeId,
          unlockedLevel: 1,
          masteredCount: 0,
          totalScore: 0,
        };
      }
    })
  );

  return enriched;
}

export async function updateProfileName(profileId, newName) {
  const trimmed = (newName || '').trim();
  if (!trimmed) return;
  try {
    let current = [...DEFAULT_PROFILES];
    const raw = await AsyncStorage.getItem(STORAGE_KEY_PROFILES_METADATA);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) current = parsed;
      } catch (_) {}
    }
    const updated = DEFAULT_PROFILES.map(def => {
      const existing = current.find(p => p.id === def.id) || def;
      if (def.id === profileId) {
        return { ...existing, name: trimmed };
      }
      return existing;
    });
    await AsyncStorage.setItem(STORAGE_KEY_PROFILES_METADATA, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.warn('[ProgressionEngine] Error updating profile name:', e.message);
  }
}
