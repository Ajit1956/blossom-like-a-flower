import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { LEVEL_CONFIGS } from '../gameHelpers.js';
import { gameStyles as styles } from '../gameStyles.js';

export default function GameLevelSelector({
  activeLevelId,
  progress,
  onSelectLevel,
}) {
  return (
    <View style={styles.levelSelectorWrapper}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        contentContainerStyle={styles.levelSelectorScroll}
      >
        {LEVEL_CONFIGS.map(level => {
          const isUnlocked = progress?.isFreeProgression || level.id <= (progress?.unlockedLevel || 1);
          const isActive = level.id === activeLevelId;

          return (
            <TouchableOpacity
              key={`lvl-${level.id}`}
              style={[
                styles.levelPill,
                isActive && styles.levelPillActive,
                !isUnlocked && styles.levelPillLocked,
              ]}
              onPress={() => onSelectLevel(level.id)}
              disabled={!isUnlocked}
              activeOpacity={0.75}
            >
              <Text style={styles.levelPillBadge} maxFontSizeMultiplier={1.15}>{level.badge}</Text>
              <Text style={[styles.levelPillText, isActive && styles.levelPillTextActive]} maxFontSizeMultiplier={1.15}>
                Level {level.id}
              </Text>
              {!isUnlocked && (
                <Text style={styles.levelPillLockIcon}>🔒</Text>
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
