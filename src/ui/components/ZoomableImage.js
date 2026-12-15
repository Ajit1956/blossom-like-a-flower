import React, { useRef, useState, useEffect } from 'react';
import { View, StyleSheet, Animated, PanResponder, TouchableOpacity, Text, Platform } from 'react-native';
import { Image } from 'expo-image';

export default function ZoomableImage({
  source,
  width,
  height,
  borderRadius,
  borderTopLeftRadius,
  borderTopRightRadius,
  borderBottomLeftRadius,
  borderBottomRightRadius,
  contentFit = 'cover',
  placeholder,
  priority = 'high',
  cachePolicy = 'memory-disk',
  transition = 150,
  onZoomChange,
  onError,
  style,
}) {
  const [isZoomed, setIsZoomed] = useState(false);
  const [imgSource, setImgSource] = useState(source);

  useEffect(() => {
    setImgSource(source);
  }, [source]);

  const handleImageError = (e) => {
    if (placeholder && imgSource !== placeholder) {
      setImgSource(placeholder);
    }
    if (onError) onError(e);
  };

  const widthRef = useRef(width);
  const heightRef = useRef(height);

  useEffect(() => {
    widthRef.current = width;
    heightRef.current = height;
  }, [width, height]);

  const hasIndividualRadii =
    borderTopLeftRadius !== undefined ||
    borderTopRightRadius !== undefined ||
    borderBottomLeftRadius !== undefined ||
    borderBottomRightRadius !== undefined;

  const resolvedBorderRadius =
    borderRadius !== undefined ? borderRadius : hasIndividualRadii ? undefined : 20;

  const cornerRadii = {
    ...(resolvedBorderRadius !== undefined ? { borderRadius: resolvedBorderRadius } : {}),
    ...(borderTopLeftRadius !== undefined ? { borderTopLeftRadius } : {}),
    ...(borderTopRightRadius !== undefined ? { borderTopRightRadius } : {}),
    ...(borderBottomLeftRadius !== undefined ? { borderBottomLeftRadius } : {}),
    ...(borderBottomRightRadius !== undefined ? { borderBottomRightRadius } : {}),
  };

  // Animated values
  const scale = useRef(new Animated.Value(1)).current;
  const panX = useRef(new Animated.Value(0)).current;
  const panY = useRef(new Animated.Value(0)).current;

  // Track raw numerical values in refs for PanResponder calculations
  const currentScaleRef = useRef(1);
  const currentPanXRef = useRef(0);
  const currentPanYRef = useRef(0);
  const isZoomedRef = useRef(false);

  // Gesture tracking
  const initialDistanceRef = useRef(0);
  const baseScaleRef = useRef(1);
  const lastTouchTimeRef = useRef(0);
  const lastTouchPosRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });

  // Keep numerical refs synced with animated values
  useEffect(() => {
    const subScale = scale.addListener(({ value }) => {
      currentScaleRef.current = value;
      const zoomed = value > 1.08;
      if (zoomed !== isZoomedRef.current) {
        isZoomedRef.current = zoomed;
        setIsZoomed(zoomed);
        if (onZoomChange) onZoomChange(zoomed);
      }
    });
    const subPanX = panX.addListener(({ value }) => {
      currentPanXRef.current = value;
    });
    const subPanY = panY.addListener(({ value }) => {
      currentPanYRef.current = value;
    });

    return () => {
      scale.removeListener(subScale);
      panX.removeListener(subPanX);
      panY.removeListener(subPanY);
    };
  }, [onZoomChange]);

  const calcDistance = (touches) => {
    const [t1, t2] = touches;
    const dx = t1.pageX - t2.pageX;
    const dy = t1.pageY - t2.pageY;
    return Math.hypot(dx, dy);
  };

  const clampTranslation = (valX, valY, s) => {
    const w = widthRef.current || (typeof width === 'number' ? width : 300);
    const h = heightRef.current || (typeof height === 'number' ? height : 260);
    const maxTranslateX = (w * (s - 1)) / 2;
    const maxTranslateY = (h * (s - 1)) / 2;
    return {
      x: Math.max(-maxTranslateX, Math.min(maxTranslateX, valX)),
      y: Math.max(-maxTranslateY, Math.min(maxTranslateY, valY)),
    };
  };

  const resetZoom = (animated = true) => {
    if (animated) {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, useNativeDriver: false, friction: 7 }),
        Animated.spring(panX, { toValue: 0, useNativeDriver: false, friction: 7 }),
        Animated.spring(panY, { toValue: 0, useNativeDriver: false, friction: 7 }),
      ]).start(() => {
        currentScaleRef.current = 1;
        currentPanXRef.current = 0;
        currentPanYRef.current = 0;
        isZoomedRef.current = false;
        setIsZoomed(false);
        if (onZoomChange) onZoomChange(false);
      });
    } else {
      scale.setValue(1);
      panX.setValue(0);
      panY.setValue(0);
      currentScaleRef.current = 1;
      currentPanXRef.current = 0;
      currentPanYRef.current = 0;
      isZoomedRef.current = false;
      setIsZoomed(false);
      if (onZoomChange) onZoomChange(false);
    }
  };

  const zoomTo = (targetScale, targetX = 0, targetY = 0) => {
    const clamped = clampTranslation(targetX, targetY, targetScale);
    Animated.parallel([
      Animated.spring(scale, { toValue: targetScale, useNativeDriver: false, friction: 7 }),
      Animated.spring(panX, { toValue: clamped.x, useNativeDriver: false, friction: 7 }),
      Animated.spring(panY, { toValue: clamped.y, useNativeDriver: false, friction: 7 }),
    ]).start();
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: (evt) => {
        // Intercept immediately if two fingers touch
        return !!(evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2);
      },
      onMoveShouldSetPanResponder: (evt, gestureState) => {
        // If 2 fingers, always handle pinch
        if (evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) return true;
        // If already zoomed in and moving, handle panning within the frame
        if (isZoomedRef.current && (Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2)) {
          return true;
        }
        return false;
      },
      onMoveShouldSetPanResponderCapture: (evt, gestureState) => {
        if (evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) return true;
        if (isZoomedRef.current && (Math.abs(gestureState.dx) > 2 || Math.abs(gestureState.dy) > 2)) {
          return true;
        }
        return false;
      },
      onPanResponderTerminationRequest: (evt) => {
        // If 2 fingers are touching, never yield
        if (evt.nativeEvent && evt.nativeEvent.touches && evt.nativeEvent.touches.length >= 2) {
          return false;
        }
        // If zoomed in, never yield to parent (keep panning within frame)
        if (isZoomedRef.current) {
          return false;
        }
        // If unzoomed, freely yield to parent slider for horizontal slide navigation
        return true;
      },
      onPanResponderGrant: (evt) => {
        const touches = evt.nativeEvent && evt.nativeEvent.touches ? evt.nativeEvent.touches : [];
        if (touches.length >= 2) {
          initialDistanceRef.current = calcDistance(touches);
          baseScaleRef.current = currentScaleRef.current;
        } else {
          initialDistanceRef.current = 0;
          panStartRef.current = {
            x: currentPanXRef.current,
            y: currentPanYRef.current,
          };
        }
      },
      onPanResponderMove: (evt, gestureState) => {
        const touches = evt.nativeEvent && evt.nativeEvent.touches ? evt.nativeEvent.touches : [];
        if (touches.length >= 2) {
          // Pinch gesture
          const dist = calcDistance(touches);
          if (!initialDistanceRef.current || initialDistanceRef.current <= 0) {
            initialDistanceRef.current = dist;
            baseScaleRef.current = currentScaleRef.current;
            return;
          }
          const factor = dist / initialDistanceRef.current;
          const newScale = Math.max(0.9, Math.min(4.5, baseScaleRef.current * factor));
          scale.setValue(newScale);

          // Keep panning within bounds of new scale
          const clamped = clampTranslation(currentPanXRef.current, currentPanYRef.current, newScale);
          panX.setValue(clamped.x);
          panY.setValue(clamped.y);
        } else if (touches.length === 1 && isZoomedRef.current) {
          // Pan gesture when zoomed
          if (initialDistanceRef.current > 0) {
            // User just transitioned from 2 fingers to 1 finger
            initialDistanceRef.current = 0;
            panStartRef.current = {
              x: currentPanXRef.current - gestureState.dx,
              y: currentPanYRef.current - gestureState.dy,
            };
          }
          const targetX = panStartRef.current.x + gestureState.dx;
          const targetY = panStartRef.current.y + gestureState.dy;
          const clamped = clampTranslation(targetX, targetY, currentScaleRef.current);
          panX.setValue(clamped.x);
          panY.setValue(clamped.y);
        }
      },
      onPanResponderRelease: (evt, gestureState) => {
        initialDistanceRef.current = 0;
        const now = Date.now();
        const touch = evt.nativeEvent;
        const timeDiff = now - lastTouchTimeRef.current;
        
        const pageX = touch.pageX || touch.locationX || 0;
        const pageY = touch.pageY || touch.locationY || 0;
        const distFromLast = Math.hypot(
          pageX - lastTouchPosRef.current.x,
          pageY - lastTouchPosRef.current.y
        );
        const dragDist = Math.hypot(gestureState.dx, gestureState.dy);

        // Double-tap detection (< 350ms, small movement, not dragging)
        if (timeDiff < 350 && distFromLast < 40 && dragDist < 20) {
          if (isZoomedRef.current) {
            resetZoom(true);
          } else {
            zoomTo(2.5, 0, 0);
          }
          lastTouchTimeRef.current = 0;
          return;
        }

        lastTouchTimeRef.current = now;
        lastTouchPosRef.current = { x: pageX, y: pageY };

        // Snap back if scaled below 1.05
        if (currentScaleRef.current <= 1.05) {
          resetZoom(true);
        } else {
          // Ensure still within bounded box
          const clamped = clampTranslation(currentPanXRef.current, currentPanYRef.current, currentScaleRef.current);
          Animated.parallel([
            Animated.spring(panX, { toValue: clamped.x, useNativeDriver: false, friction: 7 }),
            Animated.spring(panY, { toValue: clamped.y, useNativeDriver: false, friction: 7 }),
          ]).start();
        }
      },
      onPanResponderTerminate: () => {
        initialDistanceRef.current = 0;
        lastTouchTimeRef.current = 0;
        if (currentScaleRef.current <= 1.05) {
          resetZoom(false);
        }
      },
    })
  ).current;

  // Web Wheel zoom support (Ctrl + wheel or trackpad pinch on web)
  const handleWheel = (e) => {
    if (Platform.OS !== 'web') return;
    if (e.ctrlKey || Math.abs(e.deltaY) > 0) {
      e.preventDefault();
      const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
      const targetScale = Math.max(1.0, Math.min(4.0, currentScaleRef.current * zoomFactor));
      if (targetScale <= 1.05) {
        resetZoom(true);
      } else {
        zoomTo(targetScale, currentPanXRef.current, currentPanYRef.current);
      }
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: width || '100%',
          height: height || 260,
        },
        cornerRadii,
        style,
      ]}
      {...panResponder.panHandlers}
      {...(Platform.OS === 'web' ? { onWheel: handleWheel } : {})}
    >
      <Animated.View
        style={[
          styles.imageContainer,
          {
            width: width || '100%',
            height: height || 260,
            transform: [
              { translateX: panX },
              { translateY: panY },
              { scale: scale },
            ],
          },
        ]}
      >
        <Image
          source={imgSource}
          placeholder={placeholder}
          placeholderContentFit={contentFit}
          style={[{ width: width || '100%', height: height || 260 }, cornerRadii]}
          contentFit={contentFit}
          transition={transition}
          cachePolicy={cachePolicy}
          priority={priority}
          onError={handleImageError}
        />
      </Animated.View>

      {/* Subtle Reset Zoom Button when zoomed in */}
      {isZoomed && (
        <TouchableOpacity
          style={styles.resetBadge}
          onPress={() => resetZoom(true)}
          activeOpacity={0.8}
        >
          <Text style={styles.resetBadgeText}>⟲ Reset Zoom</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    overflow: 'hidden', // Strictly bounds the expanded image within its frame
    backgroundColor: '#111827',
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(79, 209, 197, 0.6)',
    zIndex: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 3,
    elevation: 4,
  },
  resetBadgeText: {
    color: '#4FD1C5',
    fontSize: 11,
    fontWeight: '700',
  },
});
