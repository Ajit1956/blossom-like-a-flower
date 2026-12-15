import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Keyboard,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import FlowerImage from '../FlowerImage.js';
import { gameStyles as styles } from './gameStyles.js';
import MyProgressModal from './MyProgressModal.js';
import SessionCompletionView from './common/SessionCompletionView.js';
import GameLevelSelector from './common/GameLevelSelector.js';
import VoiceInputBar from './utterance/VoiceInputBar.js';
import { onResetSearchMode, onFlowerCardClosed } from '../../../logic/searchModeResetService.js';
import {
  LEVEL_CONFIGS,
  FLOWERS_PER_SESSION,
  buildLevelPool,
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
} from './gameHelpers.js';

// Text normalization & intelligent matching for fuzzy evaluation
const STOP_WORDS = new Set(['the', 'a', 'an', 'of', 'in', 'to', 'for', 'and', 'from', 'on', 'at', 'with', 'by']);

function cleanString(str) {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/^(it's|its|it is|i think|flower is|the flower is)\s+/i, '')
    .replace(/['"’“”.,!?;:()\-–—_/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getCoreWords(cleanStr) {
  return cleanStr.split(' ').filter(w => w && !STOP_WORDS.has(w));
}

function levenshtein(a, b) {
  if (a === b) return 1.0;
  if (!a || !b) return 0.0;
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return (Math.max(m, n) - dp[m][n]) / Math.max(m, n);
}

function isAnswerMatch(userInput, targetName) {
  const cleanInput = cleanString(userInput);
  const cleanTarget = cleanString(targetName);
  if (!cleanInput || !cleanTarget) return false;
  if (cleanInput === cleanTarget) return true;

  const coreInput = getCoreWords(cleanInput);
  const coreTarget = getCoreWords(cleanTarget);
  if (coreInput.join(' ') === coreTarget.join(' ') && coreTarget.length > 0) return true;

  // Check if all core target words appear in input
  if (coreTarget.length > 0 && coreTarget.every(w => coreInput.includes(w))) return true;

  // Check Levenshtein similarity on cleaned strings
  const sim = levenshtein(cleanInput, cleanTarget);
  if (sim >= 0.78) return true;

  // Check Levenshtein similarity on core strings
  if (coreInput.length > 0 && coreTarget.length > 0) {
    const coreSim = levenshtein(coreInput.join(' '), coreTarget.join(' '));
    if (coreSim >= 0.78) return true;
  }

  return false;
}

export default function MastersUtteranceGame({
  database,
  onPushScreen,
  onGoHome,
  onNavigateToGame,
  onProgressChange,
  onShowSignpostAlert,
}) {
  const [activeLevelId, setActiveLevelId] = useState(1);
  const [progress, setProgress] = useState({ unlockedLevel: 1, currentLevel: 1, flowerStats: {} });
  const [isProgressLoaded, setIsProgressLoaded] = useState(false);

  // Round questions (10 questions per session)
  const [roundQuestions, setRoundQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);

  // User input & speech recognition state
  const [inputMode, setInputMode] = useState(null); // null (unselected/unhighlighted) | 'active'
  const inputModeRef = useRef(inputMode);
  const [userInput, setUserInput] = useState('');
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [isInputEditable, setIsInputEditable] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);
  const scrollViewRef = useRef(null);
  const hasEvaluatedCurrentRef = useRef(false);

  useEffect(() => {
    inputModeRef.current = inputMode;
  }, [inputMode]);

  // Answer & feedback state
  const [isAnswered, setIsAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState(null);
  const [attemptsOnCurrent, setAttemptsOnCurrent] = useState(0);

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

  // Load progress on mount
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

  // Cleanup speech recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.abort(); } catch (e) {}
      }
    };
  }, []);

  // Start new game session (Checkpoint or Batch Mastery Test)
  const startNewGame = useCallback(async (levelId = activeLevelId) => {
    if (sessionHistory.length >= 2) {
      const updated = await recordSessionResult(progress, {
        gameMode: 'GAME_4',
        gameName: 'Game 4',
        score,
        total: sessionHistory.length,
        levelId: activeLevelId,
      });
      if (updated) {
        setProgress(updated);
        if (onProgressChange) onProgressChange();
      }
    }

    const lessonPool = getLessonSessionPool(database, progress, levelId, 'GAME_4');
    if (!lessonPool || lessonPool.length === 0) return;

    const questions = selectSessionQuestions(lessonPool, progress.flowerStats, FLOWERS_PER_SESSION);
    setRoundQuestions(questions);
    setCurrentIndex(0);
    setUserInput('');
    setIsAnswered(false);
    setIsCorrect(false);
    setFeedbackMsg(null);
    setAttemptsOnCurrent(0);
    setScore(0);
    setSessionHistory([]);
    setIsGameOver(false);
    setSessionSummary(null);
    setVoiceNotice(null);
    hasEvaluatedCurrentRef.current = false;
  }, [database, activeLevelId, progress, score, sessionHistory.length, onProgressChange]);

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

  const checkAndFinalizeIfLast = (isCorrect, newlyMastered, targetFlower) => {
    const updatedHistory = [
      ...sessionHistory,
      { flower: targetFlower, isCorrect, newlyMastered },
    ];
    setSessionHistory(updatedHistory);

    // Score is strictly the count of correct answers in this session, capped at FLOWERS_PER_SESSION
    const correctCount = updatedHistory.filter(h => h.isCorrect).length;
    const currentScore = Math.min(FLOWERS_PER_SESSION, correctCount);
    setScore(currentScore);

    // Error reinjection 2-3 turns later so student gets to re-speak / re-type
    if (!isCorrect && targetFlower) {
      const reinjected = reinjectMissedFlower(
        roundQuestions,
        currentIndex,
        targetFlower,
        activePool,
        FLOWERS_PER_SESSION,
        3,
        progress?.flowerStats
      );
      setRoundQuestions(reinjected);
    }

    const isLast = (currentIndex + 1 >= FLOWERS_PER_SESSION) || (updatedHistory.length >= FLOWERS_PER_SESSION);
    if (isLast) {
      const finalTotal = FLOWERS_PER_SESSION;
      const finalScore = Math.min(currentScore, finalTotal);
      const accuracy = Math.round((finalScore / finalTotal) * 100);

      recordSessionResult(progress, {
        gameMode: 'GAME_4',
        gameName: 'Game 4',
        score: finalScore,
        total: finalTotal,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          const { updatedProgress, newBatchUnlocked, newLevelUnlocked } = advanceLessonStep(updated, { gameMode: 'GAME_4', accuracy });
          setProgress(updatedProgress);
          saveGameProgress(updatedProgress);
          if (onProgressChange) onProgressChange();

          if (accuracy >= 80 && onShowSignpostAlert) {
            const nextSignpost = getCurrentLessonSignpost(updatedProgress, updatedProgress.currentLevel || activeLevelId);
            if (newLevelUnlocked) {
              onShowSignpostAlert(`🎉 Divine Recall! Level ${updatedProgress.currentLevel} Unlocked!`, 'GAME_1', updatedProgress.currentLevel);
            } else if (newBatchUnlocked) {
              onShowSignpostAlert(`✨ Batch Passed with ${accuracy}%! Next Batch Unlocked!`, 'GAME_1');
            } else if (nextSignpost?.isLevelMastered) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            } else {
              onShowSignpostAlert(nextSignpost.promptText || `✨ Actual Performance Passed (${accuracy}%)! Next Block Unlocked.`, nextSignpost.targetGame || 'GAME_2');
            }
          }
        }
      }).catch(err => console.warn(err));

      if (autoProgressTimerRef.current) clearTimeout(autoProgressTimerRef.current);
      autoProgressTimerRef.current = setTimeout(() => {
        setIsProgressModalVisible(true);
      }, 1000);
    }
  };

  // Trigger correct answer evaluation
  const triggerCorrectAnswer = (targetFlower) => {
    if (hasEvaluatedCurrentRef.current) return;
    hasEvaluatedCurrentRef.current = true;

    Keyboard.dismiss();
    setIsAnswered(true);
    setIsCorrect(true);
    setFeedbackMsg(null);

    const { updatedUserStats, newlyMastered } = evaluateAnswer(targetFlower.id, true, progress);
    setProgress(updatedUserStats);
    saveGameProgress(updatedUserStats);

    checkAndFinalizeIfLast(true, newlyMastered, targetFlower);
  };

  // Handle text change with automatic evaluation
  const handleTextChange = (text) => {
    setUserInput(text);
    if (feedbackMsg) setFeedbackMsg(null);

    const currentQ = roundQuestions[currentIndex];
    if (!currentQ || isAnswered || hasEvaluatedCurrentRef.current) return;

    if (isAnswerMatch(text, currentQ.targetFlower?.mothers_name)) {
      Keyboard.dismiss();
      inputRef.current?.blur();
      triggerCorrectAnswer(currentQ.targetFlower);
    }
  };

  // Handle input submit / Enter key on keyboard
  const handleInputSubmit = () => {
    if (isAnswered || hasEvaluatedCurrentRef.current) return;

    Keyboard.dismiss();
    inputRef.current?.blur();

    const currentQ = roundQuestions[currentIndex];
    if (!currentQ || !userInput.trim()) return;

    if (isAnswerMatch(userInput, currentQ.targetFlower?.mothers_name)) {
      triggerCorrectAnswer(currentQ.targetFlower);
    } else {
      setUserInput('');
      const nextAttemptCount = attemptsOnCurrent + 1;
      setAttemptsOnCurrent(nextAttemptCount);

      if (nextAttemptCount < 2) {
        setFeedbackMsg('Not quite matching. Try again or tap "Reveal".');
      } else {
        handlePassOrReveal(true);
      }
    }
  };

  // Thoroughly clear input text and force OS virtual keypad to dismiss
  const dismissKeypadAndClear = useCallback(() => {
    setUserInput('');
    setFeedbackMsg(null);
    setIsInputFocused(false);

    // Native clear and blur
    if (inputRef.current) {
      try {
        inputRef.current.clear();
        inputRef.current.blur();
      } catch (e) {}
    }

    // Web DOM activeElement blur (essential for mobile browsers where Keyboard.dismiss is no-op)
    if (typeof document !== 'undefined') {
      try {
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        const inputs = document.querySelectorAll('input, textarea');
        inputs.forEach(el => {
          if (typeof el.blur === 'function') el.blur();
        });
      } catch (e) {}
    }

    Keyboard.dismiss();
  }, []);

  // Toggle Speech Recognition (Web Speech API or Mobile Keyboard Dictation)
  const handleToggleVoice = () => {
    if (isAnswered) return;

    if (isListening) {
      try { recognitionRef.current?.stop(); } catch (e) {}
      setIsListening(false);
      setVoiceNotice(null);
      return;
    }

    // Immediately dismiss keypad and clear input
    dismissKeypadAndClear();
    setIsListening(true);

    const hasWebSpeech = typeof window !== 'undefined' && ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);

    if (hasWebSpeech) {
      try {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRec();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';

        recognition.onstart = () => {
          dismissKeypadAndClear();
          setIsListening(true);
          setVoiceNotice('Listening... Speak Mother\'s name 🎙️');
        };

        recognition.onresult = (event) => {
          dismissKeypadAndClear();
          const spoken = event.results?.[0]?.[0]?.transcript || '';
          if (spoken) {
            setVoiceNotice(`Heard: "${spoken}"`);

            const currentQ = roundQuestions[currentIndex];
            if (currentQ && !hasEvaluatedCurrentRef.current && isAnswerMatch(spoken, currentQ.targetFlower?.mothers_name)) {
              setUserInput(spoken);
              triggerCorrectAnswer(currentQ.targetFlower);
            } else if (!hasEvaluatedCurrentRef.current) {
              setUserInput('');
              const nextAttemptCount = attemptsOnCurrent + 1;
              setAttemptsOnCurrent(nextAttemptCount);

              if (nextAttemptCount < 2) {
                setFeedbackMsg('Not quite matching. Try again or tap "Reveal".');
              } else {
                handlePassOrReveal(true);
              }
            }
          }
          setIsListening(false);
        };

        recognition.onerror = () => {
          setIsListening(false);
          setVoiceNotice('Could not catch audio. Please type or try again.');
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        setIsListening(false);
        setVoiceNotice('Microphone unavailable. Please type or try again 🎙️');
      }
    } else {
      // In native environment (Expo Go on mobile): focus input to expose keyboard dictation microphone
      setIsListening(true);
      setVoiceNotice('🎙️ Tap the microphone on your keyboard to speak');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setTimeout(() => {
        setIsListening(false);
      }, 6000);
    }
  };

  // Listen for flower card close or screen reset
  useEffect(() => {
    const unsubCard = onFlowerCardClosed(() => {
      if (inputModeRef.current) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 150);
      }
    });

    const unsubReset = onResetSearchMode(() => {
      setInputMode(null);
      inputModeRef.current = null;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      setIsListening(false);
      setVoiceNotice(null);
      if (inputRef.current?.isFocused?.()) {
        inputRef.current.blur();
      }
      Keyboard.dismiss();
    });

    return () => {
      unsubCard();
      unsubReset();
    };
  }, []);

  // Switch input mode (Type or Speak name 🎙️)
  const handleSelectInputMode = () => {
    const isCurrentlyFocused = isInputFocused || Boolean(inputRef.current?.isFocused?.());

    // Only toggle off if already active AND keypad is currently open/focused
    if (inputMode && isCurrentlyFocused) {
      setInputMode(null);
      inputModeRef.current = null;
      if (isListening) {
        try { recognitionRef.current?.stop(); } catch (e) {}
        setIsListening(false);
        setVoiceNotice(null);
      }
      if (inputRef.current?.isFocused?.()) {
        inputRef.current.blur();
      }
      Keyboard.dismiss();
      setIsInputFocused(false);
      return;
    }

    // Keypad is closed (even if button was previously highlighted/active):
    // Activate mode and immediately focus the input so keypad opens on the first tap!
    setInputMode('active');
    inputModeRef.current = 'active';
    setIsInputFocused(true);
    setTimeout(() => {
      inputRef.current?.focus();
      scrollViewRef.current?.scrollTo({ y: 130, animated: true });
    }, 60);
  };

  // Pass or Reveal flower
  const handlePassOrReveal = (wasMissedAfterRetry = false) => {
    if (isAnswered || hasEvaluatedCurrentRef.current) return;
    hasEvaluatedCurrentRef.current = true;

    if (isListening) {
      try { recognitionRef.current?.stop(); } catch (e) {}
      setIsListening(false);
    }
    dismissKeypadAndClear();
    const currentQ = roundQuestions[currentIndex];
    if (!currentQ) return;

    const targetFlower = currentQ.targetFlower;
    setIsAnswered(true);
    setIsCorrect(false);
    setFeedbackMsg(null);

    // Register incorrect answer in Leitner engine
    const { updatedUserStats } = evaluateAnswer(targetFlower.id, false, progress);
    setProgress(updatedUserStats);
    saveGameProgress(updatedUserStats);

    checkAndFinalizeIfLast(false, false, targetFlower);
  };

  // Proceed to next flower (Fixed 10-flower session)
  const handleNextFlower = () => {
    if (isListening) {
      try { recognitionRef.current?.stop(); } catch (e) {}
      setIsListening(false);
    }
    // If completed 10 flowers in this session: finalize and auto-open progress modal
    if (currentIndex + 1 >= FLOWERS_PER_SESSION || sessionHistory.length >= FLOWERS_PER_SESSION) {
      const finalScore = Math.min(FLOWERS_PER_SESSION, sessionHistory.filter(h => h.isCorrect).length);
      const finalTotal = FLOWERS_PER_SESSION;
      const accuracy = Math.round((finalScore / finalTotal) * 100);
      recordSessionResult(progress, {
        gameMode: 'GAME_4',
        gameName: 'Game 4',
        score: finalScore,
        total: finalTotal,
        levelId: activeLevelId,
      }).then(updated => {
        if (updated) {
          const { updatedProgress, newBatchUnlocked, newLevelUnlocked } = advanceLessonStep(updated, { gameMode: 'GAME_4', accuracy });
          setProgress(updatedProgress);
          saveGameProgress(updatedProgress);
          if (onProgressChange) onProgressChange();

          if (accuracy >= 80 && onShowSignpostAlert) {
            const nextSignpost = getCurrentLessonSignpost(updatedProgress, updatedProgress.currentLevel || activeLevelId);
            if (newLevelUnlocked) {
              onShowSignpostAlert(`🎉 Divine Recall! Level ${updatedProgress.currentLevel} Unlocked!`, 'GAME_1', updatedProgress.currentLevel);
            } else if (newBatchUnlocked) {
              onShowSignpostAlert(`✨ Batch Passed with ${accuracy}%! Next Batch Unlocked!`, 'GAME_1');
            } else if (nextSignpost?.isLevelMastered) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            } else {
              onShowSignpostAlert(nextSignpost.promptText || `✨ Actual Performance Passed (${accuracy}%)! Next Block Unlocked.`, nextSignpost.targetGame || 'GAME_2');
            }
          }
        }
      });

      // Auto-open My Progress modal with feedback and recommendation
      setIsProgressModalVisible(true);
      return;
    }

    hasEvaluatedCurrentRef.current = false;
    setCurrentIndex(prev => prev + 1);
    setUserInput('');
    setIsAnswered(false);
    setIsCorrect(false);
    setFeedbackMsg(null);
    setAttemptsOnCurrent(0);
    setVoiceNotice(null);
    setIsInputFocused(false);
    if (inputMode) {
      setInputMode('active');
      inputModeRef.current = 'active';
    }
  };

  // Open My Progress and snapshot current session immediately
  const handleOpenProgressModal = async () => {
    setIsProgressModalVisible(true);
    if (sessionHistory.length > 0) {
      try {
        const currentScore = Math.min(sessionHistory.length, sessionHistory.filter(h => h.isCorrect).length);
        const currentTotal = sessionHistory.length >= FLOWERS_PER_SESSION ? FLOWERS_PER_SESSION : sessionHistory.length;
        const accuracy = Math.round((currentScore / Math.max(1, currentTotal)) * 100);
        const updated = await recordSessionResult(progress, {
          gameMode: 'GAME_4',
          gameName: 'Game 4',
          score: currentScore,
          total: currentTotal,
          levelId: activeLevelId,
        });
        if (updated) {
          const { updatedProgress, newBatchUnlocked, newLevelUnlocked } = advanceLessonStep(updated, { gameMode: 'GAME_4', accuracy });
          setProgress(updatedProgress);
          saveGameProgress(updatedProgress);
          if (onProgressChange) onProgressChange();

          if (accuracy >= 80 && onShowSignpostAlert) {
            const nextSignpost = getCurrentLessonSignpost(updatedProgress, updatedProgress.currentLevel || activeLevelId);
            if (newLevelUnlocked) {
              onShowSignpostAlert(`🎉 Divine Recall! Level ${updatedProgress.currentLevel} Unlocked!`, 'GAME_1', updatedProgress.currentLevel);
            } else if (newBatchUnlocked) {
              onShowSignpostAlert(`✨ Batch Passed with ${accuracy}%! Next Batch Unlocked!`, 'GAME_1');
            } else if (nextSignpost?.isLevelMastered) {
              onShowSignpostAlert(nextSignpost.promptText, nextSignpost.targetGame, nextSignpost.targetLevel);
            } else {
              onShowSignpostAlert(nextSignpost.promptText || `✨ Actual Performance Passed (${accuracy}%)! Next Block Unlocked.`, nextSignpost.targetGame || 'GAME_2');
            }
          }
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
    setUserInput('');
    setIsAnswered(false);
    setIsCorrect(false);
    setFeedbackMsg(null);
    setAttemptsOnCurrent(0);
    setVoiceNotice(null);
    hasEvaluatedCurrentRef.current = false;
    loadGameProgress().then(loaded => {
      const active = loaded || progress;
      if (loaded) {
        setProgress(loaded);
        setActiveLevelId(loaded.currentLevel || 1);
      }
      const lessonPool = getLessonSessionPool(database, active, active.currentLevel || 1, 'GAME_4');
      if (lessonPool && lessonPool.length > 0) {
        setRoundQuestions(selectSessionQuestions(lessonPool, active?.flowerStats, FLOWERS_PER_SESSION));
      }
    });
  };

  // View full flower details modal (opens flower card)
  const handleViewDetails = (flowerObj) => {
    const flower = flowerObj || roundQuestions[currentIndex]?.targetFlower?.raw || roundQuestions[currentIndex]?.targetFlower;
    if (!flower || !onPushScreen) return;
    onPushScreen('FLOWER', { flower: flower.raw || flower, database });
  };

  // Loading state
  if (!isProgressLoaded || roundQuestions.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#F5E8C7" />
        <Text style={styles.loadingText}>Preparing Master's Utterance...</Text>
      </View>
    );
  }

  // Game Over / Session Summary Screen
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

  // Active round state
  const currentQ = roundQuestions[currentIndex];
  if (!currentQ) return null;

  const targetFlower = currentQ.targetFlower;
  const isLastFlower = currentIndex + 1 >= FLOWERS_PER_SESSION || sessionHistory.length >= FLOWERS_PER_SESSION;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 80 : 0}
    >
      <View style={styles.container}>
        <ScrollView 
          ref={scrollViewRef}
          style={styles.container} 
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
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

      {/* 3. Input & Voice Section */}
      {!isAnswered ? (
        <VoiceInputBar
          inputMode={inputMode}
          onSelectMode={handleSelectInputMode}
          inputRef={inputRef}
          userInput={userInput}
          isListening={isListening}
          isInputFocused={isInputFocused}
          voiceNotice={voiceNotice}
          feedbackMsg={feedbackMsg}
          onTextChange={handleTextChange}
          onFocus={() => {
            setIsInputFocused(true);
            setInputMode('type');
            setTimeout(() => {
              scrollViewRef.current?.scrollTo({ y: 130, animated: true });
            }, 150);
          }}
          onBlur={() => setIsInputFocused(false)}
          onSubmitEditing={handleInputSubmit}
          onToggleVoice={handleToggleVoice}
        />
      ) : (
        /* 4. Revealed Mother's Name Card */
        <View style={styles.innerEchoPromptCard}>
          <Text style={styles.mothersNameTitle}>
            {isCorrect ? <Text style={{ color: '#10B981', fontWeight: '800' }}>✓ </Text> : null}
            {targetFlower.mothers_name}
          </Text>
        </View>
      )}

      {/* 5. Post-Answer Controls: Learn more & Next Flower (hidden on 10th flower because My Progress auto-opens) */}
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

      {/* 6. Controls Row 1: Session score & My Progress in one line */}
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

      {/* 7. Controls Row 2: Reveal & Reset buttons below Session score & My Progress */}
      <View style={styles.controlsRow}>
        <TouchableOpacity
          style={[
            styles.equalBox,
            styles.recallPassBtn,
            isAnswered && styles.disabledPassBtn,
          ]}
          onPress={() => handlePassOrReveal(false)}
          disabled={isAnswered}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.recallPassBtnText,
              isAnswered && styles.disabledPassBtnText,
            ]}
          >
            Reveal
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          onPress={() => startNewGame(activeLevelId)}
          style={[styles.equalBox, styles.resetBtn]}
          activeOpacity={0.7}
        >
          <Text style={styles.resetBtnText}>Reset</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>

    {/* 8. My Progress Modal (Outside ScrollView) */}
    <MyProgressModal
      visible={isProgressModalVisible}
      onClose={handleCloseProgressModal}
      progress={progress}
      activeLevelId={activeLevelId}
      database={database}
      currentSession={{
        score: Math.min(score, sessionHistory.length),
        total: sessionHistory.length,
        gameName: 'Game 4',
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
            setSessionHistory([]);
            setCurrentIndex(0);
            setUserInput('');
            setIsAnswered(false);
            setIsCorrect(false);
            setFeedbackMsg(null);
            hasEvaluatedCurrentRef.current = false;
          }
        }
        if (onProgressChange) onProgressChange(loaded);
      }}
    />
  </View>
  </KeyboardAvoidingView>
  );
}
