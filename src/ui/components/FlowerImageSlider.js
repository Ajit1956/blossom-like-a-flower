import React, { useState, useRef, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  PanResponder,
  Platform,
} from 'react-native';
import { Image } from 'expo-image';
import { getLocalFlowerGallery, getLocalFlowerImage } from '../../../assets/flowers';
import ZoomableImage from './ZoomableImage';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/**
 * Resolves all available image sources for a flower:
 * 1. Checks localFlowerGalleries (bundled multi-snaps like 610-1..4)
 * 2. Checks flower.gallery_images array
 * 3. Falls back to single primary image
 */
export function resolveFlowerImages(flower, customUri) {
  if (customUri) {
    return [{ source: { uri: customUri }, placeholder: null, key: 'custom-photo' }];
  }
  if (!flower) return [];

  const id = flower.id;
  const localGallery = getLocalFlowerGallery(id);

  if (localGallery && localGallery.length > 0) {
    return localGallery.map((asset, idx) => ({
      source: asset,
      placeholder: asset,
      key: `local-${id}-${idx}`,
    }));
  }

  // Check remote gallery_images
  if (Array.isArray(flower.gallery_images) && flower.gallery_images.length > 0) {
    const bucketBase = 'https://storage.googleapis.com/primary-class-resource.firebasestorage.app/flower-ai-assets/';
    return flower.gallery_images.map((item, idx) => {
      let uri = item;
      if (!uri.startsWith('http://') && !uri.startsWith('https://')) {
        uri = `${bucketBase}${item}`;
      }
      return {
        source: { uri },
        placeholder: getLocalFlowerImage(id),
        key: `gallery-${id}-${idx}`,
      };
    });
  }

  // Fallback to single image
  const remoteUrl = (flower.image_url || flower.imageUrl || flower.photo_url || '').trim();
  const localAsset = getLocalFlowerImage(id);
  if (remoteUrl || localAsset) {
    return [{
      source: remoteUrl ? { uri: remoteUrl } : localAsset,
      placeholder: localAsset,
      key: `single-${id}`,
    }];
  }

  return [];
}

/**
 * FlowerImageSlider
 * - Replaces FlatList with a lightweight, PanResponder-driven animated strip.
 * - Completely ELIMINATES the "VirtualizedLists should never be nested inside plain ScrollViews" warning.
 * - Supports pinch-and-expand (zoom in / double tap / pan around) on multi-image flowers via ZoomableImage.
 * - Automatically coordinates between 1-finger horizontal sliding and 2-finger pinch zoom.
 * - Minimalist, serene, auto-dimming indicators for contemplation.
 */
