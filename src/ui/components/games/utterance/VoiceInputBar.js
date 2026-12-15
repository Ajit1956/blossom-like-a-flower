import React from 'react';
import { View, Text, TouchableOpacity, TextInput } from 'react-native';
import { gameStyles as styles } from '../gameStyles.js';

export default function VoiceInputBar({
  inputMode = null,
  onSelectMode,
  inputRef,
  userInput,
  isListening,
  isInputFocused,
  voiceNotice,
  feedbackMsg,
  onTextChange,
  onFocus,
  onBlur,
  onSubmitEditing,
  onToggleVoice,
}) {
  return (
    <View style={{ marginBottom: 4 }}>
      {/* 1. Box where text is entered / displayed (At the top) */}
      {inputMode === 'type' ? (
        <View
          style={[
            styles.recallInputContainer,
            isInputFocused && styles.recallInputContainerFocused,
          ]}
        >
          <TextInput
            ref={inputRef}
            style={styles.recallTextInput}
            placeholder="Type Mother's name..."
            placeholderTextColor="rgba(255, 255, 255, 0.45)"
            value={userInput}
            onChangeText={onTextChange}
            onFocus={onFocus}
            onBlur={onBlur}
            onSubmitEditing={onSubmitEditing}
            returnKeyType="done"
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="off"
          />

          {userInput.trim().length > 0 ? (
            <TouchableOpacity
              style={styles.recallSubmitArrowBtn}
              onPress={onSubmitEditing}
              activeOpacity={0.7}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            >
              <Text style={styles.recallSubmitArrowText}>➔</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : (
        <View
          style={[
            styles.recallInputContainer,
            styles.recallInputContainerFocused,
            isListening && styles.recallVoiceBarListening,
          ]}
        >
          <TextInput
            ref={inputRef}
            style={styles.recallTextInput}
            placeholder={
              isListening
                ? "Listening... Speak Mother's name 🎙️"
                : "Speak Mother's name or tap 🎙️..."
            }
            placeholderTextColor={
              isListening ? "#FCA5A5" : "rgba(255, 255, 255, 0.45)"
            }
            value={userInput}
            onChangeText={onTextChange}
            onFocus={onFocus}
            onBlur={onBlur}
            onSubmitEditing={onSubmitEditing}
            returnKeyType="done"
            autoCapitalize="words"
            autoCorrect={false}
            autoComplete="off"
          />

          <TouchableOpacity
            style={[
              styles.recallMicButton,
              styles.recallMicButtonActive,
              isListening && styles.recallMicButtonListening,
            ]}
            onPress={onToggleVoice}
            activeOpacity={0.7}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={styles.recallMicIcon}>🎙️</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* 2. Unified Action Button (Type or Speak name 🎙️) */}
      <View style={styles.utteranceModeRow}>
        <TouchableOpacity
          style={[
            styles.utteranceModeBtn,
            Boolean(inputMode) && styles.utteranceModeBtnActive,
          ]}
          onPress={() => onSelectMode?.()}
          activeOpacity={0.7}
        >
          <Text
            style={[
              styles.utteranceModeText,
              Boolean(inputMode) && styles.utteranceModeTextActive,
            ]}
          >
            Type or Speak name 🎙️
          </Text>
        </TouchableOpacity>
      </View>

      {/* 3. Feedback / Voice Notice */}
      {voiceNotice ? (
        <Text style={styles.recallVoiceHint}>{voiceNotice}</Text>
      ) : null}

      {feedbackMsg ? (
        <Text
          style={[
            styles.recallVoiceHint,
            { color: '#F87171', fontWeight: '700' },
          ]}
        >
          {feedbackMsg}
        </Text>
      ) : null}
    </View>
  );
}
