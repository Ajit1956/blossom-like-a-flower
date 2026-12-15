import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Platform, Keyboard } from 'react-native';
import { matchSpokenToVocabulary } from './speechMatchingHelper';
import { onResetSearchMode, onFlowerCardClosed } from '../../../logic/searchModeResetService.js';

/**
 * Normalizes spoken speech input for Flower IDs (converts spoken numbers like "fifty four" to "054").
 */
function parseSpokenNumber(rawText) {
  if (!rawText) return '';
  const clean = rawText.toLowerCase().replace(/[.,!?;:]/g, '').trim();

  // If already numeric (e.g. "54" or "054")
  const numericMatch = clean.match(/\b\d+\b/);
  if (numericMatch) {
    return numericMatch[0].padStart(3, '0');
  }

  // Word-to-number dictionary
  const smallNumbers = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
    ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19
  };
  const tens = {
    twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90
  };

  const tokens = clean.split(/[\s-]+/).filter(t => t && t !== 'and');
  
  // Check if spoken as single digits: e.g. "zero one four" or "five seven four"
  const allSingleDigits = tokens.every(t => smallNumbers[t] !== undefined && smallNumbers[t] < 10);
  if (allSingleDigits && tokens.length > 0) {
    return tokens.map(t => smallNumbers[t]).join('').padStart(3, '0');
  }

  // Otherwise calculate composite number (e.g. "two hundred fifty four" or "fifty four")
  let total = 0;
  let current = 0;
  let recognizedAny = false;

  for (const token of tokens) {
    if (smallNumbers[token] !== undefined) {
      current += smallNumbers[token];
      recognizedAny = true;
    } else if (tens[token] !== undefined) {
      current += tens[token];
      recognizedAny = true;
    } else if (token === 'hundred') {
      current = (current === 0 ? 1 : current) * 100;
      recognizedAny = true;
    } else {
      total += current;
      current = 0;
    }
  }
  total += current;

  if (recognizedAny && total > 0 && total <= 999) {
    return String(total).padStart(3, '0');
  }

  return clean;
}

