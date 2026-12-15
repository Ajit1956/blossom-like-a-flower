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
  normalizeFlowerId,
  buildLevelPool,
  getLevelMasteryStats,
  evaluateAnswer,
  evaluateSessionCompletion,
  loadGameProgress,
  saveGameProgress,
  recordSessionResult,
  getLessonBatchFlowers,
  getLessonSessionPool,
  getCurrentLessonSignpost,
  advanceLessonStep,
  setLessonSelection,
} from './gameHelpers.js';

const FLOWERS_PER_BOARD = 4;
const BOARDS_PER_SESSION = 5; // Exactly 5 rounds (boards) per game session, scored out of 5

// Helper to shuffle an array
function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds 5 distinct boards (rounds) for Game 3:
 * - 10 Active Focus Flowers (drawn from active sub-block A or B)
 * - 10 Mastered / Retention Flowers (drawn from previously mastered / historical flowers)
 * - 0 Duplicate Flowers across the entire 5-round session!
 * - Each board has 2 Active Focus + 2 Mastered flowers (4 flowers per board).
 */
export function buildHarmoniousPairsBoards(database, progress, levelId) {
  const pool = buildLevelPool(database, levelId);
  const minRank = (levelId - 1) * 60 + 1;
  const maxRank = levelId * 60;
  const tierFlowers = pool.filter(f => f.rank >= minRank && f.rank <= maxRank);
  const eligibleTier = tierFlowers.length >= 20 ? tierFlowers : pool;

  const lesson = progress?.lessonProgress || {
    currentBatch: 1,
    currentSubBlock: 'A',
    currentStep: 1,
  };

  const { batchFlowers, subBlockA, subBlockB } = getLessonBatchFlowers(database, levelId, lesson.currentBatch);
  const isTargetBlockA = lesson.currentSubBlock === 'A';
  const target10 = isTargetBlockA ? subBlockA : subBlockB;
  const activeFocus10 = (target10 && target10.length >= 10)
    ? target10
    : (batchFlowers && batchFlowers.length >= 10 ? batchFlowers.slice(0, 10) : eligibleTier.slice(0, 10));

  // Active target IDs set for fast exclusion
  const activeIdsSet = new Set(activeFocus10.map(f => String(f.id)));

  // Collect user's previously mastered / learned flowers (excluding active 10)
  const flowerStats = progress?.flowerStats || {};
  const masteredCandidates = [];
  const otherTierCandidates = [];

  eligibleTier.forEach(f => {
    if (activeIdsSet.has(String(f.id))) return;
    const { str, padded, clean } = normalizeFlowerId(f.id);
    const s = flowerStats[padded] || flowerStats[str] || flowerStats[clean];
    if (s && (s.isMastered || (s.masteryCount && s.masteryCount >= 2) || (s.timesCorrect && s.timesCorrect > 0))) {
      masteredCandidates.push(f);
    } else {
      otherTierCandidates.push(f);
    }
  });

  // Cross-level spaced retention: if levelId > 1, harvest mastered blooms from earlier levels
  if (levelId > 1) {
    const historicalBlooms = pool.filter(f => f.rank < minRank && !activeIdsSet.has(String(f.id)));
    historicalBlooms.forEach(f => {
      const { str, padded, clean } = normalizeFlowerId(f.id);
      const s = flowerStats[padded] || flowerStats[str] || flowerStats[clean];
      if (s && (s.isMastered || (s.masteryCount && s.masteryCount >= 1) || (s.timesCorrect && s.timesCorrect > 0))) {
        masteredCandidates.push(f);
      }
    });
  }

  // Assemble 10 review flowers: prioritize mastered, fill remaining with other tier blooms
  const shuffledMastered = shuffleArray(masteredCandidates);
  const shuffledOther = shuffleArray(otherTierCandidates);
  const review10 = [...shuffledMastered, ...shuffledOther].slice(0, 10);

  // If still less than 10, backfill from remaining pool
  if (review10.length < 10) {
    const remaining = pool.filter(f => !activeIdsSet.has(String(f.id)) && !review10.some(r => r.id === f.id));
    review10.push(...shuffleArray(remaining).slice(0, 10 - review10.length));
  }

  // Shuffle active and review pools
  const finalActive = shuffleArray(activeFocus10);
  const finalReview = shuffleArray(review10);

  // Generate exactly 5 boards: each board gets 2 Active + 2 Review = 4 flowers
  const boards = [];
  for (let b = 0; b < BOARDS_PER_SESSION; b++) {
    const activePair = finalActive.slice(b * 2, b * 2 + 2);
    const reviewPair = finalReview.slice(b * 2, b * 2 + 2);
    const board4 = shuffleArray([...activePair, ...reviewPair]);
    boards.push(board4);
  }

  return boards;
}

