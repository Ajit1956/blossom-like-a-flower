import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, Text, TouchableOpacity, Animated } from 'react-native';
import SeekersGlanceGame from './games/SeekersGlanceGame.js';
import InnerEchoGame from './games/InnerEchoGame.js';
import HarmoniousPairsGame from './games/HarmoniousPairsGame.js';
import MastersUtteranceGame from './games/MastersUtteranceGame.js';
import PlantTypeGame from './games/PlantTypeGame.js';
import ProfileSwitcherModal from './games/ProfileSwitcherModal.js';
import GameModeTabBar from './games/hub/GameModeTabBar.js';
import FloatingSignpostAlert from './games/hub/FloatingSignpostAlert.js';
import { styles } from './games/hub/gamesScreenStyles.js';
import {
  loadGameProgress,
  saveGameProgress,
  getCurrentLessonSignpost,
  getActiveProfileId,
  getProfilesList,
} from './games/gameHelpers.js';

export default function GamesScreen({ onGoHome, database, onPushScreen }) {
  const [activeMode, setActiveMode] = useState('GAME_1'); // 'GAME_1' | 'GAME_2' | 'GAME_3' | 'GAME_4' | 'GAME_5'
  const [progress, setProgress] = useState(null);
  const [gameKey, setGameKey] = useState(0);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [activeProfile, setActiveProfile] = useState(null);

  // Transient Pop-up Alert State (appears and auto-disappears)
  const [popupAlert, setPopupAlert] = useState(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(20)).current;
  const alertTimerRef = useRef(null);

  const showSignpostAlert = useCallback((promptText, targetGame, targetLevel) => {
    if (!promptText) return;
    setPopupAlert({ promptText, targetGame, targetLevel });
    fadeAnim.setValue(0);
    translateYAnim.setValue(20);

    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 350,
        useNativeDriver: true,
      }),
      Animated.timing(translateYAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }),
    ]).start();

    if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    alertTimerRef.current = setTimeout(() => {
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 350,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: 15,
          duration: 350,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setPopupAlert(null);
      });
    }, 4500);
  }, [fadeAnim, translateYAnim]);

  const loadActiveProfileData = useCallback(async () => {
    try {
      const activeId = await getActiveProfileId();
      const list = await getProfilesList();
      const current = list.find(p => p.id === activeId) || list[0];
      setActiveProfile(current);
    } catch (e) {}
  }, []);

  useEffect(() => {
    loadActiveProfileData();
  }, [loadActiveProfileData]);

  const handleProfileSwitched = useCallback(async (newProfile) => {
    setActiveProfile(newProfile);
    const loaded = await loadGameProgress(newProfile.id);
    if (loaded) {
      setProgress(loaded);
    }
    setGameKey(k => k + 1);
  }, []);

  const refreshProgress = useCallback(async () => {
    const loaded = await loadGameProgress();
    if (loaded) {
      setProgress(loaded);
    }
  }, []);

  useEffect(() => {
    refreshProgress();
  }, [refreshProgress, activeMode]);

  useEffect(() => {
    return () => {
      if (alertTimerRef.current) clearTimeout(alertTimerRef.current);
    };
  }, []);

  const lessonSignpost = getCurrentLessonSignpost(progress, progress?.currentLevel || 1);

  const handleAlertPress = async () => {
    if (popupAlert?.targetLevel && popupAlert.targetLevel !== progress?.currentLevel) {
      const nextLevel = popupAlert.targetLevel;
      const updated = {
        ...progress,
        currentLevel: nextLevel,
        unlockedLevel: Math.max(progress?.unlockedLevel || 1, nextLevel),
      };
      await saveGameProgress(updated);
      setProgress(updated);
      setGameKey(k => k + 1);
    }
    if (popupAlert?.targetGame) {
      setActiveMode(popupAlert.targetGame);
    }
    setPopupAlert(null);
  };

  return (
    <View style={styles.container}>
      {/* Super-Slim Static Header Bar raised to top edge */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={onGoHome} 
          style={styles.btnBack}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.btnBackText}>←</Text>
        </TouchableOpacity>

        <View style={styles.headerCenter}>
          <TouchableOpacity 
            onPress={() => setShowProfileModal(true)} 
            style={styles.btnProfile}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.btnProfileText} numberOfLines={1}>
              {activeProfile ? `${activeProfile.badge || '👤'} ${activeProfile.name}` : '👤 Learner 1'} ▾
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          onPress={onGoHome} 
          style={styles.btnHome}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.btnHomeText}>🏠 Home</Text>
        </TouchableOpacity>
      </View>

      {/* Game Mode Switcher: 5 Tabs */}
      <GameModeTabBar
        activeMode={activeMode}
        onSelectMode={setActiveMode}
        targetGame={lessonSignpost.targetGame}
      />

      {/* Main Game Screen */}
      <View style={styles.content}>
        {activeMode === 'GAME_1' && (
          <SeekersGlanceGame 
            key={`g1-${gameKey}`}
            database={database} 
            onPushScreen={onPushScreen} 
            onGoHome={onGoHome}
            onNavigateToGame={setActiveMode}
            onProgressChange={refreshProgress}
            onShowSignpostAlert={showSignpostAlert}
          />
        )}
        {activeMode === 'GAME_2' && (
          <InnerEchoGame 
            key={`g2-${gameKey}`}
            database={database} 
            onPushScreen={onPushScreen} 
            onGoHome={onGoHome} 
            onNavigateToGame={setActiveMode}
            onProgressChange={refreshProgress}
            onShowSignpostAlert={showSignpostAlert}
          />
        )}
        {activeMode === 'GAME_3' && (
          <HarmoniousPairsGame 
            key={`g3-${gameKey}`}
            database={database} 
            onPushScreen={onPushScreen} 
            onGoHome={onGoHome} 
            onNavigateToGame={setActiveMode}
            onProgressChange={refreshProgress}
            onShowSignpostAlert={showSignpostAlert}
          />
        )}
        {activeMode === 'GAME_4' && (
          <MastersUtteranceGame 
            key={`g4-${gameKey}`}
            database={database} 
            onPushScreen={onPushScreen} 
            onGoHome={onGoHome} 
            onNavigateToGame={setActiveMode}
            onProgressChange={refreshProgress}
            onShowSignpostAlert={showSignpostAlert}
          />
        )}
        {activeMode === 'GAME_5' && (
          <PlantTypeGame 
            key={`g5-${gameKey}`}
            database={database} 
            onPushScreen={onPushScreen} 
            onGoHome={onGoHome} 
            onNavigateToGame={setActiveMode}
            onProgressChange={refreshProgress}
            onShowSignpostAlert={showSignpostAlert}
          />
        )}
      </View>

      {/* Transient Floating Pop-up Alert */}
      <FloatingSignpostAlert
        popupAlert={popupAlert}
        fadeAnim={fadeAnim}
        translateYAnim={translateYAnim}
        onPressAlert={handleAlertPress}
      />

      <ProfileSwitcherModal
        visible={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        currentProfileId={activeProfile?.id || 'profile_1'}
        onProfileSwitched={handleProfileSwitched}
      />
    </View>
  );
}
