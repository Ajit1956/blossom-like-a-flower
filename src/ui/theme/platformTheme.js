import { Platform } from 'react-native';

/**
 * Platform Theme Configuration
 * Centralized design tokens and UI metrics for Android, iOS (including iPhone 16e), and Web.
 * 
 * Modifying values under the 'ios' block only affects iOS devices, keeping Android 100% intact.
 * Modifying values under the 'android' block allows independent refinement of Android layouts & fonts.
 */
export const platformTheme = {
  // Top Navigation Bar (static top bar across NavStackView, LibrarySearch, etc.)
  topBar: Platform.select({
    ios: {
      height: 42,
      marginTop: 2,
      paddingHorizontal: 12,
      paddingBottom: 2,
      titleAlign: 'center',
    },
    android: {
      height: 46,
      marginTop: 2,
      paddingHorizontal: 12,
      paddingBottom: 2,
      titleAlign: 'center',
    },
    default: {
      height: 44,
      marginTop: 4,
      paddingHorizontal: 12,
      paddingBottom: 2,
      titleAlign: 'center',
    },
  }),

  // Welcome Screen UI Layout & Spacing
  welcomeScreen: Platform.select({
    ios: {
      containerPaddingTop: 16,
      containerPaddingBottom: 2,
      containerPaddingHorizontal: 12,
      contentPaddingTop: 16,
      titleSize: 26,
      titleLineHeight: 32,
      titleLetterSpacing: 0.5,
      titleMarginBottom: 36,
      titleOffsetTop: -14,
      imageWidth: '66%',
      imageHeight: 336,
      imageMarginBottom: 18,
      fotdBottomOffset: 148,
      buttonsGap: 12,
      buttonsBottomMargin: 0,
      btnPaddingVertical: 14,
      btnBorderRadius: 14,
      btnBorderWidth: 2,
      versionBottom: 4,
    },
    android: {
      containerPaddingTop: 16,
      containerPaddingBottom: 2,
      containerPaddingHorizontal: 12,
      contentPaddingTop: 22,
      titleSize: 29,
      titleLineHeight: 36,
      titleLetterSpacing: 0.5,
      titleMarginBottom: 36,
      titleOffsetTop: 6,
      imageWidth: '66%',
      imageHeight: 356,
      imageMarginBottom: 18,
      fotdBottomOffset: 148,
      buttonsGap: 12,
      buttonsBottomMargin: 0,
      btnPaddingVertical: 14,
      btnBorderRadius: 14,
      btnBorderWidth: 2,
      versionBottom: 4,
    },
    default: {
      containerPaddingTop: 16,
      containerPaddingBottom: 2,
      containerPaddingHorizontal: 12,
      contentPaddingTop: 16,
      titleSize: 26,
      titleLineHeight: 32,
      titleLetterSpacing: 0.5,
      titleMarginBottom: 36,
      titleOffsetTop: -14,
      imageWidth: '66%',
      imageHeight: 336,
      imageMarginBottom: 18,
      fotdBottomOffset: 148,
      buttonsGap: 12,
      buttonsBottomMargin: 0,
      btnPaddingVertical: 14,
      btnBorderRadius: 14,
      btnBorderWidth: 2,
      versionBottom: 4,
    },
  }),

  // Typography System (Font sizes, line heights, letter spacings)
  typography: Platform.select({
    ios: {
      welcomeBtnFontSize: 12,
      welcomeBtnLetterSpacing: 0.8,
      taglineFontSize: 16,
      taglineLineHeight: 23,
      headerTitleSize: 16,
      navBackTextSize: 24,
    },
    android: {
      welcomeBtnFontSize: 13.5,
      welcomeBtnLetterSpacing: 0.8,
      taglineFontSize: 17,
      taglineLineHeight: 24,
      headerTitleSize: 17.5,
      navBackTextSize: 29,
    },
    default: {
      welcomeBtnFontSize: 12,
      welcomeBtnLetterSpacing: 0.8,
      taglineFontSize: 16,
      taglineLineHeight: 23,
      headerTitleSize: 16,
      navBackTextSize: 24,
    },
  }),

  // Surface & Card Shadows
  cardShadow: Platform.select({
    ios: {
      shadowColor: '#000000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.18,
      shadowRadius: 5,
    },
    android: {
      elevation: 4,
    },
    default: {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    },
  }),

  // Keyboard avoidance
  keyboard: Platform.select({
    ios: {
      behavior: 'padding',
      verticalOffset: 60,
    },
    android: {
      behavior: undefined,
      verticalOffset: 0,
    },
    default: {
      behavior: undefined,
      verticalOffset: 0,
    },
  }),
};
