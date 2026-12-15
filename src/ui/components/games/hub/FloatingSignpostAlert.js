import React from 'react';
import { Animated, TouchableOpacity, Text } from 'react-native';
import { styles } from './gamesScreenStyles.js';

export default function FloatingSignpostAlert({
  popupAlert,
  fadeAnim,
  translateYAnim,
  onPressAlert,
}) {
  if (!popupAlert) return null;

  return (
    <Animated.View
      style={[
        styles.popupToastContainer,
        {
          opacity: fadeAnim,
          transform: [{ translateY: translateYAnim }],
        },
      ]}
    >
      <TouchableOpacity
        style={styles.popupToastContent}
        onPress={onPressAlert}
        activeOpacity={0.85}
      >
        <Text style={styles.popupToastIcon}>🌿</Text>
        <Text style={styles.popupToastText}>{popupAlert.promptText}</Text>
        <Text style={styles.popupToastArrow}>→</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}