export default function FlowerImageSlider({
  flower,
  customUri,
  width: customWidth,
  height = 260,
  borderRadius = 16,
  contentFit = 'cover',
  allowZoom = false,
  disableSlider = false,
  onZoomChange,
  showCounter = false,
  indicatorBottom = 8,
  onPressImage,
  style,
}) {
  const [containerWidth, setContainerWidth] = useState(customWidth || SCREEN_WIDTH - 40);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isZoomed, setIsZoomed] = useState(false);

  const images = resolveFlowerImages(flower, customUri);
  const total = images.length;

  // Animated horizontal translation of the image strip
  const translateX = useRef(new Animated.Value(0)).current;

  // Subtle opacity animation for contemplative minimalism
  const indicatorOpacity = useRef(new Animated.Value(0.75)).current;
  const fadeTimer = useRef(null);

  // Keep refs for PanResponder closures
  const activeIndexRef = useRef(0);
  activeIndexRef.current = activeIndex;
  const containerWidthRef = useRef(containerWidth);
  containerWidthRef.current = containerWidth;
  const totalRef = useRef(total);
  totalRef.current = total;
  const isZoomedRef = useRef(false);
  isZoomedRef.current = isZoomed;

  useEffect(() => {
    setActiveIndex(0);
    setIsZoomed(false);
    isZoomedRef.current = false;
    translateX.setValue(0);
    triggerSubtleFade();
  }, [flower?.id]);

  const triggerSubtleFade = () => {
    if (fadeTimer.current) clearTimeout(fadeTimer.current);
    Animated.timing(indicatorOpacity, {
      toValue: 0.85,
      duration: 150,
      useNativeDriver: true,
    }).start();

    fadeTimer.current = setTimeout(() => {
      Animated.timing(indicatorOpacity, {
        toValue: 0.35,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }, 2500);
  };

  const animateToIndex = (newIndex) => {
    const clamped = Math.max(0, Math.min(newIndex, total - 1));
    setActiveIndex(clamped);
    setIsZoomed(false);
    isZoomedRef.current = false;
    triggerSubtleFade();
    Animated.spring(translateX, {
      toValue: -clamped * containerWidthRef.current,
      damping: 24,
      stiffness: 200,
      mass: 0.6,
      useNativeDriver: true,
    }).start();
  };

  // Dedicated PanResponder to coordinate 1-finger horizontal sliding with 2-finger pinch zoom
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // If image is zoomed in or 2 fingers are touching, yield completely to ZoomableImage
        if (isZoomedRef.current) return false;
        if (evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) {
          return false;
        }
        if (totalRef.current <= 1 || disableSlider) return false;

        const isHorizontal = Math.abs(gestureState.dx) > Math.abs(gestureState.dy);
        return isHorizontal && Math.abs(gestureState.dx) > 10;
      },
      onPanResponderTerminationRequest: (evt) => {
        // If 2 touches appear during a swipe, yield immediately to pinch zoom
        if (evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) {
          return true;
        }
        return false;
      },
      onPanResponderGrant: () => {
        triggerSubtleFade();
      },
      onPanResponderMove: (evt, gestureState) => {
        if (isZoomedRef.current) return;
        if (evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) {
          animateToIndex(activeIndexRef.current);
          return;
        }
        const baseOffset = -activeIndexRef.current * containerWidthRef.current;
        let drag = gestureState.dx;
        // Rubber-band resistance at edges
        if (
          (activeIndexRef.current === 0 && drag > 0) ||
          (activeIndexRef.current === totalRef.current - 1 && drag < 0)
        ) {
          drag *= 0.35;
        }
        translateX.setValue(baseOffset + drag);
      },
      onPanResponderRelease: (_, gestureState) => {
        if (isZoomedRef.current) return;
        const threshold = containerWidthRef.current * 0.22;
        if (gestureState.dx < -threshold && activeIndexRef.current < totalRef.current - 1) {
          // Swiped left -> next photo
          animateToIndex(activeIndexRef.current + 1);
        } else if (gestureState.dx > threshold && activeIndexRef.current > 0) {
          // Swiped right -> previous photo
          animateToIndex(activeIndexRef.current - 1);
        } else {
          // Snap back to current photo
          animateToIndex(activeIndexRef.current);
        }
      },
      onPanResponderTerminate: () => {
        animateToIndex(activeIndexRef.current);
      },
    })
  ).current;

  // If no images available
  if (total === 0) {
    return (
      <View style={[styles.placeholderWrapper, { height, borderRadius }, style]}>
        <Text style={styles.placeholderText}>🌸 No Image Available</Text>
      </View>
    );
  }

  // Single image OR slider explicitly disabled (e.g. Flower of the Day)
  if (total === 1 || disableSlider) {
    const single = images[0];
    if (allowZoom) {
      return (
        <View 
          style={[{ width: '100%', height, borderRadius, overflow: 'hidden' }, style]}
          onLayout={(e) => {
            const w = e.nativeEvent.layout.width;
            if (w > 50) setContainerWidth(w);
          }}
        >
          <ZoomableImage
            source={single.source}
            placeholder={single.placeholder}
            width={containerWidth}
            height={height}
            borderRadius={borderRadius}
            contentFit={contentFit}
            onZoomChange={onZoomChange}
          />
        </View>
      );
    }
    return (
      <View 
        style={[{ width: '100%', height, borderRadius, overflow: 'hidden' }, style]}
        onLayout={(e) => {
          const w = e.nativeEvent.layout.width;
          if (w > 50) setContainerWidth(w);
        }}
      >
        <Image
          source={single.source}
          placeholder={single.placeholder}
          contentFit={contentFit}
          transition={150}
          cachePolicy="memory-disk"
          style={{ width: '100%', height, borderRadius }}
        />
      </View>
    );
  }

  // Multiple images: PanResponder-backed animated strip with pinch-to-zoom support
  return (
    <View
      style={[styles.sliderContainer, { height, borderRadius }, style]}
      onLayout={(e) => {
        const w = e.nativeEvent.layout.width;
        if (w > 50 && Math.abs(w - containerWidth) > 5) {
          setContainerWidth(w);
          translateX.setValue(-activeIndex * w);
        }
      }}
      {...panResponder.panHandlers}
    >
      {/* Animated Image Strip */}
      <Animated.View
        style={{
          flexDirection: 'row',
          width: containerWidth * total,
          height,
          transform: [{ translateX }],
        }}
      >
        {images.map((item, idx) => (
          <View key={item.key || `slide-${idx}`} style={{ width: containerWidth, height }}>
            {allowZoom ? (
              <ZoomableImage
                source={item.source}
                placeholder={item.placeholder}
                width={containerWidth}
                height={height}
                borderRadius={borderRadius}
                contentFit={contentFit}
                onZoomChange={(zoomed) => {
                  isZoomedRef.current = zoomed;
                  setIsZoomed(zoomed);
                  if (onZoomChange) onZoomChange(zoomed);
                }}
              />
            ) : (
              <Image
                source={item.source}
                placeholder={item.placeholder}
                contentFit={contentFit}
                transition={120}
                cachePolicy="memory-disk"
                style={{ width: containerWidth, height }}
              />
            )}
          </View>
        ))}
      </Animated.View>

      {/* Subtle Counter (Optional) */}
      {showCounter && !isZoomed && (
        <View style={styles.counterBadge} pointerEvents="none">
          <Text style={styles.counterText}>
            {activeIndex + 1} / {total}
          </Text>
        </View>
      )}

      {/* Minimalist Bottom Directional Indicator & Chevrons (hides when zoomed) */}
      {!isZoomed && (
        <View style={[styles.indicatorContainer, { bottom: indicatorBottom }]} pointerEvents="box-none">
          <Animated.View style={[styles.indicatorPill, { opacity: indicatorOpacity }]}>
            {/* Left Arrow (Discreet chevron) */}
            <TouchableOpacity
              style={[styles.arrowButton, activeIndex === 0 && styles.arrowHidden]}
              disabled={activeIndex === 0}
              onPress={() => animateToIndex(activeIndex - 1)}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 8 }}
              activeOpacity={0.5}
            >
              <Text style={styles.arrowText}>‹</Text>
            </TouchableOpacity>

            {/* Understated Dots */}
            <View style={styles.dotsGroup}>
              {images.map((_, idx) => (
                <TouchableOpacity
                  key={`dot-${idx}`}
                  onPress={() => animateToIndex(idx)}
                  hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                  activeOpacity={0.6}
                >
                  <View
                    style={[
                      styles.dot,
                      idx === activeIndex ? styles.dotActive : styles.dotInactive,
                    ]}
                  />
                </TouchableOpacity>
              ))}
            </View>

            {/* Right Arrow (Discreet chevron) */}
            <TouchableOpacity
              style={[styles.arrowButton, activeIndex === total - 1 && styles.arrowHidden]}
              disabled={activeIndex === total - 1}
              onPress={() => animateToIndex(activeIndex + 1)}
              hitSlop={{ top: 12, bottom: 12, left: 8, right: 12 }}
              activeOpacity={0.5}
            >
              <Text style={styles.arrowText}>›</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  sliderContainer: {
    width: '100%',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: '#111827',
  },
  placeholderWrapper: {
    width: '100%',
    backgroundColor: '#1f2937',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    color: '#9ca3af',
    fontSize: 14,
    fontWeight: '600',
  },
  counterBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(15, 23, 42, 0.6)',
    paddingHorizontal: 7,
    paddingVertical: 2.5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  counterText: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 10.5,
    fontWeight: '600',
  },
  indicatorContainer: {
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indicatorPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(10, 15, 25, 0.55)',
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  arrowButton: {
    paddingHorizontal: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  arrowHidden: {
    opacity: 0,
  },
  arrowText: {
    color: '#E2E8F0',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 15,
  },
  dotsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 5,
  },
  dot: {
    height: 5,
    borderRadius: 2.5,
  },
  dotActive: {
    width: 10,
    backgroundColor: '#FFD700',
  },
  dotInactive: {
    width: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
  },
});
