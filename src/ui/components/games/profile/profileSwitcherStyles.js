import { StyleSheet, Platform } from 'react-native';

export const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#051b1a',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#D4AF37',
    padding: 18,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.45,
        shadowRadius: 10,
      },
      android: {
        elevation: 8,
      },
      web: {
        boxShadow: '0 6px 20px rgba(0, 0, 0, 0.45)',
      },
    }),
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.25)',
    paddingBottom: 10,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#F5E8C7',
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#A0AEC0',
    marginTop: 2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnText: {
    color: '#F5E8C7',
    fontSize: 15,
    fontWeight: 'bold',
  },
  profilesList: {
    gap: 12,
  },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 175, 55, 0.25)',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  profileCardActive: {
    backgroundColor: 'rgba(212, 175, 55, 0.14)',
    borderColor: '#D4AF37',
    borderWidth: 2,
  },
  profileCardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(212, 175, 55, 0.18)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.4)',
  },
  avatarText: {
    fontSize: 22,
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  profileName: {
    fontSize: 15,
    fontWeight: '700',
    color: '#E2E8F0',
  },
  profileNameActive: {
    color: '#FDE047',
  },
  activeTag: {
    backgroundColor: '#D4AF37',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
  },
  activeTagText: {
    fontSize: 9,
    fontWeight: '800',
    color: '#051b1a',
    letterSpacing: 0.5,
  },
  profileStats: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  renameBtn: {
    padding: 6,
    marginLeft: 6,
  },
  renameBtnText: {
    fontSize: 15,
  },
  editRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  nameInput: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderWidth: 1,
    borderColor: '#D4AF37',
    borderRadius: 8,
    color: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 14,
  },
  btnSaveName: {
    backgroundColor: '#00A86B',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnSaveNameText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  btnCancelName: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 6,
  },
  btnCancelNameText: {
    color: '#CBD5E1',
    fontSize: 11,
  },
  footerNoteContainer: {
    marginTop: 16,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(212, 175, 55, 0.15)',
  },
  footerNote: {
    fontSize: 11.5,
    color: '#CBD5E1',
    lineHeight: 16,
  },
});
