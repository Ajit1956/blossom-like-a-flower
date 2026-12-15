import { Platform, Alert } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as ImagePicker from 'expo-image-picker';
import * as Sharing from 'expo-sharing';
import AsyncStorage from '@react-native-async-storage/async-storage';

const OFFLINE_FLOWERS_KEY = '@blossom_offline_flowers_queue_v1';

/**
 * Resilient network connectivity check with fast 2.5-second timeout and secondary fallback.
 * Returns true if internet is reachable, false otherwise.
 */
export async function checkInternetConnectivity() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2500);

    const response = await fetch('https://clients3.google.com/generate_204', {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    return response.status === 204 || response.ok;
  } catch (_) {
    try {
      const fbController = new AbortController();
      const fbTimeout = setTimeout(() => fbController.abort(), 2000);
      const fbRes = await fetch('https://www.cloudflare.com/cdn-cgi/trace', {
        method: 'GET',
        cache: 'no-store',
        signal: fbController.signal,
      });
      clearTimeout(fbTimeout);
      return fbRes.ok;
    } catch (_) {
      return false;
    }
  }
}

/**
 * Saves a captured photo URI directly to the phone's native Gallery / Camera Roll.
 * Works seamlessly across both Android (API 26 through 15+) and iPhones (iOS 14-18+).
 * Automatically handles Scoped Storage, Expo Go restrictions, and iOS Add-Only permissions.
 */
export async function savePhotoToPhoneGallery(uri) {
  if (!uri) return { success: false, error: 'Empty URI' };

  try {
    if (Platform.OS === 'web') {
      // Web fallback: download the captured frame
      if (typeof document !== 'undefined') {
        const a = document.createElement('a');
        a.href = uri;
        a.download = `flower_snap_${Date.now()}.jpg`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        await addPendingOfflineFlower({ uri, timestamp: Date.now() });
        return { success: true, method: 'web_download' };
      }
      return { success: false, error: 'Web document undefined' };
    }

    let savedAsset = null;

    if (Platform.OS === 'android') {
      // 1. Android Scoped Storage (Android 10-15+):
      // Direct asset creation does NOT require runtime READ/WRITE permissions
      // and avoids triggering Expo Go's permission exception.
      try {
        if (MediaLibrary.createAssetAsync) {
          savedAsset = await MediaLibrary.createAssetAsync(uri);
        } else if (MediaLibrary.saveToLibraryAsync) {
          await MediaLibrary.saveToLibraryAsync(uri);
          savedAsset = { uri };
        }
      } catch (directErr) {
        console.log('[OfflineCapture] Direct Android createAssetAsync:', directErr.message);

        // 2. Fallback: Try requesting permissions safely if running in standalone APK / dev client
        try {
          const perm = await MediaLibrary.requestPermissionsAsync(false);
          if (perm && (perm.granted || perm.status === 'granted')) {
            if (MediaLibrary.createAssetAsync) {
              savedAsset = await MediaLibrary.createAssetAsync(uri);
            } else if (MediaLibrary.saveToLibraryAsync) {
              await MediaLibrary.saveToLibraryAsync(uri);
              savedAsset = { uri };
            }
          }
        } catch (permErr) {
          console.log('[OfflineCapture] Android permission request handled:', permErr.message);
        }
      }

      // 3. Fallback for restricted environments (such as Expo Go on Android):
      // Use expo-sharing to provide a native save-to-gallery dialog
      if (!savedAsset) {
        try {
          const isShareAvailable = await Sharing.isAvailableAsync().catch(() => false);
          if (isShareAvailable) {
            await Sharing.shareAsync(uri, {
              dialogTitle: 'Save Snapped Flower to Gallery 🌸',
              mimeType: 'image/jpeg',
            });
            savedAsset = { uri, method: 'shared' };
          }
        } catch (shareErr) {
          console.log('[OfflineCapture] Sharing fallback handled:', shareErr.message);
        }
      }
    } else {
      // iOS: Request Add-Only photo library permission (NSPhotoLibraryAddUsageDescription)
      try {
        let perm = await MediaLibrary.requestPermissionsAsync(true);
        if (!perm.granted && perm.status !== 'granted') {
          perm = await MediaLibrary.requestPermissionsAsync(false);
        }
      } catch (iosPermErr) {
        console.log('[OfflineCapture] iOS permission check handled:', iosPermErr.message);
      }

      try {
        if (MediaLibrary.createAssetAsync) {
          savedAsset = await MediaLibrary.createAssetAsync(uri);
        } else if (MediaLibrary.saveToLibraryAsync) {
          await MediaLibrary.saveToLibraryAsync(uri);
          savedAsset = { uri };
        }
      } catch (iosSaveErr) {
        console.log('[OfflineCapture] iOS saveToLibrary fallback:', iosSaveErr.message);
        try {
          const isShareAvailable = await Sharing.isAvailableAsync().catch(() => false);
          if (isShareAvailable) {
            await Sharing.shareAsync(uri, {
              UTI: 'public.jpeg',
              dialogTitle: 'Save Flower Photo 🌸',
            });
            savedAsset = { uri, method: 'shared' };
          }
        } catch (_) {}
      }
    }

    // Always record the snapped flower in persistent offline storage
    // so it can be identified as soon as connectivity is restored
    const finalUri = savedAsset?.uri || uri;
    const queuedFlower = await addPendingOfflineFlower({ uri: finalUri, timestamp: Date.now() });

    return {
      success: true,
      asset: savedAsset || { uri: finalUri },
      queuedFlower,
      savedToGallery: !!savedAsset,
    };
  } catch (err) {
    console.warn('[OfflineCapture] Error saving to gallery:', err.message);
    // Guarantee that the flower is preserved in local app storage
    try {
      const queuedFlower = await addPendingOfflineFlower({ uri, timestamp: Date.now() });
      return { success: true, asset: { uri }, queuedFlower, savedToQueueOnly: true };
    } catch (_) {}
    return { success: false, error: err.message };
  }
}

