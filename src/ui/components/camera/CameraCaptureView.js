import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Platform, Modal } from 'react-native';
import { CameraView } from 'expo-camera';
import { Image } from 'expo-image';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function CameraCaptureView({
  cameraRef,
  isOffline = false,
  offlineNotice = null,
  isProcessing,
  onCapture,
  onPickFromGallery,
  onWebFileUpload,
  showGuide = false,
  setShowGuide,
  pendingOfflineFlower = null,
  onIdentifyPendingFlower = null,
}) {
  const [torch, setTorch] = useState(false);
  const [dontShowAgain, setDontShowAgain] = useState(false);

  const handleDismissGuide = async () => {
    if (dontShowAgain) {
      try {
        await AsyncStorage.setItem('@skip_camera_guide', 'true');
      } catch (e) {
        console.warn('AsyncStorage error:', e);
      }
    }
    if (setShowGuide) setShowGuide(false);
  };

  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 4, position: 'relative' }}>
        <CameraView 
          style={{ flex: 1 }} 
          ref={cameraRef} 
          enableTorch={torch}
        />
        <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'transparent', justifyContent: 'center', alignItems: 'center', pointerEvents: 'box-none' }}>
          
          {/* Top Controls: Tips Button & Flashlight Button */}
          <View style={{ position: 'absolute', top: 16, left: 16, right: 16, flexDirection: 'row', justifyContent: 'space-between', zIndex: 30 }}>
            <TouchableOpacity
              style={{
                backgroundColor: 'rgba(0,0,0,0.65)',
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: 20,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
              onPress={() => setShowGuide && setShowGuide(true)}
            >
              <Text style={{ fontSize: 15 }}>❓</Text>
              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>Tips</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: torch ? '#FBBF24' : 'rgba(0,0,0,0.65)',
                paddingVertical: 8,
                paddingHorizontal: 14,
                borderRadius: 20,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 6,
              }}
              onPress={() => setTorch(!torch)}
            >
              <Text style={{ fontSize: 15 }}>{torch ? '🔦' : '💡'}</Text>
              <Text style={{ color: torch ? '#1a202c' : '#ffffff', fontSize: 12, fontWeight: '700' }}>
                {torch ? 'Light ON' : 'Flashlight'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Framing Target Box */}
          <View style={{ width: 220, height: 220, borderWidth: 2.5, borderColor: '#4FD1C5', borderRadius: 24, borderStyle: 'dashed', justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#4FD1C5', opacity: 0.9 }} />
          </View>

          {/* AI Ready Status Pill */}
          {!isOffline && (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: 'rgba(15, 23, 42, 0.78)',
              borderWidth: 1,
              borderColor: 'rgba(52, 211, 153, 0.45)',
              paddingVertical: 5,
              paddingHorizontal: 13,
              borderRadius: 16,
              gap: 6,
              marginTop: 12,
              shadowColor: '#34D399',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.3,
              shadowRadius: 3,
              elevation: 4,
            }}>
              <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#34D399' }} />
              <Text style={{ color: '#34D399', fontSize: 12.5, fontWeight: '700', letterSpacing: 0.3 }}>
                AI Ready • Snap a flower
              </Text>
            </View>
          )}

          {/* Live Framing Reminder */}
          <Text style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: 12, marginTop: 8, fontWeight: '600', textShadowColor: 'rgba(0,0,0,0.85)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 3, textAlign: 'center', paddingHorizontal: 16 }}>
            Frame flower blossom • 4–6 inches close-up
          </Text>
          
          {/* Offline Warning Notice */}
          {isOffline && (
            <View style={{
              marginTop: 16,
              paddingVertical: 6,
              paddingHorizontal: 14,
              borderRadius: 16,
              backgroundColor: 'rgba(217, 119, 6, 0.95)',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 8,
            }}>
              <Text style={{ fontSize: 13 }}>⚠️</Text>
              <Text style={{ color: '#ffffff', fontSize: 12, fontWeight: '700' }}>No Internet • Snaps Save to Gallery</Text>
            </View>
          )}

          {/* Pending Offline Flower Available to Match */}
          {!isOffline && pendingOfflineFlower && onIdentifyPendingFlower && (
            <TouchableOpacity
              onPress={onIdentifyPendingFlower}
              disabled={isProcessing}
              activeOpacity={0.8}
              style={{
                marginTop: 14,
                paddingVertical: 7,
                paddingHorizontal: 15,
                borderRadius: 18,
                backgroundColor: 'rgba(16, 185, 129, 0.95)',
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                borderWidth: 1.5,
                borderColor: '#6ee7b7',
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.35,
                shadowRadius: 4,
                elevation: 5,
              }}
            >
              <Text style={{ fontSize: 13 }}>🌸</Text>
              <Text style={{ color: '#ffffff', fontSize: 12.5, fontWeight: '700' }}>
                Offline Flower Ready • Tap to Match
              </Text>
              <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '900' }}>→</Text>
            </TouchableOpacity>
          )}

          {/* Floating Toast Notification when saved offline */}
          {offlineNotice && (
            <View style={{
              position: 'absolute',
              bottom: 24,
              backgroundColor: 'rgba(16, 185, 129, 0.95)',
              paddingVertical: 10,
              paddingHorizontal: 20,
              borderRadius: 22,
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.35,
              shadowRadius: 6,
              elevation: 8,
              zIndex: 60,
            }}>
              <Text style={{ color: '#ffffff', fontSize: 13, fontWeight: '800', textAlign: 'center' }}>
                {offlineNotice}
              </Text>
            </View>
          )}
        </View>

        {/* Quick Snapping Tips Modal */}
        <Modal
          visible={showGuide}
          transparent={true}
          animationType="fade"
          onRequestClose={handleDismissGuide}
        >
          <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', alignItems: 'center', padding: 24 }}>
            <View style={{ width: '100%', maxWidth: 340, backgroundColor: '#1F2937', borderRadius: 24, padding: 22, borderWidth: 1, borderColor: '#374151', shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.5, shadowRadius: 10, elevation: 10, position: 'relative' }}>
              
              {/* Top-right close button */}
              <TouchableOpacity
                style={{
                  position: 'absolute',
                  top: 14,
                  right: 14,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: 'rgba(255, 255, 255, 0.12)',
                  justifyContent: 'center',
                  alignItems: 'center',
                  zIndex: 10,
                }}
                onPress={handleDismissGuide}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                activeOpacity={0.7}
              >
                <Text style={{ color: 'rgba(255, 255, 255, 0.75)', fontSize: 13, fontWeight: '700' }}>✕</Text>
              </TouchableOpacity>

              <Text style={{ color: '#FDE047', fontSize: 18, fontWeight: '800', textAlign: 'center', marginBottom: 4, paddingHorizontal: 24 }}>
                How to snap a flower
              </Text>
              <Text style={{ color: 'rgba(255, 255, 255, 0.75)', fontSize: 12, textAlign: 'center', marginBottom: 14, lineHeight: 16 }}>
                The AI will return 3 or 5 images. For these to be accurate follow these:
              </Text>

              <View style={{ gap: 10, marginBottom: 18 }}>
                {/* 1. Framing */}
                <View>
                  <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700', marginBottom: 4 }}>
                    1. Framing
                  </Text>
                  <View style={{ gap: 3, paddingLeft: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        <Text style={{ fontWeight: '700', color: '#FFFFFF' }}>Flat or open flowers: </Text>
                        snap the face from front or top
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        <Text style={{ fontWeight: '700', color: '#FFFFFF' }}>Trumpet or deep cup flowers: </Text>
                        snap at a slight angle
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        <Text style={{ fontWeight: '700', color: '#FFFFFF' }}>Upright flower stalks: </Text>
                        snap from the side
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        Include leaves in view
                      </Text>
                    </View>
                  </View>
                </View>

                {/* 2. Distance */}
                <View>
                  <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700', marginBottom: 4 }}>
                    2. Distance
                  </Text>
                  <View style={{ gap: 3, paddingLeft: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        4 to 6 inches
                      </Text>
                    </View>
                  </View>
                </View>

                {/* 3. Lighting */}
                <View>
                  <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700', marginBottom: 4 }}>
                    3. Lighting
                  </Text>
                  <View style={{ gap: 3, paddingLeft: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        Avoid harsh glare
                      </Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        Use flashlight in shade/dark
                      </Text>
                    </View>
                  </View>
                </View>

                {/* 4. Connectivity */}
                <View>
                  <Text style={{ color: '#FFFFFF', fontSize: 13.5, fontWeight: '700', marginBottom: 4 }}>
                    4. Internet Connection
                  </Text>
                  <View style={{ gap: 3, paddingLeft: 6 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
                      <Text style={{ color: '#4FD1C5', fontSize: 13, lineHeight: 17 }}>•</Text>
                      <Text style={{ color: '#E5E7EB', fontSize: 12.5, flex: 1, lineHeight: 17 }}>
                        Active Wi-Fi or mobile data is required for AI identification
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Start Snapping Action Button */}
              <TouchableOpacity
                style={{
                  backgroundColor: '#4FD1C5',
                  paddingVertical: 12,
                  borderRadius: 14,
                  alignItems: 'center',
                  marginBottom: 14,
                }}
                onPress={handleDismissGuide}
              >
                <Text style={{ color: '#111827', fontSize: 15, fontWeight: '800' }}>
                  🌸 Start Snapping
                </Text>
              </TouchableOpacity>

              {/* Don't show again toggle */}
              <TouchableOpacity
                style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 4 }}
                onPress={() => setDontShowAgain(!dontShowAgain)}
              >
                <View style={{ width: 18, height: 18, borderRadius: 4, borderWidth: 1.5, borderColor: dontShowAgain ? '#4FD1C5' : '#6B7280', backgroundColor: dontShowAgain ? '#4FD1C5' : 'transparent', justifyContent: 'center', alignItems: 'center' }}>
                  {dontShowAgain && <Text style={{ color: '#111827', fontSize: 11, fontWeight: '900' }}>✓</Text>}
                </View>
                <Text style={{ color: '#9CA3AF', fontSize: 12, fontWeight: '500' }}>
                  Don't show this again
                </Text>
              </TouchableOpacity>

            </View>
          </View>
        </Modal>
      </View>
      <View style={{ flex: 1, backgroundColor: '#134e4a', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 28 }}>
        {/* Gallery Picker Button */}
        <TouchableOpacity
          style={{
            minWidth: 80,
            height: 44,
            paddingHorizontal: 16,
            borderRadius: 22,
            backgroundColor: 'rgba(255, 255, 255, 0.18)',
            borderWidth: 1.5,
            borderColor: 'rgba(255, 255, 255, 0.45)',
            justifyContent: 'center',
            alignItems: 'center',
            position: 'relative',
          }}
          onPress={onPickFromGallery}
          disabled={isProcessing}
          activeOpacity={0.7}
        >
          <Text style={{ color: '#ffffff', fontSize: 13.5, fontWeight: '700', letterSpacing: 0.4 }}>Gallery</Text>
          {pendingOfflineFlower && (
            <View style={{
              position: 'absolute',
              top: -3,
              right: -3,
              backgroundColor: '#10b981',
              borderRadius: 7,
              width: 14,
              height: 14,
              borderWidth: 1.5,
              borderColor: '#ffffff',
            }} />
          )}
        </TouchableOpacity>

        {/* Main Camera Shutter Button */}
        <View style={{ alignItems: 'center', justifyContent: 'center' }}>
          <TouchableOpacity 
            style={{ width: 76, height: 76, borderRadius: 38, borderWidth: 4, borderColor: '#ffffff', justifyContent: 'center', alignItems: 'center' }} 
            onPress={onCapture} 
            disabled={isProcessing}
          >
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: isOffline ? '#d97706' : '#e53e3e' }} />
          </TouchableOpacity>
        </View>

        {/* Right side spacer / Web File Upload */}
        <View style={{ minWidth: 80, height: 44, justifyContent: 'center', alignItems: 'center' }}>
          {Platform.OS === 'web' && (
            <label style={{ backgroundColor: 'rgba(255, 255, 255, 0.18)', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 20, cursor: 'pointer', color: '#ffffff', fontSize: 12, fontWeight: '700', display: 'flex', alignItems: 'center', gap: 4 }}>
              📁 Files
              <input type="file" accept="image/*" style={{ display: 'none' }} onChange={onWebFileUpload} />
            </label>
          )}
        </View>
      </View>
    </View>
  );
}
