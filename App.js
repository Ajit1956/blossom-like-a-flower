import './src/ui/fixFontScaling.js';
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, ActivityIndicator, BackHandler, Platform, useWindowDimensions, AppState, Keyboard } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import WelcomeScreen from './src/ui/components/WelcomeScreen';
import CameraHomeScreen from './src/ui/components/CameraHomeScreen';
import LibrarySearchScreen from './src/ui/components/LibrarySearchScreen.js';
import LinksScreen from './src/ui/components/LinksScreen.js';
import GamesScreen from './src/ui/components/GamesScreen.js';
import NavStackView from './src/ui/components/navigation/NavStackView.js';
import ErrorBoundary from './src/ui/components/ErrorBoundary.js';
import { setupWebViewport } from './src/ui/webViewport.js';
import { setupGlobalTextConfig } from './src/ui/fixFontScaling.js';
import { styles } from './src/ui/appStyles.js';
import localFlowerData from './assets/data/flower_data.json';
import { sendAppLaunchPing, sendHeartbeat, warmupAiEngine } from './src/config/api.js';
import { runAutomaticStorageProtection } from './src/logic/storageProtection.js';
import { emitResetSearchMode, emitFlowerCardClosed } from './src/logic/searchModeResetService.js';
import { checkForAppUpdates } from './src/logic/appUpdateService.js';
import { requireOptionalNativeModule } from 'expo';

// Automatically disable the Expo Go floating developer menu button
try {
  const DevMenuPreferences = requireOptionalNativeModule('DevMenuPreferences');
  DevMenuPreferences?.setPreferencesAsync({
    showFloatingActionButton: false,
  });
} catch (_) {}

setupWebViewport();
setupGlobalTextConfig();