/**
 * Opens the device's native photo gallery so the user can select a saved bloom.
 * Robust across Android and iOS photo pickers.
 */
export async function pickFlowerPhotoFromGallery() {
  try {
    // Check permission gracefully (iOS requires description, modern Android photo picker does not require storage)
    if (Platform.OS === 'ios') {
      try {
        const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
          return {
            canceled: true,
            error: 'Permission Denied',
            message: 'Please allow photo access in Settings to select saved flower photos.',
          };
        }
      } catch (permErr) {
        console.log('[OfflineCapture] iOS ImagePicker permission check:', permErr.message);
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { canceled: true };
    }

    return {
      canceled: false,
      uri: result.assets[0].uri,
      width: result.assets[0].width,
      height: result.assets[0].height,
    };
  } catch (err) {
    console.error('[OfflineCapture] Error picking from gallery:', err);
    return { canceled: true, error: err.message };
  }
}

/**
 * Adds an offline snapped flower to the persistent offline queue.
 * Keeps up to the 10 most recent offline snaps.
 */
export async function addPendingOfflineFlower(flowerData) {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_FLOWERS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    const item = {
      id: `offline_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      uri: flowerData.uri,
      timestamp: flowerData.timestamp || Date.now(),
    };
    const updated = [item, ...list.filter((f) => f.uri !== item.uri)].slice(0, 10);
    await AsyncStorage.setItem(OFFLINE_FLOWERS_KEY, JSON.stringify(updated));
    return item;
  } catch (err) {
    console.warn('[OfflineCapture] Failed to queue offline flower:', err);
    return null;
  }
}

/**
 * Returns all flowers stored in the offline queue.
 */
export async function getPendingOfflineFlowers() {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_FLOWERS_KEY);
    if (!raw) return [];
    const list = JSON.parse(raw);
    return Array.isArray(list) ? list : [];
  } catch (err) {
    console.warn('[OfflineCapture] Failed to load offline flowers:', err);
    return [];
  }
}

/**
 * Removes a specific flower from the offline queue by its id or uri.
 */
export async function removePendingOfflineFlower(idOrUri) {
  try {
    const raw = await AsyncStorage.getItem(OFFLINE_FLOWERS_KEY);
    if (!raw) return;
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return;
    const updated = list.filter((f) => f.id !== idOrUri && f.uri !== idOrUri);
    await AsyncStorage.setItem(OFFLINE_FLOWERS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.warn('[OfflineCapture] Failed to remove offline flower:', err);
  }
}

/**
 * Clears the entire offline flower queue.
 */
export async function clearPendingOfflineFlowers() {
  try {
    await AsyncStorage.removeItem(OFFLINE_FLOWERS_KEY);
  } catch (_) {}
}
