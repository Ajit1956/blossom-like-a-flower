import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { gameStyles as styles } from '../gameStyles.js';

const OPTION_LETTERS = ['A', 'B', 'C'];

export default function ChoiceOptionsGroup({
  targetFlowerId,
  options,
  selectedOptionIndex,
  isAnswered,
  onSelectOption,
}) {
  return (
    <View style={styles.optionsContainer}>
      {options.map((opt, index) => {
        const isChosen = selectedOptionIndex === index;
        const showAsCorrect = isAnswered && opt.isCorrect;
        const showAsIncorrect = isAnswered && isChosen && !opt.isCorrect;

        let optionStyle = [styles.optionButton];
        if (showAsCorrect) {
          optionStyle.push(styles.optionCorrect);
        } else if (showAsIncorrect) {
          optionStyle.push(styles.optionIncorrect);
        } else if (isAnswered) {
          optionStyle.push({ opacity: 0.6 });
        }

        return (
          <TouchableOpacity
            key={`${targetFlowerId}-opt-${index}-${opt.id}`}
            style={optionStyle}
            onPress={() => onSelectOption(opt, index)}
            disabled={isAnswered}
            activeOpacity={0.8}
          >
            <View
              style={[
                styles.optionLetterCircle,
                showAsCorrect && { backgroundColor: '#10B981' },
                showAsIncorrect && { backgroundColor: '#EF4444' },
              ]}
            >
              <Text style={styles.optionLetterText} maxFontSizeMultiplier={1.15}>
                {showAsCorrect ? '✓' : showAsIncorrect ? '✕' : OPTION_LETTERS[index]}
              </Text>
            </View>

            <Text style={styles.optionNameText} maxFontSizeMultiplier={1.25}>{opt.name}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}
