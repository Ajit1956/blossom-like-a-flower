import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import FlowerDetailCard from '../FlowerDetailCard.js';
import ViewDetailsModal from '../ViewDetailsModal.js';
import CommonNamesModal from '../CommonNamesModal.js';
import VarietiesModal from '../VarietiesModal.js';
import ErrorBoundary from '../ErrorBoundary.js';
import { styles } from '../../appStyles.js';

export default function NavStackView({
  navStack,
  database,
  onPopScreen,
  onPushScreen,
  onGoHome,
}) {
  if (!navStack || navStack.length === 0) return null;

  return (
    <View style={[styles.cardContainer, { backgroundColor: '#134e4a' }]}>
      {/* Static top bar matching home screen: Back on left, Home on right */}
      <View style={styles.staticTopBar}>
        <TouchableOpacity onPress={onPopScreen} style={styles.btnBack}>
          <Text style={styles.btnBackText}>←</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={onGoHome} style={styles.btnHome}>
          <Text style={styles.btnHomeText}>🏠 Home</Text>
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1 }}>
        {navStack.map((screenItem, index) => {
          if (index !== navStack.length - 1) return null;
          return (
            <View key={index} style={StyleSheet.absoluteFill}>
              <ErrorBoundary onReset={onPopScreen} fallbackButtonText="← Back">
                {screenItem.type === 'FLOWER' && (
                  <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 6, paddingBottom: 16 }}>
                    <FlowerDetailCard 
                      flower={screenItem.params.flower} 
                      photoUri={screenItem.params.photoUri} 
                      database={database}
                      onPushScreen={onPushScreen}
                      isFromVariety={screenItem.params.isFromVariety}
                      isFlowerOfTheDay={screenItem.params.isFlowerOfTheDay}
                    />
                  </View>
                )}
                {screenItem.type === 'DETAILS' && (
                  <ViewDetailsModal 
                    flower={screenItem.params.flower}
                    database={screenItem.params.database}
                    isFromVariety={screenItem.params.isFromVariety}
                    onPushScreen={onPushScreen}
                    onPopScreen={onPopScreen}
                    onGoHome={onGoHome}
                  />
                )}
                {screenItem.type === 'COMMON_NAMES' && (
                  <CommonNamesModal 
                    visible={true}
                    onClose={onPopScreen}
                    onGoHome={onGoHome}
                    flower={screenItem.params.flower}
                    isCommonFlower={screenItem.params.isCommonFlower}
                    hasRegionalNames={screenItem.params.hasRegionalNames}
                    localMatch={screenItem.params.localMatch}
                  />
                )}
                {screenItem.type === 'VARIETIES' && (
                  <VarietiesModal 
                    varieties={screenItem.params.varieties}
                    onPushScreen={onPushScreen}
                    onPopScreen={onPopScreen}
                    onGoHome={onGoHome}
                  />
                )}
              </ErrorBoundary>
            </View>
          );
        })}
      </View>
    </View>
  );
}
