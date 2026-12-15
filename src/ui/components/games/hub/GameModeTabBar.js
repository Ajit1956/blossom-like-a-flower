import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { gameStyles } from '../gameStyles.js';

const MODES = [
  { id: 'GAME_1', label: 'Game 1' },
  { id: 'GAME_2', label: 'Game 2' },
  { id: 'GAME_3', label: 'Game 3' },
  { id: 'GAME_4', label: 'Game 4' },
  { id: 'GAME_5', label: 'Game 5' },
];

export default function GameModeTabBar({ activeMode, onSelectMode, targetGame }) {
  return (
    <View style={gameStyles.modeSwitcherContainer}>
      {MODES.map((mode) => {
        const isActive = activeMode === mode.id;
        const isRecommended = targetGame === mode.id;

        return (
          <TouchableOpacity
            key={mode.id}
            style={[
              gameStyles.modeTabBtn,
              isActive && gameStyles.modeTabBtnActive,
            ]}
            onPress={() => onSelectMode(mode.id)}
            activeOpacity={0.8}
          >
            <Text
              style={[
                gameStyles.modeTabBtnText,
                isActive && gameStyles.modeTabBtnTextActive,
              ]}
              maxFontSizeMultiplier={1.15}
              numberOfLines={1}
            >
              {mode.label}
            </Text>
            {isRecommended && <View style={gameStyles.modeTabRecommendedDot} />}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
