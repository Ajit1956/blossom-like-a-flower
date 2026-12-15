import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Platform, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { COMMON_NAME_LANGUAGES } from './libraryConstants';
import VoiceSearchInput from './VoiceSearchInput';

export default function CommonNamesExplorerView({
  selectedQuality,
  flowerScope = 'all',
  onSelectLanguage,
  displayedCommonNames,
  commonNameFilter,
  onChangeFilter,
  onSelectCommonName
}) {
  const activeQuality = selectedQuality || (flowerScope === 'all' ? 'English' : null);

  if (!activeQuality && flowerScope === 'common') {
    return (
      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={[styles.container, { flexGrow: 1, paddingTop: 2 }]} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        <Text style={[styles.sectionHeader, { paddingHorizontal: 0, marginTop: 10 }]}>SELECT A LANGUAGE</Text>
        <View style={[styles.twoColumnGrid, { marginTop: 6.5 }]}>
          {COMMON_NAME_LANGUAGES.map((lang, index) => {
            const isLastOdd = index === COMMON_NAME_LANGUAGES.length - 1 && COMMON_NAME_LANGUAGES.length % 2 !== 0;
            return (
              <TouchableOpacity 
                key={lang} 
                style={[
                  styles.twoColumnBtn,
                  isLastOdd && styles.fullWidthBtn
                ]}
                onPress={() => onSelectLanguage(lang)}
                activeOpacity={0.7}
              >
                <Text style={styles.twoColumnBtnText}>{lang}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  const displayLang = activeQuality || 'English';

  return (
    <View style={{ flex: 1 }}>
      <View>
        <VoiceSearchInput
          value={commonNameFilter}
          onChangeText={onChangeFilter}
          placeholder={`Search ${displayLang} common names...`}
          containerStyle={{ paddingHorizontal: 16, paddingTop: 8, paddingBottom: 4 }}
          vocabulary={displayedCommonNames}
          searchType="common"
        />
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <Text style={styles.sectionHeader}>
            {displayLang.toUpperCase()} COMMON NAMES ({displayedCommonNames.length})
          </Text>
        </TouchableWithoutFeedback>
      </View>
      <ScrollView 
        style={styles.scroll} 
        contentContainerStyle={[styles.container, { flexGrow: 1 }]} 
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
      >
        {displayedCommonNames.length === 0 ? (
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View style={[styles.emptyCommonContainer, { flex: 1 }]}>
              <Text style={styles.emptyCommonText}>No common names matching "{commonNameFilter}"</Text>
            </View>
          </TouchableWithoutFeedback>
        ) : (
          displayedCommonNames.map((item, idx) => (
            <TouchableOpacity
              key={`${item.key || item.name}_${idx}`}
              style={styles.commonNameCard}
              onPress={() => {
                Keyboard.dismiss();
                onSelectCommonName(item.name || item.key);
              }}
              activeOpacity={0.7}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.commonNameCardTitle}>{item.name}</Text>
                {item.transliteration ? (
                  <Text style={styles.commonNameCardTranslit}>{item.transliteration}</Text>
                ) : null}
              </View>
              <View style={styles.commonNameBadge}>
                <Text style={styles.commonNameBadgeText}>
                  {item.count} {item.count === 1 ? 'flower' : 'flowers'}
                </Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    padding: 16,
    paddingBottom: 40,
  },
  sectionHeader: {
    color: '#FFD700',
    fontSize: Platform.OS === 'android' ? 15.5 : 13,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 12,
    marginTop: 12,
    paddingHorizontal: 16,
  },
  twoColumnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  twoColumnBtn: {
    width: '48%',
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#FFD700',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidthBtn: {
    width: '100%',
  },
  twoColumnBtnText: {
    color: '#48BB78',
    fontSize: Platform.OS === 'android' ? 16.5 : 14,
    fontWeight: '700',
  },
  commonSearchInputWrapper: {
    paddingHorizontal: 16,
    paddingTop: 8,
    position: 'relative',
    justifyContent: 'center',
  },
  commonSearchInput: {
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    paddingLeft: 16,
    paddingRight: 80,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 16 : 14,
  },
  rightActionContainer: {
    position: 'absolute',
    right: 22,
    top: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionBtn: {
    width: 28,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearBtnText: {
    color: '#9ca3af',
    fontSize: Platform.OS === 'android' ? 18 : 16,
    fontWeight: '700',
  },
  searchBtnRound: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FFD700',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 4,
  },
  searchBtnText: {
    fontSize: Platform.OS === 'android' ? 14.5 : 13,
    color: '#1a202c',
  },
  commonNameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#374151',
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
  },
  commonNameCardTitle: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 17.5 : 15,
    fontWeight: '700',
  },
  commonNameCardTranslit: {
    color: '#38BDF8',
    fontSize: Platform.OS === 'android' ? 15 : 13,
    fontStyle: 'italic',
    marginTop: 2,
  },
  commonNameBadge: {
    backgroundColor: '#1f2937',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#48BB78',
  },
  commonNameBadgeText: {
    color: '#48BB78',
    fontSize: Platform.OS === 'android' ? 13.5 : 12,
    fontWeight: '700',
  },
  emptyCommonContainer: {
    padding: 24,
    alignItems: 'center',
  },
  emptyCommonText: {
    color: '#9ca3af',
    fontSize: Platform.OS === 'android' ? 15.5 : 14,
    fontStyle: 'italic',
  },
});
