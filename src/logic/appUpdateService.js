import { Platform, Linking, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const CURRENT_BUILD_CODE = 28;
export const CURRENT_VERSION_NAME = '1.1.25';

const VERSION_CHECK_URL = 'https://primary-class-resource-b44ca.web.app/version.json';
const FALLBACK_APK_URL = 'https://primary-class-resource-b44ca.web.app/blossom.apk';

/**
 * Checks for app updates silently in the background and prompts the user
 * with an in-app popup directly on their phone screen.
 */
export async function checkForAppUpdates() {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3500);

    const response = await fetch(`${VERSION_CHECK_URL}?t=${Date.now()}`, {
      method: 'GET',
      headers: { 'Cache-Control': 'no-cache' },
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) return;

    const data = await response.json();
    const latestCode = parseInt(data.latestVersionCode || 0, 10);

    // If newer version exists on server
    if (latestCode > CURRENT_BUILD_CODE) {
      promptUserForUpdate(data);
    }
  } catch (_) {
    // Silent fail if offline so normal app experience is never interrupted
  }
}

/**
 * Displays the in-app update alert modal on the user's mobile screen.
 */
function promptUserForUpdate(versionData) {
  const notes = versionData.alertMessage || versionData.releaseNotes || 'New features added';
  const alertTitle = versionData.alertTitle || 'Update Now 🌸';
  const updateUrl = Platform.OS === 'ios'
    ? (versionData.iosUrl || versionData.testFlightUrl || 'https://primary-class-resource-b44ca.web.app')
    : (versionData.apkUrl || FALLBACK_APK_URL);

  Alert.alert(
    alertTitle,
    notes,
    [
      {
        text: 'Update Now 🌸',
        style: 'default',
        onPress: () => {
          Linking.openURL(updateUrl).catch((err) => {
            console.warn('[AppUpdate] Failed to open update URL:', err.message);
          });
        },
      },
      {
        text: 'Later',
        style: 'cancel',
      },
    ],
    { cancelable: true }
  );
}
