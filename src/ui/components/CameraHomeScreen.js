import React, { useState, useRef, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, Dimensions, Platform } from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { identifyFlowerFromUri } from '../../logic/visionProcessor.js';
import { warmupAiEngine } from '../../config/api.js';
import {
  checkInternetConnectivity,
  savePhotoToPhoneGallery,
  pickFlowerPhotoFromGallery,
  getPendingOfflineFlowers,
  removePendingOfflineFlower,
} from '../../logic/offlineCaptureService.js';
import CameraResultView from './camera/CameraResultView.js';
import CameraCaptureView from './camera/CameraCaptureView.js';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { styles } from './camera/cameraHomeStyles.js';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function CameraHomeScreen({ onGoHome, database, onPushScreen }) {
  const [permission, requestPermission] = useCameraPermissions();
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [selectedFlowerCard, setSelectedFlowerCard] = useState(null);
  const [confirmedFlower, setConfirmedFlower] = useState(null);
  const [noMatchState, setNoMatchState] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysisError, setAnalysisError] = useState(false);
  const [isOffline, setIsOffline] = useState(false);
  const [offlineNotice, setOfflineNotice] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [pendingOfflineFlowers, setPendingOfflineFlowers] = useState([]);
  const [topLayout, setTopLayout] = useState({ width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.45 });
  const [bottomLayout, setBottomLayout] = useState({ width: SCREEN_WIDTH, height: SCREEN_HEIGHT * 0.45 });
  
  const cameraRef = useRef(null);
  const guideCheckedRef = useRef(false);
  const promptShownRef = useRef(false);

  const refreshPendingFlowers = useCallback(async () => {
    try {
      const list = await getPendingOfflineFlowers();
      setPendingOfflineFlowers(list);
      return list;
    } catch (_) {
      return [];
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    // 1. Initial user snapping guide check
    if (!guideCheckedRef.current) {
      guideCheckedRef.current = true;
      AsyncStorage.getItem('@skip_camera_guide')
        .then((skipped) => {
          if (isMounted && skipped !== 'true') {
            setShowGuide(true);
          }
        })
        .catch(() => {
          if (isMounted) setShowGuide(true);
        });
    }

    // 2. Load any offline saved flowers
    refreshPendingFlowers();

    // 3. Periodic real-time network monitor (every 6 seconds)
    const monitorConnectivity = async () => {
      const online = await checkInternetConnectivity();
      if (!isMounted) return;

      setIsOffline((prevOffline) => {
        // Detect reconnection event: was offline, now online!
        if (prevOffline && online) {
          console.log('[CameraHomeScreen] Internet reconnected! Checking offline queue...');
          refreshPendingFlowers().then((list) => {
            if (list && list.length > 0 && !promptShownRef.current) {
              promptShownRef.current = true;
              Alert.alert(
                "Internet Connection Restored 🌸",
                `You have ${list.length === 1 ? 'a flower' : `${list.length} flowers`} saved in your gallery while offline. Would you like to match with Google Cloud AI now?`,
                [
                  { text: "Later", style: "cancel" },
                  {
                    text: "Match Now 🌸",
                    onPress: () => processImageUri(list[0].uri),
                  },
                ]
              );
            }
          });
        }
        return !online;
      });

      if (online) {
        warmupAiEngine().catch((err) => console.warn('[CameraHomeScreen] Background warmup ping error:', err));
      }
    };

    monitorConnectivity();
    const intervalId = setInterval(monitorConnectivity, 6000);

    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [permission, refreshPendingFlowers]);

  const processImageUri = async (targetUri) => {
    if (!targetUri || isProcessing) return;
    setShowGuide(false);
    setIsProcessing(true);
    setImage(targetUri);
    setLoading(true);
    setSelectedFlowerCard(null);
    setConfirmedFlower(null);
    setNoMatchState(false);
    setAnalysisError(false);

    try {
      console.log('[CameraHomeScreen] Sending flower image to Google Cloud AI...');
      const res = await identifyFlowerFromUri(targetUri);

      if (!res) {
        // Cloud Run unreachable or offline: safely preserve to Gallery and queue
        await savePhotoToPhoneGallery(targetUri);
        await refreshPendingFlowers();
        handleReset();
        Alert.alert(
          "Photo Saved to Gallery 🌸",
          "Unable to connect to Google Cloud AI right now. Your flower has been safely saved to your phone's Gallery so you can match it as soon as you're back online!",
          [{ text: "OK", style: "default" }]
        );
      } else if (res.isTimeout) {
        // Request timed out: safely preserve to Gallery and queue
        await savePhotoToPhoneGallery(targetUri);
        await refreshPendingFlowers();
        handleReset();
        Alert.alert(
          "Photo Saved to Gallery 🌸",
          "Network is slow or unavailable. We saved your snapped flower to your phone's Gallery so you can match it anytime by tapping Gallery or the offline banner when back online!",
          [{ text: "OK", style: "default" }]
        );
      } else if (res.isNotFlower) {
        // Object snapped is not a flower
        handleReset();
        Alert.alert(
          "Not a Flower",
          res.message || "No flower detected in this photo. Please aim directly at a flower blossom.",
          [{ text: "Try Again", style: "default" }]
        );
      } else if (res.isNoMatch || res.isUnknown) {
        // Successfully processed through Cloud AI: clear from offline queue
        await removePendingOfflineFlower(targetUri);
        await refreshPendingFlowers();
        setNoMatchState(true);
      } else {
        // Successful identification match! Clear from offline queue
        await removePendingOfflineFlower(targetUri);
        await refreshPendingFlowers();
        setSelectedFlowerCard(res);
      }
    } catch (e) {
      console.error('[Vision Process Error]:', e);
      // Unexpected network error: fallback save
      try {
        await savePhotoToPhoneGallery(targetUri);
        await refreshPendingFlowers();
      } catch (_) {}
      handleReset();
      Alert.alert(
        "Saved to Gallery 🌸",
        "Network connection interrupted. Your flower has been safely saved to your phone's Gallery so you can match it when connectivity is restored!",
        [{ text: "OK" }]
      );
    } finally {
      setLoading(false);
      setIsProcessing(false);
    }
  };

  const handleCapture = async () => {
    if (isProcessing) return;

    let capturedUri = null;

    // 1. Try cameraRef takePictureAsync with fast compression
    if (cameraRef.current && cameraRef.current.takePictureAsync) {
      try {
        const pic = await cameraRef.current.takePictureAsync({ quality: 0.85, skipProcessing: true });
        if (pic) {
          capturedUri = pic.uri;
        }
      } catch (e) {
        console.warn('[Camera takePictureAsync warning]:', e.message);
      }
    }

    // 2. Web fallback using HTML5 video element canvas capture
    if (!capturedUri && Platform.OS === 'web' && typeof document !== 'undefined') {
      try {
        const videoElement = document.querySelector('video');
        if (videoElement && videoElement.videoWidth > 0 && videoElement.videoHeight > 0) {
          const canvas = document.createElement('canvas');
          canvas.width = videoElement.videoWidth;
          canvas.height = videoElement.videoHeight;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(videoElement, 0, 0, canvas.width, canvas.height);
          capturedUri = canvas.toDataURL('image/jpeg', 0.95);
        }
      } catch (canvasErr) {
        console.error('[Camera Web Canvas Capture Error]:', canvasErr);
      }
    }

    if (!capturedUri) {
      console.error('[Camera Capture]: Failed to obtain image from camera frame');
      Alert.alert('Camera Capture Failed', 'Could not capture photo from camera frame. Please try again.');
      return;
    }

    // Actively verify connectivity at the exact moment of capture
    const currentlyOnline = await checkInternetConnectivity();

    if (!currentlyOnline || isOffline) {
      // Offline mode: automatically save to phone's Gallery and persistent queue
      setIsOffline(true);
      setIsProcessing(true);
      try {
        const saveRes = await savePhotoToPhoneGallery(capturedUri);
        await refreshPendingFlowers();
        if (saveRes.success) {
          setOfflineNotice("🌸 Photo saved to your Phone Gallery! (Offline Mode)");
        } else {
          setOfflineNotice("🌸 Saved to offline queue!");
        }
        setTimeout(() => {
          setOfflineNotice(null);
        }, 4000);
      } catch (saveErr) {
        console.error('[Offline Save Error]:', saveErr);
        setOfflineNotice("🌸 Photo saved to offline queue.");
        setTimeout(() => setOfflineNotice(null), 3500);
      } finally {
        setIsProcessing(false);
      }
      return;
    }

    // Online mode: process immediately with Cloud AI
    setIsOffline(false);
    processImageUri(capturedUri);
  };

  const handlePickFromGallery = async () => {
    if (isProcessing) return;

    const pickRes = await pickFlowerPhotoFromGallery();
    if (pickRes && !pickRes.canceled && pickRes.uri) {
      // Check connectivity before sending to AI
      const online = await checkInternetConnectivity();
      if (!online) {
        setIsOffline(true);
        Alert.alert(
          "Internet Connection Required 🌸",
          "An active internet connection is needed to send photos to Google Cloud AI for matching. Please connect to Wi-Fi or mobile data and try again.",
          [{ text: "OK" }]
        );
        return;
      }
      setIsOffline(false);
      processImageUri(pickRes.uri);
    }
  };

  const handleIdentifyPendingFlower = async () => {
    if (pendingOfflineFlowers.length === 0 || isProcessing) return;
    const latest = pendingOfflineFlowers[0];
    const online = await checkInternetConnectivity();
    if (!online) {
      setIsOffline(true);
      Alert.alert(
        "Internet Connection Required 🌸",
        "Please connect to Wi-Fi or mobile data to match your saved offline flower with Google Cloud AI.",
        [{ text: "OK" }]
      );
      return;
    }
    setIsOffline(false);
    processImageUri(latest.uri);
  };

  const handleWebFileUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target && event.target.result) {
          processImageUri(event.target.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleReset = () => {
    setImage(null);
    setLoading(false);
    setSelectedFlowerCard(null);
    setConfirmedFlower(null);
    setNoMatchState(false);
    setAnalysisError(false);
  };

  if (!permission) {
    return (
      <View style={styles.centeredState}>
        <ActivityIndicator size="large" color="#1a202c" />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={styles.centeredState}>
        <Text style={styles.permissionText}>Camera access is required.</Text>
        <TouchableOpacity style={styles.permissionBtn} onPress={requestPermission}>
          <Text style={styles.permissionBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const latestPendingFlower = pendingOfflineFlowers.length > 0 ? pendingOfflineFlowers[0] : null;

  return (
    <View style={styles.container}>
      {/* Top Header Bar */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onGoHome} style={styles.btnBack}>
          <Text style={styles.btnBackText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Blossom Camera</Text>
        <TouchableOpacity onPress={onGoHome} style={styles.btnHome}>
          <Text style={styles.btnHomeText}>🏠 Home</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content: Captured Result Preview or Live Camera Capture */}
      {image ? (
        <CameraResultView
          image={image}
          loading={loading}
          analysisError={analysisError}
          noMatchState={noMatchState}
          selectedFlowerCard={selectedFlowerCard}
          confirmedFlower={confirmedFlower}
          database={database}
          topLayout={topLayout}
          setTopLayout={setTopLayout}
          bottomLayout={bottomLayout}
          setBottomLayout={setBottomLayout}
          onReset={handleReset}
          onConfirmMatch={(match) => setConfirmedFlower(match)}
          onClearConfirmed={() => setConfirmedFlower(null)}
          onPushScreen={onPushScreen}
        />
      ) : (
        <CameraCaptureView
          cameraRef={cameraRef}
          isOffline={isOffline}
          offlineNotice={offlineNotice}
          isProcessing={isProcessing}
          onCapture={handleCapture}
          onPickFromGallery={handlePickFromGallery}
          onWebFileUpload={handleWebFileUpload}
          showGuide={showGuide}
          setShowGuide={setShowGuide}
          pendingOfflineFlower={latestPendingFlower}
          onIdentifyPendingFlower={handleIdentifyPendingFlower}
        />
      )}
    </View>
  );
}
