import { StyleSheet, Platform } from 'react-native';
import { platformTheme } from './theme/platformTheme.js';

export const styles = StyleSheet.create({
  outerWebContainer: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  phoneWrapper: {
    flex: 1,
    width: '100%',
    maxWidth: 440,
    overflow: 'hidden',
    alignSelf: 'center',
  },
  container: {
    flex: 1,
    width: '100%',
  },
  cardContainer: {
    flex: 1,
    width: '100%',
    paddingBottom: 0,
  },
  staticTopBar: {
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
    backgroundColor: '#134e4a',
  },
  btnBack: {
    minWidth: Platform.OS === 'android' ? 68 : 84,
    paddingVertical: Platform.OS === 'android' ? 0 : 4,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  btnBackText: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 38 : 24,
    fontWeight: Platform.OS === 'android' ? 'bold' : '800',
    lineHeight: Platform.OS === 'android' ? 42 : undefined,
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
    fontSize: Platform.OS === 'android' ? 15 : 13,
    fontWeight: '600',
    includeFontPadding: false,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#ffffff',
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
    includeFontPadding: false,
  },
  btnRetry: {
    marginTop: 24,
    backgroundColor: '#1a202c',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 10,
  },
});