export default function VoiceSearchInput({
  value = '',
  onChangeText,
  onSubmitEditing,
  placeholder = 'Search...',
  keyboardType = 'default',
  isNumberSearch = false,
  vocabulary = null,
  searchType = 'auto',
  containerStyle,
  autoFocus = false
}) {
  const [isSearchActive, setIsSearchActive] = useState(false);
  const isSearchActiveRef = useRef(false);
  const isKeyboardVisibleRef = useRef(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState(null);
  const inputRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    isSearchActiveRef.current = isSearchActive;
  }, [isSearchActive]);

  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, () => {
      isKeyboardVisibleRef.current = true;
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      isKeyboardVisibleRef.current = false;
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const getEffectiveSearchType = () => {
    if (searchType && searchType !== 'auto') return searchType;
    const p = (placeholder || '').toLowerCase();
    if (p.includes('genus')) return 'genus';
    if (p.includes('mother')) return 'mothers';
    if (p.includes('common')) return 'common';
    return 'auto';
  };

  useEffect(() => {
    // When a flower detail card closes: keep button active & re-open keypad so user can search another flower!
    const unsubCard = onFlowerCardClosed(() => {
      if (isSearchActiveRef.current) {
        setTimeout(() => {
          inputRef.current?.focus();
        }, 150);
      }
    });

    // When full screen reset happens (e.g. 🏠 Home): shut down search and blur
    const unsubReset = onResetSearchMode(() => {
      setIsSearchActive(false);
      isSearchActiveRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (_) {}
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
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (_) {}
      }
    };
  }, []);

  const handleToggleVoice = () => {
    if (isListening) {
      try { recognitionRef.current?.stop(); } catch (_) {}
      setIsListening(false);
      setVoiceNotice(null);
      return;
    }

    const hasWebSpeech = typeof window !== 'undefined' && 
      ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);

    if (hasWebSpeech) {
      try {
        const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRec();
        const browserLocale = (typeof navigator !== 'undefined' && (navigator.language || navigator.languages?.[0])) || 'en-IN';
        const isIndianLocale = !browserLocale || browserLocale.toLowerCase().includes('in') || browserLocale.toLowerCase().includes('en');
        recognition.lang = isIndianLocale ? 'en-IN' : browserLocale;
        recognition.maxAlternatives = 10;
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
          setIsListening(true);
          setVoiceNotice('Listening... Speak now 🎙️');
        };

        recognition.onresult = (event) => {
          let bestAlternative = '';
          let bestMatched = null;
          let bestScore = -1;

          const candidateStrings = [];
          if (event.results && event.results.length > 0) {
            for (let i = 0; i < event.results.length; i++) {
              const res = event.results[i];
              for (let j = 0; j < res.length; j++) {
                const alt = (res[j]?.transcript || '').trim().replace(/[.,!?;:]+$/, '');
                if (alt && !candidateStrings.includes(alt)) {
                  candidateStrings.push(alt);
                }
              }
            }
          }

          const effectiveType = getEffectiveSearchType();

          for (const cand of candidateStrings) {
            let evalResult;
            if (isNumberSearch) {
              const num = parseSpokenNumber(cand);
              evalResult = { match: num, score: num ? 1.0 : 0.1, corrected: false };
            } else {
              evalResult = matchSpokenToVocabulary(cand, vocabulary, effectiveType);
            }

            const score = evalResult ? evalResult.score : 0;
            if (score > bestScore) {
              bestScore = score;
              bestAlternative = cand;
              bestMatched = evalResult;
            }
          }

          if (bestMatched && bestMatched.match) {
            const processed = bestMatched.match;
            if (bestMatched.corrected && bestMatched.match.toLowerCase() !== bestAlternative.toLowerCase()) {
              setVoiceNotice(`Heard "${bestAlternative}" ➔ Matched "${bestMatched.match}" ✨`);
            } else {
              setVoiceNotice(`Heard: "${processed}"`);
            }
            onChangeText && onChangeText(processed);
            if (onSubmitEditing) {
              setTimeout(() => onSubmitEditing(), 300);
            }
          }
          setIsListening(false);
        };

        recognition.onerror = (e) => {
          setIsListening(false);
          setVoiceNotice(e.error === 'no-speech' ? 'No speech detected. Tap Speak to try again.' : 'Microphone unavailable. Please type or try again.');
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognitionRef.current = recognition;
        recognition.start();
      } catch (err) {
        setIsListening(false);
        setVoiceNotice('Microphone unavailable. Please type or try again.');
      }
    } else {
      // Native mobile environment fallback
      setIsListening(true);
      setVoiceNotice('🎙️ Tap microphone on your keyboard to speak');
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      setTimeout(() => {
        setIsListening(false);
      }, 5000);
    }
  };

  const handleToggleSearchActive = () => {
    const isInputFocused = Boolean(inputRef.current?.isFocused?.());
    const isKeypadOpen = isKeyboardVisibleRef.current || isInputFocused;

    if (isSearchActive && isKeypadOpen) {
      // Keypad is currently UP and user tapped button: turn off search and dismiss keypad!
      setIsSearchActive(false);
      isSearchActiveRef.current = false;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (_) {}
      }
      setIsListening(false);
      setVoiceNotice(null);
      if (inputRef.current?.isFocused?.()) {
        inputRef.current.blur();
      }
      Keyboard.dismiss();
    } else {
      // Keypad was dismissed by scrolling OR button was inactive:
      // Single tap on the button immediately highlights it and brings back the keypad!
      setIsSearchActive(true);
      isSearchActiveRef.current = true;
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  };

  const handleClear = () => {
    onChangeText && onChangeText('');
    setVoiceNotice(null);
    if (isSearchActive) {
      inputRef.current?.focus();
    }
  };

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {/* 1. Main Search Input Box */}
      <View style={styles.inputBox}>
        <TextInput
          ref={inputRef}
          key={`search_input_${keyboardType}`}
          style={styles.textInput}
          placeholder={placeholder}
          placeholderTextColor="rgba(255, 255, 255, 0.45)"
          value={value}
          onFocus={() => {
            setIsSearchActive(true);
            isSearchActiveRef.current = true;
          }}
          onChangeText={(txt) => {
            let processed = txt;
            if (txt && txt.trim()) {
              if (isNumberSearch) {
                const parsed = parseSpokenNumber(txt);
                if (parsed) {
                  processed = parsed;
                }
              } else {
                // Only run speech matching if input contains spaces (e.g. dictation phrase or spelled letters "h i b i s c u s")
                // Never hijack normal continuous typing (e.g. "hi", "hib", "hibiscus")!
                const trimmed = txt.trim();
                const hasMultipleTokens = /\s+/.test(trimmed);
                if (hasMultipleTokens) {
                  const matched = matchSpokenToVocabulary(trimmed, vocabulary, getEffectiveSearchType());
                  if (matched && matched.corrected && matched.match.toLowerCase() !== trimmed.toLowerCase()) {
                    setVoiceNotice(`Heard "${trimmed}" ➔ Matched "${matched.match}" ✨`);
                    processed = matched.match;
                  }
                }
              }
            }
            onChangeText && onChangeText(processed);
            if (!processed) setVoiceNotice(null);
          }}
          keyboardType={keyboardType}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
          onSubmitEditing={() => {
            if (value && value.trim()) {
              const matched = matchSpokenToVocabulary(value.trim(), vocabulary, getEffectiveSearchType());
              if (matched && matched.corrected && matched.match.toLowerCase() !== value.trim().toLowerCase()) {
                setVoiceNotice(`Matched "${matched.match}" ✨`);
                onChangeText && onChangeText(matched.match);
              }
            }
            Keyboard.dismiss();
            onSubmitEditing && onSubmitEditing();
          }}
          autoFocus={autoFocus}
        />

        <View style={styles.actionButtonsRow}>
          {Boolean(value) && (
            <TouchableOpacity 
              style={styles.clearBtn} 
              onPress={handleClear}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              activeOpacity={0.7}
            >
              <Text style={styles.clearBtnText}>✕</Text>
            </TouchableOpacity>
          )}

          <TouchableOpacity 
            style={styles.searchSubmitBtn}
            onPress={() => {
              if (value && value.trim()) {
                const matched = matchSpokenToVocabulary(value.trim(), vocabulary, getEffectiveSearchType());
                if (matched && matched.corrected && matched.match.toLowerCase() !== value.trim().toLowerCase()) {
                  setVoiceNotice(`Matched "${matched.match}" ✨`);
                  onChangeText && onChangeText(matched.match);
                }
              }
              Keyboard.dismiss();
              onSubmitEditing && onSubmitEditing();
            }}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            activeOpacity={0.7}
          >
            <Text style={styles.searchSubmitText}>🔍</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* 2. Unified Search Action Button (Type, Spell or Speak name 🎙️) */}
      <View style={styles.utteranceModeRow}>
        <TouchableOpacity
          style={[
            styles.utteranceModeBtn,
            isSearchActive && styles.utteranceModeBtnActive,
          ]}
          onPress={handleToggleSearchActive}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.utteranceModeText,
              isSearchActive && styles.utteranceModeTextActive,
            ]}
          >
            Type, Spell or Speak name 🎙️
          </Text>
        </TouchableOpacity>
      </View>

      {/* 3. Feedback / Voice Notice (Matched to Game 4 recallVoiceHint) */}
      {voiceNotice ? (
        <Text style={styles.recallVoiceHint}>{voiceNotice}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    marginBottom: 10,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.35)',
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  textInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 16 : 15,
    fontWeight: '600',
    paddingVertical: 10,
    paddingRight: 8,
  },
  actionButtonsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  clearBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearBtnText: {
    color: '#cbd5e0',
    fontSize: 13,
    fontWeight: '700',
  },
  searchSubmitBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(212, 175, 55, 0.25)',
    borderWidth: 1,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchSubmitText: {
    fontSize: 14,
  },

  // Unified Action Button Styles (Yellow / Gold)
  utteranceModeRow: {
    width: '100%',
    marginTop: 8,
    marginBottom: 6,
  },
  utteranceModeBtn: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  utteranceModeBtnActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.22)',
    borderColor: '#D4AF37',
  },
  utteranceModeText: {
    color: '#cbd5e0',
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  utteranceModeTextActive: {
    color: '#FDE047',
    fontWeight: '800',
  },
  recallVoiceHint: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 4,
  },
});

