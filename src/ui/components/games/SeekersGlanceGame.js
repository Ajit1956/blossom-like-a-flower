import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import FlowerImage from '../FlowerImage.js';
import MyProgressModal from './MyProgressModal.js';
import SessionCompletionView from './common/SessionCompletionView.js';
import GameLevelSelector from './common/GameLevelSelector.js';
import ChoiceOptionsGroup from './common/ChoiceOptionsGroup.js';
import {
  LEVEL_CONFIGS,
  FLOWERS_PER_SESSION,
  buildLevelPool,
  getLevelMasteryStats,
  selectSessionQuestions,
  reinjectMissedFlower,
  evaluateAnswer,
  evaluateSessionCompletion,
  loadGameProgress,
  saveGameProgress,
  recordSessionResult,
  getLessonSessionPool,
  getCurrentLessonSignpost,
  advanceLessonStep,
  setLessonSelection,
} from './gameHelpers.js';
import { gameStyles as styles } from './gameStyles.js';

const OPTION_LETTERS = ['A', 'B', 'C'];

export default function SeekersGlanceGame({ database, onPushScreen, onGoHome, onNavigateToGame, onProgressChange, onShowSignpostAlert }) {
  // 1. Persistent User Progress State
  const [progress, setProgress] = useState({
    unlockedLevel: 1,
    currentLevel: 1,
    flowerStats: {},
    sessionsPlayed: 0,
    totalScore: 0,
  });
  const [isProgressLoaded, setIsProgressLoaded] = useState(false);

  // Active level selected by user (1 to unlockedLevel)
  const [activeLevelId, setActiveLevelId] = useState(1);

  // 2. Load saved progress on mount
  useEffect(() => {
    let isMounted = true;
    (async () => {
      const loaded = await loadGameProgress();
      if (isMounted && loaded) {
        setProgress(loaded);
        setActiveLevelId(loaded.currentLevel || 1);
        setIsProgressLoaded(true);
      }
    })();
    return () => { isMounted = false; };
  }, []);

  // 3. Candidate pool for the active level
  const activePool = useMemo(() => {
    return buildLevelPool(database, activeLevelId);
  }, [database, activeLevelId]);

  const activeLevelConfig = useMemo(() => {
    return LEVEL_CONFIGS.find(l => l.id === activeLevelId) || LEVEL_CONFIGS[0];
  }, [activeLevelId]);

  // Current tier mastery progress (e.g. 12 / 48 flowers well-versed to unlock Level 2)
  const currentLevelMastery = useMemo(() => {
    return getLevelMasteryStats(database, progress, activeLevelId);
  }, [database, progress, activeLevelId]);

  // 4. Session State (Strictly 10 Flowers)
  const [roundQuestions, setRoundQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [sessionHistory, setSessionHistory] = useState([]);
  const [isGameOver, setIsGameOver] = useState(false);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [isProgressModalVisible, setIsProgressModalVisible] = useState(false);

  // 5. Start a fresh session
  const startNewGame = useCallback(async (levelToUse) => {
    if (sessionHistory.length >= 2) {
      const updated = await recordSessionResult(progress, {
        gameMode: 'GAME_1',
        gameName: 'Game 1',
        score,
        total: sessionHistory.length,
        levelId: activeLevelId,
      });
      if (updated) {
        setProgress(updated);
        if (onProgressChange) onProgressChange();
      }
    }

    const lvlId = levelToUse || activeLevelId;
    const lessonPool = getLessonSessionPool(database, progress, lvlId, 'GAME_1');
    if (!lessonPool || lessonPool.length === 0) return;

    const questions = selectSessionQuestions(lessonPool, progress, FLOWERS_PER_SESSION, 3);
    setRoundQuestions(questions);
    setCurrentIndex(0);
    setSelectedOptionIndex(null);
    setIsAnswered(false);
    setScore(0);
    setSessionHistory([]);
    setIsGameOver(false);
    setSessionSummary(null);
  }, [activeLevelId, database, progress, score, sessionHistory.length, onProgressChange]);

  // Initialize session when progress & pool are ready
  useEffect(() => {
    if (isProgressLoaded && activePool.length > 0) {
      startNewGame();
    }
  }, [isProgressLoaded, activePool.length]);

  // Seamlessly keep active round questions synced with latest cloud database URLs
  useEffect(() => {
    if (roundQuestions.length > 0 && Array.isArray(database) && database.length > 0) {
      setRoundQuestions(prev => prev.map(q => {
        if (!q || !q.targetFlower) return q;
        const fid = String(q.targetFlower.id || '').padStart(3, '0');
        const dbMatch = database.find(f => String(f.id || '').padStart(3, '0') === fid);
        if (!dbMatch || !dbMatch.image_url) return q;
        return {
          ...q,
          targetFlower: {
            ...q.targetFlower,
            image_url: dbMatch.image_url,
            raw: dbMatch,
          }
        };
      }));
    }
  }, [database]);

  // Handle switching level
  const handleSelectLevel = (levelId) => {
    const isUnlocked = progress?.isFreeProgression || levelId <= (progress?.unlockedLevel || 1);
    if (!isUnlocked) return; // Locked tier
    if (levelId === activeLevelId) return;

    setActiveLevelId(levelId);
    // Update currentLevel in progress
    const updated = { ...progress, currentLevel: levelId };
    setProgress(updated);
    saveGameProgress(updated);

    startNewGame(levelId);
  };

  // Ref for auto-opening progress modal after last flower
  const autoProgressTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
    };
  }, []);

  // Guarantee My Progress modal opens when 10 attempts are reached
  useEffect(() => {
    if (sessionHistory.length >= FLOWERS_PER_SESSION && !isProgressModalVisible) {
      if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
      autoProgressTimerRef.current = setTimeout(() => {
        setIsProgressModalVisible(true);
      }, 1000);
    }
  }, [sessionHistory.length, isProgressModalVisible]);

  // 6. Handle User Selection
  const handleSelectOption = (option, optionIndex) => {
    if (isAnswered) return;

    setSelectedOptionIndex(optionIndex);
    setIsAnswered(true);

    const currentQ = roundQuestions[currentIndex];
    const isCorrect = option.isCorrect;
    const newScore = isCorrect ? score + 1 : score;

    const wrongFlowerId = !isCorrect ? (option.id || option.flower?.id) : null;

    // Evaluate in Leitner micro-batch progressive mastery engine
    const { updatedUserStats, newlyMastered } = evaluateAnswer(
      currentQ.targetFlower.id,
      isCorrect,
      progress,
      wrongFlowerId
    );

    // Persist stats instantly
    setProgress(updatedUserStats);
    saveGameProgress(updatedUserStats);

    // Track score & local session history
    if (isCorrect) {
      setScore(prev => prev + 1);
    }
    const updatedHistory = [
      ...sessionHistory,
      { flower: currentQ.targetFlower, isCorrect, newlyMastered },
    ];
    setSessionHistory(updatedHistory);

    // Error reinjection 3-4 turns later
    if (!isCorrect) {
      const reinjected = reinjectMissedFlower(
        roundQuestions,
        currentIndex,
        currentQ.targetFlower,
        activePool,
        FLOWERS_PER_SESSION,
        3,
        updatedUserStats
      );
      setRoundQuestions(reinjected);
    }

    // Check if session complete (10 flowers answered)
    const isLast = (currentIndex + 1 >= FLOWERS_PER_SESSION) || (updatedHistory.length >= FLOWERS_PER_SESSION);
    if (isLast) {
      const accuracy = Math.round((newScore / Math.max(1, updatedHistory.length)) * 100);
      recordSessionResult(updatedUserStats, {
        gameMode: 'GAME_1',
        gameName: 'Game 1',
        score: newScore,
        total: updatedHistory.length,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          const { updatedProgress } = advanceLessonStep(updated, { gameMode: 'GAME_1', accuracy });
          setProgress(updatedProgress);
          saveGameProgress(updatedProgress);
          if (onProgressChange) onProgressChange();

          if (accuracy >= 80 && onShowSignpostAlert) {
            const nextSignpost = getCurrentLessonSignpost(updatedProgress, activeLevelId);
            if (nextSignpost?.promptText) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            }
          }
        }
      }).catch(err => console.warn(err));

      // Automatically open My Progress screen with 1s pause
      if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
      autoProgressTimerRef.current = setTimeout(() => {
        setIsProgressModalVisible(true);
      }, 1000);
    }
  };

  // 7. Proceed to next question (Fixed 10-flower session)
  const handleNextFlower = () => {
    // If completed 10 flowers in this session: finalize and auto-open progress modal
    if (currentIndex + 1 >= FLOWERS_PER_SESSION || sessionHistory.length >= FLOWERS_PER_SESSION) {
      const accuracy = Math.round((score / Math.max(1, sessionHistory.length)) * 100);
      recordSessionResult(progress, {
        gameMode: 'GAME_1',
        gameName: 'Game 1',
        score,
        total: sessionHistory.length,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          const { updatedProgress } = advanceLessonStep(updated, { gameMode: 'GAME_1', accuracy });
          setProgress(updatedProgress);
          saveGameProgress(updatedProgress);
          if (onProgressChange) onProgressChange();

          if (accuracy >= 80 && onShowSignpostAlert) {
            const nextSignpost = getCurrentLessonSignpost(updatedProgress, activeLevelId);
            if (nextSignpost?.promptText) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            }
          }
        }
      });

      // Automatically open My Progress modal with feedback and recommendation
      setIsProgressModalVisible(true);
      return;
    }

    setCurrentIndex(prev => prev + 1);
    setSelectedOptionIndex(null);
    setIsAnswered(false);
  };

  // Open My Progress (stops and finalizes session)
  const handleOpenProgressModal = () => {
    setIsProgressModalVisible(true);
    if (sessionHistory.length > 0) {
      const accuracy = Math.round((score / sessionHistory.length) * 100);
      recordSessionResult(progress, {
        gameMode: 'GAME_1',
        gameName: 'Game 1',
        score,
        total: sessionHistory.length,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          const { updatedProgress } = advanceLessonStep(updated, { gameMode: 'GAME_1', accuracy });
          setProgress(updatedProgress);
          saveGameProgress(updatedProgress);
          if (onProgressChange) onProgressChange();

          if (accuracy >= 80 && onShowSignpostAlert) {
            const nextSignpost = getCurrentLessonSignpost(updatedProgress, activeLevelId);
            if (nextSignpost?.promptText) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            }
          }
        }
      }).catch(err => console.warn(err));
    }
  };

  // Close My Progress and reset for fresh session
  const handleCloseProgressModal = () => {
    if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
    setIsProgressModalVisible(false);
    setScore(0);
    setSessionHistory([]);
    setCurrentIndex(0);
    setSelectedOptionIndex(null);
    setIsAnswered(false);
    loadGameProgress().then(loaded => {
      const active = loaded || progress;
      if (loaded) {
        setProgress(loaded);
        setActiveLevelId(loaded.currentLevel || 1);
      }
      const lessonPool = getLessonSessionPool(database, active, active.currentLevel || 1, 'GAME_1');
      if (lessonPool && lessonPool.length > 0) {
        setRoundQuestions(selectSessionQuestions(lessonPool, active.flowerStats, FLOWERS_PER_SESSION, 3));
      }
    });
  };

  // View full flower details in app modal/screen (opens flower card)
  const handleViewDetails = (flowerObj) => {
    const flower = flowerObj || roundQuestions[currentIndex]?.targetFlower?.raw || roundQuestions[currentIndex]?.targetFlower;
    if (!flower || !onPushScreen) return;
    onPushScreen('FLOWER', { flower: flower.raw || flower, database });
  };

  // Uplifting message for game completion
  const getCompletionMessage = (finalScore, accuracy) => {
    if (finalScore === FLOWERS_PER_SESSION) {
      return "Divine Perfection! Every blossom recognized with joy and inner stillness.";
    }
    if (accuracy >= 80) {
      return "Wonderful contemplation! Radiant affinity and mastery with The Mother's flowers.";
    }
    if (accuracy >= 50) {
      return "Beautiful progress! Each blossom brings you closer to their spiritual essence.";
    }
    return "A blessed beginning. Contemplating the flowers gently awakens their quiet beauty within.";
  };

  // Loading state
  if (!isProgressLoaded || roundQuestions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F5E8C7" />
        <Text style={styles.loadingText}>Preparing Garden of Contemplation...</Text>
      </View>
    );
  }

  // 8. Game Over / Session Summary Screen
  if (isGameOver && sessionSummary) {
    return (
      <SessionCompletionView
        sessionSummary={sessionSummary}
        activeLevelId={activeLevelId}
        progress={progress}
        onSelectLevel={handleSelectLevel}
        onViewDetails={handleViewDetails}
        onNavigateToGame={onNavigateToGame}
        onPlayAgain={startNewGame}
        onGoHome={onGoHome}
      />
    );
  }

  // 9. Active Question View
  const currentQ = roundQuestions[currentIndex];
  if (!currentQ) return null;

  const { targetFlower, options } = currentQ;
  const isLastFlower = currentIndex + 1 >= FLOWERS_PER_SESSION || sessionHistory.length >= FLOWERS_PER_SESSION;

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
      {/* 1. Level Selector Tabs (Level 1 to 5) */}
      <GameLevelSelector
        activeLevelId={activeLevelId}
        progress={progress}
        onSelectLevel={handleSelectLevel}
      />

      {/* 2. Distinctive Standout Gold Framed Image */}
      <View style={styles.imageFrameOuter}>
        <View style={styles.imageInnerContainer}>
          <FlowerImage
            flower={targetFlower}
            style={styles.flowerImage}
            contentFit="cover"
            transition={200}
            priority="high"
          />
        </View>
      </View>

      {/* 4. Multiple Choice Options */}
      <ChoiceOptionsGroup
        targetFlowerId={targetFlower.id}
        options={options}
        selectedOptionIndex={selectedOptionIndex}
        isAnswered={isAnswered}
        onSelectOption={handleSelectOption}
      />

      {/* 6. Row 1: Explore & Next Flower (hidden on 10th flower because My Progress auto-opens) */}
      {isAnswered && !isLastFlower && (
        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.equalBox, styles.exploreBtn]}
            onPress={() => handleViewDetails(targetFlower)}
            activeOpacity={0.7}
          >
            <Text style={styles.exploreBtnText}>Learn more</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.equalBox, styles.nextBtn]}
            onPress={handleNextFlower}
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>Next Flower →</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 7. Controls Row 1: Session score & My Progress in ONE line */}
      <View style={styles.controlsRow}>
        <View style={[styles.equalBox, styles.scoreBox]}>
          <Text style={styles.scoreBoxText} numberOfLines={1}>
            Session score {score}/{sessionHistory.length}
          </Text>
        </View>

        <TouchableOpacity 
          onPress={handleOpenProgressModal}
          style={[styles.equalBox, styles.progressBtn]}
          activeOpacity={0.7}
        >
          <Text style={styles.progressBtnText}>My Progress</Text>
        </TouchableOpacity>
      </View>

      {/* 8. Controls Row 2: Reset icon without the reset name below these two buttons */}
      <View style={styles.resetRowCenter}>
        <TouchableOpacity 
          onPress={() => startNewGame(activeLevelId)}
          style={styles.resetCircleBtn}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.resetCircleIcon}>↺</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>

    {/* 9. My Progress Modal rendered OUTSIDE ScrollView at root level */}
    <MyProgressModal
      visible={isProgressModalVisible}
      onClose={handleCloseProgressModal}
      progress={progress}
      activeLevelId={activeLevelId}
      database={database}
      currentSession={{
        score,
        total: sessionHistory.length,
        gameName: 'Game 1',
      }}
      onSelectGame={(gameMode) => {
        handleCloseProgressModal();
        if (onNavigateToGame) onNavigateToGame(gameMode);
      }}
      onViewFlowerDetails={handleViewDetails}
      onProgressChange={async (updatedProg) => {
        const loaded = updatedProg || await loadGameProgress();
        if (loaded) {
          setProgress(loaded);
          setActiveLevelId(loaded.currentLevel || 1);
          if (!loaded.recentSessions || loaded.recentSessions.length === 0) {
            setScore(0);
            setSessionHistory([]);
            setCurrentIndex(0);
            setSelectedOptionIndex(null);
            setIsAnswered(false);
            const lessonPool = getLessonSessionPool(database, loaded, loaded.currentLevel || 1, 'GAME_1');
            if (lessonPool && lessonPool.length > 0) {
              setRoundQuestions(selectSessionQuestions(lessonPool, loaded.flowerStats, FLOWERS_PER_SESSION, 3));
            }
          }
        }
        if (onProgressChange) onProgressChange();
      }}
    />
  </View>
);
}
