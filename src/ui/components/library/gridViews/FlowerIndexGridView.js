import React, { useState, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import DashboardBtn from '../DashboardBtn';
import VoiceSearchInput from '../VoiceSearchInput';
import { phoneticKey } from '../speechMatchingHelper';
import { styles } from './categoryGridStyles';
import GenusWebPickerModal from '../../GenusWebPickerModal';

const ID_RANGES = [
  { label: '001 to 100', id: 'ID_RANGE_001_100', color: '#F687B3' },
  { label: '101 to 200', id: 'ID_RANGE_101_200', color: '#4FD1C5' },
  { label: '201 to 300', id: 'ID_RANGE_201_300', color: '#FAF089' },
  { label: '301 to 400', id: 'ID_RANGE_301_400', color: '#9F7AEA' },
  { label: '401 to 500', id: 'ID_RANGE_401_500', color: '#ED8936' },
  { label: '501 to 600', id: 'ID_RANGE_501_600', color: '#48BB78' },
  { label: '601 to 700', id: 'ID_RANGE_601_700', color: '#63B3ED' },
  { label: '701 to 800', id: 'ID_RANGE_701_800', color: '#F6AD55' },
  { label: '801 to 907', id: 'ID_RANGE_801_907', color: '#FC8181' }
];

const ROW_BORDER_COLORS = [
  '#4ADE80', // Row 1: Green (Human Being)
  '#38BDF8', // Row 2: Sky Blue
  '#FB923C', // Row 3: Warm Orange
  '#C084FC', // Row 4: Mauve / Purple
  '#F6E05E', // Row 5: Golden Yellow
];

const GENUS_PALETTE = [
  { text: '#4ADE80', border: '#4ADE80', bg: 'rgba(74, 222, 128, 0.08)' }, // 1. Green (Human Being)
  { text: '#38BDF8', border: '#38BDF8', bg: 'rgba(56, 189, 248, 0.08)' }, // 2. Sky Blue
  { text: '#FB923C', border: '#FB923C', bg: 'rgba(251, 146, 60, 0.08)' }, // 3. Warm Orange
  { text: '#C084FC', border: '#C084FC', bg: 'rgba(192, 132, 252, 0.08)' }  // 4. Mauve / Purple
];

const LETTER_COLORS = [
  '#FFD700', // Gold
  '#F687B3', // Pink
  '#38BDF8', // Sky Blue
  '#4ADE80', // Mint
  '#9F7AEA', // Lavender
  '#FB923C', // Amber / Orange
  '#4FD1C5', // Teal
  '#FC8181', // Coral / Red
];

export default function FlowerIndexGridView({
  exploreView,
  selectedQuality,
  selectedGenusCategory,
  onSelectQuality,
  allFlowerLetters = [],
  sortedGenusGroups = [],
  flowerScope = 'all',
  commonIndianFlowers = [],
  isGenusInternetMode = false,
  onToggleGenusInternetMode = null
}) {
  const [genusSearch, setGenusSearch] = useState('');
  const [selectedGenusForWeb, setSelectedGenusForWeb] = useState(null);

  const filteredGenusGroups = useMemo(() => {
    if (!genusSearch || !genusSearch.trim()) return sortedGenusGroups;
    let q = genusSearch.trim().toLowerCase();

    // 1. Collapse space-separated or punctuation-separated single letters (e.g. "c l a r" -> "clar", "c. l. a. r." -> "clar")
    const cleanedTokens = q.replace(/[.,\-_/]/g, ' ').split(/\s+/).filter(Boolean);
    if (cleanedTokens.length > 1 && cleanedTokens.every(t => t.length === 1 && t >= 'a' && t <= 'z')) {
      q = cleanedTokens.join('');
    }

    // 2. If single character (e.g. "c"), filter strictly to genera starting with that letter
    if (q.length === 1) {
      return sortedGenusGroups.filter(g => {
        const name = (g.genus || g.name || '').trim().toLowerCase();
        return name.startsWith(q);
      });
    }

    // 3. Multi-character queries:
    // Matches exact prefix, phonetic prefix (e.g. "clar" matches both Clarkia and Clerodendrum!),
    // and phonetic full match (e.g. "clarodendrum" matches Clerodendrum)
    const pQ = phoneticKey(q);
    const exactStarts = [];
    const phoneticStarts = [];
    const containsList = [];
    const seen = new Set();

    for (const g of sortedGenusGroups) {
      const name = (g.genus || g.name || '').trim().toLowerCase();
      const pName = phoneticKey(name);
      const key = g.genus || g.name;

      if (name.startsWith(q)) {
        exactStarts.push(g);
        seen.add(key);
      } else if (pQ.length >= 2 && pName.startsWith(pQ)) {
        phoneticStarts.push(g);
        seen.add(key);
      } else if (q.length > 1 && name.includes(q)) {
        if (!seen.has(key)) {
          containsList.push(g);
          seen.add(key);
        }
      }
    }

    return [...exactStarts, ...phoneticStarts, ...containsList];
  }, [sortedGenusGroups, genusSearch]);

  if (exploreView === 'view_flowers') {
    if (!selectedQuality) {
      return (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionHeader}>VIEW FLOWERS</Text>
          <TouchableOpacity 
            style={[styles.dashBtn, { borderColor: '#F687B3', backgroundColor: '#2D3748', borderWidth: 1.5, alignItems: 'center', marginBottom: 12 }]} 
            onPress={() => onSelectQuality('ALL_FLOWERS')} 
            activeOpacity={0.7}
          >
            <Text style={[styles.dashBtnText, { color: '#F687B3', fontWeight: '700' }]}>
              View Flowers A to Z - (898)
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.dashBtn, { borderColor: '#9F7AEA', backgroundColor: '#2D3748', borderWidth: 1.5, alignItems: 'center' }]} 
            onPress={() => onSelectQuality('ID_RANGES')} 
            activeOpacity={0.7}
          >
            <Text style={[styles.dashBtnText, { color: '#9F7AEA', fontWeight: '700' }]}>
              View Flowers 001 to 898
            </Text>
          </TouchableOpacity>
        </ScrollView>
      );
    }

    if (selectedQuality === 'ID_RANGES') {
      return (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionHeader}>SELECT FLOWER ID RANGE</Text>
          <View style={styles.twoColGrid}>
            {ID_RANGES.map(range => (
              <TouchableOpacity 
                key={range.id} 
                style={[styles.twoColBtn, { borderColor: range.color, backgroundColor: '#2D3748', borderWidth: 1.5 }]} 
                onPress={() => onSelectQuality(range.id)} 
                activeOpacity={0.7}
              >
                <Text style={[styles.twoColBtnText, { color: range.color, fontWeight: '700' }]}>{range.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      );
    }

    if (selectedQuality === 'ALL_FLOWERS') {
      return (
        <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <Text style={styles.sectionHeader}>ALL FLOWERS BY ALPHABET</Text>
          <View style={styles.alphabetGrid}>
            {allFlowerLetters.map((letter, index) => {
              const rowIndex = Math.floor(index / 6);
              const borderColor = ROW_BORDER_COLORS[rowIndex % ROW_BORDER_COLORS.length];
              const letterColor = LETTER_COLORS[index % LETTER_COLORS.length];

              return (
                <TouchableOpacity 
                  key={letter} 
                  style={[styles.alphabetBox, { borderColor, backgroundColor: '#131C2A', borderWidth: 1.8 }]} 
                  onPress={() => onSelectQuality(`LETTER_${letter}`)} 
                  activeOpacity={0.7}
                >
                  <View style={styles.alphabetBoxInner}>
                    <Text style={[styles.alphabetBoxText, { color: letterColor }]}>{letter}</Text>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      );
    }

    if (selectedQuality === 'COMMON_FLOWERS') return null;
  }

  if (exploreView === 'all') {
    return (
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionHeader}>ALL FLOWERS BY ALPHABET</Text>
        <View style={styles.alphabetGrid}>
          {allFlowerLetters.map((letter, index) => {
            const rowIndex = Math.floor(index / 6);
            const borderColor = ROW_BORDER_COLORS[rowIndex % ROW_BORDER_COLORS.length];
            const letterColor = LETTER_COLORS[index % LETTER_COLORS.length];

            return (
              <TouchableOpacity 
                key={letter} 
                style={[styles.alphabetBox, { borderColor, backgroundColor: '#131C2A', borderWidth: 1.8 }]} 
                onPress={() => onSelectQuality(`LETTER_${letter}`)} 
                activeOpacity={0.7}
              >
                <View style={styles.alphabetBoxInner}>
                  <Text style={[styles.alphabetBoxText, { color: letterColor }]}>{letter}</Text>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    );
  }

  if (exploreView === 'genus') {
    const commonCount = commonIndianFlowers ? commonIndianFlowers.length : 200;
    const activeGenusCat = selectedGenusCategory || (flowerScope === 'common' ? 'common' : 'all');

    return (
      <View style={{ flex: 1 }}>
        <View style={{ marginBottom: 8 }}>
          <VoiceSearchInput
            value={genusSearch}
            onChangeText={setGenusSearch}
            placeholder="Search genus (e.g. C, Hibiscus, Rosa)..."
            containerStyle={{ marginHorizontal: 0, marginBottom: 0 }}
            vocabulary={sortedGenusGroups}
            searchType="genus"
          />
        </View>

        {isGenusInternetMode && (
          <View style={{
            backgroundColor: 'rgba(52, 211, 153, 0.12)',
            borderWidth: 1,
            borderColor: 'rgba(52, 211, 153, 0.4)',
            borderRadius: 10,
            paddingVertical: 8,
            paddingHorizontal: 12,
            marginBottom: 10,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between'
          }}>
            <Text style={{ color: '#34D399', fontSize: 13, fontWeight: '700', flex: 1, marginRight: 8 }}>
              🌐 Web Mode Active: Tap any genus to explore on Flowers of India, eFlora & Wikipedia ↗
            </Text>
            {onToggleGenusInternetMode && (
              <TouchableOpacity 
                onPress={onToggleGenusInternetMode}
                style={{
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  backgroundColor: 'rgba(255, 255, 255, 0.15)',
                  borderRadius: 6
                }}
              >
                <Text style={{ color: '#ffffff', fontSize: 11, fontWeight: '700' }}>App Mode</Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        <ScrollView 
          style={styles.scroll} 
          contentContainerStyle={[styles.container, { flexGrow: 1, paddingTop: 4 }]} 
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
        >
          {filteredGenusGroups.length === 0 ? (
            <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
              <View style={{ flex: 1, paddingVertical: 24, alignItems: 'center' }}>
                <Text style={{ color: '#9CA3AF', fontSize: 14 }}>
                  No genus found matching "{genusSearch}"
                </Text>
              </View>
            </TouchableWithoutFeedback>
          ) : (
            <View style={styles.grid}>
              {filteredGenusGroups.map((genus, index) => {
                const genusName = genus.genus || genus.name;
                const palette = GENUS_PALETTE[Math.floor(index / 5) % GENUS_PALETTE.length];
                const btnTitle = isGenusInternetMode
                  ? `${genusName} (${genus.count}) ↗`
                  : `${genusName} (${genus.count})`;

                return (
                  <DashboardBtn 
                    key={genusName} 
                    title={btnTitle} 
                    onPress={() => {
                      Keyboard.dismiss();
                      if (isGenusInternetMode) {
                        setSelectedGenusForWeb(genusName);
                      } else {
                        onSelectQuality(`GENUS_${genusName}`);
                      }
                    }} 
                    color={isGenusInternetMode ? '#34D399' : palette.text}
                    borderColor={isGenusInternetMode ? '#34D399' : palette.border}
                    textColor={isGenusInternetMode ? '#34D399' : palette.text}
                    bgColor={isGenusInternetMode ? 'rgba(52, 211, 153, 0.10)' : palette.bg}
                    borderWidth={1.5}
                  />
                );
              })}
            </View>
          )}
        </ScrollView>

        <GenusWebPickerModal
          visible={!!selectedGenusForWeb}
          genus={selectedGenusForWeb}
          onClose={() => setSelectedGenusForWeb(null)}
        />
      </View>
    );
  }

  return null;
}
