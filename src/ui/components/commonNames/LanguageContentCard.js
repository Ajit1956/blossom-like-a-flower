import React from 'react';
import { View, Text } from 'react-native';
import { styles } from './commonNamesModalStyles';

const toText = (val) => {
  if (val === null || val === undefined) return '';
  if (typeof val === 'string') return val;
  if (Array.isArray(val)) return val.filter(Boolean).map(v => typeof v === 'object' ? (v.name || v.title || JSON.stringify(v)) : String(v)).join(', ');
  if (typeof val === 'object') return val.name || val.title || '';
  return String(val);
};

export default function LanguageContentCard({
  selectedLanguage,
  englishNamesList,
  targetFlower,
  flower,
  regionalRecord,
  isEnglishOnly
}) {
  if (!selectedLanguage) {
    return (
      <View style={styles.promptBox}>
        <Text style={styles.promptIcon}>💡</Text>
        <Text style={styles.promptText}>Tap any language button above to view common names</Text>
      </View>
    );
  }

  if (selectedLanguage === 'English') {
    const validEnglish = (englishNamesList || []).map(toText).filter(Boolean);
    return (
      <View style={styles.contentBox}>
        <Text style={styles.langTitle}>English common names</Text>
        {validEnglish.length > 0 ? (
          validEnglish.map((name, idx) => (
            <View key={idx} style={styles.nameCard}>
              <Text style={styles.primaryText}>{name}</Text>
            </View>
          ))
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.noDataText}>No English common name recorded for this flower.</Text>
          </View>
        )}

        {isEnglishOnly && (
          <View style={styles.regionalNotIdentifiedBox}>
            <Text style={styles.regionalNotIdentifiedText}>
              Names in regional languages not identified
            </Text>
          </View>
        )}
      </View>
    );
  }

  if (selectedLanguage === 'French') {
    const rawFrench = targetFlower?.french_common_name || targetFlower?.french_name || flower?.french_common_name || flower?.french_name || regionalRecord?.french_common_name || null;
    const frenchName = toText(rawFrench).trim();
    return (
      <View style={styles.contentBox}>
        <Text style={styles.langTitle}>French common name</Text>
        {frenchName ? (
          <View style={styles.nameCard}>
            <Text style={styles.primaryText}>{frenchName}</Text>
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Text style={styles.noDataText}>No French common name recorded for this flower.</Text>
          </View>
        )}
      </View>
    );
  }

  // Regional languages
  const langKey = selectedLanguage ? selectedLanguage.toLowerCase() : '';
  const langData = regionalRecord?.regional_names?.[langKey] || regionalRecord?.[langKey] || null;

  let primaryName = toText(langData?.primary || langData?.primary_name || langData?.primaryName || langData?.name || '').trim();
  let primaryTransliteration = toText(langData?.transliteration || langData?.primary_transliteration || langData?.primaryTransliteration || '').trim();
  
  let alt1Name = toText(langData?.alt1 || langData?.alt_name_1 || langData?.altName1 || langData?.alternate1 || langData?.alternate_1 || '').trim();
  let alt1Transliteration = toText(langData?.alt1_transliteration || langData?.alt_name_1_transliteration || langData?.alt1Transliteration || langData?.alternate1Transliteration || langData?.alternate_1_transliteration || '').trim();
  
  let alt2Name = toText(langData?.alt2 || langData?.alt_name_2 || langData?.altName2 || langData?.alternate2 || langData?.alternate_2 || '').trim();
  let alt2Transliteration = toText(langData?.alt2_transliteration || langData?.alt_name_2_transliteration || langData?.alt2Transliteration || langData?.alternate2Transliteration || langData?.alternate_2_transliteration || '').trim();

  if (!primaryName && !primaryTransliteration && regionalRecord) {
    primaryName = toText(regionalRecord[`${selectedLanguage} Primary Name`] || '').trim();
    primaryTransliteration = toText(regionalRecord[`${selectedLanguage} Primary Transliteration`] || '').trim();
    alt1Name = toText(regionalRecord[`${selectedLanguage} Alternate Name 1`] || '').trim();
    alt1Transliteration = toText(regionalRecord[`${selectedLanguage} Alternate Name 1 Transliteration`] || '').trim();
    alt2Name = toText(regionalRecord[`${selectedLanguage} Alternate Name 2`] || '').trim();
    alt2Transliteration = toText(regionalRecord[`${selectedLanguage} Alternate Name 2 Transliteration`] || '').trim();
  }

  const hasPrimary = !!(primaryName || primaryTransliteration);
  const hasAlt1 = !!(alt1Name || alt1Transliteration);
  const hasAlt2 = !!(alt2Name || alt2Transliteration);

  if (!hasPrimary && !hasAlt1 && !hasAlt2) {
    return (
      <View style={styles.contentBox}>
        <Text style={styles.langTitle}>{selectedLanguage} common names</Text>
        <View style={styles.emptyCard}>
          <Text style={styles.noDataText}>No {selectedLanguage} translation recorded.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.contentBox}>
      <Text style={styles.langTitle}>{selectedLanguage} common names</Text>
      {hasPrimary && (
        <View style={styles.nameCard}>
          <Text style={styles.scriptLabel}>PRIMARY NAME</Text>
          {!!primaryName && <Text style={styles.nativeScript}>{primaryName}</Text>}
          {!!primaryTransliteration && <Text style={styles.transliteration}>{primaryTransliteration}</Text>}
        </View>
      )}
      {hasAlt1 && (
        <View style={styles.nameCard}>
          <Text style={styles.scriptLabel}>ALTERNATE NAME 1</Text>
          {!!alt1Name && <Text style={styles.nativeScript}>{alt1Name}</Text>}
          {!!alt1Transliteration && <Text style={styles.transliteration}>{alt1Transliteration}</Text>}
        </View>
      )}
      {hasAlt2 && (
        <View style={styles.nameCard}>
          <Text style={styles.scriptLabel}>ALTERNATE NAME 2</Text>
          {!!alt2Name && <Text style={styles.nativeScript}>{alt2Name}</Text>}
          {!!alt2Transliteration && <Text style={styles.transliteration}>{alt2Transliteration}</Text>}
        </View>
      )}
    </View>
  );
}
