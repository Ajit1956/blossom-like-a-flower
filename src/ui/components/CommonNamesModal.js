import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import localFlowerData from '../../../assets/data/flower_data.json';
import englishIndexAll from '../../../assets/data/english_common_names_index.json';
import indianCommonNames225 from '../../../assets/data/indian_common_names_225.json';
import { styles } from './commonNames/commonNamesModalStyles';
import { LANGUAGES, extractEnglishCommonNames, getRegionalRecord, hasValidRegionalNames } from './commonNames/commonNamesExtractor';
import LanguageContentCard from './commonNames/LanguageContentCard';
import { balanceText } from './textUtils';

export default function CommonNamesModal({ onClose, onGoHome, flower, isCommonFlower, hasRegionalNames: hasRegionalProp, localMatch }) {
  if (!flower) return null;

  const cleanFid = String(flower.id || '').replace(/^0+/, '');
  const targetFlower = (cleanFid && (localMatch || (localFlowerData || []).find(lm => String(lm.id || '').replace(/^0+/, '') === cleanFid))) || flower;
  
  const hasRegional = typeof hasRegionalProp === 'boolean'
    ? hasRegionalProp
    : hasValidRegionalNames(targetFlower, cleanFid, indianCommonNames225);

  const [selectedLanguage, setSelectedLanguage] = useState(hasRegional ? null : 'English');

  const englishNamesList = extractEnglishCommonNames(flower, targetFlower, localMatch, englishIndexAll, cleanFid);
  const regionalRecord = getRegionalRecord(targetFlower, cleanFid, indianCommonNames225);
  const availableLanguages = hasRegional ? LANGUAGES : LANGUAGES.filter(l => l.key === 'English');

  return (
    <View style={styles.overlay}>
      <View style={styles.modalContainer}>
        {/* Title Box with Close Button in Top Right Corner */}
        <View style={styles.titleBox}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.headerTitle} numberOfLines={2}>
              {balanceText(targetFlower.mothers_name || flower.mothers_name || flower.mothersName || 'Flower Details')}
            </Text>
            <Text style={styles.flowerSub}>Common names</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.btnClosePill} activeOpacity={0.7}>
            <Text style={styles.btnClosePillText}>✕ Close</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Language Selection Section (Only displayed for multi-language regional flowers) */}
          {hasRegional && (
            <>
              <Text style={styles.sectionHeader}>SELECT A LANGUAGE:</Text>
              <View style={styles.gridContainer}>
                {availableLanguages.map(item => {
                  const isSelected = selectedLanguage === item.key;
                  return (
                    <TouchableOpacity
                      key={item.key}
                      style={[styles.langBtn, isSelected && styles.langBtnSelected]}
                      onPress={() => setSelectedLanguage(item.key)}
                      activeOpacity={0.7}
                    >
                      <Text style={styles.langIcon}>{item.icon}</Text>
                      <Text style={[styles.langBtnText, isSelected && styles.langBtnTextSelected]}>{item.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          {/* Selected Language Content Section */}
          <LanguageContentCard
            selectedLanguage={selectedLanguage}
            englishNamesList={englishNamesList}
            targetFlower={targetFlower}
            flower={flower}
            regionalRecord={regionalRecord}
            isEnglishOnly={!hasRegional}
          />
        </ScrollView>
      </View>
    </View>
  );
}
