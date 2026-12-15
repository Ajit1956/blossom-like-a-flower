import React from 'react';
import { View, Text } from 'react-native';
import { modalStyles } from './myProgressModalStyles.js';

export default function LiveRoundCard({ currentSession, formatGameTitle }) {
  if (!currentSession || !currentSession.total) return null;

  return (
    <View style={modalStyles.liveRoundCard}>
      <View style={modalStyles.liveRoundHeader}>
        <Text style={modalStyles.liveRoundTitle}>
          {formatGameTitle(currentSession.gameName, currentSession.gameMode)} — Session Score
        </Text>
      </View>
      <View style={modalStyles.liveRoundStatsRow}>
        <Text style={modalStyles.liveRoundScore}>
          Session score {currentSession.score} / {currentSession.total}
        </Text>
        <Text style={modalStyles.liveRoundAccuracy}>
          {Math.round((currentSession.score / currentSession.total) * 100)}% Accuracy
        </Text>
      </View>
    </View>
  );
}
