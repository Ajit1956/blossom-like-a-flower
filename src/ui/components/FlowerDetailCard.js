import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions, Linking, Share, Platform } from 'react-native';
import { Image } from 'expo-image';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import { balanceText, formatFlowerName } from './textUtils';
import { getFlowerImageSources } from './FlowerImage';
import FlowerImageSlider from './FlowerImageSlider';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function FlowerDetailCard({ flower, photoUri, database, onPushScreen, isFromVariety, hideImage = false, isFlowerOfTheDay = false }) {
  const [layout, setLayout] = useState({ width: SCREEN_WIDTH - 40, height: 260 });
  const [isCapturing, setIsCapturing] = useState(false);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const cardRef = useRef(null);

  if (!flower) return null;

  const { source: imageSource, placeholder: imagePlaceholder } = getFlowerImageSources(flower, photoUri);

  const handleShareWhatsApp = async () => {
    if (isCapturing) return;
    setIsCapturing(true);

    try {
      // 1. Brief pause to allow the card to re-render without the Learn More button
      await new Promise((resolve) => setTimeout(resolve, 100));

      if (cardRef.current && Platform.OS !== 'web') {
        const uri = await captureRef(cardRef, {
          format: 'png',
          quality: 1.0,
        });

        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable) {
          await Sharing.shareAsync(uri, {
            mimeType: 'image/png',
            dialogTitle: `Share ${formatFlowerName(flower.mothers_name || 'Flower Card')}`,
            UTI: 'public.png',
          });
          return;
        }
      }
    } catch (captureErr) {
      console.log('Visual card screenshot capture error, falling back to text:', captureErr);
    } finally {
      setIsCapturing(false);
    }

    // 2. Fallback to WhatsApp URL or text share if view capture / file sharing is unavailable
    try {
      const title = formatFlowerName(flower.mothers_name || flower.mothersName || flower.name || '');
      const significance = flower.mothers_significance || flower.significance || '';
      const botanical = flower.botanical_name || flower.botanicalName || '';
      
      let common = flower.common_names || flower.common_name || '';
      if (Array.isArray(common)) {
        common = common.slice(0, 2).join(', ');
      } else if (typeof common === 'string' && common.length > 0) {
        common = common.split(';').slice(0, 2).join(';').trim();
      }

      const lines = [];
      if (title) {
        lines.push(`🌸 *${title}*`);
      }
      if (significance) {
        lines.push(`\n"${significance}"`);
      }
      if (botanical) {
        lines.push(`\n🌿 _Botanical:_ ${botanical}`);
      }
      if (common && common !== 'N/A') {
        lines.push(`🌺 _Common:_ ${common}`);
      }
      if (flower.image_url) {
        lines.push(`\n🖼️ _View Image:_\n${flower.image_url}`);
      }
      lines.push(`\n— _Shared from Blossom Like a Flower_ ❀`);

      const message = lines.join('\n');

      if (Platform.OS === 'web') {
        const webUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
        if (typeof window !== 'undefined' && window.open) {
          window.open(webUrl, '_blank');
        } else {
          await Linking.openURL(webUrl);
        }
        return;
      }

      const whatsappUrl = `whatsapp://send?text=${encodeURIComponent(message)}`;
      const canOpen = await Linking.canOpenURL(whatsappUrl);
      if (canOpen) {
        await Linking.openURL(whatsappUrl);
      } else {
        await Share.share({
          title: title || 'Flower Card',
          message: message
        });
      }
    } catch (error) {
      console.error('Error sharing flower card:', error);
    }
  };

  return (
    <ScrollView 
      ref={cardRef} 
      collapsable={false} 
      style={styles.card} 
      contentContainerStyle={styles.content} 
      showsVerticalScrollIndicator={false}
      scrollEnabled={scrollEnabled}
    >
      {!hideImage && (
        <View 
          style={styles.imageWrapper}
          onLayout={(e) => {
            const { width, height } = e.nativeEvent.layout;
            if (width > 50 && height > 50) {
              setLayout({ width, height });
            }
          }}
        >
          <FlowerImageSlider 
            flower={flower} 
            customUri={photoUri}
            width={layout.width} 
            height={layout.height || 260} 
            borderRadius={20}
            contentFit="cover"
            allowZoom={true}
            disableSlider={isFlowerOfTheDay}
            onZoomChange={(zoomed) => setScrollEnabled(!zoomed)}
          />
        </View>
      )}
      
      <View style={styles.headerRow}>
        <Text style={styles.header}>{balanceText(flower.mothers_name || flower.mothersName)}</Text>
      </View>

      <View style={styles.significanceBox}>
        <Text style={styles.label}>Spiritual Significance</Text>
        <Text style={styles.significance}>"{flower.mothers_significance || flower.significance}"</Text>
      </View>

      {!isCapturing && (
        isFlowerOfTheDay ? (
          <View style={[styles.unifiedButtonContainer, { backgroundColor: '#065f46', borderColor: '#059669', overflow: 'visible' }]}>
            <TouchableOpacity 
              style={StyleSheet.absoluteFill} 
              onPress={handleShareWhatsApp}
              activeOpacity={0.8}
              disabled={isCapturing}
            />
            <View pointerEvents="box-none" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 14 }}>
              <TouchableOpacity 
                onPress={handleShareWhatsApp}
                activeOpacity={0.8}
                disabled={isCapturing}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}
              >
                <View style={styles.arrowCircle}>
                  <Text style={styles.shareArrowIcon}>↑</Text>
                </View>
                <Text style={[styles.viewDetailsText, { color: '#ffffff', fontWeight: '800' }]}>Share</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => onPushScreen && onPushScreen('DETAILS', { flower, database, isFromVariety })}
                activeOpacity={0.7}
                style={styles.fotdRadioTouchArea}
                hitSlop={{ top: 16, bottom: 16, left: 12, right: 16 }}
                accessibilityLabel="Learn More details"
              >
                <View style={styles.radioOuterRing}>
                  <View style={styles.radioInnerDot} />
                </View>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={styles.unifiedButtonContainer}>
            <TouchableOpacity 
              style={styles.learnMorePressable} 
              onPress={() => onPushScreen && onPushScreen('DETAILS', { flower, database, isFromVariety })}
              activeOpacity={0.8}
            >
              <Text style={styles.viewDetailsText}>❀ Learn More →</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.shareIconButton} 
              onPress={handleShareWhatsApp}
              activeOpacity={0.7}
              disabled={isCapturing}
              hitSlop={{ top: 12, bottom: 12, left: 10, right: 12 }}
            >
              <View style={styles.arrowCircle}>
                <Text style={styles.shareArrowIcon}>↑</Text>
              </View>
            </TouchableOpacity>
          </View>
        )
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  card: { flex: 1, backgroundColor: '#1f2937', borderRadius: 16, overflow: 'hidden', width: '100%', borderWidth: 1, borderColor: '#374151' },
  content: { padding: 20, flexGrow: 1, justifyContent: 'space-between' },
  imageWrapper: { flex: 1, width: '100%', minHeight: 220, borderRadius: 20, overflow: 'hidden', marginBottom: 16 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  header: { 
    fontSize: Platform.OS === 'android' ? 21.5 : 18, 
    fontWeight: '800', 
    color: '#FFD700', 
    flex: 1, 
    letterSpacing: 0.5, 
    lineHeight: Platform.OS === 'android' ? 28 : 24,
    includeFontPadding: false,
  },
  commonNameRow: { marginBottom: 16 },
  commonName: { 
    fontSize: Platform.OS === 'android' ? 18 : 16, 
    color: Platform.OS === 'android' ? '#E2E8F0' : '#9ca3af', 
    fontWeight: '500',
    includeFontPadding: false,
  },
  significanceBox: { backgroundColor: '#111827', padding: 12, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#38BDF8', marginBottom: 16 },
  label: { 
    fontSize: Platform.OS === 'android' ? 13 : 11, 
    textTransform: 'uppercase', 
    color: '#9ca3af', 
    fontWeight: '700', 
    letterSpacing: 1, 
    marginBottom: 8,
    includeFontPadding: false,
  },
  significance: { 
    fontSize: Platform.OS === 'android' ? 18.5 : 16, 
    fontWeight: '600', 
    fontStyle: 'italic', 
    color: '#38BDF8', 
    lineHeight: Platform.OS === 'android' ? 28 : 24,
    includeFontPadding: false,
  },
  quoteBox: { backgroundColor: '#111827', padding: 12, borderRadius: 8, borderLeftWidth: 4, borderLeftColor: '#dd6b20', marginTop: 8, marginBottom: 20 },
  quoteText: { 
    fontSize: Platform.OS === 'android' ? 16.5 : 14, 
    fontStyle: 'italic', 
    color: '#e2e8f0', 
    lineHeight: Platform.OS === 'android' ? 24 : 20, 
    marginBottom: 8,
    includeFontPadding: false,
  },
  quoteSource: { 
    fontSize: Platform.OS === 'android' ? 14 : 12, 
    color: '#9ca3af', 
    textAlign: 'right',
    includeFontPadding: false,
  },
  unifiedButtonContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#374151',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#4b5563',
    overflow: 'hidden',
    minHeight: 50,
  },
  learnMorePressable: {
    flex: 1,
    paddingVertical: 14,
    paddingHorizontal: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewDetailsText: {
    color: '#e2e8f0',
    fontSize: Platform.OS === 'android' ? 18.5 : 16, 
    fontWeight: '800',
    textAlign: 'center',
    includeFontPadding: false,
  },
  shareIconButton: {
    position: 'absolute',
    right: 0,
    top: 0,
    bottom: 0,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'center',
    borderLeftWidth: 1,
    borderLeftColor: '#4b5563',
  },
  arrowCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: '#22C55E',
    alignItems: 'center',
    justifyContent: 'center',
  },
  shareArrowIcon: {
    color: '#4ADE80',
    fontSize: Platform.OS === 'android' ? 20 : 16,
    fontWeight: '800',
    marginTop: -1,
  },
  fotdRadioTouchArea: {
    marginLeft: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioOuterRing: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#FFD700',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#FFD700',
  }
});
