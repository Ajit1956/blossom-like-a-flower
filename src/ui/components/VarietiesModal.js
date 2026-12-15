import React from 'react';
import { StyleSheet, View, Text, Modal, TouchableOpacity, ScrollView, Platform } from 'react-native';
import FlowerImage from './FlowerImage';

import { balanceText } from './textUtils';

export default function VarietiesModal({ varieties, onPushScreen, onPopScreen, onGoHome }) {
  if (!varieties || varieties.length === 0) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.modalContainer}>
          {/* Title Box with Close Button in Top Right Corner */}
          <View style={styles.titleBox}>
            <Text style={styles.headerTitle} numberOfLines={1}>All Varieties ({varieties.length})</Text>
            <TouchableOpacity onPress={onPopScreen} style={styles.btnClosePill} activeOpacity={0.7}>
              <Text style={styles.btnClosePillText}>✕ Close</Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.scrollArea} contentContainerStyle={styles.scrollContent}>
            {varieties.map((item, index) => (
              <TouchableOpacity 
                key={item.id || index} 
                style={styles.card}
                activeOpacity={0.7}
                onPress={() => onPushScreen && onPushScreen('FLOWER', { flower: item, isFromVariety: true })}
              >
                <FlowerImage 
                  flower={item} 
                  style={styles.image}
                  contentFit="cover"
                  transition={200}
                />
                <View style={styles.cardInfo}>
                  <Text style={styles.mothersName}>{balanceText(item.mothers_name)}</Text>
                  <Text style={styles.botanicalName}>{item.botanical_name}</Text>
                  {(() => {
                    const raw = Array.isArray(item.common_names) ? item.common_names[0] : (typeof item.common_names === 'string' ? item.common_names : (item.common_name || ''));
                    const displayCommon = typeof raw === 'string' ? raw.trim() : String(raw || '').trim();
                    if (!displayCommon) return null;
                    return (
                      <Text style={styles.commonName} numberOfLines={1}>
                        {displayCommon}
                      </Text>
                    );
                  })()}
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#134e4a',
  },
  modalContainer: {
    backgroundColor: '#1f2937',
    width: '100%',
    height: '100%',
    flex: 1,
    overflow: 'hidden',
  },
  titleBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#374151',
    backgroundColor: '#111827',
  },
  headerTitle: {
    color: '#FFD700',
    fontSize: Platform.OS === 'android' ? 20 : 17,
    fontWeight: '800',
    letterSpacing: 0.5,
    lineHeight: Platform.OS === 'android' ? 26 : 23,
    includeFontPadding: false,
  },
  scrollArea: {
    padding: 16,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  card: {
    flexDirection: 'row',
    backgroundColor: '#111827',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#38BDF8',
    alignItems: 'center',
  },
  image: {
    width: 60,
    height: 60,
    borderRadius: 8,
    marginRight: 16,
    backgroundColor: '#374151',
  },
  cardInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  mothersName: {
    color: '#FFD700',
    fontSize: Platform.OS === 'android' ? 18 : 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  botanicalName: {
    color: '#9ca3af',
    fontSize: Platform.OS === 'android' ? 16 : 14,
    fontStyle: 'italic',
    marginBottom: 2,
  },
  commonName: {
    color: '#6b7280',
    fontSize: Platform.OS === 'android' ? 14 : 12,
  },
  btnBackArrow: { padding: 4, minWidth: Platform.OS === 'android' ? 48 : 36, justifyContent: 'center' },
  btnBackArrowText: { color: '#ffffff', fontSize: Platform.OS === 'android' ? 38 : 24, fontWeight: Platform.OS === 'android' ? 'bold' : '800', lineHeight: Platform.OS === 'android' ? 42 : undefined },
  btnClosePill: { paddingVertical: 6, paddingHorizontal: 12, backgroundColor: 'rgba(239, 68, 68, 0.2)', borderRadius: 12, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.4)' },
  btnClosePillText: { color: '#f87171', fontSize: Platform.OS === 'android' ? 14.5 : 13, fontWeight: '700' },
  btnHome: { minWidth: 84, paddingVertical: 5, paddingHorizontal: 10, backgroundColor: 'rgba(255, 255, 255, 0.15)', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  btnHomeText: { color: '#ffffff', fontSize: Platform.OS === 'android' ? 14.5 : 13, fontWeight: '600' },
});
