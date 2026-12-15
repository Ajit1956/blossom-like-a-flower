import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { modalStyles } from './myProgressModalStyles.js';

export default function SessionManagementSection({
  activeProfileName,
  feedbackMessage,
  effectiveProgress,
  handleClearHistory,
  handleToggleProgressionMode,
  handleFullReset,
}) {
  return (
    <View style={modalStyles.managementCard}>
      <View style={modalStyles.managementHeader}>
        <Text style={modalStyles.managementTitle}>⚙️ Session & Progression Management</Text>
        <Text style={modalStyles.managementProfileTag}>👤 {activeProfileName}</Text>
      </View>

      {/* Automatic Storage Health Shield */}
      <View style={modalStyles.storageHealthBadge}>
        <Text style={modalStyles.storageHealthText}>
          🛡️ Automatic Storage Protection: Active (Self-Optimizing)
        </Text>
      </View>

      {feedbackMessage ? (
        <View style={modalStyles.feedbackBanner}>
          <Text style={modalStyles.feedbackText}>{feedbackMessage}</Text>
        </View>
      ) : null}

      {/* Action 1: Clear Session History */}
      <View style={modalStyles.actionBlock}>
        <View style={modalStyles.actionTextCol}>
          <Text style={modalStyles.actionLabel}>Clear History & Restart Lessons</Text>
          <Text style={modalStyles.actionDesc}>
            Wipes past round logs and restarts lessons from Step 1, while keeping all mastered flowers and unlocked levels safe.
          </Text>
        </View>
        <TouchableOpacity
          style={modalStyles.btnAction}
          onPress={handleClearHistory}
          activeOpacity={0.8}
        >
          <Text style={modalStyles.btnActionText}>🧹 Clear History</Text>
        </TouchableOpacity>
      </View>

      {/* Action 2: Progression Mode Option (Guided Level-Wise vs Free Journey) */}
      <View style={modalStyles.actionBlock}>
        <View style={modalStyles.actionTextCol}>
          <Text style={modalStyles.actionLabel}>
            {effectiveProgress?.isFreeProgression ? '🔓 Free Journey Mode Active' : '🔒 Progressive Level Mode Active'}
          </Text>
          <Text style={modalStyles.actionDesc}>
            {effectiveProgress?.isFreeProgression
              ? 'All levels (1 to 5) are freely selectable. You can start your journey at any level.'
              : 'Levels unlock step-by-step as you achieve 80% mastery in each level.'}
          </Text>
        </View>
        <TouchableOpacity
          style={effectiveProgress?.isFreeProgression ? modalStyles.btnActionActive : modalStyles.btnActionGold}
          onPress={handleToggleProgressionMode}
          activeOpacity={0.8}
        >
          <Text style={effectiveProgress?.isFreeProgression ? modalStyles.btnActionActiveText : modalStyles.btnActionGoldText}>
            {effectiveProgress?.isFreeProgression ? 'Switch to Progressive Mode 🔒' : 'Unlock All Levels (Free Mode) 🔓'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Action 3: Complete Reset */}
      <View style={modalStyles.actionBlockDanger}>
        <View style={modalStyles.actionTextCol}>
          <Text style={modalStyles.actionDangerLabel}>Full Profile Reset (Day 1)</Text>
          <Text style={modalStyles.actionDangerDesc}>
            Completely wipes all stats and levels for "{activeProfileName}" back to Day 1.
          </Text>
        </View>
        <TouchableOpacity
          style={modalStyles.btnActionDanger}
          onPress={handleFullReset}
          activeOpacity={0.8}
        >
          <Text style={modalStyles.btnActionDangerText}>⚠️ Reset Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
