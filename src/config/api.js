import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';

export const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://flower-ai-backend-501336869089.us-central1.run.app';
const FIRESTORE_API_ENDPOINT = 'https://firestore.googleapis.com/v1/projects/primary-class-resource/databases/(default)/documents:commit';
const FIRESTORE_DOC_PATH = 'projects/primary-class-resource/databases/(default)/documents';

let cachedUserId = null;
const SESSION_TIMEOUT_MS = 15 * 60 * 1000; // 15-minute standard session window

/**
 * Gets or creates a permanent, hardware-locked anonymous device ID.
 * On Android: Uses Settings.Secure.ANDROID_ID (never changes across reinstalls or cache wipes).
 * On iOS: Uses identifierForVendor.
 */
export async function getOrCreateAnonymousId() {
  if (cachedUserId) return cachedUserId;
  try {
    // 1. Check if we already have a locked physical device ID
    const savedId = await AsyncStorage.getItem('app_hardware_device_id');
    if (savedId) {
      cachedUserId = savedId;
      return cachedUserId;
    }

    let hardwareId = null;
    if (Platform.OS === 'android') {
      hardwareId = Application.getAndroidId ? Application.getAndroidId() : null;
    } else if (Platform.OS === 'ios') {
      hardwareId = Application.getIosIdForVendorAsync ? await Application.getIosIdForVendorAsync() : null;
    }

    if (hardwareId) {
      cachedUserId = `dev_${Platform.OS}_${hardwareId}`;
      await AsyncStorage.setItem('app_hardware_device_id', cachedUserId);
      return cachedUserId;
    }

    // Fallback for Web/Simulator
    let id = await AsyncStorage.getItem('app_install_uuid');
    if (!id) {
      const randStr = Math.random().toString(36).substring(2, 10);
      const timestamp = Date.now().toString(36);
      id = `usr_${timestamp}_${randStr}`;
      await AsyncStorage.setItem('app_install_uuid', id);
    }
    cachedUserId = id;
    await AsyncStorage.setItem('app_hardware_device_id', cachedUserId);
    return id;
  } catch (e) {
    return cachedUserId || 'anon_' + Date.now().toString(36);
  }
}

/**
 * Returns the synchronously cached anonymous user ID (or null if not yet loaded).
 */
export function getCachedUserId() {
  return cachedUserId;
}

/**
 * Sends an automated analytics session heartbeat with offline queueing.
 * Accurately distinguishes genuine first-time device installs from app updates.
 * Directly writes to Firestore (0 Cloud Run compute cost!).
 */
