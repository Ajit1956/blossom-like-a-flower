import { StyleSheet, Platform } from 'react-native';

export const modalStyles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.72)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 24,
  },
  modalContainer: {
    width: '100%',
    height: '85%',
    maxHeight: '90%',
    backgroundColor: '#0c3532',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 8px 30px rgba(0, 0, 0, 0.6), 0 0 16px rgba(212, 175, 55, 0.3)',
      },
    }),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.25)',
  },
  titleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerIcon: {
    fontSize: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F5E8C7',
    letterSpacing: 0.4,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#F5E8C7',
    fontSize: 14,
    fontWeight: '700',
  },
  scrollArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 14,
    gap: 12,
  },

  // Live Round Card
  liveRoundCard: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#10B981',
    padding: 12,
    gap: 6,
  },
  liveRoundHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveRoundTitle: {
    color: '#34D399',
    fontSize: 14,
    fontWeight: '800',
  },
  liveRoundPill: {
    backgroundColor: '#10B981',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  liveRoundPillText: {
    color: '#06211f',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
  },
  liveRoundStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  liveRoundScore: {
    color: '#F5E8C7',
    fontSize: 14,
    fontWeight: '700',
  },
  liveRoundAccuracy: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '700',
  },

  // Performance Summary Card
  perfCard: {
    backgroundColor: 'rgba(212, 175, 55, 0.12)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
    padding: 12,
    gap: 6,
  },
  perfHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  perfTitle: {
    color: '#FDE047',
    fontSize: 13.5,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  perfBadge: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  perfBadgeText: {
    color: '#06211f',
    fontSize: 11,
    fontWeight: '800',
  },
  perfSubtitle: {
    color: 'rgba(245, 232, 199, 0.85)',
    fontSize: 12,
    fontWeight: '600',
  },
  perfAdvice: {
    color: '#F5E8C7',
    fontSize: 12.5,
    lineHeight: 18,
    fontStyle: 'italic',
    marginTop: 2,
  },

  // Recommendation Card
  recommendationCard: {
    backgroundColor: 'rgba(212, 175, 55, 0.16)',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    paddingVertical: 10,
    paddingHorizontal: 14,
    justifyContent: 'center',
  },
  recSingleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  recGameTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#FDE047',
    letterSpacing: 0.3,
    textAlign: 'center',
  },

  // Generic Section Card
  sectionCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.22)',
    padding: 12,
    gap: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F5E8C7',
  },
  sectionHighlight: {
    fontSize: 14,
    fontWeight: '800',
    color: '#34D399',
  },
  sectionSubNote: {
    fontSize: 11.5,
    color: 'rgba(255, 255, 255, 0.55)',
  },

  // Level Gauge
  levelNameSubtitle: {
    fontSize: 12,
    color: 'rgba(245, 232, 199, 0.75)',
  },
  gaugeTrackOuter: {
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  gaugeTrackInner: {
    height: '100%',
    backgroundColor: '#34D399',
    borderRadius: 4,
  },
  gaugeLabelsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  gaugeEndpointLabel: {
    fontSize: 10.5,
    color: 'rgba(255, 255, 255, 0.45)',
    fontWeight: '700',
  },
  levelRemainingText: {
    fontSize: 12,
    color: '#FDE047',
    fontStyle: 'italic',
    lineHeight: 16,
  },

  // Recent Sessions
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  sessionInfoCol: {
    flex: 1,
  },
  sessionGameTitle: {
    color: '#F5E8C7',
    fontSize: 13,
    fontWeight: '700',
  },
  sessionDate: {
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: 11,
    marginTop: 2,
  },
  sessionScoreCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  accBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  accBadgeHigh: {
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
  },
  accBadgeLow: {
    backgroundColor: 'rgba(248, 113, 113, 0.2)',
  },
  accBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  accBadgeTextHigh: {
    color: '#34D399',
  },
  accBadgeTextLow: {
    color: '#F87171',
  },
  sessionScoreCount: {
    color: '#F5E8C7',
    fontSize: 13,
    fontWeight: '700',
    minWidth: 36,
    textAlign: 'right',
  },

  // Weaknesses / Contemplation List
  weaknessList: {
    gap: 8,
    marginTop: 6,
  },
  weaknessItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderRadius: 10,
    padding: 6,
    gap: 10,
  },
  weaknessThumb: {
    width: 38,
    height: 38,
    borderRadius: 8,
    backgroundColor: '#06211f',
  },
  weaknessTextCol: {
    flex: 1,
  },
  weaknessFlowerName: {
    color: '#FDE047',
    fontSize: 13,
    fontWeight: '700',
  },
  weaknessBotanicalName: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 11.5,
    fontStyle: 'italic',
  },
  weaknessMissBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
  },
  weaknessMissText: {
    color: '#F87171',
    fontSize: 11,
    fontWeight: '700',
  },
  weaknessConfusedText: {
    color: '#FBBF24',
    fontSize: 11,
    marginTop: 2,
    fontWeight: '600',
  },
  recoveryBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  recoveryBadgeText: {
    color: '#FDE047',
    fontSize: 10.5,
    fontWeight: '700',
  },

  emptyText: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12.5,
    fontStyle: 'italic',
    paddingVertical: 8,
  },

  footerRow: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
  },
  doneBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    paddingVertical: 11,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  doneBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },

  // Plant Type Independent Grid Styles
  plantTypeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
  },
  plantTypeCard: {
    width: '48%',
    backgroundColor: 'rgba(0, 0, 0, 0.25)',
    borderRadius: 10,
    padding: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  plantTypeCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  plantTypeIcon: {
    fontSize: 16,
  },
  plantTypeLabel: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
  },
  plantTypeStat: {
    color: 'rgba(255, 255, 255, 0.75)',
    fontSize: 11,
    fontWeight: '600',
  },

  // Session & History Management Styles
  managementCard: {
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.3)',
    padding: 14,
    gap: 12,
    marginTop: 6,
  },
  managementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.2)',
    paddingBottom: 8,
  },
  managementTitle: {
    fontSize: 14,
    fontWeight: '800',
    color: '#F5E8C7',
    letterSpacing: 0.3,
  },
  managementProfileTag: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FDE047',
    backgroundColor: 'rgba(212, 175, 55, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  feedbackBanner: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: '#10B981',
  },
  feedbackText: {
    color: '#6EE7B7',
    fontSize: 12.5,
    fontWeight: '700',
    textAlign: 'center',
  },
  actionBlock: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  actionTextCol: {
    gap: 2,
  },
  actionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  actionDesc: {
    fontSize: 11.5,
    color: '#94A3B8',
    lineHeight: 16,
  },
  actionHighlight: {
    color: '#FDE047',
    fontWeight: '700',
  },
  btnAction: {
    backgroundColor: '#0d544c',
    borderWidth: 1,
    borderColor: '#10B981',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  btnActionText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  btnActionGold: {
    backgroundColor: 'rgba(212, 175, 55, 0.2)',
    borderWidth: 1,
    borderColor: '#D4AF37',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  btnActionGoldText: {
    color: '#FDE047',
    fontSize: 12,
    fontWeight: '700',
  },
  btnActionActive: {
    backgroundColor: 'rgba(59, 130, 246, 0.25)',
    borderWidth: 1,
    borderColor: '#60A5FA',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  btnActionActiveText: {
    color: '#93C5FD',
    fontSize: 12,
    fontWeight: '700',
  },
  actionBlockDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.06)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.2)',
    padding: 10,
    gap: 8,
  },
  actionDangerLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#FCA5A5',
  },
  actionDangerDesc: {
    fontSize: 11.5,
    color: '#CBD5E1',
    lineHeight: 16,
  },
  btnActionDanger: {
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    alignItems: 'center',
    alignSelf: 'flex-start',
  },
  btnActionDangerText: {
    color: '#FCA5A5',
    fontSize: 11.5,
    fontWeight: '700',
  },
  storageHealthBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.12)',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.35)',
    paddingVertical: 6,
    paddingHorizontal: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  storageHealthText: {
    color: '#34D399',
    fontSize: 11.5,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});
