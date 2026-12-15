import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { getFlowerImageSources } from '../FlowerImage.js';
import FlowerResultCard from '../FlowerResultCard.js';
import ZoomableImage from '../ZoomableImage.js';
import FlowerImageSlider from '../FlowerImageSlider.js';

export default function CameraResultView({
  image,
  loading,
  analysisError,
  noMatchState,
  selectedFlowerCard,
  confirmedFlower,
  database,
  topLayout,
  setTopLayout,
  bottomLayout,
  setBottomLayout,
  onReset,
  onConfirmMatch,
  onClearConfirmed,
  onPushScreen,
}) {
  const [isExpandedZoomed, setIsExpandedZoomed] = useState(false);

  useEffect(() => {
    setIsExpandedZoomed(false);
  }, [confirmedFlower?.id]);

  const confirmedImageSources = confirmedFlower ? getFlowerImageSources(confirmedFlower) : null;

  return (
    <View style={{ flex: 1, backgroundColor: '#111827', paddingHorizontal: 12, paddingTop: 8, paddingBottom: 10 }}>
      {/* Top Half: Snapped Photo with Golden Yellow Border */}
      <View 
        style={{ 
          flex: 1, 
          position: 'relative', 
          overflow: 'hidden',
          borderRadius: 16,
          borderWidth: 2.5,
          borderColor: '#FFD700',
          marginBottom: 10,
          backgroundColor: '#1f2937',
        }}
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (width > 50 && height > 50) setTopLayout({ width, height });
        }}
      >
        <ZoomableImage 
          key={`snapped_${image}`}
          source={{ uri: image }} 
          width={topLayout.width} 
          height={topLayout.height} 
          borderRadius={13}
          contentFit="cover" 
        />
      </View>
      
      {/* Bottom Half: Candidates or Expanded Selected Match */}
      <View style={{ flex: 1, justifyContent: 'center' }}>
        {loading && (
          <View style={{ padding: 24, alignItems: 'center' }}>
            <ActivityIndicator size="large" color="#4FD1C5" />
            <Text style={{ color: '#a0aec0', marginTop: 12, fontSize: 14, fontWeight: '500' }}>Identifying flower...</Text>
          </View>
        )}
        {!loading && analysisError && (
          <View style={{ padding: 24, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            <Text style={{ color: '#ef4444', fontSize: 18, fontWeight: '700', marginBottom: 6, textAlign: 'center' }}>Analysis Error</Text>
            <Text style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', marginBottom: 20, paddingHorizontal: 16 }}>Unable to connect to Cloud AI. Please check your internet connection and tap Retake Photo to try again.</Text>
            <TouchableOpacity 
              style={{ backgroundColor: '#4FD1C5', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 10 }}
              onPress={onReset}
            >
              <Text style={{ color: '#1a202c', fontWeight: '700', fontSize: 14 }}>Retake Photo</Text>
            </TouchableOpacity>
          </View>
        )}
        {!loading && noMatchState && (
          <View style={{ padding: 24, alignItems: 'center', justifyContent: 'center', flex: 1 }}>
            <View style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(239, 68, 68, 0.15)', justifyContent: 'center', alignItems: 'center', marginBottom: 12, borderWidth: 1, borderColor: 'rgba(239, 68, 68, 0.4)' }}>
              <Text style={{ color: '#ef4444', fontSize: 24, fontWeight: 'bold' }}>✕</Text>
            </View>
            <Text style={{ color: '#ffffff', fontSize: 18, fontWeight: '700', marginBottom: 6, textAlign: 'center' }}>Flower not in the list.</Text>
            <Text style={{ color: '#9ca3af', fontSize: 13, textAlign: 'center', marginBottom: 20, paddingHorizontal: 16, lineHeight: 18 }}>The AI analyzed your photo and determined this flower is not in the 898 cataloged flowers.</Text>
            <TouchableOpacity 
              style={{ backgroundColor: '#4FD1C5', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 10 }}
              onPress={onReset}
            >
              <Text style={{ color: '#1a202c', fontWeight: '700', fontSize: 14 }}>Retake Photo</Text>
            </TouchableOpacity>
          </View>
        )}
        {!loading && selectedFlowerCard && !confirmedFlower && !noMatchState && (
          <View style={{ paddingLeft: 4, paddingVertical: 8, flex: 1, justifyContent: 'center' }}>
            <FlowerResultCard 
              flower={selectedFlowerCard} 
              database={database} 
              onConfirmMatch={onConfirmMatch}
            />
          </View>
        )}
        {!loading && confirmedFlower && (
          <View 
            style={{ 
              flex: 1, 
              position: 'relative', 
              overflow: 'hidden',
              borderRadius: 16,
              borderWidth: 2.5,
              borderColor: '#FFD700',
              backgroundColor: '#1f2937',
            }}
            onLayout={(e) => {
              const { width, height } = e.nativeEvent.layout;
              if (width > 50 && height > 50) setBottomLayout({ width, height });
            }}
          >
            <FlowerImageSlider 
              key={`confirmed_${confirmedFlower?.id}`}
              flower={confirmedFlower}
              width={bottomLayout.width} 
              height={bottomLayout.height} 
              borderRadius={13} 
              contentFit="cover" 
              allowZoom={true}
              indicatorBottom={78}
              onZoomChange={setIsExpandedZoomed}
            />
            <View 
              pointerEvents="box-none"
              style={{ 
                position: 'absolute', 
                bottom: 20, 
                left: 0, 
                right: 0, 
                flexDirection: 'row', 
                justifyContent: 'center', 
                alignItems: 'center', 
                gap: 12,
                zIndex: 20,
                opacity: isExpandedZoomed ? 0.35 : 1,
              }}
            >
              <TouchableOpacity 
                style={{ 
                  backgroundColor: '#FDE047', 
                  paddingVertical: 12, 
                  paddingHorizontal: 22, 
                  borderRadius: 24, 
                  shadowColor: '#000', 
                  shadowOffset: { width: 0, height: 4 }, 
                  shadowOpacity: 0.3, 
                  shadowRadius: 4, 
                  elevation: 6 
                }}
                onPress={() => onPushScreen && onPushScreen('FLOWER', { flower: confirmedFlower, photoUri: image, hideBackBtn: true })}
              >
                <Text style={{ color: '#1a202c', fontWeight: '800', fontSize: 15 }}>Confirm Match</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={{ 
                  backgroundColor: '#374151', 
                  paddingVertical: 12, 
                  paddingHorizontal: 22, 
                  borderRadius: 24, 
                  borderWidth: 1,
                  borderColor: '#4b5563',
                  shadowColor: '#000', 
                  shadowOffset: { width: 0, height: 4 }, 
                  shadowOpacity: 0.3, 
                  shadowRadius: 4, 
                  elevation: 6 
                }}
                onPress={onClearConfirmed}
              >
                <Text style={{ color: '#ffffff', fontWeight: '800', fontSize: 15 }}>Back</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
