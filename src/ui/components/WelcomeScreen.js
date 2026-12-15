import React, { useState, useEffect, useRef, useMemo } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { calculateFlowerOfTheDay, getFlowerOfTheDayCycleDateStr } from './library/librarySearchHelpers.js';
import localFlowerData from '../../../assets/data/flower_data.json';
import { getCachedUserId, getOrCreateAnonymousId, trackFeatureAccess } from '../../config/api.js';
import { platformTheme } from '../theme/platformTheme.js';

export default function WelcomeScreen({ onNavigate, database, onSelectFlower }) {
  const [isVisible, setIsVisible] = useState(false);
  const [userId, setUserId] = useState(getCachedUserId());
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    getOrCreateAnonymousId().then(id => {
      if (id) setUserId(id);
    });
  }, []);

  const flowerOfTheDay = useMemo(() => {
    return calculateFlowerOfTheDay(database, localFlowerData, userId);
  }, [database, userId]);

  useEffect(() => {
    if (!flowerOfTheDay) return;

    let isMounted = true;
    let enterTimer = null;
    let exitTimer = null;

    const checkAndShowOnce = async () => {
      try {
        const dateStr = getFlowerOfTheDayCycleDateStr();
        
        const viewedCycle = await AsyncStorage.getItem('fotd_viewed_cycle');
        if (viewedCycle === dateStr) {
          // Already opened to see flower card or dismissed in this cycle (until 4 AM next morning)
          return;
        }

        if (!isMounted) return;
        setIsVisible(true);

        // 1. Smooth fade-in
        enterTimer = setTimeout(() => {
          Animated.timing(opacity, {
            toValue: 1,
            duration: 350,
            useNativeDriver: true,
          }).start();
        }, 250);

        // 2. Auto fade-out after 5 seconds
        exitTimer = setTimeout(() => {
          handleDismiss();
        }, 5250);
      } catch (e) {
        console.warn('Error checking fotd shown date:', e);
      }
    };

    checkAndShowOnce();

    return () => {
      isMounted = false;
      if (enterTimer) clearTimeout(enterTimer);
      if (exitTimer) clearTimeout(exitTimer);
    };
  }, [flowerOfTheDay]);

  const handleDismiss = async () => {
    try {
      const dateStr = getFlowerOfTheDayCycleDateStr();
      await AsyncStorage.setItem('fotd_viewed_cycle', dateStr);
    } catch (e) {
      console.warn('Error saving fotd viewed cycle:', e);
    }
    Animated.timing(opacity, {
      toValue: 0,
      duration: 350,
      useNativeDriver: true,
    }).start(() => {
      setIsVisible(false);
    });
  };

  const handleSelect = async () => {
    trackFeatureAccess('flower_of_the_day');
    try {
      const dateStr = getFlowerOfTheDayCycleDateStr();
      await AsyncStorage.setItem('fotd_viewed_cycle', dateStr);
    } catch (e) {
      console.warn('Error saving fotd viewed cycle:', e);
    }
    setIsVisible(false);
    if (flowerOfTheDay && onSelectFlower) {
      onSelectFlower(flowerOfTheDay, { isFlowerOfTheDay: true });
    }
  };

  const handleIdentifyFlowersPress = () => {
    trackFeatureAccess('camera');
    onNavigate(0);
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Blossom Like a Flower</Text>
        <Image 
          source={require('../../../assets/lotus_painting_enhanced.png')} 
          style={styles.image}
          contentFit="fill"
          transition={1000}
        />
        <Text style={styles.tagline} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>
          "Let your life blossom like a flower..."
        </Text>
      </View>

      {/* Floating 5-Second Neat & Pretty Flower of the Day Box */}
      {isVisible && flowerOfTheDay ? (
        <Animated.View style={[styles.fotdFloatingWrapper, { opacity }]}>
          <TouchableOpacity 
            style={styles.fotdCard} 
            onPress={handleSelect}
            activeOpacity={0.85}
          >
            <Text style={styles.fotdTitle}>❀ Flower of the Day</Text>

            <TouchableOpacity 
              style={styles.fotdCloseBtn} 
              onPress={handleDismiss}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              activeOpacity={0.7}
            >
              <Text style={styles.fotdCloseText}>✕</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </Animated.View>
      ) : null}

      <View style={styles.buttonsWrapper}>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.btn, styles.btnGames]} onPress={() => { trackFeatureAccess('games'); onNavigate(3); }}>
            <Text style={[styles.btnText, styles.textGames]}>GAMES</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnSearch]} onPress={() => { trackFeatureAccess('explore'); onNavigate(1, 'explore'); }}>
            <Text style={[styles.btnText, styles.textSearch]}>EXPLORE</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnLinks]} onPress={() => { trackFeatureAccess('links'); onNavigate(2); }}>
            <Text style={[styles.btnText, styles.textLinks]}>LINKS</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.btn, styles.btnCamera]} onPress={handleIdentifyFlowersPress}>
            <Text style={[styles.btnText, styles.textCamera]} numberOfLines={1}>IDENTIFY FLOWERS</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.btn, styles.btnThemes]} onPress={() => { trackFeatureAccess('themes'); onNavigate(1, 'themes'); }}>
            <Text style={[styles.btnText, styles.textThemes]} numberOfLines={1}>THEMES</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: '#051b1a', 
    justifyContent: 'space-between', 
    paddingTop: platformTheme.welcomeScreen.containerPaddingTop, 
    paddingBottom: platformTheme.welcomeScreen.containerPaddingBottom, 
    paddingHorizontal: platformTheme.welcomeScreen.containerPaddingHorizontal 
  },
  content: { 
    flex: 1, 
    justifyContent: 'flex-start', 
    alignItems: 'center', 
    paddingTop: platformTheme.welcomeScreen.contentPaddingTop 
  },
  subtitle: { color: '#1a202c', fontSize: 14, fontWeight: '600', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 8 },
  title: { 
    color: '#F0EFEA', 
    fontSize: platformTheme.welcomeScreen.titleSize, 
    fontWeight: '800', 
    textAlign: 'center', 
    marginBottom: platformTheme.welcomeScreen.titleMarginBottom, 
    letterSpacing: platformTheme.welcomeScreen.titleLetterSpacing, 
    marginTop: platformTheme.welcomeScreen.titleOffsetTop,
    lineHeight: platformTheme.welcomeScreen.titleLineHeight,
    includeFontPadding: false,
  },
  image: { 
    width: platformTheme.welcomeScreen.imageWidth, 
    height: platformTheme.welcomeScreen.imageHeight, 
    borderRadius: 24, 
    marginBottom: platformTheme.welcomeScreen.imageMarginBottom, 
    marginTop: 0 
  },
  tagline: { 
    color: '#cbd5e1', 
    fontSize: platformTheme.typography.taglineFontSize, 
    fontStyle: 'italic', 
    fontWeight: '500',
    textAlign: 'center', 
    lineHeight: platformTheme.typography.taglineLineHeight, 
    paddingHorizontal: 8,
    includeFontPadding: false,
  },
  
  // Floating 5-Second Neat & Pretty Flower of the Day Box
  fotdFloatingWrapper: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: platformTheme.welcomeScreen.fotdBottomOffset,
    zIndex: 99,
    alignItems: 'center',
  },
  fotdCard: {
    width: '100%',
    maxWidth: 320,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(6, 33, 31, 0.94)',
    borderRadius: 24,
    borderWidth: 1.8,
    borderColor: '#D4AF37',
    paddingVertical: 12,
    paddingHorizontal: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 4px 18px rgba(0, 0, 0, 0.5), 0 0 14px rgba(212, 175, 55, 0.35)',
      },
    }),
  },
  fotdTitle: {
    color: '#FFD700',
    fontSize: 17.5,
    fontWeight: '700',
    letterSpacing: 0.8,
    includeFontPadding: false,
  },
  fotdCloseBtn: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  fotdCloseText: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11.5,
    fontWeight: '700',
    includeFontPadding: false,
  },

  buttonsWrapper: { 
    gap: platformTheme.welcomeScreen.buttonsGap, 
    marginBottom: platformTheme.welcomeScreen.buttonsBottomMargin 
  },
  buttonRow: { flexDirection: 'row', gap: 12 },
  btn: { 
    flex: 1, 
    backgroundColor: 'transparent', 
    paddingVertical: platformTheme.welcomeScreen.btnPaddingVertical, 
    borderRadius: platformTheme.welcomeScreen.btnBorderRadius, 
    alignItems: 'center', 
    justifyContent: 'center', 
    borderWidth: platformTheme.welcomeScreen.btnBorderWidth 
  },
  btnText: { 
    fontWeight: '800', 
    fontSize: platformTheme.typography.welcomeBtnFontSize, 
    letterSpacing: platformTheme.typography.welcomeBtnLetterSpacing,
    includeFontPadding: false,
  },
  
  btnLinks: { borderColor: '#FFD700' },
  textLinks: { color: '#FFD700' },
  
  btnGames: { borderColor: '#F687B3' },
  textGames: { color: '#F687B3' },
  
  btnCamera: { borderColor: '#38BDF8' },
  textCamera: { color: '#38BDF8' },

  btnThemes: { borderColor: '#9F7AEA' },
  textThemes: { color: '#9F7AEA' },
  
  btnSearch: { borderColor: '#63B3ED' },
  textSearch: { color: '#63B3ED' },
  cameraBtnContent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
