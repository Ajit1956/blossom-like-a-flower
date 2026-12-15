import React from 'react';
import { View, Text } from 'react-native';
import { modalStyles } from './myProgressModalStyles.js';

export default function RecentSessionsSection({
  last5Sessions,
  isPlantTypeMode,
  activeLevelId,
  formatGameTitle,
}) {
  return (
    <View style={modalStyles.sectionCard}>
      <View style={modalStyles.sectionHeader}>
        <Text style={modalStyles.sectionTitle}>
          {isPlantTypeMode ? 'Game 5 Recent Sessions' : 'Recent Sessions'}
        </Text>
        <Text style={modalStyles.sectionSubNote}>
          {isPlantTypeMode ? 'Plant Type History' : 'Last 5 Rounds'}
        </Text>
      </View>

      {last5Sessions.length === 0 ? (
        <Text style={modalStyles.emptyText}>
          Play a session to see recent scores here!
        </Text>
      ) : (
        last5Sessions.map((sess, idx) => {
          const dateStr = sess.date ? new Date(sess.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';
          const isHighAcc = sess.accuracy >= 80;

          return (
            <View key={sess.id || idx} style={modalStyles.sessionRow}>
              <View style={modalStyles.sessionInfoCol}>
                <Text style={modalStyles.sessionGameTitle}>
                  {formatGameTitle(sess.gameName, sess.gameMode)}
                </Text>
                <Text style={modalStyles.sessionDate}>
                  Level {sess.levelId || activeLevelId} • {dateStr}
                </Text>
              </View>
              <View style={modalStyles.sessionScoreCol}>
                <View style={[modalStyles.accBadge, isHighAcc ? modalStyles.accBadgeHigh : modalStyles.accBadgeLow]}>
                  <Text style={[modalStyles.accBadgeText, isHighAcc ? modalStyles.accBadgeTextHigh : modalStyles.accBadgeTextLow]}>
                    {sess.accuracy}%
                  </Text>
                </View>
                <Text style={modalStyles.sessionScoreCount}>
                  {sess.score}/{sess.total}
                </Text>
              </View>
            </View>
          );
        })
      )}
    </View>
  );
}
