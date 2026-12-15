import { StyleSheet, Platform } from 'react-native';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#134e4a',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: '#2d3748',
    backgroundColor: '#134e4a',
    paddingHorizontal: 16,
  },
  btnBack: {
    padding: 4,
    minWidth: Platform.OS === 'android' ? 48 : 40,
    justifyContent: 'center',
  },
  btnBackText: {
    color: '#ffffff',
    fontSize: Platform.OS === 'android' ? 38 : 24,
    fontWeight: Platform.OS === 'android' ? 'bold' : '700',
    lineHeight: Platform.OS === 'android' ? 42 : undefined,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  btnHome: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  btnHomeText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  centeredState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#134e4a',
    padding: 24,
  },
  permissionText: {
    fontSize: 14,
    color: '#a0aec0',
    textAlign: 'center',
    marginBottom: 16,
  },
  permissionBtn: {
    backgroundColor: '#1a202c',
    padding: 12,
    borderRadius: 8,
  },
  permissionBtnText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
