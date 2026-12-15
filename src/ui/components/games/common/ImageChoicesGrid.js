import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import FlowerImage from '../../FlowerImage.js';
import { gameStyles as styles } from '../gameStyles.js';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'];

export default function ImageChoicesGrid({
  targetFlowerId,
  options,
  selectedOptionIndex,
  isAnswered,
  onSelectOption,
}) {
  return (
    <View style={styles.imageGridContainer}>
      {options.map((opt, index) => {
        const isChosen = selectedOptionIndex === index;
        const showAsCorrect = isAnswered && opt.isCorrect;
        const showAsIncorrect = isAnswered && isChosen && !opt.isCorrect;
        const showAsUnchosenCorrect = isAnswered && !isChosen && opt.isCorrect;

        let cardStyle = [styles.imageGridCard];
        if (showAsCorrect || showAsUnchosenCorrect) {
          cardStyle.push(styles.imageGridCardCorrect);
        } else if (showAsIncorrect) {
          cardStyle.push(styles.imageGridCardIncorrect);
        } else if (isAnswered) {
          cardStyle.push({ opacity: 0.55 });
        }

        return (
          <TouchableOpacity
            key={`${targetFlowerId}-img-opt-${index}-${opt.id}`}
            style={cardStyle}
            onPress={() => onSelectOption(opt, index)}
            disabled={isAnswered}
            activeOpacity={0.8}
          >
            {/* Square Flower Image */}
            <FlowerImage
              flower={opt}
              style={styles.imageOptionPhotoSquare}
              contentFit="cover"
              transition={200}
              priority="high"
            />

            {/* Letter Circle Badge (A, B, C, D) */}
            <View style={styles.imageOptionLetterBadgeSmall}>
              <Text style={styles.imageOptionLetterTextSmall}>
                {OPTION_LETTERS[index] || ''}
              </Text>
            </View>

            {/* Status Badge (Top-Right) */}
            {isAnswered && (showAsCorrect || showAsIncorrect || showAsUnchosenCorrect) && (
              <View
                style={[
                  styles.imageOptionStatusBadgeSmall,
                  (showAsCorrect || showAsUnchosenCorrect)
                    ? { backgroundColor: '#10B981' }
                    : { backgroundColor: '#EF4444' },
                ]}
              >
                <Text style={styles.imageOptionStatusTextSmall}>
                  {(showAsCorrect || showAsUnchosenCorrect) ? '✓' : '✕'}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