export async function sendAppLaunchPing() {
  try {
    const userId = await getOrCreateAnonymousId();
    const now = Date.now();
    const isoNow = new Date(now).toISOString();
    const todayStr = isoNow.slice(0, 10);
    const minuteStamp = isoNow.slice(0, 16) + ':00Z';
    const appVersion = Application.nativeApplicationVersion || '1.1.24';

    // 1. Distinguish Brand-New Device Install from Reinstall / App Update
    let installedDate = await AsyncStorage.getItem('app_install_recorded_date');
    let isBrandNewInstall = false;

    if (!installedDate) {
      // Local storage is empty (first launch OR fresh reinstall after wiping app).
      // Check Firestore to see if this physical hardware device has ever connected before!
      try {
        const checkUrl = `https://firestore.googleapis.com/v1/${FIRESTORE_DOC_PATH}/user_sessions/${userId}`;
        const controllerCheck = new AbortController();
        const timeoutCheck = setTimeout(() => controllerCheck.abort(), 3500);
        const checkRes = await fetch(checkUrl, { signal: controllerCheck.signal });
        clearTimeout(timeoutCheck);

        if (checkRes.ok) {
          // Device ALREADY exists in Firestore: this is a reinstall / update on the SAME device.
          const docData = await checkRes.json();
          const origDate = docData?.fields?.first_date?.stringValue || todayStr;
          await AsyncStorage.setItem('app_install_recorded_date', origDate);
          isBrandNewInstall = false;
        } else if (checkRes.status === 404) {
          // Device has NEVER been seen in Firestore: this is a genuine 1st-time install!
          isBrandNewInstall = true;
          await AsyncStorage.setItem('app_install_recorded_date', todayStr);
        }
      } catch (err) {
        // In case of network timeout, do not falsely flag as new install
        isBrandNewInstall = false;
      }
    }

    // 2. Check last session timestamp (15-min session boundary)
    const lastSessionStr = await AsyncStorage.getItem('app_last_session_time');
    const lastSessionTime = lastSessionStr ? parseInt(lastSessionStr, 10) : 0;
    const isNewSession = (now - lastSessionTime) > SESSION_TIMEOUT_MS;

    let pendingOpensStr = await AsyncStorage.getItem('app_pending_opens');
    let pendingOpens = pendingOpensStr ? parseInt(pendingOpensStr, 10) : 0;

    if (isNewSession) {
      pendingOpens += 1;
      await AsyncStorage.setItem('app_pending_opens', String(pendingOpens));
      await AsyncStorage.setItem('app_last_session_time', String(now));
    }

    const deviceName = Platform.OS === 'ios' ? 'iOS' : Platform.OS === 'android' ? 'Android' : 'Web';
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 8000);

    const userSessionFields = {
      user_id: { stringValue: userId },
      device: { stringValue: deviceName },
      last_active: { timestampValue: isoNow },
      last_action: { stringValue: 'app_open' },
      last_date: { stringValue: todayStr },
      status: { stringValue: 'active' },
      current_version: { stringValue: appVersion }
    };
    const userSessionFieldPaths = ['user_id', 'device', 'last_active', 'last_action', 'last_date', 'status', 'current_version'];

    if (isBrandNewInstall) {
      userSessionFields.first_date = { stringValue: todayStr };
      userSessionFields.first_version = { stringValue: appVersion };
      userSessionFieldPaths.push('first_date', 'first_version');
    }

    const writes = [
      {
        update: {
          name: `${FIRESTORE_DOC_PATH}/user_sessions/${userId}`,
          fields: userSessionFields
        },
        updateMask: {
          fieldPaths: userSessionFieldPaths
        }
      },
      {
        transform: {
          document: `${FIRESTORE_DOC_PATH}/user_sessions/${userId}`,
          fieldTransforms: [
            { fieldPath: 'open_count', increment: { integerValue: String(Math.max(1, pendingOpens)) } }
          ]
        }
      },
      {
        update: {
          name: `${FIRESTORE_DOC_PATH}/daily_stats/${todayStr}`,
          fields: {
            date: { stringValue: todayStr }
          }
        },
        updateMask: {
          fieldPaths: ['date']
        }
      },
      {
        transform: {
          document: `${FIRESTORE_DOC_PATH}/daily_stats/${todayStr}`,
          fieldTransforms: [
            { fieldPath: 'opens', increment: { integerValue: String(Math.max(1, pendingOpens)) } },
            { fieldPath: 'active_devices', appendMissingElements: { values: [{ stringValue: userId }] } },
            { fieldPath: 'activity_times', appendMissingElements: { values: [{ stringValue: `${minuteStamp}|${userId}` }] } }
          ]
        }
      }
    ];

    // If genuinely a brand new install, add to today's new_installs array
    if (isBrandNewInstall) {
      writes.push({
        transform: {
          document: `${FIRESTORE_DOC_PATH}/daily_stats/${todayStr}`,
          fieldTransforms: [
            { fieldPath: 'new_installs', appendMissingElements: { values: [{ stringValue: userId }] } }
          ]
        }
      });
    }

    const response = await fetch(FIRESTORE_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ writes })
    });
    clearTimeout(timeoutId);

    if (response.ok) {
      await AsyncStorage.setItem('app_pending_opens', '0');
      return { status: 'success' };
    }
  } catch (error) {
    // Offline or deferred
  }
  return null;
}

/**
 * Lightweight real-time heartbeat to track "Active now" devices and activity timeline dots.
 * Sends minimal payload directly to Firestore.
 */
export async function sendHeartbeat(status = 'active') {
  try {
    const userId = await getOrCreateAnonymousId();
    const now = Date.now();
    const isoNow = new Date(now).toISOString();
    const todayStr = isoNow.slice(0, 10);
    const minuteStamp = isoNow.slice(0, 16) + ':00Z';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5000);

    const writes = [
      {
        update: {
          name: `${FIRESTORE_DOC_PATH}/user_sessions/${userId}`,
          fields: {
            last_active: { timestampValue: isoNow },
            status: { stringValue: status }
          }
        },
        updateMask: {
          fieldPaths: ['last_active', 'status']
        }
      }
    ];

    if (status === 'active') {
      writes.push({
        transform: {
          document: `${FIRESTORE_DOC_PATH}/daily_stats/${todayStr}`,
          fieldTransforms: [
            { fieldPath: 'activity_times', appendMissingElements: { values: [{ stringValue: `${minuteStamp}|${userId}` }] } }
          ]
        }
      });
    }

    fetch(FIRESTORE_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({ writes })
    }).then(() => clearTimeout(timeoutId)).catch(() => {});
  } catch (_) {}
}

