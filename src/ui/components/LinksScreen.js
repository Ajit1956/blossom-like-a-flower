import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Linking, ScrollView, Platform } from 'react-native';
import { platformTheme } from '../theme/platformTheme.js';

const links = [
  {
    title: 'Flowers',
    tagline: 'Spiritual significance given by the Mother',
    url: 'https://motherandsriaurobindo.in/The-Mother/spiritual-significance-of-flowers/'
  },
  {
    title: 'Blossom like a Flower',
    tagline: 'Blogspot',
    url: 'https://blossomlikeaflower.blogspot.com'
  },
  {
    title: 'Flower Song',
    tagline: null,
    url: 'https://flowersong.in/messages-of-the-flowers/'
  }
];

export default function LinksScreen({ onGoHome }) {
  const openLink = (url) => {
    Linking.openURL(url).catch(err => console.error("Failed to open URL:", err));
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={onGoHome} 
          style={styles.btnBack}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.btnBackText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Resources & Links</Text>
        <TouchableOpacity 
          onPress={onGoHome} 
          style={styles.btnHome}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={styles.btnHomeText}>🏠 Home</Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageDescription}>
          Explore these external resources to learn more about the spiritual significance of flowers as given by The Mother.
        </Text>

        {links.map((link, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.card} 
            onPress={() => openLink(link.url)}
            activeOpacity={0.75}
          >
            <View style={styles.cardTextWrapper}>
              <Text style={styles.cardTitle}>{link.title}</Text>
              {link.tagline ? (
                <Text style={styles.cardTagline}>{link.tagline}</Text>
              ) : null}
            </View>
            <Text style={styles.cardArrow}>→</Text>
          </TouchableOpacity>
        ))}

        {Platform.OS === 'android' && (
          <View style={styles.versionContainer}>
            <Text style={styles.versionText}>Blossom Like a Flower APK v1.1.21</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#134e4a' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: platformTheme.topBar.height,
    paddingHorizontal: platformTheme.topBar.paddingHorizontal,
    marginTop: platformTheme.topBar.marginTop,
    marginBottom: 8,
    paddingBottom: platformTheme.topBar.paddingBottom,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.12)',
  },
  btnBack: { 
    minWidth: Platform.OS === 'android' ? 68 : 84, 
    paddingVertical: Platform.OS === 'android' ? 0 : 4, 
    height: '100%', 
    justifyContent: 'center', 
    alignItems: 'flex-start' 
  },
  btnBackText: { 
    color: '#ffffff', 
    fontSize: Platform.OS === 'android' ? 38 : 24, 
    fontWeight: Platform.OS === 'android' ? 'bold' : '800', 
    lineHeight: Platform.OS === 'android' ? 42 : undefined 
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 18.5 : 16,
    fontWeight: '700',
    flex: 1,
    textAlign: 'center',
    includeFontPadding: false,
  },
  btnHome: {
    minWidth: 84,
    paddingVertical: 5,
    paddingHorizontal: 10,
    marginRight: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnHomeText: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 15.5 : 14,
    fontWeight: '600',
    includeFontPadding: false,
  },
  content: {
    padding: 20,
    paddingTop: 12,
  },
  pageDescription: {
    color: '#a0aec0',
    fontSize: Platform.OS === 'android' ? 16.5 : 15,
    lineHeight: Platform.OS === 'android' ? 24 : 22,
    marginBottom: 20,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#2d3748',
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 18,
    marginBottom: 14,
    borderLeftWidth: 4,
    borderLeftColor: '#38BDF8',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTextWrapper: {
    flex: 1,
    paddingRight: 8,
  },
  cardTitle: {
    color: '#FFD700',
    fontSize: Platform.OS === 'android' ? 20 : 18,
    fontWeight: '700',
    lineHeight: Platform.OS === 'android' ? 26 : 24,
    includeFontPadding: false,
  },
  cardTagline: {
    color: '#38BDF8',
    fontSize: Platform.OS === 'android' ? 18.5 : 16.5,
    fontWeight: '600',
    marginTop: 4,
    lineHeight: Platform.OS === 'android' ? 24 : 22,
    includeFontPadding: false,
  },
  cardArrow: {
    color: '#38BDF8',
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 12,
  },
  versionContainer: {
    marginTop: 24,
    marginBottom: 16,
    alignItems: 'center',
  },
  versionText: {
    color: 'rgba(255, 255, 255, 0.45)',
    fontSize: 12,
    letterSpacing: 0.8,
  },
});