export default function HarmoniousPairsGame({ database, onPushScreen, onGoHome, onNavigateToGame, onProgressChange, onShowSignpostAlert }) {
  const [activeLevelId, setActiveLevelId] = useState(1);
  const [progress, setProgress] = useState({ unlockedLevel: 1, currentLevel: 1, flowerStats: {} });
  const [isProgressLoaded, setIsProgressLoaded] = useState(false);

  // Session state
  const [boards, setBoards] = useState([]);
  const [currentBoardIndex, setCurrentBoardIndex] = useState(0);
  const [boardImages, setBoardImages] = useState([]);
  const [boardNames, setBoardNames] = useState([]);

  // Selection & matching state
  const [selectedImageId, setSelectedImageId] = useState(null);
  const [selectedNameId, setSelectedNameId] = useState(null);
  const [matchedIds, setMatchedIds] = useState(new Set());
  const [mismatchPair, setMismatchPair] = useState(null);

  // Scoring
  const [score, setScore] = useState(0); // 0 to 5
  const [boardMistakes, setBoardMistakes] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [sessionHistory, setSessionHistory] = useState([]);

  // Game completion
  const [isGameOver, setIsGameOver] = useState(false);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [isProgressModalVisible, setIsProgressModalVisible] = useState(false);

  // Active level configuration
  const activeLevelConfig = useMemo(() => {
    return LEVEL_CONFIGS.find(l => l.id === activeLevelId) || LEVEL_CONFIGS[0];
  }, [activeLevelId]);

  // Full pool for the selected level
  const activePool = useMemo(() => {
    return buildLevelPool(database, activeLevelId);
  }, [database, activeLevelId]);

  // Current level mastery stats
  const currentLevelMastery = useMemo(() => {
    return getLevelMasteryStats(database, progress, activeLevelId);
  }, [database, progress, activeLevelId]);

  // 1. Load progress on mount
  useEffect(() => {
    let isMounted = true;
    loadGameProgress().then(saved => {
      if (!isMounted) return;
      if (saved) {
        setProgress(saved);
        setActiveLevelId(saved.currentLevel || 1);
      }
      setIsProgressLoaded(true);
    });
    return () => { isMounted = false; };
  }, []);


  // 2. Setup board items (images and names independently shuffled)
  const setupBoard = useCallback((boardFlowers) => {
    if (!boardFlowers || boardFlowers.length === 0) return;
    setBoardImages(shuffleArray(boardFlowers));
    setBoardNames(shuffleArray(boardFlowers));
    setSelectedImageId(null);
    setSelectedNameId(null);
    setMatchedIds(new Set());
    setMismatchPair(null);
  }, []);

  // 3. Start a new game session (5 rounds, 4 flowers per board)
  const startNewGame = useCallback(async (levelId = activeLevelId) => {
    if (sessionHistory.length >= 2) {
      const updated = await recordSessionResult(progress, {
        gameMode: 'GAME_3',
        gameName: 'Game 3',
        score,
        total: BOARDS_PER_SESSION,
        levelId: activeLevelId,
      });
      if (updated) {
        setProgress(updated);
        if (onProgressChange) onProgressChange();
      }
    }

    const generatedBoards = buildHarmoniousPairsBoards(database, progress, levelId);
    if (!generatedBoards || generatedBoards.length < BOARDS_PER_SESSION) return;

    setBoards(generatedBoards);
    setCurrentBoardIndex(0);
    setScore(0);
    setAttempts(0);
    setBoardMistakes(0);
    setSessionHistory([]);
    setIsGameOver(false);
    setSessionSummary(null);

    setupBoard(generatedBoards[0]);
  }, [database, activeLevelId, progress, setupBoard, score, sessionHistory.length, onProgressChange]);

  // Start game when progress loaded
  useEffect(() => {
    if (isProgressLoaded && activePool.length > 0) {
      startNewGame(activeLevelId);
    }
  }, [isProgressLoaded, activeLevelId]);

  // Seamlessly keep active board images synced with latest cloud database URLs
  useEffect(() => {
    if (boardImages.length > 0 && Array.isArray(database) && database.length > 0) {
      setBoardImages(prev => prev.map(flower => {
        if (!flower) return flower;
        const fid = String(flower.id || '').padStart(3, '0');
        const dbMatch = database.find(f => String(f.id || '').padStart(3, '0') === fid);
        if (!dbMatch || !dbMatch.image_url) return flower;
        return {
          ...flower,
          image_url: dbMatch.image_url,
          raw: dbMatch,
        };
      }));
    }
  }, [database]);

  // 4. Handle Level Switch
  const handleSelectLevel = (levelId) => {
    const isUnlocked = progress?.isFreeProgression || levelId <= (progress?.unlockedLevel || 1);
    if (!isUnlocked) return;
    setActiveLevelId(levelId);
    const updated = { ...progress, currentLevel: levelId };
    setProgress(updated);
    saveGameProgress(updated);
    startNewGame(levelId);
  };

  // 5. Check match when both image and name are selected
  const checkMatch = useCallback((imgId, nameId) => {
    setAttempts(prev => prev + 1);

    if (imgId === nameId) {
      // MATCH!
      const currentBoard = boards[currentBoardIndex] || [];
      const matchedFlower = currentBoard.find(f => f.id === imgId);

      setScore(prev => prev + 1);
      const newMatched = new Set(matchedIds);
      newMatched.add(imgId);
      setMatchedIds(newMatched);

      // Record answer in Leitner engine
      const { updatedUserStats, newlyMastered } = evaluateAnswer(imgId, true, progress);
      setProgress(updatedUserStats);
      saveGameProgress(updatedUserStats);

      // Record in session history
      const historyEntry = {
        flower: matchedFlower,
        isCorrect: true,
        newlyMastered,
      };
      const updatedHistory = [...sessionHistory, historyEntry];
      setSessionHistory(updatedHistory);

      setSelectedImageId(null);
      setSelectedNameId(null);

      // Check if board complete (all 4 flowers matched)
      if (newMatched.size === FLOWERS_PER_BOARD) {
        const isCleanRound = boardMistakes <= 1;
        const newScore = score + (isCleanRound ? 1 : 0);
        setScore(newScore);

        setTimeout(() => {
          if (currentBoardIndex + 1 < boards.length) {
            // Next round
            const nextIdx = currentBoardIndex + 1;
            setCurrentBoardIndex(nextIdx);
            setBoardMistakes(0);
            setupBoard(boards[nextIdx]);
          } else {
            // All 5 rounds complete! Auto-open My Progress Modal with recommendations
            const summary = evaluateSessionCompletion(
              updatedHistory,
              activeLevelId,
              progress.unlockedLevel,
              updatedUserStats,
              database
            );

            const finalScore = newScore;
            const accuracy = Math.round((finalScore / BOARDS_PER_SESSION) * 100);

            // Advance progressive micro-batch lesson sequence
            const { updatedProgress } = advanceLessonStep(updatedUserStats, {
              ...summary,
              accuracy,
              score: finalScore,
              total: BOARDS_PER_SESSION,
              gameMode: 'GAME_3',
            });
            const finalProgress = {
              ...updatedProgress,
              sessionsPlayed: (progress.sessionsPlayed || 0) + 1,
              totalScore: (progress.totalScore || 0) + finalScore,
            };
            setProgress(finalProgress);
            saveGameProgress(finalProgress);
            if (onProgressChange) onProgressChange();

            recordSessionResult(finalProgress, {
              gameMode: 'GAME_3',
              gameName: 'Game 3',
              score: finalScore,
              total: BOARDS_PER_SESSION,
              levelId: activeLevelId,
            }).then(rec => {
              if (rec) setProgress(rec);
            });

            const nextSignpost = getCurrentLessonSignpost(finalProgress, activeLevelId);
            if (onShowSignpostAlert && nextSignpost?.promptText) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            }

            setSessionSummary({
              ...summary,
              score: finalScore,
              total: BOARDS_PER_SESSION,
              accuracy,
            });
            setIsProgressModalVisible(true);
          }
        }, 700);
      }
    } else {
      // MISMATCH!
      setBoardMistakes(prev => prev + 1);
      const currentBoard = boards[currentBoardIndex] || [];
      const targetFlower = currentBoard.find(f => f.id === imgId) || currentBoard.find(f => f.id === nameId);

      // Flash mismatch state
      setMismatchPair({ imageId: imgId, nameId });

      // Record answer in Leitner engine with confusion pair
      const { updatedUserStats } = evaluateAnswer(imgId, false, progress, nameId);
      setProgress(updatedUserStats);
      saveGameProgress(updatedUserStats);

      // Record in session history
      if (targetFlower) {
        setSessionHistory(prev => [...prev, { flower: targetFlower, isCorrect: false, newlyMastered: false }]);
      }

      setTimeout(() => {
        setMismatchPair(null);
        setSelectedImageId(null);
        setSelectedNameId(null);
      }, 650);
    }
  }, [boards, currentBoardIndex, matchedIds, progress, sessionHistory, activeLevelId, database, setupBoard, boardMistakes, score]);

  // 6. Handle Image Tap
  const handleTapImage = (flower) => {
    if (mismatchPair || matchedIds.has(flower.id)) return;

    if (selectedImageId === flower.id) {
      // Deselect
      setSelectedImageId(null);
      return;
    }

    setSelectedImageId(flower.id);

    if (selectedNameId) {
      checkMatch(flower.id, selectedNameId);
    }
  };

  // 7. Handle Name Tap
  const handleTapName = (flower) => {
    if (mismatchPair || matchedIds.has(flower.id)) return;

    if (selectedNameId === flower.id) {
      // Deselect
      setSelectedNameId(null);
      return;
    }

    setSelectedNameId(flower.id);

    if (selectedImageId) {
      checkMatch(selectedImageId, flower.id);
    }
  };

  // Loading state
  if (!isProgressLoaded || boards.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F5E8C7" />
        <Text style={styles.loadingText}>Arranging the Garden Matrix...</Text>
      </View>
    );
  }

  // 8. View Flower Details in app modal
  const handleViewDetails = (flowerObj) => {
    if (!flowerObj || !onPushScreen) return;
    onPushScreen('FLOWER', { flower: flowerObj.raw || flowerObj, database });
  };

  const handleOpenProgressModal = async () => {
    setIsProgressModalVisible(true);
    if (sessionHistory.length > 0) {
      try {
        const updated = await recordSessionResult(progress, {
          gameMode: 'GAME_3',
          gameName: 'Game 3',
          score,
          total: BOARDS_PER_SESSION,
          levelId: activeLevelId,
        });
        if (updated) {
          setProgress(updated);
          if (onProgressChange) onProgressChange();
        }
      } catch (err) {
        console.warn('Error recording session on modal open:', err);
      }
    }
  };

  const handleCloseProgressModal = () => {
    setIsProgressModalVisible(false);
    loadGameProgress().then(loaded => {
      const active = loaded || progress;
      if (loaded) {
        setProgress(loaded);
        setActiveLevelId(loaded.currentLevel || 1);
      }
      startNewGame(active.currentLevel || 1);
    });
  };

  // 9. Active Board View
  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
      {/* 1. Level Selector Tabs */}
      <GameLevelSelector
        activeLevelId={activeLevelId}
        progress={progress}
        onSelectLevel={handleSelectLevel}
      />

      {/* 2. 2x2 Images Grid (4 Blossoms) */}
      <View style={styles.matrixImageGrid}>
        {boardImages.map((flower, idx) => {
          const isMatched = matchedIds.has(flower.id);
          const isSelected = selectedImageId === flower.id;
          const isMismatch = mismatchPair && mismatchPair.imageId === flower.id;

          let cardStyle = [styles.matrixImageCard];
          if (isSelected) cardStyle.push(styles.matrixImageCardSelected);
          if (isMatched) cardStyle.push(styles.matrixImageCardMatched);
          if (isMismatch) cardStyle.push(styles.matrixImageCardMismatch);

          return (
            <TouchableOpacity
              key={`mat-img-${flower.id}-${idx}`}
              style={cardStyle}
              onPress={() => handleTapImage(flower)}
              disabled={isMatched}
              activeOpacity={0.8}
            >
              <FlowerImage
                flower={flower}
                style={styles.matrixFlowerImage}
                contentFit="cover"
                transition={200}
                priority="high"
              />

              {isSelected && !isMatched && (
                <View style={styles.matrixBadgeSelected}>
                  <Text style={styles.matrixBadgeSelectedText}>✦</Text>
                </View>
              )}

              {isMatched && (
                <View style={styles.matrixBadgeMatched}>
                  <Text style={styles.matrixBadgeMatchedText}>✓</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 3. 4 Spiritual Names Cards */}
      <View style={styles.matrixNamesContainer}>
        {boardNames.map((flower, idx) => {
          const isMatched = matchedIds.has(flower.id);
          const isSelected = selectedNameId === flower.id;
          const isMismatch = mismatchPair && mismatchPair.nameId === flower.id;

          let cardStyle = [styles.matrixNameCard];
          if (isSelected) cardStyle.push(styles.matrixNameCardSelected);
          if (isMatched) cardStyle.push(styles.matrixNameCardMatched);
          if (isMismatch) cardStyle.push(styles.matrixNameCardMismatch);

          return (
            <TouchableOpacity
              key={`mat-name-${flower.id}-${idx}`}
              style={cardStyle}
              onPress={() => handleTapName(flower)}
              disabled={isMatched}
              activeOpacity={0.8}
            >
              <View style={[
                styles.matrixStatusPill,
                isMatched && styles.matrixStatusPillMatched,
                isSelected && { backgroundColor: '#D4AF37' }
              ]}>
                <Text style={styles.matrixStatusPillText}>
                  {isMatched ? '✓' : isSelected ? '✦' : (idx + 1)}
                </Text>
              </View>

              <Text 
                style={[
                  styles.matrixNameText,
                  isSelected && styles.matrixNameTextSelected,
                  isMatched && styles.matrixNameTextMatched,
                ]}
                numberOfLines={2}
              >
                {flower.mothers_name}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* 4. Controls Row: Session score & My Progress in one line */}
      <View style={styles.controlsRow}>
        <View style={[styles.equalBox, styles.scoreBox]}>
          <Text style={styles.scoreBoxText} numberOfLines={1}>Round {currentBoardIndex + 1}/{BOARDS_PER_SESSION} • Score {score}/{BOARDS_PER_SESSION}</Text>
        </View>

        <TouchableOpacity 
          onPress={handleOpenProgressModal}
          style={[styles.equalBox, styles.progressBtn]}
          activeOpacity={0.7}
        >
          <Text style={styles.progressBtnText} numberOfLines={1}>My Progress</Text>
        </TouchableOpacity>
      </View>

      {/* 5. Reset icon button centered below */}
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

    {/* 6. My Progress Modal (Outside ScrollView) */}
    <MyProgressModal
      visible={isProgressModalVisible}
      onClose={handleCloseProgressModal}
      progress={progress}
      activeLevelId={activeLevelId}
      database={database}
      currentSession={{
        score,
        total: BOARDS_PER_SESSION,
        gameName: 'Game 3',
        gameMode: 'GAME_3',
      }}
      onSelectGame={(gameMode) => {
        setIsProgressModalVisible(false);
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
            setAttempts(0);
            setSessionHistory([]);
          }
        }
        if (onProgressChange) onProgressChange(loaded);
      }}
    />
  </View>
  );
}
