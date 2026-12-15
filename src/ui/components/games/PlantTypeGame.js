import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import FlowerImage from '../FlowerImage.js';
import { gameStyles as styles } from './gameStyles.js';
import MyProgressModal from './MyProgressModal.js';
import GameLevelSelector from './common/GameLevelSelector.js';
import {
  LEVEL_CONFIGS,
  FLOWERS_PER_SESSION,
  buildLevelPool,
  selectSessionQuestions,
  reinjectMissedFlower,
  getLessonSessionPool,
  loadGameProgress,
  saveGameProgress,
  loadPlantTypeProgress,
  savePlantTypeProgress,
  recordPlantTypeSessionResult,
  evaluatePlantTypeAnswer,
} from './gameHelpers.js';
import { PLANT_TYPE_OPTIONS } from '../library/constants/attributeConstants.js';
import localFlowerData from '../../../../assets/data/flower_data.json';

// Helper to reliably extract the plant type for any flower record
function getFlowerPlantType(flower) {
  if (!flower) return '';
  if (flower.plant_type) return String(flower.plant_type).trim();
  if (flower.plantType) return String(flower.plantType).trim();
  if (flower.raw?.plant_type) return String(flower.raw.plant_type).trim();
  if (flower.raw?.plantType) return String(flower.raw.plantType).trim();
  const fid = String(flower.id || '').padStart(3, '0');
  const localMatch = (localFlowerData || []).find(lm => String(lm.id || '').padStart(3, '0') === fid);
  return String(localMatch?.plant_type || localMatch?.plantType || '').trim();
}

// Compare selected option label with target flower's plant type
function isPlantTypeMatch(selectedLabel, targetPlantType) {
  const sel = String(selectedLabel || '').trim().toLowerCase();
  const target = String(targetPlantType || '').trim().toLowerCase();
  if (!sel || !target) return false;
  if (sel === target) return true;
  if ((sel.includes('vine') || sel.includes('climber')) && (target.includes('vine') || target.includes('climber'))) {
    return true;
  }
  if (sel.includes('grass') && target.includes('grass')) {
    return true;
  }
  return false;
}

