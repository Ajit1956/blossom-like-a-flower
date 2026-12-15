import React, { useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import localFlowerData from '../../../assets/data/flower_data.json';
import { styles } from './viewDetails/viewDetailsModalStyles';
import { parseBotanicalDetails, findFlowerVarieties } from './viewDetails/botanicalDetailsHelper';
import BotanicalInfoCard from './viewDetails/BotanicalInfoCard';
import { balanceText } from './textUtils';

import englishIndexAll from '../../../assets/data/english_common_names_index.json';
import indianCommonNames225 from '../../../assets/data/indian_common_names_225.json';
import { getCommonNamesStatus } from './commonNames/commonNamesExtractor';

export default function ViewDetailsModal({ flower, database, onPushScreen, onPopScreen, isFromVariety }) {
  if (!flower) return null;

  const cleanFid = useMemo(() => String(flower?.id || '').replace(/^0+/, ''), [flower]);

  const localMatch = useMemo(() => {
    if (!cleanFid) return null;
    const fid3 = cleanFid.padStart(3, '0');
    return (localFlowerData || []).find(lm => {
      const lmClean = String(lm.id || '').replace(/^0+/, '');
      const lm3 = lmClean.padStart(3, '0');
      return lmClean === cleanFid || lm3 === fid3;
    });
  }, [cleanFid]);

  const targetFlower = useMemo(() => {
    if (!cleanFid) return flower;
    return localMatch || (localFlowerData || []).find(lm => String(lm.id || '').replace(/^0+/, '') === cleanFid) || flower;
  }, [cleanFid, flower, localMatch]);

  const commonNamesStatus = useMemo(() => {
    return getCommonNamesStatus(flower, targetFlower, localMatch, englishIndexAll, cleanFid, indianCommonNames225);
  }, [flower, targetFlower, localMatch, cleanFid]);

  const botanicalDetails = useMemo(() => parseBotanicalDetails(flower, localMatch), [flower, localMatch]);
  const varieties = useMemo(() => findFlowerVarieties(flower, localMatch, database), [database, flower, localMatch]);

  const handleSelectVarieties = () => {
    if (onPushScreen) {
      onPushScreen('VARIETIES', { varieties });
    }
  };

  return (
    <View style={styles.overlay}>
      <View style={styles.modalContainer}>
        {/* Title Box with Close Button in Top Right Corner */}
        <View style={styles.titleBox}>
          <View style={{ flex: 1, paddingRight: 10 }}>
            <Text style={styles.flowerId}>Flower ID: {flower.id || 'N/A'}</Text>
            <Text style={styles.flowerTitle} numberOfLines={2}>
              {balanceText(flower.mothers_name || flower.mothersName || 'Flower Details')}
            </Text>
          </View>
          <TouchableOpacity onPress={onPopScreen} style={styles.btnClosePill} activeOpacity={0.7}>
            <Text style={styles.btnClosePillText}>✕ Close</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <BotanicalInfoCard {...botanicalDetails} />

          {/* Standalone Common Names Button / Status */}
          {commonNamesStatus.category === 'NONE' ? (
            <View style={[styles.standaloneCardBtn, styles.disabledCardBtn]}>
              <View style={styles.standaloneBtnRow}>
                <Text style={styles.standaloneBtnTitleDisabled}>Common Names</Text>
                <View style={styles.notIdentifiedPill}>
                  <Text style={styles.notIdentifiedText}>Not identified</Text>
                </View>
              </View>
            </View>
          ) : (
            <TouchableOpacity 
              style={styles.standaloneCardBtn} 
              onPress={() => onPushScreen && onPushScreen('COMMON_NAMES', { 
                flower, 
                isCommonFlower: commonNamesStatus.hasRegional, 
                hasRegionalNames: commonNamesStatus.hasRegional,
                localMatch 
              })}
              activeOpacity={0.8}
            >
              <View style={styles.standaloneBtnContent}>
                <Text style={styles.standaloneBtnTitle}>Common Names ➔</Text>
              </View>
            </TouchableOpacity>
          )}

          {/* Standalone View All Varieties Button */}
          {varieties.length > 0 && !isFromVariety && (
            <TouchableOpacity 
              style={styles.varietiesStandaloneBtn} 
              onPress={handleSelectVarieties}
              activeOpacity={0.8}
            >
              <Text style={styles.varietiesStandaloneText}>
                ❀ View All Varieties ({varieties.length}) ➔
              </Text>
            </TouchableOpacity>
          )}

          {/* Quotes / Source */}
          {(flower.quotes || flower.quote) && (
            <View style={styles.descriptionBox}>
              <Text style={styles.descriptionText}>{flower.quotes || flower.quote}</Text>
              {!!flower.source && (
                <Text style={styles.sourceText}>— {flower.source}</Text>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </View>
  );
}