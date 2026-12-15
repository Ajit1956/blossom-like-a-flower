import { StyleSheet, Platform } from 'react-native';

export const gameStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#134e4a',
  },
  scrollContent: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    paddingHorizontal: 14,
    paddingTop: 17, // raised by additional 1/4mm (~1px) towards games row
    paddingBottom: 28,
  },

  // Distinctive Standout Image Frame (Prominent Gold Gallery Frame)
  imageFrameOuter: {
    width: '100%',
    borderRadius: 18,
    padding: 3.5,
    backgroundColor: 'rgba(212, 175, 55, 0.22)',
    borderWidth: 2.5,
    borderColor: '#D4AF37',
    marginBottom: 13, // increased gap below image by 1/4mm (~1px)
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.45,
        shadowRadius: 10,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: '0 4px 18px rgba(0, 0, 0, 0.4), 0 0 14px rgba(212, 175, 55, 0.3)',
      },
    }),
  },
  imageInnerContainer: {
    width: '100%',
    aspectRatio: 362 / 230,
    maxHeight: 280,
    borderRadius: 13,
    overflow: 'hidden',
    backgroundColor: '#06211f',
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.55)',
  },
  flowerImage: {
    width: '100%',
    height: '100%',
  },

  // Options List
  optionsContainer: {
    gap: 9,
    marginBottom: 12,
  },
  optionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 13,
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    minHeight: 52,
  },
  optionLetterCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 11,
  },
  optionLetterText: {
    color: '#F5E8C7',
    fontSize: 13,
    fontWeight: '700',
  },
  optionNameText: {
    flex: 1,
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 18 : 16,
    fontWeight: '600',
    lineHeight: Platform.OS === 'android' ? 23 : 21,
  },

  // State Variations
  optionCorrect: {
    backgroundColor: 'rgba(16, 185, 129, 0.22)',
    borderColor: '#10B981',
  },
  optionIncorrect: {
    backgroundColor: 'rgba(239, 68, 68, 0.22)',
    borderColor: '#EF4444',
  },

  // Significance Box (Clean grey card with NO green side line)
  significanceBox: {
    backgroundColor: '#374151', // refined medium grey
    borderRadius: 12,
    padding: 13,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
      web: {
        boxShadow: '0 3px 10px rgba(0,0,0,0.3)',
      },
    }),
  },
  mothersNameTitle: {
    color: '#FFD700', // true golden yellow
    fontSize: Platform.OS === 'android' ? 19 : 18.5,
    fontWeight: '700',
    letterSpacing: 0.3,
    lineHeight: 25,
    marginBottom: 4,
    includeFontPadding: false,
  },
  botanicalSubTitle: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: Platform.OS === 'android' ? 14 : 13.5,
    fontStyle: 'italic',
    marginBottom: 6,
    lineHeight: 19,
    includeFontPadding: false,
  },
  significanceText: {
    color: '#38BDF8', // flower card sky blue
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '600',
    fontStyle: 'italic',
    lineHeight: Platform.OS === 'android' ? 21 : 20,
    includeFontPadding: false,
  },

  // Two-Row Equal-Sized Controls Grid
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  equalBox: {
    flex: 1,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 10,
  },

  // Row 1 Buttons: Explore & Next Flower
  exploreBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  exploreBtnText: {
    color: '#FDE047',
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '700',
  },
  nextBtn: {
    backgroundColor: '#10B981',
    ...Platform.select({
      ios: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.35,
        shadowRadius: 3,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  nextBtnText: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },

  // Row 2 Boxes: Session Score & My Progress (Row 1), Reset Icon (Row 2)
  scoreBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  scoreBoxText: {
    color: '#F5E8C7',
    fontSize: Platform.OS === 'android' ? 15 : 13,
    fontWeight: '800',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  resetBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  resetBtnText: {
    color: '#cbd5e0',
    fontSize: Platform.OS === 'android' ? 15.5 : 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  progressBtn: {
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
  },
  progressBtnText: {
    color: '#34D399',
    fontSize: Platform.OS === 'android' ? 15.5 : 13.5,
    fontWeight: '800',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  resetRowCenter: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  resetCircleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.09)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  resetCircleIcon: {
    color: '#cbd5e0',
    fontSize: 22,
    fontWeight: '700',
    marginTop: -2,
  },

  // Completion / Game Summary Card
  completionCard: {
    backgroundColor: '#0c3532',
    borderRadius: 20,
    paddingVertical: 18,
    paddingHorizontal: 20,
    borderWidth: 2,
    borderColor: '#D4AF37',
    alignItems: 'center',
    marginVertical: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.4,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5), 0 0 16px rgba(212, 175, 55, 0.3)',
      },
    }),
  },
  completionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 4,
  },
  completionHeaderIcon: {
    fontSize: 22,
  },
  completionIcon: {
    fontSize: 44,
    marginBottom: 8,
  },
  completionTitle: {
    color: '#F5E8C7',
    fontSize: 20,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  completionScoreBadge: {
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    paddingVertical: 5,
    paddingHorizontal: 16,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    marginVertical: 10,
  },
  completionScoreText: {
    color: '#F5E8C7',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  completionMessage: {
    color: '#ffffff',
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 18,
    paddingHorizontal: 6,
  },
  completionActions: {
    width: '100%',
    gap: 10,
  },
  playAgainButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  playAgainButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  homeButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  homeButtonText: {
    color: '#F5E8C7',
    fontSize: 13,
    fontWeight: '600',
  },

  // Loading state
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    color: '#F5E8C7',
    fontSize: 15,
    marginTop: 12,
  },

  // Level Selector Header Bar
  levelSelectorWrapper: {
    marginBottom: 19, // lowers first element below level row by 1/4mm (~1px)
  },
  levelSelectorScroll: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  levelPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 11,
    borderRadius: 18,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    gap: 5,
  },
  levelPillActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.22)',
    borderColor: '#D4AF37',
  },
  levelPillLocked: {
    opacity: 0.45,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  levelPillBadge: {
    fontSize: 14,
  },
  levelPillText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: '700',
  },
  levelPillTextActive: {
    color: '#FDE047',
  },
  levelPillLockIcon: {
    fontSize: 10,
    marginLeft: 2,
  },

  // In-Game Progress & Level Subheader
  inGameHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  activeLevelTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  activeLevelTagText: {
    color: '#F5E8C7',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  questionCounterPill: {
    backgroundColor: 'rgba(212, 175, 55, 0.18)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  questionCounterText: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tierMasteryPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
  },
  tierMasteryPillText: {
    color: '#34D399',
    fontSize: 11,
    fontWeight: '700',
  },

  // Tier Progress Card (Summary & In-Game)
  tierProgressCard: {
    width: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    marginBottom: 14,
  },
  tierProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  tierProgressTitle: {
    color: '#F5E8C7',
    fontSize: 15,
    fontWeight: '800',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  tierProgressCount: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '800',
  },
  tierProgressBarOuter: {
    width: '100%',
    height: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 5,
    overflow: 'hidden',
    marginBottom: 8,
  },
  tierProgressBarInner: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 5,
  },
  // New Line Gauge Styles for Session Summary
  gaugeContainer: {
    width: '100%',
    marginVertical: 6,
  },
  gaugeTrackWrapper: {
    width: '100%',
    height: 26,
    justifyContent: 'center',
    position: 'relative',
  },
  gaugeTrackOuter: {
    width: '100%',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  gaugeTrackInner: {
    height: '100%',
    backgroundColor: '#10B981',
    borderRadius: 4,
  },
  gaugeIndicatorPill: {
    position: 'absolute',
    top: 1,
    width: 28,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#10B981',
    borderWidth: 2,
    borderColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      ios: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.5,
        shadowRadius: 3,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 2px 6px rgba(16, 185, 129, 0.5)',
      },
    }),
  },
  gaugeIndicatorText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  gaugeLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingHorizontal: 2,
  },
  gaugeEndpointLabel: {
    color: 'rgba(255, 255, 255, 0.7)',
    fontSize: 12,
    fontWeight: '700',
  },
  tierProgressSub: {
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: 13,
    lineHeight: 18,
    marginTop: 8,
    textAlign: 'center',
  },

  // Milestone / Tier Unlock Banner
  unlockBanner: {
    width: '100%',
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#10B981',
    padding: 12,
    alignItems: 'center',
    marginBottom: 14,
    ...Platform.select({
      ios: {
        shadowColor: '#10B981',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)',
      },
    }),
  },
  unlockBannerTitle: {
    color: '#34D399',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
    marginBottom: 2,
  },
  unlockBannerSub: {
    color: '#ffffff',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  advanceLevelBtn: {
    marginTop: 8,
    backgroundColor: '#10B981',
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  advanceLevelBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },

  // Summary Lists: Mastered and Review
  summaryGroupContainer: {
    width: '100%',
    marginBottom: 16,
    gap: 12,
  },
  summaryGroupCard: {
    width: '100%',
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  summaryGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  summaryGroupIcon: {
    fontSize: 16,
  },
  summaryGroupTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  masteredTitleColor: {
    color: '#34D399',
  },
  reviewTitleColor: {
    color: '#F87171',
  },
  summaryFlowerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  summaryFlowerThumb: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#06211f',
    marginRight: 10,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
  },
  summaryFlowerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  summaryFlowerName: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 17,
  },
  summaryFlowerSub: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 11,
    fontStyle: 'italic',
    lineHeight: 15,
  },
  summaryExploreSmallBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  summaryExploreSmallText: {
    color: '#FDE047',
    fontSize: 11,
    fontWeight: '700',
  },

  // Game Mode Switcher (Discover Screen Header)
  modeSwitcherContainer: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: '#0c3532',
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modeTabBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 7,
    paddingHorizontal: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  modeTabBtnActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderColor: '#D4AF37',
  },
  modeTabIcon: {
    fontSize: Platform.OS === 'android' ? 14.5 : 13,
  },
  modeTabBtnText: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: Platform.OS === 'android' ? 13.5 : 11.5,
    fontWeight: '700',
    textAlign: 'center',
    includeFontPadding: false,
  },
  modeTabBtnTextActive: {
    color: '#FDE047',
    fontWeight: '800',
  },

  // Mode 2: The Inner Echo Reduced Prompt Card
  innerEchoPromptCard: {
    backgroundColor: '#0c3532',
    borderRadius: 14,
    paddingVertical: 11, // reduced height by 1/2mm (~2px)
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.35,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.35), 0 0 10px rgba(212, 175, 55, 0.25)',
      },
    }),
  },
  innerEchoPromptLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginBottom: 3,
  },
  innerEchoPromptIcon: {
    fontSize: 11,
  },
  innerEchoPromptLabel: {
    color: 'rgba(245, 232, 199, 0.75)',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  innerEchoTargetName: {
    color: '#FDE047',
    fontSize: Platform.OS === 'android' ? 18.5 : 18,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.4,
    lineHeight: 24,
  },

  // Mode 2: 2x2 Square Grid (4 flowers, two in each row)
  imageGridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 13, // increased gap below images by 1/4mm (~1px)
  },
  imageGridCard: {
    width: '48.5%',
    aspectRatio: 1,
    borderRadius: 15,
    overflow: 'hidden',
    backgroundColor: '#06211f',
    borderWidth: 2.5,
    borderColor: '#D4AF37', // Highlighted gold border
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 0 12px rgba(212, 175, 55, 0.4), 0 3px 10px rgba(0, 0, 0, 0.35)',
      },
    }),
  },
  imageGridCardCorrect: {
    borderColor: '#10B981',
    borderWidth: 2.5,
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    ...Platform.select({
      ios: {
        shadowColor: '#10B981',
        shadowOpacity: 0.55,
        shadowRadius: 8,
      },
      web: {
        boxShadow: '0 0 14px rgba(16, 185, 129, 0.5)',
      },
    }),
  },
  imageGridCardIncorrect: {
    borderColor: '#EF4444',
    borderWidth: 2.5,
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
    ...Platform.select({
      ios: {
        shadowColor: '#EF4444',
        shadowOpacity: 0.55,
        shadowRadius: 8,
      },
      web: {
        boxShadow: '0 0 14px rgba(239, 68, 68, 0.5)',
      },
    }),
  },
  imageOptionPhotoSquare: {
    width: '100%',
    height: '100%',
  },
  imageOptionLetterBadgeSmall: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 3,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.6)',
      },
    }),
  },
  imageOptionLetterTextSmall: {
    color: '#F5E8C7',
    fontSize: 13,
    fontWeight: '800',
  },
  imageOptionStatusBadgeSmall: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 26,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.6,
        shadowRadius: 3,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.6)',
      },
    }),
  },
  imageOptionStatusTextSmall: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },

  // Revealed flower names breakdown below 3 squares
  revealedFlowersContainer: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    marginBottom: 12,
    gap: 6,
  },
  revealedFlowerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  revealedFlowerBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  revealedFlowerBadgeText: {
    color: '#F5E8C7',
    fontSize: 11,
    fontWeight: '700',
  },
  revealedFlowerName: {
    flex: 1,
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  revealedFlowerNameCorrect: {
    color: '#34D399',
    fontWeight: '700',
  },
  revealedFlowerNameIncorrect: {
    color: '#F87171',
    fontWeight: '600',
  },

  // Game 3: Harmonious Pairs Matrix Styles
  matrixBoardCounter: {
    alignSelf: 'center',
    marginBottom: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 3,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  matrixBoardCounterText: {
    color: '#F5E8C7',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  matrixImageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 15, // increased gap below images by 1/4mm (~1px)
  },
  matrixImageCard: {
    width: '48%',
    aspectRatio: 1.1,
    borderRadius: 14,
    overflow: 'hidden',
    backgroundColor: '#06211f',
    borderWidth: 2.5,
    borderColor: '#D4AF37', // Highlighted gold border
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.4,
        shadowRadius: 6,
      },
      android: {
        elevation: 4,
      },
      web: {
        boxShadow: '0 0 12px rgba(212, 175, 55, 0.4), 0 2px 8px rgba(0, 0, 0, 0.3)',
      },
    }),
  },
  matrixImageCardSelected: {
    borderColor: '#D4AF37',
    borderWidth: 2.5,
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    ...Platform.select({
      ios: {
        shadowColor: '#D4AF37',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.5,
        shadowRadius: 6,
      },
      android: {
        elevation: 6,
      },
      web: {
        boxShadow: '0 0 12px rgba(212, 175, 55, 0.5)',
      },
    }),
  },
  matrixImageCardMatched: {
    borderColor: '#10B981',
    borderWidth: 2.5,
    opacity: 0.85,
  },
  matrixImageCardMismatch: {
    borderColor: '#EF4444',
    borderWidth: 2.5,
  },
  matrixFlowerImage: {
    width: '100%',
    height: '100%',
  },
  matrixBadgeMatched: {
    position: 'absolute',
    top: 6,
    right: 6,
    backgroundColor: '#10B981',
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#ECFDF5',
  },
  matrixBadgeMatchedText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
  matrixBadgeSelected: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: '#D4AF37',
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
  },
  matrixBadgeSelectedText: {
    color: '#000000',
    fontSize: 11,
    fontWeight: '800',
  },
  matrixNamesContainer: {
    gap: 9,
    marginBottom: 14,
  },
  matrixNameCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderRadius: 13,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    gap: 10,
  },
  matrixNameCardSelected: {
    backgroundColor: 'rgba(212, 175, 55, 0.18)',
    borderColor: '#D4AF37',
    borderWidth: 2,
  },
  matrixNameCardMatched: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: '#10B981',
    borderWidth: 2,
    opacity: 0.85,
  },
  matrixNameCardMismatch: {
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderColor: '#EF4444',
    borderWidth: 2,
  },
  matrixNameText: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 18 : 16,
    fontWeight: '700',
    flex: 1,
  },
  matrixNameTextSelected: {
    color: '#FDE047',
  },
  matrixNameTextMatched: {
    color: '#34D399',
  },
  matrixStatusPill: {
    width: 22,
    height: 22,
    borderRadius: 11,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  matrixStatusPillMatched: {
    backgroundColor: '#10B981',
  },
  matrixStatusPillText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },

  // Game 4: Plant Type Identification Activity Styles
  plantTypeActivityPrompt: {
    fontSize: 14,
    fontWeight: '700',
    color: '#F5E8C7',
    textAlign: 'center',
    marginBottom: 10,
    letterSpacing: 0.3,
  },
  plantTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginBottom: 12,
  },
  plantTypeOptionBtn: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.16)',
    paddingVertical: 9,
    paddingHorizontal: 8,
    minHeight: 52,
  },
  plantTypeOptionSelected: {
    borderColor: '#38BDF8',
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
  },
  plantTypeOptionCorrect: {
    borderColor: '#10B981',
    backgroundColor: 'rgba(16, 185, 129, 0.22)',
  },
  plantTypeOptionIncorrect: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.22)',
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 6,
    flexShrink: 0,
  },
  radioCircleCorrect: {
    borderColor: '#10B981',
    backgroundColor: '#10B981',
  },
  radioCircleIncorrect: {
    borderColor: '#EF4444',
    backgroundColor: '#EF4444',
  },
  radioInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#38BDF8',
  },
  radioStatusSymbol: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '900',
    lineHeight: 14,
  },
  plantTypeEmoji: {
    fontSize: 16,
    marginRight: 6,
    flexShrink: 0,
  },
  plantTypeLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#F3F4F6',
    flex: 1,
    lineHeight: 16,
  },
  plantTypeBadgeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 6,
  },
  plantTypePill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  plantTypePillIcon: {
    fontSize: 14,
  },
  plantTypePillText: {
    fontSize: 13,
    fontWeight: '800',
  },

  // Game 4: Master's Utterance Active Recall Styles
  recallInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.35)',
    paddingHorizontal: 12,
    marginBottom: 8,
    minHeight: 50,
  },
  recallInputContainerFocused: {
    borderColor: '#D4AF37',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  recallTextInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '600',
    paddingVertical: 10,
  },
  recallMicButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  recallMicButtonActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.25)',
    borderColor: '#D4AF37',
  },
  recallMicButtonListening: {
    backgroundColor: '#EF4444',
    borderColor: '#FCA5A5',
    transform: [{ scale: 1.08 }],
  },
  recallMicIcon: {
    fontSize: 18,
  },
  listeningPromptWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  listeningDotPulse: {
    fontSize: 13,
    marginRight: 8,
  },
  listeningPromptText: {
    color: '#FCA5A5',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  recallVoiceHint: {
    color: 'rgba(255, 255, 255, 0.55)',
    fontSize: 11.5,
    textAlign: 'center',
    marginBottom: 10,
  },
  recallActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  recallSubmitBtn: {
    flex: 1.5,
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recallSubmitBtnDisabled: {
    backgroundColor: 'rgba(16, 185, 129, 0.35)',
    opacity: 0.6,
  },
  recallSubmitBtnText: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  utteranceModeRow: {
    width: '100%',
    marginBottom: 10,
  },
  utteranceModeBtn: {
    width: '100%',
    height: 46,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  utteranceModeBtnActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.22)',
    borderColor: '#D4AF37',
  },
  utteranceModeText: {
    color: '#cbd5e0',
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '700',
    letterSpacing: 0.3,
    textAlign: 'center',
  },
  utteranceModeTextActive: {
    color: '#FDE047',
    fontWeight: '800',
  },
  recallVoiceBar: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.35)',
    paddingHorizontal: 16,
    minHeight: 50,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  recallVoiceBarListening: {
    borderColor: '#EF4444',
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
  },
  recallVoiceBarIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  recallVoiceBarPrompt: {
    color: '#F5E8C7',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  recallSubmitArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#10B981',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  recallSubmitArrowText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '900',
  },
  recallPassBtn: {
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.38)',
  },
  recallPassBtnText: {
    color: '#FDE047',
    fontSize: Platform.OS === 'android' ? 14.5 : 14,
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  disabledPassBtn: {
    opacity: 0.35,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  disabledPassBtnText: {
    color: 'rgba(255, 255, 255, 0.35)',
  },
  recallFeedbackCard: {
    width: '100%',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  recallFeedbackCardCorrect: {
    backgroundColor: 'rgba(16, 185, 129, 0.18)',
    borderColor: '#10B981',
  },
  recallFeedbackCardIncorrect: {
    backgroundColor: 'rgba(239, 68, 68, 0.18)',
    borderColor: '#EF4444',
  },
  recallFeedbackTitle: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  recallFeedbackTitleCorrect: {
    color: '#34D399',
  },
  recallFeedbackTitleIncorrect: {
    color: '#F87171',
  },
  recallRevealedName: {
    color: '#F5E8C7',
    fontSize: Platform.OS === 'android' ? 17.5 : 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  recallRevealedBotanical: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 12,
    fontStyle: 'italic',
    marginTop: 2,
  },

  // Minimalist Signpost & Progressive Micro-batch Styles
  signpostBannerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(7, 30, 24, 0.65)',
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.25)',
  },
  signpostBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flexShrink: 1,
  },
  signpostContextText: {
    color: '#E6D7B8',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  signpostPromptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  signpostPromptPillText: {
    color: '#F5E8C7',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.2,
  },
  signpostPrimaryBtn: {
    backgroundColor: '#D4AF37',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#D4AF37',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  signpostPrimaryBtnText: {
    color: '#0F291E',
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  batchSelectorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginVertical: 6,
  },
  batchPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  batchPillActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.22)',
    borderColor: '#D4AF37',
  },
  batchPillLocked: {
    opacity: 0.4,
  },
  batchPillText: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11,
    fontWeight: '700',
  },
  batchPillTextActive: {
    color: '#F5E8C7',
    fontWeight: '800',
  },
  modeTabRecommendedDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#D4AF37',
    marginLeft: 4,
  },
});
