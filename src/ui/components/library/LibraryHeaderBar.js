import React from 'react';
import { View, Text, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { styles } from './librarySearchStyles';
import AttributeFilterBadges from './AttributeFilterBadges';

const getColorDot = (colorName) => {
  if (!colorName) return '#FFFFFF';
  const c = colorName.toLowerCase();
  if (c.includes('white') || c.includes('cream') || c.includes('ivory')) return '#FFFFFF';
  if (c.includes('yellow') || c.includes('gold')) return '#FACC15';
  if (c.includes('orange')) return '#FB923C';
  if (c.includes('red') || c.includes('maroon')) return '#EF4444';
  if (c.includes('pink') || c.includes('rose')) return '#F472B6';
  if (c.includes('purple') || c.includes('violet') || c.includes('lavender') || c.includes('magenta') || c.includes('mauve')) return '#A855F7';
  if (c.includes('blue')) return '#38BDF8';
  if (c.includes('green')) return '#4ADE80';
  return '#FFD700';
};

export default function LibraryHeaderBar({
  onBackPress,
  onGoHome,
  topSectionTitle,
  dashboardMode,
  activeColor = null,
  totalFlowers = null,
  countLabel = 'Total Flowers',
  exploreView = null,
  isAttributeFilterApplied = false,
  selectedAttributes = null,
  isGenusInternetMode = false,
  onToggleGenusInternetMode = null
}) {
  return (
    <>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={() => {
            Keyboard.dismiss();
            onBackPress();
          }} 
          style={styles.btnBack}
          activeOpacity={0.7}
        >
          <Text style={styles.btnBackText}>←</Text>
        </TouchableOpacity>
        <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
          <View style={{ flex: 1, justifyContent: 'center' }}>
            <Text 
              style={[
                styles.headerTopTitle, 
                dashboardMode === 'themes' && styles.themesHeaderTitle,
                (topSectionTitle === 'Common flowers' || topSectionTitle === 'Common Flower') && styles.commonFlowersHeaderTitle
              ]} 
              numberOfLines={1}
            >
              {topSectionTitle}
            </Text>
          </View>
        </TouchableWithoutFeedback>
        <TouchableOpacity 
          onPress={() => {
            Keyboard.dismiss();
            onGoHome();
          }} 
          style={styles.btnHome}
          activeOpacity={0.7}
        >
          <Text style={styles.btnHomeText}>🏠 Home</Text>
        </TouchableOpacity>
      </View>

      {dashboardMode !== 'themes' && (
        <View style={styles.titleWrapper}>
          <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
            <View>
              <Text style={styles.mainStaticTitle}>
                Mother's Flower Message
              </Text>
            </View>
          </TouchableWithoutFeedback>
          {exploreView === 'attributes' && isAttributeFilterApplied ? (
            <AttributeFilterBadges
              selectedAttributes={selectedAttributes}
              count={totalFlowers ?? 0}
              containerStyle={styles.attributeHeaderBadges}
            />
          ) : (
            totalFlowers !== null && totalFlowers !== undefined && (
              <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
                <View style={styles.staticMetaRow}>
                  {activeColor ? (
                    <View style={styles.staticColorBadge}>
                      <View style={[styles.colorDot, { backgroundColor: getColorDot(activeColor) }]} />
                      <Text style={styles.staticColorText}>Color: {activeColor}</Text>
                    </View>
                  ) : null}
                  {activeColor ? <Text style={styles.staticMetaDivider}>•</Text> : null}
                  <View style={styles.staticCountBadge}>
                    <Text style={styles.staticCountText}>
                      {countLabel.startsWith('Total Genus')
                        ? `${countLabel} - ${totalFlowers}`
                        : `${countLabel}: ${totalFlowers}`}
                    </Text>
                  </View>

                  {exploreView === 'genus' && countLabel.startsWith('Total Genus') && onToggleGenusInternetMode && (
                    <TouchableOpacity
                      style={[
                        styles.genusInternetToggleBtn,
                        isGenusInternetMode && styles.genusInternetToggleBtnActive
                      ]}
                      onPress={onToggleGenusInternetMode}
                      activeOpacity={0.7}
                    >
                      <Text
                        style={[
                          styles.genusInternetToggleText,
                          isGenusInternetMode && styles.genusInternetToggleTextActive
                        ]}
                      >
                        {isGenusInternetMode ? '🌐 Web Mode: ON' : '🌐 Web Mode: OFF'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              </TouchableWithoutFeedback>
            )
          )}
        </View>
      )}
    </>
  );
}