export default function PlantTypeGame({
  database,
  onPushScreen,
  onGoHome,
  onNavigateToGame,
  onProgressChange,
  onShowSignpostAlert,
}) {
  const [activeLevelId, setActiveLevelId] = useState(1);
  const [progress, setProgress] = useState({ unlockedLevel: 1, currentLevel: 1, flowerStats: {} });
  const [plantProgress, setPlantProgress] = useState({
    sessionsPlayed: 0,
    totalScore: 0,
    totalAnswered: 0,
    recentSessions: [],
    typeStats: {},
  });
  const [isProgressLoaded, setIsProgressLoaded] = useState(false);

  // Round questions (10 questions per session)
  const [roundQuestions, setRoundQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Plant Type Selection & Answer State
  const [selectedPlantType, setSelectedPlantType] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // Scoring
  const [score, setScore] = useState(0);
  const [sessionHistory, setSessionHistory] = useState([]);

  // Game completion
  const [isGameOver, setIsGameOver] = useState(false);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [isProgressModalVisible, setIsProgressModalVisible] = useState(false);

  // Active level config & pool
  const activeLevelConfig = useMemo(() => {
    return LEVEL_CONFIGS.find(l => l.id === activeLevelId) || LEVEL_CONFIGS[0];
  }, [activeLevelId]);

  const activePool = useMemo(() => {
    return buildLevelPool(database, activeLevelId);
  }, [database, activeLevelId]);

  // Load both game progress (unlockedLevel) and plant type progress on mount
  useEffect(() => {
    let isMounted = true;
    Promise.all([loadGameProgress(), loadPlantTypeProgress()]).then(([gameProg, savedPlant]) => {
      if (!isMounted) return;
      if (gameProg) {
        setProgress(gameProg);
        setActiveLevelId(gameProg.currentLevel || 1);
      }
      if (savedPlant) {
        setPlantProgress(savedPlant);
      }
      setIsProgressLoaded(true);
    });
    return () => { isMounted = false; };
  }, []);

  // Start new game session
  const startNewGame = useCallback(async (levelId = activeLevelId) => {
    if (sessionHistory.length >= 2) {
      const updated = await recordPlantTypeSessionResult(plantProgress, {
        score,
        total: sessionHistory.length,
        levelId: activeLevelId,
      });
      if (updated) {
        setPlantProgress(updated);
        if (onProgressChange) onProgressChange();
      }
    }

    const lessonPool = getLessonSessionPool(database, progress, levelId, 'GAME_5');
    if (!lessonPool || lessonPool.length === 0) return;

    const questions = selectSessionQuestions(lessonPool, progress?.flowerStats, FLOWERS_PER_SESSION, 3);
    setRoundQuestions(questions && questions.length > 0 ? questions : lessonPool.map(flower => ({ targetFlower: flower })));
    setCurrentIndex(0);
    setSelectedPlantType(null);
    setIsAnswered(false);
    setIsCorrect(false);
    setScore(0);
    setSessionHistory([]);
    setIsGameOver(false);
    setSessionSummary(null);
  }, [activeLevelId, database, progress, plantProgress, score, sessionHistory.length, onProgressChange]);

  useEffect(() => {
    if (isProgressLoaded && activePool.length > 0) {
      startNewGame(activeLevelId);
    }
  }, [isProgressLoaded, activeLevelId]);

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

  // Handle Level Switch
  const handleSelectLevel = (levelId) => {
    const isUnlocked = progress?.isFreeProgression || levelId <= (progress?.unlockedLevel || 1);
    if (!isUnlocked) return;
    setActiveLevelId(levelId);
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

  // Immediate Single-Tap Answer Evaluation
  const handleSelectOption = (chosen) => {
    if (isAnswered) return;

    const currentQ = roundQuestions[currentIndex];
    if (!currentQ) return;

    const targetFlower = currentQ.targetFlower || currentQ;
    if (!targetFlower) return;
    const targetPlantType = getFlowerPlantType(targetFlower);
    const isMatch = isPlantTypeMatch(chosen, targetPlantType);
    const newScore = isMatch ? score + 1 : score;

    setSelectedPlantType(chosen);
    setIsAnswered(true);

    // Update flower-level plant type mastery stats
    const { updatedProgress: updatedStats, newlyMastered } = evaluatePlantTypeAnswer(
      targetFlower.id,
      targetPlantType,
      isMatch,
      plantProgress,
      isMatch ? null : chosen
    );
    setPlantProgress(updatedStats);
    savePlantTypeProgress(updatedStats);

    const updatedHistory = [
      ...sessionHistory,
      { flower: targetFlower, isCorrect: isMatch, newlyMastered },
    ];
    setSessionHistory(updatedHistory);

    if (isMatch) {
      setIsCorrect(true);
      setScore(prev => prev + 1);
    } else {
      setIsCorrect(false);

      // Error reinjection 3 turns later
      const reinjected = reinjectMissedFlower(
        roundQuestions,
        currentIndex,
        targetFlower,
        activePool,
        FLOWERS_PER_SESSION,
        3
      );
      setRoundQuestions(reinjected);
    }

    // Check if session complete (10 flowers answered)
    const isLast = (currentIndex + 1 >= FLOWERS_PER_SESSION) || (updatedHistory.length >= FLOWERS_PER_SESSION);
    if (isLast) {
      recordPlantTypeSessionResult(updatedStats, {
        score: newScore,
        total: updatedHistory.length,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          setPlantProgress(updated);
          if (onProgressChange) onProgressChange();
        }
      });

      if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
      autoProgressTimerRef.current = setTimeout(() => {
        setIsProgressModalVisible(true);
      }, 1000);
    }
  };

  // Proceed to next flower (continuous flexible round generation)
  const handleNextFlower = () => {
    if (currentIndex + 2 >= roundQuestions.length) {
      const moreQuestions = selectSessionQuestions(activePool, progress?.flowerStats, 10);
      if (moreQuestions.length > 0) {
        setRoundQuestions(prev => [...prev, ...moreQuestions]);
      }
    }

    // Auto-record session milestone every 10 answered items
    if (sessionHistory.length > 0 && sessionHistory.length % 10 === 0) {
      recordPlantTypeSessionResult(plantProgress, {
        score,
        total: sessionHistory.length,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          setPlantProgress(updated);
          if (onProgressChange) onProgressChange();
        }
      });
    }

    setCurrentIndex(prev => prev + 1);
    setSelectedPlantType(null);
    setIsAnswered(false);
    setIsCorrect(false);
  };

  // Open My Progress and snapshot current session immediately
  const handleOpenProgressModal = async () => {
    setIsProgressModalVisible(true);
    if (sessionHistory.length > 0) {
      try {
        const updated = await recordPlantTypeSessionResult(plantProgress, {
          score,
          total: sessionHistory.length,
          levelId: activeLevelId,
        });
        if (updated) {
          setPlantProgress(updated);
          if (onProgressChange) onProgressChange();
        }
      } catch (err) {
        console.warn('Error recording session on modal open:', err);
      }
    }
  };

  const handleCloseProgressModal = () => {
    if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
    setIsProgressModalVisible(false);
    setScore(0);
    setSessionHistory([]);
    setCurrentIndex(0);
    setSelectedPlantType(null);
    setIsAnswered(false);
    setIsCorrect(false);
    Promise.all([loadGameProgress(), loadPlantTypeProgress()]).then(([gameProg, loaded]) => {
      const activeGame = gameProg || progress;
      if (gameProg) {
        setProgress(gameProg);
        setActiveLevelId(gameProg.currentLevel || 1);
      }
      if (loaded) {
        setPlantProgress(loaded);
      }
      const lessonPool = getLessonSessionPool(database, activeGame, activeGame?.currentLevel || activeLevelId || 1, 'GAME_5');
      const questions = (lessonPool && lessonPool.length > 0)
        ? selectSessionQuestions(lessonPool, activeGame?.flowerStats, FLOWERS_PER_SESSION, 3)
        : selectSessionQuestions(activePool, activeGame?.flowerStats, FLOWERS_PER_SESSION, 3);
      setRoundQuestions(questions);
    });
  };

  // View full flower details modal (opens flower card)
  const handleViewDetails = (flowerObj) => {
    const currentQ = roundQuestions[currentIndex];
    const flower = flowerObj || currentQ?.targetFlower?.raw || currentQ?.targetFlower || currentQ?.raw || currentQ;
    if (!flower || !onPushScreen) return;
    onPushScreen('FLOWER', { flower: flower.raw || flower, database });
  };

  // Loading state
  if (!isProgressLoaded || roundQuestions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F5E8C7" />
        <Text style={styles.loadingText}>Loading Plant Type Activity...</Text>
      </View>
    );
  }

  // Active Question View
  const currentQ = roundQuestions[currentIndex];
  if (!currentQ) return null;
  const targetFlower = currentQ.targetFlower || currentQ;
  if (!targetFlower) return null;
  const targetPlantType = getFlowerPlantType(targetFlower);
  const isLastFlower = (currentIndex + 1 >= FLOWERS_PER_SESSION) || (sessionHistory.length >= FLOWERS_PER_SESSION);

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
      {/* 1. Level Selector Tabs */}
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

      {/* 3. Activity Prompt */}
      <Text style={styles.plantTypeActivityPrompt}>
        Identify the plant type of this blossom:
      </Text>

      {/* 4. Plant Types Grid with Circle beside each to select it */}
      <View style={styles.plantTypeGrid}>
        {PLANT_TYPE_OPTIONS.map((opt) => {
          const isSelected = selectedPlantType === opt.label;
          const isTarget = isPlantTypeMatch(opt.label, targetPlantType);
          const showAsCorrect = isAnswered && isTarget;
          const showAsIncorrect = isAnswered && isSelected && !isTarget;

          return (
            <TouchableOpacity
              key={opt.label}
              style={[
                styles.plantTypeOptionBtn,
                showAsCorrect && styles.plantTypeOptionCorrect,
                showAsIncorrect && styles.plantTypeOptionIncorrect,
                isAnswered && !isSelected && !isTarget && { opacity: 0.35 },
              ]}
              onPress={() => handleSelectOption(opt.label)}
              disabled={isAnswered}
              activeOpacity={0.75}
            >
              {/* Circle beside it: green tick if correct, red cross if incorrect */}
              <View
                style={[
                  styles.radioCircle,
                  showAsCorrect && styles.radioCircleCorrect,
                  showAsIncorrect && styles.radioCircleIncorrect,
                ]}
              >
                {showAsCorrect ? (
                  <Text style={styles.radioStatusSymbol}>✓</Text>
                ) : showAsIncorrect ? (
                  <Text style={styles.radioStatusSymbol}>✕</Text>
                ) : null}
              </View>

              <Text style={styles.plantTypeEmoji}>{opt.icon}</Text>

              <Text
                style={[
                  styles.plantTypeLabel,
                  showAsCorrect && { color: '#34D399', fontWeight: '800' },
                  showAsIncorrect && { color: '#F87171', fontWeight: '800' },
                ]}
                numberOfLines={2}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 5. Mother's Spiritual Name & Significance Box (Revealed on Answer) */}
      {isAnswered && (
        <View style={styles.significanceBox}>
          <Text style={styles.mothersNameTitle}>
            {targetFlower?.mothers_name || ''}
          </Text>

          {targetFlower?.botanical_name ? (
            <Text style={styles.botanicalSubTitle}>
              {targetFlower.botanical_name}
            </Text>
          ) : null}

          {targetFlower?.mothers_significance ? (
            <Text style={styles.significanceText}>
              "{targetFlower.mothers_significance}"
            </Text>
          ) : null}
        </View>
      )}

      {/* 6. Post-Answer Controls: Learn more & Next Flower (hidden on 10th flower because My Progress auto-opens) */}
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

      {/* 7. Controls Row: Session score & My Progress in one line */}
      <View style={styles.controlsRow}>
        <View style={[styles.equalBox, styles.scoreBox]}>
          <Text style={styles.scoreBoxText} numberOfLines={1}>Session score {score}/{sessionHistory.length}</Text>
        </View>

        <TouchableOpacity 
          onPress={handleOpenProgressModal}
          style={[styles.equalBox, styles.progressBtn]}
          activeOpacity={0.7}
        >
          <Text style={styles.progressBtnText} numberOfLines={1}>My Progress</Text>
        </TouchableOpacity>
      </View>

      {/* 8. Reset icon button centered below */}
      <View style={styles.resetRowCenter}>
        <TouchableOpacity 
          onPress={() => startNewGame(activeLevelId)}
          style={styles.resetCircleBtn}
          activeOpacity={0.7}
        >
          <Text style={styles.resetCircleIcon}>↺</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>

    {/* 9. My Progress Modal (Independent Plant Type Progress) */}
    <MyProgressModal
      visible={isProgressModalVisible}
      onClose={handleCloseProgressModal}
      progress={plantProgress}
      isPlantTypeMode={true}
      activeLevelId={activeLevelId}
      database={database}
      currentSession={{
        score,
        total: sessionHistory.length,
        gameName: 'Game 5',
        gameMode: 'GAME_5',
      }}
      onSelectGame={(gameMode) => {
        setIsProgressModalVisible(false);
        if (onNavigateToGame) onNavigateToGame(gameMode);
      }}
      onViewFlowerDetails={handleViewDetails}
      onProgressChange={async (updatedProg) => {
        const [gameProg, plantProg] = await Promise.all([loadGameProgress(), loadPlantTypeProgress()]);
        if (gameProg) {
          setProgress(gameProg);
          setActiveLevelId(gameProg.currentLevel || 1);
        }
        const loaded = updatedProg || plantProg;
        if (loaded) {
          setPlantProgress(loaded);
          if (!loaded.recentSessions || loaded.recentSessions.length === 0) {
            setScore(0);
            setSessionHistory([]);
            setCurrentIndex(0);
            setSelectedPlantType(null);
            setIsAnswered(false);
            setIsCorrect(false);
          }
        }
        if (onProgressChange) onProgressChange(loaded);
      }}
    />
  </View>
  );
}