const lastFeatureAccessTimes = {};
const FEATURE_ACCESS_COOLDOWN_MS = 6000; // 6-second cooldown prevents accidental double-taps or rapid re-clicks

/**
 * Tracks user feature visits asynchronously (camera, explore, themes, games, links, flower_of_the_day).
 * Directly writes to Firestore (0 Cloud Run compute cost!).
 */
export async function trackFeatureAccess(featureName) {
  try {
    if (!featureName) return;
    const now = Date.now();
    const lastTime = lastFeatureAccessTimes[featureName] || 0;
    if (now - lastTime < FEATURE_ACCESS_COOLDOWN_MS) {
      return; // Debounced: ignore rapid duplicate tap
    }
    lastFeatureAccessTimes[featureName] = now;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 4000);
    const userId = await getOrCreateAnonymousId();
    const isoNow = new Date().toISOString();
    const todayStr = isoNow.slice(0, 10);
    const minuteStamp = isoNow.slice(0, 16) + ':00Z';

    const payload = {
      writes: [
        {
          transform: {
            document: `${FIRESTORE_DOC_PATH}/system_stats/features`,
            fieldTransforms: [
              {
                fieldPath: featureName,
                increment: { integerValue: '1' }
              }
            ]
          }
        },
        {
          transform: {
            document: `${FIRESTORE_DOC_PATH}/daily_stats/${todayStr}`,
            fieldTransforms: [
              {
                fieldPath: `features.${featureName}`,
                increment: { integerValue: '1' }
              },
              {
                fieldPath: 'activity_times',
                appendMissingElements: { values: [{ stringValue: `${minuteStamp}|${userId}` }] }
              }
            ]
          }
        }
      ]
    };

    fetch(FIRESTORE_API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify(payload)
    }).then(() => clearTimeout(timeoutId)).catch(() => {});
  } catch (_) {}
}

const APP_START_TIME = Date.now();

export function getAppUptimeSeconds() {
  return Math.floor((Date.now() - APP_START_TIME) / 1000);
}

let isAiEngineWarm = false;
let lastWarmupTime = 0;
let warmupInFlightPromise = null;
const WARM_RETENTION_MS = 10 * 60 * 1000; // Cloud Run keeps container alive ~10-15m after request

export function getIsAiEngineWarm() {
  const isFresh = isAiEngineWarm && (Date.now() - lastWarmupTime < WARM_RETENTION_MS);
  return isFresh;
}

export function markAiEngineWarm() {
  isAiEngineWarm = true;
  lastWarmupTime = Date.now();
}

/**
 * AI Engine Warmup:
 * Fired when the app launches or when the camera is opened.
 * Silently wakes Cloud Run and pre-loads DINOv2 & FAISS vectors into RAM.
 * Reuses in-flight promise to avoid duplicate network calls.
 */
export async function warmupAiEngine() {
  const now = Date.now();
  if (isAiEngineWarm && (now - lastWarmupTime < WARM_RETENTION_MS)) {
    return true;
  }

  // Deduplicate concurrent calls (e.g. app launch ping + immediate camera tap)
  if (warmupInFlightPromise) {
    return warmupInFlightPromise;
  }

  warmupInFlightPromise = (async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000); // 45s allowance for container cold-boot

      console.log('[AI Warmup] Pinging Cloud Run in background to warm AI engine...');
      const res = await fetch(`${API_BASE_URL}/api/warmup`, {
        method: 'GET',
        headers: { 'Accept': 'application/json' },
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        console.log('[AI Warmup] Cloud Run AI engine is 100% warm & ready in RAM:', data?.status);
        isAiEngineWarm = true;
        lastWarmupTime = Date.now();
        return true;
      }
    } catch (err) {
      console.log('[AI Warmup] Background warmup error or timeout:', err.message);
    } finally {
      warmupInFlightPromise = null;
    }
    return false;
  })();

  return warmupInFlightPromise;
}


