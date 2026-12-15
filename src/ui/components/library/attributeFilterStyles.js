import { StyleSheet, Platform } from 'react-native';

export const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: '#111827' },
  container: { padding: 14, paddingBottom: 50 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937'
  },
  headerLeft: { flex: 1 },
  mainTitle: { color: '#FFD700', fontSize: Platform.OS === 'android' ? 20 : 17, fontWeight: '800', letterSpacing: 0.5, includeFontPadding: false },
  secondaryTitle: { color: '#CBD5E1', fontSize: Platform.OS === 'android' ? 14.5 : 12.5, fontWeight: '700', marginTop: 3, letterSpacing: 1, includeFontPadding: false },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  resetBtn: {
    backgroundColor: '#374151',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 12
  },
  resetBtnText: { color: '#F87171', fontSize: Platform.OS === 'android' ? 14 : 12.5, fontWeight: '700', includeFontPadding: false },

  filterControlsSection: { marginTop: 4 },
  categoryContainer: { marginBottom: 20 },
  categoryHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    marginBottom: 8,
    flexWrap: 'wrap',
  },
  categoryTitle: { color: '#38BDF8', fontSize: Platform.OS === 'android' ? 15.5 : 13.5, fontWeight: '800', letterSpacing: 1.2, includeFontPadding: false },
  hyphenText: { color: 'rgba(255, 255, 255, 0.45)', fontSize: Platform.OS === 'android' ? 15.5 : 13.5, fontWeight: '700', includeFontPadding: false },
  activeValueText: { color: '#FBBF24', fontSize: Platform.OS === 'android' ? 15.5 : 13.5, fontWeight: '700', includeFontPadding: false },
  anyValueText: { color: '#94A3B8', fontSize: Platform.OS === 'android' ? 15 : 13, fontWeight: '500', includeFontPadding: false },
  chipScrollContent: { gap: 8, paddingRight: 10 },
  chipWrapContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 4
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 16,
    paddingVertical: 7,
    paddingHorizontal: 12,
    gap: 6
  },
  activeChipAny: { backgroundColor: '#334155', borderColor: '#64748B' },
  chipIcon: { fontSize: 14 },
  chipText: { color: '#CBD5E1', fontSize: Platform.OS === 'android' ? 15.5 : 13.5, fontWeight: '500', includeFontPadding: false },
  activeChipText: { color: '#FFFFFF', fontWeight: '700' },

  actionContainer: {
    marginTop: 16,
    marginBottom: 12
  },
  applyBtn: {
    flexDirection: 'row',
    backgroundColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4
  },
  applyBtnDisabled: {
    backgroundColor: '#059669'
  },
  applyBtnIcon: { fontSize: 18 },
  applyBtnText: { color: '#FFFFFF', fontSize: Platform.OS === 'android' ? 18.5 : 16, fontWeight: '800', letterSpacing: 0.5, includeFontPadding: false },

  /* Results View Single-Line Top Header Bar */
  resultsOnlySection: { marginTop: 4 },
  singleLineHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937'
  },
  countNumberBadge: {
    backgroundColor: '#064E3B',
    borderWidth: 1.5,
    borderColor: '#10B981',
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 11
  },
  countNumberText: { color: '#34D399', fontSize: Platform.OS === 'android' ? 15 : 13, fontWeight: '800', includeFontPadding: false },
  badgesHorizontalScroll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8
  },
  compactBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    borderWidth: 1,
    borderColor: '#334155',
    borderRadius: 14,
    paddingVertical: 5,
    paddingHorizontal: 11,
    gap: 6,
    flexShrink: 0,
  },
  compactBadgeIcon: { fontSize: 12 },
  compactBadgeVal: { color: '#FDE047', fontSize: Platform.OS === 'android' ? 14 : 12.5, fontWeight: '700', includeFontPadding: false },

  noResultsBox: {
    padding: 30,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1E293B',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#334155',
    marginTop: 10
  },
  noResultsText: { color: '#9CA3AF', fontSize: Platform.OS === 'android' ? 16 : 14, textAlign: 'center', includeFontPadding: false },
  resultsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    justifyContent: 'space-between'
  },
  flowerCard: {
    width: '48%',
    backgroundColor: '#1F2937',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#374151',
    overflow: 'hidden',
    marginBottom: 4
  },
  imageWrapper: { width: '100%', height: 135, backgroundColor: '#111827', position: 'relative' },
  cardImage: { width: '100%', height: '100%' },
  placeholderImg: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  noImgText: { color: '#6B7280', fontSize: 11, marginTop: 2, includeFontPadding: false },
  idBadge: {
    position: 'absolute',
    top: 6,
    left: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6
  },
  idBadgeBottomRight: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    paddingVertical: 2.5,
    paddingHorizontal: 7,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)'
  },
  idBadgeText: { color: '#FFD700', fontSize: Platform.OS === 'android' ? 13.5 : 12, fontWeight: '700', includeFontPadding: false },
  cardContent: { padding: 10 },
  mothersNameText: { color: '#FFD700', fontSize: Platform.OS === 'android' ? 18.5 : 16, fontWeight: '700', marginBottom: 4, includeFontPadding: false },
  botanicalNameText: { color: '#9CA3AF', fontSize: Platform.OS === 'android' ? 15.5 : 13.5, fontStyle: 'italic', includeFontPadding: false }
});