export default function App() {
  const [screen, setScreen] = useState('WELCOME');
  const [initialTab, setInitialTab] = useState(0);
  const [dashboardMode, setDashboardMode] = useState('explore');
  const [navStack, setNavStack] = useState([]);
  const [database, setDatabase] = useState(localFlowerData || []);
  const [isFetchingDb, setIsFetchingDb] = useState(false);
  const [fetchError, setFetchError] = useState(false);

  const persistItem = async (key, val) => {
    try {
      await AsyncStorage.setItem(key, typeof val === 'string' ? val : JSON.stringify(val));
    } catch (e) {
      console.warn(`[AsyncStorage] Failed to save ${key}:`, e.message);
    }
  };

  const fetchDatabase = async () => {
    // 1. Immediately load any previously synced & cached database from phone storage
    let hasLocalData = false;
    try {
      const cached = await AsyncStorage.getItem('@cached_flower_database');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setDatabase(parsed);
          hasLocalData = true;
          console.log(`[Database] Loaded ${parsed.length} flowers from local storage cache.`);
        }
      }
    } catch (_) {}

    // Throttle cloud database sync: only sync once every 7 days (or if no local cache exists)
    // This prevents everyday app opens from needlessly waking Cloud Run!
    try {
      const lastSyncStr = await AsyncStorage.getItem('@last_db_sync_time');
      const lastSyncTime = lastSyncStr ? parseInt(lastSyncStr, 10) : 0;
      const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
      if (hasLocalData && (Date.now() - lastSyncTime < SEVEN_DAYS_MS)) {
        return;
      }
    } catch (_) {}

    // 2. Silent background sync with 10-second timeout (never blocks UI)
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10-second timeout

      const storageDbUrl = 'https://storage.googleapis.com/primary-class-resource.firebasestorage.app/flower-ai-assets/flower_database.json';
      const response = await fetch(storageDbUrl, { signal: controller.signal });
      clearTimeout(timeoutId);

      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data) && data.length > 0) {
          const hasVal = (v) => {
            if (v === null || v === undefined) return false;
            if (Array.isArray(v)) return v.length > 0;
            if (typeof v === 'string') return v.trim().length > 0;
            if (typeof v === 'object') return Object.keys(v).length > 0;
            return true;
          };

          const merged = data.map(item => {
            const fid = String(item.id || '').padStart(3, '0');
            const localMatch = (localFlowerData || []).find(l => String(l.id || '').padStart(3, '0') === fid);
            return {
              ...localMatch,
              ...item,
              image_url: (() => {
                const incoming = (item.image_url && typeof item.image_url === 'string') ? item.image_url.trim() : '';
                const local = (localMatch && localMatch.image_url) ? localMatch.image_url : '';
                if (!incoming) return local;
                if (!incoming.includes('?') && local.includes('?v=')) {
                  const versionParam = local.split('?')[1];
                  return `${incoming}?${versionParam}`;
                }
                return incoming;
              })(),
              mothers_name: hasVal(localMatch?.mothers_name) ? localMatch.mothers_name : item.mothers_name,
              mothers_significance: (localMatch && localMatch.mothers_significance !== undefined) ? localMatch.mothers_significance : item.mothers_significance,
              plant_type: hasVal(localMatch?.plant_type) ? localMatch.plant_type : item.plant_type,
              primary_color: hasVal(localMatch?.primary_color) ? localMatch.primary_color : item.primary_color,
              fragrance: hasVal(localMatch?.fragrance) ? localMatch.fragrance : item.fragrance,
              flowering_season: hasVal(localMatch?.flowering_season) ? localMatch.flowering_season : item.flowering_season,
              bloom_time: hasVal(localMatch?.bloom_time) ? localMatch.bloom_time : item.bloom_time,
              common_names: hasVal(localMatch?.common_names) ? localMatch.common_names : item.common_names,
              botanical_name: hasVal(localMatch?.botanical_name) ? localMatch.botanical_name : item.botanical_name,
              family: hasVal(localMatch?.family) ? localMatch.family : item.family,
              regional_names: hasVal(localMatch?.regional_names) ? localMatch.regional_names : item.regional_names,
              french_common_name: hasVal(localMatch?.french_common_name) ? localMatch.french_common_name : item.french_common_name
            };
          });
          setDatabase(merged);
          // Save to local offline storage so all future sessions have new names/quotes even offline!
          await AsyncStorage.setItem('@cached_flower_database', JSON.stringify(merged));
          await AsyncStorage.setItem('@last_db_sync_time', String(Date.now()));
          console.log('[BackgroundSync] Successfully synced and cached updated flower database.');
        }
      }
    } catch (error) {
      console.log('[BackgroundSync] Network offline or timed out; using local database seamlessly.');
    }
  };

  useEffect(() => {
    sendAppLaunchPing();
    sendHeartbeat('active');
    warmupAiEngine(); // Silently wake Cloud Run AI engine on app open
    fetchDatabase();
    runAutomaticStorageProtection();
    checkForAppUpdates();

    // 60-second lightweight foreground heartbeat to maintain "Active now" & timeline dots
    const heartbeatInterval = setInterval(() => {
      if (AppState.currentState === 'active') {
        sendHeartbeat('active');
      }
    }, 60000);

    // Listen for whenever user resumes/returns or backgrounds the app
    const appStateSub = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active') {
        sendAppLaunchPing();
        sendHeartbeat('active');
        warmupAiEngine();
        checkForAppUpdates();
      } else if (nextAppState === 'background' || nextAppState === 'inactive') {
        sendHeartbeat('background');
      }
    });

    const restoreSavedState = async () => {
      try {
        const savedScreen = await AsyncStorage.getItem('app_screen');
        const savedTab = await AsyncStorage.getItem('app_initialTab');
        const savedMode = await AsyncStorage.getItem('app_dashboardMode');
        const savedNav = await AsyncStorage.getItem('app_navStack');

        if (savedScreen) setScreen(savedScreen);
        if (savedTab !== null) setInitialTab(JSON.parse(savedTab));
        if (savedMode) setDashboardMode(savedMode);
        if (savedNav) setNavStack(JSON.parse(savedNav));
      } catch (e) {
        console.warn('[AsyncStorage] Restoring UI state failed:', e.message);
      }
    };

    restoreSavedState();

    return () => {
      clearInterval(heartbeatInterval);
      appStateSub.remove();
    };
  }, []);

  useEffect(() => {
    const backAction = () => {
      if (navStack.length > 0) {
        handlePopScreen();
        return true;
      }
      return false;
    };
    
    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction);
    return () => backHandler.remove();
  }, [navStack]);

  const handlePushScreen = (type, params) => {
    setNavStack(prev => {
      const next = [...prev, { type, params }];
      persistItem('app_navStack', next);
      return next;
    });
  };

  const handlePopScreen = () => {
    setNavStack(prev => {
      const next = prev.slice(0, -1);
      persistItem('app_navStack', next);
      return next;
    });
    emitFlowerCardClosed();
  };

  const handleSnapshotProcessed = (uri, result) => {
    const matched = result ? result.matchedFlower : null;
    if (!matched) return;
    const fid = String(matched.id || '').padStart(3, '0');
    const fullFlower = (database && Array.isArray(database) && database.length > 0)
      ? (database.find(f => String(f.id || '').padStart(3, '0') === fid) || matched)
      : matched;
    handlePushScreen('FLOWER', { flower: fullFlower, photoUri: uri });
  };

  const handleSelectFlower = (flower, extraParams = {}) => {
    if (!flower) return;
    Keyboard.dismiss();
    const fid = String(flower.id || '').padStart(3, '0');
    const fullFlower = (database && Array.isArray(database) && database.length > 0)
      ? (database.find(f => String(f.id || '').padStart(3, '0') === fid) || flower)
      : flower;
    handlePushScreen('FLOWER', { flower: fullFlower, ...extraParams });
  };

  const handleReset = async () => {
    emitResetSearchMode();
    setNavStack([]);
    setScreen('WELCOME');
    setInitialTab(0);
    try {
      await AsyncStorage.multiRemove(['app_screen', 'app_initialTab', 'app_dashboardMode', 'app_navStack']);
    } catch (e) {
      console.warn('[AsyncStorage] Error resetting state:', e.message);
    }
  };

  const handleWelcomeNavigate = (tabIndex, mode) => {
    setInitialTab(tabIndex);
    persistItem('app_initialTab', tabIndex);
    if (mode) {
      setDashboardMode(mode);
      persistItem('app_dashboardMode', mode);
    }
    setScreen('APP');
    persistItem('app_screen', 'APP');
  };

  const currentBgColor = screen === 'WELCOME' ? '#051b1a' : '#134e4a';

  return (
    <SafeAreaProvider style={{ flex: 1, backgroundColor: currentBgColor }}>
      <View style={[styles.outerWebContainer, { backgroundColor: currentBgColor }]}>
        <View style={[styles.phoneWrapper, { backgroundColor: currentBgColor }]} dataSet={{ class: 'app-phone-shell' }}>
          <SafeAreaView style={[styles.container, { backgroundColor: currentBgColor }]}>
            <ErrorBoundary onReset={handleReset} fallbackButtonText="🏠 Return Home">
              {isFetchingDb ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#ffffff" />
                  <Text style={styles.loadingText}>Loading flower database...</Text>
                </View>
              ) : fetchError ? (
                <View style={styles.loadingContainer}>
                  <Text style={styles.loadingText}>Failed to load database.</Text>
                  <TouchableOpacity style={styles.btnRetry} onPress={fetchDatabase}>
                    <Text style={styles.btnText}>Retry</Text>
                  </TouchableOpacity>
                </View>
              ) : screen === 'WELCOME' ? (
                <>
                  <View style={{ flex: 1, display: navStack.length > 0 ? 'none' : 'flex' }}>
                    <WelcomeScreen 
                      onNavigate={handleWelcomeNavigate} 
                      database={database}
                      onSelectFlower={handleSelectFlower}
                    />
                  </View>

                  <NavStackView
                    navStack={navStack}
                    database={database}
                    onPopScreen={handlePopScreen}
                    onPushScreen={handlePushScreen}
                    onGoHome={handleReset}
                  />
                </>
              ) : (
                <>
                  <View style={{ flex: 1, display: navStack.length > 0 ? 'none' : 'flex' }}>
                    {initialTab === 3 ? (
                      <GamesScreen 
                        database={database}
                        onGoHome={handleReset} 
                        onPushScreen={handlePushScreen}
                      />
                    ) : initialTab === 2 ? (
                      <LinksScreen onGoHome={handleReset} />
                    ) : initialTab === 1 ? (
                      <LibrarySearchScreen 
                        database={database}
                        dashboardMode={dashboardMode}
                        onSelectFlower={handleSelectFlower}
                        onGoHome={handleReset}
                        onPushScreen={handlePushScreen}
                      />
                    ) : (
                      <CameraHomeScreen 
                        database={database} 
                        initialTab={initialTab}
                        onSnapshotProcessed={handleSnapshotProcessed} 
                        onSelectFlower={handleSelectFlower}
                        onGoHome={handleReset}
                        onPushScreen={handlePushScreen}
                      />
                    )}
                  </View>

                  <NavStackView
                    navStack={navStack}
                    database={database}
                    onPopScreen={handlePopScreen}
                    onPushScreen={handlePushScreen}
                    onGoHome={handleReset}
                  />
                </>
              )}
            </ErrorBoundary>
          </SafeAreaView>
        </View>
      </View>
    </SafeAreaProvider>
  );
}

